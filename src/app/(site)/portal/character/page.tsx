"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Loading, useTitle } from "@/components/Guard";
import { GuildRecord } from "@/components/GuildRecord";
import { SubmitButton } from "@/components/SubmitButton";
import { PageHeader, Portrait, RankBadge, Stat, StatusPill } from "@/components/ui";
import { MySessionNotes } from "@/components/MySessionNotes";
import { liveMark, myRequests, setCharacterNotes, withdrawRequest } from "@/lib/characterActions";
import { REQUEST_KIND_LABELS } from "@/lib/characterRequestLabels";
import { playFromLive, type Build, type CharacterRequest, type LivePatch, type LiveSheet, type Play, type Sheet } from "@/lib/characterTypes";
import { dateTime } from "@/lib/format";
import { must, sb } from "@/lib/supabase";
import { useAct, useToast } from "@/lib/toast";
import { useData } from "@/lib/useData";
import { useLiveSheetUpdates } from "@/lib/useLiveSheetUpdates";
import { isStaff, useViewer, type Viewer } from "@/lib/viewer";

type Adventurer = NonNullable<Viewer["character"]> & {
  build?: Build | null;
  sheet?: Sheet | null;
  notes?: string | null;
  lingering_wound?: string | null;
};

export default function Page() {
  useTitle("My character");
  const { viewer, refresh } = useViewer();
  return viewer ? <MyCharacter key={viewer.userId} viewer={viewer} refresh={refresh} /> : <Loading />;
}

async function loadRequests(viewer: Viewer) {
  const requests = await myRequests();
  if (isStaff(viewer) && requests.some((request) => request.profile_id !== viewer.userId)) {
    // Staff RLS exposes the whole queue; the wrapper's limit can crowd out the owner's history.
    return await must(sb().from("character_requests").select("*").eq("profile_id", viewer.userId)
      .order("submitted_at", { ascending: false }).limit(20)) as CharacterRequest[];
  }
  return requests.filter((request) => request.profile_id === viewer.userId);
}

