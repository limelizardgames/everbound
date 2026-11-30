/**
 * Contract board: repeatable jobs drawn from a region's board (data in the GM reference, built from
 * presentation/world/data/contracts.py). Must stay in step with generate() there: same random generator,
 * same order of picks, so the same contract number always gives the same story.
 */
export type Difficulty = "gentle" | "moderate" | "hard";
export type Goal = { id: string; titles: string[]; mix: "beast" | "pack" | "mixed" | "guarded" | "none"; pitch: string; beats: string[] };
export type Board = { code: string; from_act: number; patrons: string[]; sites: string[]; items: string[]; people: string[]; cargo: string[]; materials: string[]; twists: string[] };
export type BoardData = {
  goals: Goal[]; twists: string[]; boards: Record<string, Board>; groups: Record<string, string[][]>;
  tiers: Record<string, string>; unique: string[]; per_player: Record<Difficulty, number>; cost: Record<string, number>;
};
export type Contract = {
  code: string; region: string; goal: string; title: string; patron: string; site: string; pitch: string; beats: string[]; twist: string;
  foes: [string, number][]; points: number; budget: number; level: number; size: number; difficulty: Difficulty;
  reward: { xp: number; gold: number; renown: number };
};

function rng(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a) >>> 0;
    t = ((t + (Math.imul(t ^ (t >>> 7), 61 | t) >>> 0)) >>> 0) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { next, pick: <T,>(xs: T[]): T => xs[Math.floor(next() * xs.length)] };
}

const ord = (s: string) => [...s].reduce((n, c) => n + c.charCodeAt(0), 0);
const fill = (t: string, ctx: Record<string, string>) => t.replace(/\{(\w+)\}/g, (m, k: string) => ctx[k] ?? m);
function cap(t: string) {
  let up = true, out = "";
  for (const ch of t) {
    if (up && /\p{L}/u.test(ch)) { out += ch.toUpperCase(); up = false; continue; }
    out += ch;
    if (".!?".includes(ch)) up = true;
    else if (!/\s/.test(ch)) up = false;
  }
  return out;
}
const TIERS = ["Critter", "Minion", "Standard", "Elite"] as const;

function roster(d: BoardData, ids: string[]) {
  const r: Record<string, string[]> = {};
  for (const t of TIERS) r[t] = [...new Set(ids)].filter((c) => d.tiers[c] === t && !d.unique.includes(c)).sort();
  return r;
}

function buildFoes(d: BoardData, R: ReturnType<typeof rng>, mix: Goal["mix"], ros: Record<string, string[]>, budget: number, size: number) {
  if (mix === "none") return [] as [string, number][];
  const out = new Map<string, number>();
  const add = (c: string) => out.set(c, (out.get(c) ?? 0) + 1);
  let left = budget;
  const lead = { beast: ["Elite", "Standard"], guarded: ["Standard", "Elite"], mixed: ["Standard"], pack: [] as string[] }[mix];
  for (const t of lead) {
    if (ros[t].length && d.cost[t] <= left) { add(R.pick(ros[t])); left -= d.cost[t]; break; }
  }
  const kinds = ros.Minion.length ? [R.pick(ros.Minion), R.pick(ros.Minion)] : [];
  const capN = size + (mix === "pack" ? 2 : 0);
  let n = 0;
  while (kinds.length && left >= 1 && n < capN) { add(kinds[n % 2]); left -= 1; n++; }
  let s = 0;
  while (ros.Standard.length && left >= 2 && s < 3) { add(R.pick(ros.Standard)); left -= 2; s++; }
  if (left >= 1 && ros.Critter.length) add(R.pick(ros.Critter));
  return [...out.entries()].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
}

export function drawContract(d: BoardData, region: string, num: number, level: number, size: number, difficulty: Difficulty, names: Record<string, string>): Contract {
  const b = d.boards[region];
  const R = rng(num * 7919 + ord(region));
  const goal = R.pick(d.goals);
  const ctx: Record<string, string> = {
    patron: R.pick(b.patrons), site: R.pick(b.sites), item: R.pick(b.items), person: R.pick(b.people), cargo: R.pick(b.cargo), material: R.pick(b.materials),
  };
  const twist = R.pick([...b.twists, ...d.twists]);
  const titleT = R.pick(goal.titles);
  const group = R.pick(d.groups[region]);
  const budget = Math.floor(d.per_player[difficulty] * size);
  const foes = buildFoes(d, rng(num * 31 + 7 + ord(region)), goal.mix, roster(d, group), budget, size);
  const cost = (c: string, k: number) => d.cost[d.tiers[c]] * (d.tiers[c] === "Critter" ? 1 : k);
  let main: string | null = null;
  for (const [c, k] of foes) {
    if (!main) { main = c; continue; }
    const m = foes.find((f) => f[0] === main)!;
    if (d.cost[d.tiers[c]] > d.cost[d.tiers[main]] || (d.cost[d.tiers[c]] === d.cost[d.tiers[main]] && k > m[1])) main = c;
  }
  const nm = (c: string) => names[c] ?? c;
  ctx.foe = main ? nm(main) : "trouble";
  ctx.foes = foes.map(([c, k]) => nm(c).toLowerCase() + (k > 1 ? "s" : "")).join(" and ") || "trouble";
  const mult = { gentle: 0.6, moderate: 1, hard: 1.4 }[difficulty];
  const r5 = (x: number) => 5 * Math.round(x / 5);
  return {
    code: `${b.code}-${String(num).padStart(4, "0")}`, region, goal: goal.id, title: cap(fill(titleT, ctx)), patron: ctx.patron, site: ctx.site,
    pitch: cap(fill(goal.pitch, ctx)), beats: goal.beats.map((x) => cap(fill(x, ctx))), twist, foes,
    points: foes.reduce((n, [c, k]) => n + cost(c, k), 0), budget, level, size, difficulty,
    reward: { xp: { gentle: 55, moderate: 100, hard: 150 }[difficulty], gold: r5((20 + 8 * level) * mult), renown: r5((10 + 4 * level) * mult) },
  };
}

