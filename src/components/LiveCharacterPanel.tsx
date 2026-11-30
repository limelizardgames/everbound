"use client";

import { useRef, useState, type FormEvent } from "react";
import { GuildRecord, hasAbilityToken, pipCount } from "@/components/GuildRecord";
import { SubmitButton } from "@/components/SubmitButton";
import {
  liveEnd, liveEndFight, liveReopen, liveMark, liveSetPlayerMarking, liveSheets, liveStart,
} from "@/lib/characterActions";
import { ALL_CONDITIONS, playFromLive, type LivePatch, type LiveSheet, type Sheet } from "@/lib/characterTypes";
import { must, sb } from "@/lib/supabase";
import { useAct, useToast } from "@/lib/toast";
import { useData } from "@/lib/useData";
import { useLiveSheetUpdates } from "@/lib/useLiveSheetUpdates";

type Seat = {
  id: string;
  status: string;
  character: { name: string; sheet?: Sheet | null; portrait_url?: string | null };
};

export function LiveCharacterPanel({ session, roster, canRun, locked, onSessionChange }: {
  session: { id: string; status: string; live_started_at?: string | null; live_ended_at?: string | null; players_can_mark?: boolean; fight_no?: number };
  roster: Seat[];
  canRun: boolean;
  locked: boolean;
  onSessionChange: () => Promise<void>;
}) {
  const { id } = session;
  const act = useAct();
  const { data, loading, error, reload } = useData(async () => {
    const [rows, state] = await Promise.all([
      liveSheets(id),
      must(sb().from("quest_sessions").select("live_started_at, live_ended_at, players_can_mark, fight_no, status").eq("id", id).single()),
    ]);
    return { rows, state };
  }, [id]);
  useLiveSheetUpdates("session_id", id, reload, 15000);
  const rows = new Map(data?.rows.map((row) => [row.reservation_id, row]));
  const eligible = roster.filter((seat) => seat.character.sheet && ["confirmed", "attended"].includes(seat.status));
  const readyToAdd = eligible.some((seat) => !rows.has(seat.id));
  const state = data?.state ?? session;
  const ended = !!state.live_ended_at;
  const active = !!state.live_started_at && !ended;
  const enabled = canRun && !locked && !ended && !["canceled", "completed", "archived"].includes(state.status) && !loading && !error;
  const [working, setWorking] = useState(false);
  const actionLock = useRef(false);

  const sessionAction = (action: () => ReturnType<typeof liveStart>) => async () => {
    if (actionLock.current) return;
    actionLock.current = true;
    setWorking(true);
    try {
      return await act(action, { after: () => Promise.all([reload(), onSessionChange()]) })(new FormData());
    } finally {
      actionLock.current = false;
      setWorking(false);
    }
  };

  return (
    <section id="live-play" className="panel mt-6 grid gap-4" aria-labelledby="live-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="live-heading" className="heading text-xl">Live character sheets</h2>
        <p className="muted text-sm">{ended ? "Session closed" : active ? `Fight ${state.fight_no ?? 1}` : "Session ready to start"}</p>
      </div>
      {ended && canRun && !locked && !["canceled", "completed", "archived"].includes(state.status) && (
        <form action={sessionAction(() => liveReopen(id))} className="flex flex-wrap items-center gap-2">
          <SubmitButton className="btn-ghost btn-sm" confirm="Reopen this session? Live sheets come back as they were. If results were submitted, they go back to draft.">Reopen session</SubmitButton>
          <span className="muted text-xs">Ended by mistake? You can reopen until a Senior GM approves the results.</span>
        </form>
      )}
      {enabled && (
        <fieldset disabled={working} className="flex flex-wrap items-center gap-2">
          {(!active || readyToAdd) && (
            <form action={sessionAction(() => liveStart(id))}>
              <SubmitButton className="btn-gold btn-sm">{active ? "Add newly confirmed sheets" : "Start session"}</SubmitButton>
            </form>
          )}
          {active && <>
            <form action={sessionAction(() => liveEndFight(id))}>
              <SubmitButton className="btn-ghost btn-sm" confirm="End this fight and clear fight marks for the table?">End fight</SubmitButton>
            </form>
            <form action={sessionAction(() => liveEnd(id))}>
              <SubmitButton className="btn-danger btn-sm" confirm="Close live sheets for this session? You can record rewards below.">End session</SubmitButton>
            </form>
            <label className="ml-1 inline-flex min-h-10 items-center gap-2 text-sm">
              <input type="checkbox" role="switch" className="h-5 w-5 accent-gold" checked={!!state.players_can_mark}
                onChange={(event) => void sessionAction(() => liveSetPlayerMarking(id, event.target.checked))()} />
              Players can mark their own
            </label>
          </>}
        </fieldset>
      )}
      {error && <p role="alert" className="text-sm text-ember-light">{error} <button type="button" className="link" onClick={reload}>Retry</button></p>}
      {loading ? <p role="status" className="muted text-sm">Loading live sheets…</p>
        : eligible.length === 0 ? <p className="muted text-sm">Live sheets are available for confirmed or attended seats with approved character sheets.</p>
        : <div className="grid items-start gap-4 lg:grid-cols-2">
          {eligible.map(({ id: seatId, character }) => {
            const row = rows.get(seatId);
            return row && character.sheet
              ? <LiveCard key={row.id} row={row} sheet={character.sheet} name={character.name} portrait={character.portrait_url}
                  editable={enabled && active && !row.closed && !error} busy={working} reload={reload} />
              : <p key={seatId} className="panel muted text-sm">{character.name} · {ended ? "No live sheet recorded" : active ? "Waiting to join the live table" : "Ready at session start"}</p>;
          })}
        </div>}
    </section>
  );
}