function MyCharacter({ viewer, refresh }: { viewer: Viewer; refresh: () => Promise<void> }) {
  const character = viewer.character as Adventurer | null;
  const { data: requests, error, loading, reload } = useData(() => loadRequests(viewer), [viewer.userId]);
  const { data: access } = useData(async () => {
    const setting = await must(sb().from("admin_settings").select("value").eq("key", "builder_access").maybeSingle());
    return setting?.value === "everyone";
  }, []);
  const builderOpen = isStaff(viewer) || access === true;
  const pending = requests?.some((request) => request.status === "pending");
  const totals = viewer.totals;
  const record = character?.build && character.sheet;

  return (
    <div className="grid gap-6">
      <PageHeader eyebrow="Adventurer portal" title="My character" />

      {!character ? (
        <section className="panel grid justify-items-start gap-3">
          <h2 className="heading text-xl">{pending ? "Awaiting GM approval" : "Create your adventurer"}</h2>
          {pending ? <p className="muted text-sm">Your official sheet appears here after a GM approves your request.</p>
            : builderOpen ? <Link href="/builder/" className="btn-gold">Open character builder</Link>
            : access === false && <Link href="/portal/character/new/" className="btn-gold">Register your adventurer</Link>}
        </section>
      ) : <>
        {record ? (
          <section className="grid gap-5">
            <PlayerLiveRecord key={character.id} character={character} sheet={record} viewer={viewer} refreshCharacter={refresh} />
            <div className="panel grid justify-items-start gap-3">
              <h2 className="heading text-xl">{character.name} · Official sheet</h2>
              <div className="flex gap-4 text-sm">
                <a className="link" href="#notes">Notes</a>
                <a className="link" href="#character-requests">Request status</a>
              </div>
              {builderOpen && (
                <div className="flex flex-wrap gap-2">
                  <Link className="btn-ghost btn-sm" href={builderLink("change", character.id)}>Request a change</Link>
                  <Link className="btn-ghost btn-sm" href={builderLink("level_up", character.id)}>Request a level-up</Link>
                  <Link className="btn-ghost btn-sm" href={builderLink("backstory", character.id)}>Request a backstory amendment</Link>
                  <Link className="btn-ghost btn-sm" href={builderLink("portrait", character.id)}>Use a portrait grant</Link>
                </div>
              )}
              {pending && <p className="muted text-sm">You can prepare a draft while a request is pending. Withdraw that request or wait for a decision before submitting another.</p>}
            </div>
            <GuildRecord sheet={record} printable portrait={character.portrait_url} play={officialPlay(viewer, character)} characterId={character.id} />
          </section>
        ) : (
          <section className="panel-arcane grid gap-4">
            <div className="flex items-center gap-4">
              <Portrait url={character.portrait_url} name={character.name} className="h-20 w-20" />
              <div>
                <h2 className="heading text-xl">{character.name}</h2>
                <p className="muted text-sm capitalize">{character.species.replaceAll("_", " ")} · {character.class}</p>
                {totals && <RankBadge code={totals.rank_code} title={totals.rank_title} size="sm" />}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Stat label="HP" value={`${character.hp_current}/${character.hp_max}`} tone="arcane" />
              {totals && <><Stat label="Level" value={totals.level} /><Stat label="XP" value={totals.xp} /><Stat label="Gold" value={totals.gold} /></>}
              {Object.entries(character.attributes).map(([key, score]) => <Stat key={key} label={key} value={score} />)}
            </div>
            {character.backstory && <p className="whitespace-pre-wrap text-sm">{character.backstory}</p>}
            <h3 className="heading text-lg">Rebuild needed</h3>
            <p className="muted text-sm">This adventurer uses the earlier rules. Rebuild the sheet and submit it for approval to use the new rules and live tracking.</p>
            <div><Link className="btn-gold" href={builderLink("rebuild", character.id)}>Rebuild character</Link></div>
          </section>
        )}
        <CharacterNotes key={character.id} character={character} />
      </>}

      <RequestHistory requests={requests} loading={loading} error={error} reload={reload}
        refresh={async () => { await Promise.all([reload(), refresh()]); }} />
    </div>
  );
}

function builderLink(mode: string, id: string) {
  return `/builder/?mode=${mode}&character=${encodeURIComponent(id)}`;
}

function officialPlay(viewer: Viewer, character: Adventurer): Play {
  const totals = viewer.totals;
  return {
    xp: totals?.xp,
    gold: totals?.gold,
    renown: totals?.renown,
    rank: totals ? `${totals.rank_code} · ${totals.rank_title}` : undefined,
    card: viewer.card?.card_number,
    wound: character.lingering_wound ?? undefined,
  };
}

async function loadLive(characterId: string, userId: string) {
  const client = sb();
  const candidates = await must(client.from("live_sheets").select("*").eq("character_id", characterId)
    .eq("closed", false).order("updated_at", { ascending: false })) as LiveSheet[];
  if (!candidates.length) return null;
  const [sessions, seats] = await Promise.all([
    must(client.from("quest_sessions").select("id, players_can_mark, live_ended_at, status")
      .in("id", [...new Set(candidates.map((row) => row.session_id))])),
    must(client.from("reservations").select("id").eq("profile_id", userId)
      .in("status", ["confirmed", "attended"]).in("id", candidates.map((row) => row.reservation_id))),
  ]);
  for (const row of candidates) {
    const session = sessions?.find((item) => item.id === row.session_id && !item.live_ended_at && item.status === "in_progress");
    if (session && seats?.some((seat) => seat.id === row.reservation_id)) return { row, canMark: session.players_can_mark === true };
  }
  return null;
}

