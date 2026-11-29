-- =============================================================================
-- EVERBOUND: GM Table (check-in and walk-ins, quest script progress, foe tracker)
-- Builds on 20261129000001_character_builder.sql. ADDITIVE ONLY, except live_start(),
-- which now starts only checked-in players once anyone has been checked in.
-- Undo: supabase/undo/20261129000003_gm_table_undo.sql
-- =============================================================================

alter table public.reservations add column if not exists checked_in_at timestamptz;
alter table public.quest_sessions add column if not exists script_slug text;
alter table public.quest_sessions add column if not exists scene_progress jsonb not null default '{}'::jsonb;

create table if not exists public.live_foes (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.quest_sessions (id) on delete cascade,
  ref text,                                  -- creature id from the GM reference (e.g. 'bandit'), or null for a custom foe
  name text not null check (char_length(name) between 1 and 60),
  hp int not null default 0,
  hp_max int not null default 1 check (hp_max > 0),
  guard int,
  init int,
  conditions text[] not null default '{}',
  note text check (note is null or char_length(note) <= 300),
  defeated boolean not null default false,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists live_foes_session_idx on public.live_foes (session_id, sort);

alter table public.live_foes enable row level security;
drop policy if exists live_foes_read on public.live_foes;
create policy live_foes_read on public.live_foes for select using (public.is_staff());
revoke insert, update, delete on public.live_foes from anon, authenticated;

-- -----------------------------------------------------------------------------
-- Find adventurers to check in (by adventurer name, player name or guild card number)
-- -----------------------------------------------------------------------------
create or replace function public.gm_find_adventurers(p_q text)
returns table (character_id uuid, name text, lineage text, class text, level int, has_sheet boolean,
               player text, card_number text, profile_id uuid)
language sql stable security definer set search_path = public
as $$
  select c.id, c.name, coalesce(c.lineage, c.species), c.class, coalesce(t.level, 1), c.sheet is not null,
         p.display_name, g.card_number, c.profile_id
    from public.characters c
    join public.profiles p on p.id = c.profile_id
    left join public.character_totals t on t.character_id = c.id
    left join public.guild_cards g on g.profile_id = c.profile_id and g.status = 'claimed'
   where public.is_staff() and c.is_active and not p.is_banned
     and char_length(trim(coalesce(p_q, ''))) >= 2
     and (c.name ilike '%' || trim(p_q) || '%' or p.display_name ilike '%' || trim(p_q) || '%'
          or g.card_number ilike '%' || trim(p_q) || '%' or g.token = trim(p_q))
   order by c.name
   limit 20
$$;

-- -----------------------------------------------------------------------------
-- Check-in: a booked player arrives, or a walk-in joins the party at the table
-- -----------------------------------------------------------------------------
create or replace function public.gm_checkin(p_session uuid, p_character uuid)
returns uuid language plpgsql security definer set search_path = public
as $$
declare v_char public.characters%rowtype; v_res public.reservations%rowtype; v_sess public.quest_sessions%rowtype; v_id uuid;
begin
  if not public.is_session_gm(p_session) then raise exception 'Only this session''s Game Master can check players in'; end if;
  select * into v_sess from public.quest_sessions where id = p_session;
  if not found then raise exception 'Session not found'; end if;
  if v_sess.live_ended_at is not null then raise exception 'This session has already ended'; end if;
  select * into v_char from public.characters where id = p_character and is_active;
  if not found then raise exception 'Adventurer not found'; end if;

  select * into v_res from public.reservations
   where session_id = p_session and profile_id = v_char.profile_id and status <> 'canceled' for update;
  if found then
    update public.reservations
       set checked_in_at = coalesce(checked_in_at, now()), character_id = p_character,
           status = case when status in ('pending_payment', 'waitlisted') then 'confirmed'::public.reservation_status else status end,
           payment_status = case when payment_status = 'none' then 'pay_at_table'::public.payment_status else payment_status end,
           updated_at = now()
     where id = v_res.id returning id into v_id;
  else
    insert into public.reservations (session_id, profile_id, character_id, status, payment_status, amount_cents, checked_in_at)
    values (p_session, v_char.profile_id, p_character, 'confirmed', 'pay_at_table', 0, now())
    returning id into v_id;
    perform public.notify(v_char.profile_id, 'Checked in', 'Your GM added ' || v_char.name || ' to today''s party.', '/portal/character/');
  end if;
  perform public.write_audit('session.checkin', 'reservation', v_id::text, jsonb_build_object('session', p_session, 'character', p_character, 'walk_in', v_res.id is null));
  -- Already playing? Give the newcomer a live sheet straight away.
  if v_sess.live_started_at is not null then perform public.live_start(p_session); end if;
  return v_id;
end $$;

create or replace function public.gm_set_checkin(p_reservation uuid, p_in boolean)
returns void language plpgsql security definer set search_path = public
as $$
declare v_res public.reservations%rowtype;
begin
  select * into v_res from public.reservations where id = p_reservation;
  if not found then raise exception 'Booking not found'; end if;
  if not public.is_session_gm(v_res.session_id) then raise exception 'Only this session''s Game Master can check players in'; end if;
  if p_in then perform public.gm_checkin(v_res.session_id, v_res.character_id);
  else update public.reservations set checked_in_at = null, updated_at = now() where id = p_reservation; end if;
end $$;

-- live_start: once anyone is checked in, only checked-in players get live sheets (the receptionist decides
-- who is at the table). With no check-ins it behaves as before: every confirmed booking.
create or replace function public.live_start(p_session uuid)
returns int language plpgsql security definer set search_path = public
as $$
declare v_sess public.quest_sessions%rowtype; v_n int; v_checked boolean;
begin
  if not public.is_session_gm(p_session) then raise exception 'Only this session''s Game Master can start it'; end if;
  select * into v_sess from public.quest_sessions where id = p_session for update;
  if v_sess.live_ended_at is not null then raise exception 'This session has already ended'; end if;
  v_checked := exists (select 1 from public.reservations where session_id = p_session and checked_in_at is not null and status <> 'canceled');
  -- EB-01 §8.10: a Lingering Wound lasts until your next session, so it clears as the newcomer's sheet opens.
  with n as (
    select r.id as reservation_id, c.id as character_id, (c.sheet ->> 'hp')::int as hp
      from public.reservations r join public.characters c on c.id = r.character_id
     where r.session_id = p_session and r.status in ('confirmed', 'attended')
       and (not v_checked or r.checked_in_at is not null)
       and c.sheet is not null and coalesce((c.sheet ->> 'hp')::int, 0) > 0
       and not exists (select 1 from public.live_sheets l where l.reservation_id = r.id)
  ), healed as (
    update public.characters c set lingering_wound = null from n where n.character_id = c.id and c.lingering_wound is not null returning c.id
  )
  insert into public.live_sheets (session_id, reservation_id, character_id, hp_max, hp, updated_by)
  select p_session, n.reservation_id, n.character_id, n.hp, n.hp, auth.uid() from n
  on conflict (reservation_id) do nothing;
  get diagnostics v_n = row_count;
  update public.quest_sessions
     set live_started_at = coalesce(live_started_at, now()), fight_no = greatest(fight_no, 1),
         status = case when status = 'scheduled' then 'in_progress'::public.session_status else status end
   where id = p_session;
  insert into public.live_events (session_id, kind, payload, actor) values (p_session, 'start', jsonb_build_object('added', v_n, 'checked_in_only', v_checked), auth.uid());
  return v_n;
end $$;

-- -----------------------------------------------------------------------------
-- Quest script: which script the table follows, and which scenes are done
-- -----------------------------------------------------------------------------
create or replace function public.live_set_script(p_session uuid, p_slug text)
returns void language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_session_gm(p_session) then raise exception 'Only this session''s Game Master can change this'; end if;
  update public.quest_sessions set script_slug = nullif(left(trim(p_slug), 80), '') where id = p_session;
end $$;

create or replace function public.live_scene_toggle(p_session uuid, p_key text)
returns jsonb language plpgsql security definer set search_path = public
as $$
declare v jsonb;
begin
  if not public.is_session_gm(p_session) then raise exception 'Only this session''s Game Master can change this'; end if;
  if char_length(coalesce(p_key, '')) not between 1 and 120 then raise exception 'Bad scene'; end if;
  update public.quest_sessions
     set scene_progress = case when scene_progress ? p_key then scene_progress - p_key
                               else scene_progress || jsonb_build_object(p_key, now()) end
   where id = p_session returning scene_progress into v;
  return v;
end $$;

-- -----------------------------------------------------------------------------
-- Foe tracker
-- -----------------------------------------------------------------------------
create or replace function public.live_foe_add(p_session uuid, p_ref text, p_name text, p_hp int, p_guard int, p_init int, p_count int default 1)
returns int language plpgsql security definer set search_path = public
as $$
declare v_n int := greatest(1, least(coalesce(p_count, 1), 12)); v_base int; i int; v_name text;
begin
  if not public.is_session_gm(p_session) then raise exception 'Only this session''s Game Master can add foes'; end if;
  if (select count(*) from public.live_foes where session_id = p_session) + v_n > 40 then raise exception 'That''s a lot of foes: clear some first'; end if;
  select coalesce(max(sort), 0) into v_base from public.live_foes where session_id = p_session;
  for i in 1 .. v_n loop
    v_name := left(trim(p_name), 54) || case when v_n > 1 then ' ' || i else '' end;
    insert into public.live_foes (session_id, ref, name, hp, hp_max, guard, init, sort)
    values (p_session, nullif(trim(p_ref), ''), v_name, greatest(1, coalesce(p_hp, 1)), greatest(1, coalesce(p_hp, 1)), p_guard, p_init, v_base + i);
  end loop;
  insert into public.live_events (session_id, kind, payload, actor) values (p_session, 'foe_add', jsonb_build_object('ref', p_ref, 'name', p_name, 'count', v_n), auth.uid());
  return v_n;
end $$;

create or replace function public.live_foe_mark(p_foe uuid, p_patch jsonb)
returns public.live_foes language plpgsql security definer set search_path = public
as $$
declare v public.live_foes%rowtype; v_c text;
begin
  select * into v from public.live_foes where id = p_foe for update;
  if not found then raise exception 'Foe not found'; end if;
  if not public.is_session_gm(v.session_id) then raise exception 'Only this session''s Game Master can change foes'; end if;
  if p_patch ? 'hp' or p_patch ? 'hp_delta' then
    v.hp := greatest(0, least(v.hp_max, case when p_patch ? 'hp' then (p_patch ->> 'hp')::int else v.hp + (p_patch ->> 'hp_delta')::int end));
    v.defeated := v.hp = 0;
  end if;
  if p_patch ? 'init' then v.init := (p_patch ->> 'init')::int; end if;
  if p_patch ? 'note' then v.note := nullif(left(trim(p_patch ->> 'note'), 300), ''); end if;
  if p_patch ? 'defeated' then v.defeated := (p_patch ->> 'defeated')::boolean; end if;
  if p_patch ? 'condition' then
    v_c := p_patch ->> 'condition';
    if not (v_c = any (array['Exposed','Staggered','Pinned','Prone','Frightened','Hidden','Shielded','Poisoned','Downed'])) then raise exception 'Unknown condition %', v_c; end if;
    if v_c = any (v.conditions) then v.conditions := array_remove(v.conditions, v_c); else v.conditions := array_append(v.conditions, v_c); end if;
  end if;
  update public.live_foes set hp = v.hp, init = v.init, note = v.note, defeated = v.defeated, conditions = v.conditions, updated_at = now()
   where id = p_foe returning * into v;
  return v;
end $$;

create or replace function public.live_foe_remove(p_foe uuid)
returns void language plpgsql security definer set search_path = public
as $$
declare v_s uuid;
begin
  select session_id into v_s from public.live_foes where id = p_foe;
  if not found then return; end if;
  if not public.is_session_gm(v_s) then raise exception 'Only this session''s Game Master can change foes'; end if;
  delete from public.live_foes where id = p_foe;
end $$;

create or replace function public.live_foe_clear(p_session uuid, p_only_defeated boolean default true)
returns int language plpgsql security definer set search_path = public
as $$
declare v_n int;
begin
  if not public.is_session_gm(p_session) then raise exception 'Only this session''s Game Master can change foes'; end if;
  delete from public.live_foes where session_id = p_session and (defeated or not p_only_defeated);
  get diagnostics v_n = row_count;
  return v_n;
end $$;

revoke execute on function public.gm_find_adventurers(text) from public, anon;
grant execute on function public.gm_find_adventurers(text) to authenticated;
revoke execute on function public.gm_checkin(uuid, uuid) from public, anon;
grant execute on function public.gm_checkin(uuid, uuid) to authenticated;
revoke execute on function public.gm_set_checkin(uuid, boolean) from public, anon;
grant execute on function public.gm_set_checkin(uuid, boolean) to authenticated;
revoke execute on function public.live_set_script(uuid, text) from public, anon;
grant execute on function public.live_set_script(uuid, text) to authenticated;
revoke execute on function public.live_scene_toggle(uuid, text) from public, anon;
grant execute on function public.live_scene_toggle(uuid, text) to authenticated;
revoke execute on function public.live_foe_add(uuid, text, text, int, int, int, int) from public, anon;
grant execute on function public.live_foe_add(uuid, text, text, int, int, int, int) to authenticated;
revoke execute on function public.live_foe_mark(uuid, jsonb) from public, anon;
grant execute on function public.live_foe_mark(uuid, jsonb) to authenticated;
revoke execute on function public.live_foe_remove(uuid) from public, anon;
grant execute on function public.live_foe_remove(uuid) to authenticated;
revoke execute on function public.live_foe_clear(uuid, boolean) from public, anon;
grant execute on function public.live_foe_clear(uuid, boolean) to authenticated;
