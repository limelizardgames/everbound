// Shared helpers for the character builder Edge Functions.
// Spec: docs/CHARACTER_SYSTEM_SPEC.md §3.4. Secrets: OPENAI_API_KEY (set by the owner in Supabase);
// SUPABASE_URL / SUPABASE_ANON_KEY / SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.
import { createClient, type SupabaseClient, type User } from "npm:@supabase/supabase-js@2.48.1";

export const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

/** An error whose message is safe to show the player. */
export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
export function fail(status: number, message: string): never { throw new HttpError(status, message); }

const STAFF = ["game_master", "senior_gm", "admin", "owner"];
export type Caller = { user: User; role: string; isStaff: boolean; displayName: string };

export function admin(): SupabaseClient {
  return createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
}

/** The signed-in caller, from their own access token. */
export async function caller(req: Request, db: SupabaseClient): Promise<Caller> {
  const authed = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    auth: { persistSession: false },
  });
  const { data: { user } } = await authed.auth.getUser();
  if (!user) fail(401, "Please sign in with your guild account.");
  const { data: p } = await db.from("profiles").select("role, is_banned, display_name").eq("id", user!.id).maybeSingle();
  if (!p || p.is_banned) fail(403, "This account can't use the character builder.");
  return { user: user!, role: p!.role, isStaff: STAFF.includes(p!.role), displayName: p!.display_name };
}

export async function setting<T>(db: SupabaseClient, key: string, fallback: T): Promise<T> {
  const { data } = await db.from("admin_settings").select("value").eq("key", key).maybeSingle();
  return (data?.value ?? fallback) as T;
}

/** Non-staff may only submit, review or paint once the owner opens the builder to everyone. */
export async function requireBuilderAccess(db: SupabaseClient, who: Caller) {
  if (who.isStaff) return;
  const access = await setting(db, "builder_access", "staff");
  if (access !== "everyone") fail(403, "The character builder isn't open yet. You can still build and print a sheet.");
}

export async function readBody<T>(req: Request, maxBytes = 120_000): Promise<T> {
  const text = await req.text();
  if (text.length > maxBytes) fail(413, "That request is too large.");
  try { return JSON.parse(text || "{}") as T; } catch { return fail(400, "Bad request."); }
}

/** Wraps a handler with CORS, POST-only and error handling. */
export function serve(fn: (req: Request) => Promise<Response>) {
  Deno.serve(async (req) => {
    if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
    if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);
    try { return await fn(req); }
    catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      console.error(e);
      return json({ error: "Something went wrong on the Guild's side. Try again in a moment." }, 500);
    }
  });
}

export const uuidOk = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v);

/** Today and this month's usage (Chicago time), from public.portrait_usage(). */
export async function usage(db: SupabaseClient, profileId: string) {
  const { data, error } = await db.rpc("portrait_usage", { p_profile: profileId });
  if (error) throw error;
  return data as { month_usd: number; today_portraits: number; today_reviews: number };
}
export async function requireBudget(db: SupabaseClient, profileId: string) {
  const [u, budget] = await Promise.all([usage(db, profileId), setting(db, "portrait_monthly_budget_usd", 20)]);
  if (Number(u.month_usd) >= Number(budget)) fail(429, "The Guild's painter has used this month's budget. Your GM can raise it, or try again next month.");
  return u;
}

export async function notify(db: SupabaseClient, profileId: string, title: string, body: string, link: string) {
  await db.from("notifications").insert({ profile_id: profileId, title, body, link });
}
export async function audit(db: SupabaseClient, actor: string, action: string, entityType: string, entityId: string, details: Record<string, unknown> = {}) {
  await db.from("audit_logs").insert({ actor_id: actor, action, entity_type: entityType, entity_id: entityId, details });
}
