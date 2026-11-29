"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Loading, useTitle } from "@/components/Guard";
import { GuildRecord } from "@/components/GuildRecord";
import { SubmitButton } from "@/components/SubmitButton";
import { Empty, PageHeader } from "@/components/ui";
import { grantPortrait, pendingRequests, reviewRequest } from "@/lib/characterActions";
import { REQUEST_KIND_LABELS } from "@/lib/characterRequestLabels";
import type { CharacterRequest, RequestKind } from "@/lib/characterTypes";
import { dateTime } from "@/lib/format";
import { must, sb } from "@/lib/supabase";
import { useAct } from "@/lib/toast";
import { useData } from "@/lib/useData";

type Queue = Awaited<ReturnType<typeof pendingRequests>>;

async function loadQueue(): Promise<Queue> {
  try {
    return await pendingRequests();
  } catch (error) {
    // The supplied read wrapper omits the join hint. Both profile_id and reviewed_by
    // reference profiles, so PostgREST can require the specific FK.
    if (!(error instanceof Error) || !error.message.includes("more than one relationship")) throw error;
    return await must(sb().from("character_requests")
      .select("*, profile:profiles!character_requests_profile_id_fkey(display_name)")
      .eq("status", "pending").order("submitted_at", { ascending: false })) as unknown as Queue;
  }
}

