"use client";
/**
 * GM Table: the screen a GM runs a live session from. Check the party in (bookings and walk-ins),
 * see every adventurer's numbers, follow the quest script scene by scene, run foes and initiative,
 * and search every rule, creature, NPC, item and ability in one box.
 */
import Link from "next/link";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { sb, must } from "@/lib/supabase";
import { BASE_PATH } from "@/lib/env";
import { useViewer } from "@/lib/viewer";
import { useData } from "@/lib/useData";
import { useToast } from "@/lib/toast";
import { roleAtLeast } from "@/lib/types";
import { dateTime } from "@/lib/format";
import { ATTRS, FIGHT_CONDITIONS, type Sheet } from "@/lib/characterTypes";
import { Empty, PageHeader, SessionPill, StatusPill } from "@/components/ui";
import { Loading, useTitle } from "@/components/Guard";
import { LiveCharacterPanel } from "@/components/LiveCharacterPanel";
import { SessionLedgerTab } from "@/components/SessionLedgerTab";
import { GatherCraftTab } from "@/components/GatherCraftTab";
import { CoGmTab } from "@/components/CoGmTab";
import {
  KIND_LABEL, creature, loadReference, mdToHtml, searchReference, statNum, type QuestScript, type RefEntry, type RefKind, type Reference,
} from "@/lib/gmReference";
import { drawContract, parseCode, rollEncounter, scaleFor, type Contract, type Difficulty, type Encounter } from "@/lib/contracts";
import {
  addFoe, checkIn, clearFoes, d20, findAdventurers, liveFoes, markFoe, removeFoe, setCheckIn, setScript, toggleScene,
  type FoundAdventurer, type LiveFoe,
} from "@/lib/gmTable";

type Seat = {
  id: string; status: string; payment_status: string; checked_in_at: string | null; profile_id: string;
  character: { id: string; name: string; lineage: string | null; species: string | null; class: string | null; level: number | null; sheet?: Sheet | null; portrait_url: string | null };
  profile: { display_name: string } | null;
};
type Session = {
  id: string; status: string; starts_at: string; venue: string | null; table_label: string | null; capacity: number; gm_id: string | null;
  live_started_at: string | null; live_ended_at: string | null; players_can_mark: boolean; fight_no: number;
  script_slug: string | null; scene_progress: Record<string, string> | null;
  template: { id: string; title: string; slug: string; summary: string | null };
};
type Secrets = { gm_notes: string | null; npcs: string | null; encounter_notes: string | null; consequence_hooks: string | null } | null;

const SEATED = ["confirmed", "pending_payment", "attended", "waitlisted", "no_show"];
/** Tonight's party: the checked-in adventurers, or everyone confirmed before anyone is checked in. */
function partyFor(roster: Seat[]) {
  const anyIn = roster.some((r) => r.checked_in_at && r.status !== "canceled");
  return roster.filter((r) => SEATED.includes(r.status) && (anyIn ? r.checked_in_at : ["confirmed", "attended"].includes(r.status)));
}
const TABS = [["party", "Party"], ["story", "Story"], ["foes", "Foes"], ["board", "Contracts"], ["loot", "Loot & notes"], ["craft", "Gather & craft"], ["cogm", "Co-GM"], ["search", "Search"]] as const;
type Tab = (typeof TABS)[number][0];

export default function Page() {
  return <Suspense fallback={<Loading />}><TableRoute /></Suspense>;
}

function TableRoute() {
  const id = useSearchParams().get("id") ?? "";
  return id ? <TableContent key={id} id={id} /> : <PickSession />;
}

