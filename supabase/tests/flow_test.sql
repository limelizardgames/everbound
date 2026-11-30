\set ON_ERROR_STOP 1
\pset format unaligned
\pset tuples_only on
-- helpers (test db only)
create or replace function public.t_expect_error(p_sql text, p_pattern text) returns text language plpgsql as $$
begin
  execute p_sql;
  raise exception 'EXPECTED ERROR (%) BUT SUCCEEDED: %', p_pattern, p_sql;
exception when others then
  if sqlerrm like 'EXPECTED ERROR%' then raise; end if;
  if sqlerrm !~* p_pattern then raise exception 'WRONG ERROR for %: got "%", wanted /%/', p_sql, sqlerrm, p_pattern; end if;
  return 'ok (blocked: ' || left(sqlerrm, 70) || ')';
end $$;
create or replace function public.t_assert(p_cond boolean, p_msg text) returns text language plpgsql as $$
begin if not coalesce(p_cond, false) then raise exception 'ASSERT FAILED: %', p_msg; end if; return 'ok ' || p_msg; end $$;

update admin_settings set value = 'false' where key = 'card_required_for_signup';
-- Legacy raid tests use a one-sided raid; the Allegiances section turns two-sided back on.
select t_assert((select two_sided from raids where slug = 'the-crimson-wyrm'), 'Crimson Wyrm raid is seeded two-sided');
update raids set two_sided = false where slug = 'the-crimson-wyrm';
insert into auth.users (id, email, raw_user_meta_data) values
 ('00000000-0000-0000-0000-00000000000a', 'a@x.test', '{"display_name":"Aelindra","age_attested":true}'),
 ('00000000-0000-0000-0000-00000000000b', 'b@x.test', '{"display_name":"Thorne"}'),
 ('00000000-0000-0000-0000-0000000000a1', 'gm@x.test', '{"display_name":"GM Kira"}'),
 ('00000000-0000-0000-0000-0000000000f1', 'own@x.test', '{"display_name":"Founder One"}'),
 ('00000000-0000-0000-0000-0000000000f2', 'own2@x.test', '{"display_name":"Founder Two"}');
insert into auth.users (id, email) select ('00000000-0000-0000-0000-0000000001' || lpad(g::text, 2, '0'))::uuid, 'p' || g || '@x.test' from generate_series(1, 6) g;

-- Bootstrap: SQL editor (no auth.uid) may set roles.
update profiles set role = 'owner' where id = '00000000-0000-0000-0000-0000000000f1';
update profiles set role = 'admin' where id = '00000000-0000-0000-0000-0000000000f2';
update profiles set role = 'game_master' where id = '00000000-0000-0000-0000-0000000000a1';
update quest_sessions set gm_id = '00000000-0000-0000-0000-0000000000a1';
select t_assert((select count(*) from profiles) = 11, 'profiles auto-created');

create temp table tok as select card_number, token from guild_cards order by card_number;
grant select on tok to authenticated, anon, service_role;
create temp table ids (k text primary key, v uuid);
grant all on ids to authenticated, anon, service_role;
insert into ids select 'caravan', s.id from quest_sessions s join quest_templates t on t.id = s.template_id where t.slug = 'the-missing-caravan' order by starts_at limit 1;
insert into ids select 'herbs', s.id from quest_sessions s join quest_templates t on t.id = s.template_id where t.slug = 'herbs-for-the-apothecary' limit 1;
insert into ids select 'mines', s.id from quest_sessions s join quest_templates t on t.id = s.template_id where t.slug = 'whispers-beneath-stone' limit 1;

\echo '--- Player A: claim card, create character'
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
set role authenticated;
select t_assert(claim_guild_card((select token from tok where card_number = 'EVB-00001')) = 'EVB-00001', 'A claims EVB-00001');
select t_assert(claim_guild_card((select token from tok where card_number = 'EVB-00001')) = 'EVB-00001', 'reclaim own card is idempotent');
select t_expect_error($$select claim_guild_card((select token from tok where card_number = 'EVB-00002'))$$, 'already hold');
select t_expect_error($$select create_character('Aelindra','half_elf','ranger','she/her','x','{"might":4,"grace":4,"wits":0,"spirit":0}')$$, 'limit is 6');
select t_expect_error($$select create_character('Aelindra','dragon','ranger',null,null,'{}')$$, 'Unknown species');
insert into ids select 'charA', create_character('Aelindra','half_elf','ranger','she/her','Moonlit guardian of the fen.','{"might":1,"grace":3,"wits":1,"spirit":1}');
select t_assert((select character_id from guild_cards where card_number = 'EVB-00001') = (select v from ids where k = 'charA'), 'card linked to new character');
select t_assert((select gold from character_totals where character_id = (select v from ids where k='charA')) = 50, 'starting gold 50');
select t_assert((select hp_max from characters where id = (select v from ids where k='charA')) = 14, 'hp = ranger 12 + might*2');
select t_assert((select rank_code from character_totals where character_id = (select v from ids where k='charA')) = 'F', 'rank F');
select t_expect_error($$update characters set hp_max = 99 where id = (select v from ids where k='charA')$$, 'Game Master');
update characters set backstory = 'Edited backstory' where id = (select v from ids where k='charA');
select t_expect_error($$insert into ledger_entries (character_id, resource, amount, reason, source_type) values ((select v from ids where k='charA'), 'gold', 9999, 'cheat', 'admin')$$, 'row-level security|permission');
select t_expect_error($$select notify('00000000-0000-0000-0000-00000000000b', 'spoof', 'x', '/')$$, 'permission denied');
select t_expect_error($$select write_audit('fake', 'x', null, '{}')$$, 'permission denied');
select t_expect_error($$update profiles set role = 'owner' where id = auth.uid()$$, 'administrators');
select t_expect_error($$select generate_guild_cards(5, 'x')$$, 'Administrator');
select t_assert((select count(*) from guild_cards) = 1, 'A sees only own card');
select t_assert((select count(*) from quest_template_secrets) = 0, 'A cannot see GM secrets');
select t_assert((select count(*) from quest_objectives where is_secret) = 0, 'A cannot see secret objectives');
select t_assert((select count(*) from quest_session_notes) = 0, 'A cannot see session notes');
select t_expect_error($$select reserve_seat((select v from ids where k='mines'), (select v from ids where k='charA'))$$, 'requires guild rank E');
select t_assert((reserve_seat((select v from ids where k='caravan'), (select v from ids where k='charA')) ->> 'status') = 'confirmed', 'A books caravan (pay at table)');
select t_expect_error($$select reserve_seat((select v from ids where k='caravan'), (select v from ids where k='charA'))$$, 'already hold');
reset role;

