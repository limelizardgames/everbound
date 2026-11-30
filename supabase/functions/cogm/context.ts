// Builds the Co-GM prompt from the GM reference, tonight's session and the NPC memories.
// Three layers, most stable first, so OpenAI can cache the first two:
//   1. CORE: instructions and the core rules digest. Identical bytes on every call.
//   2. SESSION: the quest, its script, the party and what NPCs remember. Same all evening.
//   3. TURN: a few reference entries picked for this question, the last turns, and the question.

export type Entry = { id: string; kind: string; title: string; sub?: string; tags?: string[]; body?: string };
export type Script = { slug: string; title: string; scenes: { key: string; title: string; minutes?: string; body: string }[] };
export type Reference = { entries: Entry[]; scripts?: Script[] };
export type Seat = { name: string; lineage: string | null; species: string | null; class: string | null; level: number | null; sheet: Record<string, unknown> | null };
export type Memory = { npc_name: string; character_name: string | null; summary: string; attitude: string; importance: number; created_at: string };
export type SessionInfo = { title: string; slug: string; summary: string | null; script_slug: string | null; scene_progress: Record<string, string> | null; fight_no: number };
export type Turn = { q: string; a: string };

// The core rules the Co-GM always has. Everything else is looked up per question.
const CORE_RULES = [
  "rule:1-the-six-attributes", "rule:2-the-18-skills", "rule:7-rolling", "rule:8-1-how-a-fight-runs", "rule:8-2-your-turn",
  "rule:8-4-three-ways-an-ability-resolves", "rule:8-5-range-and-cover", "rule:8-6-moving", "rule:8-7-enemies", "rule:8-8-casting",
  "rule:8-9-conditions", "rule:8-10-downed-and-last-breath", "rule:9-recovery", "rule:12-the-session-workflow",
  "rule:gm-screen-check", "rule:gm-screen-initiative", "rule:gm-screen-turn", "rule:gm-screen-resolve", "rule:gm-screen-last-breath",
  "rule:gm-screen-conditions-table", "rule:gm-screen-build-at-party-median-level-round-down", "rule:gm-screen-boss-crowd-rule",
  "rule:gm-screen-morale", "rule:gm-screen-xp-per-adventurer", "rule:gm-screen-loot-by-tier", "rule:bestiary-build-a-fight-playtest-values",
];

const INSTRUCTIONS = `You are the Co-GM for EVERBOUND, an in-person fantasy tabletop game run by a human Game Master (GM) at a game store.
You speak only to the GM, never to players. The GM is busy running a live table: answer fast, short and usable.

How to answer:
- Use ONLY the Everbound rules and world given here. Never import rules from other games (no d20 "advantage" from other systems: Everbound calls it Edge and Strain).
- If the rules here do not cover something, say so in one line and give the simplest fair ruling that fits the core rules (a check against a DC, Edge or Strain, a condition from the official list).
- For checks, name the skill and the DC. For fights, build from creatures in the reference at the party's median level.
- When the party leaves the script, improvise with what already exists: places, NPCs, creatures, events and quests from the reference. Keep it consistent with the quest's truth and the current act. Offer one or two hooks back toward the quest without forcing them.
- Give NPCs voices that match their manner and wants. If an NPC remembers something about a player (see NPC memories), make it matter.
- Keep everything suitable for a mixed table of players aged 13 and up.
- Default length: 120 words or fewer, plain sentences or short bullets. Longer only if the GM asks.

NPC memories: if the GM's message describes a meaningful interaction between a player's adventurer and an NPC (a theft, a promise, a rescue, an insult, a bargain, a gift, a threat), suggest a memory for the GM to save. One line, written as what the NPC remembers. Use "party" when it was the whole group. Attitude is how the NPC now feels about them: friendly, warmer, neutral, cooler or hostile. Importance 1 (minor) to 3 (they will never forget). Suggest nothing for ordinary questions.

Reply as JSON matching the schema: answer (markdown), rules (titles of the rules you relied on, may be empty), memories (may be empty).`;

const WRAPUP = `WRAP-UP TASK: Read the GM's notes and tonight's Co-GM questions below. List every meaningful interaction between a player's adventurer (or the party) and a named NPC that the NPC would remember next time. Ignore rules questions and anything that did not happen. The answer field is a two-line summary of the session for the GM.`;

const clip = (s: string | undefined | null, n: number) => {
  const t = (s ?? "").replace(/\s+\n/g, "\n").trim();
  return t.length > n ? t.slice(0, n - 1) + "…" : t;
};

export function coreBlock(ref: Reference): string {
  const byId = new Map(ref.entries.map((e) => [e.id, e]));
  const rules = CORE_RULES.map((id) => byId.get(id)).filter(Boolean) as Entry[];
  const acts = ref.entries.filter((e) => e.id.startsWith("act:"));
  return [
    INSTRUCTIONS,
    "\n# CORE RULES (Everbound EB-01 v0.2, playtest values)",
    ...rules.map((e) => `## ${e.title}\n${e.body ?? ""}`),
    "\n# THE SEASON (acts)",
    ...acts.map((e) => `## ${e.title} (${e.sub ?? ""})\n${e.body ?? ""}`),
  ].join("\n");
}

