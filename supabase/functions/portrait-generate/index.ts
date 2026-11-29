// Paints a portrait with OpenAI's image model, from the player's choices and their lineage's handbook figure.
// The prompt is rebuilt here from the choices (never taken from the browser). Limits: N per day while building;
// after a character's first approval only with a GM portrait grant; a site-wide monthly budget on top.
import { admin, caller, fail, json, readBody, requireBudget, requireBuilderAccess, serve, setting, uuidOk } from "../_shared/ctx.ts";
import { AP, PP, DATA, cleanBuild } from "../_shared/rules.ts";
import { b64ToBytes, imageCost, paintPortrait } from "../_shared/openai.ts";
// deno-lint-ignore no-explicit-any
import CROPS from "../_shared/builder/crops.mjs";

const SITE = (Deno.env.get("SITE_URL") ?? "https://everbound.limelizardgames.com").replace(/\/$/, "");

/** The lineage's handbook figure: embedded in the function (scripts/copy-builder.mjs), with the live site as a fallback. */
async function referenceFigure(name: string): Promise<Blob> {
  const b64 = (CROPS as Record<string, string>)[name];
  if (b64) return new Blob([b64ToBytes(b64).buffer as ArrayBuffer], { type: "image/webp" });
  const tried: string[] = [];
  for (const base of [SITE, "https://everbound.limelizardgames.com"]) {
    try {
      const res = await fetch(`${base}/builder/app/refs/crops/${name}`);
      if (res.ok) return new Blob([await res.arrayBuffer()], { type: "image/webp" });
      tried.push(`${base} ${res.status}`);
    } catch (e) { tried.push(`${base} ${(e as Error).message}`); }
  }
  console.error("reference figure not found", name, tried);
  return fail(502, `Couldn't load your lineage's handbook figure (${name}). Tell your GM.`);
}

serve(async (req) => {
  const db = admin();
  const who = await caller(req, db);
  await requireBuilderAccess(db, who);
  // deno-lint-ignore no-explicit-any
  const body = await readBody<any>(req);
  let build;
  try { build = cleanBuild(body.build); } catch { return fail(400, "That build couldn't be read."); }
  const lin = DATA.lineages.find((l: { key: string }) => l.key === build.lineage);
  if (!lin || !AP.lineages[lin.key]) fail(400, "Choose a lineage first.");

  // Limits.
  const u = await requireBudget(db, who.user.id);
  const daily = Number(await setting(db, "portrait_daily_limit", 3));
  if (u.today_portraits >= daily && !who.isStaff) fail(429, `That's ${daily} portraits today, the daily limit. Try again tomorrow.`);

  // After first approval, repaints need a GM grant for an earned cosmetic.
  const { data: approved } = await db.from("characters").select("id").eq("profile_id", who.user.id).eq("is_active", true).not("build", "is", null).maybeSingle();
  // deno-lint-ignore no-explicit-any
  let grant: any = null;
  if (approved) {
    if (uuidOk(body.character_id) && body.character_id !== approved.id) fail(400, "That isn't your active adventurer.");
    const { data: g } = await db.from("portrait_grants").select("id, uses_left").eq("character_id", approved.id).gt("uses_left", 0).order("created_at").limit(1).maybeSingle();
    if (!g && !who.isStaff) fail(403, "Your portrait is set. Your GM can unlock a repaint when you earn a special cosmetic.");
    grant = g;
  }

  // Custom features only if this player's latest review of exactly this text accepted all of them.
  const custom = build.custom.trim();
  let accepted: string[] = [];
  if (custom) {
    const { data: rv } = await db.from("portrait_jobs").select("look").eq("profile_id", who.user.id).eq("kind", "review").eq("status", "done")
      .order("created_at", { ascending: false }).limit(5);
    // deno-lint-ignore no-explicit-any
    const match = (rv ?? []).map((x: any) => x.look).find((l: any) => l?.custom === custom && l?.lineage === lin.key);
    if (!match) fail(400, "Check your custom request first (the “Check my request” button).");
    // deno-lint-ignore no-explicit-any
    const feats = match.review.features as any[];
    if (feats.some((f) => f.verdict !== "accepted")) fail(400, "Change or remove the parts of your custom request that need adjusting, then check it again.");
    accepted = feats.map((f) => f.feature);
  }

  const look = PP.normalizeLook(AP, { key: lin.key, race: lin.race }, build.look, build.look?.gender);
  const prompt = PP.brief(AP, { lin: { key: lin.key, race: lin.race }, cls: build.cls, name: build.name, look, accepted });
  const model = await setting(db, "portrait_model", "gpt-image-2.5-sunburst");
  const quality = await setting(db, "portrait_quality", "high");

  // Reserve the slot first (counts toward today's limit even while painting).
  const { data: job, error: jerr } = await db.from("portrait_jobs").insert({
    profile_id: who.user.id, character_id: approved?.id ?? null, grant_id: grant?.id ?? null, kind: "portrait", status: "running",
    prompt, look: { ...look, name: build.name, lineage: lin.key, cls: build.cls, custom }, model, quality, size: "1024x1536",
  }).select("id").single();
  if (jerr) throw jerr;
  if (grant) await db.from("portrait_grants").update({ uses_left: grant.uses_left - 1 }).eq("id", grant.id);

  try {
    const reference = await referenceFigure(PP.cropName(lin.key, look.gender));
    const { b64, usage } = await paintPortrait({ model, prompt, quality, reference, user: who.user.id });
    const path = `${who.user.id}/${job.id}.webp`;
    const { error: up } = await db.storage.from("portraits").upload(path, b64ToBytes(b64), { contentType: "image/webp", upsert: false });
    if (up) throw up;
    await db.from("portrait_jobs").update({ status: "done", image_path: path, usage, cost_usd: imageCost(model, usage) }).eq("id", job.id);
    const url = db.storage.from("portraits").getPublicUrl(path).data.publicUrl;
    return json({ job_id: job.id, url, left_today: who.isStaff ? null : Math.max(0, daily - u.today_portraits - 1) });
  } catch (e) {
    await db.from("portrait_jobs").update({ status: "failed", error: String((e as Error).message).slice(0, 300) }).eq("id", job.id);
    if (grant) await db.from("portrait_grants").update({ uses_left: grant.uses_left }).eq("id", grant.id); // give the use back
    throw e;
  }
});