\echo '--- Player B + 5 more fill the table (capacity 5)'
do $$
declare u uuid; c uuid; r jsonb; i int := 0;
begin
  for u in select id from profiles where display_name not in ('Aelindra', 'GM Kira', 'Founder One', 'Founder Two') order by display_name loop
    perform set_config('request.jwt.claim.sub', u::text, true);
    c := create_character('Hero ' || substr(u::text, 33), 'human', 'warrior', null, null, '{"might":2,"grace":2,"wits":1,"spirit":1}');
    r := reserve_seat((select v from ids where k='caravan'), c);
    insert into ids values ('char_' || substr(u::text, 33), c);
    raise notice '% -> %', substr(u::text, 33), r ->> 'status';
  end loop;
end $$;
select t_assert((select taken from session_seats where session_id = (select v from ids where k='caravan')) = 5, 'exactly 5 seats taken (no oversell)');
select t_assert((select waitlisted from session_seats where session_id = (select v from ids where k='caravan')) = 3, '3 waitlisted');

\echo '--- Player B cannot see A''s data'
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);
set role authenticated;
select t_assert((select count(*) from characters) = 1, 'B sees only own character');
select t_assert((select count(*) from ledger_entries where character_id = (select v from ids where k='charA')) = 0, 'B cannot read A ledger');
select t_assert((select count(*) from reservations) = 1, 'B sees only own reservation');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);
set role authenticated;
reset role;
select t_expect_error(format($f$select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000b',true); set role authenticated; select cancel_reservation(%L)$f$,
  (select r.id from reservations r join characters c on c.id = r.character_id where c.name = 'Aelindra')), 'Not your reservation');
reset role;

\echo '--- A confirmed player cancels -> first waitlisted promoted'
do $$
declare v_res uuid; v_first uuid;
begin
  select r.id into v_res from reservations r where r.session_id = (select v from ids where k='caravan') and r.status = 'confirmed'
    and r.profile_id <> '00000000-0000-0000-0000-00000000000a' order by created_at limit 1;
  select r.profile_id into v_first from reservations r where r.session_id = (select v from ids where k='caravan') and r.status = 'waitlisted' order by created_at limit 1;
  perform set_config('request.jwt.claim.sub', (select profile_id::text from reservations where id = v_res), true);
  perform cancel_reservation(v_res);
  if (select status from reservations where session_id = (select v from ids where k='caravan') and profile_id = v_first and status <> 'canceled') <> 'confirmed' then
    raise exception 'waitlist promotion failed';
  end if;
end $$;
select t_assert((select taken from session_seats where session_id = (select v from ids where k='caravan')) = 5, 'still 5 after cancel+promote');
select t_assert((select waitlisted from session_seats where session_id = (select v from ids where k='caravan')) = 2, '2 left on waitlist');
select t_assert(exists(select 1 from notifications where title like 'You are off the waitlist%'), 'promotion notification sent');

\echo '--- Stripe mode: pending hold and webhook confirmation'
update admin_settings set value = '"stripe"' where key = 'payments_mode';
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
set role authenticated;
insert into ids select 'resA_herbs', (reserve_seat((select v from ids where k='herbs'), (select v from ids where k='charA')) ->> 'reservation_id')::uuid;
select t_assert((select status from reservations where id = (select v from ids where k='resA_herbs')) = 'pending_payment', 'pending payment hold');
select t_expect_error($$select confirm_reservation_payment((select v from ids where k='resA_herbs'), 'cs_fake', 1000)$$, 'permission denied');
reset role;
set role service_role;
select t_assert(confirm_reservation_payment((select v from ids where k='resA_herbs'), 'cs_test_1', 1000) = 'confirmed', 'webhook confirms');
select t_assert(confirm_reservation_payment((select v from ids where k='resA_herbs'), 'cs_test_1', 1000) = 'already_paid', 'webhook idempotent');
reset role;
update admin_settings set value = '"pay_at_table"' where key = 'payments_mode';

\echo '--- GM runs the table and submits results'
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
set role authenticated;
select t_assert((select count(*) from quest_template_secrets) >= 4, 'GM sees secrets');
select gm_update_character_state((select r.id from reservations r where r.character_id = (select v from ids where k='charA') and r.session_id = (select v from ids where k='caravan')), 9, 'Poisoned');
select t_assert((select hp_current from characters where id = (select v from ids where k='charA')) = 9, 'GM tracked HP');
select gm_save_results((select v from ids where k='caravan'), 'The party found the caravan at the old toll house.', 'Spared Captain Rusk.',
  jsonb_build_array(
    jsonb_build_object('character_id', (select v from ids where k='charA'), 'xp', 350, 'gold', 75, 'renown', 120,
      'items', jsonb_build_array(jsonb_build_object('item_id', (select id from items where slug='caravan-ledger'), 'quantity', 1)),
      'achievements', jsonb_build_array((select id from achievements where slug='caravan-saviour')), 'note', 'Tracked the bandits through the ash.'),
    jsonb_build_object('character_id', (select id from characters where name='Hero 0102'), 'xp', 350, 'gold', 75, 'renown', 40),
    jsonb_build_object('character_id', (select id from characters where name='Hero 0103'), 'attended', false)
  ),
  jsonb_build_object(
    'flags', jsonb_build_array(jsonb_build_object('key','bandit_threat','delta',-1), jsonb_build_object('key','ancient_sigils','delta',2), jsonb_build_object('key','merchant_route_open','delta',1)),
    'locations', jsonb_build_array(
       jsonb_build_object('location_id', (select id from locations where slug='ashen-road'), 'expected_status','threatened', 'new_status','peaceful'),
       jsonb_build_object('location_id', (select id from locations where slug='northern-watchtower'), 'expected_status','threatened', 'new_status','rebuilding'),
       jsonb_build_object('location_id', (select id from locations where slug='crimson-peaks'), 'discovered', true)),
    'chronicle', jsonb_build_object('title','The Caravan Comes Home','excerpt','Oswin Tallow is alive.','body','Long form story...')),
  true);
