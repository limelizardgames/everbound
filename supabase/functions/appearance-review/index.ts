// Instant review of a player's custom appearance request against their lineage model.
// The verdict is stored so portrait-generate only paints features this review accepted.
import { admin, caller, fail, json, readBody, requireBudget, requireBuilderAccess, serve, setting } from "../_shared/ctx.ts";
import { AP, PP, DATA } from "../_shared/rules.ts";
import { askJSON, textCost } from "../_shared/openai.ts";

const DAILY_REVIEWS = 20;

serve(async (req) => {
  const db = admin();
  const who = await caller(req, db);
  await requireBuilderAccess(db, who);
  // deno-lint-ignore no-explicit-any
  const body = await readBody<any>(req, 8000);
  const lineage = String(body.lineage ?? "");
  const lin = DATA.lineages.find((l: { key: string }) => l.key === lineage);
  if (!lin || !AP.lineages[lineage]) fail(400, "Choose a lineage first.");
  const cls = DATA.classes.some((c: { key: string }) => c.key === body.cls) ? String(body.cls) : null;
  const text = String(body.custom ?? "").trim().slice(0, 600);
  if (!text) fail(400, "Write what you'd like to add or change first.");

  const u = await requireBudget(db, who.user.id);
  if (u.today_reviews >= DAILY_REVIEWS && !who.isStaff) fail(429, "That's a lot of checks for one day. Try again tomorrow.");

  const model = await setting(db, "review_model", "gpt-5.4-nano");
  const prompt = PP.reviewPrompt(AP, { lin: { key: lin.key, race: lin.race }, cls, text });
  const { data: job } = await db.from("portrait_jobs").insert({ profile_id: who.user.id, kind: "review", status: "running", model, look: { lineage, custom: text } }).select("id").single();
  try {
    const { json: out, usage } = await askJSON({ model, prompt, user: who.user.id });
    const review = PP.cleanReview(out);
    await db.from("portrait_jobs").update({ status: "done", usage, cost_usd: textCost(model, usage), look: { lineage, custom: text, review } }).eq("id", job!.id);
    return json(review);
  } catch (e) {
    await db.from("portrait_jobs").update({ status: "failed", error: String((e as Error).message).slice(0, 300) }).eq("id", job!.id);
    if ((e as Error).message === "empty review") fail(502, "The check didn't come back. Try again.");
    throw e;
  }
});
