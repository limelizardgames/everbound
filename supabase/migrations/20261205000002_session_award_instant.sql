-- Loot & notes pays at once (owner, 2026-12-05): gold, items and journal notes the GM adds during a session reach
-- the adventurer immediately, with no approval step. Every award is logged per session, so the GM Table can show
-- and undo it. The session-end results (XP, renown, achievements, and any extra gold or loot set there) are still
-- paid on approval, as before.

create table if not exists public.session_awards (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.quest_sessions (id) on delete cascade,
  character_id uuid not null references public.characters (id) on delete cascade,
  gold int not null default 0,
  item_id uuid references public.items (id),
  quantity int not null default 0,
  note text,
  undone_at timestamptz,
  undone_by uuid,
  created_by uuid,
  created_at timestamptz not null default now()
);
create index if not exists session_awards_session_idx on public.session_awards (session_id, character_id, created_at);
alter table public.session_awards enable row level security;
drop policy if exists session_awards_read on public.session_awards;
create policy session_awards_read on public.session_awards for select
  using (public.is_session_gm(session_id) or exists (select 1 from public.characters c where c.id = character_id and c.profile_id = auth.uid()));
grant select on public.session_awards to authenticated;

create or replace function public.gm_session_award(p_session uuid, p_character uuid, p_gold int default 0,
  p_item uuid default null, p_quantity int default 1, p_note text default null)
returns jsonb language plpgsql security definer set search_path = public
as $$
declare v_title text; v_status text; v_owner uuid; v_id uuid := gen_random_uuid(); v_note text; v_held int; v_item text;
begin
  if not public.is_session_gm(p_session) then raise exception 'Only this session''s Game Master can add rewards'; end if;
  select t.title, s.status::text into v_title, v_status from public.quest_sessions s join public.quest_templates t on t.id = s.template_id where s.id = p_session;
  if v_status in ('canceled', 'archived') then raise exception 'This session is %', v_status; end if;
  if not exists (select 1 from public.reservations where session_id = p_session and character_id = p_character and status <> 'canceled') then
    raise exception 'That adventurer is not on this session''s roster';
  end if;
  select profile_id into v_owner from public.characters where id = p_character;
  if v_owner = auth.uid() then raise exception 'You can''t give loot to your own character. Ask another Guild Master.'; end if;
  v_note := nullif(btrim(coalesce(p_note, '')), '');
  if coalesce(p_gold, 0) = 0 and p_item is null and v_note is null then raise exception 'Add some gold, an item or a note'; end if;
  if coalesce(p_gold, 0) not between -1000 and 1000 then raise exception 'Give or take at most 1,000 gold at a time'; end if;
  if p_item is not null then
    select name into v_item from public.items where id = p_item;
    if not found then raise exception 'Unknown item'; end if;
    if coalesce(p_quantity, 1) not between 1 and 99 then raise exception 'Quantity must be 1 to 99'; end if;
  end if;
  if length(coalesce(v_note, '')) > 500 then raise exception 'Keep a note under 500 characters'; end if;

  perform pg_advisory_xact_lock(hashtext('gold:' || p_character));
  if coalesce(p_gold, 0) < 0 then
    select coalesce(sum(amount), 0) into v_held from public.ledger_entries where character_id = p_character and resource = 'gold';
    if v_held + p_gold < 0 then raise exception 'They only have % gold', v_held; end if;
  end if;
  if coalesce(p_gold, 0) <> 0 then
    insert into public.ledger_entries (character_id, resource, amount, reason, source_type, source_id, idempotency_key, created_by)
    values (p_character, 'gold', p_gold, (case when p_gold > 0 then 'Loot: ' else 'Spent: ' end) || v_title, 'session', p_session::text, 'award:' || v_id || ':gold', auth.uid());
  end if;
  if p_item is not null then
    insert into public.inventory_transactions (character_id, item_id, quantity, reason, source_type, source_id, idempotency_key, created_by)
    values (p_character, p_item, p_quantity, 'Loot: ' || v_title, 'session', p_session::text, 'award:' || v_id || ':item', auth.uid());
  end if;
  if v_note is not null then
    insert into public.character_history (character_id, session_id, entry_type, title, body, is_public, created_by)
    values (p_character, p_session, 'note', v_title, v_note, false, auth.uid());
  end if;
  insert into public.session_awards (id, session_id, character_id, gold, item_id, quantity, note, created_by)
  values (v_id, p_session, p_character, coalesce(p_gold, 0), p_item, case when p_item is null then 0 else p_quantity end, v_note, auth.uid());
  perform public.write_audit('session.award', 'session', p_session::text,
    jsonb_build_object('character', p_character, 'gold', p_gold, 'item', p_item, 'quantity', p_quantity, 'note', v_note is not null));
  return jsonb_build_object('id', v_id, 'gold', coalesce(p_gold, 0), 'item', v_item, 'quantity', p_quantity);
