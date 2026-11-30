-- =============================================================================
-- UNDO for supabase/migrations/20261130000001_crafting_v1.sql (and content_crafting_v1.sql)
-- Restores the old two-slot professions, instant crafting and the old Auction Hall functions.
-- Deletes every crafting v1 record: pieces of gear (their counts stay in the ledger),
-- marks, journeys, timed crafts, gathering skills and specialization swaps.
-- Items, recipes and expeditions added by the content file stay; they are harmless without it.
-- Any piece of gear listed in the Auction Hall should be settled or canceled first.
-- =============================================================================
begin;
drop trigger if exists inventory_sync_instances on public.inventory_transactions;
drop function if exists public.crafting_state(uuid);
drop function if exists public.create_instance_auction(uuid, uuid, int, int, int);
drop function if exists public._auction_goods(public.auctions, uuid, text, text);
drop function if exists public.gm_wear_item(uuid, int);
drop function if exists public.apply_rune(uuid, uuid, uuid);
drop function if exists public.repair_item(uuid, uuid, text);
drop function if exists public.salvage_item(uuid, uuid);
drop function if exists public.push_the_forge(uuid);
drop function if exists public.cancel_craft(uuid);
drop function if exists public.collect_craft(uuid);
drop function if exists public.craft(uuid, uuid, int, uuid, uuid);
drop function if exists public._finish_craft(uuid);
drop function if exists public._craft_rarity(int, int, boolean);
drop function if exists public.gm_record_mark(uuid, uuid);
drop function if exists public.cancel_journey(uuid);
drop function if exists public.finish_journey(uuid);
drop function if exists public.start_journey(uuid, uuid);
drop function if exists public._journey_gate(uuid, uuid);
drop function if exists public._grant_mark(uuid, uuid, text);
drop function if exists public.swap_specialization(uuid, text, text);
drop function if exists public.choose_specialization(uuid, text);
drop function if exists public._gather_tied(uuid, text);
drop function if exists public._gather_tier(int);
drop function if exists public.gathering_level(uuid, text);
drop view if exists public.character_profession_levels;
drop function if exists public._add_prof_xp(uuid, text, int);
drop function if exists public.profession_skill(uuid, text);
drop function if exists public._prof_xp_cap(int);
drop function if exists public._prof_cap(uuid, text);
drop function if exists public._inventory_instance_trigger();
drop function if exists public._sync_instances(uuid, uuid);
drop function if exists public._instance_tx(uuid, uuid, int, text, text, text, text);
drop function if exists public._roll_properties(uuid, text);
drop function if exists public._property_slots(text, text);
drop function if exists public._is_instance_item(uuid);
drop function if exists public._durability_for(text);
drop function if exists public._rarity_name(int);
drop function if exists public._rarity_rank(text);
drop function if exists public.get_auctions(text);

alter table public.auctions drop column if exists instance_id;
alter table public.errands drop column if exists gathering_role, drop column if exists bonus_item_id, drop column if exists requires_discovery;
alter table public.recipes drop column if exists master_id, drop column if exists kind, drop column if exists description, drop column if exists sort;
drop table if exists public.craft_jobs;
drop table if exists public.specialization_swaps;
drop table if exists public.master_journeys;
drop table if exists public.character_marks;
drop table if exists public.master_requirements;
drop table if exists public.masters;
drop table if exists public.recipe_outputs;
drop table if exists public.character_gathering;
drop table if exists public.gathering_roles;
drop table if exists public.item_instances;
alter table public.professions drop column if exists ties;
alter table public.character_professions drop column if exists specialized, drop column if exists cap_override;
alter table public.items drop column if exists gear_slot, drop column if exists base_value, drop column if exists built_in,
  drop column if exists catalyst_bonus, drop column if exists legendary_catalyst, drop column if exists repair_profession,
  drop column if exists rune_property, drop column if exists rune_slots, drop column if exists gathered_by, drop column if exists region;
delete from public.admin_settings where key in ('profession_specializations', 'specialization_swap_days', 'specialization_swap_fee',
  'crafting_season', 'journeys_at_once', 'crafting_v1_migrated');

create or replace view public.character_profession_levels with (security_invoker = true) as
select cp.character_id, cp.profession_key, cp.xp, cp.learned_at,
       public.profession_level(cp.xp) as level, public.profession_next_xp(cp.xp) as next_level_xp