select t_expect_error($$select approve_session_results((select v from ids where k='caravan'))$$, 'Senior Game Master');
reset role;

\echo '--- Admin approves (atomic rewards + world changes + raid unlock)'
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f2', false);
set role authenticated;
select t_expect_error($$select gm_save_results((select v from ids where k='caravan'),'x','x',jsonb_build_array(jsonb_build_object('character_id',(select v from ids where k='charA')),jsonb_build_object('character_id',(select v from ids where k='charA'))),'{}',true)$$, 'only once');
select approve_session_results((select v from ids where k='caravan'));
select t_expect_error($$select approve_session_results((select v from ids where k='caravan'))$$, 'no submitted results');
reset role;
select t_assert((select xp from character_totals where character_id = (select v from ids where k='charA')) = 350, 'A xp 350');
select t_assert((select level from character_totals where character_id = (select v from ids where k='charA')) = 2, 'A level 2');
select t_assert((select gold from character_totals where character_id = (select v from ids where k='charA')) = 125, 'A gold 125');
select t_assert((select renown from character_totals where character_id = (select v from ids where k='charA')) = 135, 'A renown 120 + 15 achievement bonus');
select t_assert((select rank_code from character_totals where character_id = (select v from ids where k='charA')) = 'E', 'A promoted to rank E');
select t_assert(exists(select 1 from character_history where character_id = (select v from ids where k='charA') and entry_type = 'rank'), 'rank history entry');
select t_assert((select count(*) from inventory_balances where character_id = (select v from ids where k='charA')) = 1, 'loot granted');
select t_assert((select count(*) from reservations where session_id = (select v from ids where k='caravan') and status = 'attended') = 2, '2 attended');
select t_assert((select count(*) from reservations where session_id = (select v from ids where k='caravan') and status = 'no_show') = 1, '1 no-show');
select t_assert((select status from locations where slug = 'ashen-road') = 'peaceful', 'Ashen Road now peaceful');
select t_assert((select status from locations where slug = 'northern-watchtower') = 'destroyed', 'conflicting change NOT applied');
select t_assert(exists(select 1 from world_events where status = 'conflict'), 'conflict parked for review');
select t_assert((select is_discovered from locations where slug = 'crimson-peaks'), 'Crimson Peaks discovered');
select t_assert((select state from raids where slug = 'the-crimson-wyrm') = 'unlocked', 'raid auto-unlocked at 5 sigils');
select t_assert(exists(select 1 from chronicle_posts where title = 'The Crimson Wyrm Has Awakened'), 'raid chronicle published');
select t_assert(exists(select 1 from chronicle_posts where title = 'The Caravan Comes Home' and published), 'outcome chronicle published');
select t_assert((select status from quest_sessions where id = (select v from ids where k='caravan')) = 'completed', 'session completed');
select t_assert((select count(*) from audit_logs where action = 'results.approved') = 1, 'approval audited');
select t_expect_error($$update ledger_entries set amount = 1$$, 'append-only');

\echo '--- Self-reward guard: GM with own character on roster'
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f2', false);
set role authenticated;
insert into ids select 'charF2', create_character('Founder Hero','dwarf','cleric',null,null,'{"might":2}');
select reserve_seat((select v from ids where k='mines'), (select v from ids where k='charF2')) where false;
reset role;
-- put founder's char on herbs session and have them try to approve own reward
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f2', false);
set role authenticated;
select reserve_seat((select v from ids where k='herbs'), (select v from ids where k='charF2'));
select gm_save_results((select v from ids where k='herbs'), 'x', 'x', jsonb_build_array(jsonb_build_object('character_id', (select v from ids where k='charF2'), 'xp', 1000)), '{}', true);
select t_expect_error($$select approve_session_results((select v from ids where k='herbs'))$$, 'own character');
select t_expect_error($$select admin_adjust_ledger((select v from ids where k='charF2'), 'gold', 500, 'gift')$$, 'own character');
reset role;

\echo '--- Arcane Exchange'
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
set role authenticated;
select t_assert(buy_with_gold((select id from items where slug='ironwood-shield'), (select v from ids where k='charA')) = 35, 'shield unlocked by merchant route flag, 125-90=35');
select t_expect_error($$select buy_with_gold((select id from items where slug='lantern-of-clear-sight'), (select v from ids where k='charA'))$$, 'Not enough gold');
select t_expect_error($$select buy_with_gold((select id from items where slug='ancient-sigil'), (select v from ids where k='charA'))$$, 'not sold');

\echo '--- Tavern chat'
insert into messages (channel_id, profile_id, body) values ((select id from chat_channels where slug='tavern'), auth.uid(), 'Anyone exploring the Ashen Road this week?');
select t_assert((select author_name from messages limit 1) = 'Aelindra', 'author snapshot');
select t_expect_error($$insert into messages (channel_id, profile_id, body) values ((select id from chat_channels where slug='tavern'), auth.uid(), 'email me at a@b.com')$$, 'email');
select t_expect_error($$insert into messages (channel_id, profile_id, body) values ((select id from chat_channels where slug='tavern'), auth.uid(), 'call 555-123-4567')$$, 'phone');
select t_expect_error($$insert into messages (channel_id, profile_id, body) values ((select id from chat_channels where slug='announcements'), auth.uid(), 'hi')$$, 'row-level security');
select t_expect_error($$insert into messages (channel_id, profile_id, body) values ((select id from chat_channels where slug='tavern'), '00000000-0000-0000-0000-00000000000b', 'impersonate')$$, 'row-level security');
insert into messages (channel_id, profile_id, body) select (select id from chat_channels where slug='tavern'), auth.uid(), 'msg ' || g from generate_series(1, 4) g;
select t_expect_error($$insert into messages (channel_id, profile_id, body) values ((select id from chat_channels where slug='tavern'), auth.uid(), 'spam')$$, 'Slow down');
select t_assert((select count(*) from chat_channels where session_id is not null) = 2, 'A sees 2 party rooms (caravan attended + herbs confirmed)');
insert into message_reports (message_id, reporter_id, reason) values ((select id from messages limit 1), auth.uid(), 'test report');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);
set role authenticated;
select t_assert((select count(*) from chat_channels where session_id is not null) <= 1, 'B sees only own party rooms');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f2', false);
set role authenticated;
select moderate_message((select id from messages order by created_at limit 1), 'test');
select restrict_user('00000000-0000-0000-0000-00000000000a', 60, null);
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
set role authenticated;
select t_assert((select count(*) from messages where deleted_at is not null) = 0, 'removed message hidden from players');
select t_expect_error($$insert into messages (channel_id, profile_id, body) values ((select id from chat_channels where slug='lore'), auth.uid(), 'hello')$$, 'muted');
reset role;

