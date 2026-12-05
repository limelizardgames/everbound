"use client";
/**
 * GM Table → Loot & notes: give each adventurer gold, items and journal notes as the session goes. They are paid at
 * once (owner, 2026-12-05), logged per session and can be taken back. Also shows the players' own notes.
 */
import { useMemo, useState } from "react";
import { sb, must } from "@/lib/supabase";
import { useData } from "@/lib/useData";
import { playerNotes, sessionAward, sessionAwardUndo, sessionLedger, type Award } from "@/lib/gmTable";
import { Loading } from "@/components/Guard";

type Seat = { id: string; character: { id: string; name: string } };
type Item = { id: string; name: string; rarity: string; item_type: string };
type Run = <T>(fn: () => Promise<T>, ok?: string | ((r: T) => string | undefined)) => Promise<T | undefined>;

export function SessionLedgerTab({ sessionId, party, canRun, run }: { sessionId: string; party: Seat[]; canRun: boolean; run: Run }) {
  const { data: items } = useData(async () => (await must(sb().from("items").select("id, name, rarity, item_type").eq("is_active", true).order("name"))) as Item[], []);
  const { data: ledger, reload } = useData(() => sessionLedger(sessionId), [sessionId], canRun);
  const { data: notes, reload: reloadNotes } = useData(() => playerNotes(sessionId), [sessionId], canRun);
  if (!canRun) return <p className="panel muted text-sm">Only this session&apos;s Game Master (or a Senior GM) can add loot and notes.</p>;
  if (!party.length) return <p className="panel muted text-sm">Check the party in first (Party tab).</p>;
  if (!items || !ledger) return <Loading />;
  return (
    <div className="grid min-w-0 gap-4">
      <section className="panel flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm">Gold, items and notes you give here reach the adventurer at once: their purse, Pack and journal update straight away. Use <strong>Undo</strong> to take something back.</p>
        <button type="button" className="btn-ghost btn-sm" onClick={() => { reload(); reloadNotes(); }}>Refresh</button>
      </section>
      <div className="grid min-w-0 gap-4 xl:grid-cols-2">
        {party.map((s) => (
          <AdventurerLedger key={s.id} sessionId={sessionId} seat={s} awards={ledger.awards.filter((a) => a.character_id === s.character.id)}
            purse={ledger.purses[s.character.id] ?? 0} items={items} run={run}
            notes={(notes ?? []).filter((n) => n.character_id === s.character.id)} reload={reload} />
        ))}
      </div>
      <p className="muted text-xs">XP, renown and achievements are still set on the session page when you submit the results, and paid when a Senior GM approves them.</p>
    </div>
  );
}

function AdventurerLedger({ sessionId, seat, awards, purse, items, run, notes, reload }: {
  sessionId: string; seat: Seat; awards: Award[]; purse: number; items: Item[]; run: Run;
  notes: { id: string; body: string; created_at: string }[]; reload: () => Promise<void>;
}) {
  const [gold, setGold] = useState("");
  const [find, setFind] = useState("");
  const [qty, setQty] = useState("1");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const listId = `items-${seat.id}`;
  const item = useMemo(() => items.find((i) => i.name.toLowerCase() === find.trim().toLowerCase()), [items, find]);
  const nothing = !Number(gold) && !item && !note.trim();

  const add = async () => {
    setBusy(true);
    const r = await run(() => sessionAward(sessionId, seat.character.id, Number(gold) || 0, item?.id ?? null, Math.max(1, Number(qty) || 1), note.trim()),
      () => `${seat.character.name}: ${[Number(gold) ? `${Number(gold) > 0 ? "+" : ""}${Number(gold)} gold` : "", item ? `${Number(qty) || 1}× ${item.name}` : "", note.trim() ? "journal note" : ""].filter(Boolean).join(", ")}.`);
    setBusy(false);
    if (r !== undefined) { setGold(""); setFind(""); setQty("1"); setNote(""); await reload(); }
  };

  return (
    <section className="panel grid min-w-0 content-start gap-3">
      <h2 className="heading text-xl">{seat.character.name}</h2>
      <p className="text-sm"><span className="font-ui text-[11px] font-bold uppercase tracking-wider text-arcane-light">Purse now</span> <span className="text-gold-light">{purse} gold</span></p>
      {awards.length > 0 && (
        <div>
          <span className="font-ui text-[11px] font-bold uppercase tracking-wider text-arcane-light">Given this session</span>
          <ul className="mt-1 grid gap-1">
            {awards.map((a) => (
              <li key={a.id} className={`flex items-start justify-between gap-2 rounded border border-midnight-600 px-2 py-1 text-xs ${a.undone ? "opacity-50 line-through" : ""}`}>
                <span className="min-w-0">
                  {[a.gold ? `${a.gold > 0 ? "+" : ""}${a.gold} gold` : "", a.item ? `${a.quantity}× ${a.item}` : ""].filter(Boolean).join(" · ")}
                  {a.note && <span className="block whitespace-pre-line text-parchment/80">&ldquo;{a.note}&rdquo;</span>}
                </span>
                {!a.undone && (a.gold !== 0 || a.item) && (
                  <button type="button" className="link shrink-0 text-[11px]"
                    onClick={async () => { const r = await run(() => sessionAwardUndo(a.id)); if (r !== undefined) await reload(); }}>Undo</button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {(
        <form className="grid gap-2" onSubmit={(e) => { e.preventDefault(); if (!nothing && !busy) add(); }}>
          <div className="grid grid-cols-[6rem_1fr_4.5rem] gap-2">
            <label className="grid gap-1 text-xs">Gold ±<input className="input" type="number" min={-1000} max={5000} value={gold} onChange={(e) => setGold(e.target.value)} placeholder="0" /></label>
            <label className="grid min-w-0 gap-1 text-xs">Item (type to search)
              <input className="input" list={listId} value={find} onChange={(e) => setFind(e.target.value)} placeholder="e.g. Healing Draught" />
              <datalist id={listId}>{items.map((i) => <option key={i.id} value={i.name}>{i.rarity} {i.item_type}</option>)}</datalist>
            </label>
            <label className="grid gap-1 text-xs">Qty<input className="input" type="number" min={1} max={99} value={qty} onChange={(e) => setQty(e.target.value)} /></label>
          </div>
          {find.trim() && !item && <p className="text-xs text-ember-light">No item called &ldquo;{find}&rdquo;. Pick one from the list.</p>}
          <label className="grid gap-1 text-xs">Journal note (goes straight into their journal)
            <textarea className="input min-h-[60px]" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Bram owes them a favour for the lantern." />
          </label>
          <button type="submit" className="btn-gold btn-sm justify-self-start" disabled={nothing || busy || (!!find.trim() && !item)}>Give</button>
        </form>
      )}

      <div>
        <span className="font-ui text-[11px] font-bold uppercase tracking-wider text-arcane-light">Player&apos;s own notes</span>
        {notes.length ? (
          <ul className="mt-1 grid gap-1">{notes.map((n) => <li key={n.id} className="whitespace-pre-line rounded border border-midnight-600 p-2 text-xs">{n.body}</li>)}</ul>
        ) : <p className="muted text-xs">None yet.</p>}
      </div>
    </section>
  );
}
