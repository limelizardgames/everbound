-- =============================================================================
-- Remove the test character, its requests and portraits, and the test session.
-- Run in Supabase → SQL Editor after testing. Only touches:
--   * characters named exactly TEST (any capitalisation) owned by a staff account
--   * quest sessions whose venue is exactly TEST
--   * builder drafts and requests whose character name is TEST, from staff accounts
-- The first query shows what will be deleted; the block after it deletes it.
-- =============================================================================

-- 1) Preview (run this first and check the list)
select 'character' as what, c.id::text, c.name, p.display_name as owner
  from public.characters c join public.profiles p on p.id = c.profile_id
 where upper(trim(c.name)) = 'TEST' and p.role <> 'adventurer'
union all
select 'session', s.id::text, s.venue, to_char(s.starts_at, 'YYYY-MM-DD HH24:MI')
  from public.quest_sessions s where upper(trim(s.venue)) = 'TEST'
union all
select 'request', r.id::text, r.build ->> 'name', p.display_name
  from public.character_requests r join public.profiles p on p.id = r.profile_id
 where upper(trim(r.build ->> 'name')) = 'TEST' and p.role <> 'adventurer';

-- 2) Delete (select from here to the end and run)
begin;
create temp table t_chars on commit drop as
  select c.id from public.characters c join public.profiles p on p.id = c.profile_id
   where upper(trim(c.name)) = 'TEST' and p.role <> 'adventurer';
create temp table t_sessions on commit drop as
  select id from public.quest_sessions where upper(trim(venue)) = 'TEST';

delete from public.character_requests r using public.profiles p
 where p.id = r.profile_id and p.role <> 'adventurer'
   and (upper(trim(r.build ->> 'name')) = 'TEST' or r.character_id in (select id from t_chars));
delete from public.character_drafts d using public.profiles p
 where p.id = d.profile_id and p.role <> 'adventurer' and upper(trim(d.build ->> 'name')) = 'TEST';
delete from public.portrait_jobs where character_id in (select id from t_chars)
   or (profile_id in (select id from public.profiles where role <> 'adventurer') and upper(trim(look ->> 'name')) = 'TEST');
delete from public.quest_completions where character_id in (select id from t_chars) or first_session_id in (select id from t_sessions);
delete from public.reservations where character_id in (select id from t_chars) or session_id in (select id from t_sessions);
delete from public.raid_registrations where character_id in (select id from t_chars);
delete from public.quest_sessions where id in (select id from t_sessions);
delete from public.characters where id in (select id from t_chars);
commit;
-- Portrait image files stay in Storage → portraits (they cost nothing to keep); delete them there if you like.
