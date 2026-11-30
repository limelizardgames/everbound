-- =============================================================================
-- EVERBOUND: reopen a live session that was ended by mistake (2026-11-30)
--   * live_reopen: the session GM (or a Senior GM) clears live_ended_at and reopens the live
--     sheets as they were, so play carries on. Not once a Senior GM has approved the results
--     (rewards are already paid). Submitted results go back to draft so they get resubmitted.
--   * Wounds copied to characters by live_end stay; ending again copies them again.
-- Undo: drop function public.live_reopen(uuid);
-- =============================================================================
create or replace function public.live_reopen(p_session uuid)
returns int language plpgsql security definer set search_path = public
as $$
declare v_sess public.quest_sessions%rowtype; v_res text; v_n int;
begin
  if not public.is_session_gm(p_session) then raise exception 'Only this session''s Game Master can reopen it'; end if;
  select * into v_sess from public.quest_sessions where id = p_session for update;
  if not found then raise exception 'Session not found'; end if;
  if v_sess.live_ended_at is null then raise exception 'This session is still open'; end if;
  if v_sess.status in ('completed', 'canceled', 'archived') then raise exception 'This session is %; it cannot be reopened', v_sess.status; end if;
  select status into v_res from public.session_results where session_id = p_session;
  if v_res = 'approved' then raise exception 'The results are already approved and rewards paid, so it cannot be reopened. Ask a Senior GM to correct the ledger instead.'; end if;
  if v_res = 'submitted' then
    update public.session_results set status = 'draft', submitted_at = null, updated_at = now() where session_id = p_session;
  end if;
  update public.live_sheets set closed = false, updated_by = auth.uid(), updated_at = now() where session_id = p_session and closed;
  get diagnostics v_n = row_count;
  update public.quest_sessions set live_ended_at = null where id = p_session;
  insert into public.live_events (session_id, kind, payload, actor) values (p_session, 'reopen', jsonb_build_object('sheets', v_n, 'results_back_to_draft', v_res = 'submitted'), auth.uid());
  perform public.write_audit('session.reopened', 'session', p_session::text, jsonb_build_object('sheets', v_n, 'results', v_res));
  return v_n;
end $$;
revoke execute on function public.live_reopen(uuid) from public, anon;
grant execute on function public.live_reopen(uuid) to authenticated;
