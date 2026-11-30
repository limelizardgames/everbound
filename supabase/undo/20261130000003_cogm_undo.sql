-- UNDO for supabase/migrations/20261130000003_cogm.sql. Deletes every NPC memory and the Co-GM cost log.
begin;
drop function if exists public.cogm_usage(uuid);
drop function if exists public.npc_memories_for(uuid);
drop function if exists public.npc_memory_retire(uuid);
drop function if exists public.npc_memory_save(uuid, text, text, uuid, text, text, int);
drop function if exists public._session_gm(uuid);
drop table if exists public.npc_memories;
drop table if exists public.cogm_calls;
delete from public.admin_settings where key in ('cogm_enabled', 'cogm_model', 'cogm_deep_model', 'cogm_deep_per_session', 'cogm_monthly_cap_usd', 'cogm_calls_per_session');
commit;