from public.character_professions cp;

create or replace function public._grant_errand_rewards(p_errand uuid, p_character uuid, p_run uuid)
returns jsonb language plpgsql security definer set search_path = public
as $$
declare e public.errands%rowtype; r record; q int; v_out jsonb := '[]'::jsonb;
begin
  select * into e from public.errands where id = p_errand;
  for r in select er.*, i.name, i.rarity from public.errand_rewards er join public.items i on i.id = er.item_id where er.errand_id = p_errand order by er.id loop
    if random() <= r.chance then
      q := r.qty_min + floor(random() * (r.qty_max - r.qty_min + 1))::int;
      insert into public.inventory_transactions (character_id, item_id, quantity, reason, source_type, source_id, idempotency_key)
      values (p_character, r.item_id, q, 'Errand: ' || e.title, 'errand', p_run::text, format('errand:%s:item:%s', p_run, r.item_id))
      on conflict (idempotency_key) do nothing;
      v_out := v_out || jsonb_build_object('item', r.name, 'rarity', r.rarity, 'quantity', q);
    end if;
  end loop;
  if e.gold_reward > 0 then
    insert into public.ledger_entries (character_id, resource, amount, reason, source_type, source_id, idempotency_key)
    values (p_character, 'gold', e.gold_reward, 'Errand: ' || e.title, 'errand', p_run::text, format('errand:%s:gold', p_run))
    on conflict (idempotency_key) do nothing;
    v_out := v_out || jsonb_build_object('item', 'Gold', 'rarity', 'legendary', 'quantity', e.gold_reward);
  end if;
  return v_out;
end $$;

create or replace function public.start_expedition(p_character uuid, p_errand uuid)
returns uuid language plpgsql security definer set search_path = public
as $$
declare v_rank text; e public.errands%rowtype; v_id uuid;
begin
  v_rank := public._own_character(p_character);
  select * into e from public.errands where id = p_errand and is_active and kind = 'expedition';
  if not found then raise exception 'That expedition is not available'; end if;
  if public.rank_sort(v_rank) < public.rank_sort(e.min_rank) then raise exception 'This expedition requires guild rank %', e.min_rank; end if;
  perform pg_advisory_xact_lock(hashtext('errands:' || p_character));
  if (select count(*) from public.errand_runs where character_id = p_character and status = 'running') >= public.setting_text('expedition_slots', '2')::int then
    raise exception 'Your adventurer is already on % expeditions. Collect one first.', public.setting_text('expedition_slots', '2');
  end if;
  if exists (select 1 from public.errand_runs where character_id = p_character and errand_id = p_errand and status = 'running') then
    raise exception 'You are already on this expedition';
  end if;
  insert into public.errand_runs (errand_id, character_id, profile_id, status, ready_at)
  values (p_errand, p_character, auth.uid(), 'running', now() + make_interval(mins => e.duration_minutes))
  returning id into v_id;
  return v_id;
end $$;

create or replace function public.learn_profession(p_character uuid, p_profession text)
returns void language plpgsql security definer set search_path = public
as $$
declare v_slots int := public.setting_text('profession_slots', '2')::int;
begin
  perform public._own_character(p_character);
  if not exists (select 1 from public.professions where key = p_profession) then raise exception 'Unknown profession'; end if;
  perform pg_advisory_xact_lock(hashtext('errands:' || p_character));
  if exists (select 1 from public.character_professions where character_id = p_character and profession_key = p_profession) then
    raise exception 'You already know this profession';
  end if;
  if (select count(*) from public.character_professions where character_id = p_character) >= v_slots then
    raise exception 'An adventurer can master only % professions. Forget one first.', v_slots;
  end if;
  insert into public.character_professions (character_id, profession_key) values (p_character, p_profession);
  insert into public.character_history (character_id, entry_type, title, created_by)
  select p_character, 'note', 'Took up the craft of ' || name, auth.uid() from public.professions where key = p_profession;
end $$;

create or replace function public.forget_profession(p_character uuid, p_profession text)
returns void language plpgsql security definer set search_path = public
as $$
begin
  perform public._own_character(p_character);
  delete from public.character_professions where character_id = p_character and profession_key = p_profession;
  if not found then raise exception 'You do not know that profession'; end if;
