"use client";
/** Workshop → Inventions: propose a recipe, make the trial craft, follow the review, and decide who else can make it. */
import Link from "next/link";
import { useMemo, useState } from "react";
import { sb, must } from "@/lib/supabase";
import { useData } from "@/lib/useData";
import { useAct } from "@/lib/toast";
import { inventionTrial, proposeInvention, setRecipeSharing, withdrawInvention } from "@/lib/actions";
import { StatusPill, SystemWindow } from "@/components/ui";
import { SubmitButton } from "@/components/SubmitButton";
import { Loading } from "@/components/Guard";

type Prof = { key: string; name: string; skill: number; specialized: boolean };
type Item = { id: string; name: string; rarity: string; item_type: string; gear_slot: string | null; built_in: string | null; recipe_by: string | null; base_value: number | null; repair_profession: string | null };
type Invention = { id: string; name: string; profession_key: string; output_kind: string; required_level: number; status: string; trial_failures: number; special_case: boolean;
  flag_reason: string | null; review_note: string | null; rediscovery_of: string | null; materials: { item_id: string; quantity: number }[]; created_at: string; recipe_id: string | null };
type Mine = { id: string; name: string; sharing: string; licence_price: number; is_active: boolean; profession_key: string };
type Lic = { recipe_id: string; learners: number; rediscovered_by: string[] };

const GEAR_MAKERS = ["blacksmithing", "leatherworking", "tailoring", "artificing"];
const CONSUMABLE_MAKERS = ["alchemy", "runescribing", "leatherworking", "blacksmithing"];
const PROPS: Record<string, string[]> = {
  weapon: ["Keen", "Elemental", "Hunter's", "Bright"], focus: ["Elemental", "Mending", "Steady", "Bright"], armor: ["Warding", "Swift", "Vital", "Silent", "Bright"],
  shield: ["Warding", "Guarding", "Bright"], trinket: ["Warding", "Swift", "Vital", "Mending", "Steady", "Bright"],
};
const ATTRS = ["Might", "Grace", "Vigor", "Wits", "Insight", "Presence"];
const CONDITIONS = ["Pinned", "Exposed", "Staggered", "Prone", "Frightened", "Poisoned"];
const STATUS: Record<string, [string, string]> = {
  trial: ["pending", "Trial craft next"], review: ["unassigned", "With a Senior GM"], approved: ["confirmed", "Approved"], rejected: ["canceled", "Sent back"],
  rediscovered: ["confirmed", "Rediscovered"], withdrawn: ["draft", "Withdrawn"],
};

