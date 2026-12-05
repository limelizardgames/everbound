-- Undo 20261205000001_session_ledger.sql
drop function if exists public.gm_session_award(uuid, uuid, int, uuid, int, text);
drop function if exists public.gm_session_award_remove_item(uuid, uuid, uuid);
drop function if exists public.gm_session_ledger(uuid);
drop function if exists public.player_session_note_add(uuid, text);
drop function if exists public.player_session_note_update(uuid, text);
drop function if exists public.player_session_note_delete(uuid);
drop table if exists public.session_player_notes;
-- (and 20261205000002_session_award_instant.sql)
drop function if exists public.gm_session_award_undo(uuid);
drop table if exists public.session_awards;
