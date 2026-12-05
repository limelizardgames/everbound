-- Session ledger: during (or after) a session the GM adds gold, items and journal notes for each adventurer. They
-- collect in the session's draft results and are paid out when a Senior GM approves, as before. Players can keep
-- their own notes on any session they booked; the GM of that session can read them.

-- ---------------------------------------------------------------- GM: add to an adventurer's pending rewards
create or replace function public.gm_session_award(p_session uuid, p_character uuid, p_gold int default 0,
  p_item uuid default null, p_quantity int default 1, p_note text default null)
returns jsonb language plpgsql security definer set search_path = public
as $$
declare v_res public.session_results%rowtype; v_rewards jsonb; v_entry jsonb; v_items jsonb; v_idx int; v_note text;
begin
  if not public.is_session_gm(p_session) then raise exception 'Only this session''s Game Master can add rewards'; end if;
  if not exists (select 1 from public.reservations where session_id = p_session and character_id = p_character and status <> 'canceled') then
    raise exception 'That adventurer is not on this session''s roster';
  end if;
  if coalesce(p_gold, 0) = 0 and p_item is null and nullif(btrim(coalesce(p_note, '')), '') is null then
    raise exception 'Add some gold, an item or a note';
  end if;
  if p_item is not null and not exists (select 1 from public.items where id = p_item) then raise exception 'Unknown item'; end if;
  if coalesce(p_quantity, 1) not between 1 and 99 then raise exception 'Quantity must be 1 to 99'; end if;
  if length(coalesce(p_note, '')) > 500 then raise exception 'Keep a note under 500 characters'; end if;

  insert into public.session_results (session_id, status, rewards, submitted_by, updated_at)
  values (p_session, 'draft', '[]', auth.uid(), now())
  on conflict (session_id) do nothing;
  select * into v_res from public.session_results where session_id = p_session for update;
  if v_res.status = 'approved' then raise exception 'These results are already approved and paid. Ask a Senior GM to correct the ledger.'; end if;
  if v_res.status = 'submitted' then raise exception 'These results are waiting for approval. Ask a Senior GM to return them, then add more.'; end if;

  v_rewards := coalesce(v_res.rewards, '[]');
  select (o - 1)::int into v_idx from jsonb_array_elements(v_rewards) with ordinality as t(e, o) where e ->> 'character_id' = p_character::text;
  if v_idx is null then
    v_entry := jsonb_build_object('character_id', p_character, 'attended', true, 'xp', 0, 'gold', 0, 'renown', 0, 'items', '[]'::jsonb, 'achievements', '[]'::jsonb, 'note', '');
  else
    v_entry := v_rewards -> v_idx;
  end if;

  if coalesce(p_gold, 0) <> 0 then
    v_entry := jsonb_set(v_entry, '{gold}', to_jsonb(coalesce((v_entry ->> 'gold')::int, 0) + p_gold));
    if (v_entry ->> 'gold')::int not between -1000 and 5000 then raise exception 'Gold for one session must stay between -1000 and 5000'; end if;
  end if;
  if p_item is not null then
    v_items := coalesce(v_entry -> 'items', '[]');
    if exists (select 1 from jsonb_array_elements(v_items) e where e ->> 'item_id' = p_item::text) then
      select jsonb_agg(case when e ->> 'item_id' = p_item::text
                            then jsonb_set(e, '{quantity}', to_jsonb(coalesce((e ->> 'quantity')::int, 1) + p_quantity)) else e end)
        into v_items from jsonb_array_elements(v_items) e;
    else
      v_items := v_items || jsonb_build_array(jsonb_build_object('item_id', p_item, 'quantity', p_quantity));
    end if;
    v_entry := jsonb_set(v_entry, '{items}', v_items);
  end if;
  v_note := nullif(btrim(coalesce(p_note, '')), '');
  if v_note is not null then
    v_entry := jsonb_set(v_entry, '{note}', to_jsonb(concat_ws(E'\n', nullif(v_entry ->> 'note', ''), v_note)));
  end if;

  if v_idx is null then v_rewards := v_rewards || jsonb_build_array(v_entry);
  else v_rewards := jsonb_set(v_rewards, array[v_idx::text], v_entry);
  end if;
  update public.session_results set rewards = v_rewards, updated_at = now() where session_id = p_session;
  perform public.write_audit('session.award', 'session', p_session::text,
    jsonb_build_object('character', p_character, 'gold', p_gold, 'item', p_item, 'quantity', p_quantity, 'note', v_note is not null));
  return v_entry;
end $$;

