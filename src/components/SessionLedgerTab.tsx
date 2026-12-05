"use client";
/**
 * GM Table → Loot & notes: add gold, items and journal notes for each adventurer as the session goes. They collect in
 * the session's draft results and are paid when a Senior GM approves them, as before. Also shows the players' own notes.
 */
import { useMemo, useState } from "react";
import { sb, must } from "@/lib/supabase";
import { useData } from "@/lib/useData";
import { playerNotes, sessionAward, sessionAwardRemoveItem, sessionLedger, type LedgerEntry } from "@/lib/gmTable";
import { Loading } from "@/components/Guard";

type Seat = { id: string; character: { id: string; name: string } };
type Item = { id: string; name: string; rarity: string; item_type: string };
type Run = <T>(fn: () => Promise<T>, ok?: string | ((r: T) => string | undefined)) => Promise<T | undefined>;

const STATUS: Record<string, string> = {
  none: "Nothing recorded yet.",
  draft: "Draft: paid when the results are submitted and a Senior GM approves them.",
  rejected: "Returned by a Senior GM: fix it here or on the session page, then submit again.",
  submitted: "Submitted and waiting for approval. A Senior GM can return the results if you need to add more.",
  approved: "Approved and paid. Ask a Senior GM to correct the ledger if something is missing.",
};

export function SessionLedgerTab({ sessionId, party, canRun, run }: { sessionId: string; party: Seat[]; canRun: boolean; run: Run }) {
  const { data: items } = useData(async () => (await must(sb().from("items").select("id, name, rarity, item_type").eq("is_active", true).order("name"))) as Item[], []);
  const { data: ledger, reload } = useData(() => sessionLedger(sessionId), [sessionId], canRun);
  const { data: notes, reload: reloadNotes } = useData(() => playerNotes(sessionId), [sessionId], canRun);
  if (!canRun) return <p className="panel muted text-sm">Only this session&apos;s Game Master (or a Senior GM) can add loot and notes.</p>;
  if (!party.length) return <p className="panel muted text-sm">Check the party in first (Party tab).</p>;
  if (!items || !ledger) return <Loading />;
  const open = ledger.status === "none" || ledger.status === "draft" || ledger.status === "rejected";
  const byChar = new Map(ledger.rewards.map((r) => [r.character_id, r]));

  return (
    <div className="grid min-w-0 gap-4">
      <section className="panel flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm">{STATUS[ledger.status]}</p>
        <button type="button" className="btn-ghost btn-sm" onClick={() => { reload(); reloadNotes(); }}>Refresh</button>
      </section>
      <div className="grid min-w-0 gap-4 xl:grid-cols-2">
        {party.map((s) => (
          <AdventurerLedger key={s.id} sessionId={sessionId} seat={s} entry={byChar.get(s.character.id)} items={items} open={open} run={run}
            notes={(notes ?? []).filter((n) => n.character_id === s.character.id)} reload={reload} />
        ))}
      </div>
      <p className="muted text-xs">XP, renown, achievements and attendance are set on the session page when you submit the results; what you add here is already filled in there.</p>
    </div>
  );
}

function AdventurerLedger({ sessionId, seat, entry, items, open, run, notes, reload }: {
  sessionId: string; seat: Seat; entry: LedgerEntry | undefined; items: Item[]; open: boolean; run: Run;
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
      () => `${seat.character.name}: ${[Number(gold) ? `${Number(gold) > 0 ? "+" : ""}${Number(gold)} gold` : "", item ? `${Number(qty) || 1}× ${item.name}` : "", note.trim() ? "note" : ""].filter(Boolean).join(", ")} added.`);
    setBusy(false);
    if (r !== undefined) { setGold(""); setFind(""); setQty("1"); setNote(""); await reload(); }
  };

  return (
    <section className="panel grid min-w-0 content-start gap-3">
      <h2 className="heading text-xl">{seat.character.name}</h2>
      <div className="grid gap-1 text-sm">
        <p><span className="font-ui text-[11px] font-bold uppercase tracking-wider text-arcane-light">Gold so far</span> <span className="text-gold-light">{entry?.gold ?? 0}</span></p>
        <div>
          <span className="font-ui text-[11px] font-bold uppercase tracking-wider text-arcane-light">Items</span>
          {entry?.items.length ? (
            <ul className="mt-1 flex flex-wrap gap-1">
              {entry.items.map((i) => (
                <li key={i.item_id} className="flex items-center gap-1 rounded border border-midnight-600 px-2 py-0.5 text-xs">
                  {i.quantity}× {i.name}
                  {open && <button type="button" className="link text-[11px]" aria-label={`Take ${i.name} off`}
                    onClick={async () => { const r = await run(() => sessionAwardRemoveItem(sessionId, seat.character.id, i.item_id)); if (r !== undefined) await reload(); }}>✕</button>}
                </li>
              ))}
            </ul>
          ) : <span className="muted text-xs"> none yet</span>}
        </div>
        {entry?.note && <p className="whitespace-pre-line text-xs"><span className="font-ui text-[11px] font-bold uppercase tracking-wider text-arcane-light">Journal note</span><br />{entry.note}</p>}
      </div>

      {open && (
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
          <label className="grid gap-1 text-xs">Journal note (the player sees it after approval)
            <textarea className="input min-h-[60px]" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Bram owes them a favour for the lantern." />
          </label>
          <button type="submit" className="btn-gold btn-sm justify-self-start" disabled={nothing || busy || (!!find.trim() && !item)}>Add</button>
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
