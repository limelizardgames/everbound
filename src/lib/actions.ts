"use client";
/**
 * Every mutation in the site. These run in the browser with the signed-in user's
 * session; Postgres row-level security and SECURITY DEFINER functions decide what
 * is allowed, so nothing here is trusted.
 */
import { sb, must } from "@/lib/supabase";
import { absoluteUrl } from "@/lib/env";
import { safeNext, zonedToUtc } from "@/lib/format";
import type { ActionResult } from "@/lib/toast";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const num = (f: FormData, k: string) => {
  const v = Number(f.get(k));
  return Number.isFinite(v) ? Math.trunc(v) : 0;
};
async function rpc<T = unknown>(fn: string, args: Record<string, unknown>): Promise<T> {
  return must(sb().rpc(fn, args)) as Promise<T>;
}
async function uid() {
  const { data } = await sb().auth.getSession();
  if (!data.session) throw new Error("Please sign in first.");
  return data.session.user.id;
}
export function ageFrom(year: number, month: number) {
  const now = new Date();
  let age = now.getFullYear() - year;
  if (now.getMonth() + 1 < month) age -= 1;
  return age;
}
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

// ------------------------------------------------------------------ Auth
/** Accounts are only ever created from an unclaimed guild card (scan → this form). */
export async function signUpWithCard(fd: FormData): Promise<ActionResult> {
  const token = str(fd, "card_token");
  const next = "/portal/character/new/";
  const email = str(fd, "email");
  const password = String(fd.get("password") ?? "");
  const displayName = str(fd, "display_name");
  if (!token) throw new Error("Scan your guild card to create your account.");
  if (password.length < 8) throw new Error("Use a password of at least 8 characters.");
  if (displayName.length < 2 || displayName.length > 40) throw new Error("Display name must be 2–40 characters.");
  const birthYear = num(fd, "birth_year"), birthMonth = num(fd, "birth_month");
  if (!birthYear || !birthMonth) throw new Error("Please enter your birth month and year.");
  const { data: minRow } = await sb().from("admin_settings").select("value").eq("key", "min_age").maybeSingle();
  const minAge = Number(minRow?.value ?? 13);
  const age = ageFrom(birthYear, birthMonth);
  if (age < minAge) throw new Error(`Everbound is for ages ${minAge} and up. We'd love to see you when you're older!`);
  const guardian = fd.get("guardian_consent") === "on";
  if (age < 18 && !guardian) throw new Error("Players under 18 need a parent or guardian's permission. Please tick the box once they've agreed.");
  const card = (await sb().rpc("resolve_guild_card", { p_token: token })).data as { status: string } | null;
  if (!card || card.status !== "unassigned") throw new Error("This guild card has already been claimed. If it's yours, log in instead.");

  const { data, error } = await sb().auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName, age_attested: true, birth_year: birthYear, birth_month: birthMonth, guardian_consent: guardian, card_token: token },
      emailRedirectTo: absoluteUrl(`/auth/callback/?next=${encodeURIComponent(next)}`),
    },
  });
  if (error) {
    // The database refuses invalid cards/ages; GoTrue reports that generically.
    if (/database error/i.test(error.message)) throw new Error("This card could not be claimed. It may already be taken — ask a Guild Master.");
    if (/already registered/i.test(error.message)) throw new Error("That email already has an account. Log in instead.");
    throw new Error(error.message);
  }
  if (!data.session) return { ok: "Your card is now yours! Check your email to confirm your account, then log in to create your adventurer.", go: `/join/?next=${encodeURIComponent(next)}` };
  return { ok: "Welcome to the Guild! Your card is bound to you.", go: next };
}

export async function signIn(fd: FormData): Promise<ActionResult> {
  const next = safeNext(str(fd, "next"), "/portal/");
  const { error } = await sb().auth.signInWithPassword({ email: str(fd, "email"), password: String(fd.get("password") ?? "") });
  if (error) throw new Error("Those credentials were not recognised.");
  return { go: next };
}

export async function sendMagicLink(fd: FormData): Promise<ActionResult> {
  const next = safeNext(str(fd, "next"), "/portal/");
  const { error } = await sb().auth.signInWithOtp({
    email: str(fd, "email"),
    options: { shouldCreateUser: false, emailRedirectTo: absoluteUrl(`/auth/callback/?next=${encodeURIComponent(next)}`) },
  });
  if (error) throw new Error(error.message);
  return "A sign-in link is on its way to your inbox (open it in this browser).";
}

export async function signOut(): Promise<ActionResult> {
  await sb().auth.signOut();
  return { go: "/" };
}

// ------------------------------------------------------------------ Payments (Supabase Edge Function)
async function goToCheckout(kind: "reservation" | "order", id: string) {
  const { data, error } = await sb().functions.invoke("create-checkout", {
    body: { kind, id, success_url: absoluteUrl(kind === "order" ? "/portal/orders/" : "/portal/bookings/"), cancel_url: absoluteUrl(kind === "order" ? "/store/" : "/portal/bookings/") },
  });
  if (error || !data?.url) throw new Error("Online payment is unavailable right now. Ask a Guild Master to collect payment at the store.");
  window.location.href = data.url as string;
}

// ------------------------------------------------------------------ Bookings
export async function reserveSeat(sessionId: string, characterId: string): Promise<ActionResult> {
  const res = await rpc<{ reservation_id: string; status: string }>("reserve_seat", { p_session: sessionId, p_character: characterId });
  if (res.status === "pending_payment") {
    await goToCheckout("reservation", res.reservation_id);
    return "Taking you to secure checkout…";
  }
  return { ok: res.status === "waitlisted" ? "The table is full — you are on the waitlist." : "Quest accepted! Your seat is confirmed.", go: "/portal/bookings/" };
}

