// GM approves or rejects a character request. Approval re-runs the rules engine (rules may have changed
// since the player submitted) and writes the official sheet. Spec: docs/CHARACTER_SYSTEM_SPEC.md §3.4.
import { admin, audit, caller, fail, json, notify, readBody, serve, uuidOk } from "../_shared/ctx.ts";
import { E, cleanBuild, deriveSheet, storyText } from "../_shared/rules.ts";

const TITLES: Record<string, string> = {
  new: "Adventurer approved", rebuild: "Rebuilt sheet approved", level_up: "Level-up approved",
  change: "Sheet changes approved", backstory: "Backstory amendment approved",
};

serve(async (req) => {
  const db = admin();
  const who = await caller(req, db);
  if (!who.isStaff) fail(403, "Only a Game Master can approve sheets.");
  // deno-lint-ignore no-explicit-any
  const body = await readBody<any>(req);
  if (!uuidOk(body.request_id)) fail(400, "Which request?");
  const decision = body.decision === "approve" ? "approve" : body.decision === "reject" ? "reject" : fail(400, "Approve or reject?");
  const note = typeof body.note === "string" ? body.note.trim().slice(0, 1000) : "";

  const { data: r } = await db.from("character_requests").select("*").eq("id", body.request_id).maybeSingle();
  if (!r) fail(404, "Request not found.");
  if (r.status !== "pending") fail(409, "This request was already handled.");
  if (r.profile_id === who.user.id && who.role === "game_master") fail(403, "Another GM needs to approve your own adventurer.");

  if (decision === "reject") {
    if (!note) fail(400, "Add a short note so the player knows what to fix.");
    await db.from("character_requests").update({ status: "rejected", review_note: note, reviewed_by: who.user.id, reviewed_at: new Date().toISOString() }).eq("id", r.id);
    await notify(db, r.profile_id, "Your GM sent your sheet back", note, "/portal/character/");
    await audit(db, who.user.id, "character_request.reject", "character_request", r.id, { kind: r.kind, note });
    return json({ ok: true });
  }

  // Approve: check again with today's rules.
  const build = cleanBuild(r.build);
  const res = E.check(build);
  if (!res.ok || !res.complete) {
    const msgs = [...res.errors, ...res.todos].map((e: { msg: string }) => e.msg).join(" ");
    fail(409, "The rules have changed since this was sent: " + msgs + " Reject it with a note so the player can fix it.");
  }
  const sheet = deriveSheet(build);
  let portraitUrl: string | null = null, portraitPath: string | null = null;
  if (r.portrait_job) {
    const { data: job } = await db.from("portrait_jobs").select("image_path, status, profile_id").eq("id", r.portrait_job).maybeSingle();
    if (job?.status === "done" && job.profile_id === r.profile_id && job.image_path) {
      portraitPath = job.image_path;
      portraitUrl = db.storage.from("portraits").getPublicUrl(job.image_path).data.publicUrl;
    }
  }
  const now = new Date().toISOString();
  const official = {
    name: build.name, species: build.race, class: build.cls, lineage: build.lineage, level: build.level,
    attributes: Object.fromEntries(Object.entries(sheet.A as Record<string, number>).map(([k, v]) => [k.toLowerCase(), v])),
    hp_max: sheet.hp, hp_current: sheet.hp, build, sheet, rules_version: "v0.2",
    approved_by: who.user.id, approved_at: now, backstory: storyText(build),
    ...(portraitPath ? { portrait_path: portraitPath, portrait_url: portraitUrl } : {}),
  };

  let characterId = r.character_id as string | null;
  if (r.kind === "new") {
    const { data: active } = await db.from("characters").select("id").eq("profile_id", r.profile_id).eq("is_active", true).maybeSingle();
    if (active) fail(409, "This player already has an active adventurer.");
    const { data: rs } = await db.from("rule_sets").select("id").eq("is_active", true).single();
    const { data: c, error } = await db.from("characters").insert({ profile_id: r.profile_id, rule_set_id: rs!.id, ...official }).select("id").single();
    if (error) throw error;
    characterId = c.id;
    // Starting purse (Gear §21: everyone starts with the kit's gold). Idempotent per character.
    const gold = Number(sheet.gear?.gold ?? 0);
    if (gold > 0) {
      await db.from("ledger_entries").insert({ character_id: c.id, resource: "gold", amount: gold, reason: "Starting purse (character builder)", source_type: "starting", idempotency_key: "starting:" + c.id, created_by: who.user.id });
    }
  } else {
    const { data: cur } = await db.from("characters").select("id, profile_id").eq("id", characterId).maybeSingle();
    if (!cur || cur.profile_id !== r.profile_id) fail(404, "That adventurer no longer exists.");
    const patch = r.kind === "backstory" ? { build, sheet, backstory: official.backstory, approved_by: who.user.id, approved_at: now } : official;
    const { error } = await db.from("characters").update(patch).eq("id", characterId);
    if (error) throw error;
  }

  await db.from("character_requests").update({ status: "approved", character_id: characterId, review_note: note || null, reviewed_by: who.user.id, reviewed_at: now }).eq("id", r.id);
  await db.from("character_history").insert({
    character_id: characterId, entry_type: "note", title: TITLES[r.kind] ?? "Sheet approved",
    body: note || null, is_public: false, created_by: who.user.id,
  });
  await notify(db, r.profile_id, TITLES[r.kind] ?? "Sheet approved", note || "Your sheet is now official.", "/portal/character/");
  await audit(db, who.user.id, "character_request.approve", "character", String(characterId), { kind: r.kind, request: r.id });
  return json({ ok: true, character_id: characterId });
});