/** Parse a contract code like "HL-0417" back to its region and number. */
export function parseCode(d: BoardData, code: string): { region: string; num: number } | null {
  const m = /^\s*([A-Za-z]{2})-?(\d{1,4})\s*$/.exec(code);
  if (!m) return null;
  const region = Object.keys(d.boards).find((r) => d.boards[r].code === m[1].toUpperCase());
  return region ? { region, num: Number(m[2]) } : null;
}

/** v0.3 scaling (proposal): a level-1 card fielded at the party's level. */
export const DMG_BY_LEVEL: Record<string, number[]> = {
  Critter: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  Minion: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  Standard: [0, 1, 3, 4, 6, 8, 9, 11, 13, 14],
  Elite: [0, 2, 4, 6, 8, 11, 13, 15, 17, 19],
};
export function scaleFor(tier: string, level: number) {
  const L = Math.min(10, Math.max(1, level));
  return { hpMult: 1 + 0.06 * (L - 1), plus: Math.floor((L - 1) / 2), dmg: (DMG_BY_LEVEL[tier] ?? DMG_BY_LEVEL.Minion)[L - 1] };
}

/** Off-script encounters (presentation/world/data/encounters.py): roll a d20 for the region the party is in. */
export type Encounters = { sights: Record<string, string[]>; rares: Record<string, string[]>; people: Record<string, string[]> };
export type Encounter = { roll: number; kind: "creatures" | "someone" | "sight" | "signs" | "rare"; title: string; text: string; foes: [string, number][]; ref: string | null };

export function rollEncounter(d: BoardData, enc: Encounters, region: string, size: number): Encounter {
  const R = rng(Math.floor(Math.random() * 2 ** 31));
  const roll = 1 + Math.floor(R.next() * 20);
  const groups = d.groups[region] ?? [];
  const all = groups.length ? groups[groups.length - 1] : [];
  const pickable = [...new Set(all)].filter((c) => d.tiers[c] && !d.unique.includes(c));
  if (roll <= 8 && groups.length) {
    const mix = R.pick(["pack", "mixed", "beast"] as Goal["mix"][]);
    const foes = buildFoes(d, R, mix, roster(d, R.pick(groups)), Math.floor(2 * size), size);
    return { roll, kind: "creatures", title: "Creatures", text: "Something that lives here, sized for the party (routine).", foes, ref: null };
  }
  if (roll <= 12) {
    const people = enc.people[region] ?? [];
    return people.length
      ? { roll, kind: "someone", title: "Someone on the road", text: "Open their card: what they want right now is the hook.", foes: [], ref: R.pick(people) }
      : { roll, kind: "someone", title: "A traveller", text: "A stranger with a problem. Use the Townsfolk template if it comes to blows.", foes: [], ref: null };
  }
  if (roll <= 16) return { roll, kind: "sight", title: "Something strange", text: R.pick(enc.sights[region] ?? ["Nothing out of the ordinary. For now."]), foes: [], ref: null };
  if (roll <= 19 && pickable.length) {
    const c = R.pick(pickable);
    return { roll, kind: "signs", title: "Signs", text: "Tracks or traces of something nearby. Follow them, or don't.", foes: [[c, 1]], ref: `creature:${c}` };
  }
  const rare = (enc.rares[region] ?? [])[0];
  const elite = pickable.filter((c) => d.tiers[c] === "Elite");
  const c = rare ?? (elite.length ? R.pick(elite) : pickable[0]);
  return { roll, kind: "rare", title: rare ? "The rare one" : "Something big", text: rare ? "The region's rare creature: a named wanderer with better loot." : "The strongest thing around here.", foes: c ? [[c, 1]] : [], ref: c ? `creature:${c}` : null };
}