export async function payReservation(reservationId: string): Promise<ActionResult> {
  await goToCheckout("reservation", reservationId);
  return "Taking you to secure checkout…";
}

export async function cancelReservation(reservationId: string): Promise<ActionResult> {
  await rpc("cancel_reservation", { p_reservation: reservationId });
  return "Reservation canceled.";
}

// ------------------------------------------------------------------ Store
export async function orderProduct(fd: FormData): Promise<ActionResult> {
  const orderId = await rpc<string>("create_order", {
    p_items: [{ product_id: str(fd, "product_id"), quantity: num(fd, "quantity") || 1 }],
    p_fulfillment: "pickup",
  });
  const { data: mode } = await sb().from("admin_settings").select("value").eq("key", "store_payments").maybeSingle();
  if (mode?.value === "stripe") {
    await goToCheckout("order", orderId);
    return "Taking you to secure checkout…";
  }
  return { ok: "Order reserved — pay when you pick it up at the store.", go: "/portal/orders/" };
}

export async function buyWithGold(itemId: string, characterId: string): Promise<ActionResult> {
  const left = await rpc<number>("buy_with_gold", { p_item: itemId, p_character: characterId, p_quantity: 1 });
  return `Purchased! You have ${left} gold left.`;
}

// ------------------------------------------------------------------ Cards
export async function claimCard(token: string): Promise<ActionResult> {
  const cardNumber = await rpc<string>("claim_guild_card", { p_token: token });
  const { data: char } = await sb().from("characters").select("id").eq("is_active", true).maybeSingle();
  if (!char) return { ok: `Guild card ${cardNumber} is now bound to you. Register your adventurer!`, go: "/portal/character/new/" };
  return { ok: `Guild card ${cardNumber} is now bound to your account.`, go: "/portal/card/" };
}

export async function generateCards(fd: FormData): Promise<ActionResult> {
  const batch = str(fd, "batch") || `batch-${new Date().toISOString().slice(0, 10)}`;
  const names = str(fd, "names").split("\n").map((n) => n.trim()).filter(Boolean);
  const cards = await rpc<unknown[]>("generate_guild_cards", {
    p_count: names.length || num(fd, "count"), p_batch: batch, p_tier: str(fd, "tier") || "standard", p_names: names.length ? names : null,
  });
  return { ok: `Forged ${cards.length} cards in batch "${batch}".`, go: `/gm/cards/?batch=${encodeURIComponent(batch)}` };
}

export async function assignCard(fd: FormData): Promise<ActionResult> {
  const cardNumber = str(fd, "card_number").toUpperCase();
  const card = await must(sb().from("guild_cards").select("id").eq("card_number", cardNumber).maybeSingle());
  if (!card) throw new Error(`No card ${cardNumber}`);
  await rpc("assign_guild_card", { p_card: card.id, p_profile: str(fd, "profile_id") });
  return `${cardNumber} assigned.`;
}

export async function deactivateCard(cardId: string): Promise<ActionResult> {
  await rpc("deactivate_guild_card", { p_card: cardId, p_reason: "Voided by staff" });
  return "Card voided.";
}

export async function replaceCard(fd: FormData): Promise<ActionResult> {
  const card = await rpc<{ card_number: string }>("replace_guild_card", {
    p_card: str(fd, "card_id"), p_reason: str(fd, "reason") || "Lost card", p_tier: str(fd, "tier") || null,
  });
  return { ok: `Replacement ${card.card_number} issued — print it from the replacement batch.`, go: "/gm/cards/?batch=replacement" };
}

// ------------------------------------------------------------------ Characters & account
export async function createCharacter(fd: FormData, attributeKeys: string[]): Promise<ActionResult> {
  const attrs: Record<string, number> = {};
  for (const k of attributeKeys) attrs[k] = num(fd, `attr_${k}`);
  await rpc("create_character", {
    p_name: str(fd, "name"), p_species: str(fd, "species"), p_class: str(fd, "class"), p_pronouns: str(fd, "pronouns"),
    p_backstory: str(fd, "backstory"), p_attributes: attrs, p_is_public: fd.get("is_public") === "on",
  });
  return { ok: "Welcome to the Guild, adventurer. Your legend begins here.", go: "/portal/" };
}

export async function updateCharacter(fd: FormData, characterId: string): Promise<ActionResult> {
  const me = await uid();
  const patch: Record<string, unknown> = {
    name: str(fd, "name"), pronouns: str(fd, "pronouns") || null, backstory: str(fd, "backstory") || null, is_public: fd.get("is_public") === "on",
  };
  const file = fd.get("portrait");
  if (file instanceof File && file.size > 0) {
    if (file.size > 2 * 1024 * 1024) throw new Error("Portrait must be under 2 MB.");
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) throw new Error("Use a PNG, JPEG or WebP image.");
    const path = `${me}/${characterId}-${Date.now()}.${file.type.split("/")[1]}`;
    const { error } = await sb().storage.from("portraits").upload(path, file, { contentType: file.type, upsert: true });
    if (error) throw new Error("Upload failed: " + error.message);
    patch.portrait_url = sb().storage.from("portraits").getPublicUrl(path).data.publicUrl;
  }
  await must(sb().from("characters").update(patch).eq("id", characterId));
  return "Character sheet updated.";
}

export async function updateSettings(fd: FormData): Promise<ActionResult> {
  const me = await uid();
  const patch: Record<string, unknown> = { display_name: str(fd, "display_name"), show_on_leaderboards: fd.get("show_on_leaderboards") === "on" };
  if (fd.has("birth_year")) {
    patch.birth_year = num(fd, "birth_year");
    patch.birth_month = num(fd, "birth_month");
    patch.guardian_consent = fd.get("guardian_consent") === "on";
    if (!patch.birth_year || !patch.birth_month) throw new Error("Please enter your birth month and year.");
  }
  await must(sb().from("profiles").update(patch).eq("id", me));
  return "Settings saved.";
}

