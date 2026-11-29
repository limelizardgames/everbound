"use client";
import { useState } from "react";
import Link from "next/link";
import { ClassIcon } from "@/components/ClassIcon";
import { Meter, SystemWindow } from "@/components/ui";

type Cls = { key: string; label: string; hp_base: number; role?: string };

/** Flavor for the EB-02 classes (Core Rules v0.2); unknown classes still render from rule-set data.
 *  stats = the builder's suggested starting points (Might, Grace, Vigor, Wits, Insight, Presence). */
const FLAVOR: Record<string, { quote: string; body: string; stats: number[]; color: string }> = {
  Vanguard: { quote: "Stand behind me.", body: "Hold the line. Stand between your friends and danger, and shove enemies where you want them.", stats: [3, 1, 2, 0, 0, 0], color: "#E0533D" },
  Wildstrider: { quote: "I saw them an hour ago.", body: "Strike and keep moving. Read the land, spot the ambush first, and pin down what you're hunting.", stats: [0, 2, 1, 1, 2, 0], color: "#4ADE80" },
  Shadowblade: { quote: "It was unlocked. Eventually.", body: "Find the opening. Hit hardest when an enemy is distracted, then vanish before it can answer.", stats: [0, 3, 1, 1, 1, 0], color: "#B07CFF" },
  Luminary: { quote: "Hold still. This will sting.", body: "Keep everyone standing. Shield, heal, and see what's hidden from everyone else.", stats: [0, 1, 1, 0, 3, 1], color: "#F0D79A" },
  Arcanist: { quote: "Technically, that was the plan.", body: "Bend the elements. Strike from range, hit whole groups, and read the magic around you.", stats: [0, 2, 1, 3, 0, 0], color: "#46BDD6" },
  Resonant: { quote: "Everyone remember where we parked the cart.", body: "Make the whole party better. Boost a friend's roll, rattle an enemy, and hear what others miss.", stats: [0, 1, 1, 0, 1, 3], color: "#F2A541" },
};
const ATTRS = ["Might", "Grace", "Vigor", "Wits", "Insight", "Presence"];
const TONES = ["hp", "forest", "hp", "arcane", "xp", "xp"] as const;
const DEFAULTS: Cls[] = [
  { key: "Vanguard", label: "Vanguard", hp_base: 12, role: "The Unyielding Front" }, { key: "Wildstrider", label: "Wildstrider", hp_base: 9, role: "The Path Unseen" },
  { key: "Shadowblade", label: "Shadowblade", hp_base: 8, role: "The Silent Edge" }, { key: "Luminary", label: "Luminary", hp_base: 8, role: "The Light That Endures" },
  { key: "Arcanist", label: "Arcanist", hp_base: 6, role: "The Weaver of the Arcane" }, { key: "Resonant", label: "Resonant", hp_base: 7, role: "The Voice That Moves Worlds" },
];

export function ClassShowcase({ classes }: { classes?: Cls[] }) {
  const list = classes?.length ? classes : DEFAULTS;
  const [sel, setSel] = useState(list[0].key);
  const c = list.find((x) => x.key === sel) ?? list[0];
  const f = FLAVOR[c.key] ?? { quote: "A new path.", body: c.role ?? "", stats: [1, 1, 1, 1, 1, 1], color: "#46BDD6" };
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,320px),1fr]">
      <div role="group" aria-label="Choose a class" className="grid grid-cols-2 gap-2 lg:grid-cols-1">
        {list.map((x) => (
          <button key={x.key} type="button" className="pick" aria-pressed={x.key === sel} onClick={() => setSel(x.key)}>
            <span style={{ color: (FLAVOR[x.key]?.color) ?? "#46BDD6" }}><ClassIcon name={x.key} className="h-9 w-9" /></span>
            <span className="min-w-0">
              <span className="block font-display text-lg leading-tight text-parchment">{x.label}</span>
              <span className="block truncate font-ui text-[12px] font-semibold uppercase tracking-[0.14em] text-parchment/55">{x.role}</span>
            </span>
          </button>
        ))}
      </div>
      <SystemWindow title="Class Preview" right={<span className="hud-num text-[13px] uppercase tracking-[0.2em] text-parchment/60">Class HP +{c.hp_base}</span>}>
        <div key={c.key} className="animate-popin grid gap-6 sm:grid-cols-[auto,1fr] sm:items-center">
          <div className="relative mx-auto flex h-40 w-40 items-center justify-center rounded-full border border-white/10" style={{ background: `radial-gradient(circle, ${f.color}33, transparent 68%)`, color: f.color }}>
            <span aria-hidden className="absolute inset-2 rounded-full border border-dashed opacity-40" style={{ borderColor: f.color }} />
            <ClassIcon name={c.key} className="h-24 w-24 drop-shadow-[0_0_14px_currentColor]" />
          </div>
          <div>
            <h3 className="font-display text-3xl text-parchment">{c.label}</h3>
            <p className="font-ui text-[13px] font-bold uppercase tracking-[0.2em]" style={{ color: f.color }}>{c.role}</p>
            <p className="mt-3 font-display italic text-gold-light">“{f.quote}”</p>
            <p className="muted mt-2 text-sm">{f.body}</p>
            <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-2">
              {ATTRS.map((a, i) => <Meter key={a} label={a} value={f.stats[i] ?? 0} max={3} tone={TONES[i]} />)}
            </div>
            <p className="muted mt-2 text-xs">A suggested start (before race and class bonuses). You spend your own points in the character builder.</p>
          </div>
        </div>
        <div className="mt-6 text-right"><Link href="/join/" className="btn-gold btn-sm">▸ Play a {c.label}</Link></div>
      </SystemWindow>
    </div>
  );
}
