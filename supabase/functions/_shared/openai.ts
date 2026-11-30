// OpenAI calls for portraits and the appearance review. The key lives only in Supabase secrets.
import { fail } from "./ctx.ts";

const KEY = () => Deno.env.get("OPENAI_API_KEY") ?? "";

// USD per 1M tokens. Image models: GPT Image 2.5 / 2.6 standard rates. Unknown models use the highest
// rates listed so the monthly cap errs on the safe side. Update when OpenAI changes prices.
const IMAGE_RATES: Record<string, { text: number; image: number; out: number }> = {
  "gpt-image-2.5-sunburst": { text: 5, image: 8, out: 30 },
  "gpt-image-2.5-flare": { text: 5, image: 8, out: 30 },
  "gpt-image-2.6-sunburst": { text: 5, image: 8, out: 30 },
  "gpt-image-2.6-flare": { text: 5, image: 8, out: 30 },
  "gpt-image-2": { text: 5, image: 8, out: 30 },
  "gpt-image-1.5": { text: 5, image: 8, out: 32 },
};
const TEXT_RATES: Record<string, { in: number; out: number; cached?: number }> = {
  "gpt-5.4-nano": { in: 0.2, out: 1.25, cached: 0.02 },
  "gpt-5.4-mini": { in: 0.75, out: 4.5, cached: 0.075 },
  "gpt-6-luna": { in: 0.1, out: 0.5, cached: 0.01 },
  "gpt-6.1-sol": { in: 2, out: 10, cached: 0.1 },
  "gpt-6.2-sol": { in: 2, out: 10, cached: 0.1 },
};

// deno-lint-ignore no-explicit-any
export function imageCost(model: string, u: any): number {
  const r = IMAGE_RATES[model] ?? { text: 10, image: 10, out: 40 };
  if (!u) return 0.25; // no usage reported: assume a high-quality portrait
  const textIn = u.input_tokens_details?.text_tokens ?? 0;
  const imgIn = u.input_tokens_details?.image_tokens ?? Math.max(0, (u.input_tokens ?? 0) - textIn);
  return (textIn * r.text + imgIn * r.image + (u.output_tokens ?? 0) * r.out) / 1e6;
}
/** Cost of a Responses API call, counting cached reads (0.1x) and 30-minute cache writes (1.25x). */
// deno-lint-ignore no-explicit-any
export function responsesCost(model: string, u: any): number {
  const r = TEXT_RATES[model] ?? { in: 5, out: 30, cached: 0.5 };
  if (!u) return 0.02;
  const input = u.input_tokens ?? 0;
  const cached = u.input_tokens_details?.cached_tokens ?? 0;
  const written = u.input_tokens_details?.cache_write_tokens ?? 0;
  const plain = Math.max(0, input - cached - written);
  return (plain * r.in + cached * (r.cached ?? r.in / 10) + written * r.in * 1.25 + (u.output_tokens ?? 0) * r.out) / 1e6;
}

// deno-lint-ignore no-explicit-any
export function textCost(model: string, u: any): number {
  const r = TEXT_RATES[model] ?? { in: 5, out: 30 };
  if (!u) return 0.01;
  return ((u.prompt_tokens ?? u.input_tokens ?? 0) * r.in + (u.completion_tokens ?? u.output_tokens ?? 0) * r.out) / 1e6;
}

// deno-lint-ignore no-explicit-any
async function oaError(res: Response): Promise<never> {
  // deno-lint-ignore no-explicit-any
  let body: any = null;
  try { body = await res.json(); } catch { /* not JSON */ }
  const code = body?.error?.code ?? "";
  const msg = body?.error?.message ?? res.statusText;
  console.error("OpenAI error", res.status, code, msg);
  if (code === "moderation_blocked" || /safety|moderation/i.test(msg)) fail(400, "The painter couldn't paint that. Try different looks or a different custom request.");
  if (res.status === 401) fail(503, "The painter isn't set up yet (the OpenAI key is missing or wrong). Tell your GM.");
  if (res.status === 403 && /verif/i.test(msg)) fail(503, "The painter is waiting on OpenAI organization verification. Tell your GM.");
  if (res.status === 429) fail(429, "The painter is busy. Try again in a minute.");
  return fail(502, "The painter couldn't finish. Try again in a moment.");
}