export async function markAllRead(): Promise<ActionResult> {
  const me = await uid();
  await must(sb().from("notifications").update({ read_at: new Date().toISOString() }).eq("profile_id", me).is("read_at", null));
}

export async function registerForRaid(fd: FormData, characterId: string): Promise<ActionResult> {
  const status = await rpc<string>("register_for_raid", { p_raid: str(fd, "raid_id"), p_character: characterId, p_window: str(fd, "window") || null, p_side: str(fd, "side") || null });
  return status === "waitlisted" ? "The raid is full — you are on the waitlist." : "You have answered the call!";
}

// ------------------------------------------------------------------ GM: quests
export async function saveQuestTemplate(fd: FormData): Promise<ActionResult> {
  const me = await uid();
  const id = str(fd, "id");
  const title = str(fd, "title");
  const row = {
    title,
    slug: str(fd, "slug") || slugify(title),
    quest_type: str(fd, "quest_type") || "standard",
    summary: str(fd, "summary"),
    description: str(fd, "description"),
    rank_min: str(fd, "rank_min") || "F",
    rank_max: str(fd, "rank_max") || "SS",
    difficulty: str(fd, "difficulty") || "moderate",
    suggested_level: num(fd, "suggested_level") || 1,
    party_min: num(fd, "party_min") || 3,
    party_max: num(fd, "party_max") || 5,
    est_minutes: num(fd, "est_minutes") || 180,
    location_id: str(fd, "location_id") || null,
    reward_preview: str(fd, "reward_preview") || null,
    content_advisories: str(fd, "content_advisories").split(",").map((s) => s.trim()).filter(Boolean),
    min_age: num(fd, "min_age") || null,
    pvp_mode: str(fd, "pvp_mode") || null,
  };
  let templateId = id;
  if (id) await must(sb().from("quest_templates").update(row).eq("id", id));
  else templateId = (await must(sb().from("quest_templates").insert({ ...row, created_by: me }).select("id").single()))!.id;
  await must(sb().from("quest_template_secrets").upsert({
    template_id: templateId, gm_notes: str(fd, "gm_notes") || null, npcs: str(fd, "npcs") || null,
    encounter_notes: str(fd, "encounter_notes") || null, consequence_hooks: str(fd, "consequence_hooks") || null,
  }));
  const objectives = str(fd, "objectives").split("\n").map((l) => l.trim()).filter(Boolean);
  await must(sb().from("quest_objectives").delete().eq("template_id", templateId));
  if (objectives.length) {
    await must(sb().from("quest_objectives").insert(objectives.map((o, i) => ({
      template_id: templateId, sort: i, description: o.replace(/^\[secret\]\s*/i, ""), is_secret: /^\[secret\]/i.test(o),
    }))));
  }
  return { ok: id ? "Quest saved." : "Quest drafted. A Senior GM can publish it.", go: `/gm/quest/?id=${templateId}` };
}

export async function setTemplateStatus(id: string, status: string): Promise<ActionResult> {
  await must(sb().from("quest_templates").update({ status }).eq("id", id));
  return `Quest is now ${status}.`;
}

// ------------------------------------------------------------------ GM: sessions
export async function scheduleSession(fd: FormData): Promise<ActionResult> {
  const me = await uid();
  const startsLocal = str(fd, "starts_at");
  if (!startsLocal) throw new Error("Choose a start time.");
  const starts = zonedToUtc(startsLocal);
  const hours = Number(fd.get("hours") || 3);
  const row = await must(sb().from("quest_sessions").insert({
    template_id: str(fd, "template_id"),
    starts_at: starts.toISOString(),
    ends_at: new Date(starts.getTime() + hours * 3600000).toISOString(),
    venue: str(fd, "venue") || "Partner Game Store",
    table_label: str(fd, "table_label") || null,
    capacity: num(fd, "capacity") || 5,
    price_cents: Math.round(Number(fd.get("price") || 0) * 100),
    gm_id: str(fd, "gm_id") || me,
    created_by: me,
  }).select("id").single());
  return { ok: "Session scheduled. A private party room was created in the Tavern.", go: `/gm/session/?id=${row!.id}` };
}

export async function updateSession(fd: FormData): Promise<ActionResult> {
  const patch: Record<string, unknown> = {
    capacity: num(fd, "capacity"), table_label: str(fd, "table_label") || null, gm_id: str(fd, "gm_id") || null, status: str(fd, "status"),
  };
  await must(sb().from("quest_sessions").update(patch).eq("id", str(fd, "id")));
  return "Session updated.";
}

export async function saveSessionNotes(fd: FormData): Promise<ActionResult> {
  const me = await uid();
  await must(sb().from("quest_session_notes").upsert({ session_id: str(fd, "id"), notes: str(fd, "notes"), updated_by: me, updated_at: new Date().toISOString() }));
  return "Notes saved.";
}

export async function updateLiveState(fd: FormData): Promise<ActionResult> {
  await rpc("gm_update_character_state", { p_reservation: str(fd, "reservation_id"), p_hp: num(fd, "hp"), p_conditions: str(fd, "conditions") || null });
  return "Table updated.";
}

export async function setPaymentStatus(reservationId: string, status: string): Promise<ActionResult> {
  await rpc("admin_set_payment_status", { p_reservation: reservationId, p_status: status });
  return "Payment status recorded.";
}

/** Item rows from the results form: drop blanks, and merge repeats of the same item into one line. */
function mergeItems(ids: string[], qtys: number[]): { item_id: string; quantity: number }[] {
  const out = new Map<string, number>();
  ids.forEach((id, i) => { if (id) out.set(id, (out.get(id) ?? 0) + Math.min(99, Math.max(1, Math.floor(qtys[i] || 1)))); });
  return [...out].map(([item_id, quantity]) => ({ item_id, quantity }));
}