function PlayerLiveRecord({ character, sheet, viewer, refreshCharacter }: {
  character: Adventurer;
  sheet: Sheet;
  viewer: Viewer;
  refreshCharacter: () => Promise<void>;
}) {
  const { data, reload, error } = useData(() => loadLive(character.id, viewer.userId), [character.id, viewer.userId]);
  // Session metadata is not published to Realtime. Poll for permission-only changes.
  useLiveSheetUpdates("character_id", character.id, reload, 5000);
  const { push } = useToast();
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const previousLiveId = useRef<string | null>(null);
  const liveId = data?.row.id ?? null;

  useEffect(() => {
    if (data === undefined || liveId === previousLiveId.current) return;
    previousLiveId.current = liveId;
    // Starting and ending live play can change the official lingering wound.
    void refreshCharacter().catch((reason: unknown) => {
      push("error", reason instanceof Error ? reason.message : String(reason));
    });
  }, [data, liveId, push, refreshCharacter]);

  async function mark(patch: LivePatch) {
    if (!data?.canMark || error || inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    try {
      await liveMark(data.row.id, patch);
    } catch (reason) {
      push("error", reason instanceof Error ? reason.message : String(reason));
    } finally {
      await reload();
      inFlight.current = false;
      setBusy(false);
    }
  }

  if (error) return <p className="panel text-sm text-ember-light" role="alert">Could not refresh live play. <button className="link" type="button" onClick={reload}>Retry</button></p>;
  if (!data) return null;
  return (
    <details open className="panel min-w-0">
      <summary className="heading cursor-pointer text-xl">Live session</summary>
      <p className="muted mb-4 mt-2 text-sm">{data.canMark ? "You can mark your sheet during this session." : "Your GM is tracking this sheet for the table."}</p>
      <GuildRecord sheet={sheet} play={{ ...officialPlay(viewer, character), ...playFromLive(data.row) }} portrait={character.portrait_url}
        onMark={data.canMark ? mark : undefined} busy={busy} characterId={character.id} />
      <div className="mt-4 grid gap-2">
        <h3 className="heading text-lg">My notes for this session</h3>
        <MySessionNotes sessionId={data.row.session_id} />
      </div>
    </details>
  );
}

function CharacterNotes({ character }: { character: Adventurer }) {
  const act = useAct();
  const [notes, setNotes] = useState(character.notes ?? "");
  return (
    <form id="notes" className="panel grid gap-2" action={act(() => setCharacterNotes(character.id, notes))}>
      <h2 className="heading text-xl">Notes</h2>
      <label className="label" htmlFor="character-notes">Session notes, allies and leads</label>
      <textarea id="character-notes" className="input min-h-28" maxLength={4000} value={notes} onChange={(event) => setNotes(event.target.value)} />
      <div><SubmitButton className="btn-ghost">Save notes</SubmitButton></div>
    </form>
  );
}

function RequestHistory({ requests, loading, error, reload, refresh }: {
  requests?: CharacterRequest[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  refresh: () => Promise<void>;
}) {
  const act = useAct();
  return (
    <section id="character-requests" className="panel grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="heading text-xl">Character requests</h2>
        <button type="button" className="btn-ghost btn-sm" onClick={refresh}>Refresh status</button>
      </div>
      {error ? <p role="alert" className="text-sm text-ember-light">Could not load requests. {error}</p>
        : loading ? <p role="status" className="muted text-sm">Loading requests…</p>
        : !requests?.length ? <p className="muted text-sm">No requests submitted yet.</p>
        : <ul className="divide-y divide-midnight-600">
          {requests.map((request) => (
            <li key={request.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{REQUEST_KIND_LABELS[request.kind]}</span>
                  <StatusPill status={request.status} />
                </div>
                <p className="muted text-xs">{request.build.name} · {dateTime(request.submitted_at)}</p>
                {request.review_note && <p className="mt-1 whitespace-pre-wrap text-sm">{request.review_note}</p>}
              </div>
              {request.status === "pending" && <form action={act(() => withdrawRequest(request.id), { after: reload })}>
                <SubmitButton className="btn-ghost btn-sm" confirm="Withdraw this request from the GM queue?">Withdraw</SubmitButton>
              </form>}
            </li>
          ))}
        </ul>}
    </section>
  );
}