function LiveCard({ row, sheet, name, portrait, editable, busy, reload }: {
  row: LiveSheet;
  sheet: Sheet;
  name: string;
  portrait?: string | null;
  editable: boolean;
  busy: boolean;
  reload: () => Promise<void>;
}) {
  const act = useAct();
  const { push } = useToast();
  const [full, setFull] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hp, setHp] = useState("");
  const [wound, setWound] = useState<string | null>(null);
  const [dice, setDice] = useState("0");
  const [healing, setHealing] = useState("0");
  const inFlight = useRef(false);
  const play = playFromLive(row);
  const marks = play.lastBreath ?? { s: 0, f: 0 };
  const maxDice = sheet.recovery?.n ?? 0;
  const locked = !editable || saving || busy;

  async function mark(patch: LivePatch, onSuccess?: () => void) {
    if (locked || inFlight.current) return;
    inFlight.current = true;
    setSaving(true);
    try {
      await act(async () => {
        await liveMark(row.id, patch);
        onSuccess?.();
      }, { after: reload })(new FormData());
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  }

  function takeBreather(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const used = Number(dice);
    const rolled = Number(healing);
    if (row.breathers >= 2 || !Number.isInteger(used) || used < 0 || used > maxDice - row.recovery_used
      || !Number.isInteger(rolled) || rolled < 0 || (used === 0 && rolled !== 0)) {
      push("error", "Enter the dice spent and healing rolled within the remaining Recovery Dice.");
      return;
    }
    void mark({ breathers: row.breathers + 1, recovery_used: row.recovery_used + used, hp_delta: rolled }, () => {
      setDice("0");
      setHealing("0");
    });
  }

  return (
    <article className={`panel grid min-w-0 gap-3 ${full ? "lg:col-span-2" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="heading text-lg">{name}</h3>
        <button type="button" className="btn-ghost btn-sm" aria-expanded={full} onClick={() => setFull(!full)}>{full ? "Hide full sheet" : "Show full sheet"}</button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <p className="font-semibold tabular-nums" aria-live="polite">HP {row.hp} / {row.hp_max}</p>
        {editable && <>
          {[-5, -1, 1, 5].map((delta) => (
            <button key={delta} type="button" className="btn-ghost btn-sm" disabled={locked} onClick={() => void mark({ hp_delta: delta })}>
              {delta > 0 ? `+${delta}` : `−${-delta}`}
            </button>
          ))}
          <form className="flex items-center gap-1" onSubmit={(event) => {
            event.preventDefault();
            if (hp !== "") void mark({ hp: Number(hp) }, () => setHp(""));
          }}>
            <input aria-label="Set HP" className="input w-20" type="number" min={0} max={row.hp_max} required value={hp} disabled={locked}
              onChange={(event) => setHp(event.target.value)} />
            <button className="btn-ghost btn-sm" type="submit" disabled={locked}>Set HP</button>
          </form>
        </>}
      </div>

      <fieldset disabled={locked} className="grid gap-3">
        {sheet.bar.some(hasAbilityToken) && <div>
          <h4 className="label">Ability tokens</h4>
          <div className="flex flex-wrap gap-1">
            {sheet.bar.map((ability, index) => hasAbilityToken(ability) && (
              <MarkButton key={index} pressed={!!row.tokens[index]} onClick={() => void mark({ token: index })}>{ability.name}</MarkButton>
            ))}
          </div>
        </div>}
        <div>
          <h4 className="label">Conditions</h4>
          <div className="flex flex-wrap gap-1">
            {ALL_CONDITIONS.map((condition) => (
              <MarkButton key={condition} pressed={row.conditions.includes(condition)} onClick={() => void mark({ condition })}>{condition}</MarkButton>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-3">
          <div>
            <h4 className="label">Last Breath</h4>
            <Pips label="Successes" total={3} count={marks.s} onSet={(s) => void mark({ last_breath: { ...marks, s } })} />
            <Pips label="Failures" total={3} count={marks.f} onSet={(f) => void mark({ last_breath: { ...marks, f } })} />
          </div>
          <div>
            <h4 className="label">Recovery</h4>
            <Pips label={`Dice used ${sheet.recovery?.die ?? ""}`} total={maxDice} count={row.recovery_used} onSet={(recovery_used) => void mark({ recovery_used })} />
            <Pips label="Breathers used" total={2} count={row.breathers} onSet={(breathers) => void mark({ breathers })} />
          </div>
        </div>
      </fieldset>

      {editable ? (
        <>
          <form onSubmit={takeBreather} className="flex flex-wrap items-end gap-2">
            <label className="grid gap-1 text-xs">Dice spent
              <input className="input w-20" type="number" min={0} max={Math.max(0, maxDice - row.recovery_used)} required
                value={dice} onChange={(event) => setDice(event.target.value)} disabled={locked || row.breathers >= 2} />
            </label>
            <label className="grid gap-1 text-xs">Healing rolled
              <input className="input w-20" type="number" min={0} max={2147483647 - row.hp} required
                value={healing} onChange={(event) => setHealing(event.target.value)} disabled={locked || row.breathers >= 2} />
            </label>
            <button className="btn-ghost btn-sm" type="submit" disabled={locked || row.breathers >= 2}>Record breather</button>
          </form>
          <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => {
            event.preventDefault();
            if (wound !== null) void mark({ wound: wound.trim() || null }, () => setWound(null));
          }}>
            <label className="grid min-w-36 flex-1 gap-1">
              <span className="label">Lingering wound</span>
              <input className="input" type="text" value={wound ?? row.wound ?? ""} disabled={locked}
                onChange={(event) => setWound(event.target.value)} />
            </label>
            <button type="submit" className="btn-ghost btn-sm" disabled={locked || wound === null}>Save wound</button>
          </form>
        </>
      ) : row.wound && <p className="muted text-sm">Lingering wound · {row.wound}</p>}

      {full && <GuildRecord sheet={sheet} play={play} portrait={portrait} onMark={editable ? mark : undefined} busy={locked} />}
    </article>
  );
}

function MarkButton({ pressed, onClick, children, label }: { pressed: boolean; onClick: () => void; children: React.ReactNode; label?: string }) {
  return <button type="button" className={`${pressed ? "btn-arcane" : "btn-ghost"} btn-sm`} aria-pressed={pressed} aria-label={label} onClick={onClick}>{children}</button>;
}

function Pips({ label, total, count, onSet }: { label: string; total: number; count: number; onSet: (value: number) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      <span className="muted mr-1 text-xs">{label} {count}/{total}</span>
      {Array.from({ length: total }, (_, index) => (
        <MarkButton key={index} label={`${label} ${index + 1}`} pressed={index < count} onClick={() => onSet(pipCount(count, index))}>{index + 1}</MarkButton>
      ))}
    </div>
  );
}