/** Paints from a reference image. Returns base64 WebP and the usage block. */
export async function paintPortrait(opts: { model: string; prompt: string; quality: string; reference: Blob; user: string }) {
  if (!KEY()) fail(503, "The painter isn't set up yet (no OpenAI key). Tell your GM.");
  const form = new FormData();
  form.append("model", opts.model);
  form.append("prompt", opts.prompt);
  form.append("image[]", opts.reference, "reference.webp");
  form.append("size", "1024x1536");
  form.append("quality", opts.quality);
  form.append("background", "transparent");
  form.append("output_format", "webp");
  form.append("output_compression", "90");
  form.append("n", "1");
  form.append("safety_identifier", opts.user);
  const res = await fetch("https://api.openai.com/v1/images/edits", { method: "POST", headers: { Authorization: `Bearer ${KEY()}` }, body: form });
  if (!res.ok) await oaError(res);
  const out = await res.json();
  const b64 = out?.data?.[0]?.b64_json;
  if (!b64) fail(502, "The painter came back empty-handed. Try again.");
  return { b64: b64 as string, usage: out.usage ?? null };
}

/** One JSON reply from a small text model. */
export async function askJSON(opts: { model: string; prompt: string; user: string }) {
  if (!KEY()) fail(503, "The review isn't set up yet (no OpenAI key). Tell your GM.");
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: opts.model,
      messages: [{ role: "user", content: opts.prompt }],
      response_format: { type: "json_object" },
      max_completion_tokens: 1500,
      safety_identifier: opts.user,
    }),
  });
  if (!res.ok) await oaError(res);
  const out = await res.json();
  const text: string = out?.choices?.[0]?.message?.content ?? "";
  // deno-lint-ignore no-explicit-any
  let parsed: any = null;
  try { parsed = JSON.parse(text); } catch { parsed = JSON.parse((text.match(/\{[\s\S]*\}/) ?? ["{}"])[0]); }
  return { json: parsed, usage: out.usage ?? null };
}

export function b64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

/**
 * One structured reply from the Responses API. Blocks are sent as developer/user messages in order; the
 * ones marked cache get an explicit cache breakpoint (30 minutes), so the stable prefix is billed at 10%.
 * If the account or model rejects the caching options, it retries once with plain implicit caching.
 */
export async function askStructured(opts: {
  model: string; blocks: { role: "developer" | "user"; text: string; cache?: boolean }[]; schema: unknown; schemaName: string;
  maxOutput: number; user: string; cacheKey: string; reasoning?: string | null;
}) {
  if (!KEY()) fail(503, "The Co-GM isn't set up yet (no OpenAI key in Supabase secrets).");
  const build = (explicit: boolean, reasoning: boolean) => ({
    model: opts.model,
    input: opts.blocks.map((b) => ({
      role: b.role,
      content: [{ type: "input_text", text: b.text, ...(explicit && b.cache ? { prompt_cache_breakpoint: { mode: "explicit" } } : {}) }],
    })),
    text: { format: { type: "json_schema", name: opts.schemaName, schema: opts.schema, strict: true } },
    max_output_tokens: opts.maxOutput,
    prompt_cache_key: opts.cacheKey,
    ...(explicit ? { prompt_cache_options: { mode: "explicit", ttl: "30m" } } : {}),
    ...(reasoning && opts.reasoning ? { reasoning: { effort: opts.reasoning } } : {}),
    safety_identifier: opts.user,
    store: false,
  });
  const send = (body: unknown) => fetch("https://api.openai.com/v1/responses", {
    method: "POST", headers: { Authorization: `Bearer ${KEY()}`, "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  let res = await send(build(true, true));
  if (res.status === 400) {
    const msg = await res.clone().text();
    if (/prompt_cache|breakpoint|reasoning|unsupported|unknown parameter/i.test(msg)) res = await send(build(false, false));
  }
  if (!res.ok) {
    const body = await res.text();
    console.error("OpenAI error", res.status, body.slice(0, 500));
    if (res.status === 401) fail(503, "The Co-GM isn't set up yet (the OpenAI key is missing or wrong).");
    if (res.status === 429) fail(429, "The Co-GM is busy. Try again in a moment.");
    fail(502, "The Co-GM couldn't answer. Try again.");
  }
  const out = await res.json();
  // deno-lint-ignore no-explicit-any
  const text: string = out?.output_text ?? (out?.output ?? []).flatMap((o: any) => o?.content ?? []).find((c: any) => c?.type === "output_text")?.text ?? "";
  // deno-lint-ignore no-explicit-any
  let parsed: any = null;
  try { parsed = JSON.parse(text); } catch { try { parsed = JSON.parse((text.match(/\{[\s\S]*\}/) ?? ["{}"])[0]); } catch { parsed = null; } }
  return { json: parsed, usage: out?.usage ?? null, status: out?.status as string | undefined };
}
