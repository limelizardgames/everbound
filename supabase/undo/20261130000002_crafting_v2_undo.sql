-- =============================================================================
-- UNDO for supabase/migrations/20261130000002_crafting_v2.sql
-- Removes the Recipe Workshop (inventions, licences) and the GM gather and quick-craft
-- functions, and restores craft() and get_auctions() from crafting v1.
-- Invented recipes and their items stay but become inactive; learned licences are deleted.
-- =============================================================================
begin;
drop function if exists public.gm_quick_craft(uuid, text, int, uuid);
drop function if exists public.gm_gather(uuid, text, uuid, text, text, int, boolean);
drop function if exists public._table_gate(uuid);
drop function if exists public.get_licences();
drop function if exists public.learn_licence(uuid, uuid);
drop function if exists public.set_recipe_sharing(uuid, text, int);
drop function if exists public.review_invention(uuid, boolean, text, text);
drop function if exists public.withdraw_invention(uuid);
drop function if exists public.invention_trial(uuid);
drop function if exists public.propose_invention(uuid, text, text, text, int, uuid, text, jsonb, jsonb, text, boolean);
drop function if exists public._effect_text(text, text, jsonb);
drop function if exists public._invention_budget(text, int, uuid, text, jsonb, jsonb);
drop function if exists public._dice_avg(int, int, int);
drop function if exists public._may_make(uuid, public.recipes);
update public.recipes set is_active = false where kind = 'invented';
drop policy if exists recipes_read on public.recipes;
create policy recipes_read on public.recipes for select using (is_active or public.is_staff());
drop policy if exists ingredients_read on public.recipe_ingredients;
create policy ingredients_read on public.recipe_ingredients for select using (true);
drop function if exists public._knows_recipe(uuid);
drop table if exists public.quick_craft_log;
drop table if exists public.gather_log;
drop table if exists public.recipe_learners;
drop table if exists public.inventions;
alter table public.recipes drop column if exists licence_price, drop column if exists sharing, drop column if exists inventor_name, drop column if exists inventor_character_id;
alter table public.items drop column if exists recipe_by;
delete from public.admin_settings where key in ('inventions_per_profession', 'invention_trial_fail', 'rediscovery_trial_fail');
drop function if exists public.get_auctions(text);

create or replace function public.craft(p_character uuid, p_recipe uuid, p_times int default 1, p_output uuid default null, p_catalyst uuid default null)
returns jsonb language plpgsql security definer set search_path = public
as $$
declare r public.recipes%rowtype; v_skill int; v_out uuid; v_inst boolean; v_have int; ing record; v_key text := gen_random_uuid()::text;
        v_cat public.items%rowtype; v_minutes int := 0; v_bonus int; v_job uuid; v_mats jsonb := '[]'::jsonb; v_name text; v_per int; x record; v_prof text;
