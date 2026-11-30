"use client";
/** Co-GM calls: the cogm Edge Function (OpenAI, budget-capped) and the NPC memory book (SQL). GMs only. */
import { sb, must } from "@/lib/supabase";

export type MemorySuggestion = { npc: string; who: string; summary: string; attitude: Attitude; importance: 1 | 2 | 3 };
export type Attitude = "friendly" | "warmer" | "neutral" | "cooler" | "hostile";
export type CoGmReply = {
  answer: string; rules: string[]; memories: MemorySuggestion[]; sources: { id: string; title: string; kind: string }[];
  cost_usd: number; month_usd: number; cap_usd: number; warn: boolean; deep_left?: number;
};
export type Usage = { month_usd: number; cap_usd: number; session_calls: number; session_deep: number; deep_per_session: number; calls_per_session: number; enabled: boolean; model: string; deep_model: string };
export type NpcMemory = { id: string; npc_ref: string | null; npc_name: string; character_id: string | null; character_name: string | null; summary: string; attitude: Attitude; importance: number; created_at: string; from_session: string | null };

export async function askCoGm(sessionId: string, mode: "ask" | "deep" | "wrapup", question: string, recent: { q: string; a: string }[]): Promise<CoGmReply> {
  const { data, error } = await sb().functions.invoke("cogm", { body: { session_id: sessionId, mode, question, recent } });
  if (error) {
    let msg = "The Co-GM couldn't answer. Try again.";
    try { const body = await (error as { context?: Response }).context?.json(); if (body?.error) msg = body.error; } catch { /* not JSON */ }
    throw new Error(msg);
  }
  return data as CoGmReply;
}
export async function coGmUsage(sessionId: string): Promise<Usage | null> {
  return (await must(sb().rpc("cogm_usage", { p_session: sessionId }))) as Usage | null;
}
export async function memoriesFor(sessionId: string): Promise<NpcMemory[]> {
  return (await must(sb().rpc("npc_memories_for", { p_session: sessionId }))) as NpcMemory[];
}
export async function saveMemory(sessionId: string, m: { npcRef: string | null; npcName: string; characterId: string | null; summary: string; attitude: Attitude; importance: number }): Promise<string> {
  return (await must(sb().rpc("npc_memory_save", {
    p_session: sessionId, p_npc_ref: m.npcRef, p_npc_name: m.npcName, p_character: m.characterId, p_summary: m.summary, p_attitude: m.attitude, p_importance: m.importance,
  }))) as string;
}
export async function retireMemory(id: string): Promise<void> {
  await must(sb().rpc("npc_memory_retire", { p_memory: id }));
}
