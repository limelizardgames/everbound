-- =============================================================================
-- UNDO for supabase/migrations/20261129000003_gm_table.sql
-- Removes the GM Table additions and restores live_start() from 20261129000001.
-- Deletes all foe-tracker rows, check-in times and scene progress.
-- =============================================================================
begin;
drop function if exists public.live_foe_clear(uuid, boolean);
drop function if exists public.live_foe_remove(uuid);
drop function if exists public.live_foe_mark(uuid, jsonb);
drop function if exists public.live_foe_add(uuid, text, text, int, int, int, int);
drop function if exists public.live_scene_toggle(uuid, text);
drop function if exists public.live_set_script(uuid, text);
drop function if exists public.gm_set_checkin(uuid, boolean);
drop function if exists public.gm_checkin(uuid, uuid);
drop function if exists public.gm_find_adventurers(text);
drop table if exists public.live_foes;
alter table public.quest_sessions drop column if exists scene_progress, drop column if exists script_slug;
alter table public.reservations drop column if exists checked_in_at;

create or replace function public.live_start(p_session uuid)
returns int language plpgsql security definer set search_path = public
as $$
declare v_sess public.quest_sessions%rowtype; v_n int;
begin
  if not public.is_session_gm(p_session) then raise exception 'Only this session''s Game Master can start it'; end if;
  select * into v_sess from public.quest_sessions where id = p_session for update;
  if v_sess.live_ended_at is not null then raise exception 'This session has already ended'; end if;
  update public.characters c set lingering_wound = null
    from public.reservations r
   where r.session_id = p_session and r.character_id = c.id and r.status in ('confirmed', 'attended')
     and c.sheet is not null and c.lingering_wound is not null
     and not exists (select 1 from public.live_sheets l where l.reservation_id = r.id);
  insert into public.live_sheets (session_id, reservation_id, character_id, hp_max, hp, updated_by)
  select p_session, r.id, c.id, (c.sheet ->> 'hp')::int, (c.sheet ->> 'hp')::int, auth.uid()
    from public.reservations r join public.characters c on c.id = r.character_id
   where r.session_id = p_session and r.status in ('confirmed', 'attended')
     and c.sheet is not null and coalesce((c.sheet ->> 'hp')::int, 0) > 0
  on conflict (reservation_id) do nothing;
  get diagnostics v_n = row_count;
  update public.quest_sessions
     set live_started_at = coalesce(live_started_at, now()), fight_no = greatest(fight_no, 1),
         status = case when status = 'scheduled' then 'in_progress'::public.session_status else status end
   where id = p_session;
  insert into public.live_events (session_id, kind, payload, actor) values (p_session, 'start', jsonb_build_object('added', v_n), auth.uid());
  return v_n;
end $$;
commit;