export function InventionsPanel({ cid, prof, act, after }: { cid: string; prof: Prof; act: ReturnType<typeof useAct>; after: { after: () => Promise<void> } }) {
  const { data, reload } = useData(async () => {
    const [items, inv, mine, lic] = await Promise.all([
      must(sb().from("items").select("id, name, rarity, item_type, gear_slot, built_in, recipe_by, base_value, repair_profession").in("item_type", ["material", "gear"]).order("name")),
      must(sb().from("inventions").select("id, name, profession_key, output_kind, required_level, status, trial_failures, special_case, flag_reason, review_note, rediscovery_of, materials, created_at, recipe_id").eq("character_id", cid).order("created_at", { ascending: false })),
      must(sb().from("recipes").select("id, name, sharing, licence_price, is_active, profession_key").eq("kind", "invented").eq("inventor_character_id", cid).order("name")),
      must(sb().rpc("get_licences")),
    ]);
    return { items: items as Item[], inv: inv as Invention[], mine: mine as Mine[], lic: new Map((lic as Lic[]).map((l) => [l.recipe_id, l])) };
  }, [cid]);
  if (!data) return <Loading />;
  const done = { after: async () => { await reload(); await after.after(); } };
  const names = new Map(data.items.map((i) => [i.id, i.name]));
  const open = data.inv.find((i) => i.status === "trial" || i.status === "review");
  const canInvent = prof.specialized && prof.skill >= 4;
  return (
    <div className="mt-8 grid gap-8">
      <SystemWindow title="Your inventions" right={<span className="hud-num text-[13px] uppercase tracking-[0.2em] text-parchment/60">{data.inv.filter((i) => i.status === "approved").length} approved</span>}>
        <p className="muted mb-4 max-w-3xl text-sm">
          A recipe you invent carries your name. Other players can see the item and what it does, but never your recipe. You decide whether to keep it, give it away
          or sell licences in the <Link className="link" href="/auction/?tab=licences">Auction Hall</Link>. Every item made from it says <em>Recipe by</em> you.
        </p>
        {data.inv.length === 0 ? <p className="muted text-sm">No inventions yet.</p> : (
          <ul className="grid gap-3 lg:grid-cols-2">
            {data.inv.map((i) => {
              const [tone, label] = STATUS[i.status] ?? ["draft", i.status];
              return (
                <li key={i.id} className="rounded-sm border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div><p className="font-display text-lg text-parchment">{i.name}</p><p className="muted text-xs">{i.profession_key} · skill {i.required_level} · {i.output_kind}{i.rediscovery_of ? " · rediscovery" : ""}</p></div>
                    <StatusPill status={tone} label={label} />
                  </div>
                  <p className="muted mt-2 text-xs">{i.materials.map((m) => `${m.quantity} ${names.get(m.item_id) ?? "?"}`).join(", ")}</p>
                  {i.special_case && i.flag_reason && <p className="mt-1 text-xs text-gold-light">Special case: {i.flag_reason}</p>}
                  {i.review_note && <p className="mt-1 text-xs">Senior GM: {i.review_note}</p>}
                  {i.status === "trial" && (
                    <div className="mt-3 flex gap-2">
                      <form action={act(() => inventionTrial(i.id), done)} className="flex-1">
                        <SubmitButton className="btn-gold btn-sm w-full" confirm={`Make the trial craft? It spends the materials and the workshop fee, and fails on 1–${i.rediscovery_of ? 40 : 20}.`}>▸ Trial craft{i.trial_failures ? ` (failed ${i.trial_failures}×)` : ""}</SubmitButton>
                      </form>
                      <form action={act(() => withdrawInvention(i.id), done)}><SubmitButton className="btn-ghost btn-sm" confirm="Withdraw this invention?">Withdraw</SubmitButton></form>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </SystemWindow>

      {data.mine.filter((m) => m.is_active).length > 0 && (
        <SystemWindow title="Who can make your recipes">
          <ul className="grid gap-3 lg:grid-cols-2">
            {data.mine.filter((m) => m.is_active).map((m) => {
              const l = data.lic.get(m.id);
              return (
                <li key={m.id} className="rounded-sm border border-gold/30 bg-white/[0.03] p-4">
                  <p className="font-display text-lg text-gold-light">{m.name}</p>
                  <p className="muted text-xs">{l?.learners ?? 0} learned it from you{l?.rediscovered_by.length ? ` · also worked out by ${l.rediscovered_by.join(", ")}` : ""}</p>
                  <form action={act((fd) => setRecipeSharing(m.id, String(fd.get("sharing")), Number(fd.get("price") || 0)), done)} className="mt-3 flex flex-wrap items-end gap-2">
                    <label className="grid gap-1 text-xs"><span className="muted">Others can</span>
                      <select name="sharing" defaultValue={m.sharing} className="input min-h-[36px] py-1">
                        <option value="private">Not make it (keep it)</option><option value="licence">Buy a licence</option><option value="free">Learn it free</option>
                      </select>
                    </label>
                    <label className="grid gap-1 text-xs"><span className="muted">Licence price (G)</span>
                      <input name="price" type="number" min={1} max={5000} defaultValue={m.licence_price || 25} className="input min-h-[36px] w-28 py-1" />
                    </label>
                    <SubmitButton className="btn-arcane btn-sm">Save</SubmitButton>
                  </form>
                </li>
              );
            })}
          </ul>
          <p className="muted mt-3 text-xs">Licences belong to the buyer and can&apos;t be resold. Stopping sales doesn&apos;t take away licences already sold. The house keeps its usual cut.</p>
        </SystemWindow>
      )}

      <SystemWindow title={`Invent a ${prof.name} recipe`}>
        {!canInvent ? <p className="text-sm">You can invent once you specialize in {prof.name} and reach skill 4 (you&apos;re at {prof.skill}).</p>
          : open ? <p className="text-sm">Finish <strong>{open.name}</strong> first: one invention at a time.</p>
          : <ProposeForm cid={cid} prof={prof} items={data.items} act={act} after={done} />}
      </SystemWindow>
    </div>
  );
}

function ProposeForm({ cid, prof, items, act, after }: { cid: string; prof: Prof; items: Item[]; act: ReturnType<typeof useAct>; after: { after: () => Promise<void> } }) {
  const kinds = [GEAR_MAKERS.includes(prof.key) && "gear", CONSUMABLE_MAKERS.includes(prof.key) && "consumable", prof.key === "cooking" && "food"].filter(Boolean) as ("gear" | "consumable" | "food")[];
  const [kind, setKind] = useState(kinds[0]);
  const [level, setLevel] = useState(4);
  const [base, setBase] = useState("");
  const [prop, setProp] = useState("");
  const [sub, setSub] = useState("");
  const [eff, setEff] = useState<Record<string, string>>({ type: kind === "food" ? "maxhp" : "heal", dice: "2", size: "6", plus: "2", area: "1", value: "1", dc: "12", duration: "fight" });
  const [mats, setMats] = useState<{ item_id: string; quantity: number }[]>([{ item_id: "", quantity: 1 }, { item_id: "", quantity: 1 }, { item_id: "", quantity: 1 }]);
  const master = level >= 7;
  const bases = useMemo(() => items.filter((i) => i.item_type === "gear" && i.gear_slot && i.gear_slot !== "belt" && !i.built_in && !i.recipe_by && i.base_value != null
    && (i.repair_profession === prof.key || (prof.key === "artificing" && ["focus", "trinket"].includes(i.gear_slot)))), [items, prof.key]);
  const materials = useMemo(() => items.filter((i) => i.item_type === "material" && !["legendary"].includes(i.rarity)), [items]);
  const slot = bases.find((b) => b.id === base)?.gear_slot ?? "";
  const property = prop === "Elemental" || prop === "Warding" ? (sub ? `${prop} (${sub})` : "") : prop;
  const total = mats.reduce((a, m) => a + (m.item_id ? m.quantity : 0), 0);
  const set = (k: string, v: string) => setEff((e) => ({ ...e, [k]: v }));
  const effect = (): Record<string, unknown> | null => {
    if (kind === "gear") return null;
    const n = (k: string) => Number(eff[k] || 0);
    const t = eff.type;
    const base_: Record<string, unknown> = { type: t };
    if (t === "heal") Object.assign(base_, { dice: n("dice"), size: n("size"), plus: n("plus") });
    if (t === "damage") Object.assign(base_, { dice: n("dice"), size: n("size"), area: n("area"), element: eff.element ?? "" });
    if (t === "bonus") Object.assign(base_, { target: eff.target ?? (kind === "food" ? "move" : "Guard"), value: n("value") });
    if (t === "maxhp") Object.assign(base_, { value: n("value") });
    if (t === "edge") Object.assign(base_, { check: eff.check ?? "" });
    if (t === "end" || t === "impose") Object.assign(base_, { condition: eff.condition ?? "Poisoned" });
    if (t === "impose") Object.assign(base_, { dc: n("dc") });
    if (kind === "consumable" && ["bonus", "edge"].includes(t)) base_.duration = eff.duration;
    if (kind === "food") base_.party = eff.party === "on";
    return base_;
  };
  return (
    <form action={act((fd) => proposeInvention({
      characterId: cid, profession: prof.key, name: String(fd.get("name") ?? ""), kind, level, base: kind === "gear" ? base || null : null, property: kind === "gear" ? property || null : null,
      effect: effect(), materials: mats.filter((m) => m.item_id), story: String(fd.get("story") ?? ""), special: fd.get("special") === "on",
    }), after)} className="grid gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="grid gap-1 text-sm">Name<input name="name" className="input" required minLength={3} maxLength={60} placeholder={`e.g. ${prof.name === "Alchemy" ? "Wren's Bitter Cure" : "Ivetta's Riveted Jerkin"}`} /></label>
        <label className="grid gap-1 text-sm">It makes
          <select className="input" value={kind} onChange={(e) => { const k = e.target.value as typeof kind; setKind(k); set("type", k === "food" ? "maxhp" : "heal"); }}>
            {kinds.map((k) => <option key={k} value={k}>{k === "gear" ? "Gear" : k === "food" ? "Food" : "A consumable"}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm">Recipe skill
          <select className="input" value={level} onChange={(e) => setLevel(Number(e.target.value))}>
            {Array.from({ length: prof.skill - 3 }, (_, i) => i + 4).map((l) => <option key={l} value={l}>{l} ({l >= 7 ? "Master" : "Journeyman"})</option>)}
          </select>
        </label>
      </div>

      {kind === "gear" ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1 text-sm">Base item
            <select className="input" value={base} onChange={(e) => { setBase(e.target.value); setProp(""); setSub(""); }} required>
              <option value="">Choose…</option>{bases.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.gear_slot})</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-sm">Built-in property
            <select className="input" value={prop} onChange={(e) => { setProp(e.target.value); setSub(""); }} required disabled={!slot}>
              <option value="">Choose…</option>{(PROPS[slot] ?? []).map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
          {(prop === "Elemental" || prop === "Warding") && (
            <label className="grid gap-1 text-sm">{prop === "Elemental" ? "Element" : "Resist"}
              <select className="input" value={sub} onChange={(e) => setSub(e.target.value)} required>
                <option value="">Choose…</option>{(prop === "Elemental" ? ["fire", "frost", "lightning"] : ATTRS).map((x) => <option key={x}>{x}</option>)}
              </select>
            </label>
          )}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-4">
          <label className="grid gap-1 text-sm">Effect
            <select className="input" value={eff.type} onChange={(e) => set("type", e.target.value)}>
              {(kind === "food" ? [["maxhp", "+ max HP"], ["bonus", "+1 to something"], ["edge", "Edge on a check"]]
                : [["heal", "Healing"], ["damage", "Damage in an area"], ["bonus", "+1 or +2 to one thing"], ["edge", "Edge on a check"], ["end", "End a condition"], ["impose", "Put a condition on a target"]])
                .map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          {["heal", "damage"].includes(eff.type) && <>
            <label className="grid gap-1 text-sm">Dice<input className="input" type="number" min={1} max={4} value={eff.dice} onChange={(e) => set("dice", e.target.value)} /></label>
            <label className="grid gap-1 text-sm">Die<select className="input" value={eff.size} onChange={(e) => set("size", e.target.value)}>{["4", "6", "8"].map((d) => <option key={d} value={d}>d{d}</option>)}</select></label>
            {eff.type === "heal" ? <label className="grid gap-1 text-sm">Plus<input className="input" type="number" min={0} max={5} value={eff.plus} onChange={(e) => set("plus", e.target.value)} /></label>
              : <label className="grid gap-1 text-sm">Area (squares)<input className="input" type="number" min={1} max={3} value={eff.area} onChange={(e) => set("area", e.target.value)} /></label>}
          </>}
          {eff.type === "damage" && <label className="grid gap-1 text-sm">Element<select className="input" value={eff.element ?? ""} onChange={(e) => set("element", e.target.value)}><option value="">Plain</option><option>fire</option><option>frost</option><option>lightning</option></select></label>}
          {eff.type === "bonus" && <>
            <label className="grid gap-1 text-sm">To<select className="input" value={eff.target ?? ""} onChange={(e) => set("target", e.target.value)}>
              <option value="">Choose…</option>{(kind === "food" ? ["a Resist", "move", "keeping a sustained spell", "HP when you spend a Recovery Die"] : ["Guard", "a Resist", "damage", "move"]).map((x) => <option key={x}>{x}</option>)}
            </select></label>
            <label className="grid gap-1 text-sm">Bonus<input className="input" type="number" min={1} max={3} value={eff.value} onChange={(e) => set("value", e.target.value)} /></label>
          </>}
          {eff.type === "maxhp" && <label className="grid gap-1 text-sm">Max HP<input className="input" type="number" min={1} max={4} value={eff.value} onChange={(e) => set("value", e.target.value)} /></label>}
          {eff.type === "edge" && <label className="grid gap-1 text-sm sm:col-span-2">Edge on<input className="input" value={eff.check ?? ""} onChange={(e) => set("check", e.target.value)} placeholder="e.g. Stealth in the dark" /></label>}
          {["end", "impose"].includes(eff.type) && <label className="grid gap-1 text-sm">Condition<select className="input" value={eff.condition ?? "Poisoned"} onChange={(e) => set("condition", e.target.value)}>{CONDITIONS.map((x) => <option key={x}>{x}</option>)}</select></label>}
          {eff.type === "impose" && <label className="grid gap-1 text-sm">Resist vs<input className="input" type="number" min={12} max={14} value={eff.dc} onChange={(e) => set("dc", e.target.value)} /></label>}
          {kind === "consumable" && ["bonus", "edge"].includes(eff.type) && <label className="grid gap-1 text-sm">Lasts<select className="input" value={eff.duration} onChange={(e) => set("duration", e.target.value)}><option value="fight">A fight</option><option value="scene">A scene</option></select></label>}
          {kind === "food" && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={eff.party === "on"} onChange={(e) => set("party", e.target.checked ? "on" : "")} /> Party meal</label>}
        </div>
      )}

      <div>
        <p className="mb-2 text-sm">Materials <span className="muted">({total} in all; {master ? "8–12, at least one Rare" : "5–8, at least one Uncommon, Rare at most"})</span></p>
        <div className="grid gap-2">
          {mats.map((m, i) => (
            <div key={i} className="flex gap-2">
              <select aria-label={`Material ${i + 1}`} className="input min-h-[36px] flex-1 py-1" value={m.item_id} onChange={(e) => setMats((x) => x.map((y, j) => (j === i ? { ...y, item_id: e.target.value } : y)))}>
                <option value="">—</option>{materials.map((it) => <option key={it.id} value={it.id}>{it.name} ({it.rarity})</option>)}
              </select>
              <input aria-label={`Quantity ${i + 1}`} type="number" min={1} max={12} className="input min-h-[36px] w-20 py-1" value={m.quantity} onChange={(e) => setMats((x) => x.map((y, j) => (j === i ? { ...y, quantity: Number(e.target.value) || 1 } : y)))} />
            </div>
          ))}
          {mats.length < 6 && <button type="button" className="btn-ghost btn-sm justify-self-start" onClick={() => setMats((x) => [...x, { item_id: "", quantity: 1 }])}>+ Material</button>}
        </div>
      </div>
      <label className="grid gap-1 text-sm">How your adventurer came up with it <span className="muted text-xs">(optional, up to 500 characters)</span>
        <textarea name="story" className="input min-h-[70px]" maxLength={500} />
      </label>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="special" className="mt-1" />
        <span>If it&apos;s outside the budget, ask a Senior GM for a special case (once per profession each season).</span></label>
      <p className="muted text-xs">The budget: gear is a plain base item with one built-in property; a consumable or meal has one effect no stronger than the strongest of its tier. Journeyman recipes heal about 2d6+2 at most, Master about 3d6+3; bombs 2d6 in one square or 3d6 in three. Your trial craft fails on 1–20 (materials lost); a success goes to a Senior GM for a name and wording check.</p>
      <SubmitButton className="btn-gold justify-self-start" pendingText="Checking the budget…">▸ Check and save</SubmitButton>
    </form>
  );
}