begin
  perform public._own_character(p_character);
  select * into r from public.recipes where id = p_recipe and is_active and kind in ('guild', 'signature');
  if not found then raise exception 'Unknown recipe'; end if;
  select name into v_prof from public.professions where key = r.profession_key;
  if r.kind = 'signature' and not exists (select 1 from public.character_marks where character_id = p_character and master_id = r.master_id) then
    raise exception 'Only those who hold %''s mark know this recipe', (select name from public.masters where id = r.master_id);
  end if;
  v_skill := public.profession_skill(p_character, r.profession_key);
  if v_skill < r.required_level then
    if r.required_level > 3 and not exists (select 1 from public.character_professions where character_id = p_character and profession_key = r.profession_key and specialized) then
      raise exception 'Journeyman and Master recipes need a specialization in %', v_prof;
    end if;
    raise exception 'Requires % skill %', v_prof, r.required_level;
  end if;

  if exists (select 1 from public.recipe_outputs where recipe_id = r.id) then
    if p_output is null or not exists (select 1 from public.recipe_outputs where recipe_id = r.id and item_id = p_output) then
      raise exception 'Choose what to make';
    end if;
    v_out := p_output;
  else
    v_out := r.output_item_id;
  end if;
  v_inst := public._is_instance_item(v_out);
  if v_inst then
    if coalesce(p_times, 1) <> 1 then raise exception 'Gear is crafted one piece at a time'; end if;
    p_times := 1;
  elsif p_times is null or p_times < 1 or p_times > 20 then
    raise exception 'Craft between 1 and 20 at a time';
  end if;
  if p_catalyst is not null then
    if not v_inst then raise exception 'Essences and catalysts are only used when crafting gear'; end if;
    select * into v_cat from public.items where id = p_catalyst;
    if not found or v_cat.catalyst_bonus = 0 then raise exception 'That is not an essence or catalyst'; end if;
  end if;

  perform pg_advisory_xact_lock(hashtext('gold:' || p_character));
  for ing in select ri.item_id, ri.quantity, i.name from public.recipe_ingredients ri join public.items i on i.id = ri.item_id where ri.recipe_id = r.id loop
    select coalesce(sum(quantity), 0) into v_have from public.inventory_transactions where character_id = p_character and item_id = ing.item_id;
    if v_have < (ing.quantity * p_times + (case when ing.item_id = p_catalyst then 1 else 0 end)) then
      raise exception 'Not enough % (% needed, % held)', ing.name, ing.quantity * p_times, v_have;
    end if;
  end loop;
  if p_catalyst is not null then
    select coalesce(sum(quantity), 0) into v_have from public.inventory_transactions where character_id = p_character and item_id = p_catalyst;
    if v_have < 1 then raise exception 'You have no %', v_cat.name; end if;
  end if;
  if r.gold_cost > 0 and public._gold(p_character) < r.gold_cost * p_times then
    raise exception 'Workshop fee: % gold needed', r.gold_cost * p_times;
  end if;
  if v_inst then
    v_minutes := case when coalesce(v_cat.legendary_catalyst, false) then 1440 when r.required_level >= 7 then 480 when r.required_level >= 4 then 120 else 0 end;
    if v_minutes > 0 and exists (select 1 from public.craft_jobs where character_id = p_character and profession_key = r.profession_key and status = 'running') then
      raise exception 'Your % bench is busy. Collect or cancel that craft first.', v_prof;
    end if;
  end if;

  -- Spend materials, gold and the catalyst.
  for ing in select ri.item_id, ri.quantity from public.recipe_ingredients ri where ri.recipe_id = r.id loop
    insert into public.inventory_transactions (character_id, item_id, quantity, reason, source_type, source_id, idempotency_key, created_by)
    values (p_character, ing.item_id, -ing.quantity * p_times, 'Crafting: ' || r.name, 'crafting', r.id::text, format('craft:%s:in:%s', v_key, ing.item_id), auth.uid());
    v_mats := v_mats || jsonb_build_object('item_id', ing.item_id, 'quantity', ing.quantity * p_times);
  end loop;
  if p_catalyst is not null then
    insert into public.inventory_transactions (character_id, item_id, quantity, reason, source_type, source_id, idempotency_key, created_by)
    values (p_character, p_catalyst, -1, 'Catalyst: ' || r.name, 'crafting', r.id::text, format('craft:%s:cat', v_key), auth.uid());
  end if;
  if r.gold_cost > 0 then
    insert into public.ledger_entries (character_id, resource, amount, reason, source_type, source_id, idempotency_key, created_by)
    values (p_character, 'gold', -r.gold_cost * p_times, 'Workshop fee: ' || r.name, 'crafting', r.id::text, format('craft:%s:fee', v_key), auth.uid());
  end if;

  if not v_inst then
    insert into public.inventory_transactions (character_id, item_id, quantity, reason, source_type, source_id, idempotency_key, created_by)
    values (p_character, v_out, r.output_quantity * p_times, 'Crafted: ' || r.name, 'crafting', r.id::text, format('craft:%s:out', v_key), auth.uid());
    -- Recipes 3+ levels below your skill are "grey": they teach almost nothing.
    v_per := case when v_skill - r.required_level >= 3 then 1 else r.prof_xp end;
    x := public._add_prof_xp(p_character, r.profession_key, v_per * p_times);
    insert into public.crafting_log (character_id, recipe_id, times, xp_gained) values (p_character, r.id, p_times, x.gained);
    select name into v_name from public.items where id = v_out;
    return jsonb_build_object('item', v_name, 'quantity', r.output_quantity * p_times, 'xp_gained', x.gained,
                              'skill', x.new_skill, 'level', x.new_skill, 'leveled_up', x.new_skill > x.old_skill);
  end if;

  -- Gear: the quality roll. +5 per skill level above the recipe (max +25), plus the catalyst.
  v_bonus := least(25, 5 * greatest(0, v_skill - r.required_level)) + coalesce(v_cat.catalyst_bonus, 0);
  insert into public.craft_jobs (character_id, profile_id, recipe_id, profession_key, output_item_id, catalyst_item_id, materials, gold_spent, bonus, legendary, ready_at)
  values (p_character, auth.uid(), r.id, r.profession_key, v_out, p_catalyst, v_mats, r.gold_cost, v_bonus, coalesce(v_cat.legendary_catalyst, false),
          now() + make_interval(mins => v_minutes))
  returning id into v_job;
  if v_minutes = 0 then return public._finish_craft(v_job); end if;
  select name into v_name from public.items where id = v_out;
  return jsonb_build_object('job', v_job, 'item', v_name, 'timed', true, 'ready_at', now() + make_interval(mins => v_minutes));
end $$;

create or replace function public.get_auctions(p_tab text default 'active')
returns table (id uuid, item_id uuid, item_name text, item_description text, item_type text, rarity text, quantity int,
               start_price int, buy_now_price int, current_bid int, min_next_bid int, bid_count int, status text, final_price int,
               ends_at timestamptz, seller_name text, is_mine boolean, i_am_top boolean,
               instance_id uuid, durability int, max_durability int, properties text[], built_in text, maker_name text)
language plpgsql security definer set search_path = public
as $$
begin
  perform public.settle_due_auctions();
  return query
  select a.id, i.id, i.name, i.description, i.item_type, coalesce(ins.rarity, i.rarity), a.quantity, a.start_price, a.buy_now_price, a.current_bid,
         case when a.current_bid is null then a.start_price else a.current_bid + greatest(1, ceil(a.current_bid * 0.05)::int) end,
         a.bid_count, a.status, a.final_price, a.ends_at, c.name,
         a.seller_profile_id = auth.uid(), coalesce(a.current_bidder_profile_id = auth.uid(), false),
         a.instance_id, ins.durability, ins.max_durability, ins.properties, i.built_in, ins.maker_name
  from public.auctions a
  join public.items i on i.id = a.item_id
  join public.characters c on c.id = a.seller_character_id
  left join public.item_instances ins on ins.id = a.instance_id
  where case when p_tab = 'mine'
             then auth.uid() is not null and (a.seller_profile_id = auth.uid()
                  or exists (select 1 from public.auction_bids b where b.auction_id = a.id and b.bidder_profile_id = auth.uid()))
             else a.status = 'active' end
  order by (a.status = 'active') desc, case when a.status = 'active' then a.ends_at end asc, a.settled_at desc nulls last
  limit 100;
end $$;

grant execute on function public.get_auctions(text) to anon, authenticated;
revoke execute on function public.craft(uuid, uuid, int, uuid, uuid) from public, anon;
grant execute on function public.craft(uuid, uuid, int, uuid, uuid) to authenticated;
commit;