export async function saveResults(fd: FormData, intent: "draft" | "submit"): Promise<ActionResult> {
  const id = str(fd, "session_id");
  const rewards = fd.getAll("character_id").map(String).map((cid) => ({
    character_id: cid,
    attended: fd.get(`attended_${cid}`) === "on",
    xp: num(fd, `xp_${cid}`),
    gold: num(fd, `gold_${cid}`),
    renown: num(fd, `renown_${cid}`),
    items: mergeItems(fd.getAll(`item_${cid}`).map(String), fd.getAll(`qty_${cid}`).map(Number)),
    achievements: fd.getAll(`ach_${cid}`).map(String).filter(Boolean),
    note: str(fd, `note_${cid}`),
  }));
  const flags = [0, 1, 2].map((i) => ({ key: str(fd, `flag_key_${i}`), delta: num(fd, `flag_delta_${i}`) })).filter((f) => f.key && f.delta !== 0);
  const locations = [0, 1, 2]
    .map((i) => {
      const [locId, expected] = str(fd, `loc_${i}`).split("|");
      return { location_id: locId, expected_status: expected || null, new_status: str(fd, `loc_status_${i}`) || null, discovered: fd.get(`loc_disc_${i}`) === "on" };
    })
    .filter((l) => l.location_id && (l.new_status || l.discovered));
  const title = str(fd, "chronicle_title");
  await rpc("gm_save_results", {
    p_session: id, p_summary: str(fd, "summary_public"), p_decisions: str(fd, "decisions"), p_rewards: rewards,
    p_world_changes: { flags, locations, chronicle: title ? { title, excerpt: str(fd, "chronicle_excerpt"), body: str(fd, "chronicle_body"), category: str(fd, "chronicle_category") || "adventure_outcome" } : null },
    p_submit: intent === "submit",
  });
  return intent === "submit" ? "Results submitted for approval." : "Draft saved.";
}

export async function approveResults(sessionId: string): Promise<ActionResult> {
  const res = await rpc<{ rewarded: number; world_conflicts: number }>("approve_session_results", { p_session: sessionId });
  return `Published! ${res.rewarded} adventurer(s) rewarded${res.world_conflicts ? `, ${res.world_conflicts} world change(s) need review` : ""}.`;
}

export async function rejectResults(fd: FormData): Promise<ActionResult> {
  await rpc("reject_session_results", { p_session: str(fd, "session_id"), p_reason: str(fd, "reason") || "Needs changes" });
  return "Returned to the GM for changes.";
}

// ------------------------------------------------------------------ GM: world
export async function setLocation(fd: FormData): Promise<ActionResult> {
  const r = await rpc<string>("set_location_status", {
    p_location: str(fd, "location_id"), p_new: str(fd, "status"), p_reason: str(fd, "reason") || null,
    p_expected: str(fd, "expected") || null, p_discovered: fd.get("discovered") === "on",
  });
  return r === "conflict" ? "Another table changed this location first — parked for review." : "Location updated.";
}

export async function saveLocationLore(fd: FormData): Promise<ActionResult> {
  await must(sb().from("locations").update({
    summary: str(fd, "summary") || null, lore: str(fd, "lore") || null, threat: str(fd, "threat") || null, discovered_by: str(fd, "discovered_by") || null,
  }).eq("id", str(fd, "location_id")));
  return "Lore saved.";
}

export async function adjustFlag(fd: FormData): Promise<ActionResult> {
  const v = await rpc<number>("adjust_world_flag", { p_key: str(fd, "key"), p_delta: num(fd, "delta"), p_reason: str(fd, "reason") || null });
  return `World flag now ${v}. Raid conditions were re-evaluated.`;
}

export async function createFlag(fd: FormData): Promise<ActionResult> {
  await must(sb().from("world_flags").insert({
    key: str(fd, "key").toLowerCase().replace(/[^a-z0-9_]+/g, "_"), label: str(fd, "label"), value: 0, is_public: fd.get("is_public") === "on",
  }));
  return "Flag created.";
}

export async function resolveConflict(eventId: string, apply: boolean): Promise<ActionResult> {
  await rpc("resolve_world_conflict", { p_event: eventId, p_apply: apply });
  return "Conflict resolved.";
}

export async function publishChronicle(fd: FormData, intent: "publish" | "draft"): Promise<ActionResult> {
  const me = await uid();
  const title = str(fd, "title");
  const publish = intent === "publish";
  await must(sb().from("chronicle_posts").insert({
    slug: `${slugify(title)}-${Date.now().toString(36)}`, title, category: str(fd, "category"), excerpt: str(fd, "excerpt"), body: str(fd, "body"),
    location_id: str(fd, "location_id") || null, is_featured: fd.get("is_featured") === "on",
    published: publish, published_at: publish ? new Date().toISOString() : null, author_id: me,
  }));
  return publish ? "Published to the Chronicle." : "Draft saved.";
}

export async function toggleChronicle(id: string, publish: boolean): Promise<ActionResult> {
  await must(sb().from("chronicle_posts").update({ published: publish, published_at: publish ? new Date().toISOString() : null }).eq("id", id));
  return publish ? "Published." : "Unpublished.";
}

// ------------------------------------------------------------------ Allegiances & PvP
export async function pledgeAllegiance(characterId: string, factionId: string): Promise<ActionResult> {
  return rpc<string>("pledge_allegiance", { p_character: characterId, p_faction: factionId });
}
export async function setPvpOptIn(characterId: string, on: boolean): Promise<ActionResult> {
  return rpc<string>("set_pvp_opt_in", { p_character: characterId, p_on: on });
}
export async function gmSetAllegiance(fd: FormData): Promise<ActionResult> {
  return rpc<string>("gm_set_allegiance", { p_character: str(fd, "character_id"), p_faction: str(fd, "faction_id"), p_reason: str(fd, "reason") });
}

