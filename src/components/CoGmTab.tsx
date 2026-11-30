"use client";
/**
 * GM Table → Co-GM: quick rules calls and story help when the party leaves the script, plus the NPC memory book.
 * Everyday questions go to the cheap model; "Think harder" sends one question to the stronger model (limited per session).
 * The Co-GM only suggests NPC memories; the GM saves them.
 */
import { useEffect, useState } from "react";
import { useData } from "@/lib/useData";
import { mdToHtml, type RefEntry, type Reference } from "@/lib/gmReference";
import { askCoGm, coGmUsage, memoriesFor, retireMemory, saveMemory, type Attitude, type CoGmReply, type MemorySuggestion, type NpcMemory } from "@/lib/cogm";
import { Loading } from "@/components/Guard";

type Seat = { id: string; character: { id: string; name: string } };
type Run = <T>(fn: () => Promise<T>, ok?: string | ((r: T) => string | undefined)) => Promise<T | undefined>;
type Turn = { q: string; mode: "ask" | "deep" | "wrapup"; reply: CoGmReply };

const ATT: Attitude[] = ["friendly", "warmer", "neutral", "cooler", "hostile"];
const ATT_TONE: Record<string, string> = { friendly: "text-rarity-uncommon", warmer: "text-rarity-uncommon", neutral: "text-parchment/70", cooler: "text-gold-light", hostile: "text-ember-light" };
const STARTERS = [
  ["Rules call", "Quick ruling: "],
  ["Off the script", "The party has left the script: they want to "],
  ["NPC reaction", "How does this NPC react? "],
  ["Fill the scene", "Describe this place in three sentences and give me one thing to find here: "],
  ["Quick fight", "Build a quick fight for tonight's party at "],
] as const;