end $$;

create or replace function public.craft(p_character uuid, p_recipe uuid, p_times int default 1)
returns jsonb language plpgsql security definer set search_path = public
as $$
declare r public.recipes%rowtype; v_out text; v_xp int; v_level int; v_per int; v_gain int; v_have int; ing record; v_key text := gen_random_uuid()::text;
begin
  perform public._own_character(p_character);
  if p_times is null or p_times < 1 or p_times > 20 then raise exception 'Craft between 1 and 20 at a time'; end if;
  select * into r from public.recipes where id = p_recipe and is_active;
  if not found then raise exception 'Unknown recipe'; end if;
  select xp into v_xp from public.character_professions where character_id = p_character and profession_key = r.profession_key for update;
  if not found then raise exception 'You have not learned this profession'; end if;
  v_level := public.profession_level(v_xp);
  if v_level < r.required_level then raise exception 'Requires % level %', initcap(r.profession_key), r.required_level; end if;

  perform pg_advisory_xact_lock(hashtext('gold:' || p_character));
  for ing in select ri.item_id, ri.quantity, i.name from public.recipe_ingredients ri join public.items i on i.id = ri.item_id where ri.recipe_id = r.id loop
    select coalesce(sum(quantity), 0) into v_have from public.inventory_transactions where character_id = p_character and item_id = ing.item_id;
    if v_have < ing.quantity * p_times then raise exception 'Not enough % (% needed, % held)', ing.name, ing.quantity * p_times, v_have; end if;
  end loop;
  if r.gold_cost > 0 and public._gold(p_character) < r.gold_cost * p_times then
    raise exception 'Workshop fee: % gold needed', r.gold_cost * p_times;
  end if;

  for ing in select ri.item_id, ri.quantity from public.recipe_ingredients ri where ri.recipe_id = r.id loop
    insert into public.inventory_transactions (character_id, item_id, quantity, reason, source_type, source_id, idempotency_key, created_by)
    values (p_character, ing.item_id, -ing.quantity * p_times, 'Crafting: ' || r.name, 'crafting', r.id::text, format('craft:%s:in:%s', v_key, ing.item_id), auth.uid());
  end loop;
  insert into public.inventory_transactions (character_id, item_id, quantity, reason, source_type, source_id, idempotency_key, created_by)
  values (p_character, r.output_item_id, r.output_quantity * p_times, 'Crafted: ' || r.name, 'crafting', r.id::text, format('craft:%s:out', v_key), auth.uid());
  if r.gold_cost > 0 then
    insert into public.ledger_entries (character_id, resource, amount, reason, source_type, source_id, idempotency_key, created_by)
    values (p_character, 'gold', -r.gold_cost * p_times, 'Workshop fee: ' || r.name, 'crafting', r.id::text, format('craft:%s:fee', v_key), auth.uid());
  end if;

  -- Recipes 3+ levels below your skill are "grey": they teach almost nothing.
  v_per := case when v_level - r.required_level >= 3 then 1 else r.prof_xp end;
  v_gain := v_per * p_times;
  update public.character_professions set xp = least(xp + v_gain, 1500) where character_id = p_character and profession_key = r.profession_key;
  insert into public.crafting_log (character_id, recipe_id, times, xp_gained) values (p_character, r.id, p_times, v_gain);
  select name into v_out from public.items where id = r.output_item_id;
  return jsonb_build_object('item', v_out, 'quantity', r.output_quantity * p_times, 'xp_gained', v_gain,
    'level', public.profession_level(least(v_xp + v_gain, 1500)), 'leveled_up', public.profession_level(least(v_xp + v_gain, 1500)) > v_level);
end $$;