end $$;

-- Take back an award (gold and item), if they still have it. Notes stay in the journal.
create or replace function public.gm_session_award_undo(p_award uuid)
returns void language plpgsql security definer set search_path = public
as $$
declare a public.session_awards%rowtype; v_held int;
begin
  select * into a from public.session_awards where id = p_award for update;
  if not found then raise exception 'Award not found'; end if;
  if not public.is_session_gm(a.session_id) then raise exception 'Only this session''s Game Master can undo it'; end if;
  if a.undone_at is not null then raise exception 'Already undone'; end if;
  perform pg_advisory_xact_lock(hashtext('gold:' || a.character_id));
  if a.gold > 0 then
    select coalesce(sum(amount), 0) into v_held from public.ledger_entries where character_id = a.character_id and resource = 'gold';
    if v_held < a.gold then raise exception 'They have already spent some of that gold (% left)', v_held; end if;
  end if;
  if a.item_id is not null then
    select coalesce(sum(quantity), 0) into v_held from public.inventory_transactions where character_id = a.character_id and item_id = a.item_id;
    if v_held < a.quantity then raise exception 'They no longer have all of that item (% left)', v_held; end if;
  end if;
  if a.gold <> 0 then
    insert into public.ledger_entries (character_id, resource, amount, reason, source_type, source_id, idempotency_key, created_by)
    values (a.character_id, 'gold', -a.gold, 'Correction: loot taken back', 'correction', a.session_id::text, 'award:' || a.id || ':gold:undo', auth.uid());
  end if;
  if a.item_id is not null then
    insert into public.inventory_transactions (character_id, item_id, quantity, reason, source_type, source_id, idempotency_key, created_by)
    values (a.character_id, a.item_id, -a.quantity, 'Correction: loot taken back', 'correction', a.session_id::text, 'award:' || a.id || ':item:undo', auth.uid());
  end if;
  update public.session_awards set undone_at = now(), undone_by = auth.uid() where id = a.id;
  perform public.write_audit('session.award_undone', 'session', a.session_id::text, jsonb_build_object('award', a.id));
end $$;

-- The GM Table's view: every award this session, with item names, and each adventurer's current gold.
create or replace function public.gm_session_ledger(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public
as $$
begin
  if not public.is_session_gm(p_session) then raise exception 'Only this session''s Game Master can see its ledger'; end if;
  return jsonb_build_object(
    'status', coalesce((select status::text from public.session_results where session_id = p_session), 'none'),
    'awards', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'character_id', a.character_id, 'gold', a.gold, 'item_id', a.item_id,
                         'item', i.name, 'quantity', a.quantity, 'note', a.note, 'undone', a.undone_at is not null, 'created_at', a.created_at) order by a.created_at)
                       from public.session_awards a left join public.items i on i.id = a.item_id where a.session_id = p_session), '[]'::jsonb),
    'purses', coalesce((select jsonb_object_agg(r.character_id, (select coalesce(sum(amount), 0) from public.ledger_entries l where l.character_id = r.character_id and l.resource = 'gold'))
                       from (select distinct character_id from public.reservations where session_id = p_session and status <> 'canceled') r), '{}'::jsonb));
end $$;

drop function if exists public.gm_session_award_remove_item(uuid, uuid, uuid);
revoke execute on function public.gm_session_award(uuid, uuid, int, uuid, int, text) from public, anon;
revoke execute on function public.gm_session_award_undo(uuid) from public, anon;
revoke execute on function public.gm_session_ledger(uuid) from public, anon;
grant execute on function public.gm_session_award(uuid, uuid, int, uuid, int, text) to authenticated;
grant execute on function public.gm_session_award_undo(uuid) to authenticated;
grant execute on function public.gm_session_ledger(uuid) to authenticated;