-- Take an item (or all of one item) back off an adventurer's pending rewards.
create or replace function public.gm_session_award_remove_item(p_session uuid, p_character uuid, p_item uuid)
returns jsonb language plpgsql security definer set search_path = public
as $$
declare v_res public.session_results%rowtype; v_rewards jsonb;
begin
  if not public.is_session_gm(p_session) then raise exception 'Only this session''s Game Master can change rewards'; end if;
  select * into v_res from public.session_results where session_id = p_session for update;
  if not found then raise exception 'Nothing recorded for this session yet'; end if;
  if v_res.status <> 'draft' then raise exception 'Results are % and can''t be changed here', v_res.status; end if;
  select coalesce(jsonb_agg(case when e ->> 'character_id' = p_character::text
           then jsonb_set(e, '{items}', coalesce((select jsonb_agg(i) from jsonb_array_elements(coalesce(e -> 'items', '[]')) i
                                                  where i ->> 'item_id' <> p_item::text), '[]'::jsonb))
           else e end), '[]'::jsonb)
    into v_rewards from jsonb_array_elements(coalesce(v_res.rewards, '[]')) e;
  update public.session_results set rewards = v_rewards, updated_at = now() where session_id = p_session;
  return v_rewards;
end $$;

-- What the GM has added so far, for the GM Table (the results row itself is staff-only).
create or replace function public.gm_session_ledger(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public
as $$
declare v_res public.session_results%rowtype;
begin
  if not public.is_session_gm(p_session) then raise exception 'Only this session''s Game Master can see its ledger'; end if;
  select * into v_res from public.session_results where session_id = p_session;
  return jsonb_build_object(
    'status', coalesce(v_res.status::text, 'none'),
    'rewards', coalesce((
      select jsonb_agg(e || jsonb_build_object('items', coalesce((
        select jsonb_agg(i || jsonb_build_object('name', it.name, 'rarity', it.rarity))
        from jsonb_array_elements(coalesce(e -> 'items', '[]')) i
        join public.items it on it.id = (i ->> 'item_id')::uuid), '[]'::jsonb)))
      from jsonb_array_elements(coalesce(v_res.rewards, '[]')) e), '[]'::jsonb));
end $$;

-- ---------------------------------------------------------------- Player notes on a session
create table if not exists public.session_player_notes (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.quest_sessions (id) on delete cascade,
  character_id uuid not null references public.characters (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists session_player_notes_session_idx on public.session_player_notes (session_id, created_at);
create index if not exists session_player_notes_author_idx on public.session_player_notes (author_id, created_at desc);

alter table public.session_player_notes enable row level security;
drop policy if exists session_player_notes_read on public.session_player_notes;
create policy session_player_notes_read on public.session_player_notes for select
  using (author_id = auth.uid() or public.is_session_gm(session_id));

create or replace function public.player_session_note_add(p_session uuid, p_body text)
returns uuid language plpgsql security definer set search_path = public
as $$
declare v_char uuid; v_id uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  select character_id into v_char from public.reservations
   where session_id = p_session and profile_id = auth.uid() and status <> 'canceled' limit 1;
  if v_char is null then raise exception 'You can only keep notes on sessions you booked'; end if;
  if length(btrim(coalesce(p_body, ''))) = 0 then raise exception 'Write something first'; end if;
  if length(p_body) > 2000 then raise exception 'Keep a note under 2,000 characters'; end if;
  insert into public.session_player_notes (session_id, character_id, author_id, body)
  values (p_session, v_char, auth.uid(), btrim(p_body)) returning id into v_id;
  return v_id;
end $$;

create or replace function public.player_session_note_update(p_note uuid, p_body text)
returns void language plpgsql security definer set search_path = public
as $$
begin
  if length(btrim(coalesce(p_body, ''))) = 0 then raise exception 'Write something first'; end if;
  if length(p_body) > 2000 then raise exception 'Keep a note under 2,000 characters'; end if;
  update public.session_player_notes set body = btrim(p_body), updated_at = now() where id = p_note and author_id = auth.uid();
  if not found then raise exception 'You can only edit your own notes'; end if;
end $$;

create or replace function public.player_session_note_delete(p_note uuid)
returns void language plpgsql security definer set search_path = public
as $$
begin
  delete from public.session_player_notes where id = p_note and author_id = auth.uid();
  if not found then raise exception 'You can only delete your own notes'; end if;
end $$;

revoke execute on function public.gm_session_award(uuid, uuid, int, uuid, int, text) from public, anon;
revoke execute on function public.gm_session_award_remove_item(uuid, uuid, uuid) from public, anon;
revoke execute on function public.gm_session_ledger(uuid) from public, anon;
revoke execute on function public.player_session_note_add(uuid, text) from public, anon;
revoke execute on function public.player_session_note_update(uuid, text) from public, anon;
revoke execute on function public.player_session_note_delete(uuid) from public, anon;
grant execute on function public.gm_session_award(uuid, uuid, int, uuid, int, text) to authenticated;
grant execute on function public.gm_session_award_remove_item(uuid, uuid, uuid) to authenticated;
grant execute on function public.gm_session_ledger(uuid) to authenticated;
grant execute on function public.player_session_note_add(uuid, text) to authenticated;
grant execute on function public.player_session_note_update(uuid, text) to authenticated;
grant execute on function public.player_session_note_delete(uuid) to authenticated;
grant select on public.session_player_notes to authenticated;