// ------------------------------------------------------------------ Admin: names & lore
const FACTION_COLORS = ["gold", "ember", "arcane", "epic", "green"];
export async function saveFaction(fd: FormData): Promise<ActionResult> {
  const name = str(fd, "name"), motto = str(fd, "motto"), description = str(fd, "description");
  if (name.length < 3 || name.length > 60) throw new Error("Give the allegiance a name of 3 to 60 characters.");
  if (!motto || motto.length > 40) throw new Error("Give it a motto of up to 40 characters.");
  if (!description || description.length > 300) throw new Error("Give it a description of up to 300 characters.");
  const color = FACTION_COLORS.includes(str(fd, "color")) ? str(fd, "color") : "gold";
  await must(sb().from("factions").update({ name, motto, description, color }).eq("id", str(fd, "faction_id")));
  return `${name} saved.`;
}
export async function saveOaths(fd: FormData): Promise<ActionResult> {
  const oaths = Array.from({ length: 10 }, (_, i) => ({ oath: str(fd, `oath_${i}`), plain: str(fd, `plain_${i}`) }));
  const bad = oaths.findIndex((o) => !o.oath || o.oath.length > 120 || o.plain.length > 140);
  if (bad >= 0) throw new Error(`Oath ${bad + 1} needs wording (up to 120 characters; meaning up to 140).`);
  await must(sb().from("admin_settings").upsert({ key: "guild_oaths", value: oaths, description: "The Ten Oaths shown on the Code of Conduct and Guild Handbook", updated_at: new Date().toISOString() }));
  return "The Ten Oaths are saved. They show on the site straight away.";
}
export async function resetOaths(): Promise<ActionResult> {
  await must(sb().from("admin_settings").delete().eq("key", "guild_oaths"));
  return "The Ten Oaths are back to their original wording.";
}

// ------------------------------------------------------------------ GM: raids
export async function setRaidState(raidId: string, state: string, override = false): Promise<ActionResult> {
  await rpc("set_raid_state", { p_raid: raidId, p_state: state, p_override: override });
  return "Raid state updated.";
}

export async function toggleRaidPause(raidId: string, paused: boolean): Promise<ActionResult> {
  await rpc("set_raid_paused", { p_raid: raidId, p_paused: paused });
  return paused ? "Raid paused." : "Raid resumed.";
}

export async function updateRaid(fd: FormData): Promise<ActionResult> {
  const starts = str(fd, "starts_at");
  await must(sb().from("raids").update({
    foreshadow_text: str(fd, "foreshadow_text") || null, reveal_text: str(fd, "reveal_text") || null,
    capacity: num(fd, "capacity") || null, min_rank: str(fd, "min_rank") || null,
    starts_at: starts ? zonedToUtc(starts).toISOString() : null, conditions_public: fd.get("conditions_public") === "on",
    two_sided: fd.get("two_sided") === "on",
    updated_at: new Date().toISOString(),
  }).eq("id", str(fd, "raid_id")));
  return "Raid details saved.";
}

// ------------------------------------------------------------------ Admin: people, moderation, settings
export async function setRole(fd: FormData): Promise<ActionResult> {
  await rpc("set_user_role", { p_profile: str(fd, "profile_id"), p_role: str(fd, "role") });
  return "Role updated.";
}

export async function restrictUser(profileId: string, muteMinutes: number, ban: boolean | null): Promise<ActionResult> {
  await rpc("restrict_user", { p_profile: profileId, p_mute_minutes: muteMinutes, p_ban: ban });
  return "Restrictions updated.";
}

export async function adjustLedger(fd: FormData): Promise<ActionResult> {
  await rpc("admin_adjust_ledger", { p_character: str(fd, "character_id"), p_resource: str(fd, "resource"), p_amount: num(fd, "amount"), p_reason: str(fd, "reason") });
  return "Correction recorded in the ledger.";
}

export async function grantItem(fd: FormData): Promise<ActionResult> {
  await rpc("admin_grant_item", { p_character: str(fd, "character_id"), p_item: str(fd, "item_id"), p_quantity: num(fd, "quantity") || 1, p_reason: str(fd, "reason") || "Staff grant" });
  return "Inventory updated.";
}

export async function resolveReport(reportId: string, messageId: string, remove: boolean): Promise<ActionResult> {
  if (remove) {
    await rpc("moderate_message", { p_message: messageId, p_reason: "Report upheld" });
    return "Message removed.";
  }
  const me = await uid();
  await must(sb().from("message_reports").update({ status: "dismissed", resolved_by: me, resolved_at: new Date().toISOString() }).eq("id", reportId));
  return "Report dismissed.";
}

export async function saveSetting(fd: FormData): Promise<ActionResult> {
  const key = str(fd, "key");
  const raw = str(fd, "value");
  if (key === "builder_access" && raw !== "staff" && raw !== "everyone") throw new Error("Choose staff or everyone.");
  if (key === "portrait_daily_limit" && (!raw || !Number.isSafeInteger(Number(raw)) || Number(raw) < 0)) {
    throw new Error("The portrait daily limit must be a nonnegative whole number.");
  }
  if (key === "portrait_monthly_budget_usd" && (!raw || !Number.isFinite(Number(raw)) || Number(raw) < 0)) {
    throw new Error("The monthly portrait budget must be a nonnegative amount.");
  }
  const value = ["portrait_daily_limit", "portrait_monthly_budget_usd", "chat_retention_days", "min_age", "gm_max_suspension_days", "suspension_response_hours", "allegiance_cooldown_days"].includes(key) ? Number(raw) : key === "season_start" ? new Date(raw).toISOString() : raw;
  await must(sb().from("admin_settings").upsert({ key, value, updated_at: new Date().toISOString() }));
  return "Setting saved.";
}

