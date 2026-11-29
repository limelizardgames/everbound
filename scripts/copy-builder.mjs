// Copies the character builder (presentation/builder/) to where the site and the Edge Functions use it.
//   public/builder/app/                    the builder page, its scripts, data and art (served at /builder/app/)
//   supabase/functions/_shared/builder/    ES-module copies of the rules engine, portrait prompts and data
// Both targets are git-ignored: edit presentation/builder/, then run `node scripts/copy-builder.mjs`
// (npm runs it automatically before `dev` and `build`; the functions deploy workflow runs it too).
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from "node:fs";

const SRC = "presentation/builder";
const WEB = "public/builder/app";
const FN = "supabase/functions/_shared/builder";

const web = ["index.html", "app.js", "rules-engine.js", "rules-data.json", "sheet.js", "portrait-prompt.js", "appearance-data.json"];
for (const f of web) if (!existsSync(`${SRC}/${f}`)) throw new Error(`missing ${SRC}/${f}`);

rmSync(WEB, { recursive: true, force: true });
mkdirSync(WEB, { recursive: true });
for (const f of web) cpSync(`${SRC}/${f}`, `${WEB}/${f}`);
cpSync(`${SRC}/art`, `${WEB}/art`, { recursive: true });
cpSync(`${SRC}/refs`, `${WEB}/refs`, { recursive: true });

// The engine and prompt module are UMD (browser global or CommonJS). Wrap them as ES modules for Deno.
const asModule = (file) => `// GENERATED from ${SRC}/${file} by scripts/copy-builder.mjs. Do not edit.\nconst module = { exports: {} };\n${readFileSync(`${SRC}/${file}`, "utf8")}\nexport default module.exports;\n`;
rmSync(FN, { recursive: true, force: true });
mkdirSync(FN, { recursive: true });
writeFileSync(`${FN}/rules-engine.mjs`, asModule("rules-engine.js"));
writeFileSync(`${FN}/portrait-prompt.mjs`, asModule("portrait-prompt.js"));
cpSync(`${SRC}/rules-data.json`, `${FN}/rules-data.json`);
cpSync(`${SRC}/appearance-data.json`, `${FN}/appearance-data.json`);

// Reference figures for portrait-generate, embedded so the function never has to fetch them over the web.
const crops = {};
for (const f of readdirSync(`${SRC}/refs/crops`).filter((x) => x.endsWith(".webp")).sort()) {
  crops[f] = readFileSync(`${SRC}/refs/crops/${f}`).toString("base64");
}
writeFileSync(`${FN}/crops.mjs`, `// GENERATED from ${SRC}/refs/crops by scripts/copy-builder.mjs. Do not edit.\nexport default ${JSON.stringify(crops)};\n`);

console.log(`builder copied to ${WEB} and ${FN}`);
