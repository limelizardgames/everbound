"use client";
/** GM Table → Gather & craft: gathering spots, harvests after a fight, quick crafts at a Breather, masters' marks and wear. */
import { useState } from "react";
import { sb, must } from "@/lib/supabase";
import { useData } from "@/lib/useData";
import { gmGather, gmMark, gmQuickCraft, gmWearItem } from "@/lib/gmTable";
import { Loading } from "@/components/Guard";

type Seat = { id: string; character: { id: string; name: string } };
type Item = { id: string; name: string; rarity: string; gathered_by: string | null; slug: string };
type Master = { id: string; name: string; tier: string; profession_key: string };
type State = { professions: { key: string; specialized: boolean }[]; gathering: { key: string; name: string; level: number; tier: string; tied: boolean; check: string }[]; marks: { master_id: string }[] };
type Piece = { id: string; rarity: string; durability: number; max_durability: number; item: { name: string; repair_profession: string | null } };
type Run = <T>(fn: () => Promise<T>, ok?: string | ((r: T) => string | undefined)) => Promise<T | undefined>;

const RANK: Record<string, number> = { common: 1, uncommon: 2, rare: 3, epic: 4, legendary: 5 };
const DC: Record<string, number> = { common: 10, uncommon: 13, rare: 16 };
const QUICK = [
  ["camp_meal", "Camp meal", "Cooking · 1 Wild Game + 1 other food · vs 10 → a meal for up to 4"],
  ["field_draught", "Field draught", "Alchemy · 3 Moonpetal + 1 Marsh Water · vs 12 → Healing Draught (fail: lose 1 Moonpetal)"],
  ["field_remedy", "Field remedy", "Alchemy · 2 of any herb · vs 12 → Antidote"],
  ["field_repair", "Field repair", "Matching craft · 1 Iron Ingot, Cured Leather, Linen or Glimmer Dust · vs 12 → +1 durability (+2 on 17+); once per piece per session"],
  ["quick_snare", "Quick snare", "Leatherworking · 1 Cured Leather · vs 10 → Snare Kit"],
  ["hone_edge", "Hone the edge", "Blacksmithing · 1 Coal · vs 10 → one ally weapon +1 damage next fight"],
  ["tune_focus", "Tune a focus", "Artificing · 1 Glimmer Dust · vs 12 → one ally Edge on first spell attack next fight"],
] as const;
const QUICK_PROF: Record<string, string> = { camp_meal: "cooking", field_draught: "alchemy", field_remedy: "alchemy", quick_snare: "leatherworking", hone_edge: "blacksmithing", tune_focus: "artificing" };
const FOODS = ["emberfall-grain", "fresh-fish", "river-eel", "honeycomb", "blind-cavefish", "ice-fish", "kelp", "glowcap", "wild-game"];

