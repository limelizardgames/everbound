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
type Recipe = { id: string; name: string; profession_key: string; required_level: number; kind: string; master_id: string | null; inventor_name: string | null; inventor_character_id: string | null; sharing: string; licence_price: number;
  output: { description: string | null } | null; ingredients: { quantity: number; item: { name: string } }[] };

export async function loadCraftingSheet(characterId: string): Promise<CraftingSheet | null> {
  const [{ data: state, error }, { data: recipes }, { data: learned }, { data: lic }] = await Promise.all([
    sb().rpc("crafting_state", { p_character: characterId }),
    sb().from("recipes").select("id, name, profession_key, required_level, kind, master_id, inventor_name, inventor_character_id, sharing, licence_price, output:items!recipes_output_item_id_fkey(description), ingredients:recipe_ingredients(quantity, item:items(name))")
      .eq("is_active", true).in("kind", ["guild", "signature", "invented"]).order("profession_key").order("required_level"),
    sb().from("recipe_learners").select("recipe_id, via").eq("character_id", characterId),
    sb().rpc("get_licences"),
  ]);
  const via = new Map(((learned ?? []) as { recipe_id: string; via: string }[]).map((l) => [l.recipe_id, l.via]));
  const sold = new Map(((lic ?? []) as { recipe_id: string; learners: number }[]).map((l) => [l.recipe_id, l.learners]));
  if (error || !state) return null;
  const s = state as unknown as State;
  const skill = new Map(s.professions.map((p) => [p.key, p]));
  const masters = new Map(s.marks.map((m) => [m.master_id, m]));
  const all = (recipes ?? []) as unknown as Recipe[];
  const known = all.filter((r) => r.kind === "signature" ? !!r.master_id && masters.has(r.master_id)
    : r.kind === "invented" ? r.inventor_character_id === characterId || via.has(r.id)
    : r.required_level >= 4 && (skill.get(r.profession_key)?.skill ?? 0) >= r.required_level);
  const source = (r: Recipe) => r.kind === "signature" ? `Signature: ${masters.get(r.master_id!)?.master ?? ""}`
    : r.kind === "invented" ? (r.inventor_character_id === characterId ? "Invented" : via.get(r.id) === "rediscovered" ? `Rediscovered: ${r.inventor_name}` : `Licence: ${r.inventor_name}`)
    : "Guild";
  return {
    professions: s.professions.map((p) => ({ key: p.key, skill: p.skill, specialized: p.specialized })),
    gathering: Object.fromEntries(s.gathering.map((g) => [g.key, g.level])),
    marks: s.marks.map((m) => ({ craft: m.profession, tier: m.tier === "master" ? "Master" : "Journeyman", master: [m.master, m.place].filter(Boolean).join(", "), signature: m.signature?.name ?? "" })),
    recipes: known.map((r) => ({
      name: r.name, craft: r.profession_key, skill: r.required_level,
      source: source(r),
      materials: r.ingredients.map((g) => `${g.quantity} ${g.item.name}`).join(", "),
      effect: r.output?.description ?? "",
    })),
    inventions: all.filter((r) => r.kind === "invented" && r.inventor_character_id === characterId).map((r) => ({
      name: r.name, craft: r.profession_key, sharing: r.sharing === "licence" ? "Licence" : r.sharing === "free" ? "Free" : "Private",
      price: r.sharing === "licence" ? `${r.licence_price} gold` : "", sold: sold.get(r.id) ?? 0,
    })),
    // Licensed recipes are already in the recipe list (source "Licence: inventor"); the sheet adds this list to it.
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
