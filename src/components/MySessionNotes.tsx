"use client";
/** A player's own notes on a session they booked: add, edit, delete. The session's GM can read them. */
import { useState } from "react";
import { useData } from "@/lib/useData";
import { useAct } from "@/lib/toast";
import { addPlayerNote, deletePlayerNote, playerNotes, updatePlayerNote } from "@/lib/gmTable";
import { SubmitButton } from "@/components/SubmitButton";
import { dateTime } from "@/lib/format";

export function MySessionNotes({ sessionId, compact = false }: { sessionId: string; compact?: boolean }) {
  const act = useAct();
  const { data, reload } = useData(() => playerNotes(sessionId), [sessionId]);
  const [editing, setEditing] = useState<string | null>(null);
  const [key, setKey] = useState(0);   // clears the new-note box after saving

  return (
    <div className="grid gap-2">
      {!compact && <p className="muted text-xs">Only you and this session&apos;s Game Master can read these.</p>}
      {(data ?? []).map((n) => editing === n.id ? (
        <form key={n.id} className="grid gap-1" action={act((fd) => updatePlayerNote(n.id, String(fd.get("body") ?? "")), { after: async () => { setEditing(null); await reload(); } })}>
          <textarea name="body" className="input min-h-[70px] text-sm" maxLength={2000} defaultValue={n.body} aria-label="Edit note" required />
          <div className="flex gap-2">
            <SubmitButton className="btn-gold btn-sm">Save</SubmitButton>
            <button type="button" className="btn-ghost btn-sm" onClick={() => setEditing(null)}>Cancel</button>
          </div>
        </form>
      ) : (
        <div key={n.id} className="rounded border border-midnight-600 p-2 text-sm">
          <p className="whitespace-pre-line">{n.body}</p>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs">
            <span className="muted">{dateTime(n.updated_at)}</span>
            <button type="button" className="link" onClick={() => setEditing(n.id)}>Edit</button>
            <form action={act(() => deletePlayerNote(n.id), { after: reload })}>
              <SubmitButton className="link text-xs" confirm="Delete this note?">Delete</SubmitButton>
            </form>
          </div>
        </div>
      ))}
      <form key={key} className="grid gap-1" action={act((fd) => addPlayerNote(sessionId, String(fd.get("body") ?? "")), { after: async () => { setKey((k) => k + 1); await reload(); } })}>
        <label className="sr-only" htmlFor={`note-${sessionId}`}>New note</label>
        <textarea id={`note-${sessionId}`} name="body" className="input min-h-[60px] text-sm" maxLength={2000} required
          placeholder="Clues, names, things your character wants to follow up…" />
        <SubmitButton className="btn-ghost btn-sm justify-self-start">Add note</SubmitButton>
      </form>
    </div>
  );
}