export function GatherCraftTab({ party, canRun, run }: { party: Seat[]; canRun: boolean; run: Run }) {
  const [seatId, setSeatId] = useState(party[0]?.id ?? "");
  const seat = party.find((p) => p.id === seatId);
  const { data: base } = useData(async () => {
    const [items, masters] = await Promise.all([
      must(sb().from("items").select("id, name, rarity, gathered_by, slug").eq("item_type", "material").order("name")),
      must(sb().from("masters").select("id, name, tier, profession_key").order("sort")),
    ]);
    return { items: items as Item[], masters: masters as Master[] };
  }, []);
  const { data: who, reload } = useData(async () => {
    const [state, pieces, bal] = await Promise.all([
      must(sb().rpc("crafting_state", { p_character: seat!.character.id })),
      must(sb().from("item_instances").select("id, rarity, durability, max_durability, item:items(name, repair_profession)").eq("character_id", seat!.character.id).eq("status", "held")),
      must(sb().from("inventory_balances").select("item_id, quantity").eq("character_id", seat!.character.id)),
    ]);
    return { state: state as unknown as State, pieces: pieces as unknown as Piece[], have: new Map((bal as { item_id: string; quantity: number }[]).map((b) => [b.item_id, b.quantity])) };
  }, [seat?.character.id], !!seat);

  const [mode, setMode] = useState<"spot" | "harvest">("spot");
  const [role, setRole] = useState("herbalism");
  const [item, setItem] = useState("");
  const [spot, setSpot] = useState("");
  const [total, setTotal] = useState("");
  const [nat1, setNat1] = useState(false);
  const [quick, setQuick] = useState<string>("field_draught");
  const [qTotal, setQTotal] = useState("");
  const [qTarget, setQTarget] = useState("");
  const [master, setMaster] = useState("");
  const [log, setLog] = useState<string[]>([]);
  const note = (s: string) => setLog((l) => [s, ...l].slice(0, 12));

  if (!party.length) return <p className="panel muted text-sm">Check the party in first (Party tab).</p>;
  if (!base) return <Loading />;
  const g = who?.state.gathering.find((x) => x.key === role);
  const choices = base.items.filter((i) => RANK[i.rarity] <= 3 && (mode === "harvest" || i.gathered_by === role));
  const it = base.items.find((i) => i.id === item);
  const reach = it && g ? RANK[it.rarity] <= RANK[g.tier] : true;
  const bonus = g ? (g.level >= 7 ? 3 : g.level >= 4 ? 2 : 1) + (g.tied ? 2 : 0) : 0;
  const spec = (k: string) => !!who?.state.professions.find((p) => p.key === k)?.specialized;
  const qProf = quick === "field_repair" ? (who?.pieces.find((p) => p.id === qTarget)?.item.repair_profession ?? "") : QUICK_PROF[quick];
  const marks = new Set(who?.state.marks.map((m) => m.master_id));

  return (
    <div className="grid min-w-0 gap-6">
      <section className="panel flex flex-wrap items-end gap-3">
        <label className="grid gap-1 text-sm">Adventurer
          <select className="input" value={seatId} onChange={(e) => setSeatId(e.target.value)}>{party.map((p) => <option key={p.id} value={p.id}>{p.character.name}</option>)}</select>
        </label>
        {who && <p className="muted text-sm">Gathering: {who.state.gathering.map((x) => `${x.name} ${x.level}${x.tied ? "★" : ""}`).join(" · ")} <span className="text-xs">(★ tied: +2 on checks, +1 each haul)</span></p>}
      </section>

      <div className="grid min-w-0 gap-6 xl:grid-cols-2">
        <section className="panel grid min-w-0 content-start gap-3">
          <h2 className="heading text-xl">Gathering</h2>
          <div className="flex gap-2">
            <button type="button" className={`btn-sm ${mode === "spot" ? "btn-gold" : "btn-ghost"}`} onClick={() => setMode("spot")}>Gathering spot</button>
            <button type="button" className={`btn-sm ${mode === "harvest" ? "btn-gold" : "btn-ghost"}`} onClick={() => setMode("harvest")}>Harvest after a fight</button>
          </div>
          <p className="muted text-xs">{mode === "spot"
            ? "Anyone can try. One haul per adventurer per spot; a spot runs dry after three. Success: 1d3, +1 per 5 over the DC. Failure still gives 1. A natural 1 makes noise: roll the region's encounter table."
            : "At wrap-up, each adventurer harvests one creature from the fight, and each creature once: one material from its loot list, within their skill."}</p>
          <div className="grid grid-cols-2 gap-2">
            <label className="grid gap-1 text-sm">Skill
              <select className="input" value={role} onChange={(e) => { setRole(e.target.value); setItem(""); }}>
                {(who?.state.gathering ?? []).map((x) => <option key={x.key} value={x.key}>{x.name} ({x.check})</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm">{mode === "spot" ? "Spot" : "Creature"}
              <input className="input" value={spot} onChange={(e) => setSpot(e.target.value)} placeholder={mode === "spot" ? "e.g. Herb patch by the mill" : "e.g. Wolf 2"} />
            </label>
            <label className="col-span-2 grid gap-1 text-sm">Material
              <select className="input" value={item} onChange={(e) => setItem(e.target.value)}>
                <option value="">Choose…</option>{choices.map((i) => <option key={i.id} value={i.id}>{i.name} ({i.rarity}{mode === "spot" ? `, DC ${DC[i.rarity]}` : ""})</option>)}
              </select>
            </label>
            {mode === "spot" && <>
              <label className="grid gap-1 text-sm">Their check (d20 + skill)<input className="input" type="number" value={total} onChange={(e) => setTotal(e.target.value)} /></label>
              <label className="flex items-end gap-2 pb-2 text-sm"><input type="checkbox" checked={nat1} onChange={(e) => setNat1(e.target.checked)} /> Natural 1</label>
            </>}
          </div>
          {it && <p className={`text-sm ${reach ? "" : "text-ember-light"}`}>{reach ? (mode === "spot" ? `DC ${DC[it.rarity]}. The site adds +${bonus} (gathering${g?.tied ? " and tie" : ""}).` : "One piece.") : `${seat?.character.name} needs ${g?.name} ${RANK[it.rarity] >= 3 ? 7 : 4} to take ${it.name}.`}</p>}
          <button type="button" className="btn-gold" disabled={!canRun || !item || !spot || (mode === "spot" && total === "") || !reach} onClick={async () => {
            const r = await run(() => gmGather(seatId, role, item, mode, spot, mode === "spot" ? Number(total) : null, nat1),
              (x) => `${x.adventurer}: ${x.quantity}× ${x.item}${x.dc ? ` (${x.total} vs ${x.dc}${x.success ? "" : ", failed"})` : ""}${x.noise ? ". Noise! Roll an encounter." : ""}`);
            if (r) { note(`${r.adventurer}: ${r.quantity}× ${r.item}, +${r.xp} ${g?.name} XP${r.noise ? " · noise!" : ""}`); setTotal(""); setNat1(false); await reload(); }
          }}>{mode === "spot" ? "Gather" : "Harvest"}</button>
        </section>

        <section className="panel grid min-w-0 content-start gap-3">
          <h2 className="heading text-xl">Quick craft <span className="muted font-body text-sm normal-case">one per adventurer per Breather</span></h2>
          <label className="grid gap-1 text-sm">Craft
            <select className="input" value={quick} onChange={(e) => { setQuick(e.target.value); setQTarget(""); }}>{QUICK.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
          </label>
          <p className="muted text-xs">{QUICK.find((q) => q[0] === quick)?.[2]}. Always Common, no profession XP, never gear.</p>
          {quick === "camp_meal" && <label className="grid gap-1 text-sm">Other food
            <select className="input" value={qTarget} onChange={(e) => setQTarget(e.target.value)}><option value="">Choose…</option>
              {base.items.filter((i) => FOODS.includes(i.slug)).map((i) => <option key={i.id} value={i.id}>{i.name} · has {who?.have.get(i.id) ?? 0}</option>)}</select></label>}
          {quick === "field_remedy" && <label className="grid gap-1 text-sm">Herb (2)
            <select className="input" value={qTarget} onChange={(e) => setQTarget(e.target.value)}><option value="">Choose…</option>
              {base.items.filter((i) => i.gathered_by === "herbalism" && (who?.have.get(i.id) ?? 0) >= 2).map((i) => <option key={i.id} value={i.id}>{i.name} · has {who?.have.get(i.id)}</option>)}</select></label>}
          {quick === "field_repair" && <label className="grid gap-1 text-sm">Piece of gear
            <select className="input" value={qTarget} onChange={(e) => setQTarget(e.target.value)}><option value="">Choose…</option>
              {(who?.pieces ?? []).filter((p) => p.durability < p.max_durability).map((p) => <option key={p.id} value={p.id}>{p.item.name} ({p.rarity}, {p.durability}/{p.max_durability})</option>)}</select></label>}
          <label className="grid gap-1 text-sm">Their Craft check (d20 + Craft){qProf && spec(qProf) ? " · specialist: the site adds +2" : ""}
            <input className="input" type="number" value={qTotal} onChange={(e) => setQTotal(e.target.value)} />
          </label>
          <button type="button" className="btn-gold" disabled={!canRun || qTotal === "" || (["camp_meal", "field_remedy", "field_repair"].includes(quick) && !qTarget)} onClick={async () => {
            const r = await run(() => gmQuickCraft(seatId, quick, Number(qTotal), qTarget || null), (x) => `${x.adventurer}: ${x.result} (${x.total} vs ${x.dc}).`);
            if (r) { note(`${r.adventurer}: ${r.result}`); setQTotal(""); await reload(); }
          }}>Make it</button>
        </section>

        <section className="panel grid min-w-0 content-start gap-3">
          <h2 className="heading text-xl">Masters&apos; marks</h2>
          <p className="muted text-xs">When the party reaches a master&apos;s town and the consultation scene is played (a delivery, a test piece or one of the town&apos;s small troubles), record the mark. Master marks need the adventurer to be a specialist at skill 6.</p>
          <select className="input" value={master} onChange={(e) => setMaster(e.target.value)} aria-label="Master">
            <option value="">Choose a master…</option>
            {base.masters.map((m) => <option key={m.id} value={m.id} disabled={marks.has(m.id)}>{m.name} · {m.profession_key} {m.tier === "master" ? "(Master)" : "(Journeyman)"}{marks.has(m.id) ? " · held" : ""}</option>)}
          </select>
          <button type="button" className="btn-arcane" disabled={!master || !seat} onClick={async () => {
            const m = base.masters.find((x) => x.id === master);
            const r = await run(async () => { await gmMark(seat!.character.id, master); return true; }, `${seat?.character.name} earned ${m?.name}'s mark.`);
            if (r) { note(`${seat?.character.name}: ${m?.name}'s mark`); setMaster(""); await reload(); }
          }}>Record mark</button>
        </section>

        <section className="panel grid min-w-0 content-start gap-3">
          <h2 className="heading text-xl">Wear</h2>
          <p className="muted text-xs">One point: a weapon or focus on a natural 1; armor and shield (each) when Downed or critically hit. At 0 the piece is Broken until repaired; Legendary stops at 1.</p>
          <ul className="grid gap-2">
            {(who?.pieces ?? []).map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-2 text-sm">
                <span><span className={`rarity-${p.rarity}`}>{p.item.name}</span> <span className="hud-num text-parchment/70">{"■".repeat(p.durability)}{"□".repeat(p.max_durability - p.durability)}</span>{p.durability === 0 && <span className="ml-2 text-ember-light">Broken</span>}</span>
                <button type="button" className="btn-ghost btn-sm" disabled={!canRun || p.durability === 0} onClick={async () => {
                  const r = await run(() => gmWearItem(p.id), (n) => `${p.item.name}: ${n}/${p.max_durability}${n === 0 ? ". Broken!" : ""}`);
                  if (r !== undefined) await reload();
                }}>−1</button>
              </li>
            ))}
            {who && who.pieces.length === 0 && <li className="muted text-sm">No gear pieces on the site for this adventurer.</li>}
          </ul>
        </section>
      </div>
      {log.length > 0 && <section className="panel"><p className="eyebrow">Tonight</p><ul className="muted mt-2 grid gap-1 text-sm">{log.map((l, i) => <li key={i}>◆ {l}</li>)}</ul></section>}
    </div>
  );
}
