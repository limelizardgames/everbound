\set ON_ERROR_STOP 1
\pset format unaligned
\pset tuples_only on
-- Character builder, approvals and live play (20261129000001_character_builder.sql).
-- Runs after flow_test.sql in the same database (reuses its helpers and the GM "GM Kira").
\echo '--- Character builder and live play'
reset role;
select set_config('request.jwt.claim.sub', '', false);
update admin_settings set value = 'false' where key = 'card_required_for_signup';
insert into auth.users (id, email, raw_user_meta_data) values
 ('00000000-0000-0000-0000-0000000000e1', 'e1@x.test', '{"display_name":"Mara Player"}'),
 ('00000000-0000-0000-0000-0000000000e2', 'e2@x.test', '{"display_name":"Other Player"}');
create temp table bt (k text primary key, v uuid);
grant all on bt to authenticated, anon, service_role;
insert into bt values ('gm', '00000000-0000-0000-0000-0000000000a1'), ('p1', '00000000-0000-0000-0000-0000000000e1'), ('p2', '00000000-0000-0000-0000-0000000000e2');
-- An approved new-system character (written as the server would: no auth.uid()).
with x as (
  insert into characters (profile_id, rule_set_id, name, species, class, attributes, hp_current, hp_max, lineage, level, build, sheet, rules_version, approved_at)
  values ((select v from bt where k='p1'), (select id from rule_sets where is_active), 'Mara', 'Halfling', 'Wildstrider', '{}'::jsonb, 22, 22,
          'Riverfoot', 1, '{"v":1,"name":"Mara"}'::jsonb, '{"hp":22,"recovery":{"n":1,"die":"d8"}}'::jsonb, 'v0.2', now())
  returning id) insert into bt select 'char', id from x;
with x as (
  insert into quest_sessions (template_id, starts_at, venue, capacity, gm_id)
  values ((select id from quest_templates order by created_at limit 1), now() - interval '1 hour', 'TEST', 6, (select v from bt where k='gm'))
  returning id) insert into bt select 'sess', id from x;
with x as (
  insert into reservations (session_id, profile_id, character_id, status)
  values ((select v from bt where k='sess'), (select v from bt where k='p1'), (select v from bt where k='char'), 'confirmed')
  returning id) insert into bt select 'res', id from x;

-- Player: can't touch the official sheet, can edit notes, can't edit backstory once approved.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', false);
set role authenticated;
select t_expect_error($$update characters set build = '{"v":1,"name":"Cheat"}' where name = 'Mara'$$, 'only be changed by a Game Master');
select t_expect_error($$update characters set sheet = '{"hp":99}' where name = 'Mara'$$, 'only be changed by a Game Master');
select t_expect_error($$update characters set backstory = 'New past' where name = 'Mara'$$, 'approval');
select t_expect_error($$update characters set name = 'Mara the Great' where name = 'Mara'$$, 'approval');
select set_character_notes((select v from bt where k='char'), 'Owes Pip 5 gold');
select t_assert((select notes from characters where name = 'Mara') = 'Owes Pip 5 gold', 'player edits own notes');
select t_expect_error($$insert into character_requests (profile_id, kind, build, sheet) values (auth.uid(), 'new', '{}', '{}')$$, 'permission denied');
insert into character_drafts (profile_id, build) values (auth.uid(), '{"v":1,"name":"Draft"}');
select t_assert((select count(*) from character_drafts) = 1, 'player saves own draft');
select t_expect_error($$select live_start((select v from bt where k='sess'))$$, 'Game Master');
select t_expect_error($$select gm_grant_portrait((select v from bt where k='char'), 'Earned a cloak', 3)$$, 'Game Master');

-- Other player sees none of it.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e2', false);
select t_assert((select count(*) from character_drafts) = 0, 'drafts are private');
select t_expect_error($$select set_character_notes((select v from bt where k='char'), 'hijack')$$, 'not found');

