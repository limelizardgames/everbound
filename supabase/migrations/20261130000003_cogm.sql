-- =============================================================================
-- EVERBOUND: Co-GM (approved 2026-11-30)
--   * An AI assistant for the GM at the GM Table: quick rules calls and a story helper for
--     when the party leaves the script. GMs only. It runs in the cogm Edge Function, which
--     holds the OpenAI key; this migration only stores settings, a cost log and NPC memories.
--   * Model: gpt-6-luna by default. Think harder sends one question to gpt-6.1-sol, up to
--     cogm_deep_per_session times a session.
--   * Budget: the function stops answering once this month reaches cogm_monthly_cap_usd and
--     warns from 80 percent.
--   * NPC memories: what an NPC remembers about an adventurer (or a party). The Co-GM suggests
--     them; only a GM saves them. The GM sees the memories for tonight's party in the briefing.
-- Undo: supabase/undo/20261130000003_cogm_undo.sql
-- =============================================================================

insert into public.admin_settings (key, value, description) values
  ('cogm_enabled', 'true', 'Co-GM on or off for every GM'),
  ('cogm_model', '"gpt-6-luna"', 'Co-GM model for everyday questions'),
  ('cogm_deep_model', '"gpt-6.1-sol"', 'Co-GM model for Think harder'),
  ('cogm_deep_per_session', '15', 'Think harder questions allowed per session'),
  ('cogm_monthly_cap_usd', '25', 'Co-GM spending cap per calendar month, in US dollars'),
  ('cogm_calls_per_session', '200', 'Co-GM questions allowed per session (all models)')
on conflict (key) do nothing;

