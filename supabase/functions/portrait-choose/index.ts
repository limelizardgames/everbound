// After a GM-granted repaint, the player picks the painting to keep; it goes straight onto the official sheet
// (the GM's grant is the approval). Before a character's first approval, the chosen painting travels with the
// submitted build instead (character-submit / character-review), so this function isn't needed there.
import { admin, audit, caller, fail, json, readBody, serve, uuidOk } from "../_shared/ctx.ts";

serve(async (req) => {
  const db = admin();
  const who = await caller(req, db);
  // deno-lint-ignore no-explicit-any
  const body = await readBody<any>(req, 2000);
  if (!uuidOk(body.job_id)) fail(400, "Which painting?");
  const { data: job } = await db.from("portrait_jobs").select("id, profile_id, character_id, grant_id, status, image_path, kind").eq("id", body.job_id).maybeSingle();
  if (!job || job.profile_id !== who.user.id || job.kind !== "portrait") fail(404, "Painting not found.");
  if (job.status !== "done" || !job.image_path) fail(400, "That painting isn't finished.");
  if (!job.character_id || (!job.grant_id && !who.isStaff)) fail(403, "This painting wasn't made with a repaint from your GM.");
  const { data: ch } = await db.from("characters").select("id, profile_id, build").eq("id", job.character_id).maybeSingle();
  if (!ch || ch.profile_id !== who.user.id || !ch.build) fail(404, "Adventurer not found.");
  const url = db.storage.from("portraits").getPublicUrl(job.image_path).data.publicUrl;
  const { error } = await db.from("characters").update({ portrait_path: job.image_path, portrait_url: url, build: { ...ch.build, portrait: job.id } }).eq("id", ch.id);
  if (error) throw error;
  await audit(db, who.user.id, "portrait.choose", "character", ch.id, { job: job.id });
  return json({ url });
});
