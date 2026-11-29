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
const TEXT_RATES: Record<string, { in: number; out: number }> = {
  "gpt-5.4-nano": { in: 0.2, out: 1.25 },
  "gpt-5.4-mini": { in: 0.75, out: 4.5 },
};

// deno-lint-ignore no-explicit-any
export function imageCost(model: string, u: any): number {
  const r = IMAGE_RATES[model] ?? { text: 10, image: 10, out: 40 };
  if (!u) return 0.25; // no usage reported: assume a high-quality portrait
  const textIn = u.input_tokens_details?.text_tokens ?? 0;
  const imgIn = u.input_tokens_details?.image_tokens ?? Math.max(0, (u.input_tokens ?? 0) - textIn);
  return (textIn * r.text + imgIn * r.image + (u.output_tokens ?? 0) * r.out) / 1e6;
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