create or replace function public.create_auction(p_character uuid, p_item uuid, p_quantity int, p_start_price int, p_buy_now int, p_hours int)
returns uuid language plpgsql security definer set search_path = public
as $$
declare v_item public.items%rowtype; v_have int; v_fee int := public.setting_text('auction_listing_fee', '2')::int; v_cap int; v_id uuid := gen_random_uuid();
begin
  perform public._auction_gate(p_character);
  select * into v_item from public.items where id = p_item;
  if not found or not v_item.is_tradeable then raise exception 'That item is bound to you and cannot be auctioned'; end if;
  if p_quantity < 1 then raise exception 'Invalid quantity'; end if;
  if p_hours not in (24, 48, 72) then raise exception 'Choose a 24, 48 or 72 hour auction'; end if;
  v_cap := coalesce(v_item.max_auction_price, public.setting_text('auction_max_price', '5000')::int);
  if p_start_price < 1 or p_start_price > v_cap or (p_buy_now is not null and (p_buy_now < p_start_price or p_buy_now > v_cap)) then
    raise exception 'Prices for this item must be between 1 and % gold', v_cap;
  end if;
  if (select count(*) from public.auctions where seller_profile_id = auth.uid() and status = 'active') >= 5 then
    raise exception 'You can have at most 5 active listings';
  end if;
  perform pg_advisory_xact_lock(hashtext('gold:' || p_character));
  select coalesce(sum(quantity), 0) into v_have from public.inventory_transactions where character_id = p_character and item_id = p_item;
  if v_have < p_quantity then raise exception 'You do not have enough of that item'; end if;
  if public._gold(p_character) < v_fee then raise exception 'You need % gold for the listing fee', v_fee; end if;

  insert into public.auctions (id, seller_profile_id, seller_character_id, item_id, quantity, start_price, buy_now_price, ends_at)
  values (v_id, auth.uid(), p_character, p_item, p_quantity, p_start_price, p_buy_now, now() + make_interval(hours => p_hours));
  insert into public.inventory_transactions (character_id, item_id, quantity, reason, source_type, source_id, idempotency_key, created_by)
  values (p_character, p_item, -p_quantity, 'Placed in auction escrow', 'auction', v_id::text, 'auction:' || v_id || ':escrow', auth.uid());
  if v_fee > 0 then
    insert into public.ledger_entries (character_id, resource, amount, reason, source_type, source_id, idempotency_key, created_by)
    values (p_character, 'gold', -v_fee, 'Auction listing fee: ' || v_item.name, 'auction', v_id::text, 'auction:' || v_id || ':fee', auth.uid());
  end if;
  return v_id;
end $$;

create or replace function public._settle_auction(p_auction uuid, p_final_price int default null)
returns text language plpgsql security definer set search_path = public
as $$
declare a public.auctions%rowtype; v_item text; v_price int; v_fee int;
begin
  select * into a from public.auctions where id = p_auction for update;
  if not found or a.status <> 'active' then return 'noop'; end if;
  select name into v_item from public.items where id = a.item_id;

  if a.current_bidder_character_id is null then
    insert into public.inventory_transactions (character_id, item_id, quantity, reason, source_type, source_id, idempotency_key)
    values (a.seller_character_id, a.item_id, a.quantity, 'Auction ended unsold: item returned', 'auction', a.id::text, 'auction:' || a.id || ':return');
    update public.auctions set status = 'expired', settled_at = now() where id = a.id;
    perform public.notify(a.seller_profile_id, 'Auction ended without bids', v_item || ' has been returned to your satchel.', '/auction/?tab=mine');
    return 'expired';
  end if;

  -- The winner's gold is already in escrow (debited when they bid).
  v_price := coalesce(p_final_price, a.current_bid);
  v_fee := ceil(v_price * public.setting_text('auction_fee_percent', '5')::numeric / 100)::int;
  insert into public.inventory_transactions (character_id, item_id, quantity, reason, source_type, source_id, idempotency_key)
  values (a.current_bidder_character_id, a.item_id, a.quantity, 'Won at auction', 'auction', a.id::text, 'auction:' || a.id || ':win');
  if v_price - v_fee > 0 then
    insert into public.ledger_entries (character_id, resource, amount, reason, source_type, source_id, idempotency_key)
    values (a.seller_character_id, 'gold', v_price - v_fee, format('Auction sale: %s (%s gold, %s house cut)', v_item, v_price, v_fee), 'auction', a.id::text, 'auction:' || a.id || ':payout');
  end if;
  update public.auctions set status = 'sold', final_price = v_price, settled_at = now() where id = a.id;
  perform public.notify(a.seller_profile_id, 'Sold at auction!', format('%s sold for %s gold. You received %s after the house cut.', v_item, v_price, v_price - v_fee), '/auction/?tab=mine');
  perform public.notify(a.current_bidder_profile_id, 'You won the auction!', v_item || ' is now in your satchel.', '/portal/inventory/');
  return 'sold';
