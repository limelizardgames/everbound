-- =============================================================================
-- EVERBOUND: character builder, GM approval, live play and portraits
-- Spec: docs/CHARACTER_SYSTEM_SPEC.md
--
-- ADDITIVE ONLY: new columns, tables, functions and settings. Nothing existing is
-- dropped or changed except protect_character_columns(), which gains checks for the
-- new columns (old characters behave exactly as before).
-- Undo: supabase/undo/20261129000001_character_builder_undo.sql
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Characters: official build and sheet
-- -----------------------------------------------------------------------------
alter table public.characters add column if not exists lineage text;
alter table public.characters add column if not exists level int;
alter table public.characters add column if not exists build jsonb;
alter table public.characters add column if not exists sheet jsonb;
alter table public.characters add column if not exists rules_version text;
alter table public.characters add column if not exists approved_by uuid references public.profiles (id) on delete set null;
alter table public.characters add column if not exists approved_at timestamptz;
alter table public.characters add column if not exists notes text;
alter table public.characters add column if not exists lingering_wound text;
alter table public.characters add column if not exists portrait_path text;
do $$ begin
  alter table public.characters add constraint characters_notes_len check (notes is null or char_length(notes) <= 4000);
exception when duplicate_object then null; end $$;

-- Same rules as before, plus: once a character has an approved build (new system),
-- only staff (or the server) may change anything rules-relevant, the name, the
-- backstory or the portrait. Notes and is_public stay with the player.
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
    if new.build is distinct from old.build or new.sheet is distinct from old.sheet
       or new.lineage is distinct from old.lineage or new.level is distinct from old.level
       or new.rules_version is distinct from old.rules_version
       or new.approved_by is distinct from old.approved_by or new.approved_at is distinct from old.approved_at
       or new.lingering_wound is distinct from old.lingering_wound or new.portrait_path is distinct from old.portrait_path then
      raise exception 'Character sheets can only be changed by a Game Master';
    end if;
    if old.build is not null and (new.name <> old.name or new.backstory is distinct from old.backstory
       or new.portrait_url is distinct from old.portrait_url) then
      raise exception 'Name, backstory and portrait changes need a Game Master''s approval';
    end if;
  end if;
  new.updated_at := now();
  return new;
end $$;

-- -----------------------------------------------------------------------------
-- Settings
-- -----------------------------------------------------------------------------
insert into public.admin_settings (key, value, description) values
  ('builder_access', '"staff"', 'Who can use the character builder to submit: "staff" (testing) or "everyone".'),
  ('portrait_daily_limit', '3', 'Portraits each account can generate per day (Chicago time).'),
  ('portrait_monthly_budget_usd', '20', 'Site-wide monthly spending cap for portrait generation and appearance review, in US dollars.'),
  ('portrait_model', '"gpt-image-2.5-sunburst"', 'OpenAI image model used for portraits.'),
  ('portrait_quality', '"high"', 'Portrait quality: low, medium, high.'),
  ('review_model', '"gpt-5.4-nano"', 'OpenAI text model used for the instant appearance review.')
on conflict (key) do nothing;

-- -----------------------------------------------------------------------------
-- Drafts and requests
-- -----------------------------------------------------------------------------
create table if not exists public.character_drafts (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  build jsonb not null check (octet_length(build::text) < 100000),
  updated_at timestamptz not null default now()
);

create table if not exists public.character_requests (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  character_id uuid references public.characters (id) on delete cascade,
  kind text not null check (kind in ('new', 'rebuild', 'level_up', 'change', 'backstory')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'withdrawn')),
  build jsonb not null check (octet_length(build::text) < 100000),
  sheet jsonb not null,
  diff jsonb not null default '[]'::jsonb,
  portrait_job uuid,
  review_note text,
  reviewed_by uuid references public.profiles (id) on delete set null,
  reviewed_at timestamptz,
  submitted_at timestamptz not null default now()
);
create index if not exists character_requests_status_idx on public.character_requests (status, submitted_at);
create index if not exists character_requests_profile_idx on public.character_requests (profile_id, submitted_at desc);
create unique index if not exists character_requests_one_pending on public.character_requests (profile_id) where status = 'pending';