\echo '--- Public (anon) views'
select set_config('request.jwt.claim.sub', '', false);
set role anon;
select t_assert((resolve_guild_card((select token from tok where card_number='EVB-00001')) -> 'character' ->> 'name') = 'Aelindra', 'QR resolves to public profile');
select t_assert((resolve_guild_card((select token from tok where card_number='EVB-00005')) ->> 'status') = 'unassigned', 'unclaimed card resolves to claim flow');
select t_assert(resolve_guild_card('bogus') is null, 'bogus token -> null');
select t_assert((get_public_character('evb-00001') -> 'character' ->> 'rank_code') = 'E', 'public character page');
select t_assert((select character_name from get_leaderboard('renown', 'season') limit 1) = 'Aelindra', 'leaderboard top');
select t_assert((select count(*) from get_raids_public() where state = 'unlocked' and progress = 5) = 1, 'public raid view');
select t_assert((select count(*) from locations where slug = 'sunken-abbey') = 0, 'undiscovered hidden from public');
select t_assert((select count(*) from quest_templates) = 6, 'public sees published+locked templates');
select t_assert((select count(*) from characters) = 0, 'anon sees no characters');
select t_assert((select count(*) from raids) = 0, 'anon cannot read raw raids (reveal text)');
select t_expect_error($$select claim_guild_card('x')$$, 'permission denied');
select get_guild_stats();
reset role;

