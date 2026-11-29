// The same rules engine and data the builder uses in the browser (copied here by scripts/copy-builder.mjs;
// edit presentation/builder/, never these copies).
import data from "./builder/rules-data.json" with { type: "json" };
import appearance from "./builder/appearance-data.json" with { type: "json" };
import Rules from "./builder/rules-engine.mjs";
import Portrait from "./builder/portrait-prompt.mjs";

// deno-lint-ignore no-explicit-any
type Any = any;
export const DATA: Any = data;
export const AP: Any = appearance;
export const RULES: Any = Rules;
export const PP: Any = Portrait;
export const E: Any = RULES.create(DATA);

/** Keeps only the fields a build may have, with sane sizes; the engine checks the rest. */
// deno-lint-ignore no-explicit-any
export function cleanBuild(b: any) {
  if (!b || typeof b !== "object") throw new Error("bad build");
  const str = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : "");
  const arr = (v: unknown, n: number, len = 80) => (Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, n).map((x) => x.slice(0, len)) : []);
  const num = (v: unknown) => (Number.isFinite(Number(v)) ? Math.trunc(Number(v)) : 0);
  const pts: Record<string, number> = {};
  for (const a of RULES.ATTRS) pts[a] = num(b.points?.[a]);
  const story = b.story || {};
  const look: Record<string, string> = {};
  if (b.look && typeof b.look === "object") for (const [k, v] of Object.entries(b.look).slice(0, 20)) if (typeof v === "string") look[k.slice(0, 20)] = v.slice(0, 80);
  return {
    v: 1,
    name: str(b.name, 40).trim(),
    player: str(b.player, 40),
    race: str(b.race, 40) || null,
    lineage: str(b.lineage, 40) || null,
    cls: str(b.cls, 40) || null,
    level: Math.min(10, Math.max(1, num(b.level) || 1)),
    humanBonus: str(b.humanBonus, 20) || null,
    points: pts,
    redirect: { race: str(b.redirect?.race, 20) || null, cls: str(b.redirect?.cls, 20) || null },
    classSkills: arr(b.classSkills, 8),
    lineageReplace: str(b.lineageReplace, 40) || null,
    humanSkill: str(b.humanSkill, 40) || null,
    kit: { pkg: str(b.kit?.pkg, 10) || null, alt: str(b.kit?.alt, 80) || null, bundles: arr(b.kit?.bundles, 4) },
    sp: arr(b.sp, 30, 120),
    rp: arr(b.rp, 12, 120),
    look,
    custom: str(b.custom, 600),
    story: {
      answers: Array.from({ length: 5 }, (_, i) => str(story.answers?.[i], 600)),
      bond: str(story.bond, 160), why: str(story.why, 200), keepsake: str(story.keepsake, 200), notes: str(story.notes, 1200),
    },
    portrait: typeof b.portrait === "string" && /^[0-9a-f-]{36}$/i.test(b.portrait) ? b.portrait : null,
  };
}

/** Full derived sheet for storage (what sheet.js renders). */
// deno-lint-ignore no-explicit-any
export function deriveSheet(b: any) {
  const d = E.derive(b);
  return d;
}

/** Plain backstory text for the old `characters.backstory` column (older pages show it). */
// deno-lint-ignore no-explicit-any
export function storyText(b: any): string | null {
  const qs: string[] = DATA.backstory?.questions ?? [];
  const parts = (b.story?.answers ?? []).map((a: string, i: number) => (a ? `${qs[i] ?? ""}\n${a}` : "")).filter(Boolean);
  if (b.story?.why) parts.push(`Why I joined the Guild: ${b.story.why}`);
  if (b.story?.keepsake) parts.push(`Keepsake: ${b.story.keepsake}`);
  if (b.story?.bond) parts.push(`Bond: ${b.story.bond}`);
  const t = parts.join("\n\n").slice(0, 4000);
  return t || null;
}

/** Readable differences between the official build and a requested one, for the GM. */
// deno-lint-ignore no-explicit-any
export function diffBuilds(oldB: any, newB: any) {
  if (!oldB) return [];
  const o = E.derive(oldB), n = E.derive(newB);
  const out: { section: string; before: string; after: string }[] = [];
  const add = (section: string, before: string, after: string) => { if (before !== after) out.push({ section, before: before || "–", after: after || "–" }); };
  const sg = (v: number) => (v >= 0 ? "+" + v : String(v));
  add("Identity", [oldB.name, oldB.lineage, oldB.cls].join(" · "), [newB.name, newB.lineage, newB.cls].join(" · "));
  add("Level", String(oldB.level), String(newB.level));
  add("Attributes", RULES.ATTRS.map((a: string) => `${a} ${sg(o.A[a])}`).join(", "), RULES.ATTRS.map((a: string) => `${a} ${sg(n.A[a])}`).join(", "));
  // deno-lint-ignore no-explicit-any
  const trained = (d: any) => d.skills.filter((s: any) => s.trained).map((s: any) => s.key).sort().join(", ");
  add("Trained skills", trained(o), trained(n));
  const sp = (b: Any) => (b.sp || []).map((x: string) => x.split(":").slice(1).join(":")).sort().join(", ");
  add("Class tree", sp(oldB), sp(newB));
  // deno-lint-ignore no-explicit-any
  const rp = (d: any) => (d.racialBought || []).filter(Boolean).map((s: any) => s.name).sort().join(", ");
  add("Racial tree", rp(o), rp(n));
  const kit = (b: Any) => [b.kit?.pkg ? "Package " + b.kit.pkg : "", b.kit?.alt || "", ...(b.kit?.bundles || [])].filter(Boolean).join(", ");
  add("Kit", kit(oldB), kit(newB));
  add("HP / Guard / DC", `${o.hp} / ${o.guard} / ${o.dc ?? "–"}`, `${n.hp} / ${n.guard} / ${n.dc ?? "–"}`);
  const st = (b: Any) => JSON.stringify(b.story || {});
  if (st(oldB) !== st(newB)) {
    const qs: string[] = DATA.backstory?.questions ?? [];
    for (let i = 0; i < 5; i++) add(`Story: ${qs[i] ?? "Question " + (i + 1)}`, oldB.story?.answers?.[i] ?? "", newB.story?.answers?.[i] ?? "");
    for (const k of ["why", "keepsake", "bond", "notes"]) add(`Story: ${k}`, oldB.story?.[k] ?? "", newB.story?.[k] ?? "");
  }
  add("Looks", JSON.stringify(oldB.look || {}), JSON.stringify(newB.look || {}));
  add("Custom appearance", oldB.custom || "", newB.custom || "");
  add("Portrait", oldB.portrait || "", newB.portrait || "");
  return out;
}