function sheetLine(s: Record<string, unknown> | null): string {
  if (!s) return "";
  const pick: Record<string, unknown> = {};
  for (const k of ["hp", "guard", "move", "training", "attributes", "trained", "resists", "recovery"]) if (s[k] != null) pick[k] = s[k];
  const j = JSON.stringify(pick);
  return j === "{}" ? "" : ` · ${clip(j, 400)}`;
}

export function sessionBlock(ref: Reference, s: SessionInfo, party: Seat[], memories: Memory[]): string {
  const quest = ref.entries.find((e) => e.kind === "quest" && (e.id === `quest:${s.slug}` || e.title === s.title));
  const script = (ref.scripts ?? []).find((x) => x.slug === (s.script_slug ?? s.slug));
  const done = s.scene_progress ?? {};
  const lines = [`# TONIGHT: ${s.title}`];
  if (s.summary) lines.push(clip(s.summary, 600));
  if (quest) lines.push(`## Quest card (GM only)\n${clip(quest.body, 2500)}`);
  if (script) {
    lines.push(`## Script: ${script.title} (scenes marked [done] are finished)`);
    for (const sc of script.scenes) lines.push(`### ${done[sc.key] ? "[done] " : ""}${sc.title}${sc.minutes ? ` (${sc.minutes})` : ""}\n${clip(sc.body, 700)}`);
  } else {
    lines.push("## No scene-by-scene script for this quest: improvise from the quest card.");
  }
  lines.push(`## Fight number tonight: ${s.fight_no || 0}`);
  lines.push("## The party");
  for (const p of party) lines.push(`- ${p.name}: ${[p.lineage, p.species].filter(Boolean).join(" ")} ${p.class ?? ""}, level ${p.level ?? 1}${sheetLine(p.sheet)}`);
  const levels = party.map((p) => p.level ?? 1).sort((a, b) => a - b);
  if (levels.length) lines.push(`Party median level (round down): ${levels[Math.floor((levels.length - 1) / 2)]}`);
  lines.push("## NPC memories about this party (from earlier sessions)");
  if (!memories.length) lines.push("None yet.");
  for (const m of memories) lines.push(`- ${m.npc_name} about ${m.character_name ?? "the party"}: ${clip(m.summary, 300)} [${m.attitude}, importance ${m.importance}]`);
  return lines.join("\n");
}

const STOP = new Set("the a an and or of to in on at for with is are was be it this that what how do does can i we they he she his her their them my our you your me if then from by as about into out up down not no yes so".split(" "));
const words = (s: string) => (s.toLowerCase().match(/[a-z0-9'’-]{2,}/g) ?? []).map((w) => w.replace(/[’']s$/, "")).filter((w) => !STOP.has(w));

/** Picks the reference entries most relevant to a question. Cheap keyword scoring, no AI. */
export function retrieve(ref: Reference, text: string, limit = 6, skip: Set<string> = new Set()): Entry[] {
  const q = words(text);
  if (!q.length) return [];
  const lower = text.toLowerCase();
  const qs = new Set(q);
  const scored: [number, Entry][] = [];
  for (const e of ref.entries) {
    if (skip.has(e.id)) continue;
    const title = e.title.toLowerCase();
    let score = 0;
    if (title.length > 3 && lower.includes(title)) score += 12;
    for (const w of words(e.title)) if (qs.has(w)) score += 4;
    for (const t of e.tags ?? []) for (const w of words(t)) if (qs.has(w)) score += 1;
    if (score === 0) continue;
    const body = (e.body ?? "").toLowerCase();
    for (const w of qs) if (body.includes(w)) score += 0.5;
    if (["npc", "creature", "place", "rule", "condition"].includes(e.kind)) score += 0.5;
    scored.push([score, e]);
  }
  return scored.sort((a, b) => b[0] - a[0]).slice(0, limit).map(([, e]) => e);
}

export function turnBlock(found: Entry[], recent: Turn[], question: string, wrapupNotes?: string): string {
  const lines: string[] = [];
  if (found.length) {
    lines.push("# REFERENCE FOR THIS QUESTION");
    for (const e of found) lines.push(`## ${e.title} (${e.kind}${e.sub ? `, ${e.sub}` : ""})\n${clip(e.body, 1800)}`);
  }
  if (recent.length) {
    lines.push("# EARLIER TONIGHT");
    for (const t of recent.slice(-3)) lines.push(`GM: ${clip(t.q, 400)}\nCo-GM: ${clip(t.a, 600)}`);
  }
  if (wrapupNotes != null) lines.push(`# ${WRAPUP}\n\n## GM notes and tonight's questions\n${clip(wrapupNotes, 12000)}`);
  lines.push(`# THE GM ASKS\n${clip(question, 2000)}`);
  return lines.join("\n");
}

export const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["answer", "rules", "memories"],
  properties: {
    answer: { type: "string" },
    rules: { type: "array", items: { type: "string" } },
    memories: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["npc", "who", "summary", "attitude", "importance"],
        properties: {
          npc: { type: "string" },
          who: { type: "string" },
          summary: { type: "string" },
          attitude: { type: "string", enum: ["friendly", "warmer", "neutral", "cooler", "hostile"] },
          importance: { type: "integer", enum: [1, 2, 3] },
        },
      },
    },
  },
} as const;