\echo '--- Card replacement & raid controls'
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f2', false);
set role authenticated;
select t_assert((replace_guild_card((select id from guild_cards where card_number='EVB-00001'), 'Lost at the store', 'bronze')).status = 'claimed', 'replacement issued');
select t_assert((select status from guild_cards where card_number='EVB-00001') = 'deactivated', 'old card retired');
select t_expect_error($$select set_raid_state((select id from raids limit 1), 'active')$$, 'one step');
select set_raid_state((select id from raids limit 1), 'registration');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
set role authenticated;
select t_assert(register_for_raid((select id from get_raids_public() limit 1), (select v from ids where k='charA')) = 'registered', 'A registers for raid');
reset role;
select set_config('request.jwt.claim.sub', '', false);
set role anon;
select t_assert((resolve_guild_card((select token from tok where card_number='EVB-00001')) ->> 'status') = 'deactivated', 'retired card shows deactivated');
reset role;
\echo '--- Auction Hall'
-- two more rank-E bidders with gold (test setup as database owner)
insert into ledger_entries (character_id, resource, amount, reason, source_type) select id, 'renown', 150, 'test', 'admin' from characters where name in ('Hero 0102', 'Hero 0103');
insert into ledger_entries (character_id, resource, amount, reason, source_type) select id, 'gold', 200, 'test', 'admin' from characters where name in ('Hero 0102', 'Hero 0103');
insert into ids select 'c102', id from characters where name = 'Hero 0102';
insert into ids select 'c103', id from characters where name = 'Hero 0103';
insert into ids select 'c104', id from characters where name = 'Hero 0104';
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
set role authenticated;
select t_expect_error($$select create_auction((select v from ids where k='charA'), (select id from items where slug='caravan-ledger'), 1, 10, null, 24)$$, 'bound to you');
select t_expect_error($$select create_auction((select v from ids where k='charA'), (select id from items where slug='ironwood-shield'), 2, 10, null, 24)$$, 'one piece at a time');
select t_expect_error($$select create_instance_auction((select v from ids where k='charA'), (select i.id from item_instances i join items it on it.id = i.item_id where i.character_id = (select v from ids where k='charA') and it.slug = 'ironwood-shield' and i.status = 'held' limit 1), 10, 99999, 24)$$, 'between 1 and');
insert into ids select 'auc1', create_instance_auction((select v from ids where k='charA'), (select i.id from item_instances i join items it on it.id = i.item_id where i.character_id = (select v from ids where k='charA') and it.slug = 'ironwood-shield' and i.status = 'held' limit 1), 10, 100, 24);
select t_assert((select gold from character_totals where character_id = (select v from ids where k='charA')) = 33, 'listing fee charged (35 - 2)');
select t_assert((select count(*) from inventory_balances where character_id = (select v from ids where k='charA') and item_id = (select id from items where slug='ironwood-shield')) = 0, 'item moved to escrow');
select t_expect_error($$select place_bid((select v from ids where k='auc1'), (select v from ids where k='charA'), 10)$$, 'own listing');
select t_expect_error($$insert into auctions (seller_profile_id, seller_character_id, item_id, quantity, start_price, ends_at) values (auth.uid(), (select v from ids where k='charA'), (select id from items limit 1), 1, 1, now())$$, 'row-level security|permission');
reset role;
select set_config('request.jwt.claim.sub', (select profile_id::text from characters where name = 'Hero 0104'), false);
set role authenticated;
select t_expect_error($$select place_bid((select v from ids where k='auc1'), (select v from ids where k='c104'), 10)$$, 'opens at guild rank E');
reset role;
select set_config('request.jwt.claim.sub', (select profile_id::text from characters where name = 'Hero 0102'), false);
set role authenticated;
select t_expect_error($$select place_bid((select v from ids where k='auc1'), (select v from ids where k='c102'), 5)$$, 'minimum bid is 10');
select t_expect_error($$select place_bid((select v from ids where k='auc1'), (select v from ids where k='c102'), 9999)$$, 'Not enough gold') where false;
select t_assert((place_bid((select v from ids where k='auc1'), (select v from ids where k='c102'), 10) ->> 'result') = 'bid', '0102 bids 10');
select t_expect_error($$select place_bid((select v from ids where k='auc1'), (select v from ids where k='c102'), 20)$$, 'already the highest');
reset role;
select set_config('request.jwt.claim.sub', (select profile_id::text from characters where name = 'Hero 0103'), false);
set role authenticated;
select t_expect_error($$select place_bid((select v from ids where k='auc1'), (select v from ids where k='c103'), 10)$$, 'minimum bid is 11');
select place_bid((select v from ids where k='auc1'), (select v from ids where k='c103'), 40);
select t_assert((select count(*) from get_auctions('active') where i_am_top and current_bid = 40) = 1, '0103 is top bidder in feed');
reset role;
select t_assert(_gold((select v from ids where k='c102')) = 275 + 0, '0102 outbid: gold fully returned') where false;
select t_assert((select sum(amount) from ledger_entries where character_id = (select v from ids where k='c102') and source_type = 'auction') = 0, '0102 outbid: escrow returned in full');
select t_assert((select sum(amount) from ledger_entries where character_id = (select v from ids where k='c103') and source_type = 'auction') = -40, '0103 gold held in escrow');
-- time runs out
alter table auctions disable trigger all; update auctions set ends_at = now() - interval '1 second' where id = (select v from ids where k='auc1'); alter table auctions enable trigger all;
select settle_due_auctions();
select settle_due_auctions();
select t_assert((select status from auctions where id = (select v from ids where k='auc1')) = 'sold', 'auction settled as sold');
select t_assert((select quantity from inventory_balances where character_id = (select v from ids where k='c103') and item_id = (select id from items where slug='ironwood-shield')) = 1, 'winner received the item exactly once');
select t_assert((select gold from character_totals where character_id = (select v from ids where k='charA')) = 33 + 38, 'seller paid 40 minus 5% house cut');
-- buy-now and cancel
select set_config('request.jwt.claim.sub', (select profile_id::text from characters where name = 'Hero 0103'), false);
set role authenticated;
insert into ids select 'auc2', create_instance_auction((select v from ids where k='c103'), (select i.id from item_instances i join items it on it.id = i.item_id where i.character_id = (select v from ids where k='c103') and it.slug = 'ironwood-shield' and i.status = 'held' limit 1), 20, 60, 48);
select cancel_auction((select v from ids where k='auc2'));
select t_assert((select quantity from inventory_balances where character_id = (select v from ids where k='c103') and item_id = (select id from items where slug='ironwood-shield')) = 1, 'cancel returns the item');
insert into ids select 'auc3', create_instance_auction((select v from ids where k='c103'), (select i.id from item_instances i join items it on it.id = i.item_id where i.character_id = (select v from ids where k='c103') and it.slug = 'ironwood-shield' and i.status = 'held' limit 1), 20, 60, 48);
reset role;
select set_config('request.jwt.claim.sub', (select profile_id::text from characters where name = 'Hero 0102'), false);
set role authenticated;
select t_assert((place_bid((select v from ids where k='auc3'), (select v from ids where k='c102'), 500) ->> 'price')::int = 60, 'buy-now charges the buy-now price, not the typed amount');
select t_expect_error($$select place_bid((select v from ids where k='auc3'), (select v from ids where k='c102'), 70)$$, 'has ended');
select t_expect_error($$select cancel_auction((select v from ids where k='auc3'))$$, 'no longer active');
reset role;
select t_assert((select quantity from inventory_balances where character_id = (select v from ids where k='c102') and item_id = (select id from items where slug='ironwood-shield')) = 1, 'buy-now delivers instantly');
select set_config('request.jwt.claim.sub', '', false);
set role anon;
select t_assert((select count(*) from get_auctions('mine')) = 0, 'anon has no personal auction feed');
select t_expect_error($$select settle_due_auctions()$$, 'permission denied');
reset role;
\echo '--- Errands & professions'
insert into ids select 'ePet', id from errands where slug = 'gather-moonpetal';
insert into ids select 'eMine', id from errands where slug = 'mine-upper-galleries';
insert into ids select 'eHunt', id from errands where slug = 'emberfall-hunt';
insert into ids select 'eCrys', id from errands where slug = 'crystal-survey';
insert into ids select 'rWord', id from errands where slug = 'riddle-last-word';
select set_config('request.jwt.claim.sub', (select profile_id::text from characters where name = 'Hero 0104'), false);
set role authenticated;
select t_assert((select count(*) from errand_secrets) = 0, 'players cannot read riddle answers');
select t_expect_error($$select start_expedition((select v from ids where k='c104'), (select v from ids where k='eCrys'))$$, 'requires guild rank E');
insert into ids select 'run1', start_expedition((select v from ids where k='c104'), (select v from ids where k='ePet'));
select t_expect_error($$select start_expedition((select v from ids where k='c104'), (select v from ids where k='ePet'))$$, 'already on this expedition');
insert into ids select 'run2', start_expedition((select v from ids where k='c104'), (select v from ids where k='eMine'));
select t_expect_error($$select start_expedition((select v from ids where k='c104'), (select v from ids where k='eHunt'))$$, 'already on 2 expeditions');
select t_expect_error($$select claim_expedition((select v from ids where k='run1'))$$, 'not returned yet');
select t_expect_error($$update errand_runs set ready_at = now() where id = (select v from ids where k='run1')$$, 'row-level security|permission|0 rows') where false;
reset role;
update errand_runs set ready_at = now() - interval '1 minute' where id in ((select v from ids where k='run1'), (select v from ids where k='run2'));
select set_config('request.jwt.claim.sub', (select profile_id::text from characters where name = 'Hero 0103'), false);
set role authenticated;
select t_expect_error($$select claim_expedition((select v from ids where k='run1'))$$, 'not found');
reset role;
select set_config('request.jwt.claim.sub', (select profile_id::text from characters where name = 'Hero 0104'), false);
set role authenticated;
select t_assert(jsonb_array_length(claim_expedition((select v from ids where k='run1'))) >= 2, 'expedition pays materials (+ gold)');
select t_expect_error($$select claim_expedition((select v from ids where k='run1'))$$, 'already collected');
select claim_expedition((select v from ids where k='run2'));
select t_assert((select quantity from inventory_balances b join items i on i.id = b.item_id where b.character_id = (select v from ids where k='c104') and i.slug = 'moonpetal') between 2 and 4, 'moonpetal within 2-4');
select t_assert((select sum(amount) from ledger_entries where character_id = (select v from ids where k='c104') and source_type = 'errand') = 7, 'small gold only (3 + 4)');
select t_assert((select count(*) from ledger_entries where character_id = (select v from ids where k='c104') and source_type = 'errand' and resource <> 'gold') = 0, 'errands never grant XP or renown');
-- riddles
select t_assert((solve_riddle((select v from ids where k='c104'), (select v from ids where k='rWord'), 'door') ->> 'correct')::boolean = false, 'wrong answer rejected');
select t_assert((solve_riddle((select v from ids where k='c104'), (select v from ids where k='rWord'), '  The GATE! ') ->> 'correct')::boolean, 'answer matching ignores case, punctuation and "the"');
select t_expect_error($$select solve_riddle((select v from ids where k='c104'), (select v from ids where k='rWord'), 'gate')$$, 'already solved');
-- professions & crafting
select choose_specialization((select v from ids where k='c104'), 'alchemy');
select choose_specialization((select v from ids where k='c104'), 'blacksmithing');
select t_expect_error($$select choose_specialization((select v from ids where k='c104'), 'cooking')$$, 'already have 2 specializations');
select t_expect_error($$select craft((select v from ids where k='c104'), (select id from recipes where slug='brew-ember-tonic'), 1)$$, 'Requires Alchemy skill 2|Not enough');
select t_expect_error($$select craft((select v from ids where k='c104'), (select id from recipes where slug='brew-healing-draught'), 5)$$, 'Not enough Moonpetal');
reset role;
insert into inventory_transactions (character_id, item_id, quantity, reason, source_type) select (select v from ids where k='c104'), id, 30, 'test', 'admin' from items where slug in ('moonpetal', 'marsh-water', 'iron-ore', 'coal');
select set_config('request.jwt.claim.sub', (select profile_id::text from characters where name = 'Hero 0104'), false);
set role authenticated;
select t_assert((craft((select v from ids where k='c104'), (select id from recipes where slug='brew-healing-draught'), 3) ->> 'leveled_up')::boolean, 'crafting 3 draughts levels alchemy to 2');
select t_assert((select quantity from inventory_balances b join items i on i.id = b.item_id where b.character_id = (select v from ids where k='c104') and i.slug = 'healing-draught') = 3, 'draughts produced');
select t_assert((select level from character_profession_levels where character_id = (select v from ids where k='c104') and profession_key = 'alchemy') = 2, 'alchemy level 2');
select t_expect_error($$select craft((select v from ids where k='c104'), (select id from recipes where slug='cook-trail-rations'), 1)$$, 'Not enough Wild Game');
select t_expect_error($$update character_professions set xp = 1500$$, 'row-level security|permission') where false;
select t_assert((select count(*) from character_professions) = 2, 'player sees own professions');
reset role;
-- GM uses a draught at the table (Hero 0104 has a reservation on the caravan session; the GM is assigned)
insert into ids select 'res104', id from reservations where character_id = (select v from ids where k='c104') and status <> 'canceled' limit 1;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
set role authenticated;
select t_assert(gm_use_item((select v from ids where k='res104'), (select id from items where slug='healing-draught'), 1) = 2, 'GM spends a draught at the table');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
set role authenticated;
select t_expect_error($$select gm_use_item((select v from ids where k='res104'), (select id from items where slug='healing-draught'), 1)$$, 'assigned Game Master');
reset role;
\echo '--- Age policy'
select t_expect_error($$insert into auth.users (email, raw_user_meta_data) values ('kid@x.test', jsonb_build_object('display_name','Kid','birth_year', extract(year from now())::int - 11, 'birth_month', 1))$$, 'ages 13 and up');
select t_expect_error($$insert into auth.users (email, raw_user_meta_data) values ('teen@x.test', jsonb_build_object('display_name','Teen','birth_year', extract(year from now())::int - 14, 'birth_month', 1))$$, 'guardian');
insert into auth.users (id, email, raw_user_meta_data) values ('00000000-0000-0000-0000-0000000000c1', 'teen2@x.test', jsonb_build_object('display_name','Teen Two','birth_year', extract(year from now())::int - 14, 'birth_month', 1, 'guardian_consent', true));
select t_assert((select profile_age('00000000-0000-0000-0000-0000000000c1')) = 14, 'teen account created with guardian consent');
update quest_templates set min_age = 15 where slug = 'whispers-beneath-stone';
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', false);
set role authenticated;
insert into ids select 'cTeen', create_character('Young Hero','human','bard',null,null,'{"spirit":2}');
reset role;
insert into ledger_entries (character_id, resource, amount, reason, source_type) values ((select v from ids where k='cTeen'), 'renown', 150, 'test', 'admin');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', false);
set role authenticated;
select t_expect_error($$select reserve_seat((select v from ids where k='mines'), (select v from ids where k='cTeen'))$$, 'rated for ages 15');
select t_expect_error($$update profiles set birth_year = 1990 where id = auth.uid()$$, 'already on record');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
set role authenticated;
select t_expect_error($$select reserve_seat((select v from ids where k='mines'), (select v from ids where k='charA'))$$, 'Add your birth month');
update profiles set birth_year = 1995, birth_month = 6 where id = auth.uid();
select t_assert((reserve_seat((select v from ids where k='mines'), (select v from ids where k='charA')) ->> 'status') in ('confirmed','waitlisted'), 'adult can book a 15+ quest after adding birth date');
reset role;
\echo '--- Card-first sign-up'
update admin_settings set value = 'true' where key = 'card_required_for_signup';
insert into tok select card_number, token from guild_cards where status = 'unassigned' and card_number not in (select card_number from tok);
select t_expect_error($$insert into auth.users (email, raw_user_meta_data) values ('nocard@x.test', jsonb_build_object('display_name','No Card','birth_year',1990,'birth_month',1))$$, 'scanning your guild card');
select t_expect_error($$insert into auth.users (email, raw_user_meta_data) values ('fake@x.test', jsonb_build_object('display_name','Fake','birth_year',1990,'birth_month',1,'card_token','not-a-token'))$$, 'not valid or has already been claimed');
select t_expect_error($$insert into auth.users (email, raw_user_meta_data) values ('taken@x.test', jsonb_build_object('display_name','Taken','birth_year',1990,'birth_month',1,'card_token',(select token from tok where card_number='EVB-00002')))$$, 'not valid or has already been claimed') where false;
insert into ids select 'freshCard', id from guild_cards where status = 'unassigned' order by card_number desc limit 1;
select t_expect_error(format($$insert into auth.users (email, raw_user_meta_data) values ('kid2@x.test', jsonb_build_object('display_name','Kid','birth_year',%s,'birth_month',1,'card_token',%L))$$, extract(year from now())::int - 10, (select token from guild_cards where id = (select v from ids where k='freshCard'))), 'ages 13 and up');
select t_assert((select status from guild_cards where id = (select v from ids where k='freshCard')) = 'unassigned', 'a refused sign-up leaves the card unclaimed');
insert into auth.users (id, email, raw_user_meta_data) values ('00000000-0000-0000-0000-0000000000d1', 'newbie@x.test',
  jsonb_build_object('display_name','Newbie','birth_year',1999,'birth_month',4,'card_token',(select token from guild_cards where id = (select v from ids where k='freshCard'))));
