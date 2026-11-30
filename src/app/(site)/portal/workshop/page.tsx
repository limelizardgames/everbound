"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { sb, must } from "@/lib/supabase";
import { useViewer } from "@/lib/viewer";
import { useData } from "@/lib/useData";
import { useAct } from "@/lib/toast";
import { cancelCraft, cancelJourney, chooseSpecialization, collectCraft, craftRecipe, finishJourney, pushTheForge, startJourney, swapSpecialization } from "@/lib/actions";
import { Empty, Meter, PageHeader, StatusPill, SystemWindow } from "@/components/ui";
import { SubmitButton } from "@/components/SubmitButton";
import { Loading, useTitle } from "@/components/Guard";
import { PROFESSION_COLOR, ProfessionIcon } from "@/components/ProfessionIcon";
import { InventionsPanel } from "@/components/InventionsPanel";

type ProfState = { key: string; name: string; description: string; ties: string[]; xp: number; level: number; skill: number; cap: number; specialized: boolean; banked: boolean; next_xp: number | null };
type GatherState = { key: string; name: string; description: string; check: string; ties: string[]; xp: number; level: number; next_xp: number | null; tier: string; tied: boolean };
type Mark = { master_id: string; master: string; profession: string; tier: string; via: string; earned_at: string; place: string | null; signature: { id: string; name: string; skill: number } | null };
type Journey = { id: string; master_id: string; master: string; started_at: string; ready_at: string };
type Job = { id: string; recipe: string; profession: string; item: string; status: string; started_at: string; ready_at: string; rarity: string | null; total: number | null; pushed: boolean; can_push: boolean };
type State = { specializations: number; professions: ProfState[]; gathering: GatherState[]; marks: Mark[]; journeys: Journey[]; jobs: Job[]; swap: { free_available: boolean; next_paid_at: string | null; fee_per_tier: number } };
type ItemRef = { id: string; name: string; rarity: string; description?: string | null; gear_slot?: string | null; built_in?: string | null };
type Recipe = { id: string; name: string; profession_key: string; required_level: number; output_quantity: number; prof_xp: number; gold_cost: number; kind: string; description: string | null; master_id: string | null; inventor_name: string | null; inventor_character_id: string | null;
  output: ItemRef; ingredients: { quantity: number; item: ItemRef }[]; outputs: { item: ItemRef }[] };
type Master = { id: string; slug: string; name: string; title: string; profession_key: string; tier: string; fee_gold: number; journey_hours: number; asks: string; location_slug: string | null;
  location: { name: string; is_discovered: boolean } | null; requirements: { quantity: number; item: ItemRef }[] };
type Held = { item_id: string; quantity: number; item: { name: string; catalyst_bonus: number; legendary_catalyst: boolean } };

const GEAR = ["weapon", "focus", "armor", "shield", "trinket"];
const TIERS = [["Novice", 1, 3], ["Journeyman", 4, 6], ["Master", 7, 10]] as const;
const isGear = (i?: ItemRef) => !!i?.gear_slot && GEAR.includes(i.gear_slot);
const timeFor = (r: Recipe) => (!isGear(r.output) ? "Instant" : r.required_level >= 7 ? "8 hours" : r.required_level >= 4 ? "2 hours" : "Instant");

export default function Page() {
  return <Suspense fallback={<Loading />}><Workshop /></Suspense>;
}

