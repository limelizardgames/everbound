"use client";
/**
 * Loads an adventurer's crafting record in the shape the character sheet's pages 3 and 4
 * expect (presentation/builder/sheet.js, opts.crafting). Owner or staff only (crafting_state).
 */
import { useEffect, useState } from "react";
import { sb } from "@/lib/supabase";

export type CraftingSheet = {
  professions: { key: string; skill: number; specialized: boolean }[];
  gathering: Record<string, number>;
  marks: { craft: string; tier: string; master: string; signature: string }[];
  recipes: { name: string; craft: string; skill: number; source: string; materials: string; effect: string }[];
  inventions: { name: string; craft: string; sharing: string; price: string; sold: number }[];
  licences: { name: string; craft: string; inventor: string }[];
};

type State = {
  professions: { key: string; skill: number; specialized: boolean }[];
  gathering: { key: string; level: number }[];
  marks: { master_id: string; master: string; profession: string; tier: string; place: string | null; signature: { name: string } | null }[];
};
type Recipe = { name: string; profession_key: string; required_level: number; kind: string; master_id: string | null;
  output: { description: string | null } | null; ingredients: { quantity: number; item: { name: string } }[] };

export async function loadCraftingSheet(characterId: string): Promise<CraftingSheet | null> {
  const [{ data: state, error }, { data: recipes }] = await Promise.all([
    sb().rpc("crafting_state", { p_character: characterId }),
    sb().from("recipes").select("name, profession_key, required_level, kind, master_id, output:items!recipes_output_item_id_fkey(description), ingredients:recipe_ingredients(quantity, item:items(name))")
      .eq("is_active", true).in("kind", ["guild", "signature"]).order("profession_key").order("required_level"),
  ]);
  if (error || !state) return null;
  const s = state as unknown as State;
  const skill = new Map(s.professions.map((p) => [p.key, p]));
  const masters = new Map(s.marks.map((m) => [m.master_id, m]));
  const known = ((recipes ?? []) as unknown as Recipe[]).filter((r) => r.kind === "signature"
    ? !!r.master_id && masters.has(r.master_id)
    : r.required_level >= 4 && (skill.get(r.profession_key)?.skill ?? 0) >= r.required_level);
  return {
    professions: s.professions.map((p) => ({ key: p.key, skill: p.skill, specialized: p.specialized })),
    gathering: Object.fromEntries(s.gathering.map((g) => [g.key, g.level])),
    marks: s.marks.map((m) => ({ craft: m.profession, tier: m.tier === "master" ? "Master" : "Journeyman", master: [m.master, m.place].filter(Boolean).join(", "), signature: m.signature?.name ?? "" })),
    recipes: known.map((r) => ({
      name: r.name, craft: r.profession_key, skill: r.required_level,
      source: r.kind === "signature" ? `Signature: ${masters.get(r.master_id!)?.master ?? ""}` : "Guild",
      materials: r.ingredients.map((g) => `${g.quantity} ${g.item.name}`).join(", "),
      effect: r.output?.description ?? "",
    })),
    inventions: [],
    licences: [],
  };
}

/** Returns undefined while loading or when the reader can't see it, so the sheet shows write-in blanks. */
export function useCraftingSheet(characterId?: string | null) {
  const [sheet, setSheet] = useState<CraftingSheet>();
  useEffect(() => {
    let live = true;
    if (characterId) loadCraftingSheet(characterId).then((s) => { if (live && s) setSheet(s); }, () => undefined);
    return () => { live = false; };
  }, [characterId]);
  return sheet;
}