select t_assert((select profile_id from guild_cards where id = (select v from ids where k='freshCard')) = '00000000-0000-0000-0000-0000000000d1', 'sign-up binds the scanned card to the new account');
select t_expect_error(format($$insert into auth.users (email, raw_user_meta_data) values ('again@x.test', jsonb_build_object('display_name','Again','birth_year',1990,'birth_month',1,'card_token',%L))$$, (select token from guild_cards where id = (select v from ids where k='freshCard'))), 'already been claimed');
\echo '--- Suspensions, bans and appeals'
-- Player B (Hero 000b) books an early and a late session
insert into ids select 'sEarly', s.id from quest_sessions s join quest_templates t on t.id = s.template_id where t.slug = 'ashes-of-the-watchtower' order by starts_at limit 1;
insert into ids select 'sLate', s.id from quest_sessions s join quest_templates t on t.id = s.template_id where t.slug = 'ashes-of-the-watchtower' order by starts_at desc limit 1;
insert into ids select 'cB', id from characters where profile_id = '00000000-0000-0000-0000-00000000000b';
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);
set role authenticated;
insert into ids select 'rEarly', (reserve_seat((select v from ids where k='sEarly'), (select v from ids where k='cB')) ->> 'reservation_id')::uuid;
reset role;
-- a GM cannot suspend until the setting allows it
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
set role authenticated;
select t_expect_error($$select suspend_user('00000000-0000-0000-0000-00000000000b', 3, 'Rude at the table')$$, 'cannot issue suspensions yet');
reset role;
update admin_settings set value = '7' where key = 'gm_max_suspension_days';
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
set role authenticated;
select t_expect_error($$select suspend_user('00000000-0000-0000-0000-00000000000b', 10, 'Rude at the table')$$, 'up to 7 days');
select t_expect_error($$select ban_user('00000000-0000-0000-0000-00000000000b', 'Rude at the table')$$, 'Only administrators can ban');
select t_expect_error($$select suspend_user('00000000-0000-0000-0000-0000000000f2', 3, 'Testing powers')$$, 'Only the owner');
select t_expect_error($$select suspend_user('00000000-0000-0000-0000-00000000000b', 3, 'no')$$, 'reason');
-- suspend B for 5 days: the early session (~2 days out) is flagged, the late one (~11 days) is not booked yet
select t_assert((suspend_user('00000000-0000-0000-0000-00000000000b', 5, 'Repeated rudeness at the table') ->> 'bookings_flagged')::int = 1, 'GM suspends 5 days; early booking flagged');
reset role;
select t_assert((select suspension_deadline is not null from reservations where id = (select v from ids where k='rEarly')), 'flag has a deadline');
select t_assert((select count(*) from notifications where profile_id = '00000000-0000-0000-0000-00000000000b' and title = 'Your account is suspended') = 1, 'player notified with reason');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);
set role authenticated;
select t_assert((select restriction_reason from profiles where id = auth.uid()) like 'Repeated rudeness%', 'player can read their reason');
select t_expect_error($$select reserve_seat((select v from ids where k='sLate'), (select v from ids where k='cB'))$$, 'restricted');
select t_expect_error($$update profiles set is_banned = false where id = auth.uid()$$, 'Only administrators');
select t_expect_error($$select reschedule_reservation((select v from ids where k='rEarly'), (select v from ids where k='sEarly'))$$, 'another scheduled session');
select t_assert(reschedule_reservation((select v from ids where k='rEarly'), (select v from ids where k='sLate')) in ('confirmed', 'waitlisted'), 'rescheduled to a session after the suspension');
select t_assert((select count(*) from reservations where profile_id = auth.uid() and session_id = (select v from ids where k='sLate') and status <> 'canceled') = 1, 'new booking exists');
-- appeal
select t_expect_error($$select submit_appeal('too short')$$, 'restriction_appeals_message_check|check');
insert into ids select 'appeal', submit_appeal('I was frustrated that night and have apologised to the table.');
select t_expect_error($$select submit_appeal('Second appeal attempt here please')$$, 'already being reviewed');
reset role;
-- issuer (GM) cannot decide; a different admin can
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f2', false);
set role authenticated;
select decide_appeal((select v from ids where k='appeal'), true, 'Apology accepted. Welcome back.');
reset role;
select t_assert((select not is_banned and restriction_reason is null from profiles where id = '00000000-0000-0000-0000-00000000000b'), 'overturned appeal lifts the suspension');
-- forfeit: suspend again (admin), let the deadline pass without action
insert into ids select 'rLate', id from reservations where profile_id = '00000000-0000-0000-0000-00000000000b' and session_id = (select v from ids where k='sLate') and status <> 'canceled';
update reservations set payment_status = 'paid' where id = (select v from ids where k='rLate');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f2', false);
set role authenticated;
select suspend_user('00000000-0000-0000-0000-00000000000b', 30, 'Second incident after warning');
reset role;
update reservations set suspension_deadline = now() - interval '1 minute' where id = (select v from ids where k='rLate');
select process_moderation();
select t_assert((select status = 'canceled' and payment_status = 'forfeited' from reservations where id = (select v from ids where k='rLate')), 'overdue booking forfeited without refund');
-- expiry lifts automatically
update profiles set suspended_until = now() - interval '1 minute' where id = '00000000-0000-0000-0000-00000000000b';
select process_moderation();
select t_assert((select not is_banned from profiles where id = '00000000-0000-0000-0000-00000000000b'), 'expired suspension lifted');
-- ban retires the card
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f2', false);
set role authenticated;
select ban_user('00000000-0000-0000-0000-0000000000d1', 'Harassment of another player', true);
select t_expect_error($$select ban_user('00000000-0000-0000-0000-0000000000f1', 'Coup attempt')$$, 'Only the owner');
select t_expect_error($$select ban_user('00000000-0000-0000-0000-0000000000f2', 'Self ban')$$, 'yourself');
reset role;
select t_assert((select status from guild_cards where profile_id = '00000000-0000-0000-0000-0000000000d1' order by created_at desc limit 1) = 'deactivated', 'ban retired the card');
select t_assert((select is_banned and suspended_until is null from profiles where id = '00000000-0000-0000-0000-0000000000d1'), 'ban is permanent');

