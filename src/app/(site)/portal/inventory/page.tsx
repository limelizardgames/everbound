"use client";
import Link from "next/link";
import { sb, must } from "@/lib/supabase";
import { useViewer } from "@/lib/viewer";
import { useData } from "@/lib/useData";
import { useAct } from "@/lib/toast";
import { applyRune, repairItem, salvageItem } from "@/lib/actions";
import { Empty, PageHeader, StatusPill } from "@/components/ui";
import { SubmitButton } from "@/components/SubmitButton";
import { Loading, useTitle } from "@/components/Guard";
import { shortDate } from "@/lib/format";

type Row = { quantity: number; item: { id: string; name: string; description: string; rarity: string; item_type: string; gear_slot: string | null; rune_property: string | null; rune_slots: string[] | null } };
type Piece = { id: string; rarity: string; durability: number; max_durability: number; properties: string[]; maker_name: string | null; created_at: string;
  item: { id: string; name: string; description: string | null; gear_slot: string; built_in: string | null; repair_profession: string | null; recipe_by: string | null } };
type L = { id: number; resource: string; amount: number; reason: string; created_at: string };

const GEAR = ["weapon", "focus", "armor", "shield", "trinket"];
const SLOTS: Record<string, (r: string) => number> = {
  shield: (r) => (["uncommon", "rare", "epic", "legendary"].includes(r) ? 1 : 0),
  armor: (r) => (["rare", "epic", "legendary"].includes(r) ? 1 : 0),
  weapon: (r) => (["epic", "legendary"].includes(r) ? 1 : 0),
  focus: (r) => (["epic", "legendary"].includes(r) ? 1 : 0),
};
const REPAIR_MAT: Record<string, string> = { blacksmithing: "Iron Ingot", leatherworking: "Cured Leather", tailoring: "Linen", artificing: "Glimmer Dust" };
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export default function Inventory() {
  useTitle("Inventory");
  const { viewer, refresh } = useViewer();
  const act = useAct();
  const cid = viewer?.character?.id;
  const { data, reload } = useData(async () => {
    const [inv, pieces, ledger] = await Promise.all([
      must(sb().from("inventory_balances").select("quantity, item:items(id, name, description, rarity, item_type, gear_slot, rune_property, rune_slots)").eq("character_id", cid!)),
      must(sb().from("item_instances").select("id, rarity, durability, max_durability, properties, maker_name, created_at, item:items(id, name, description, gear_slot, built_in, repair_profession, recipe_by)").eq("character_id", cid!).eq("status", "held").order("created_at", { ascending: false })),
      must(sb().from("ledger_entries").select("id, resource, amount, reason, created_at").eq("character_id", cid!).order("created_at", { ascending: false }).limit(40)),
    ]);
    return { inv: inv as unknown as Row[], pieces: pieces as unknown as Piece[], ledger: ledger as L[] };
  }, [cid], !!cid);
  if (!viewer?.character) return <Empty title="Register an adventurer first" />;
  if (!data) return <Loading />;
  const after = { after: async () => { await reload(); await refresh(); } };
  const stack = data.inv.filter((r) => !(r.item.item_type === "gear" && r.item.gear_slot && GEAR.includes(r.item.gear_slot)));
  const runes = stack.filter((r) => r.item.rune_property);
  return (
    <div>
      <PageHeader eyebrow={`${viewer.character.name}'s satchel`} title="Inventory">
        Purse: <span className="font-display text-gold-light">{viewer.totals?.gold ?? 0} gold</span>. Every change is recorded in an immutable ledger below.
      </PageHeader>
      <p className="mb-4 flex flex-wrap gap-2"><Link href="/auction/" className="btn-arcane btn-sm">Auction Hall ▸</Link><Link href="/portal/workshop/" className="btn-ghost btn-sm">Workshop ▸</Link></p>

      <h2 className="heading mt-6 text-xl">Gear</h2>
      <p className="muted mb-3 text-sm">Each piece has its own rarity and durability. Cross off a point at the table on a natural 1, or when you&apos;re Downed or critically hit; at 0 it&apos;s Broken until repaired.</p>
      {data.pieces.length === 0 ? <Empty title="No gear yet">Buy it at the Arcane Exchange, win it at the table or forge it in the Workshop.</Empty> : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.pieces.map((p) => {
            const props = [p.item.built_in, ...p.properties].filter(Boolean) as string[];
            const empty = (SLOTS[p.item.gear_slot]?.(p.rarity) ?? 0) - p.properties.length;
            const fits = runes.filter((r) => r.item.rune_slots?.includes(p.item.gear_slot));
            return (
              <div key={p.id} className="panel flex flex-col">
                <div className="flex items-center justify-between"><span className="eyebrow">{p.item.gear_slot}</span><StatusPill status={p.rarity} /></div>
                <p className={`mt-2 font-display text-lg rarity-${p.rarity}`}>{p.item.name}</p>
                {props.length > 0 && <p className="text-sm text-gold-light">{props.join(" · ")}</p>}
                <p className="muted text-sm">{p.item.description}</p>
                <p className="mt-2 font-ui text-[13px] tracking-widest" aria-label={`Durability ${p.durability} of ${p.max_durability}`}>
                  <span className={p.durability === 0 ? "text-ember-light" : "text-parchment"}>{"■".repeat(p.durability)}</span><span className="text-parchment/30">{"□".repeat(p.max_durability - p.durability)}</span>
                  {p.durability === 0 && <span className="ml-2 text-ember-light">Broken</span>}
                </p>
                {(p.maker_name || p.item.recipe_by) && <p className="muted text-xs">{[p.maker_name && `Made by ${p.maker_name}`, p.item.recipe_by && `Recipe by ${p.item.recipe_by}`].filter(Boolean).join(" · ")}</p>}
                <div className="mt-auto flex flex-wrap gap-2 pt-3">
                  {p.durability < p.max_durability && <>
                    <form action={act(() => repairItem(viewer.character!.id, p.id, "guild"), after)}><SubmitButton className="btn-ghost btn-sm">Guild repair</SubmitButton></form>
                    {p.item.repair_profession && <form action={act(() => repairItem(viewer.character!.id, p.id, "craft"), after)}><SubmitButton className="btn-ghost btn-sm" confirm={`Repair it yourself for 1 ${REPAIR_MAT[p.item.repair_profession] ?? "material"}?`}>Repair myself</SubmitButton></form>}
                  </>}
                  {empty > 0 && fits.length > 0 && (
                    <form action={act((fd) => applyRune(viewer.character!.id, p.id, String(fd.get("rune"))), after)} className="flex gap-1">
                      <label className="sr-only" htmlFor={`rune-${p.id}`}>Rune</label>
                      <select id={`rune-${p.id}`} name="rune" className="input min-h-[32px] py-0.5 text-xs">{fits.map((r) => <option key={r.item.id} value={r.item.id}>{r.item.name}</option>)}</select>
                      <SubmitButton className="btn-arcane btn-sm">Carve</SubmitButton>
                    </form>
                  )}
                  {["uncommon", "rare", "epic"].includes(p.rarity) && (
                    <form action={act(() => salvageItem(viewer.character!.id, p.id), after)}><SubmitButton className="btn-danger btn-sm" confirm={`Salvage this ${cap(p.rarity)} ${p.item.name} into one ${cap(p.rarity)} Essence? The item is destroyed.`}>Salvage</SubmitButton></form>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <h2 className="heading mt-10 text-xl">Satchel</h2>
      {stack.length === 0 ? <Empty title="Your satchel is empty">Materials from errands, loot from quests and goods from the Arcane Exchange will appear here.</Empty> : (
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {stack.map((r) => (
            <div key={r.item.id} className="panel">
              <div className="flex items-center justify-between"><span className="eyebrow">{r.item.item_type}</span><StatusPill status={r.item.rarity} /></div>
              <p className={`mt-2 font-display text-lg rarity-${r.item.rarity}`}>{r.item.name} <span className="hud-num text-parchment/60">×{r.quantity}</span></p>
              <p className="muted text-sm">{r.item.description}</p>
            </div>
          ))}
        </div>
      )}
      <h2 className="heading mt-10 text-xl">Ledger</h2>
      <div className="panel mt-3 overflow-x-auto p-0">
        <table className="table-eb">
          <thead><tr><th>Date</th><th>Resource</th><th>Reason</th><th className="text-right">Amount</th></tr></thead>
          <tbody>
            {data.ledger.map((l) => (
              <tr key={l.id}><td className="whitespace-nowrap">{shortDate(l.created_at)}</td><td className="uppercase">{l.resource}</td><td>{l.reason}</td>
                <td className={`text-right font-semibold ${l.amount < 0 ? "text-ember" : "text-forest-light"}`}>{l.amount > 0 ? "+" : ""}{l.amount}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
