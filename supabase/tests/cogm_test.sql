\set ON_ERROR_STOP 1
\pset format unaligned
\pset tuples_only on
-- Co-GM: NPC memories and the usage meter (20261130000003_cogm.sql). Runs after crafting_v2_test.sql.
\echo '--- Co-GM'
reset role;
select set_config('request.jwt.claim.sub', '', false);
create temp table cg (k text primary key, v uuid);
grant all on cg to authenticated, anon, service_role;
insert into cg select 'sam', id from characters where name = 'Sam Anvil';
insert into cg select 'bea', id from characters where name = 'Bea Coin';
with s as (insert into quest_sessions (template_id, starts_at, venue, capacity, gm_id)
  values ((select id from quest_templates where slug = 'the-missing-caravan'), now() - interval '7 days', 'TEST', 4, '00000000-0000-0000-0000-0000000000a1') returning id)
insert into cg select 'old', id from s;
with s as (insert into quest_sessions (template_id, starts_at, venue, capacity, gm_id)
  values ((select id from quest_templates where slug = 'the-missing-caravan'), now(), 'TEST', 4, '00000000-0000-0000-0000-0000000000a1') returning id)
insert into cg select 'now', id from s;
insert into reservations (session_id, profile_id, character_id, status, payment_status) values
  ((select v from cg where k='old'), '00000000-0000-0000-0000-0000000000b7', (select v from cg where k='sam'), 'attended', 'pay_at_table'),
  ((select v from cg where k='now'), '00000000-0000-0000-0000-0000000000b7', (select v from cg where k='sam'), 'confirmed', 'pay_at_table');

-- Players can't write or read memories.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b7', false);
set role authenticated;
select t_expect_error($$select npc_memory_save((select v from cg where k='old'), 'npc:hetta-brune', 'Hetta Brune', (select v from cg where k='sam'), 'Stole a pie.')$$, 'assigned Game Master');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
set role authenticated;
insert into cg select 'm1', npc_memory_save((select v from cg where k='old'), 'npc:hetta-brune', 'Hetta Brune', (select v from cg where k='sam'), 'Brin stole a pie from her windowsill.', 'cooler', 2);
insert into cg select 'm2', npc_memory_save((select v from cg where k='old'), null, 'Quartermaster Bram', null, 'The party paid their tab in full and tipped.', 'warmer', 1);
select t_expect_error($$select npc_memory_save((select v from cg where k='old'), null, 'Bram', (select v from cg where k='bea'), 'Something.')$$, 'not at this table');
select t_assert((select count(*) from npc_memories_for((select v from cg where k='now'))) = 2, 'tonight the GM sees what NPCs remember about Sam and his old party');
select t_assert((select attitude from npc_memories_for((select v from cg where k='now')) where npc_name = 'Hetta Brune') = 'cooler', 'with the attitude');
select t_assert((cogm_usage((select v from cg where k='now')) ->> 'cap_usd')::numeric = 25, 'the usage meter knows the $25 cap');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b7', false);
set role authenticated;
select t_assert((select count(*) from npc_memories) = 0, 'players cannot read NPC memories');
select t_assert(cogm_usage(null) is null, 'players get no usage figures');
select t_expect_error($$select npc_memories_for((select v from cg where k='now'))$$, 'Guild staff');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
set role authenticated;
select npc_memory_retire((select v from cg where k='m2'));
select t_assert((select count(*) from npc_memories_for((select v from cg where k='now'))) = 1, 'a retired memory is gone from the briefing');
reset role;
-- Reopening a session ended by mistake
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
set role authenticated;
select live_end((select v from cg where k='now'));
select t_assert((select live_ended_at is not null from quest_sessions where id = (select v from cg where k='now')), 'session ended');
select live_reopen((select v from cg where k='now'));
select t_assert((select live_ended_at is null from quest_sessions where id = (select v from cg where k='now')), 'the GM reopens it');
select t_expect_error($$select live_reopen((select v from cg where k='now'))$$, 'still open');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b7', false);
set role authenticated;
select t_expect_error($$select live_reopen((select v from cg where k='now'))$$, 'Game Master');
reset role;
insert into session_results (session_id, status) values ((select v from cg where k='now'), 'approved');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
set role authenticated;
select live_end((select v from cg where k='now'));
select t_expect_error($$select live_reopen((select v from cg where k='now'))$$, 'already approved');
reset role;
\echo 'CO-GM TESTS PASSED'