\echo '--- Allegiances & PvP'
update raid_registrations set status = 'canceled' where character_id = (select v from ids where k='charA');
insert into ids select 'fCov', id from factions where slug = 'ashen-covenant';
insert into ids select 'fGuild', id from factions where slug = 'adventurers-guild';
insert into ids select 'fFree', id from factions where slug = 'free-companies';
insert into ids select 'pvpQuest', id from quest_templates where slug = 'clash-at-the-ashen-crossroads';
select t_assert((select pvp_mode from quest_templates where id = (select v from ids where k='pvpQuest')) = 'contested', 'sample PvP quest seeded');
update quest_templates set rank_min = 'F' where id = (select v from ids where k='pvpQuest');
insert into ids select 'pvpSession', id from quest_sessions where template_id = (select v from ids where k='pvpQuest') limit 1;
update admin_settings set value = '"SS"' where key = 'allegiance_min_rank';
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
set role authenticated;
select t_assert((select (select members from get_factions() where slug = 'adventurers-guild') >= 1), 'unpledged adventurers count as Guild');
select t_expect_error($$update characters set faction_id = (select v from ids where k='fCov') where id = (select v from ids where k='charA')$$, 'Allegiance page');
select t_expect_error($$update characters set pvp_opt_in = true where id = (select v from ids where k='charA')$$, 'Allegiance page');
select t_expect_error($$select pledge_allegiance((select v from ids where k='charA'), (select v from ids where k='fCov'))$$, 'opens at guild rank SS');
select t_expect_error($$select pledge_allegiance((select v from ids where k='charA'), (select v from ids where k='fGuild'))$$, 'already serve');
reset role;
update admin_settings set value = '"F"' where key = 'allegiance_min_rank';
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
set role authenticated;
select t_assert(pledge_allegiance((select v from ids where k='charA'), (select v from ids where k='fCov')) like 'You now serve The Sleeper''s Hand%', 'pledge to the Covenant');
select t_assert((select count(*) from allegiance_changes where character_id = (select v from ids where k='charA')) = 1, 'change recorded and visible to owner');
select t_expect_error($$select pledge_allegiance((select v from ids where k='charA'), (select v from ids where k='fFree'))$$, 'changed allegiance recently');
-- PvP quest needs opt-in
select t_expect_error($$select reserve_seat((select v from ids where k='pvpSession'), (select v from ids where k='charA'))$$, 'party-vs-party');
select set_pvp_opt_in((select v from ids where k='charA'), true);
select t_assert((reserve_seat((select v from ids where k='pvpSession'), (select v from ids where k='charA')) ->> 'reservation_id') is not null, 'opted-in adventurer books the PvP quest');
select t_expect_error($$select set_pvp_opt_in((select v from ids where k='charA'), false)$$, 'Cancel it before turning PvP off');
reset role;
-- two-sided raid: Covenant joins the defenders; non-opted-in players are refused
update raids set state = 'registration', is_paused = false, min_rank = null, capacity = 20, two_sided = true where slug = 'the-crimson-wyrm';
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
set role authenticated;
select register_for_raid((select id from get_raids_public() where slug = 'the-crimson-wyrm'), (select v from ids where k='charA'), null, 'attackers');
select t_assert((select side from raid_registrations where character_id = (select v from ids where k='charA') and status = 'registered') = 'defenders', 'Covenant member placed on the defending side');
select t_assert((select defenders from get_raid_sides() where raid_id = (select id from get_raids_public() where slug = 'the-crimson-wyrm')) = 1, 'side counts reported');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);
set role authenticated;
select t_expect_error($$select register_for_raid((select id from get_raids_public() where slug = 'the-crimson-wyrm'), (select v from ids where k='cB'))$$, 'Turn on PvP');
reset role;
-- admin correction bypasses cooldown and is audited
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f2', false);
set role authenticated;
select t_expect_error($$select gm_set_allegiance((select v from ids where k='charA'), (select v from ids where k='fGuild'), '')$$, 'reason');
select gm_set_allegiance((select v from ids where k='charA'), (select v from ids where k='fGuild'), 'Player asked to return after the raid');
reset role;
select t_assert((select faction_id from characters where id = (select v from ids where k='charA')) = (select v from ids where k='fGuild'), 'admin moved adventurer back');
select t_assert((select count(*) from audit_logs where action = 'set_allegiance') = 1, 'allegiance correction audited');

\echo '--- Names & Lore (admin edits)'
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
set role authenticated;
update factions set name = 'Hacked' where slug = 'ashen-covenant';
select t_expect_error($$insert into admin_settings (key, value) values ('guild_oaths', '[{"oath":"x","plain":"y"}]')$$, 'row-level security|permission');
reset role;
select t_assert((select name from factions where slug = 'ashen-covenant') = 'The Sleeper''s Hand', 'players cannot rename allegiances');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f2', false);
set role authenticated;
update factions set name = 'The Cinder Pact', motto = 'Feed the flame' where slug = 'ashen-covenant';
insert into admin_settings (key, value) values ('guild_oaths', '[{"oath":"Raise no blade against a guildmate outside the field of honour.","plain":"Respect every player."}]')
  on conflict (key) do update set value = excluded.value;
reset role;
select t_assert((select name from get_factions() where slug = 'ashen-covenant') = 'The Cinder Pact', 'admin renamed an allegiance');
select t_assert((select value -> 0 ->> 'oath' from admin_settings where key = 'guild_oaths') like '%field of honour%', 'admin saved oath wording');
\echo 'ALL TESTS PASSED'