create table if not exists public.cogm_calls (
  id bigint generated always as identity primary key,
  session_id uuid references public.quest_sessions (id) on delete set null,
  gm_id uuid references public.profiles (id) on delete set null,
  mode text not null check (mode in ('ask', 'deep', 'wrapup')),
  model text not null,
  question text not null,
  answer jsonb,
  usage jsonb,
  cost_usd numeric(10, 6) not null default 0,
  ok boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists cogm_calls_month_idx on public.cogm_calls (created_at);
create index if not exists cogm_calls_session_idx on public.cogm_calls (session_id, created_at);

create table if not exists public.npc_memories (
  id uuid primary key default gen_random_uuid(),
  npc_ref text,
  npc_name text not null check (length(npc_name) between 2 and 80),
  character_id uuid references public.characters (id) on delete cascade,
  session_id uuid references public.quest_sessions (id) on delete set null,
  summary text not null check (length(summary) between 3 and 400),
  attitude text not null default 'neutral' check (attitude in ('friendly', 'warmer', 'neutral', 'cooler', 'hostile')),
  importance int not null default 2 check (importance between 1 and 3),
  created_by uuid,
  created_at timestamptz not null default now(),
  retired_at timestamptz,
  retired_by uuid
);
create index if not exists npc_memories_char_idx on public.npc_memories (character_id) where retired_at is null;
create index if not exists npc_memories_session_idx on public.npc_memories (session_id) where retired_at is null;

alter table public.cogm_calls enable row level security;
alter table public.npc_memories enable row level security;
drop policy if exists cogm_calls_staff on public.cogm_calls;
create policy cogm_calls_staff on public.cogm_calls for select using (public.is_staff());
drop policy if exists npc_memories_staff on public.npc_memories;
create policy npc_memories_staff on public.npc_memories for select using (public.is_staff());

-- The assigned GM of a session (or a Senior GM) may write memories for it.
create or replace function public._session_gm(p_session uuid)
returns void language plpgsql stable security definer set search_path = public
as $$
declare v_gm uuid;
begin
  select gm_id into v_gm from public.quest_sessions where id = p_session;
  if not found then raise exception 'Session not found'; end if;
  if not (public.has_role('senior_gm') or (public.is_staff() and v_gm = auth.uid())) then
    raise exception 'Only the assigned Game Master can do that';
  end if;
end $$;

create or replace function public.npc_memory_save(p_session uuid, p_npc_ref text, p_npc_name text, p_character uuid, p_summary text,
                                                  p_attitude text default 'neutral', p_importance int default 2)
returns uuid language plpgsql security definer set search_path = public
as $$
declare v_id uuid;
begin
  perform public._session_gm(p_session);
  if p_character is not null and not exists (select 1 from public.reservations where session_id = p_session and character_id = p_character and status <> 'canceled') then
    raise exception 'That adventurer is not at this table';
  end if;
  insert into public.npc_memories (npc_ref, npc_name, character_id, session_id, summary, attitude, importance, created_by)
  values (nullif(btrim(coalesce(p_npc_ref, '')), ''), btrim(p_npc_name), p_character, p_session, btrim(p_summary), coalesce(p_attitude, 'neutral'),
          least(3, greatest(1, coalesce(p_importance, 2))), auth.uid())
  returning id into v_id;
  return v_id;
end $$;

create or replace function public.npc_memory_retire(p_memory uuid)
returns void language plpgsql security definer set search_path = public
as $$
declare m public.npc_memories%rowtype;
begin
  select * into m from public.npc_memories where id = p_memory for update;
  if not found then raise exception 'Memory not found'; end if;
  if not (public.has_role('senior_gm') or (public.is_staff() and m.created_by = auth.uid())) then
    raise exception 'Only the GM who saved it, or a Senior GM, can remove a memory';
  end if;
  update public.npc_memories set retired_at = now(), retired_by = auth.uid() where id = p_memory;
end $$;

-- What NPCs remember about tonight's party: every active memory about a seated adventurer,
-- plus party memories from sessions any of them attended.
create or replace function public.npc_memories_for(p_session uuid)
returns table (id uuid, npc_ref text, npc_name text, character_id uuid, character_name text, summary text, attitude text, importance int,
               created_at timestamptz, from_session uuid)
language plpgsql stable security definer set search_path = public
as $$
begin
  if not public.is_staff() then raise exception 'For Guild staff'; end if;
  return query
  with party as (select r.character_id from public.reservations r where r.session_id = p_session and r.status <> 'canceled')
  select m.id, m.npc_ref, m.npc_name, m.character_id, c.name, m.summary, m.attitude, m.importance, m.created_at, m.session_id
  from public.npc_memories m
  left join public.characters c on c.id = m.character_id
  where m.retired_at is null
    and (m.character_id in (select p.character_id from party p)
         or (m.character_id is null and m.session_id in (select r2.session_id from public.reservations r2 where r2.character_id in (select p2.character_id from party p2) and r2.status <> 'canceled')))
  order by m.npc_name, m.importance desc, m.created_at desc;
end $$;

-- Spending so far this month and for one session, for the Co-GM meter.
create or replace function public.cogm_usage(p_session uuid default null)
returns jsonb language sql stable security definer set search_path = public
as $$
  select case when not public.is_staff() then null else jsonb_build_object(
    'month_usd', (select coalesce(sum(cost_usd), 0) from public.cogm_calls where created_at >= date_trunc('month', now())),
    'cap_usd', public.setting_text('cogm_monthly_cap_usd', '25')::numeric,
    'session_calls', (select count(*) from public.cogm_calls where session_id = p_session),
    'session_deep', (select count(*) from public.cogm_calls where session_id = p_session and mode = 'deep'),
    'deep_per_session', public.setting_text('cogm_deep_per_session', '15')::int,
    'calls_per_session', public.setting_text('cogm_calls_per_session', '200')::int,
    'enabled', public.setting_text('cogm_enabled', 'true')::boolean,
    'model', public.setting_text('cogm_model', 'gpt-6-luna'),
    'deep_model', public.setting_text('cogm_deep_model', 'gpt-6.1-sol')) end
$$;

revoke all on function public._session_gm(uuid) from public, anon, authenticated;
do $$
declare f text;
begin
  foreach f in array array['npc_memory_save(uuid, text, text, uuid, text, text, int)', 'npc_memory_retire(uuid)', 'npc_memories_for(uuid)', 'cogm_usage(uuid)'] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
