\set ON_ERROR_STOP 1
\pset format unaligned
\pset tuples_only on
-- GM Table: check-in and walk-ins, scripts, foe tracker (20261129000003_gm_table.sql). Runs after builder_test.sql.
\echo '--- GM Table'
reset role;
select set_config('request.jwt.claim.sub', '', false);
insert into auth.users (id, email, raw_user_meta_data) values
 ('00000000-0000-0000-0000-0000000000f7', 'walkin@x.test', '{"display_name":"Walk In Wendy"}'),
 ('00000000-0000-0000-0000-0000000000f8', 'booked@x.test', '{"display_name":"Booked Bo"}');
create temp table gt (k text primary key, v uuid);
grant all on gt to authenticated, anon, service_role;
with x as (insert into characters (profile_id, rule_set_id, name, species, class, attributes, hp_current, hp_max, lineage, level, build, sheet, rules_version, approved_at)
  values ('00000000-0000-0000-0000-0000000000f7', (select id from rule_sets where is_active), 'Wendy Reed', 'Halfling', 'Luminary', '{}', 20, 20,
          'Riverfoot', 1, '{"v":1}', '{"hp":20,"recovery":{"n":1,"die":"d8"}}', 'v0.2', now()) returning id)
insert into gt select 'walkin', id from x;
with x as (insert into characters (profile_id, rule_set_id, name, species, class, attributes, hp_current, hp_max, lineage, level, build, sheet, rules_version, approved_at)
  values ('00000000-0000-0000-0000-0000000000f8', (select id from rule_sets where is_active), 'Bo Stone', 'Dwarf', 'Vanguard', '{}', 28, 28,
          'Hearthguard', 1, '{"v":1}', '{"hp":28,"recovery":{"n":1,"die":"d10"}}', 'v0.2', now()) returning id)
insert into gt select 'booked', id from x;
with x as (insert into quest_sessions (template_id, starts_at, venue, capacity, gm_id)
  values ((select id from quest_templates where slug = 'the-missing-caravan'), now(), 'TEST', 4, '00000000-0000-0000-0000-0000000000a1') returning id)
insert into gt select 'sess', id from x;
-- Bo booked online; a third player booked but never shows.
insert into reservations (session_id, profile_id, character_id, status, payment_status)
values ((select v from gt where k='sess'), '00000000-0000-0000-0000-0000000000f8', (select v from gt where k='booked'), 'confirmed', 'pay_at_table'),
       ((select v from gt where k='sess'), '00000000-0000-0000-0000-0000000000e1', (select id from characters where name = 'Mara'), 'confirmed', 'pay_at_table');

-- Players can't search, check in or run foes.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f7', false);
set role authenticated;
select t_assert((select count(*) from gm_find_adventurers('Bo')) = 0, 'players get no search results');
select t_expect_error($$select gm_checkin((select v from gt where k='sess'), (select v from gt where k='walkin'))$$, 'Game Master');
select t_expect_error($$select live_foe_add((select v from gt where k='sess'), 'bandit', 'Bandit', 9, 12, 1, 2)$$, 'Game Master');

-- The GM checks people in.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
select t_assert((select count(*) from gm_find_adventurers('wendy')) = 1, 'GM finds an adventurer by name');
select t_assert((select count(*) from gm_find_adventurers('Booked')) = 1, 'GM finds an adventurer by player name');
select t_assert((select count(*) from gm_find_adventurers('x')) = 0, 'one-letter searches return nothing');
select gm_checkin((select v from gt where k='sess'), (select v from gt where k='booked'));
select t_assert((select checked_in_at is not null from reservations where character_id = (select v from gt where k='booked') and session_id = (select v from gt where k='sess')), 'booked player checked in');
select gm_checkin((select v from gt where k='sess'), (select v from gt where k='walkin'));
select t_assert((select count(*) from reservations where session_id = (select v from gt where k='sess') and status <> 'canceled') = 3, 'walk-in gets a booking');
select t_assert(live_start((select v from gt where k='sess')) = 2, 'start: only the two checked-in players');
select t_assert((select count(*) from live_sheets where session_id = (select v from gt where k='sess')) = 2, 'two live sheets');
-- The late arrival is checked in after the start and gets a sheet at once.
select gm_checkin((select v from gt where k='sess'), (select id from characters where name = 'Mara'));
select t_assert((select count(*) from live_sheets where session_id = (select v from gt where k='sess')) = 3, 'late check-in joins the live table');
select gm_checkin((select v from gt where k='sess'), (select v from gt where k='walkin'));
select t_assert((select count(*) from reservations where session_id = (select v from gt where k='sess') and status <> 'canceled') = 3, 'checking in twice adds nothing');

-- Script and scenes.
select live_set_script((select v from gt where k='sess'), 'the-missing-caravan');
select t_assert((select live_scene_toggle((select v from gt where k='sess'), 'the-missing-caravan:3')) ? 'the-missing-caravan:3', 'scene ticked');
select t_assert(not ((select live_scene_toggle((select v from gt where k='sess'), 'the-missing-caravan:3')) ? 'the-missing-caravan:3'), 'scene unticked');

-- Foes.
select t_assert(live_foe_add((select v from gt where k='sess'), 'bandit', 'Bandit', 9, 12, 1, 2) = 2, 'two bandits added');
select t_assert((select string_agg(name, ',' order by sort) from live_foes) = 'Bandit 1,Bandit 2', 'foes numbered');
select t_assert((select (live_foe_mark((select id from live_foes where name = 'Bandit 1'), '{"hp_delta":-20}')).defeated), 'foe at 0 HP is defeated');
select live_foe_mark((select id from live_foes where name = 'Bandit 2'), '{"condition":"Prone"}');
select t_assert((select 'Prone' = any (conditions) from live_foes where name = 'Bandit 2'), 'foe condition');
select t_assert(live_foe_clear((select v from gt where k='sess')) = 1, 'clear removes defeated foes');
select t_expect_error($$update live_foes set hp = 99$$, 'permission denied');
reset role;
\echo 'GM TABLE TESTS PASSED'
