"use client";
/** GM Table actions: check-in and walk-ins, quest script progress, and the foe tracker. All checked in SQL. */
import { sb, must } from "@/lib/supabase";
import type { ActionResult } from "@/lib/toast";

async function rpc<T = unknown>(name: string, args: Record<string, unknown>): Promise<T> {
  return must(sb().rpc(name, args)) as Promise<T>;
}

export type FoundAdventurer = {
  character_id: string; name: string; lineage: string | null; class: string | null; level: number | null;
  has_sheet: boolean; player: string | null; card_number: string | null; profile_id: string;
};
export type LiveFoe = {
  id: string; session_id: string; ref: string | null; name: string; hp: number; hp_max: number; guard: number | null;
  init: number | null; conditions: string[]; note: string | null; defeated: boolean; sort: number; created_at: string;
};

export function findAdventurers(q: string): Promise<FoundAdventurer[]> {
  return rpc<FoundAdventurer[]>("gm_find_adventurers", { p_q: q });
}
export async function checkIn(sessionId: string, characterId: string, name: string): Promise<ActionResult> {
  await rpc("gm_checkin", { p_session: sessionId, p_character: characterId });
  return `${name} is checked in.`;
}
export async function setCheckIn(reservationId: string, on: boolean, name: string): Promise<ActionResult> {
  await rpc("gm_set_checkin", { p_reservation: reservationId, p_in: on });
  return on ? `${name} is checked in.` : `${name} is no longer checked in.`;
}
export async function setScript(sessionId: string, slug: string): Promise<void> {
  await rpc("live_set_script", { p_session: sessionId, p_slug: slug });
}
export function toggleScene(sessionId: string, key: string): Promise<Record<string, string>> {
  return rpc<Record<string, string>>("live_scene_toggle", { p_session: sessionId, p_key: key });
}
export function addFoe(sessionId: string, f: { ref: string | null; name: string; hp: number; guard: number | null; init: number | null; count?: number }): Promise<number> {
  return rpc<number>("live_foe_add", { p_session: sessionId, p_ref: f.ref, p_name: f.name, p_hp: f.hp, p_guard: f.guard, p_init: f.init, p_count: f.count ?? 1 });
}
export function markFoe(foeId: string, patch: { hp?: number; hp_delta?: number; init?: number; note?: string; defeated?: boolean; condition?: string }): Promise<LiveFoe> {
  return rpc<LiveFoe>("live_foe_mark", { p_foe: foeId, p_patch: patch });
}
export async function removeFoe(foeId: string): Promise<void> {
  await rpc("live_foe_remove", { p_foe: foeId });
}
export function clearFoes(sessionId: string, onlyDefeated = true): Promise<number> {
  return rpc<number>("live_foe_clear", { p_session: sessionId, p_only_defeated: onlyDefeated });
}
export async function liveFoes(sessionId: string): Promise<LiveFoe[]> {
  return (await must(sb().from("live_foes").select("*").eq("session_id", sessionId).order("sort"))) as LiveFoe[];
}
export const d20 = () => 1 + Math.floor(Math.random() * 20);