-- GM runs the session.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
select t_assert(live_start((select v from bt where k='sess')) = 1, 'GM starts session: one live sheet');
select t_assert(live_start((select v from bt where k='sess')) = 0, 'starting again adds nothing');
insert into bt select 'live', id from live_sheets where reservation_id = (select v from bt where k='res');
select t_assert((select hp = 22 and hp_max = 22 from live_sheets where id = (select v from bt where k='live')), 'live sheet starts at full HP');
select t_assert((select (live_mark((select v from bt where k='live'), '{"hp_delta":-30}')).hp) = 0, 'HP clamps at 0');
select t_assert((select 'Downed' = any (conditions) from live_sheets where id = (select v from bt where k='live')), '0 HP adds Downed');
select live_mark((select v from bt where k='live'), '{"last_breath":{"s":3,"f":0}}');
select live_mark((select v from bt where k='live'), '{"token":1}');
select live_mark((select v from bt where k='live'), '{"condition":"Hidden"}');
select t_expect_error($$select live_mark((select v from bt where k='live'), '{"condition":"Invisible"}')$$, 'Unknown condition');
select live_end_fight((select v from bt where k='sess'));
select t_assert((select hp = 1 and not ('Downed' = any (conditions)) and not ('Hidden' = any (conditions)) and tokens = '{}'::jsonb
                   and last_breath = '{"s":0,"f":0}'::jsonb from live_sheets where id = (select v from bt where k='live')),
                'end fight: stable wakes at 1 HP, tokens and fight conditions cleared');
select t_assert((select (live_mark((select v from bt where k='live'), '{"hp_delta":50}')).hp) = 22, 'healing clamps at max');
select t_assert((select (live_mark((select v from bt where k='live'), '{"recovery_used":5}')).recovery_used) = 1, 'Recovery Dice clamp to level');

-- Player marking only when the GM allows it, and never wounds.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', false);
select t_assert((select count(*) from live_sheets) = 1, 'player sees own live sheet');
select t_expect_error($$select live_mark((select v from bt where k='live'), '{"hp_delta":-1}')$$, 'Only the Game Master');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
select live_set_player_marking((select v from bt where k='sess'), true);
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', false);
select t_assert((select (live_mark((select v from bt where k='live'), '{"hp_delta":-2}')).hp) = 20, 'player marks own HP when allowed');
select t_expect_error($$select live_mark((select v from bt where k='live'), '{"wound":"none"}')$$, 'Lingering Wound');
select t_expect_error($$update live_sheets set hp = 99$$, 'permission denied');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e2', false);
select t_expect_error($$select live_mark((select v from bt where k='live'), '{"hp_delta":-1}')$$, 'Only the Game Master');
select t_assert((select count(*) from live_sheets) = 0, 'other players cannot see the live sheet');

-- End session: wound carries to the character; sheet closes; official sheet untouched.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
select live_mark((select v from bt where k='live'), '{"wound":"Limping (bridge fall)"}');
select t_assert(live_end((select v from bt where k='sess')) = 1, 'GM ends session');
select t_assert((select lingering_wound from characters where name = 'Mara') = 'Limping (bridge fall)', 'wound kept until next session');
select t_assert((select (sheet ->> 'hp')::int = 22 from characters where name = 'Mara'), 'official sheet unchanged by play');
select t_expect_error($$select live_mark((select v from bt where k='live'), '{"hp_delta":-1}')$$, 'ended');
select t_expect_error($$select live_start((select v from bt where k='sess'))$$, 'already ended');
select gm_grant_portrait((select v from bt where k='char'), 'Earned the Wyrmscale cloak', 3);
select t_assert((select count(*) from portrait_grants) = 1, 'GM grants a repaint');
reset role;
select t_assert((select count(*) from notifications where profile_id = '00000000-0000-0000-0000-0000000000e1' and title like 'Portrait%') = 1, 'player notified of grant');

-- Next session clears the wound (EB-01 §8.10).
with x as (
  insert into quest_sessions (template_id, starts_at, venue, capacity, gm_id)
  values ((select id from quest_templates order by created_at limit 1), now(), 'TEST', 6, (select v from bt where k='gm'))
  returning id) insert into bt select 'sess2', id from x;
insert into reservations (session_id, profile_id, character_id, status)
values ((select v from bt where k='sess2'), (select v from bt where k='p1'), (select v from bt where k='char'), 'confirmed');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
set role authenticated;
select live_start((select v from bt where k='sess2'));
reset role;
select t_assert((select lingering_wound is null from characters where name = 'Mara'), 'next session clears the wound');
-- Old characters (no build) keep the old rules: owner may still edit name/backstory.
select set_config('request.jwt.claim.sub', (select profile_id::text from characters where name = 'Aelindra'), false);
set role authenticated;
update characters set backstory = 'Edited the old way' where name = 'Aelindra';
reset role;
select t_assert((select backstory from characters where name = 'Aelindra') = 'Edited the old way', 'old characters unaffected');
\echo 'BUILDER TESTS PASSED'
