"use client";
/**
 * Character builder, approvals, portraits and live play. Spec: docs/CHARACTER_SYSTEM_SPEC.md.
 * Everything is re-checked on the server (Edge Functions run the rules engine; SQL functions check roles).
 */
import { sb, must } from "@/lib/supabase";
import type { ActionResult } from "@/lib/toast";
import type { Build, CharacterRequest, LivePatch, LiveSheet, RequestKind } from "@/lib/characterTypes";

async function fn<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const { data, error } = await sb().functions.invoke(name, { body });
  if (error) {
    // Edge Functions return { error: "message" } with a 4xx; surface that message.
    let msg = error.message;
    try {
      const ctx = (error as { context?: Response }).context;
      if (ctx) msg = ((await ctx.json()) as { error?: string }).error || msg;
    } catch { /* keep the generic message */ }
    throw new Error(msg);
  }
  return data as T;
}
async function rpc<T = unknown>(name: string, args: Record<string, unknown>): Promise<T> {
  return must(sb().rpc(name, args)) as Promise<T>;
}

// ------------------------------------------------------------------ Drafts and requests (player)
export async function saveDraft(build: Build): Promise<void> {
  const { data } = await sb().auth.getSession();
  if (!data.session) throw new Error("Sign in to save your draft.");
  await must(sb().from("character_drafts").upsert({ profile_id: data.session.user.id, build, updated_at: new Date().toISOString() }));
}
export async function loadDraft(): Promise<Build | null> {
  const row = await must(sb().from("character_drafts").select("build").maybeSingle());
  return (row as { build: Build } | null)?.build ?? null;
}
export async function submitCharacter(build: Build, kind: RequestKind, characterId?: string | null): Promise<{ request_id: string }> {
  return fn("character-submit", { build, kind, character_id: characterId ?? null });
}
export async function withdrawRequest(requestId: string): Promise<ActionResult> {
  await rpc("withdraw_character_request", { p_request: requestId });
  return "Request withdrawn.";
}
export async function setCharacterNotes(characterId: string, notes: string): Promise<ActionResult> {
  await rpc("set_character_notes", { p_character: characterId, p_notes: notes });
  return "Notes saved.";
}
export async function myRequests(): Promise<CharacterRequest[]> {
  const { data } = await sb().auth.getSession();
  if (!data.session) return [];
  // Filter by owner explicitly: staff can read every request through RLS.
  return (await must(sb().from("character_requests").select("*").eq("profile_id", data.session.user.id)
    .order("submitted_at", { ascending: false }).limit(20))) as CharacterRequest[];
}

// ------------------------------------------------------------------ Approvals (staff)
export async function pendingRequests(): Promise<(CharacterRequest & { profile: { display_name: string } | null })[]> {
  return (await must(
    // Two foreign keys point at profiles (submitter and reviewer): name the submitter's.
    sb().from("character_requests").select("*, profile:profiles!character_requests_profile_id_fkey(display_name)").eq("status", "pending").order("submitted_at"),
  )) as (CharacterRequest & { profile: { display_name: string } | null })[];
}
export async function reviewRequest(requestId: string, decision: "approve" | "reject", note?: string): Promise<ActionResult> {
  await fn("character-review", { request_id: requestId, decision, note: note ?? "" });
  return decision === "approve" ? "Approved. The sheet is now official." : "Sent back to the player.";
}
export async function grantPortrait(characterId: string, reason: string, uses = 3): Promise<ActionResult> {
  await rpc("gm_grant_portrait", { p_character: characterId, p_reason: reason, p_uses: uses });
  return "Portrait repaint granted.";
}

// ------------------------------------------------------------------ Portraits and appearance review
export type ReviewFeature = { feature: string; verdict: "accepted" | "adjust" | "clarify"; reason: string; suggestion: string };
export type AppearanceReview = { features: ReviewFeature[]; summary: string };
export async function reviewAppearance(a: { lineage: string; cls: string | null; look: Record<string, string>; custom: string }): Promise<AppearanceReview> {
  return fn("appearance-review", a);
}
export async function generatePortrait(build: Build, characterId?: string | null): Promise<{ job_id: string; url: string; left_today: number | null }> {
  return fn("portrait-generate", { build, character_id: characterId ?? null });
}
/** After a GM-granted repaint: put the chosen painting on the official sheet. */
export async function choosePortrait(jobId: string): Promise<{ url: string }> {
  return fn("portrait-choose", { job_id: jobId });
}

// ------------------------------------------------------------------ Live play (session GM; players when allowed)
export async function liveStart(sessionId: string): Promise<ActionResult> {
  const n = await rpc<number>("live_start", { p_session: sessionId });
  return `Session started. ${n} live sheet(s) ready at full HP.`;
}
export async function liveMark(liveId: string, patch: LivePatch): Promise<LiveSheet> {
  return rpc<LiveSheet>("live_mark", { p_live: liveId, p_patch: patch });
}
export async function liveEndFight(sessionId: string): Promise<ActionResult> {
  await rpc("live_end_fight", { p_session: sessionId });
  return "Fight over: once-per-fight abilities and fight conditions cleared.";
}
export async function liveSetPlayerMarking(sessionId: string, on: boolean): Promise<ActionResult> {
  await rpc("live_set_player_marking", { p_session: sessionId, p_on: on });
  return on ? "Players can now mark their own sheets." : "Only the GM can mark sheets now.";
}
export async function liveEnd(sessionId: string): Promise<ActionResult> {
  await rpc("live_end", { p_session: sessionId });
  return "Session ended. Everyone is back to full for next time; record rewards below.";
}

export async function liveReopen(sessionId: string): Promise<ActionResult> {
  const n = await rpc<number>("live_reopen", { p_session: sessionId });
  return `Session reopened. ${n} live sheet${n === 1 ? "" : "s"} back in play.`;
}
export async function liveSheets(sessionId: string): Promise<LiveSheet[]> {
  return (await must(sb().from("live_sheets").select("*").eq("session_id", sessionId))) as LiveSheet[];
}