export async function updateOrderFulfillment(fd: FormData): Promise<ActionResult> {
  await must(sb().from("orders").update({ fulfillment_status: str(fd, "fulfillment_status"), updated_at: new Date().toISOString() }).eq("id", str(fd, "order_id")));
  return "Order updated.";
}

// ------------------------------------------------------------------ Auction Hall
export async function createAuction(fd: FormData, characterId: string): Promise<ActionResult> {
  const buyNow = num(fd, "buy_now");
  await rpc("create_auction", {
    p_character: characterId, p_item: str(fd, "item_id"), p_quantity: num(fd, "quantity") || 1,
    p_start_price: num(fd, "start_price"), p_buy_now: buyNow > 0 ? buyNow : null, p_hours: num(fd, "hours") || 24,
  });
  return "Listed in the Auction Hall. Your item is held in escrow until it sells or the auction ends.";
}

export async function placeBid(auctionId: string, characterId: string, amount: number): Promise<ActionResult> {
  const res = await rpc<{ result: string; price: number }>("place_bid", { p_auction: auctionId, p_character: characterId, p_amount: amount });
  return res.result === "bought" ? `Purchased for ${res.price} gold! Check your satchel.` : `Bid placed: ${res.price} gold is held until you win or are outbid.`;
}

export async function cancelAuction(auctionId: string, reason?: string): Promise<ActionResult> {
  await rpc("cancel_auction", { p_auction: auctionId, p_reason: reason ?? null });
  return "Listing canceled. The item was returned.";
}

// ------------------------------------------------------------------ Guild Errands & Professions
type Reward = { item: string; quantity: number; rarity: string };
const lootText = (r: Reward[]) => (r.length ? r.map((x) => `${x.quantity}× ${x.item}`).join(", ") : "nothing this time");

export async function startExpedition(characterId: string, errandId: string): Promise<ActionResult> {
  await rpc("start_expedition", { p_character: characterId, p_errand: errandId });
  return "Your adventurer has set out. Come back when the timer runs out to collect the haul.";
}

export async function claimExpedition(runId: string): Promise<ActionResult> {
  const r = await rpc<Reward[]>("claim_expedition", { p_run: runId });
  return `Expedition complete! You gathered ${lootText(r)}.`;
}

export async function abandonExpedition(runId: string): Promise<ActionResult> {
  await rpc("abandon_expedition", { p_run: runId });
  return "Expedition recalled.";
}

export async function solveRiddle(characterId: string, errandId: string, answer: string): Promise<ActionResult> {
  const r = await rpc<{ correct: boolean; attempts_left?: number; rewards?: Reward[] }>("solve_riddle", { p_character: characterId, p_errand: errandId, p_answer: answer });
  if (!r.correct) throw new Error(`Not quite. ${r.attempts_left ?? 0} guess${r.attempts_left === 1 ? "" : "es"} left today.`);
  return `Correct! You earned ${lootText(r.rewards ?? [])}.`;
}

// ------------------------------------------------------------------ Professions, masters and crafting
type CraftResult = { item: string; quantity: number; xp_gained?: number; skill?: number; leveled_up?: boolean; rarity?: string; properties?: string[]; timed?: boolean; ready_at?: string; job?: string };
const rarityWord = (r?: string) => (r ? r[0].toUpperCase() + r.slice(1) : "");
const craftText = (r: CraftResult) =>
  r.timed ? `${r.item} is on your bench. Come back at ${new Date(r.ready_at!).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} to see how it turned out.`
  : `Crafted ${r.quantity > 1 ? `${r.quantity}× ` : ""}${r.rarity ? `a ${rarityWord(r.rarity)} ` : ""}${r.item}${r.properties?.length ? ` (${r.properties.join(", ")})` : ""} (+${r.xp_gained ?? 0} skill).${r.leveled_up ? ` Skill up! You are now at skill ${r.skill}.` : ""}`;

export async function chooseSpecialization(characterId: string, key: string): Promise<ActionResult> {
  await rpc("choose_specialization", { p_character: characterId, p_profession: key });
  return "Specialization chosen. Find a Journeyman master to go past skill 3.";
}

export async function swapSpecialization(characterId: string, next: string, old: string): Promise<ActionResult> {
  const r = await rpc<{ fee: number; free: boolean }>("swap_specialization", { p_character: characterId, p_new: next, p_old: old });
  return r.free ? "Specialization swapped. That was your free swap this season." : `Specialization swapped for ${r.fee} gold.`;
}

export async function craftRecipe(characterId: string, recipeId: string, times: number, output?: string | null, catalyst?: string | null): Promise<ActionResult> {
  const r = await rpc<CraftResult>("craft", { p_character: characterId, p_recipe: recipeId, p_times: times, p_output: output || null, p_catalyst: catalyst || null });
  return craftText(r);
}

export async function collectCraft(jobId: string): Promise<ActionResult> {
  return craftText(await rpc<CraftResult>("collect_craft", { p_job: jobId }));
}

export async function cancelCraft(jobId: string): Promise<ActionResult> {
  await rpc("cancel_craft", { p_job: jobId });
  return "Craft canceled. Your materials are back in your satchel; the workshop fee is not refunded.";
}

export async function pushTheForge(jobId: string): Promise<ActionResult> {
  const r = await rpc<{ ruined: boolean; rarity?: string; was?: string; properties?: string[] }>("push_the_forge", { p_job: jobId });
  if (r.ruined) return "The forge flared and the piece was ruined. That's the risk of pushing.";
  return r.rarity === r.was ? `You pushed the forge: still ${rarityWord(r.rarity)}.` : `You pushed the forge: now ${rarityWord(r.rarity)}${r.properties?.length ? ` (${r.properties.join(", ")})` : ""}!`;
}