-- -----------------------------------------------------------------------------
-- Portraits
-- -----------------------------------------------------------------------------
create table if not exists public.portrait_grants (
  id uuid primary key default gen_random_uuid(),
  character_id uuid not null references public.characters (id) on delete cascade,
  reason text not null check (char_length(reason) between 2 and 200),
  uses_left int not null default 3 check (uses_left between 0 and 10),
  granted_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists portrait_grants_char_idx on public.portrait_grants (character_id);

create table if not exists public.portrait_jobs (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  character_id uuid references public.characters (id) on delete set null,
  grant_id uuid references public.portrait_grants (id) on delete set null,
  kind text not null default 'portrait' check (kind in ('portrait', 'review')),
  status text not null default 'running' check (status in ('running', 'done', 'failed')),
  prompt text,
  look jsonb,
  image_path text,
  model text,
  quality text,
  size text,
  usage jsonb,
  cost_usd numeric(10, 5) not null default 0,
  error text,
  created_at timestamptz not null default now()
);
create index if not exists portrait_jobs_profile_idx on public.portrait_jobs (profile_id, created_at desc);
create index if not exists portrait_jobs_month_idx on public.portrait_jobs (created_at);

-- -----------------------------------------------------------------------------
-- Live play
-- -----------------------------------------------------------------------------
alter table public.quest_sessions add column if not exists live_started_at timestamptz;
alter table public.quest_sessions add column if not exists live_ended_at timestamptz;
alter table public.quest_sessions add column if not exists players_can_mark boolean not null default false;
alter table public.quest_sessions add column if not exists fight_no int not null default 0;

create table if not exists public.live_sheets (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.quest_sessions (id) on delete cascade,
  reservation_id uuid not null unique references public.reservations (id) on delete cascade,
  character_id uuid not null references public.characters (id) on delete cascade,
  hp_max int not null check (hp_max > 0),
  hp int not null,
  tokens jsonb not null default '{}'::jsonb,
  conditions text[] not null default '{}',
  last_breath jsonb not null default '{"s":0,"f":0}'::jsonb,
  recovery_used int not null default 0,
  breathers int not null default 0,
  wound text,
  fight_no int not null default 1,
  closed boolean not null default false,
  updated_by uuid,
  updated_at timestamptz not null default now()
);
create index if not exists live_sheets_session_idx on public.live_sheets (session_id);

create table if not exists public.live_events (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.quest_sessions (id) on delete cascade,
  live_id uuid references public.live_sheets (id) on delete cascade,
  kind text not null,
  payload jsonb not null default '{}'::jsonb,
  actor uuid,
  at timestamptz not null default now()
);
create index if not exists live_events_session_idx on public.live_events (session_id, at);

-- -----------------------------------------------------------------------------
-- Helpers
-- -----------------------------------------------------------------------------
create or replace function public.is_session_gm(p_session uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select public.has_role('senior_gm')
          or (public.is_staff() and exists (select 1 from public.quest_sessions where id = p_session and gm_id = auth.uid())) $$;

-- Portrait and review usage, for the Edge Functions' limits (days and months in Chicago time).
create or replace function public.portrait_usage(p_profile uuid)
returns jsonb language sql stable security definer set search_path = public
as $$
  with b as (select date_trunc('month', now() at time zone 'America/Chicago') at time zone 'America/Chicago' as month_start,
                    date_trunc('day', now() at time zone 'America/Chicago') at time zone 'America/Chicago' as day_start)
  select jsonb_build_object(
    'month_usd', coalesce((select sum(j.cost_usd) from public.portrait_jobs j, b where j.created_at >= b.month_start), 0),
    'today_portraits', (select count(*) from public.portrait_jobs j, b where j.profile_id = p_profile and j.kind = 'portrait'
                          and j.status <> 'failed' and j.created_at >= b.day_start),
    'today_reviews', (select count(*) from public.portrait_jobs j, b where j.profile_id = p_profile and j.kind = 'review'
                        and j.created_at >= b.day_start))
$$;

-- -----------------------------------------------------------------------------
-- Player RPCs
-- -----------------------------------------------------------------------------
create or replace function public.withdraw_character_request(p_request uuid)
returns void language plpgsql security definer set search_path = public
as $$
begin
  update public.character_requests set status = 'withdrawn', reviewed_at = now()
   where id = p_request and profile_id = auth.uid() and status = 'pending';
  if not found then raise exception 'No pending request to withdraw'; end if;
end $$;

create or replace function public.set_character_notes(p_character uuid, p_notes text)
returns void language plpgsql security definer set search_path = public
as $$
begin
  if char_length(coalesce(p_notes, '')) > 4000 then raise exception 'Notes are limited to 4,000 characters'; end if;
  update public.characters set notes = nullif(trim(p_notes), '')
   where id = p_character and (profile_id = auth.uid() or public.is_staff());
  if not found then raise exception 'Character not found'; end if;
end $$;

-- -----------------------------------------------------------------------------
-- Staff RPCs
-- -----------------------------------------------------------------------------
create or replace function public.gm_grant_portrait(p_character uuid, p_reason text, p_uses int default 3)
returns uuid language plpgsql security definer set search_path = public
as $$
declare v_id uuid; v_owner uuid; v_name text;
begin
  if not public.is_staff() then raise exception 'Only a Game Master can grant a portrait repaint'; end if;
  select profile_id, name into v_owner, v_name from public.characters where id = p_character;
  if not found then raise exception 'Character not found'; end if;
  insert into public.portrait_grants (character_id, reason, uses_left, granted_by)
  values (p_character, trim(p_reason), greatest(1, least(coalesce(p_uses, 3), 10)), auth.uid()) returning id into v_id;
  perform public.notify(v_owner, 'Portrait repaint unlocked', 'For ' || v_name || ': ' || trim(p_reason), '/builder/?mode=portrait');
  perform public.write_audit('portrait.grant', 'character', p_character::text, jsonb_build_object('reason', p_reason, 'uses', p_uses));
  return v_id;
end $$;

-- -----------------------------------------------------------------------------
-- Live play RPCs (session GM; players only through live_mark when allowed)
-- -----------------------------------------------------------------------------
create or replace function public.live_start(p_session uuid)
returns int language plpgsql security definer set search_path = public
as $$
declare v_sess public.quest_sessions%rowtype; v_n int;
begin
  if not public.is_session_gm(p_session) then raise exception 'Only this session''s Game Master can start it'; end if;
  select * into v_sess from public.quest_sessions where id = p_session for update;
  if v_sess.live_ended_at is not null then raise exception 'This session has already ended'; end if;
  -- EB-01 §8.10: a Lingering Wound lasts until your next session.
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

create or replace function public.live_mark(p_live uuid, p_patch jsonb)
returns public.live_sheets language plpgsql security definer set search_path = public
as $$
declare v public.live_sheets%rowtype; v_sess public.quest_sessions%rowtype; v_gm boolean; v_owner uuid;
        v_hp int; v_k text; v_c text; v_rec int; v_s int; v_f int;
        v_conds constant text[] := array['Exposed','Staggered','Pinned','Prone','Frightened','Hidden','Shielded','Poisoned','Downed'];
begin
  select * into v from public.live_sheets where id = p_live for update;
  if not found then raise exception 'Live sheet not found'; end if;
  select * into v_sess from public.quest_sessions where id = v.session_id;
  v_gm := public.is_session_gm(v.session_id);
  if not v_gm then
    select profile_id into v_owner from public.characters where id = v.character_id;
    if v_owner is distinct from auth.uid() or not v_sess.players_can_mark then
      raise exception 'Only the Game Master can mark this sheet right now';
    end if;
    if p_patch ? 'wound' then raise exception 'Only the Game Master can set a Lingering Wound'; end if;
  end if;
  if v.closed or v_sess.live_ended_at is not null then raise exception 'This session has ended'; end if;

  -- HP (0 means Downed; healing from 0 clears Downed and Last Breath)
  if p_patch ? 'hp' or p_patch ? 'hp_delta' then
    v_hp := case when p_patch ? 'hp' then (p_patch ->> 'hp')::int else v.hp + (p_patch ->> 'hp_delta')::int end;
    v_hp := greatest(0, least(v_hp, v.hp_max));
    if v_hp = 0 and not ('Downed' = any (v.conditions)) then v.conditions := array_append(v.conditions, 'Downed'); end if;
    if v_hp > 0 and v.hp = 0 then
      v.conditions := array_remove(v.conditions, 'Downed');
      v.last_breath := '{"s":0,"f":0}'::jsonb;
    end if;
    v.hp := v_hp;
  end if;
  -- Once-per-fight ability tokens: toggle by Ability Bar index
  if p_patch ? 'token' then
    v_k := ((p_patch ->> 'token')::int)::text;
    if coalesce((v.tokens ->> v_k)::boolean, false) then v.tokens := v.tokens - v_k;
    else v.tokens := v.tokens || jsonb_build_object(v_k, true); end if;
  end if;
  -- Conditions: toggle
  if p_patch ? 'condition' then
    v_c := p_patch ->> 'condition';
    if not (v_c = any (v_conds)) then raise exception 'Unknown condition %', v_c; end if;
    if v_c = any (v.conditions) then v.conditions := array_remove(v.conditions, v_c);
    else v.conditions := array_append(v.conditions, v_c); end if;
  end if;
  if p_patch ? 'last_breath' then
    v_s := greatest(0, least(3, coalesce((p_patch -> 'last_breath' ->> 's')::int, 0)));
    v_f := greatest(0, least(3, coalesce((p_patch -> 'last_breath' ->> 'f')::int, 0)));
    v.last_breath := jsonb_build_object('s', v_s, 'f', v_f);
  end if;
  if p_patch ? 'recovery_used' then
    select coalesce((sheet -> 'recovery' ->> 'n')::int, 0) into v_rec from public.characters where id = v.character_id;
    v.recovery_used := greatest(0, least(v_rec, (p_patch ->> 'recovery_used')::int));
  end if;
  if p_patch ? 'breathers' then v.breathers := greatest(0, least(2, (p_patch ->> 'breathers')::int)); end if;
  if p_patch ? 'wound' then v.wound := nullif(trim(p_patch ->> 'wound'), ''); end if;

  update public.live_sheets set hp = v.hp, tokens = v.tokens, conditions = v.conditions, last_breath = v.last_breath,
         recovery_used = v.recovery_used, breathers = v.breathers, wound = v.wound, updated_by = auth.uid(), updated_at = now()
   where id = p_live returning * into v;
  insert into public.live_events (session_id, live_id, kind, payload, actor) values (v.session_id, v.id, 'mark', p_patch, auth.uid());
  return v;
end $$;

create or replace function public.live_end_fight(p_session uuid)
returns void language plpgsql security definer set search_path = public
as $$
declare v_fight constant text[] := array['Exposed','Staggered','Pinned','Prone','Frightened','Hidden','Shielded','Poisoned'];
begin
  if not public.is_session_gm(p_session) then raise exception 'Only this session''s Game Master can end a fight'; end if;
  -- EB-01 §8.10: stable or Fallen adventurers wake at 1 HP when the fight ends; Fallen leaves a Lingering Wound.
  update public.live_sheets set
         wound = case when hp = 0 and (last_breath ->> 'f')::int >= 3 and wound is null then 'Lingering Wound (Fallen)' else wound end,
         hp = case when hp = 0 and ((last_breath ->> 's')::int >= 3 or (last_breath ->> 'f')::int >= 3) then 1 else hp end
   where session_id = p_session and not closed;
  update public.live_sheets set
         tokens = '{}'::jsonb,
         conditions = array(select c from unnest(conditions) c where not (c = any (v_fight)) and (c <> 'Downed' or hp = 0)),
         last_breath = case when hp > 0 then '{"s":0,"f":0}'::jsonb else last_breath end,
         fight_no = fight_no + 1, updated_by = auth.uid(), updated_at = now()
   where session_id = p_session and not closed;
  update public.quest_sessions set fight_no = fight_no + 1 where id = p_session;
  insert into public.live_events (session_id, kind, actor) values (p_session, 'end_fight', auth.uid());
end $$;

create or replace function public.live_set_player_marking(p_session uuid, p_on boolean)
returns void language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_session_gm(p_session) then raise exception 'Only this session''s Game Master can change this'; end if;
  update public.quest_sessions set players_can_mark = coalesce(p_on, false) where id = p_session;
  insert into public.live_events (session_id, kind, payload, actor) values (p_session, 'player_marking', jsonb_build_object('on', p_on), auth.uid());
end $$;

create or replace function public.live_end(p_session uuid)
returns int language plpgsql security definer set search_path = public
as $$
declare v_n int;
begin
  if not public.is_session_gm(p_session) then raise exception 'Only this session''s Game Master can end it'; end if;
  insert into public.live_events (session_id, live_id, kind, payload, actor)
  select session_id, id, 'final', jsonb_build_object('hp', hp, 'hp_max', hp_max, 'conditions', conditions, 'tokens', tokens,
         'recovery_used', recovery_used, 'breathers', breathers, 'wound', wound, 'fights', fight_no), auth.uid()
    from public.live_sheets where session_id = p_session and not closed;
  -- A wound earned this session stays on the character until their next session starts.
  update public.characters c set lingering_wound = l.wound
    from public.live_sheets l where l.session_id = p_session and not l.closed and l.character_id = c.id and l.wound is not null;
  update public.live_sheets set closed = true, updated_by = auth.uid(), updated_at = now() where session_id = p_session and not closed;
  get diagnostics v_n = row_count;
  update public.quest_sessions set live_ended_at = now(), players_can_mark = false where id = p_session;
  insert into public.live_events (session_id, kind, payload, actor) values (p_session, 'end', jsonb_build_object('closed', v_n), auth.uid());
  return v_n;
end $$;

-- -----------------------------------------------------------------------------
-- Row-level security
-- -----------------------------------------------------------------------------
alter table public.character_drafts enable row level security;
alter table public.character_requests enable row level security;
alter table public.portrait_grants enable row level security;
alter table public.portrait_jobs enable row level security;
alter table public.live_sheets enable row level security;
alter table public.live_events enable row level security;

drop policy if exists character_drafts_own on public.character_drafts;
create policy character_drafts_own on public.character_drafts for all
  using (profile_id = auth.uid()) with check (profile_id = auth.uid());

drop policy if exists character_requests_read on public.character_requests;
create policy character_requests_read on public.character_requests for select
  using (profile_id = auth.uid() or public.is_staff());

drop policy if exists portrait_grants_read on public.portrait_grants;
create policy portrait_grants_read on public.portrait_grants for select
  using (public.is_staff() or exists (select 1 from public.characters c where c.id = character_id and c.profile_id = auth.uid()));

drop policy if exists portrait_jobs_read on public.portrait_jobs;
create policy portrait_jobs_read on public.portrait_jobs for select
  using (profile_id = auth.uid() or public.is_staff());

drop policy if exists live_sheets_read on public.live_sheets;
create policy live_sheets_read on public.live_sheets for select
  using (public.is_staff() or exists (select 1 from public.characters c where c.id = character_id and c.profile_id = auth.uid()));

drop policy if exists live_events_read on public.live_events;
create policy live_events_read on public.live_events for select using (public.is_staff());

-- Writes to requests, jobs, live sheets and events happen only in SECURITY DEFINER
-- functions or Edge Functions (service role), so no insert/update policies exist.
revoke insert, update, delete on public.character_requests, public.portrait_jobs, public.portrait_grants,
  public.live_sheets, public.live_events from anon, authenticated;
revoke all on public.character_drafts from anon;

revoke execute on function public.portrait_usage(uuid) from public, anon, authenticated;
grant execute on function public.portrait_usage(uuid) to service_role;
revoke execute on function public.is_session_gm(uuid) from public, anon;
grant execute on function public.is_session_gm(uuid) to authenticated, service_role;
revoke execute on function public.withdraw_character_request(uuid) from public, anon;
grant execute on function public.withdraw_character_request(uuid) to authenticated;
revoke execute on function public.set_character_notes(uuid, text) from public, anon;
grant execute on function public.set_character_notes(uuid, text) to authenticated;
revoke execute on function public.gm_grant_portrait(uuid, text, int) from public, anon;
grant execute on function public.gm_grant_portrait(uuid, text, int) to authenticated;
revoke execute on function public.live_start(uuid) from public, anon;
grant execute on function public.live_start(uuid) to authenticated;
revoke execute on function public.live_mark(uuid, jsonb) from public, anon;
grant execute on function public.live_mark(uuid, jsonb) to authenticated;
revoke execute on function public.live_end_fight(uuid) from public, anon;
grant execute on function public.live_end_fight(uuid) to authenticated;
revoke execute on function public.live_set_player_marking(uuid, boolean) from public, anon;
grant execute on function public.live_set_player_marking(uuid, boolean) to authenticated;
revoke execute on function public.live_end(uuid) from public, anon;
grant execute on function public.live_end(uuid) to authenticated;

-- Realtime: players and the GM see live sheets update as they're marked.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'live_sheets') then
    alter publication supabase_realtime add table public.live_sheets;
  end if;
end $$;

-- Portrait images: public read (random paths), written only by Edge Functions.
do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'storage' and table_name = 'buckets') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('portraits', 'portraits', true, 5242880, array['image/webp', 'image/png'])
    on conflict (id) do nothing;
  end if;
end $$;