export default function Page() {
  useTitle("Character approvals");
  const { data, loading, error, reload } = useData(loadQueue, []);
  const [kind, setKind] = useState<RequestKind | "all">("all");
  const [selected, setSelected] = useState<string>();
  const filtered = (data ?? []).filter((request) => kind === "all" || kind === request.kind).sort((a, b) => Date.parse(b.submitted_at) - Date.parse(a.submitted_at));
  const request = filtered.find((item) => item.id === selected) ?? filtered[0];

  return (
    <div className="grid gap-6">
      <PageHeader eyebrow="Command Center" title="Character approvals"
        action={<button type="button" className="btn-ghost" onClick={reload}>Refresh queue</button>}>
        Review submitted sheets and changes before they become official.
      </PageHeader>

      {error && <p role="alert" className="text-ember-light">{error}</p>}
      {loading ? <Loading /> : !error && (
        <section className="grid items-start gap-5 lg:grid-cols-[minmax(15rem,1fr),minmax(0,3fr)]">
          <div className="panel grid gap-3">
            <label className="label" htmlFor="request-kind">Request type</label>
            <select className="input" id="request-kind" value={kind} onChange={(event) => {
              setKind(event.target.value as RequestKind | "all");
              setSelected(undefined);
            }}>
              <option value="all">All pending requests</option>
              {Object.entries(REQUEST_KIND_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
            <p className="muted text-sm">{filtered.length} pending</p>
            <ul className="grid gap-2">
              {filtered.map((item) => (
                <li key={item.id}>
                  <button type="button" aria-pressed={request?.id === item.id} onClick={() => setSelected(item.id)}
                    className="btn-ghost w-full flex-col !items-start text-left aria-pressed:border-gold">
                    <span>{item.build.name}</span>
                    <span className="muted text-xs">{REQUEST_KIND_LABELS[item.kind]} · {item.profile?.display_name ?? "Guild member"}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          {request ? <RequestDetail key={request.id} request={request} reload={reload} />
            : <Empty title="No pending requests match this filter" />}
        </section>
      )}

      <PortraitGrant queueSize={data?.length} />
    </div>
  );
}

async function requestPortrait(request: CharacterRequest) {
  const client = sb();
  if (request.build.portrait) {
    const job = await must(client.from("portrait_jobs").select("image_path")
      .eq("id", request.build.portrait).eq("profile_id", request.profile_id).eq("status", "done").maybeSingle());
    if (job?.image_path) return client.storage.from("portraits").getPublicUrl(job.image_path).data.publicUrl;
  }
  if (!request.character_id) return null;
  const character = await must(client.from("characters").select("portrait_url").eq("id", request.character_id).maybeSingle());
  return character?.portrait_url ?? null;
}

function RequestDetail({ request, reload }: { request: Queue[number]; reload: () => Promise<void> }) {
  const act = useAct();
  const [note, setNote] = useState("");
  const { data: portrait } = useData(() => requestPortrait(request), [request.id]);
  const issues = request.sheet.issues ?? [];

  return (
    <article className="grid min-w-0 gap-4">
      <div className="panel grid gap-4">
        <div>
          <h2 className="heading text-xl">{request.build.name}</h2>
          <p className="muted text-sm">{REQUEST_KIND_LABELS[request.kind]} · {request.profile?.display_name ?? "Guild member"} · {dateTime(request.submitted_at)}</p>
        </div>
        <div className="overflow-x-auto">
          <h3 className="label">Changes requested</h3>
          {request.diff.length > 0 ? (
            <table className="table-eb">
              <thead><tr><th scope="col">Section</th><th scope="col">Before</th><th scope="col">Requested</th></tr></thead>
              <tbody>{request.diff.map(({ section, before, after }) => (
                <tr key={section}><th scope="row">{section}</th><td className="whitespace-pre-wrap break-words">{before || "—"}</td><td className="whitespace-pre-wrap break-words">{after || "—"}</td></tr>
              ))}</tbody>
            </table>
          ) : <p className="muted text-sm">{request.character_id ? "No differences were recorded." : "First submission. Review the proposed sheet below."}</p>}
        </div>
        {issues.length > 0 && (
          <div>
            <h3 className="label">Rules engine to-dos</h3>
            <ul className="list-disc pl-5 text-sm">{issues.map((issue, index) => <li key={index}>{issue.sev === "error" ? "Error" : "To-do"} · {issue.msg}</li>)}</ul>
          </div>
        )}
        <form className="grid gap-2" action={act(async (form) => {
          const decision = form.get("decision");
          if (decision !== "approve" && decision !== "reject") return;
          if (decision === "reject" && !note.trim()) throw new Error("Add a note so the player knows what to fix.");
          return reviewRequest(request.id, decision, note.trim());
        }, { after: reload })}>
          <label className="label" htmlFor="review-note">Review note (required to reject)</label>
          <textarea id="review-note" name="note" className="input" maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} />
          <div className="flex flex-wrap gap-2">
            <ReviewButton decision="approve" />
            <ReviewButton decision="reject" />
          </div>
        </form>
      </div>
      <GuildRecord sheet={request.sheet} play={{}} portrait={portrait} />
    </article>
  );
}

function ReviewButton({ decision }: { decision: "approve" | "reject" }) {
  const { pending } = useFormStatus();
  return <button type="submit" name="decision" value={decision} disabled={pending}
    className={decision === "approve" ? "btn-gold" : "btn-danger"}>
    {decision === "approve" ? "Approve" : "Reject"}
  </button>;
}

function PortraitGrant({ queueSize }: { queueSize?: number }) {
  const act = useAct();
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const { data, error, loading, reload } = useData(async () => {
    const query = sb().from("characters").select("id, name")
      .eq("is_active", true).not("approved_at", "is", null).order("name").limit(50);
    return await must(term ? query.ilike("name", `%${term.replace(/[%_\\]/g, "\\$&")}%`) : query);
  }, [term, queueSize]);

  return (
    <section className="panel grid max-w-2xl gap-3">
      <h2 className="heading text-xl">Grant portrait</h2>
      <p className="muted text-sm">Award an approved adventurer three repaint attempts for an earned cosmetic.</p>
      <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => {
        event.preventDefault();
        if (search.trim() === term) void reload();
        else setTerm(search.trim());
      }}>
        <label className="grid flex-1 gap-1">
          <span className="label">Find an adventurer by name</span>
          <input type="search" className="input" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <button type="submit" className="btn-ghost">Find</button>
      </form>
      {error ? <p role="alert" className="text-ember-light">{error}</p>
        : loading ? <p role="status" className="muted text-sm">Loading adventurers…</p>
        : !data?.length ? <p className="muted text-sm">No approved adventurers found.</p>
        : <form className="grid gap-2" action={act((form) => grantPortrait(String(form.get("character")), String(form.get("reason")).trim()))}>
          <label className="label" htmlFor="portrait-character">Adventurer</label>
          <select key={term} id="portrait-character" name="character" required className="input" defaultValue="">
            <option value="" disabled>Choose an adventurer</option>
            {data.map((character) => <option key={character.id} value={character.id}>{character.name}</option>)}
          </select>
          <label className="label" htmlFor="portrait-reason">Cosmetic earned</label>
          <input id="portrait-reason" name="reason" className="input" required minLength={2} maxLength={200} />
          <SubmitButton className="btn-ghost">Grant repaint</SubmitButton>
        </form>}
    </section>
  );
}
