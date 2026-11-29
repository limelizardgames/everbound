// Player submits a build for GM approval. The server runs the rules engine itself and stores the sheet
// it derived, never numbers from the browser. Spec: docs/CHARACTER_SYSTEM_SPEC.md §3.4.
import { admin, caller, fail, json, readBody, requireBuilderAccess, serve, uuidOk } from "../_shared/ctx.ts";
import { E, cleanBuild, deriveSheet, diffBuilds } from "../_shared/rules.ts";

const KINDS = ["new", "rebuild", "level_up", "change", "backstory"];

serve(async (req) => {
  const db = admin();
  const who = await caller(req, db);
  await requireBuilderAccess(db, who);
  // deno-lint-ignore no-explicit-any
  const body = await readBody<any>(req);
  const kind = String(body.kind ?? "");
  if (!KINDS.includes(kind)) fail(400, "Unknown request type.");
  let build;
  try { build = cleanBuild(body.build); } catch { return fail(400, "That build couldn't be read."); }

  // The character this is about (all kinds except a brand-new adventurer).
  // deno-lint-ignore no-explicit-any
  let ch: any = null;
  if (kind !== "new") {
    if (!uuidOk(body.character_id)) fail(400, "Which adventurer is this for?");
    const { data } = await db.from("characters").select("id, profile_id, is_active, build, name").eq("id", body.character_id).maybeSingle();
    if (!data || data.profile_id !== who.user.id) fail(404, "Adventurer not found.");
    if (!data.is_active) fail(400, "That adventurer is retired.");
    ch = data;
    if (kind === "rebuild" && ch.build) fail(400, "This adventurer already has an approved sheet. Use “Level up / change” instead.");
    if (kind !== "rebuild" && !ch.build) fail(400, "This adventurer needs a rebuild in the new builder first.");
  } else {
    const { data: active } = await db.from("characters").select("id").eq("profile_id", who.user.id).eq("is_active", true).maybeSingle();
    if (active) fail(400, "You already have an active adventurer. Rebuild or change that one instead.");
  }

  // Level: a new adventurer starts at 1; otherwise no higher than their XP allows.
  if (kind === "new") build.level = 1;
  else {
    const { data: t } = await db.from("character_totals").select("level").eq("character_id", ch.id).maybeSingle();
    const xpLevel = Number(t?.level ?? 1);
    if (build.level > xpLevel) fail(400, `Your XP puts you at level ${xpLevel}. Your sheet can't be higher than that.`);
    if (ch.build && build.level < Number(ch.build.level ?? 1)) fail(400, "Levels can't go down.");
  }

  // A backstory amendment may change only the story.
  if (kind === "backstory") {
    const strip = (b: Record<string, unknown>) => JSON.stringify({ ...b, story: null });
    if (strip(build) !== strip(cleanBuild(ch.build))) fail(400, "A backstory amendment can only change your story. Use “Level up / change” for anything else.");
  }

  // The rules.
  const res = E.check(build);
  if (!res.ok) fail(400, "Not every rule checks out: " + res.errors.map((e: { msg: string }) => e.msg).join(" "));
  if (!res.complete) fail(400, "Almost there. Still to do: " + res.todos.map((e: { msg: string }) => e.msg).join(" "));

  // A chosen portrait must be the player's own finished painting.
  if (build.portrait) {
    const { data: job } = await db.from("portrait_jobs").select("id, profile_id, status, kind").eq("id", build.portrait).maybeSingle();
    if (!job || job.profile_id !== who.user.id || job.status !== "done" || job.kind !== "portrait") build.portrait = null;
  }

  const sheet = deriveSheet(build);
  const diff = ch?.build ? diffBuilds(cleanBuild(ch.build), build) : [];
  if (ch?.build && diff.length === 0) fail(400, "Nothing has changed yet.");

  const { data: row, error } = await db.from("character_requests").insert({
    profile_id: who.user.id, character_id: ch?.id ?? null, kind, build, sheet, diff, portrait_job: build.portrait,
  }).select("id").single();
  if (error) {
    if (/one_pending/.test(error.message)) fail(409, "You already have a request waiting for your GM. Withdraw it first to send a new one.");
    throw error;
  }
  return json({ request_id: row.id });
});
