"use client";

import Script from "next/script";
import { useEffect, useMemo, useRef, useState } from "react";
import { BASE_PATH } from "@/lib/env";
import { ALL_CONDITIONS, type LivePatch, type Play, type Sheet } from "@/lib/characterTypes";
import { useCraftingSheet, type CraftingSheet } from "@/lib/craftingSheet";

const BASE = `${BASE_PATH}/builder/app/`;
type Renderer = {
  CSS: string;
  setBase: (path: string) => void;
  render: (sheet: Sheet, play: Play, options: { portrait?: string | null; questions: string[]; interactive: boolean; crafting?: CraftingSheet }) => string;
};

let questionsPromise: Promise<string[]> | undefined;
function loadQuestions() {
  questionsPromise ??= fetch(`${BASE}rules-data.json`).then(async (response) => {
    if (!response.ok) throw new Error("Could not load the story questions.");
    const data = await response.json() as { backstory: { questions: string[] } };
    return data.backstory.questions;
  }).catch((error: unknown) => {
    questionsPromise = undefined;
    throw error;
  });
  return questionsPromise;
}

export function pipCount(current: number, index: number) {
  return current === index + 1 ? index : index + 1;
}

export function hasAbilityToken(ability: Sheet["bar"][number]) {
  // Match the shared renderer for class-tree entries without an explicit token flag.
  return ability.token || /once per fight|per session/i.test(ability.freq ?? "") || /once per fight/i.test(ability.slot);
}

function clickPatch(button: HTMLButtonElement, play: Play, sheet: Sheet): LivePatch | undefined {
  const { hp, token, cond, lb, pip } = button.dataset;
  if (hp === "-1" || hp === "1") return { hp_delta: Number(hp) };
  if (token !== undefined) {
    const ability = sheet.bar[Number(token)];
    if (ability && hasAbilityToken(ability)) return { token: Number(token) };
  }
  const condition = ALL_CONDITIONS.find((value) => value === cond);
  if (condition) return { condition };
  if (lb) {
    const [kind, index] = lb.split(":");
    const marks = play.lastBreath ?? { s: 0, f: 0 };
    if (kind === "s" || kind === "f") return { last_breath: { ...marks, [kind]: pipCount(marks[kind], Number(index)) } };
  }
  if (pip) {
    const [kind, index] = pip.split(":");
    if (kind === "recovery" && Number(index) < (sheet.recovery?.n ?? 0)) return { recovery_used: pipCount(play.recovery ?? 0, Number(index)) };
    if (kind === "breathers") return { breathers: pipCount(play.breathers ?? 0, Number(index)) };
  }
}

function printRecord(css: string, markup: string) {
  const frame = document.createElement("iframe");
  frame.title = "Printable Everbound character sheet";
  frame.style.cssText = "position:fixed;width:1px;height:1px;border:0;left:-10000px";
  frame.onload = async () => {
    const page = frame.contentWindow;
    if (!page) {
      frame.remove();
      return;
    }
    await page.document.fonts.ready;
    page.addEventListener("afterprint", () => frame.remove(), { once: true });
    page.focus();
    page.print();
  };
  frame.srcdoc = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Everbound character sheet</title><style>body{margin:0}${css}</style><body>${markup}</body></html>`;
  document.body.append(frame);
}

export function GuildRecord({ sheet, play, portrait, printable = false, onMark, busy = false, characterId }: {
  sheet: Sheet;
  play: Play;
  portrait?: string | null;
  printable?: boolean;
  onMark?: (patch: LivePatch) => void;
  busy?: boolean;
  /** When set, pages 3 and 4 (crafts and recipes) fill in from the Workshop. */
  characterId?: string | null;
}) {
  const [renderer, setRenderer] = useState<Renderer>();
  const [questions, setQuestions] = useState<string[]>();
  const [assetError, setAssetError] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const crafting = useCraftingSheet(characterId);

  useEffect(() => {
    let active = true;
    loadQuestions().then((items) => { if (active) setQuestions(items); }, () => { if (active) setAssetError(true); });
    return () => { active = false; };
  }, []);

  const markup = useMemo(() => {
    if (!renderer || !questions) return null;
    try {
      return { html: renderer.render(sheet, play, { portrait, questions, interactive: !!onMark, crafting }) };
    } catch {
      return { html: null };
    }
  }, [renderer, questions, sheet, play, portrait, onMark, crafting]);

  useEffect(() => {
    for (const button of body.current?.querySelectorAll("button") ?? []) {
      button.disabled = !onMark || busy || !clickPatch(button, play, sheet);
      if (button.dataset.pip) {
        const [kind, index] = button.dataset.pip.split(":");
        button.setAttribute("aria-label", `${kind === "recovery" ? "Recovery dice used" : "Breathers used"} ${Number(index) + 1}`);
      }
      if (button.dataset.token || button.dataset.cond || button.dataset.lb || button.dataset.pip) {
        button.setAttribute("aria-pressed", String(["used", "on"].some((name) => button.classList.contains(name))));
      }
    }
  }, [busy, markup, onMark, play, sheet]);

  return (
    <div className="min-w-0">
      <Script src={`${BASE}rules-engine.js`} strategy="afterInteractive" onError={() => setAssetError(true)} />
      <Script src={`${BASE}sheet.js`} strategy="afterInteractive" onError={() => setAssetError(true)} onReady={() => {
        const shared = (window as Window & { EverboundSheet?: Renderer }).EverboundSheet;
        if (!shared) return setAssetError(true);
        shared.setBase(BASE);
        setRenderer(shared);
      }} />
      {renderer && <style>{renderer.CSS}</style>}
      {assetError || markup?.html === null ? <p role="alert" className="text-sm text-ember-light">The character sheet could not be displayed. Reload the page to try again.</p>
        : !markup ? <p role="status" className="muted text-sm">Loading character sheet…</p>
        : <>
          {printable && renderer && <button className="btn-ghost mb-3 no-print" type="button" onClick={() => printRecord(renderer.CSS, markup.html!)}>Print official sheet</button>}
          <div ref={body} dangerouslySetInnerHTML={{ __html: markup.html }} onClick={(event) => {
            if (!onMark || busy || !(event.target instanceof Element)) return;
            const button = event.target.closest("button");
            if (!button || button.disabled) return;
            const patch = clickPatch(button, play, sheet);
            if (patch) onMark(patch);
          }} />
        </>}
    </div>
  );
}
