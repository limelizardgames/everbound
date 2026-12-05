\set ON_ERROR_STOP 1
\pset format unaligned
\pset tuples_only on
-- Session ledger and player notes (20261205000001_session_ledger.sql). Runs after cogm_test.sql.
\echo '--- Session ledger'
reset role;
select set_config('request.jwt.claim.sub', '', false);
create temp table sl (k text primary key, v uuid);
grant all on sl to authenticated, anon, service_role;
insert into sl select 'sam', id from characters where name = 'Sam Anvil';
insert into sl select 'bea', id from characters where name = 'Bea Coin';
insert into sl select 'dagger', id from items where slug = 'iron-dagger';
insert into sl select 'potion', id from items where is_active order by name limit 1;
with s as (insert into quest_sessions (template_id, starts_at, venue, capacity, gm_id)
  values ((select id from quest_templates where slug = 'the-missing-caravan'), now(), 'TEST', 4, '00000000-0000-0000-0000-0000000000a1') returning id)
insert into sl select 'ses', id from s;
insert into reservations (session_id, profile_id, character_id, status, payment_status) values
  ((select v from sl where k='ses'), '00000000-0000-0000-0000-0000000000b7', (select v from sl where k='sam'), 'confirmed', 'pay_at_table');
create temp table gold0 as select coalesce(sum(amount), 0) as g from ledger_entries where character_id = (select v from sl where k='sam') and resource = 'gold';
grant select on gold0 to authenticated;

-- Players can't add rewards.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b7', false);
set role authenticated;
select t_expect_error($$select gm_session_award((select v from sl where k='ses'), (select v from sl where k='sam'), 50)$$, 'Game Master');
select t_expect_error($$select gm_session_ledger((select v from sl where k='ses'))$$, 'Game Master');
reset role;

-- The GM adds gold, items (merging quantities) and notes as the session goes.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
set role authenticated;
select gm_session_award((select v from sl where k='ses'), (select v from sl where k='sam'), 40);
select gm_session_award((select v from sl where k='ses'), (select v from sl where k='sam'), 10, (select v from sl where k='dagger'), 1, 'Found in the toll house.');
select gm_session_award((select v from sl where k='ses'), (select v from sl where k='sam'), 0, (select v from sl where k='dagger'), 2);
select gm_session_award((select v from sl where k='ses'), (select v from sl where k='sam'), 0, (select v from sl where k='potion'), 1, 'Bram owes him a favour.');
select t_assert((select (e ->> 'gold')::int from jsonb_array_elements(gm_session_ledger((select v from sl where k='ses')) -> 'rewards') e) = 50, 'gold adds up');
select t_assert((select (i ->> 'quantity')::int from jsonb_array_elements(gm_session_ledger((select v from sl where k='ses')) -> 'rewards') e, jsonb_array_elements(e -> 'items') i where i ->> 'item_id' = (select v from sl where k='dagger')::text) = 3, 'the same item merges into one line');
select t_assert((select e ->> 'note' from jsonb_array_elements(gm_session_ledger((select v from sl where k='ses')) -> 'rewards') e) = E'Found in the toll house.\nBram owes him a favour.', 'notes append');
select t_assert((select (e ->> 'attended')::boolean from jsonb_array_elements(gm_session_ledger((select v from sl where k='ses')) -> 'rewards') e), 'marked attended');
select t_expect_error($$select gm_session_award((select v from sl where k='ses'), (select v from sl where k='bea'), 10)$$, 'not on this session');
select t_expect_error($$select gm_session_award((select v from sl where k='ses'), (select v from sl where k='sam'), 0)$$, 'Add some gold');
select t_expect_error($$select gm_session_award((select v from sl where k='ses'), (select v from sl where k='sam'), 6000)$$, 'between -1000 and 5000');
select gm_session_award_remove_item((select v from sl where k='ses'), (select v from sl where k='sam'), (select v from sl where k='potion'));
select t_assert((select jsonb_array_length(e -> 'items') from jsonb_array_elements(gm_session_ledger((select v from sl where k='ses')) -> 'rewards') e) = 1, 'an item comes back off');
reset role;

-- Player notes: only on sessions you booked; you see your own, the session's GM sees them all.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b7', false);
set role authenticated;
insert into sl select 'note', player_session_note_add((select v from sl where k='ses'), 'Ask Bram about the second wagon.');
select player_session_note_update((select v from sl where k='note'), 'Ask Bram about the second wagon and the map.');
select t_assert((select body from session_player_notes where id = (select v from sl where k='note')) like '%the map.', 'the player edits their note');
select t_expect_error($$select player_session_note_add((select v from sl where k='ses'), '   ')$$, 'Write something');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b8', false);
set role authenticated;
select t_expect_error($$select player_session_note_add((select v from sl where k='ses'), 'sneaky')$$, 'sessions you booked');
select t_assert((select count(*) from session_player_notes where session_id = (select v from sl where k='ses')) = 0, 'other players can''t read it');
select t_expect_error($$select player_session_note_delete((select v from sl where k='note'))$$, 'your own');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
set role authenticated;
select t_assert((select count(*) from session_player_notes where session_id = (select v from sl where k='ses')) = 1, 'the session GM reads it');

-- Submit, approve: gold and items are paid; the ledger then refuses changes.
select gm_save_results((select v from sl where k='ses'), 'Done', null, (select rewards from session_results where session_id = (select v from sl where k='ses')), '{}', true);
select t_expect_error($$select gm_session_award((select v from sl where k='ses'), (select v from sl where k='sam'), 5)$$, 'waiting for approval');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f2', false);
set role authenticated;
select approve_session_results((select v from sl where k='ses'));
reset role;
select t_assert((select coalesce(sum(amount), 0) from ledger_entries where character_id = (select v from sl where k='sam') and resource = 'gold') = (select g from gold0) + 50, 'approval pays the gold');
select t_assert((select count(*) from inventory_transactions where character_id = (select v from sl where k='sam') and source_id = (select v from sl where k='ses')::text and item_id = (select v from sl where k='dagger') and quantity = 3) = 1, 'approval pays the items with quantity');
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', false);
set role authenticated;
select t_expect_error($$select gm_session_award((select v from sl where k='ses'), (select v from sl where k='sam'), 5)$$, 'already approved');
reset role;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b7', false);
set role authenticated;
select player_session_note_delete((select v from sl where k='note'));
reset role;
\echo 'SESSION LEDGER TESTS PASSED'