// ------------------------------------------------------------------ No session chosen: pick one
function PickSession() {
  useTitle("GM Table");
  const { data, loading } = useData(async () => {
    const since = new Date(Date.now() - 18 * 3600 * 1000).toISOString();
    return (await must(sb().from("quest_sessions").select("id, starts_at, venue, table_label, status, live_ended_at, template:quest_templates(title)")
      .gte("starts_at", since).not("status", "in", "(canceled,archived)").order("starts_at").limit(20))) as unknown as
      { id: string; starts_at: string; venue: string | null; table_label: string | null; status: string; live_ended_at: string | null; template: { title: string } }[];
  }, []);
  if (loading) return <Loading />;
  return (
    <div>
      <PageHeader eyebrow="Run the table" title="GM Table">Pick the session you&apos;re running. Everything for the night (party, script, foes and the rulebook) is on one screen.</PageHeader>
      {!data?.length ? <Empty title="No sessions today or coming up" action={<Link className="btn-ghost" href="/gm/sessions/">Session Manager</Link>} /> : (
        <ul className="grid gap-3 md:grid-cols-2">
          {data.map((s) => (
            <li key={s.id}>
              <Link href={`/gm/table/?id=${s.id}`} className="panel flex items-center justify-between gap-3 hover:border-gold/60">
                <span><span className="heading block text-lg">{s.template.title}</span><span className="muted text-sm">{dateTime(s.starts_at)}{s.venue ? ` · ${s.venue}` : ""}{s.table_label ? ` · ${s.table_label}` : ""}</span></span>
                <SessionPill status={s.status} endedAt={s.live_ended_at} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ The table
async function loadTable(id: string) {
  const c = sb();
  const session = (await must(c.from("quest_sessions")
    .select("id, status, starts_at, venue, table_label, capacity, gm_id, live_started_at, live_ended_at, players_can_mark, fight_no, script_slug, scene_progress, template:quest_templates(id, title, slug, summary)")
    .eq("id", id).maybeSingle())) as unknown as Session | null;
  if (!session) return null;
  const [roster, secrets, results] = await Promise.all([
    must(c.from("reservations").select("id, status, payment_status, checked_in_at, profile_id, created_at, character:characters(id, name, lineage, species, class, level, sheet, portrait_url), profile:profiles!reservations_profile_id_fkey(display_name)").eq("session_id", id).order("created_at")),
    must(c.from("quest_template_secrets").select("gm_notes, npcs, encounter_notes, consequence_hooks").eq("template_id", session.template.id).maybeSingle()),
    must(c.from("session_results").select("status").eq("session_id", id).maybeSingle()),
  ]);
  return { session, roster: (roster as unknown as Seat[]).filter((r) => r.character), secrets: secrets as Secrets, locked: (results as { status: string } | null)?.status === "approved" };
}

function TableContent({ id }: { id: string }) {
  const { viewer } = useViewer();
  const { push } = useToast();
  const { data, loading, reload } = useData(() => loadTable(id), [id]);
  const [ref, setRef] = useState<Reference | null>(null);
  const [refErr, setRefErr] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("party");
  const [open, setOpen] = useState<RefEntry | null>(null);
  const [q, setQ] = useState("");
  useTitle(data?.session.template.title ? `GM Table · ${data.session.template.title}` : "GM Table");

  const run = useCallback<Run>(async (fn, ok) => {
    try {
      const r = await fn();
      const msg = typeof ok === "function" ? ok(r) : ok ?? (typeof r === "string" ? r : undefined);
      if (msg) push("ok", msg);
      return r;
    } catch (e) {
      push("error", e instanceof Error ? e.message : String(e));
      return undefined;
    }
  }, [push]);
  useEffect(() => { loadReference().then(setRef, (e: Error) => setRefErr(e.message)); }, []);
  const foes = useData(() => liveFoes(id), [id]);
  const reloadFoes = foes.reload;
  useEffect(() => {
    const t = setInterval(() => { if (document.visibilityState === "visible") reloadFoes(); }, 15000);
    return () => clearInterval(t);
  }, [reloadFoes]);

  if (loading || !viewer) return <Loading />;
  if (!data) return <Empty title="Session not found" action={<Link className="btn-ghost" href="/gm/table/">Pick a session</Link>} />;
  const { session, roster, secrets, locked } = data;
  const canRun = roleAtLeast(viewer.profile.role, "senior_gm") || session.gm_id === viewer.userId;
  const scripts = ref?.scripts ?? [];
  const scriptSlug = session.script_slug ?? (scripts.some((s) => s.slug === session.template.slug) ? session.template.slug : "");
  const script = scripts.find((s) => s.slug === scriptSlug) ?? null;

  const onSearch = (v: string) => { setQ(v); if (v.trim() && tab !== "search") setTab("search"); };

  return (
    <div className="pb-20">
      <Link href={`/gm/session/?id=${id}`} className="link text-sm no-print">← Run Session (results &amp; rewards)</Link>
      <PageHeader eyebrow={`${dateTime(session.starts_at)}${session.venue ? ` · ${session.venue}` : ""}${session.table_label ? ` · ${session.table_label}` : ""}`} title={session.template.title}
        action={<span className="flex flex-wrap gap-2"><SessionPill status={session.status} endedAt={session.live_ended_at} />{session.live_started_at && !session.live_ended_at && <StatusPill status="live" label={`live · fight ${session.fight_no || 1}`} />}</span>}>
        {roster.filter((r) => r.checked_in_at && r.status !== "canceled").length} checked in · {roster.filter((r) => ["confirmed", "pending_payment", "attended"].includes(r.status)).length}/{session.capacity} booked
      </PageHeader>
      {!canRun && <p className="panel mb-4 text-sm">You can look, but only this session&apos;s GM or a Senior GM can change the table.</p>}

      <div className="sticky top-0 z-20 -mx-4 mb-5 border-b border-arcane/30 bg-midnight-950/95 px-4 py-2 backdrop-blur no-print">
        <div className="flex flex-wrap items-center gap-2">
          <nav className="flex flex-wrap gap-1" aria-label="GM Table">
            {TABS.map(([k, label]) => (
              <button key={k} type="button" onClick={() => setTab(k)} aria-current={tab === k ? "page" : undefined}
                className={`btn-sm ${tab === k ? "btn-gold" : "btn-ghost"}`}>{label}{k === "foes" && foes.data?.some((f) => !f.defeated) ? ` · ${foes.data.filter((f) => !f.defeated).length}` : ""}</button>
            ))}
          </nav>
          <label className="sr-only" htmlFor="gm-quick">Quick search</label>
          <input id="gm-quick" className="input min-h-[40px] flex-1 py-1.5" style={{ minWidth: 200 }} placeholder="Quick search: rules, creatures, NPCs, items, abilities…" value={q} onChange={(e) => onSearch(e.target.value)} />
        </div>
      </div>

      {refErr && <p className="panel mb-4 text-sm text-ember-light">{refErr}</p>}

      {tab === "party" && <PartyTab session={session} roster={roster} canRun={canRun} locked={locked} reload={reload} run={run} />}
      {tab === "story" && <StoryTab session={session} secrets={secrets} scripts={scripts} script={script} canRun={canRun} reload={reload} run={run} ref_={ref} openEntry={setOpen} foesReload={foes.reload} />}
      {tab === "foes" && <FoesTab session={session} roster={roster} foes={foes.data ?? []} reload={foes.reload} canRun={canRun} run={run} ref_={ref} openEntry={setOpen} />}
      {tab === "board" && <BoardTab session={session} roster={roster} canRun={canRun} run={run} ref_={ref} openEntry={setOpen} onAdded={async () => { await foes.reload(); setTab("foes"); }} />}
      {tab === "loot" && <SessionLedgerTab sessionId={session.id} party={partyFor(roster)} canRun={canRun} run={run} />}
      {tab === "craft" && <GatherCraftTab party={partyFor(roster)} canRun={canRun} run={run} />}
      {tab === "cogm" && (canRun ? <CoGmTab sessionId={session.id} party={partyFor(roster)} ref_={ref} openEntry={setOpen} run={run} />
        : <p className="panel muted text-sm">The Co-GM is for the GM running this session (or a Senior GM).</p>)}
      {tab === "search" && <SearchTab q={q} setQ={setQ} ref_={ref} openEntry={setOpen} />}

      {open && <EntryDrawer entry={open} onClose={() => setOpen(null)} canAdd={canRun} onAddFoe={async (n) => {
        const r = await addCreature(session.id, open, n, run);
        if (r) { await foes.reload(); setTab("foes"); }
      }} />}
    </div>
  );
}

type Run = <T>(fn: () => Promise<T>, ok?: string | ((r: T) => string | undefined)) => Promise<T | undefined>;

async function addCreature(sessionId: string, e: RefEntry, count: number, run: Run) {
  const ref = e.id.replace(/^creature:/, "");
  const init = d20() + statNum(e.data.init);
  return run(() => addFoe(sessionId, { ref, name: e.title.replace(/\s*\(.*?\)$/, ""), hp: statNum(e.data.hp, 1), guard: e.data.guard != null ? statNum(e.data.guard) : null, init, count }),
    (n) => `${n} × ${e.title} added (initiative ${init}).`);
}

// ------------------------------------------------------------------ Party
function PartyTab({ session, roster, canRun, locked, reload, run }: { session: Session; roster: Seat[]; canRun: boolean; locked: boolean; reload: () => Promise<void>; run: Run }) {
  const seated = roster.filter((r) => SEATED.includes(r.status));
  const anyIn = seated.some((r) => r.checked_in_at);
  const party = seated.filter((r) => (anyIn ? r.checked_in_at : ["confirmed", "attended"].includes(r.status)));
  const ended = !!session.live_ended_at;
  const live = !!session.live_started_at && !ended;
  return (
    <div className="grid gap-6">
      <section className="panel">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="heading text-xl">Check in the party</h2>
          <p className="muted text-sm">{anyIn ? "Only checked-in adventurers get live sheets." : "Check people in as they sit down. Once anyone is checked in, only checked-in adventurers get live sheets."}</p>
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="table-eb">
            <thead><tr><th>Adventurer</th><th>Player</th><th>Booking</th><th>At the table</th></tr></thead>
            <tbody>
              {seated.length === 0 && <tr><td colSpan={4} className="muted">No bookings yet. Add walk-ins below.</td></tr>}
              {seated.map((r) => (
                <tr key={r.id}>
                  <td><span className="font-semibold">{r.character.name}</span><span className="muted block text-xs capitalize">{(r.character.lineage ?? r.character.species ?? "").replace(/[_-]/g, " ")} {r.character.class ?? ""}{r.character.level ? ` · L${r.character.level}` : ""}{!r.character.sheet ? " · no approved sheet" : ""}</span></td>
                  <td>{r.profile?.display_name ?? "—"}</td>
                  <td><StatusPill status={r.status} /><span className="muted block text-[11px]">{r.payment_status.replace(/_/g, " ")}</span></td>
                  <td>
                    {r.checked_in_at
                      ? <span className="flex flex-wrap items-center gap-2"><span className="font-ui text-[12px] font-bold uppercase tracking-wider text-arcane-light">✓ In · {new Date(r.checked_in_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>
                        {canRun && !locked && <button type="button" className="btn-ghost btn-sm" onClick={async () => { await run(() => setCheckIn(r.id, false, r.character.name)); await reload(); }}>Undo</button>}</span>
                      : canRun && !locked && r.status !== "no_show"
                        ? <button type="button" className="btn-arcane btn-sm" onClick={async () => { await run(() => checkIn(session.id, r.character.id, r.character.name)); await reload(); }}>Check in</button>
                        : <span className="muted text-xs">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {canRun && !locked && !ended && <WalkIn sessionId={session.id} live={live} onDone={reload} run={run} />}
      </section>

      {party.length > 0 && (
        <section>
          <h2 className="heading mb-3 text-xl">Party at a glance</h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {party.map((r) => <PartyCard key={r.id} seat={r} />)}
          </div>
        </section>
      )}

      <LiveCharacterPanel key={session.id} session={session} roster={party.map((r) => ({ id: r.id, status: r.status, character: { name: r.character.name, sheet: r.character.sheet, portrait_url: r.character.portrait_url } }))}
        canRun={canRun} locked={locked} onSessionChange={reload} />
    </div>
  );
}

function PartyCard({ seat }: { seat: Seat }) {
  const s = seat.character.sheet;
  const cell = (label: string, v: unknown) => (
    <span className="flex flex-col items-center rounded-sm border border-gold/30 px-2 py-1"><span className="font-ui text-[10px] font-bold uppercase tracking-widest text-parchment/60">{label}</span><span className="heading text-lg leading-tight">{v == null || v === "" ? "—" : String(v)}</span></span>
  );
  const fmt = (n: number) => (n >= 0 ? `+${n}` : String(n));
  return (
    <div className="panel">
      <div className="flex items-center gap-3">
        {seat.character.portrait_url
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={seat.character.portrait_url} alt="" className="h-14 w-10 rounded-sm object-cover object-top" />
          : <span className="flex h-14 w-10 items-center justify-center rounded-sm border border-gold/30 heading text-lg">{seat.character.name.slice(0, 1)}</span>}
        <div className="min-w-0">
          <p className="heading truncate text-lg">{seat.character.name}</p>
          <p className="muted truncate text-xs capitalize">{(seat.character.lineage ?? seat.character.species ?? "").replace(/[_-]/g, " ")} {seat.character.class ?? ""}{seat.character.level ? ` · level ${seat.character.level}` : ""} · {seat.profile?.display_name ?? "player"}</p>
        </div>
      </div>
      {s ? (
        <>
          <div className="mt-3 grid grid-cols-5 gap-1">{cell("HP", s.hp)}{cell("Guard", s.guard)}{cell("Move", s.move)}{cell("Init", fmt(s.init))}{cell("Passive", s.passive)}</div>
          <div className="mt-1 grid grid-cols-6 gap-1">{ATTRS.map((a) => <span key={a} title={a}>{cell(a.slice(0, 3), fmt(s.attrs?.final?.[a] ?? 0))}</span>)}</div>
          <p className="muted mt-2 text-xs">{s.dc ? `Ability DC ${s.dc}` : ""}{s.recovery ? `${s.dc ? " · " : ""}Recovery ${s.recovery.n} × ${s.recovery.die}` : ""}</p>
          {s.bar?.length > 0 && (
            <details className="mt-1">
              <summary className="cursor-pointer font-ui text-[12px] font-bold uppercase tracking-wider text-arcane-light">Ability Bar · {s.bar.length}</summary>
              <ul className="mt-1 grid gap-1 text-xs">{s.bar.map((b, i) => <li key={i}><strong>{b.name}</strong>{b.freq ? <span className="muted"> ({b.freq})</span> : null}: {b.text}</li>)}</ul>
            </details>
          )}
        </>
      ) : <p className="muted mt-3 text-sm">No approved Guild Record yet. Track this adventurer on paper tonight.</p>}
    </div>
  );
}

function WalkIn({ sessionId, live, onDone, run }: { sessionId: string; live: boolean; onDone: () => Promise<void>; run: Run }) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<FoundAdventurer[] | null>(null);
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    if (q.trim().length < 2) { setHits(null); return; }
    timer.current = setTimeout(async () => {
      const r = await run(() => findAdventurers(q.trim()));
      setHits(r ?? []);
    }, 300);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [q, run]);
  return (
    <div className="mt-5 border-t border-gold/20 pt-4">
      <h3 className="heading text-lg">Walk-ins</h3>
      <p className="muted text-sm">Search by adventurer name, player name or Guild Card number. Checking in someone without a booking seats them at pay-at-table.{live ? " The session is live, so they get a live sheet straight away." : ""}</p>
      <label className="sr-only" htmlFor="walkin-q">Find an adventurer</label>
      <input id="walkin-q" className="input mt-2" placeholder="e.g. Rowan, Autry or 0042" value={q} onChange={(e) => setQ(e.target.value)} />
      {hits && (
        <ul className="mt-2 grid gap-1">
          {hits.length === 0 && <li className="muted text-sm">No adventurers match. New players need a Guild Card claimed and a character first.</li>}
          {hits.map((h) => (
            <li key={h.character_id} className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-gold/20 px-3 py-2">
              <span><span className="font-semibold">{h.name}</span><span className="muted ml-2 text-xs capitalize">{(h.lineage ?? "").replace(/[_-]/g, " ")} {h.class ?? ""}{h.level ? ` · L${h.level}` : ""} · {h.player ?? "player"}{h.card_number ? ` · card ${h.card_number}` : ""}{!h.has_sheet ? " · no approved sheet" : ""}</span></span>
              <button type="button" className="btn-arcane btn-sm" disabled={busy} onClick={async () => {
                setBusy(true);
                await run(() => checkIn(sessionId, h.character_id, h.name));
                setBusy(false); setQ(""); setHits(null); await onDone();
              }}>Check in</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ Story
function StoryTab({ session, secrets, scripts, script, canRun, reload, run, ref_, openEntry, foesReload }: {
  session: Session; secrets: Secrets; scripts: QuestScript[]; script: QuestScript | null; canRun: boolean; reload: () => Promise<void>; run: Run;
  ref_: Reference | null; openEntry: (e: RefEntry) => void; foesReload: () => Promise<void>;
}) {
  const [progress, setProgress] = useState<Record<string, string>>(session.scene_progress ?? {});
  const done = script ? script.scenes.filter((s) => progress[s.key]).length : 0;
  return (
    <div className="grid gap-6">
      <section className="panel">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="heading text-xl">Quest script</h2>
            <p className="muted text-sm">{script ? `${done} of ${script.scenes.length} scenes done · from ${script.source}` : "Pick the script you're running tonight."}</p>
          </div>
          <label className="text-sm">
            <span className="label">Script</span>
            <select className="input min-h-[40px] py-1" disabled={!canRun} value={script?.slug ?? ""} onChange={async (e) => { await run(() => setScript(session.id, e.target.value)); await reload(); }}>
              <option value="">No script (freeform)</option>
              {scripts.map((s) => <option key={s.slug} value={s.slug}>{s.title}</option>)}
            </select>
          </label>
        </div>
        {session.template.summary && <p className="mt-3 text-sm">{session.template.summary}</p>}
        {secrets && (secrets.gm_notes || secrets.npcs || secrets.encounter_notes || secrets.consequence_hooks) && (
          <div className="mt-3 grid gap-1 rounded-sm border border-arcane/30 p-3 text-sm">
            <p className="font-ui text-[12px] font-bold uppercase tracking-wider text-arcane-light">GM secrets for this quest</p>
            {secrets.gm_notes && <p><strong>Story:</strong> {secrets.gm_notes}</p>}
            {secrets.npcs && <p><strong>NPCs:</strong> {secrets.npcs}</p>}
            {secrets.encounter_notes && <p><strong>Encounters:</strong> {secrets.encounter_notes}</p>}
            {secrets.consequence_hooks && <p><strong>Consequences:</strong> {secrets.consequence_hooks}</p>}
          </div>
        )}
      </section>

      {!ref_ && <Loading label="Opening the GM reference…" />}
      {script && (
        <ol className="grid gap-3">
          {script.scenes.map((sc, i) => {
            const isDone = !!progress[sc.key];
            const next = !isDone && script.scenes.slice(0, i).every((p) => progress[p.key]);
            return (
              <li key={sc.key} className={`panel ${isDone ? "opacity-60" : ""} ${next ? "border-gold/70" : ""}`}>
                <details open={next}>
                  <summary className="flex cursor-pointer flex-wrap items-center gap-3">
                    <input type="checkbox" className="h-5 w-5 accent-[#d4af37]" checked={isDone} disabled={!canRun} aria-label={`Mark ${sc.title} done`}
                      onClick={(e) => e.stopPropagation()}
                      onChange={async () => { const r = await run(() => toggleScene(session.id, sc.key)); if (r) setProgress(r); }} />
                    <span className="heading text-lg">{i + 1}. {sc.title}</span>
                    {next && <span className="font-ui text-[11px] font-bold uppercase tracking-widest text-gold-light">Up next</span>}
                    {sc.minutes && <span className="muted text-xs">{sc.minutes}</span>}
                  </summary>
                  {sc.foes.length > 0 && ref_ && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {sc.foes.map((f) => {
                        const c = creature(ref_, f.ref);
                        if (!c) return null;
                        return (
                          <span key={f.ref} className="inline-flex items-center gap-1 rounded-sm border border-ember/50 px-2 py-1 text-sm">
                            <button type="button" className="link" onClick={() => openEntry(c)}>{f.count} × {c.title}</button>
                            <span className="muted text-xs">HP {String(c.data.hp ?? "?")} · Guard {String(c.data.guard ?? "?")}</span>
                            {canRun && <button type="button" className="btn-danger btn-sm !min-h-[28px] !px-2 !py-0.5" onClick={async () => { if (await addCreature(session.id, c, f.count, run)) await foesReload(); }}>Add to fight</button>}
                          </span>
                        );
                      })}
                    </div>
                  )}
                  <div className="md mt-3 text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: mdToHtml(sc.body) }} />
                </details>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ Foes and initiative
type InitRow = { kind: "foe"; foe: LiveFoe; init: number } | { kind: "pc"; seat: Seat; init: number | null };

function FoesTab({ session, roster, foes, reload, canRun, run, ref_, openEntry }: {
  session: Session; roster: Seat[]; foes: LiveFoe[]; reload: () => Promise<void>; canRun: boolean; run: Run; ref_: Reference | null; openEntry: (e: RefEntry) => void;
}) {
  const storeKey = `eb-gm-init-${session.id}`;
  const [pcInit, setPcInit] = useState<Record<string, number>>(() => {
    try { return JSON.parse(localStorage.getItem(storeKey) ?? "{}"); } catch { return {}; }
  });
  useEffect(() => { try { localStorage.setItem(storeKey, JSON.stringify(pcInit)); } catch { /* fine */ } }, [pcInit, storeKey]);
  const anyIn = roster.some((r) => r.checked_in_at && r.status !== "canceled");
  const party = roster.filter((r) => SEATED.includes(r.status) && (anyIn ? r.checked_in_at : ["confirmed", "attended"].includes(r.status)));
  const rows: InitRow[] = [
    ...foes.map((f) => ({ kind: "foe" as const, foe: f, init: f.init ?? 0 })),
    ...party.map((s) => ({ kind: "pc" as const, seat: s, init: pcInit[s.id] ?? null })),
  ].sort((a, b) => (b.init ?? -99) - (a.init ?? -99));
  const creatures = useMemo(() => (ref_?.entries ?? []).filter((e) => e.kind === "creature").sort((a, b) => a.title.localeCompare(b.title)), [ref_]);
  const [pick, setPick] = useState("");
  const [count, setCount] = useState(1);
  const chosen = creatures.find((c) => c.id === pick);

  return (
    <div className="grid gap-6 xl:grid-cols-[1.6fr,1fr]">
      <section className="panel overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="heading text-xl">Initiative</h2>
          <span className="flex flex-wrap gap-2">
            {canRun && party.length > 0 && <button type="button" className="btn-ghost btn-sm" onClick={() => setPcInit(Object.fromEntries(party.map((s) => [s.id, d20() + (s.character.sheet?.init ?? 0)])))}>Roll for the party</button>}
            {canRun && foes.some((f) => f.defeated) && <button type="button" className="btn-ghost btn-sm" onClick={async () => { await run(() => clearFoes(session.id, true), (n) => `${n} defeated foe(s) cleared.`); await reload(); }}>Clear defeated</button>}
            {canRun && foes.length > 0 && <button type="button" className="btn-danger btn-sm" onClick={async () => { if (!confirm("Remove every foe from the tracker?")) return; await run(() => clearFoes(session.id, false), "Foe tracker cleared."); await reload(); }}>Clear all</button>}
          </span>
        </div>
        <p className="muted mt-1 text-sm">Highest goes first. Party rolls are kept on this device; foes are saved to the session. HP buttons subtract damage (−) or heal (+).</p>
        <table className="table-eb mt-3">
          <thead><tr><th className="w-16">Init</th><th>Who</th><th>HP</th><th>Conditions &amp; notes</th><th /></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={5} className="muted">No one in the fight yet. Add foes from the bestiary or from a scene in the Story tab.</td></tr>}
            {rows.map((r) => r.kind === "pc" ? (
              <tr key={`pc-${r.seat.id}`} className="bg-arcane/5">
                <td><input type="number" className="input w-16 min-h-[34px] py-1" aria-label={`${r.seat.character.name} initiative`} value={r.init ?? ""} onChange={(e) => setPcInit((p) => ({ ...p, [r.seat.id]: Number(e.target.value) }))} /></td>
                <td><span className="font-semibold text-arcane-light">{r.seat.character.name}</span><span className="muted block text-xs">Adventurer · Guard {r.seat.character.sheet?.guard ?? "?"} · Init {r.seat.character.sheet ? (r.seat.character.sheet.init >= 0 ? "+" : "") + r.seat.character.sheet.init : "?"}</span></td>
                <td colSpan={3} className="muted text-xs">HP and conditions live on their Guild Record (Party tab).</td>
              </tr>
            ) : (
              <FoeRow key={r.foe.id} foe={r.foe} canRun={canRun} run={run} reload={reload} onOpen={() => { const c = r.foe.ref && ref_ ? creature(ref_, r.foe.ref) : undefined; if (c) openEntry(c); }} />
            ))}
          </tbody>
        </table>
      </section>

      {canRun && (
        <section className="grid content-start gap-4">
          <div className="panel">
            <h2 className="heading text-lg">Add from the bestiary</h2>
            <label className="label mt-2" htmlFor="foe-pick">Creature</label>
            <select id="foe-pick" className="input" value={pick} onChange={(e) => setPick(e.target.value)}>
              <option value="">Choose…</option>
              {creatures.map((c) => <option key={c.id} value={c.id}>{c.title} · {String(c.data.tier ?? "")} L{String(c.data.level ?? "?")}</option>)}
            </select>
            {chosen && <p className="muted mt-1 text-xs">HP {String(chosen.data.hp)} · Guard {String(chosen.data.guard)} · Init {String(chosen.data.init)} · Move {String(chosen.data.move)} · <button type="button" className="link" onClick={() => openEntry(chosen)}>stat block</button></p>}
            <div className="mt-2 flex items-end gap-2">
              <label className="text-sm"><span className="label">How many</span><input type="number" min={1} max={12} className="input w-20" value={count} onChange={(e) => setCount(Math.max(1, Math.min(12, Number(e.target.value) || 1)))} /></label>
              <button type="button" className="btn-gold btn-sm" disabled={!chosen} onClick={async () => { if (chosen && await addCreature(session.id, chosen, count, run)) { await reload(); setPick(""); setCount(1); } }}>Add &amp; roll initiative</button>
            </div>
          </div>
          <CustomFoe sessionId={session.id} run={run} reload={reload} />
        </section>
      )}
    </div>
  );
}

function FoeRow({ foe, canRun, run, reload, onOpen }: { foe: LiveFoe; canRun: boolean; run: Run; reload: () => Promise<void>; onOpen: () => void }) {
  const [amt, setAmt] = useState(1);
  const [note, setNote] = useState(foe.note ?? "");
  const mark = async (patch: Parameters<typeof markFoe>[1]) => { await run(() => markFoe(foe.id, patch)); await reload(); };
  const pct = Math.round((foe.hp / Math.max(1, foe.hp_max)) * 100);
  return (
    <tr className={foe.defeated ? "opacity-50" : ""}>
      <td>{canRun
        ? <input type="number" className="input w-16 min-h-[34px] py-1" aria-label={`${foe.name} initiative`} defaultValue={foe.init ?? ""} onBlur={(e) => { const v = Number(e.target.value); if (e.target.value !== "" && v !== foe.init) mark({ init: v }); }} />
        : foe.init ?? "—"}</td>
      <td>
        {foe.ref ? <button type="button" className="link font-semibold" onClick={onOpen}>{foe.name}</button> : <span className="font-semibold">{foe.name}</span>}
        <span className="muted block text-xs">Guard {foe.guard ?? "—"}{foe.defeated ? " · defeated" : ""}</span>
      </td>
      <td className="whitespace-nowrap">
        <span className="heading text-lg">{foe.hp}</span><span className="muted text-xs"> / {foe.hp_max}</span>
        <span className="mt-1 block h-1.5 w-24 overflow-hidden rounded-full bg-parchment/10"><span className={`block h-full ${pct > 50 ? "bg-arcane" : pct > 20 ? "bg-gold" : "bg-ember"}`} style={{ width: `${pct}%` }} /></span>
        {canRun && (
          <span className="mt-1 flex items-center gap-1">
            <button type="button" className="btn-danger btn-sm !min-h-[30px] !px-2 !py-0" aria-label={`Damage ${foe.name}`} onClick={() => mark({ hp_delta: -amt })}>−</button>
            <input type="number" min={1} className="input w-14 min-h-[30px] py-0.5 text-center" aria-label="Amount" value={amt} onChange={(e) => setAmt(Math.max(1, Number(e.target.value) || 1))} />
            <button type="button" className="btn-arcane btn-sm !min-h-[30px] !px-2 !py-0" aria-label={`Heal ${foe.name}`} onClick={() => mark({ hp_delta: amt })}>+</button>
          </span>
        )}
      </td>
      <td>
        <span className="flex flex-wrap gap-1">
          {FIGHT_CONDITIONS.map((c) => {
            const on = foe.conditions.includes(c);
            if (!canRun && !on) return null;
            return <button key={c} type="button" disabled={!canRun} onClick={() => mark({ condition: c })}
              className={`rounded-sm border px-1.5 py-0.5 font-ui text-[11px] font-bold uppercase tracking-wider ${on ? "border-ember bg-ember/20 text-ember-light" : "border-parchment/20 text-parchment/50 hover:text-parchment"}`}>{c}</button>;
          })}
        </span>
        {canRun
          ? <input className="input mt-1 min-h-[32px] py-1 text-xs" placeholder="note (e.g. marked by Rowan)" value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} onBlur={() => { if (note !== (foe.note ?? "")) mark({ note }); }} />
          : foe.note && <p className="muted mt-1 text-xs">{foe.note}</p>}
      </td>
      <td className="whitespace-nowrap">
        {canRun && <span className="flex flex-col gap-1">
          <button type="button" className="btn-ghost btn-sm" onClick={() => mark({ defeated: !foe.defeated })}>{foe.defeated ? "Revive" : "Defeated"}</button>
          <button type="button" className="btn-ghost btn-sm" onClick={async () => { await run(() => removeFoe(foe.id)); await reload(); }}>Remove</button>
        </span>}
      </td>
    </tr>
  );
}

function CustomFoe({ sessionId, run, reload }: { sessionId: string; run: Run; reload: () => Promise<void> }) {
  const [f, setF] = useState({ name: "", hp: 10, guard: 12, init: 0, count: 1 });
  return (
    <form className="panel" onSubmit={async (e) => {
      e.preventDefault();
      if (!f.name.trim()) return;
      const init = d20() + f.init;
      const n = await run(() => addFoe(sessionId, { ref: null, name: f.name.trim(), hp: f.hp, guard: f.guard, init, count: f.count }), (n) => `${n} × ${f.name.trim()} added (initiative ${init}).`);
      if (n) { setF({ name: "", hp: 10, guard: 12, init: 0, count: 1 }); await reload(); }
    }}>
      <h2 className="heading text-lg">Custom foe</h2>
      <p className="muted text-xs">For anything you improvise: a guard captain, a swarm, a collapsing wall.</p>
      <label className="label mt-2" htmlFor="cf-name">Name</label>
      <input id="cf-name" className="input" maxLength={54} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
      <div className="mt-2 grid grid-cols-4 gap-2">
        {(["hp", "guard", "init", "count"] as const).map((k) => (
          <label key={k} className="text-sm"><span className="label">{k === "init" ? "Init +" : k === "hp" ? "HP" : k === "count" ? "How many" : "Guard"}</span>
            <input type="number" className="input" value={f[k]} min={k === "init" ? -5 : 1} max={k === "count" ? 12 : 999} onChange={(e) => setF({ ...f, [k]: Number(e.target.value) || 0 })} /></label>
        ))}
      </div>
      <button className="btn-gold btn-sm mt-3" type="submit" disabled={!f.name.trim()}>Add &amp; roll initiative</button>
    </form>
  );
}

// ------------------------------------------------------------------ Contracts (repeatable board jobs)
function BoardTab({ session, roster, canRun, run, ref_, openEntry, onAdded }: {
  session: Session; roster: Seat[]; canRun: boolean; run: Run; ref_: Reference | null; openEntry: (e: RefEntry) => void; onAdded: () => Promise<void>;
}) {
  const anyIn = roster.some((r) => r.checked_in_at && r.status !== "canceled");
  const party = roster.filter((r) => SEATED.includes(r.status) && (anyIn ? r.checked_in_at : ["confirmed", "attended"].includes(r.status)));
  const levels = party.map((s) => s.character.level ?? 1).sort((a, b) => a - b);
  const median = levels.length ? levels[Math.floor((levels.length - 1) / 2)] : 1;
  const d = ref_?.board ?? null;
  const regions = d ? Object.keys(d.boards) : [];
  const [region, setRegion] = useState("heartlands");
  const [level, setLevel] = useState(median);
  const [size, setSize] = useState(Math.min(6, Math.max(3, party.length || 4)));
  const [diff, setDiff] = useState<Difficulty>("moderate");
  const [num, setNum] = useState<number | null>(null);
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [enc, setEnc] = useState<Encounter | null>(null);
  const entries = useMemo(() => new Map((ref_?.entries ?? []).filter((e) => e.kind === "creature").map((e) => [e.id.replace(/^creature:/, ""), e])), [ref_]);
  const names = useMemo(() => Object.fromEntries([...entries].map(([k, e]) => [k, e.title.replace(/\s*\(.*?\)$/, "")])), [entries]);
  if (!ref_) return <Loading label="Opening the GM reference…" />;
  if (!d) return <p className="panel muted text-sm">The contract board isn&apos;t in this reference yet. Rebuild the GM reference.</p>;
  const c: Contract | null = num == null ? null : drawContract(d, region, num, level, size, diff, names);
  const regionName = (r: string) => ref_.entries.find((e) => e.kind === "place" && (e.data as { region?: string }).region === r)?.tags[0] ?? r;

  const addOne = async (id: string, n: number) => {
    const e = entries.get(id); if (!e) return false;
    const sc = scaleFor(String(e.data.tier ?? "Minion"), level);
    const hp = Math.max(1, Math.round(statNum(e.data.hp, 1) * sc.hpMult));
    const guard = e.data.guard != null ? statNum(e.data.guard) + sc.plus : null;
    const init = d20() + statNum(e.data.init);
    const r = await run(() => addFoe(session.id, { ref: id, name: names[id] ?? e.title, hp, guard, init, count: n }), `${n} × ${names[id] ?? e.title} added at level ${level}.`);
    return r !== undefined;
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr,1.4fr]">
      <section className="panel grid content-start gap-3">
        <h2 className="heading text-xl">Contract board</h2>
        <p className="muted text-sm">Repeatable jobs for any table. The number fixes the story; the party&apos;s level, size and difficulty fix the fight. Write the code in the session results so the Senior GM can check it.</p>
        <label className="grid gap-1 text-sm">Region
          <select className="input" value={region} onChange={(e) => setRegion(e.target.value)}>
            {regions.map((r) => <option key={r} value={r}>{regionName(r)} (Act {d.boards[r].from_act}+)</option>)}
          </select>
        </label>
        <div className="grid grid-cols-3 gap-2">
          <label className="grid gap-1 text-sm">Party level<input className="input" type="number" min={1} max={10} value={level} onChange={(e) => setLevel(Math.min(10, Math.max(1, Number(e.target.value) || 1)))} /></label>
          <label className="grid gap-1 text-sm">Adventurers<input className="input" type="number" min={1} max={8} value={size} onChange={(e) => setSize(Math.min(8, Math.max(1, Number(e.target.value) || 1)))} /></label>
          <label className="grid gap-1 text-sm">Difficulty
            <select className="input" value={diff} onChange={(e) => setDiff(e.target.value as Difficulty)}>
              <option value="gentle">Gentle</option><option value="moderate">Routine</option><option value="hard">Hard</option>
            </select>
          </label>
        </div>
        <p className="muted text-xs">Level and party size start from tonight&apos;s checked-in party (median level {median}).</p>
        <button type="button" className="btn-gold" onClick={() => { setErr(""); setNum(1 + Math.floor(Math.random() * 9999)); }}>Draw a contract</button>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const p = parseCode(d, code); if (!p) { setErr("Codes look like HL-0417."); return; } setErr(""); setRegion(p.region); setNum(p.num); }}>
          <input className="input flex-1" placeholder="Open a code, e.g. HL-0417" value={code} onChange={(e) => setCode(e.target.value)} aria-label="Contract code" />
          <button className="btn-ghost" type="submit">Open</button>
        </form>
        {err && <p className="text-sm text-ember-light">{err}</p>}

        <div className="mt-2 border-t border-arcane/20 pt-3">
          <h3 className="heading text-lg">Off the map</h3>
          <p className="muted text-sm">Players went somewhere unplanned? Roll the region&apos;s encounter table: creatures (1-8), someone (9-12), something strange (13-16), signs (17-19) or the rare one (20).</p>
          <button type="button" className="btn-ghost mt-2" disabled={!ref_.encounters} onClick={() => ref_.encounters && setEnc(rollEncounter(d, ref_.encounters, region, size))}>Roll an encounter</button>
          {enc && (() => {
            const e = enc.ref ? ref_.entries.find((x) => x.id === enc.ref) ?? null : null;
            const tell = enc.kind === "signs" && e ? /\*\*Tell:\*\* (.*)/.exec(e.body)?.[1] : null;
            return (
              <div className="mt-3 grid gap-2 rounded border border-arcane/20 p-3 text-sm">
                <p><b className="text-gold-light">{enc.roll}: {enc.title}.</b> {tell ? <i>{tell}</i> : enc.text}</p>
                {tell && <p className="muted">{enc.text}</p>}
                {e && <button type="button" className="link text-left" onClick={() => openEntry(e)}>Open {e.title}</button>}
                {enc.foes.length > 0 && enc.kind !== "signs" && (
                  <ul className="grid gap-1">
                    {enc.foes.map(([id, n]) => {
                      const fe = entries.get(id); const t = String(fe?.data.tier ?? "");
                      return (
                        <li key={id} className="flex flex-wrap items-center justify-between gap-2">
                          <span>{t === "Critter" ? "a pack of" : `${n} ×`} <button type="button" className="link" onClick={() => fe && openEntry(fe)}>{names[id] ?? id}</button> <span className="muted">{t}</span></span>
                          {canRun && <button type="button" className="btn-ghost btn-sm" onClick={async () => { if (await addOne(id, t === "Critter" ? 1 : n)) await onAdded(); }}>Add</button>}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })()}
        </div>
      </section>

      <section className="panel">
        {!c ? <p className="muted text-sm">Pick a region and draw a contract. Every region has thousands; the board for later regions opens with their act.</p> : (
          <article className="grid gap-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="heading text-2xl">{c.title}</h2>
              <span className="font-ui text-sm font-bold text-gold-light">{c.code}</span>
            </div>
            <p className="muted text-sm">{c.patron} · {c.site} · {c.difficulty === "moderate" ? "routine" : c.difficulty} for {c.size} at level {c.level}</p>
            <p className="italic">{c.pitch}</p>
            <ol className="ml-5 list-decimal text-sm">{c.beats.map((b, i) => <li key={i}>{b}</li>)}</ol>
            <p className="text-sm"><b>Twist:</b> {c.twist}</p>
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="heading text-lg">Foes <span className="muted text-xs">({c.points} of {c.budget} points, scaled to level {c.level})</span></h3>
                {canRun && c.foes.length > 0 && <button type="button" className="btn-ghost btn-sm" onClick={async () => { let ok = true; for (const [id, n] of c.foes) ok = (await addOne(id, n)) && ok; if (ok) await onAdded(); }}>Add all to the fight</button>}
              </div>
              {c.foes.length === 0 ? <p className="muted text-sm">No fight planned. Use the twist, or a single foe from the region, if the table wants one.</p> : (
                <ul className="mt-2 grid gap-2">
                  {c.foes.map(([id, n]) => {
                    const e = entries.get(id); const t = String(e?.data.tier ?? "");
                    const sc = scaleFor(t, c.level);
                    return (
                      <li key={id} className="flex flex-wrap items-center justify-between gap-2 rounded border border-arcane/20 px-3 py-2 text-sm">
                        <span>{t === "Critter" ? "a pack of" : `${n} ×`} <button type="button" className="link" onClick={() => e && openEntry(e)}>{names[id] ?? id}</button> <span className="muted">{t}</span></span>
                        <span className="muted text-xs">HP ×{sc.hpMult.toFixed(2)} · Guard, hit and DCs +{sc.plus} · damage +{sc.dmg}</span>
                        {canRun && <button type="button" className="btn-ghost btn-sm" onClick={async () => { if (await addOne(id, t === "Critter" ? 1 : n)) await onAdded(); }}>Add</button>}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            <p className="text-sm"><b>Reward per adventurer:</b> {c.reward.xp} XP · {c.reward.gold} gold ✎ · {c.reward.renown} renown ✎ <span className="muted">(✎ = proposed amounts)</span></p>
          </article>
        )}
      </section>
    </div>
  );
}

// ------------------------------------------------------------------ Search
const KINDS: (RefKind | "all")[] = ["all", "creature", "npc", "place", "quest", "event", "rule", "condition", "item", "ability", "scene", "shop"];

const PAGE = 60;
const plural = (k: RefKind) => (k === "ability" ? "Abilities" : `${KIND_LABEL[k]}s`);

function SearchTab({ q, setQ, ref_, openEntry }: { q: string; setQ: (v: string) => void; ref_: Reference | null; openEntry: (e: RefEntry) => void }) {
  const [kind, setKind] = useState<RefKind | "all">("all");
  const [shown, setShown] = useState(PAGE);
  const hits = useMemo(() => (ref_ ? searchReference(ref_, q, kind) : []), [ref_, q, kind]);
  useEffect(() => setShown(PAGE), [q, kind]);
  if (!ref_) return <Loading label="Opening the GM reference…" />;
  const counts = ref_.entries.reduce<Record<string, number>>((m, e) => ((m[e.kind] = (m[e.kind] ?? 0) + 1), m), {});
  const typed = q.trim().length > 0;
  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap gap-1">
        {KINDS.map((k) => (
          <button key={k} type="button" onClick={() => setKind(k)} className={`btn-sm ${kind === k ? "btn-gold" : "btn-ghost"}`}>
            {k === "all" ? "Everything" : plural(k)} <span className="muted ml-1 text-[11px]">{k === "all" ? ref_.entries.length : counts[k] ?? 0}</span>
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor="gm-search-tab">Search</label>
        <input id="gm-search-tab" className="input min-h-[40px] max-w-md flex-1 py-1.5" placeholder={`Type to narrow ${kind === "all" ? "everything" : plural(kind).toLowerCase()}…`} value={q} onChange={(e) => setQ(e.target.value)} />
        {typed && <button type="button" className="btn-ghost btn-sm" onClick={() => setQ("")}>Clear</button>}
        <span className="muted text-xs">{typed ? `${hits.length} match${hits.length === 1 ? "" : "es"}` : `All ${hits.length}, A to Z`}</span>
      </div>
      {hits.length === 0 ? <p className="panel muted text-sm">Nothing matches &ldquo;{q}&rdquo;{kind !== "all" ? ` in ${plural(kind)}` : ""}.</p> : (
        <>
          <ul className="grid gap-2 sm:grid-cols-2">
            {hits.slice(0, shown).map((e) => (
              <li key={e.id} className="min-w-0">
                <button type="button" onClick={() => openEntry(e)} className="panel flex h-full w-full gap-3 text-left hover:border-gold/60">
                  <RefThumb entry={e} />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <span className="heading text-lg">{e.title}</span>
                      <span className="font-ui text-[11px] font-bold uppercase tracking-widest text-arcane-light">{KIND_LABEL[e.kind]}</span>
                    </span>
                    {e.sub && <span className="muted block text-xs">{e.sub}</span>}
                    <span className="mt-1 line-clamp-3 block text-sm text-parchment/80">{snippet(e.body, q)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {hits.length > shown && (
            <button type="button" className="btn-ghost justify-self-center" onClick={() => setShown(shown + PAGE * 2)}>
              Show more ({hits.length - shown} left)
            </button>
          )}
        </>
      )}
      <p className="muted text-xs">Searches the core rules, the GM screen, the bestiary, NPCs, the shop, every class and lineage ability, and the quest scripts. Built {new Date(ref_.generated).toLocaleDateString()}.</p>
    </section>
  );
}

/** The entry's picture, or a plain mark for its kind while it has none yet (see docs/ART_NEEDED.md). */
function RefThumb({ entry, large = false }: { entry: RefEntry; large?: boolean }) {
  const [broken, setBroken] = useState(false);
  const box = large ? "w-full aspect-[4/3] rounded-sm" : "h-16 w-20 shrink-0 rounded-sm sm:h-20 sm:w-24";
  if (entry.img && !broken) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={`${BASE_PATH}${entry.img}`} alt="" loading="lazy" onError={() => setBroken(true)} className={`${box} border border-gold/30 object-cover ${entry.kind === "ability" ? "object-top" : ""}`} />;
  }
  if (large) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <span aria-hidden="true" className={`${box} flex items-center justify-center border border-gold/20 bg-midnight-900`}><img src={`${BASE_PATH}/brand/everbound-sigil.svg`} alt="" className="h-8 w-8 opacity-30" /></span>;
}

function snippet(body: string, q: string): string {
  const plain = body.replace(/[*_>#|]/g, "").replace(/\s+/g, " ").trim();
  const w = q.toLowerCase().split(/\s+/).find((x) => x.length > 1) ?? "";
  const at = w ? plain.toLowerCase().indexOf(w) : -1;
  const start = at > 60 ? at - 60 : 0;
  const s = plain.slice(start, start + 220);
  return (start > 0 ? "…" : "") + s + (start + 220 < plain.length ? "…" : "");
}

// ------------------------------------------------------------------ Reference card drawer
function EntryDrawer({ entry, onClose, canAdd, onAddFoe }: { entry: RefEntry; onClose: () => void; canAdd: boolean; onAddFoe: (n: number) => Promise<void> }) {
  const [n, setN] = useState(1);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const d = entry.data;
  const isCreature = entry.kind === "creature";
  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/50" onClick={onClose} role="presentation">
      <aside className="h-full w-full max-w-xl overflow-y-auto border-l border-gold/40 bg-midnight-950 p-5 shadow-2xl" role="dialog" aria-modal="true" aria-label={entry.title} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-ui text-[11px] font-bold uppercase tracking-widest text-arcane-light">{KIND_LABEL[entry.kind]}</p>
            <h2 className="heading text-2xl">{entry.title}</h2>
            {entry.sub && <p className="muted text-sm">{entry.sub}</p>}
          </div>
          <button type="button" className="btn-ghost btn-sm" onClick={onClose} autoFocus>Close</button>
        </div>
        {entry.img && <div className="mt-4"><RefThumb entry={entry} large /></div>}
        {isCreature && (
          <>
            <div className="mt-4 grid grid-cols-4 gap-1 text-center">
              {[["HP", d.hp], ["Guard", d.guard], ["Move", d.move], ["Init", d.init]].map(([l, v]) => (
                <span key={String(l)} className="rounded-sm border border-gold/30 px-2 py-1"><span className="block font-ui text-[10px] font-bold uppercase tracking-widest text-parchment/60">{String(l)}</span><span className="heading text-xl">{String(v ?? "—")}</span></span>
              ))}
            </div>
            {Array.isArray(d.resists) && d.resists.length === 6 && (
              <div className="mt-1 grid grid-cols-6 gap-1 text-center">
                {ATTRS.map((a, i) => <span key={a} className="rounded-sm border border-parchment/15 px-1 py-0.5"><span className="block font-ui text-[10px] font-bold uppercase tracking-widest text-parchment/60">Resist {a.slice(0, 3)}</span><span className="text-sm font-semibold">{d.resists![i]}</span></span>)}
              </div>
            )}
            {d.morale && <p className="muted mt-2 text-xs">Morale: {String(d.morale)}</p>}
            {canAdd && (
              <div className="mt-3 flex items-end gap-2">
                <label className="text-sm"><span className="label">How many</span><input type="number" min={1} max={12} className="input w-20" value={n} onChange={(e) => setN(Math.max(1, Math.min(12, Number(e.target.value) || 1)))} /></label>
                <button type="button" className="btn-gold btn-sm" onClick={async () => { await onAddFoe(n); onClose(); }}>Add to the fight</button>
              </div>
            )}
          </>
        )}
        <div className="md mt-4 text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: mdToHtml(entry.body) }} />
        {entry.tags.length > 0 && <p className="muted mt-4 text-xs">{entry.tags.join(" · ")}</p>}
      </aside>
    </div>
  );
}
