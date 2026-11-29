-- =============================================================================
-- UNDO for supabase/migrations/20261129000001_character_builder.sql
-- Removes exactly what that migration added. Paste into Supabase → SQL Editor → Run.
-- WARNING: deletes every builder draft, request, portrait record and live sheet, and the
-- new character columns (approved builds and sheets). Characters themselves are kept.
-- The "portraits" storage bucket is left in place: empty and delete it in
-- Supabase → Storage if you want it gone.
-- =============================================================================
begin;

drop function if exists public.live_end(uuid);
drop function if exists public.live_set_player_marking(uuid, boolean);
drop function if exists public.live_end_fight(uuid);
drop function if exists public.live_mark(uuid, jsonb);
drop function if exists public.live_start(uuid);
drop function if exists public.gm_grant_portrait(uuid, text, int);
drop function if exists public.set_character_notes(uuid, text);
drop function if exists public.withdraw_character_request(uuid);
drop function if exists public.is_session_gm(uuid);
drop function if exists public.portrait_usage(uuid);

drop table if exists public.live_events;
drop table if exists public.live_sheets;
drop table if exists public.portrait_jobs;
drop table if exists public.portrait_grants;
drop table if exists public.character_requests;
drop table if exists public.character_drafts;

alter table public.quest_sessions drop column if exists live_started_at, drop column if exists live_ended_at,
  drop column if exists players_can_mark, drop column if exists fight_no;

-- Original trigger function (20261109000001_core_schema.sql), restored before the columns go.
create or replace function public.protect_character_columns()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_staff() then
    if new.profile_id <> old.profile_id or new.rule_set_id <> old.rule_set_id
       or new.hp_current <> old.hp_current or new.hp_max <> old.hp_max
       or new.attributes <> old.attributes or new.species <> old.species or new.class <> old.class
       or new.conditions is distinct from old.conditions then
      raise exception 'Character statistics can only be changed by a Game Master';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;

alter table public.characters drop constraint if exists characters_notes_len;
alter table public.characters drop column if exists lineage, drop column if exists level, drop column if exists build,
  drop column if exists sheet, drop column if exists rules_version, drop column if exists approved_by,
  drop column if exists approved_at, drop column if exists notes, drop column if exists lingering_wound,
  drop column if exists portrait_path;

delete from public.admin_settings where key in
  ('builder_access', 'portrait_daily_limit', 'portrait_monthly_budget_usd', 'portrait_model', 'portrait_quality', 'review_model');

commit;