export async function startJourney(characterId: string, masterId: string): Promise<ActionResult> {
  await rpc("start_journey", { p_character: characterId, p_master: masterId });
  return "Your adventurer is on the road to the master. Come back when they arrive.";
}

export async function finishJourney(journeyId: string): Promise<ActionResult> {
  const r = await rpc<{ master: string; tier: string; signature: string | null }>("finish_journey", { p_journey: journeyId });
  return `${r.master} gave you their ${r.tier === "master" ? "Master" : "Journeyman"} mark${r.signature ? ` and taught you ${r.signature}` : ""}.`;
}

export async function cancelJourney(journeyId: string): Promise<ActionResult> {
  await rpc("cancel_journey", { p_journey: journeyId });
  return "Journey called off. The materials are back; the fee is not refunded.";
}

export async function gmRecordMark(characterId: string, masterId: string): Promise<ActionResult> {
  await rpc("gm_record_mark", { p_character: characterId, p_master: masterId });
  return "Mark recorded.";
}

export async function salvageItem(characterId: string, instanceId: string): Promise<ActionResult> {
  const essence = await rpc<string>("salvage_item", { p_character: characterId, p_instance: instanceId });
  return `Salvaged into 1 ${essence}.`;
}

export async function repairItem(characterId: string, instanceId: string, method: "guild" | "craft"): Promise<ActionResult> {
  return `${await rpc<string>("repair_item", { p_character: characterId, p_instance: instanceId, p_method: method })}.`;
}

export async function applyRune(characterId: string, instanceId: string, runeId: string): Promise<ActionResult> {
  return `Carved in: ${await rpc<string>("apply_rune", { p_character: characterId, p_instance: instanceId, p_rune: runeId })}.`;
}

// ------------------------------------------------------------------ Recipe Workshop: inventions and licences
export type InventionInput = {
  characterId: string; profession: string; name: string; kind: "gear" | "consumable" | "food"; level: number;
  base: string | null; property: string | null; effect: Record<string, unknown> | null; materials: { item_id: string; quantity: number }[]; story: string; special: boolean;
};
export async function proposeInvention(v: InventionInput): Promise<ActionResult> {
  const r = await rpc<{ rediscovery: boolean; inventor?: string; flagged: boolean; reason?: string }>("propose_invention", {
    p_character: v.characterId, p_profession: v.profession, p_name: v.name, p_kind: v.kind, p_level: v.level, p_base: v.base, p_property: v.property,
    p_effect: v.effect, p_materials: v.materials, p_story: v.story, p_special: v.special,
  });
  if (r.rediscovery) return `You've worked out ${r.inventor}'s recipe on your own. Make the trial craft to learn it (it fails on 1–40). The item will still say Recipe by ${r.inventor}.`;
  return r.flagged ? `Proposal saved as a special case (${r.reason}). A Senior GM will decide after your trial craft.` : "Inside the budget. Make the trial craft when you have the materials.";
}
export async function inventionTrial(id: string): Promise<ActionResult> {
  const r = await rpc<{ success: boolean; roll: number; fail_on?: number; item?: string; rarity?: string; rediscovered?: boolean }>("invention_trial", { p_invention: id });
  if (!r.success) return `The experiment failed (rolled ${r.roll}; it fails on 1–${r.fail_on}). The materials are lost. Try again when you're ready.`;
  return r.rediscovered ? `Success! You now know the recipe and made your first ${r.item}.` : `Success! You made the first ${r.rarity ? `${r.rarity} ` : ""}${r.item}. A Senior GM will review the recipe, usually within a day or two.`;
}
export async function withdrawInvention(id: string): Promise<ActionResult> {
  await rpc("withdraw_invention", { p_invention: id });
  return "Invention withdrawn.";
}
export async function reviewInvention(id: string, approve: boolean, note: string | null, name: string | null): Promise<ActionResult> {
  await rpc("review_invention", { p_invention: id, p_approve: approve, p_note: note || null, p_name: name || null });
  return approve ? "Approved. The inventor has been told." : "Sent back with your note.";
}
export async function setRecipeSharing(recipeId: string, sharing: string, price: number): Promise<ActionResult> {
  await rpc("set_recipe_sharing", { p_recipe: recipeId, p_sharing: sharing, p_price: price });
  return sharing === "licence" ? `Licences on sale for ${price} gold in the Auction Hall.` : sharing === "free" ? "Your recipe is free for anyone to learn." : "Your recipe is yours alone again. Licences already sold keep working.";
}
export async function learnLicence(characterId: string, recipeId: string): Promise<ActionResult> {
  const r = await rpc<{ recipe: string; price: number }>("learn_licence", { p_character: characterId, p_recipe: recipeId });
  return `You learned ${r.recipe}${r.price ? ` for ${r.price} gold` : ""}. Find it in the Workshop.`;
}

export async function createInstanceAuction(fd: FormData, characterId: string): Promise<ActionResult> {
  const buyNow = num(fd, "buy_now");
  await rpc("create_instance_auction", {
    p_character: characterId, p_instance: str(fd, "instance_id"), p_start_price: num(fd, "start_price"),
    p_buy_now: buyNow > 0 ? buyNow : null, p_hours: num(fd, "hours") || 24,
  });
  return "Listed in the Auction Hall. The piece is held in escrow until it sells or the auction ends.";
}

export async function gmUseItem(reservationId: string, itemId: string): Promise<ActionResult> {
  const left = await rpc<number>("gm_use_item", { p_reservation: reservationId, p_item: itemId, p_quantity: 1 });
  return `Item used. ${left} left.`;
}

