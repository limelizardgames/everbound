"use client";
/** Senior GM review queue for player-invented recipes: name, wording and special cases. */
import { useState } from "react";
import { sb, must } from "@/lib/supabase";
import { useViewer } from "@/lib/viewer";
import { useData } from "@/lib/useData";
import { useAct } from "@/lib/toast";
import { reviewInvention } from "@/lib/actions";
import { Empty, PageHeader, StatusPill } from "@/components/ui";
import { SubmitButton } from "@/components/SubmitButton";
import { Loading, useTitle } from "@/components/Guard";
import { roleAtLeast } from "@/lib/types";
import { shortDate } from "@/lib/format";

type Inv = { id: string; name: string; story: string; profession_key: string; output_kind: string; required_level: number; status: string; special_case: boolean; flag_reason: string | null;
  property: string | null; effect: Record<string, unknown> | null; materials: { item_id: string; quantity: number }[]; trial_failures: number; review_note: string | null; created_at: string; reviewed_at: string | null;
  character: { name: string } | null; base: { name: string } | null; output: { description: string | null } | null };

export default function GmInventions() {
  useTitle("Inventions");
  const { viewer } = useViewer();
  const act = useAct();
  const [tab, setTab] = useState<"review" | "done">("review");
  const { data, reload } = useData(async () => {
    const [inv, items] = await Promise.all([
      must(sb().from("inventions").select("id, name, story, profession_key, output_kind, required_level, status, special_case, flag_reason, property, effect, materials, trial_failures, review_note, created_at, reviewed_at, character:characters(name), base:items!inventions_base_item_id_fkey(name), output:items!inventions_output_item_id_fkey(description)").order("created_at", { ascending: false }).limit(200)),
      must(sb().from("items").select("id, name, rarity").eq("item_type", "material")),
    ]);
    return { inv: inv as unknown as Inv[], items: new Map((items as { id: string; name: string; rarity: string }[]).map((i) => [i.id, i])) };
  }, []);
  if (!viewer) return null;
  if (!data) return <Loading />;
  const senior = roleAtLeast(viewer.profile.role, "senior_gm");
  const list = data.inv.filter((i) => (tab === "review" ? i.status === "review" : i.status !== "review"));
  const after = { after: reload };
  return (
    <div>
      <PageHeader eyebrow="Recipe Workshop" title="Inventions">
        Players invent recipes inside a written budget the site checks. You review the name and wording, decide any special case the player asked for, and can rename before approving. Approval gives the inventor the recipe XP ×3.
      </PageHeader>
      <div className="mb-4 flex gap-2">
        <button type="button" onClick={() => setTab("review")} className={`btn-sm ${tab === "review" ? "btn-gold" : "btn-ghost"}`}>Waiting · {data.inv.filter((i) => i.status === "review").length}</button>
        <button type="button" onClick={() => setTab("done")} className={`btn-sm ${tab === "done" ? "btn-gold" : "btn-ghost"}`}>All others</button>
      </div>
      {list.length === 0 ? <Empty title={tab === "review" ? "Nothing waiting" : "No inventions yet"} /> : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {list.map((i) => (
            <li key={i.id} className={`panel ${i.special_case ? "border-gold/50" : ""}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display text-lg text-gold-light">{i.name}</p>
                  <p className="muted text-xs">{i.character?.name} · {i.profession_key} skill {i.required_level} · {i.output_kind} · {shortDate(i.created_at)}</p>
                </div>
                <StatusPill status={i.status === "approved" ? "confirmed" : i.status === "rejected" ? "canceled" : "unassigned"} label={i.status} />
              </div>
              <p className="mt-2 text-sm">{i.output?.description ?? (i.base ? `${i.base.name}, ${i.property}` : JSON.stringify(i.effect))}</p>
              <p className="muted mt-1 text-xs">Materials: {i.materials.map((m) => `${m.quantity} ${data.items.get(m.item_id)?.name ?? "?"}`).join(", ")}</p>
              {i.story && <p className="mt-2 text-sm italic">“{i.story}”</p>}
              {i.special_case && <p className="mt-2 text-sm text-gold-light">Special case requested. Outside the budget because: {i.flag_reason}</p>}
              {i.review_note && <p className="muted mt-1 text-xs">Note: {i.review_note}</p>}
              {i.status === "review" && (senior ? (
                <form className="mt-3 grid gap-2" action={act((fd) => reviewInvention(i.id, fd.get("decision") === "approve", String(fd.get("note") ?? ""), String(fd.get("name") ?? "")), after)}>
                  <input name="name" className="input" placeholder={`Rename (optional): ${i.name}`} maxLength={60} />
                  <textarea name="note" className="input min-h-[60px]" placeholder="Note to the player (needed to send it back)" />
                  <div className="flex gap-2">
                    <select name="decision" className="input min-h-[36px] py-1" aria-label="Decision"><option value="approve">Approve</option><option value="reject">Send back</option></select>
                    <SubmitButton className="btn-gold btn-sm">Record decision</SubmitButton>
                  </div>
                </form>
              ) : <p className="muted mt-3 text-xs">A Senior GM reviews inventions.</p>)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