function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  return now;
}
function left(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m ${String(s % 60).padStart(2, "0")}s`;
}

function Workshop() {
  useTitle("Workshop");
  const params = useSearchParams();
  const tab = (["masters", "gathering", "inventions"] as const).find((t) => t === params.get("tab")) ?? "craft";
  const pick = params.get("p");
  const { viewer, refresh } = useViewer();
  const act = useAct();
  const now = useNow();
  const c = viewer?.character;
  const { data, reload } = useData(async () => {
    const [state, recipes, masters, inv] = await Promise.all([
      must(sb().rpc("crafting_state", { p_character: c!.id })),
      must(sb().from("recipes").select("id, name, profession_key, required_level, output_quantity, prof_xp, gold_cost, kind, description, master_id, inventor_name, inventor_character_id, output:items!recipes_output_item_id_fkey(id, name, rarity, description, gear_slot, built_in), ingredients:recipe_ingredients(quantity, item:items(id, name, rarity)), outputs:recipe_outputs(item:items(id, name, rarity, gear_slot, built_in))").eq("is_active", true).in("kind", ["guild", "signature", "invented"]).order("required_level").order("sort")),
      must(sb().from("masters").select("id, slug, name, title, profession_key, tier, fee_gold, journey_hours, asks, location_slug, location:locations(name, is_discovered), requirements:master_requirements(quantity, item:items(id, name, rarity))").eq("is_active", true).order("sort")),
      must(sb().from("inventory_balances").select("item_id, quantity, item:items(name, catalyst_bonus, legendary_catalyst)").eq("character_id", c!.id)),
    ]);
    return { state: state as unknown as State, recipes: recipes as unknown as Recipe[], masters: masters as unknown as Master[], held: inv as unknown as Held[] };
  }, [c?.id], !!c);
  if (!viewer) return null;
  if (!c) return <Empty title="Register an adventurer first" action={<Link className="btn-gold" href="/portal/character/new/">Create adventurer</Link>} />;
  if (!data) return <Loading />;
  const after = { after: async () => { await reload(); await refresh(); } };
  const s = data.state;
  const have = new Map(data.held.map((h) => [h.item_id, h.quantity]));
  const specs = s.professions.filter((p) => p.specialized);
  const active = s.professions.find((p) => p.key === pick) ?? specs[0] ?? s.professions[0];
  const marks = new Set(s.marks.map((m) => m.master_id));
  const jobs = s.jobs.filter((j) => j.status === "running" || j.can_push);
  const link = (q: Record<string, string>) => `/portal/workshop/?${new URLSearchParams({ tab, ...(active ? { p: active.key } : {}), ...q })}`;

  return (
    <div>
      <PageHeader eyebrow="Professions · crafting · masters" title="The Workshop" action={<Link href="/portal/errands/" className="btn-arcane btn-sm">Gather materials ▸</Link>}>
        Everyone can dabble in all seven crafts up to skill 3. Choose {s.specializations} to specialize in, then travel to the masters to go further. <Link className="link" href="/how-it-works/#crafting">How crafting works</Link>
      </PageHeader>

      <nav className="mb-6 flex flex-wrap gap-2" aria-label="Workshop sections">
        {[["craft", "Crafting"], ["masters", "Masters & specializations"], ["inventions", "Inventions"], ["gathering", "Gathering"]].map(([k, label]) => (
          <Link key={k} href={`/portal/workshop/?tab=${k}${active ? `&p=${active.key}` : ""}`} aria-current={tab === k ? "page" : undefined} className={`btn-sm ${tab === k ? "btn-gold" : "btn-ghost"}`}>{label}</Link>
        ))}
      </nav>

      {jobs.length > 0 && (
        <SystemWindow title="Your bench" className="mb-8" right={<span className="hud-num text-[13px] uppercase tracking-[0.2em] text-parchment/60">{jobs.filter((j) => j.status === "running").length} at work</span>}>
          <ul className="grid gap-3 sm:grid-cols-2">
            {jobs.map((j) => {
              const remain = new Date(j.ready_at).getTime() - now;
              const total = new Date(j.ready_at).getTime() - new Date(j.started_at).getTime();
              const pct = total > 0 ? Math.min(100, Math.max(0, ((total - remain) / total) * 100)) : 100;
              return (
                <li key={j.id} className="rounded-sm border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`font-display text-lg ${j.rarity ? `rarity-${j.rarity}` : "text-gold-light"}`}>{j.rarity ? `${j.rarity[0].toUpperCase()}${j.rarity.slice(1)} ` : ""}{j.item}</p>
                    {j.status === "running" ? (remain > 0 ? <span className="hud-num text-arcane-light">{left(remain)}</span> : <StatusPill status="confirmed" label="Ready" />) : <StatusPill status="draft" label={`Rolled ${j.total}`} />}
                  </div>
                  {j.status === "running" ? (
                    <>
                      <div className="mt-2 h-2.5 overflow-hidden rounded-sm border border-white/10 bg-midnight-950"><div className="bar-fill h-full" style={{ width: `${pct}%`, background: "linear-gradient(90deg,#b07cff,#f2a541)" }} /></div>
                      <div className="mt-3 flex gap-2">
                        {remain <= 0 && <form action={act(() => collectCraft(j.id), after)} className="flex-1"><SubmitButton className="btn-gold btn-sm w-full" pendingText="Rolling…">▸ Collect</SubmitButton></form>}
                        <form action={act(() => cancelCraft(j.id), after)}><SubmitButton className="btn-ghost btn-sm" confirm="Cancel this craft? Your materials and catalyst come back; the workshop fee does not.">Cancel</SubmitButton></form>
                      </div>
                    </>
                  ) : (
                    <div className="mt-3">
                      <p className="muted text-xs">Push the forge: reroll at +10 and keep the new result, even if it&apos;s worse. On a 1–15 the piece is ruined.</p>
                      <form action={act(() => pushTheForge(j.id), after)} className="mt-2"><SubmitButton className="btn-danger btn-sm" confirm={`Push the forge on your ${j.item}? It could improve, get worse, or be ruined (15%).`}>Push the forge</SubmitButton></form>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </SystemWindow>
      )}

      {tab !== "gathering" && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {s.professions.map((p) => {
            const color = PROFESSION_COLOR[p.key] ?? "#46BDD6";
            const on = active?.key === p.key;
            return (
              <Link key={p.key} href={`/portal/workshop/?tab=${tab}&p=${p.key}`} aria-current={on ? "true" : undefined}
                className={`panel flex flex-col items-center p-3 text-center transition hover:border-gold/40 ${on ? "border-gold/60 shadow-gold" : ""}`}>
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10" style={{ color, background: `radial-gradient(circle, ${color}26, transparent 70%)` }}><ProfessionIcon name={p.key} className="h-8 w-8" /></span>
                <span className="mt-2 font-display text-[15px] text-parchment">{p.name}</span>
                <span className="hud-num text-[13px]" style={{ color }}>Skill {p.skill} / {p.cap}</span>
                {p.specialized ? <span className="mt-1"><StatusPill status="confirmed" label="Specialist" /></span> : <span className="muted mt-1 text-[11px] uppercase tracking-wider">Dabbling</span>}
              </Link>
            );
          })}
        </div>
      )}

      {tab === "craft" && active && <CraftPanel {...{ p: active, s, recipes: data.recipes, have, held: data.held, marks, cid: c.id, gold: viewer.totals?.gold ?? 0, act, after, link }} />}
      {tab === "masters" && active && <MastersPanel {...{ p: active, s, masters: data.masters, recipes: data.recipes, have, marks, cid: c.id, now, act, after }} />}
      {tab === "gathering" && <GatheringPanel s={s} />}
      {tab === "inventions" && active && <InventionsPanel cid={c.id} prof={active} act={act} after={after} />}
    </div>
  );
}

type Act = ReturnType<typeof useAct>;
type After = { after: () => Promise<void> };

function CraftPanel({ p, s, recipes, have, held, marks, cid, gold, act, after }: { p: ProfState; s: State; recipes: Recipe[]; have: Map<string, number>; held: Held[]; marks: Set<string>; cid: string; gold: number; act: Act; after: After; link: (q: Record<string, string>) => string }) {
  const mine = recipes.filter((r) => r.profession_key === p.key && (r.kind === "guild" || r.kind === "invented" || (r.master_id && marks.has(r.master_id))));
  const catalysts = held.filter((h) => h.item.catalyst_bonus > 0);
  const canSpecialize = !p.specialized && s.professions.filter((x) => x.specialized).length < s.specializations;
  const capNote = !p.specialized
    ? `Dabblers stop at skill 3. ${canSpecialize ? "Specialize to go further." : `You already have ${s.specializations} specializations; swap one through a master to change.`}`
    : p.cap === 3 ? "Earn a Journeyman master's mark to pass skill 3." : p.cap === 6 ? "Earn a master's mark to pass skill 6." : "No cap: you can reach skill 10.";
  return (
    <SystemWindow title={`${p.name} · Recipes`} className="mt-8" right={<span className="hud-num text-[13px] uppercase tracking-[0.2em] text-parchment/60">Skill {p.skill} / {p.cap}</span>}>
      <div className="mb-6 grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <div className="max-w-md">
          <p className="muted mb-3 text-sm">{p.description}</p>
          {p.next_xp ? <Meter label={`${p.name} XP`} value={p.xp} max={p.next_xp} tone="gold" /> : <p className="text-sm text-gold-light">{p.banked ? "XP banked: it turns into skill as soon as the cap lifts." : p.skill >= 10 ? "Mastered." : ""}</p>}
          <p className="muted mt-2 text-xs">{capNote} Gathering tied to {p.name}: {p.ties.join(", ")}.</p>
        </div>
        {canSpecialize && <form action={act(() => chooseSpecialization(cid, p.key), after)}><SubmitButton className="btn-arcane btn-sm" confirm={`Specialize in ${p.name}? You can have ${s.specializations}; changing later goes through a master.`}>Specialize in {p.name}</SubmitButton></form>}
      </div>
      {TIERS.map(([tier, lo, hi]) => {
        const list = mine.filter((r) => r.required_level >= lo && r.required_level <= hi);
        if (!list.length) return null;
        return (
          <div key={tier} className="mb-8">
            <h3 className="heading mb-3 text-base">{tier} <span className="muted font-body text-sm normal-case">skill {lo}–{hi}{lo > 3 ? " · specialists only" : ""}</span></h3>
            <ul className="grid gap-3 lg:grid-cols-2">{list.map((r) => <RecipeCard key={r.id} {...{ r, p, have, catalysts, cid, gold, act, after }} />)}</ul>
          </div>
        );
      })}
    </SystemWindow>
  );
}

function RecipeCard({ r, p, have, catalysts, cid, gold, act, after }: { r: Recipe; p: ProfState; have: Map<string, number>; catalysts: Held[]; cid: string; gold: number; act: Act; after: After }) {
  const locked = r.required_level > p.skill;
  const grey = p.skill - r.required_level >= 3;
  const gear = isGear(r.output) || r.outputs.length > 0;
  const maxTimes = gear ? 1 : Math.min(20, ...r.ingredients.map((g) => Math.floor((have.get(g.item.id) ?? 0) / g.quantity)), r.gold_cost ? Math.floor(gold / r.gold_cost) : 20);
  const ready = r.ingredients.every((g) => (have.get(g.item.id) ?? 0) >= g.quantity) && gold >= r.gold_cost;
  return (
    <li className={`rounded-sm border bg-white/[0.03] p-4 ${r.kind !== "guild" ? "border-gold/40" : "border-white/10"} ${locked ? "opacity-55" : ""}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className={`font-display text-lg ${gear ? "text-parchment" : `rarity-${r.output.rarity}`}`}>{r.output_quantity > 1 ? `${r.output_quantity}× ` : ""}{r.name}</p>
          <p className="muted text-xs">{r.description ?? r.output.description}{r.output.built_in && !r.outputs.length ? ` Built in: ${r.output.built_in}.` : ""}</p>
          {r.kind === "signature" && <p className="mt-1 font-ui text-[11px] font-bold uppercase tracking-wider text-gold-light">Signature recipe</p>}
          {r.kind === "invented" && <p className="mt-1 font-ui text-[11px] font-bold uppercase tracking-wider text-gold-light">{r.inventor_character_id === cid ? "Your invention" : `Recipe by ${r.inventor_name}`}</p>}
        </div>
        {locked ? <StatusPill status="locked" label={`Skill ${r.required_level}`} /> : grey ? <StatusPill status="draft" label="Mastered" /> : <span className="hud-num shrink-0 text-[13px] text-gold-light">+{r.prof_xp} XP</span>}
      </div>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {r.ingredients.map((g) => {
          const n = have.get(g.item.id) ?? 0;
          return <li key={g.item.id} className={`rounded-sm border px-2 py-0.5 font-ui text-[12px] font-bold uppercase tracking-wider ${n >= g.quantity ? "border-rarity-uncommon/40 text-rarity-uncommon" : "border-ember/40 text-ember-light"}`}>{g.item.name} {n}/{g.quantity}</li>;
        })}
        {r.gold_cost > 0 && <li className="rounded-sm border border-gold/40 px-2 py-0.5 font-ui text-[12px] font-bold uppercase tracking-wider text-gold-light">{r.gold_cost} G fee</li>}
        <li className="rounded-sm border border-white/15 px-2 py-0.5 font-ui text-[12px] font-bold uppercase tracking-wider text-parchment/70">{timeFor(r)}</li>
      </ul>
      {!locked && (
        <form action={act((fd) => craftRecipe(cid, r.id, Number(fd.get("times") || 1), String(fd.get("output") || "") || null, String(fd.get("catalyst") || "") || null), after)} className="mt-3 grid gap-2">
          {r.outputs.length > 0 && (
            <label className="grid gap-1 text-xs"><span className="muted">Make</span>
              <select name="output" className="input min-h-[36px] py-1" required defaultValue="">
                <option value="" disabled>Choose…</option>
                {r.outputs.map((o) => <option key={o.item.id} value={o.item.id}>{o.item.name}{o.item.built_in ? ` (${o.item.built_in})` : ""}</option>)}
              </select>
            </label>
          )}
          {gear && catalysts.length > 0 && (
            <label className="grid gap-1 text-xs"><span className="muted">Essence or catalyst (optional)</span>
              <select name="catalyst" className="input min-h-[36px] py-1" defaultValue="">
                <option value="">None</option>
                {catalysts.map((h) => <option key={h.item_id} value={h.item_id}>{h.item.name} (+{h.item.catalyst_bonus}{h.item.legendary_catalyst ? ", 24 hours" : ""}) · {h.quantity} held</option>)}
              </select>
            </label>
          )}
          <div className="flex gap-2">
            {!gear && <><label className="sr-only" htmlFor={`t-${r.id}`}>How many</label>
              <input id={`t-${r.id}`} name="times" type="number" min={1} max={Math.max(1, maxTimes)} defaultValue={1} className="input min-h-[36px] w-20 py-1" disabled={maxTimes < 1} /></>}
            <SubmitButton className={`btn-sm flex-1 ${ready ? "btn-gold" : "btn-ghost"}`} pendingText="Crafting…">{!ready ? "Missing materials" : gear ? (timeFor(r) === "Instant" ? "▸ Forge (quality roll)" : `▸ Start (${timeFor(r)})`) : "▸ Craft"}</SubmitButton>
          </div>
        </form>
      )}
    </li>
  );
}