// ------------------------------------------------------------------ GM: errands & recipes
export async function saveErrand(fd: FormData): Promise<ActionResult> {
  const me = await uid();
  const kind = str(fd, "kind") === "riddle" ? "riddle" : "expedition";
  const title = str(fd, "title");
  const row = await must(sb().from("errands").insert({
    slug: `${slugify(title)}-${Date.now().toString(36)}`, title, kind, description: str(fd, "description"),
    location_id: str(fd, "location_id") || null, min_rank: str(fd, "min_rank") || "F",
    duration_minutes: kind === "expedition" ? Math.round(Number(fd.get("hours") || 2) * 60) : null,
    gold_reward: Math.min(num(fd, "gold"), 50), created_by: me,
    gathering_role: kind === "expedition" ? str(fd, "gathering_role") || null : null,
    bonus_item_id: kind === "expedition" ? str(fd, "bonus_item_id") || null : null,
    requires_discovery: fd.get("requires_discovery") === "on",
  }).select("id").single());
  const rewards = [0, 1, 2].map((i) => ({ item_id: str(fd, `item_${i}`), qty_min: num(fd, `min_${i}`) || 1, qty_max: num(fd, `max_${i}`) || num(fd, `min_${i}`) || 1, chance: Math.min(Math.max(Number(fd.get(`chance_${i}`) || 100), 1), 100) / 100 }))
    .filter((r) => r.item_id).map((r) => ({ ...r, errand_id: row!.id, qty_max: Math.max(r.qty_max, r.qty_min) }));
  if (rewards.length) await must(sb().from("errand_rewards").insert(rewards));
  if (kind === "riddle") {
    const answers = str(fd, "answers").split(",").map((a) => a.trim()).filter(Boolean);
    if (!answers.length) throw new Error("Add at least one accepted answer.");
    await must(sb().from("errand_secrets").insert({ errand_id: row!.id, answers }));
  }
  return kind === "riddle" ? "Riddle posted to the Errand Board." : "Expedition posted to the Errand Board.";
}

export async function toggleErrand(id: string, active: boolean): Promise<ActionResult> {
  await must(sb().from("errands").update({ is_active: active }).eq("id", id));
  return active ? "Errand is live." : "Errand hidden.";
}

export async function saveRecipe(fd: FormData): Promise<ActionResult> {
  const name = str(fd, "name");
  const row = await must(sb().from("recipes").insert({
    slug: `${slugify(name)}-${Date.now().toString(36)}`, name, profession_key: str(fd, "profession_key"),
    required_level: Math.min(Math.max(num(fd, "required_level"), 1), 10), output_item_id: str(fd, "output_item_id"),
    output_quantity: num(fd, "output_quantity") || 1, prof_xp: num(fd, "prof_xp") || 10, gold_cost: num(fd, "gold_cost"),
  }).select("id").single());
  const ings = [0, 1, 2, 3].map((i) => ({ recipe_id: row!.id, item_id: str(fd, `ing_${i}`), quantity: num(fd, `qty_${i}`) || 1 })).filter((x) => x.item_id);
  if (!ings.length) throw new Error("Add at least one ingredient.");
  await must(sb().from("recipe_ingredients").insert(ings));
  return "Recipe added to the Workshop.";
}

export async function toggleRecipe(id: string, active: boolean): Promise<ActionResult> {
  await must(sb().from("recipes").update({ is_active: active }).eq("id", id));
  return active ? "Recipe is live." : "Recipe hidden.";
}

// ------------------------------------------------------------------ Moderation: suspensions, bans, appeals
export async function suspendUser(fd: FormData): Promise<ActionResult> {
  const r = await rpc<{ until: string; bookings_flagged: number }>("suspend_user", { p_profile: str(fd, "profile_id"), p_days: num(fd, "days"), p_reason: str(fd, "reason") });
  return `Suspended until ${new Date(r.until).toLocaleDateString()}.${r.bookings_flagged ? ` ${r.bookings_flagged} booking(s) flagged for rescheduling.` : ""}`;
}

export async function banUser(fd: FormData): Promise<ActionResult> {
  const r = await rpc<{ bookings_flagged: number; card_retired: boolean }>("ban_user", { p_profile: str(fd, "profile_id"), p_reason: str(fd, "reason"), p_retire_card: fd.get("retire_card") === "on" });
  return `Account banned.${r.card_retired ? " Card retired." : ""}${r.bookings_flagged ? ` ${r.bookings_flagged} booking(s) must be canceled by the player.` : ""}`;
}

export async function liftRestriction(profileId: string, note?: string): Promise<ActionResult> {
  await rpc("lift_restriction", { p_profile: profileId, p_note: note ?? null });
  return "Restriction lifted.";
}

export async function muteUser(profileId: string, minutes: number): Promise<ActionResult> {
  await rpc("restrict_user", { p_profile: profileId, p_mute_minutes: minutes, p_ban: null });
  return minutes > 0 ? "Muted in the Tavern." : "Unmuted.";
}

export async function rescheduleBooking(reservationId: string, sessionId: string): Promise<ActionResult> {
  const status = await rpc<string>("reschedule_reservation", { p_reservation: reservationId, p_session: sessionId });
  return status === "waitlisted" ? "Moved — that session is full, so you're on its waitlist." : "Booking moved to the new session.";
}

export async function submitAppeal(fd: FormData): Promise<ActionResult> {
  await rpc("submit_appeal", { p_message: str(fd, "message") });
  return "Appeal sent. A different Guild Master will review it.";
}

export async function decideAppeal(fd: FormData, overturn: boolean): Promise<ActionResult> {
  await rpc("decide_appeal", { p_appeal: str(fd, "appeal_id"), p_overturn: overturn, p_response: str(fd, "response") });
  return overturn ? "Appeal upheld for the player: restriction lifted." : "Appeal denied: restriction stands.";
}

export async function retireCard(cardId: string, reason: string): Promise<ActionResult> {
  await rpc("deactivate_guild_card", { p_card: cardId, p_reason: reason || "Retired by staff" });
  return "Card retired. It no longer works; the account is untouched.";
}
