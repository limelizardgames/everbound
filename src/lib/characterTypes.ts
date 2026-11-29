/**
 * Shared types for the character builder, GM approvals and live play.
 * Contract: docs/CHARACTER_SYSTEM_SPEC.md. The rules engine (public/builder/rules-engine.js) is the
 * source of truth for Build and Sheet; these types only describe the fields the site reads.
 */

export const ATTRS = ["Might", "Grace", "Vigor", "Wits", "Insight", "Presence"] as const;
export type Attr = (typeof ATTRS)[number];

/** What the player chooses. Stored in character_drafts.build, character_requests.build, characters.build. */
export type Build = {
  v: 1;
  name: string;
  player?: string;
  race: string | null;
  lineage: string | null;
  cls: string | null;
  level: number;
  humanBonus?: Attr | null;
  points: Record<Attr, number>;
  redirect?: { race: Attr | null; cls: Attr | null };
  classSkills: string[];
  lineageReplace?: string | null;
  humanSkill?: string | null;
  kit: { pkg: string | null; alt?: string | null; bundles: string[] };
  sp: string[]; // 'Class:Skill name'
  rp: string[]; // 'Lineage:branch:tier' | 'Lineage:cap'
  look?: Record<string, string>;
  custom?: string;
  story: { answers: string[]; bond?: string; why?: string; keepsake?: string; notes?: string };
  portrait?: string | null;
};

/** Engine output (derive(build)). Only the fields the site reads directly are typed. */
export type Sheet = {
  hp: number;
  guard: number;
  move: number;
  init: number;
  dc: number | null;
  passive: number;
  recovery: { n: number; die: string } | null;
  bar: { slot: string; freq?: string; token?: boolean; name: string; text: string }[];
  race?: { key: string } | null;
  lineage?: { key: string; race: string } | null;
  cls?: { key: string } | null;
  attrs: { final: Record<Attr, number> };
  issues: { step: string; field?: string; sev: "error" | "todo"; msg: string }[];
  complete: boolean;
  [k: string]: unknown;
};

/** Play marks drawn by EverboundSheet.render(sheet, play, opts). */
export type Play = {
  hp?: number;
  tokens?: Record<number, boolean>;
  conditions?: string[];
  lastBreath?: { s: number; f: number };
  recovery?: number;
  breathers?: number;
  wound?: string;
  xp?: number;
  gold?: number;
  renown?: number;
  rank?: string;
  card?: string;
  allegiance?: string;
};

export type RequestKind = "new" | "rebuild" | "level_up" | "change" | "backstory";
export type RequestStatus = "pending" | "approved" | "rejected" | "withdrawn";

export type CharacterRequest = {
  id: string;
  profile_id: string;
  character_id: string | null;
  kind: RequestKind;
  status: RequestStatus;
  build: Build;
  sheet: Sheet;
  /** [{ section: 'Attributes'|'Skills'|'Class tree'|'Racial tree'|'Kit'|'Story'|'Identity'|'Level', before: string, after: string }] */
  diff: { section: string; before: string; after: string }[];
  review_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  submitted_at: string;
};

export type LiveSheet = {
  id: string;
  session_id: string;
  reservation_id: string;
  character_id: string;
  hp_max: number;
  hp: number;
  tokens: Record<string, boolean>;
  conditions: string[];
  last_breath: { s: number; f: number };
  recovery_used: number;
  breathers: number;
  wound: string | null;
  fight_no: number;
  closed: boolean;
  updated_at: string;
};

/** Patch accepted by the live_mark RPC. Send one or more keys. */
export type LivePatch = {
  hp_delta?: number;
  hp?: number;
  token?: number;
  condition?: string;
  last_breath?: { s: number; f: number };
  recovery_used?: number;
  breathers?: number;
  wound?: string | null;
};

/** Converts a live_sheets row into the `play` object sheet.js expects. */
export function playFromLive(l: LiveSheet): Play {
  const tokens: Record<number, boolean> = {};
  for (const [k, v] of Object.entries(l.tokens || {})) if (v) tokens[Number(k)] = true;
  return {
    hp: l.hp,
    tokens,
    conditions: l.conditions || [],
    lastBreath: l.last_breath || { s: 0, f: 0 },
    recovery: l.recovery_used,
    breathers: l.breathers,
    wound: l.wound ?? undefined,
  };
}

/** Conditions that end when a fight ends (EB-01 §8.9). Downed is handled separately. */
export const FIGHT_CONDITIONS = ["Exposed", "Staggered", "Pinned", "Prone", "Frightened", "Hidden", "Shielded", "Poisoned"] as const;
export const ALL_CONDITIONS = [...FIGHT_CONDITIONS, "Downed"] as const;
