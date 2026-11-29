"use client";
/**
 * The character builder. The builder itself is the self-contained app in /builder/app/ (copied from
 * presentation/builder/ by scripts/copy-builder.mjs) running in a full-screen frame; this page gives it
 * the guild account through window.EverboundHost (same origin). Spec: docs/CHARACTER_SYSTEM_SPEC.md §4.
 */
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { sb } from "@/lib/supabase";
import { useViewer } from "@/lib/viewer";
import { BASE_PATH, isSupabaseConfigured } from "@/lib/env";
import { roleAtLeast } from "@/lib/types";
import { choosePortrait, generatePortrait, loadDraft, reviewAppearance, saveDraft, submitCharacter } from "@/lib/characterActions";
import type { Build, RequestKind } from "@/lib/characterTypes";

const MODES = ["new", "rebuild", "change", "level_up", "backstory", "portrait"] as const;
type Mode = (typeof MODES)[number];

export default function BuilderPage() {
  return (
    <Suspense fallback={<Splash text="Opening the builder…" />}>
      <Builder />
    </Suspense>
  );
}

function Splash({ text, children }: { text: string; children?: React.ReactNode }) {
  return (
    <div className="grid min-h-screen place-items-center bg-midnight p-6 text-center">
      <div className="panel max-w-md">
        <p className="heading text-xl">{text}</p>
        {children}
      </div>
    </div>
  );
}

function Builder() {
  const params = useSearchParams();
  const { viewer, loading } = useViewer();
  const [access, setAccess] = useState<string | null>(null);
  const [hostReady, setHostReady] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) { setAccess("everyone"); return; }
    sb().from("admin_settings").select("value").eq("key", "builder_access").maybeSingle()
      .then(({ data }) => setAccess(typeof data?.value === "string" ? data.value : "staff"), () => setAccess("staff"));
  }, []);

  const isStaff = !!viewer && roleAtLeast(viewer.profile.role, "game_master");
  const ch = viewer?.character as (NonNullable<typeof viewer>["character"] & { build?: Build | null; portrait_url?: string | null }) | null | undefined;

  useEffect(() => {
    if (loading || access === null) return;
    const asked = params.get("mode") as Mode | null;
    let mode: Mode = asked && (MODES as readonly string[]).includes(asked) ? asked : "new";
    if (ch && !ch.build) mode = "rebuild"; // old-rules adventurer: rebuild in the new builder
    else if (ch?.build && (mode === "new" || mode === "rebuild")) mode = "change";
    const next = `/builder/${typeof window !== "undefined" ? window.location.search : ""}`;
    (window as unknown as { EverboundHost: unknown }).EverboundHost = {
      assetBase: "",
      mode,
      signedIn: !!viewer,
      isStaff,
      displayName: viewer?.profile.display_name ?? "",
      character: ch ? { id: ch.id, build: ch.build ?? null, xpLevel: viewer?.totals?.level ?? 1, portraitUrl: ch.portrait_url ?? null } : null,
      signInUrl: `${BASE_PATH}/join/?next=${encodeURIComponent(next)}`,
      doneUrl: `${BASE_PATH}/portal/character/`,
      homeUrl: `${BASE_PATH}/`,
      loadDraft: () => (viewer ? loadDraft() : Promise.resolve(null)),
      saveDraft: (b: Build) => (viewer ? saveDraft(b) : Promise.resolve()),
      submit: (b: Build, kind: RequestKind) => submitCharacter(b, kind, ch?.id ?? null),
      review: (a: { lineage: string; cls: string | null; look: Record<string, string>; custom: string }) => reviewAppearance(a),
      paint: (b: Build) => generatePortrait(b, ch?.id ?? null),
      choose: (jobId: string) => choosePortrait(jobId),
    };
    setHostReady(true);
  }, [loading, access, viewer, ch, isStaff, params]);

  if (loading || access === null || !hostReady) return <Splash text="Opening the builder…" />;
  if (access !== "everyone" && !isStaff) {
    return (
      <Splash text="The character builder opens soon">
        <p className="muted mt-2 text-sm">The Guild is putting the finishing touches on it. For now, your GM will help you make your adventurer at the table.</p>
        {!viewer && (
          <p className="muted mt-3 text-sm">
            Guild staff: <a className="link" href={`${BASE_PATH}/join/?next=${encodeURIComponent("/builder/")}`}>sign in</a> to try the builder before it opens.
          </p>
        )}
        <a className="btn mt-4 inline-block" href={`${BASE_PATH}/`}>Back to the Guild</a>
      </Splash>
    );
  }
  return (
    <iframe
      title="Everbound character builder"
      src={`${BASE_PATH}/builder/app/index.html`}
      style={{ position: "fixed", inset: 0, width: "100%", height: "100%", border: 0, background: "#101827" }}
    />
  );
}
