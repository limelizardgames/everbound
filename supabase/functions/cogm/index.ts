// Co-GM: quick rules calls and a story helper for the GM at the GM Table, plus NPC-memory suggestions.
// GMs only, for a session they run (or any session for Senior GMs). The OpenAI key lives only in Supabase secrets.
// Spending is logged per call in cogm_calls and capped per month (admin setting cogm_monthly_cap_usd).
import { admin, caller, fail, json, readBody, serve, setting } from "../_shared/ctx.ts";
import { askStructured, responsesCost } from "../_shared/openai.ts";
import reference from "../gm-reference/reference.json" with { type: "json" };
import { coreBlock, retrieve, SCHEMA, sessionBlock, turnBlock, type Memory, type Reference, type Seat, type Turn } from "./context.ts";

const REF = reference as unknown as Reference;
const CORE = coreBlock(REF); // built once per cold start: identical bytes on every call, so it caches
const RANK = ["adventurer", "game_master", "senior_gm", "admin", "owner"];

type Body = { session_id?: string; mode?: "ask" | "deep" | "wrapup"; question?: string; recent?: Turn[] };

serve(async (req) => {
  const db = admin();
  const who = await caller(req, db);
  if (!who.isStaff) fail(403, "The Co-GM is for Guild staff.");
  const body = await readBody<Body>(req, 40_000);
  const mode = body.mode === "deep" ? "deep" : body.mode === "wrapup" ? "wrapup" : "ask";
  const question = String(body.question ?? "").trim();
  if (!body.session_id) fail(400, "Open a session first.");
  if (mode !== "wrapup" && question.length < 3) fail(400, "Ask the Co-GM something.");

  const { data: s } = await db.from("quest_sessions")
    .select("id, gm_id, fight_no, script_slug, scene_progress, template:quest_templates(title, slug, summary)").eq("id", body.session_id).maybeSingle();
  if (!s) fail(404, "Session not found.");
  if (s!.gm_id !== who.user.id && RANK.indexOf(who.role) < RANK.indexOf("senior_gm")) fail(403, "Only the assigned GM (or a Senior GM) can use the Co-GM for this session.");

  // Budget and limits
  if (!(await setting(db, "cogm_enabled", true))) fail(503, "The Co-GM is switched off in Settings.");
  const cap = Number(await setting(db, "cogm_monthly_cap_usd", 25));
  const month = new Date(); month.setUTCDate(1); month.setUTCHours(0, 0, 0, 0);
  const { data: spent } = await db.from("cogm_calls").select("cost_usd").gte("created_at", month.toISOString());
  const monthUsd = (spent ?? []).reduce((a: number, r: { cost_usd: number }) => a + Number(r.cost_usd), 0);
  if (monthUsd >= cap) fail(402, `The Co-GM has reached this month's $${cap} budget. The owner can raise it in Settings.`);
  const { data: tonight } = await db.from("cogm_calls").select("mode, question").eq("session_id", s!.id).order("created_at");
  const calls = tonight ?? [];
  if (calls.length >= Number(await setting(db, "cogm_calls_per_session", 200))) fail(429, "That's the Co-GM's limit for one session.");
  const deepMax = Number(await setting(db, "cogm_deep_per_session", 15));
  if (mode === "deep" && calls.filter((c: { mode: string }) => c.mode === "deep").length >= deepMax) {
    fail(429, `Think harder is limited to ${deepMax} questions a session. Ask normally instead.`);
  }

  // Tonight's party and what NPCs remember about them
  const { data: seats } = await db.from("reservations")
    .select("status, checked_in_at, character:characters(id, name, lineage, species, class, level, sheet)").eq("session_id", s!.id).neq("status", "canceled");
  type Row = { status: string; checked_in_at: string | null; character: (Seat & { id: string }) | null };
  const rows = ((seats ?? []) as unknown as Row[]).filter((r) => r.character);
  const anyIn = rows.some((r) => r.checked_in_at);
  const party = rows.filter((r) => (anyIn ? r.checked_in_at : ["confirmed", "attended", "pending_payment"].includes(r.status))).map((r) => r.character!);
  const ids = party.map((p) => p.id);
  const { data: past } = ids.length ? await db.from("reservations").select("session_id").in("character_id", ids).neq("status", "canceled") : { data: [] };
  const sessions = [...new Set((past ?? []).map((r: { session_id: string }) => r.session_id))];
  const { data: mem } = await db.from("npc_memories").select("npc_name, summary, attitude, importance, created_at, character:characters(name), character_id, session_id")
    .is("retired_at", null).or([ids.length ? `character_id.in.(${ids.join(",")})` : null, sessions.length ? `and(character_id.is.null,session_id.in.(${sessions.join(",")}))` : null].filter(Boolean).join(",") || "id.is.null")
    .order("importance", { ascending: false }).limit(60);
  const memories: Memory[] = ((mem ?? []) as unknown as (Memory & { character: { name: string } | null })[]).map((m) => ({ ...m, character_name: m.character?.name ?? null }));

  const t = s!.template as unknown as { title: string; slug: string; summary: string | null };
  const session = sessionBlock(REF, { title: t.title, slug: t.slug, summary: t.summary, script_slug: s!.script_slug, scene_progress: s!.scene_progress, fight_no: s!.fight_no }, party, memories);

  // This turn: the most relevant reference entries, the last few turns, the question
  let notes: string | undefined;
  if (mode === "wrapup") {
    const [{ data: n }, { data: r }] = await Promise.all([
      db.from("quest_session_notes").select("notes").eq("session_id", s!.id).maybeSingle(),
      db.from("session_results").select("summary_public, decisions").eq("session_id", s!.id).maybeSingle(),
    ]);
    notes = [n?.notes, r?.decisions, r?.summary_public, question, "Questions asked tonight:", ...calls.map((c: { question: string }) => `- ${c.question}`)].filter(Boolean).join("\n");
    if (notes.trim().length < 20) fail(400, "There are no notes for tonight yet. Write a few lines in Session notes, or describe what happened here.");
  }
  const recent = Array.isArray(body.recent) ? body.recent.slice(-3).map((x) => ({ q: String(x?.q ?? ""), a: String(x?.a ?? "") })) : [];
  const found = retrieve(REF, [question, notes ?? "", recent.map((x) => x.q).join(" ")].join(" "), mode === "wrapup" ? 10 : 6);
  const turn = turnBlock(found, mode === "wrapup" ? [] : recent, mode === "wrapup" ? "List the NPC memories from tonight." : question, notes);

  const model = String(mode === "deep" ? await setting(db, "cogm_deep_model", "gpt-6.1-sol") : await setting(db, "cogm_model", "gpt-6-luna"));
  let result;
  try {
    result = await askStructured({
      model, schema: SCHEMA, schemaName: "cogm_reply", user: who.user.id, cacheKey: `everbound-cogm-${s!.id}`,
      maxOutput: mode === "deep" ? 2500 : 1200, reasoning: mode === "deep" ? "medium" : "low",
      blocks: [{ role: "developer", text: CORE, cache: true }, { role: "developer", text: session, cache: true }, { role: "user", text: turn }],
    });
  } catch (e) {
    await db.from("cogm_calls").insert({ session_id: s!.id, gm_id: who.user.id, mode, model, question: question.slice(0, 2000) || "(wrap-up)", ok: false, cost_usd: 0 });
    throw e;
  }
  const cost = responsesCost(model, result.usage);
  const reply = result.json && typeof result.json.answer === "string" ? result.json : { answer: "The Co-GM's reply was cut short. Ask again, or ask for less.", rules: [], memories: [] };
  await db.from("cogm_calls").insert({ session_id: s!.id, gm_id: who.user.id, mode, model, question: question.slice(0, 2000) || "(wrap-up)", answer: reply, usage: result.usage, cost_usd: cost, ok: !!result.json });
  return json({
    ...reply,
    sources: found.map((e) => ({ id: e.id, title: e.title, kind: e.kind })),
    cost_usd: cost, month_usd: monthUsd + cost, cap_usd: cap, warn: monthUsd + cost >= cap * 0.8,
    deep_left: mode === "deep" ? deepMax - calls.filter((c: { mode: string }) => c.mode === "deep").length - 1 : undefined,
  });
});