function MastersPanel({ p, s, masters, recipes, have, marks, cid, now, act, after }: { p: ProfState; s: State; masters: Master[]; recipes: Recipe[]; have: Map<string, number>; marks: Set<string>; cid: string; now: number; act: Act; after: After }) {
  const list = masters.filter((m) => m.profession_key === p.key);
  const travelling = new Map(s.journeys.map((j) => [j.master_id, j]));
  const specs = s.professions.filter((x) => x.specialized);
  const hasJ = s.marks.some((m) => m.profession === p.key && m.tier === "journeyman");
  const nextPaid = s.swap.next_paid_at && new Date(s.swap.next_paid_at).getTime() > now ? new Date(s.swap.next_paid_at) : null;
  return (
    <div className="mt-8 grid gap-8">
      <SystemWindow title={`${p.name} · Masters`} right={<span className="hud-num text-[13px] uppercase tracking-[0.2em] text-parchment/60">{s.marks.filter((m) => m.profession === p.key).length} marks</span>}>
        <p className="muted mb-5 max-w-3xl text-sm">Skill 4 needs a Journeyman master&apos;s mark and skill 7 a master of the craft. Earn a mark at the table when your party reaches the master&apos;s town, or send your adventurer on a journey here. Each master teaches a signature recipe nobody else has.</p>
        <ul className="grid gap-3 lg:grid-cols-2">
          {list.map((m) => {
            const held = marks.has(m.id);
            const j = travelling.get(m.id);
            const sig = recipes.find((r) => r.master_id === m.id && r.kind === "signature");
            const found = !m.location || m.location.is_discovered;
            const ready = m.requirements.every((q) => (have.get(q.item.id) ?? 0) >= q.quantity);
            const remain = j ? new Date(j.ready_at).getTime() - now : 0;
            return (
              <li key={m.id} className={`rounded-sm border bg-white/[0.03] p-4 ${held ? "border-gold/50" : "border-white/10"}`}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-lg text-parchment">{m.name}</p>
                    <p className="muted text-xs">{m.title} · {found ? m.location?.name ?? m.location_slug : "somewhere the Guild hasn't found yet"}</p>
                  </div>
                  <StatusPill status={held ? "confirmed" : m.tier === "master" ? "epic" : "rare"} label={held ? "Mark held" : m.tier === "master" ? "Master · skill 7" : "Journeyman · skill 4"} />
                </div>
                {sig && <p className="mt-2 text-sm"><span className="text-gold-light">Signature:</span> {sig.name} <span className="muted">(skill {sig.required_level}) · {sig.output.description}</span></p>}
                {!held && (
                  <>
                    <p className="muted mt-2 text-sm italic">“{m.asks}”</p>
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {m.requirements.map((q) => {
                        const n = have.get(q.item.id) ?? 0;
                        return <li key={q.item.id} className={`rounded-sm border px-2 py-0.5 font-ui text-[12px] font-bold uppercase tracking-wider ${n >= q.quantity ? "border-rarity-uncommon/40 text-rarity-uncommon" : "border-ember/40 text-ember-light"}`}>{q.item.name} {n}/{q.quantity}</li>;
                      })}
                      <li className="rounded-sm border border-gold/40 px-2 py-0.5 font-ui text-[12px] font-bold uppercase tracking-wider text-gold-light">{m.fee_gold} G fee</li>
                      <li className="rounded-sm border border-white/15 px-2 py-0.5 font-ui text-[12px] font-bold uppercase tracking-wider text-parchment/70">{m.journey_hours} hours</li>
                    </ul>
                    {j ? (
                      <div className="mt-3 flex gap-2">
                        {remain <= 0 ? <form action={act(() => finishJourney(j.id), after)} className="flex-1"><SubmitButton className="btn-gold btn-sm w-full">▸ Meet {m.name.split(" ").slice(-1)[0]}</SubmitButton></form>
                          : <span className="hud-num flex-1 self-center text-arcane-light">On the road · {left(remain)}</span>}
                        <form action={act(() => cancelJourney(j.id), after)}><SubmitButton className="btn-ghost btn-sm" confirm="Call off the journey? Materials come back; the fee does not.">Call off</SubmitButton></form>
                      </div>
                    ) : (
                      <form action={act(() => startJourney(cid, m.id), after)} className="mt-3">
                        <SubmitButton className={`btn-sm w-full ${found && ready ? "btn-arcane" : "btn-ghost"}`} confirm={`Journey to ${m.name}? It takes ${m.journey_hours} hours and costs ${m.fee_gold} gold plus the materials above.`}>
                          {!found ? "The way isn't known yet" : ready ? `▸ Journey (${m.journey_hours}h)` : "Gather what they ask first"}
                        </SubmitButton>
                      </form>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </SystemWindow>

      <SystemWindow title="Your specializations" right={<span className="hud-num text-[13px] uppercase tracking-[0.2em] text-parchment/60">{specs.length} / {s.specializations}</span>}>
        <p className="muted mb-4 max-w-3xl text-sm">
          To change a specialization, apprentice with a Journeyman master of the new craft (their mark), then swap. The old one sleeps at skill 3 and keeps its XP; swapping back wakes it.
          {" "}{s.swap.free_available ? "Your free swap this season is still available." : `Swaps cost ${s.swap.fee_per_tier} gold per tier of skill you bring back.`}
          {nextPaid && !s.swap.free_available ? ` Your next paid swap opens ${nextPaid.toLocaleDateString()}.` : ""}
        </p>
        {specs.length < s.specializations ? (
          <p className="text-sm">You have {s.specializations - specs.length} specialization{s.specializations - specs.length === 1 ? "" : "s"} to choose. Pick a craft above and choose <strong>Specialize</strong> on the Crafting tab.</p>
        ) : p.specialized ? (
          <p className="text-sm">You specialize in <strong>{p.name}</strong>. Pick another craft above to swap this one for it.</p>
        ) : !hasJ ? (
          <p className="text-sm">To take up <strong>{p.name}</strong>, first earn a Journeyman mark from one of its masters above.</p>
        ) : (
          <form action={act((fd) => swapSpecialization(cid, p.key, String(fd.get("old"))), after)} className="flex flex-wrap items-end gap-2">
            <label className="grid gap-1 text-xs"><span className="muted">Set aside</span>
              <select name="old" className="input min-h-[36px] py-1" required>{specs.map((x) => <option key={x.key} value={x.key}>{x.name} (skill {x.skill})</option>)}</select>
            </label>
            <SubmitButton className="btn-arcane btn-sm" confirm={`Swap to ${p.name}? ${s.swap.free_available ? "This uses your free swap this season." : "This costs gold and starts the 90-day wait."}`}>Specialize in {p.name}</SubmitButton>
          </form>
        )}
      </SystemWindow>
    </div>
  );
}

function GatheringPanel({ s }: { s: State }) {
  return (
    <SystemWindow title="Gathering skills" className="mt-2">
      <p className="muted mb-5 max-w-3xl text-sm">Everyone gathers. Your skill in a role rises with every haul and decides the best material you can take: skill 1–3 Common, 4–6 Uncommon, 7–10 Rare. A role tied to one of your specializations gives +2 on its checks at the table, +1 of every material and 1.5× XP. Epic and Legendary materials only drop from the hardest fights.</p>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {s.gathering.map((g) => (
          <li key={g.key} className="rounded-sm border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="font-display text-lg text-parchment">{g.name}</p>
              <StatusPill status={g.tier} label={`Skill ${g.level} · ${g.tier}`} />
            </div>
            <p className="muted mb-3 text-xs">{g.description} At the table: {g.check}.</p>
            {g.next_xp ? <Meter label="XP" value={g.xp} max={g.next_xp} tone="arcane" /> : <p className="text-sm text-gold-light">Mastered.</p>}
            <p className={`mt-2 text-xs ${g.tied ? "text-rarity-uncommon" : "muted"}`}>{g.tied ? "Tied to your specialization: bonus active." : `Ties to ${g.ties.map((t) => t[0].toUpperCase() + t.slice(1)).join(", ")}.`}</p>
          </li>
        ))}
      </ul>
      <p className="mt-6"><Link href="/portal/errands/" className="btn-arcane btn-sm">Go on an expedition ▸</Link></p>
    </SystemWindow>
  );
}
