"use client";
/**
 * GM Table reference: creatures, NPCs, rules, conditions, items, abilities and quest scripts.
 * Served to staff only by the `gm-reference` Edge Function (generated from the design docs by
 * presentation/tools/gm/build_gm_reference.py). Cached for the browser session.
 */
import { sb } from "@/lib/supabase";
import type { BoardData, Encounters } from "@/lib/contracts";

export type RefKind = "creature" | "npc" | "place" | "quest" | "event" | "rule" | "condition" | "item" | "shop" | "ability" | "scene";
export type CreatureStats = {
  tier?: string; level?: number; hp?: string; guard?: number; move?: string; init?: string; resists?: string[];
  actions?: string[]; traits?: string[]; morale?: string; weak?: string; resistant?: string; loot?: string[]; notes?: string; where?: string; subtitle?: string;
};
export type RefEntry = { id: string; kind: RefKind; title: string; sub: string; tags: string[]; body: string; img?: string; data: CreatureStats & Record<string, unknown> };
export type ScriptScene = { key: string; title: string; minutes: string; body: string; foes: { ref: string; count: number }[] };
export type QuestScript = { slug: string; title: string; source: string; scenes: ScriptScene[] };
export type Reference = { version: number; generated: string; entries: RefEntry[]; scripts: QuestScript[]; board?: BoardData | null; encounters?: Encounters | null };

export const KIND_LABEL: Record<RefKind, string> = {
  creature: "Creature", npc: "NPC", place: "Place", quest: "Quest", event: "Event", rule: "Rule", condition: "Condition", item: "Item", shop: "Shop", ability: "Ability", scene: "Quest scene",
};

let cache: Promise<Reference> | null = null;
export function loadReference(): Promise<Reference> {
  if (cache) return cache;
  cache = (async () => {
    try {
      const saved = sessionStorage.getItem("eb-gm-reference-4");
      if (saved) return JSON.parse(saved) as Reference;
    } catch { /* storage unavailable */ }
    const { data, error } = await sb().functions.invoke("gm-reference", { body: {} });
    if (error) {
      cache = null;
      throw new Error("Couldn't load the GM reference. Check you're signed in as staff, then reload.");
    }
    try { sessionStorage.setItem("eb-gm-reference-4", JSON.stringify(data)); } catch { /* too big or unavailable: fine */ }
    return data as Reference;
  })();
  return cache;
}

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");

/** Simple ranked search: every word must appear; title hits rank above tag hits above body hits. */
/**
 * With no search words, every entry of the chosen kind, A to Z. Each word typed narrows it: all words must appear,
 * and title hits rank above tag hits above body hits.
 */
export function searchReference(ref: Reference, q: string, kind: RefKind | "all" = "all", limit = Infinity): RefEntry[] {
  const words = norm(q).split(/\s+/).filter(Boolean);
  if (!words.length) {
    return ref.entries.filter((e) => kind === "all" || e.kind === kind).sort((a, b) => a.title.localeCompare(b.title)).slice(0, limit);
  }
  const scored: [number, RefEntry][] = [];
  for (const e of ref.entries) {
    if (kind !== "all" && e.kind !== kind) continue;
    const title = norm(e.title), tags = norm(e.tags.join(" ") + " " + e.sub), body = norm(e.body);
    let score = 0, ok = true;
    for (const w of words) {
      if (w.length === 1) { // one letter: only names that have a word starting with it
        if (title.startsWith(w) || title.includes(" " + w)) score += title.startsWith(w) ? 12 : 8;
        else { ok = false; break; }
      } else if (title.includes(w)) score += title.startsWith(w) || title.includes(" " + w) ? 12 : 8;
      else if (tags.includes(w)) score += 4;
      else if (body.includes(w)) score += 1;
      else { ok = false; break; }
    }
    if (!ok) continue;
    if (title === norm(q)) score += 30;
    if (e.kind === "creature" || e.kind === "condition" || e.kind === "npc") score += 2;
    scored.push([score, e]);
  }
  return scored.sort((a, b) => b[0] - a[0] || a[1].title.localeCompare(b[1].title)).slice(0, limit).map((x) => x[1]);
}

export function creature(ref: Reference, id: string): RefEntry | undefined {
  return ref.entries.find((e) => e.id === `creature:${id}`);
}

/** Numbers out of a creature's text stats ("9", "+1"). */
export function statNum(v: unknown, fallback = 0): number {
  const m = String(v ?? "").replace("−", "-").match(/-?\d+/);
  return m ? Number(m[0]) : fallback;
}

/** Tiny, safe markdown → HTML: escapes everything first, then bold, italics, lists, tables and paragraphs. */
export function mdToHtml(md: string): string {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const inline = (s: string) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, "$1<em>$2</em>");
  const lines = md.split("\n");
  const out: string[] = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (/^\s*\|/.test(l)) {
      const rows: string[] = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = (r: string) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const body = rows.filter((r) => !/^\s*\|[\s:|-]+\|\s*$/.test(r));
      out.push(`<table class="md-table"><thead><tr>${cells(body[0] ?? "").map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${body.slice(1).map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`);
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
      const items: string[] = [];
      const ordered = /^\s*\d+\./.test(l);
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, ""));
      out.push(`<${ordered ? "ol" : "ul"}>${items.map((x) => `<li>${inline(x)}</li>`).join("")}</${ordered ? "ol" : "ul"}>`);
      continue;
    }
    if (/^\s*>/.test(l)) {
      const q: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) q.push(lines[i++].replace(/^\s*>\s?/, ""));
      out.push(`<blockquote>${inline(q.join(" "))}</blockquote>`);
      continue;
    }
    if (/^#{1,6}\s/.test(l)) { out.push(`<p class="md-h">${inline(l.replace(/^#+\s*/, ""))}</p>`); i++; continue; }
    if (/^\s*(---|\*\*\*)\s*$/.test(l) || !l.trim()) { i++; continue; }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^\s*(\||[-*]\s|\d+\.\s|>|#)/.test(lines[i])) para.push(lines[i++]);
    out.push(`<p>${inline(para.join(" "))}</p>`);
  }
  return out.join("");
}