export function CoGmTab({ sessionId, party, ref_, openEntry, run }: { sessionId: string; party: Seat[]; ref_: Reference | null; openEntry: (e: RefEntry) => void; run: Run }) {
  const store = `eb-cogm-${sessionId}`;
  const [turns, setTurns] = useState<Turn[]>(() => { try { return JSON.parse(sessionStorage.getItem(store) ?? "[]") as Turn[]; } catch { return []; } });
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState<"" | "ask" | "deep" | "wrapup">("");
  const usage = useData(() => coGmUsage(sessionId), [sessionId]);
  const mem = useData(() => memoriesFor(sessionId), [sessionId]);
  useEffect(() => { try { sessionStorage.setItem(store, JSON.stringify(turns.slice(-30))); } catch { /* full */ } }, [store, turns]);

  const ask = async (mode: "ask" | "deep" | "wrapup") => {
    const question = mode === "wrapup" ? q.trim() : q.trim();
    if (mode !== "wrapup" && question.length < 3) return;
    setBusy(mode);
    const recent = turns.filter((t) => t.mode !== "wrapup").slice(-3).map((t) => ({ q: t.q, a: t.reply.answer }));
    const reply = await run(() => askCoGm(sessionId, mode, question, recent), (r) => (r.warn ? `Heads up: $${r.month_usd.toFixed(2)} of this month's $${r.cap_usd} Co-GM budget is used.` : undefined));
    setBusy("");
    if (reply) { setTurns((t) => [...t, { q: mode === "wrapup" ? "Find tonight's NPC memories" : question, mode, reply }]); if (mode !== "wrapup") setQ(""); await usage.reload(); }
  };

  const u = usage.data;
  const deepLeft = u ? Math.max(0, u.deep_per_session - u.session_deep) : 0;
  const byNpc = new Map<string, NpcMemory[]>();
  for (const m of mem.data ?? []) byNpc.set(m.npc_name, [...(byNpc.get(m.npc_name) ?? []), m]);

  return (
    <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.5fr),minmax(0,1fr)]">
      <section className="panel grid min-w-0 content-start gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="heading text-xl">Co-GM</h2>
          {u && <span className="hud-num text-[12px] uppercase tracking-[0.15em] text-parchment/60">${Number(u.month_usd).toFixed(2)} of ${u.cap_usd} this month · {u.session_calls} asked tonight</span>}
        </div>
        <p className="muted text-sm">Ask for a rules call, an NPC&apos;s reaction, or help when the party wanders off the script. It knows the core rules, tonight&apos;s quest and script, the party and what NPCs remember about them, and looks up anything else in the GM reference. It suggests; you decide.</p>
        {u && !u.enabled && <p className="text-sm text-ember-light">The Co-GM is switched off in Settings.</p>}
        <div className="flex flex-wrap gap-1.5">
          {STARTERS.map(([label, text]) => <button key={label} type="button" className="btn-ghost btn-sm" onClick={() => setQ(text)}>{label}</button>)}
        </div>
        <label className="sr-only" htmlFor="cogm-q">Ask the Co-GM</label>
        <textarea id="cogm-q" className="input min-h-[90px]" value={q} onChange={(e) => setQ(e.target.value)} maxLength={2000}
          placeholder="e.g. Brin wants to pickpocket Hetta at the Cracked Bell while the others ask about the caravan. What's the check, and how does Hetta react if she notices?"
          onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) ask("ask"); }} />
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-gold" disabled={!!busy || q.trim().length < 3} onClick={() => ask("ask")}>{busy === "ask" ? "Thinking…" : "Ask"}</button>
          <button type="button" className="btn-arcane" disabled={!!busy || q.trim().length < 3 || deepLeft === 0} onClick={() => ask("deep")}
            title="Sends this one question to the stronger model. Slower and about 20 times the cost.">{busy === "deep" ? "Thinking harder…" : `Think harder (${deepLeft} left tonight)`}</button>
        </div>

        <ol className="mt-2 grid gap-4">
          {[...turns].reverse().map((t, i) => (
            <li key={turns.length - i} className="rounded-sm border border-white/10 bg-white/[0.03] p-4">
              <p className="text-sm text-parchment/70"><span className="font-ui text-[11px] font-bold uppercase tracking-wider text-arcane-light">{t.mode === "deep" ? "Think harder" : t.mode === "wrapup" ? "Wrap-up" : "You"}</span> {t.q}</p>
              <div className="md mt-2 text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: mdToHtml(t.reply.answer) }} />
              {(t.reply.sources.length > 0 || t.reply.rules.length > 0) && (
                <p className="mt-2 flex flex-wrap gap-1.5 text-xs">
                  {t.reply.sources.map((s) => {
                    const e = ref_?.entries.find((x) => x.id === s.id);
                    return <button key={s.id} type="button" className="rounded-sm border border-white/15 px-1.5 py-0.5 text-parchment/70 hover:text-gold-light" disabled={!e} onClick={() => e && openEntry(e)}>{s.title}</button>;
                  })}
                </p>
              )}
              {t.reply.memories.length > 0 && (
                <div className="mt-3 grid gap-2">
                  <p className="font-ui text-[11px] font-bold uppercase tracking-wider text-gold-light">NPC memories to save?</p>
                  {t.reply.memories.map((m, j) => <SuggestedMemory key={j} m={m} sessionId={sessionId} party={party} ref_={ref_} run={run} onSaved={mem.reload} />)}
                </div>
              )}
              <p className="muted mt-2 text-[11px]">${t.reply.cost_usd.toFixed(4)}</p>
            </li>
          ))}
        </ol>
        {turns.length > 0 && <button type="button" className="btn-ghost btn-sm justify-self-start" onClick={() => setTurns([])}>Clear tonight&apos;s conversation on this screen</button>}
      </section>

      <aside className="grid min-w-0 content-start gap-6">
        <section className="panel grid min-w-0 content-start gap-3">
          <h2 className="heading text-xl">What NPCs remember</h2>
          <p className="muted text-xs">About tonight&apos;s party, from earlier sessions. The Co-GM sees these too.</p>
          {!mem.data ? <Loading /> : byNpc.size === 0 ? <p className="muted text-sm">Nothing yet. Memories you save appear here the next time these adventurers sit down.</p> : (
            <ul className="grid gap-3">
              {[...byNpc].map(([npc, list]) => (
                <li key={npc}>
                  <p className="font-display text-gold-light">{npc}</p>
                  <ul className="mt-1 grid gap-1">
                    {list.map((m) => (
                      <li key={m.id} className="flex items-start justify-between gap-2 text-sm">
                        <span><span className={ATT_TONE[m.attitude]}>{m.attitude}</span> · {m.character_name ?? "the party"}: {m.summary}{m.importance === 3 ? " ★" : ""}</span>
                        <button type="button" className="text-xs text-parchment/50 hover:text-ember-light" onClick={async () => { const r = await run(async () => { await retireMemory(m.id); return true; }, "Forgotten."); if (r) await mem.reload(); }}>Forget</button>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel grid min-w-0 content-start gap-3">
          <h2 className="heading text-xl">Wrap-up</h2>
          <p className="muted text-xs">After the session, the Co-GM reads your Session notes and tonight&apos;s questions and lists the NPC interactions worth remembering. Add anything else that happened in the box on the left first, if you like. Nothing is saved until you tap Save.</p>
          <button type="button" className="btn-arcane" disabled={!!busy} onClick={() => ask("wrapup")}>{busy === "wrapup" ? "Reading tonight's notes…" : "Find tonight's NPC memories"}</button>
        </section>

        <section className="panel grid min-w-0 content-start gap-3">
          <h2 className="heading text-xl">Add a memory by hand</h2>
          <SuggestedMemory m={{ npc: "", who: "party", summary: "", attitude: "neutral", importance: 2 }} sessionId={sessionId} party={party} ref_={ref_} run={run} onSaved={mem.reload} manual />
        </section>
      </aside>
    </div>
  );
}

function SuggestedMemory({ m, sessionId, party, ref_, run, onSaved, manual = false }: {
  m: MemorySuggestion; sessionId: string; party: Seat[]; ref_: Reference | null; run: Run; onSaved: () => Promise<void>; manual?: boolean;
}) {
  const match = party.find((p) => p.character.name.toLowerCase() === m.who.toLowerCase() || p.character.name.toLowerCase().startsWith(m.who.toLowerCase().split(" ")[0] + " "));
  const [npc, setNpc] = useState(m.npc);
  const [who, setWho] = useState(match?.character.id ?? "");
  const [summary, setSummary] = useState(m.summary);
  const [attitude, setAttitude] = useState<Attitude>(m.attitude);
  const [importance, setImportance] = useState<number>(m.importance);
  const [saved, setSaved] = useState(false);
  if (saved) return <p className="text-xs text-rarity-uncommon">Saved: {npc} remembers.</p>;
  const npcs = (ref_?.entries ?? []).filter((e) => e.kind === "npc" || e.id.startsWith("person:"));
  const ref = npcs.find((e) => e.title.toLowerCase() === npc.trim().toLowerCase()) ?? npcs.find((e) => npc.trim().length > 3 && e.title.toLowerCase().includes(npc.trim().toLowerCase()));
  return (
    <form className={`grid gap-2 ${manual ? "" : "rounded-sm border border-gold/25 p-2"}`} onSubmit={async (e) => {
      e.preventDefault();
      const r = await run(() => saveMemory(sessionId, { npcRef: ref?.id ?? null, npcName: ref?.title ?? npc.trim(), characterId: who || null, summary: summary.trim(), attitude, importance }), "Memory saved.");
      if (r) { setSaved(true); await onSaved(); }
    }}>
      <div className="grid grid-cols-2 gap-2">
        <label className="grid gap-1 text-xs">NPC<input className="input min-h-[34px] py-1" list="cogm-npcs" value={npc} onChange={(e) => setNpc(e.target.value)} required minLength={2} maxLength={80} /></label>
        <label className="grid gap-1 text-xs">About
          <select className="input min-h-[34px] py-1" value={who} onChange={(e) => setWho(e.target.value)}>
            <option value="">The whole party</option>{party.map((p) => <option key={p.character.id} value={p.character.id}>{p.character.name}</option>)}
          </select>
        </label>
      </div>
      <textarea className="input min-h-[50px] text-sm" value={summary} onChange={(e) => setSummary(e.target.value)} required minLength={3} maxLength={400} placeholder="What the NPC remembers" aria-label="What the NPC remembers" />
      <div className="flex flex-wrap items-center gap-2">
        <select className="input min-h-[34px] py-1 text-sm" value={attitude} onChange={(e) => setAttitude(e.target.value as Attitude)} aria-label="Attitude">{ATT.map((a) => <option key={a}>{a}</option>)}</select>
        <select className="input min-h-[34px] py-1 text-sm" value={importance} onChange={(e) => setImportance(Number(e.target.value))} aria-label="Importance">
          <option value={1}>Minor</option><option value={2}>Notable</option><option value={3}>Never forgets</option>
        </select>
        <button type="submit" className="btn-gold btn-sm">Save</button>
        {ref && <span className="muted text-[11px]">Linked to {ref.title}</span>}
      </div>
      {manual && <datalist id="cogm-npcs">{npcs.map((e) => <option key={e.id} value={e.title} />)}</datalist>}
    </form>
  );
}