end $$;

create or replace function public.cancel_auction(p_auction uuid, p_reason text default null)
returns void language plpgsql security definer set search_path = public
as $$
declare a public.auctions%rowtype; v_item text; v_staff boolean := public.is_staff();
begin
  select * into a from public.auctions where id = p_auction for update;
  if not found or a.status <> 'active' then raise exception 'This auction is no longer active'; end if;
  if not v_staff and a.seller_profile_id is distinct from auth.uid() then raise exception 'Not your listing'; end if;
  if not v_staff and a.bid_count > 0 then raise exception 'A listing with bids can only be canceled by a Guild Master'; end if;
  select name into v_item from public.items where id = a.item_id;
  if a.current_bidder_character_id is not null then
    insert into public.ledger_entries (character_id, resource, amount, reason, source_type, source_id)
    values (a.current_bidder_character_id, 'gold', a.current_bid, 'Auction canceled: gold returned (' || v_item || ')', 'auction', a.id::text);
    perform public.notify(a.current_bidder_profile_id, 'Auction canceled', format('Your %s gold bid on %s was returned.', a.current_bid, v_item), '/auction/');
  end if;
  insert into public.inventory_transactions (character_id, item_id, quantity, reason, source_type, source_id, idempotency_key)
  values (a.seller_character_id, a.item_id, a.quantity, 'Auction canceled: item returned', 'auction', a.id::text, 'auction:' || a.id || ':return');
  update public.auctions set status = 'canceled', settled_at = now() where id = a.id;
  if v_staff and a.seller_profile_id is distinct from auth.uid() then
    perform public.notify(a.seller_profile_id, 'Listing removed by the Guild', coalesce(p_reason, 'A Guild Master removed your listing.') || ' ' || v_item || ' was returned.', '/auction/?tab=mine');
    perform public.write_audit('auction.canceled', 'auction', a.id::text, jsonb_build_object('reason', p_reason, 'had_bids', a.bid_count > 0));
  end if;
end $$;

create or replace function public.get_auctions(p_tab text default 'active')
returns table (id uuid, item_id uuid, item_name text, item_description text, item_type text, rarity text, quantity int,
               start_price int, buy_now_price int, current_bid int, min_next_bid int, bid_count int, status text, final_price int,
               ends_at timestamptz, seller_name text, is_mine boolean, i_am_top boolean)
language plpgsql security definer set search_path = public
as $$
begin
  perform public.settle_due_auctions();
  return query
  select a.id, i.id, i.name, i.description, i.item_type, i.rarity, a.quantity, a.start_price, a.buy_now_price, a.current_bid,
         case when a.current_bid is null then a.start_price else a.current_bid + greatest(1, ceil(a.current_bid * 0.05)::int) end,
         a.bid_count, a.status, a.final_price, a.ends_at, c.name,
         a.seller_profile_id = auth.uid(), coalesce(a.current_bidder_profile_id = auth.uid(), false)
  from public.auctions a
  join public.items i on i.id = a.item_id
  join public.characters c on c.id = a.seller_character_id
  where case when p_tab = 'mine'
             then auth.uid() is not null and (a.seller_profile_id = auth.uid()
                  or exists (select 1 from public.auction_bids b where b.auction_id = a.id and b.bidder_profile_id = auth.uid()))
             else a.status = 'active' end
  order by (a.status = 'active') desc, case when a.status = 'active' then a.ends_at end asc, a.settled_at desc nulls last
  limit 100;
end $$;

do $$
declare f text;
begin
  foreach f in array array['start_expedition(uuid, uuid)', 'learn_profession(uuid, text)', 'forget_profession(uuid, text)', 'craft(uuid, uuid, int)',
                           'create_auction(uuid, uuid, int, int, int, int)', 'cancel_auction(uuid, text)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
revoke all on function public._grant_errand_rewards(uuid, uuid, uuid) from public, anon, authenticated;
revoke all on function public._settle_auction(uuid, int) from public, anon, authenticated;
commit;
