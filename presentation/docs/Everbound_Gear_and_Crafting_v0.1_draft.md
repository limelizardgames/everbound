# EVERBOUND — Gear and Crafting (draft v0.2)

**Status:** v0.2, **approved for playtest** by the owner on 2026-11-24 (all sections and questions A–E, 21:11). Numbers marked ✎ can still change after playtesting. Written by Claude (Phase 3 of the roadmap) and reviewed by ChatGPT.
**New in v0.2:** 4 trinket slots and belt items that add belt slots; wearing heavier armor with a penalty; property stacking and built-in properties; more consumables; a risked reroll when crafting; the Legendary catalyst raised to +30; higher prices; durability and repairs; binding rules.
**Builds on:** EB-01 Core Rules v0.2 (§6 weapons, §8.7 enemy loot, §8.8 casting) and the Approved decisions in EB-12: *Gear matters*, *Crafting rarity*, *Lineage parity*, *Never pay-to-win*.

Tags: every section is **approved for playtest** (2026-11-24). ✎ marks a playtest number that may change after testing.

---

## 1. The idea in one paragraph
Everyone starts even. **Gear is how characters grow apart**: better weapons hit more often and harder, better armor keeps you standing, and special items lend you traits from other lineages or pay off extra for your own. Items come in five rarities. You find them as loot, buy the plain ones, trade on the Auction Hall, or **craft them, with a chance to roll a higher rarity than you aimed for**. Caps keep a d20 game from breaking: gear can add at most **+2 to hit** and **+3 Guard**.

## 2. Rarity
| Rarity | Colour ✎ | Where it comes from | Equip from ✎ |
|---|---|---|---|
| **Common** | White | Shops, starting kits, most crafting | Any level |
| **Uncommon** | Green | Crafting, Minion and Standard loot | Any level |
| **Rare** | Blue | Skilled crafting, Elites, Bosses, some world-unlocked shop stock | Level 3 |
| **Epic** | Purple | Journeyman+ crafting with catalysts, Bosses | Level 5 |
| **Legendary** | Gold | Master crafting with a raid catalyst, Legendary threats | Level 8 |

**Why level requirements:** a new player shouldn't be able to buy an Epic sword on the Auction Hall on day one and skip the game. In the pilot (levels 1–4), the best usable gear is Rare. Epic and Legendary items can still be crafted, found and traded; they are something to aim for.

## 3. Equipment slots
| Slot | Holds |
|---|---|
| **Main hand** | A weapon or a spell focus |
| **Off hand** | A shield, a focus, a light weapon, or nothing (two-handed weapons use both hands) |
| **Armor** | One armor of your class's type (§5) |
| **Trinkets ×4** | Rings, amulets, charms, lenses, cloaks: traits and properties, never flat to-hit |
| **Belt** | A belt item that holds consumables you can use as a **quick action**. Anything else in your pack takes a full action to dig out |

**Belt items** (made by Leatherworking) ✎
| Belt | Rarity | Belt slots |
|---|---|---|
| Plain Belt (starting kit) | Common | 3 |
| Bandolier | Uncommon | 4 |
| Alchemist's Harness | Rare | 5, plus 1 property |

The existing **Traveler's Pack** adds **+1 belt slot** on top of any belt. **Most belt slots possible: 6.**

## 4. Weapons
Base weapons are the ones in EB-01 §6: light d6, standard d8, heavy d10. Melee adds Might (light melee may use Grace); ranged always adds Grace.

| Rarity | To hit | Damage die | Extras |
|---|---|---|---|
| Common | +0 | Base | — |
| Uncommon | **+1** | Base | — |
| Rare | +1 | **One step up** (d6→d8→d10→d12) | — |
| Epic | **+2** | One step up | **1 property** |
| Legendary | +2 | **Two steps up** (max d12) | 1 property + **a legendary power** |

If a step would go past d12, add **+2 damage** instead for each step lost. A Legendary greataxe is d12 + 2.

**Example: the Hunting Bow** (standard, d8, range 24)
| Common | Uncommon | Rare | Epic | Legendary |
|---|---|---|---|---|
| +6 to hit, d8+4 | +7, d8+4 | +7, d10+4 | +8, d10+4, Keen | +8, d12+4, Keen + *Pinning Shot* |

(Using Wren's level-1 numbers. Even a Legendary bow is only 2 better to hit than a Common one, but it hits harder and does something special.)

## 5. Armor and shields
Armor's basic protection is already in your class's Guard (EB-01 §6). The armor **type** comes from your class; the armor's **rarity** adds on top.

| Class | Armor type | Guard (EB-01) |
|---|---|---|
| Vanguard | Heavy | 14 + Grace (max +1) |
| Luminary | Medium | 13 + Grace (max +2) |
| Wildstrider, Shadowblade | Light | 12 + Grace |
| Arcanist, Resonant | Cloth | 11 + Grace |

You may wear a lighter type than your class's (and use that type's base Guard).

**Wearing heavier armor**. You can wear armor **one type heavier** than your class's. You get that type's base Guard, with penalties:
- **−1 move**;
- **Strain on Stealth and Acrobatics**;
- **Strain on spell attacks** (the armor fights your casting).

Two or more types heavier isn't possible. A future class-tree skill or feat can remove the penalties. Example: Sela (Luminary, Grace +1) in heavy armor has Guard 15 instead of 14, but moves 5 and her Radiant Hand attacks have Strain. That's a real choice, not a free upgrade.

| Rarity | Armor | Shield |
|---|---|---|
| Common | +0 | +1 |
| Uncommon | **+1** | +1, 1 property |
| Rare | +1, **1 property** | **+2** |
| Epic | **+2**, 1 property | +2, 1 property |
| Legendary | +2, 1 property + **legendary power** | +2, 1 property + legendary power |

**Guard cap:** all gear together (armor + shield + trinkets) adds **at most +3 Guard**. A fully geared Vanguard tops out around Guard 18.

## 6. Spell foci
Wand, staff or orb (Arcanist) · holy symbol (Luminary) · instrument or voice charm (Resonant). Without one: Strain on spell attacks and −2 DC (EB-01).

| Rarity | Spell attacks and Ability DC | Core spell |
|---|---|---|
| Common | +0 | Base |
| Uncommon | **+1** | Base |
| Rare | +1 | **Damage or healing die one step up** (Weavebolt 1d8→1d10; Wellspring 1d8→1d10) |
| Epic | **+2** | One step up, **1 property** |
| Legendary | +2 | Two steps up, 1 property + **legendary power** |

**To-hit cap:** only the weapon or focus you're using counts. Gear never adds more than **+2 to hit**, and trinkets never add to hit.

## 7. Properties
Properties are the "something extra" on Uncommon shields, Rare+ armor, and Epic+ weapons and foci, and the whole point of trinkets.

| Property | Goes on | Effect ✎ |
|---|---|---|
| **Keen** | Weapon | Critical hit on a natural 19 or 20 |
| **Elemental** | Weapon, focus | Damage counts as fire, frost or lightning (set when made). Enemies weak to it take +2 damage |
| **Returning** | Thrown weapon | Flies back to your hand after the attack |
| **Hunter's** | Weapon | +2 damage against Critters and beasts |
| **Warding** | Armor, shield, trinket | +1 to one Resist (set when made) |
| **Swift** | Armor, trinket | +1 move |
| **Vital** | Armor, trinket | +3 max HP |
| **Silent** | Armor | No Stealth penalty from heavy armor; otherwise Edge on Stealth to move quietly |
| **Guarding** | Shield | When you use a reaction to protect an ally, reduce that damage by 2 more |
| **Mending** | Focus, trinket | Your healing abilities heal +2 |
| **Steady** | Focus, trinket | Edge on rolls to keep a sustained spell (EB-01 §8.8) |
| **Bright** | Any | Glows on command: bright light 6 squares |

- An item never has the same property twice.
- **Properties don't stack across items.** If two equipped items both have Mending, it counts once. Warding on two **different** Resists counts as two separate bonuses.
- **Built-in properties.** Journeyman and Master recipes make base items with a **built-in property** (the Frostforged Blade's Elemental (frost)). A built-in doesn't use up a rolled property slot. This is what makes harder recipes worth learning: a Common Frostforged Blade already beats a Common iron sword.

**Legendary powers** are unique, named and once per fight. Three examples:
- *Pinning Shot* (bow): on a hit, the target Resists (Grace) vs your DC or is Pinned.
- *Unbroken* (heavy armor): the first time you'd drop to 0 HP in a fight, drop to 1 instead.
- *Echoing Chord* (instrument): your next Harmonic Cue affects two allies.

## 8. Lineage strengths through gear
### Trait gear
Trinkets that lend you **another lineage's free trait** or a race feature. Uncommon or better.
| Item ✎ | Lends | Like |
|---|---|---|
| Owl-eye Lenses | See in dim light | Elves, Ashborn, Owlkin |
| Glider's Mantle | Glide: fall slowly and glide 2 squares per square dropped (no flight) | Sylph |
| Tidebreath Charm | Hold your breath 10 minutes | Tidekin |
| Stoneburden Torc | *Stoneburden*: spot safe load-bearing rock | Mountain Dwarf |
| Woodland Brooch | *Woodland Eye*: tell normal forest movement from a disturbance | Wood Elf |

**Limits:** only trait-level effects (a clue, never an automatic success); never a racial Tier skill; never flight; no effect if you already have that trait.

### Lineage-attuned gear
Some items say **"Attuned: Dwarf"** (a race) or **"Attuned: Riverfoot"** (a lineage). Anyone can use them; a matching wearer also gets **one extra property**. It's an extra, not a bigger number, so the caps still hold.
| Item ✎ | Rarity | For everyone | Attuned bonus |
|---|---|---|---|
| Stoneheart Hauberk | Rare heavy armor | +1 Guard, Warding (Vigor) | **Dwarf:** Edge on rolls against being pushed |
| Featherfletch Longbow | Rare longbow | +1 to hit, d12 | **Skyborn:** no Strain at long range |
| Tide-woven Vest | Uncommon light armor | +1 Guard | **Tidekin:** Swift while in water |
| Ember-glass Focus | Rare orb | +1 spells, die step | **Ashborn:** Elemental (fire) built in |

## 9. Consumables
Consumables also roll rarity when crafted:
- **Numbers:** each rarity above Common adds **one die** (healing or damage), or **+1** to a flat number.
- **On/off effects** (Antidote, Ember Tonic): each rarity above Common adds **one extra dose**. Unused doses carry over between sessions.
- **Food:** each rarity above Common adds **+1** to its number, and party food (Hearty Stew) feeds **one extra person**.
- **Using them:** drinking from your belt is a quick action. **Giving a draught to anyone else, including a Downed ally, always takes your action**, even from the belt (EB-01 §8.2).

| Item | Exists today | Common effect ✎ |
|---|---|---|
| Healing Draught | Yes (15 gold) | Heal 2d4+2. Quick action to drink yourself; an action to give to someone else |
| Ember Tonic | Yes | Halve fire damage for one fight |
| Elixir of Clear Sight | Yes | Edge on Perception and Investigation for one scene; see through one illusion |
| Fire Flask | New | Thrown, range 4: 2-square area, Resist (Grace) vs 12, 1d6 fire |
| Antidote | New | Ends Poisoned |
| Smoke Pellet | New (Alchemy) | Quick action: 1-square cloud; you become Hidden if you move out of sight |
| Flash Powder | New (Alchemy) | Thrown, range 4: one target Resists (Insight) vs 12 or is Staggered |
| Whetstone Oil | New (Blacksmithing) | Quick action: your weapon deals +2 damage for one fight |
| Warding Salve | New (Alchemy) | +1 Guard for one fight (counts toward the +3 gear cap) |
| Focus Draught | New (Alchemy) | Edge on your next spell attack, or your next roll to keep a sustained spell |
| Second Wind Tonic | New (Alchemy) | Regain one spent Recovery Die |
| Revival Draught | New (Alchemy, Rare+ only) | Give to a Downed ally: they stand up with 1d8 HP |
| Snare Kit | New (Leatherworking) | Action: set in an adjacent square; the first enemy to enter Resists (Grace) vs 12 or is Pinned |
| Climbing Kit | New (Leatherworking) | 3 uses: Edge on one Athletics check to climb |

**Food (Cooking) works like an MMO "Well Fed" buff:** eat during a Breather; it lasts until the end of the session; **one food buff at a time**.
| Food | Exists | Well Fed effect ✎ |
|---|---|---|
| Trail Rations | Yes | +2 HP whenever you spend a Recovery Die |
| Hearty Stew | Yes (feeds the party) | +3 max HP (and current HP) |
| Ember Pepper Roast | Yes | Edge on Resists against Frightened, and on morale-style fear effects |
| Moonpetal Tea | New | +1 on rolls to keep a sustained spell |
| Spiced Cider | New | Edge on Endurance against cold and hard travel |
| Fisherman's Pie | New | +1 move |
| Honey Cake | New | +1 to one Resist of your choice |

*These are a starting set, not the full list: new recipes can be added any time in Command Center → Errands & Crafting.*

## 10. Crafting
**Professions (updated 2026-11-30):** seven professions; everyone dabbles to skill 3 and specializes in two, with masters' marks for skill 4 and 7. See [Crafting and Gathering v0.1](Everbound_Crafting_and_Gathering_v0.1.md). Recipes have a required skill, materials and a gold cost. Crafting happens on the website between sessions, and is built (2026-11-30).

**What's new: the quality roll.** Every craft rolls **d100 + bonuses**, and the total sets the rarity.
| Total | Result |
|---|---|
| 1–75 | Common |
| 76–95 | Uncommon |
| 96–110 | Rare |
| 111–125 | Epic |
| 126+ | Legendary |

**Bonuses**
- **Skill:** +5 for each profession level above the recipe's required level (max +25).
- **Essence** (optional catalyst, one per craft): Uncommon **+5**, Rare **+10**, Epic **+15**. The existing **Silverfen Crystal Shard** counts as a Rare essence.
- **Legendary catalyst** (+30): raid-only drops, such as a Wyrm Scale. **A Legendary result is only possible with one.**
- **One catalyst per craft:** an essence *or* a Legendary catalyst, never both.

**Ceilings by recipe tier.** A result above the ceiling becomes the ceiling.
| Recipe tier | Required skill | Best possible result |
|---|---|---|
| Novice | 1–3 | Rare |
| Journeyman | 4–6 | Epic |
| Master | 7–10 | Legendary (with a Legendary catalyst; otherwise Epic) |

**What the odds look like**
| Situation | Bonus | Common | Uncommon | Rare | Epic | Legendary |
|---|---|---|---|---|---|---|
| Novice recipe, skill = recipe level | +0 | 75% | 20% | 5% | — | — |
| Novice recipe, 2 levels above | +10 | 65% | 20% | 15% | — | — |
| Novice recipe, 5+ levels above | +25 | 50% | 20% | 30% | — | — |
| Journeyman recipe, skill = recipe level | +0 | 75% | 20% | 5% | — | — |
| Journeyman, 3 levels above + Rare essence | +25 | 50% | 20% | 15% | 15% | — |
| Journeyman, 3 levels above + Epic essence | +30 | 45% | 20% | 15% | 20% | — |
| Master (skill-10 recipe) at skill 10 + Legendary catalyst | +30 | 45% | 20% | 15% | 15% | 5% |
| Master (skill-7 recipe) at skill 10 + Legendary catalyst | +45 | 30% | 20% | 15% | 15% | 20% |

**Push the forge (a risked reroll)**. After seeing your result, you may **push once**:
- reroll the d100 with all the same bonuses **+10**, and **keep the new result, even if it's worse**;
- if the new d100 shows **1–15, the craft is ruined**: nothing is made, and the materials, gold and catalyst are lost.

| Pushing from a Common result | Ruined | Common | Uncommon | Rare | Epic |
|---|---|---|---|---|---|
| Novice recipe at +0 (rerolls at +10) | 15% | 50% | 20% | 15% | — |
| Journeyman at +25 (rerolls at +35) | 15% | 25% | 20% | 15% | 25% |

- **No failures unless you push:** a normal craft always produces the item; materials and gold are always spent.
- **Bonus profession XP** ✎ for higher results: Uncommon +25%, Rare +50%, Epic or better +100%.
- **Maker's mark:** crafted Rare+ items carry the crafter's adventurer name, so it shows on the item.
- **Random properties:** when a craft lands on a rarity that has a property slot, the property is rolled from the list that fits that item (§7). The website shows it.

**Salvage:** break down an Uncommon or better item into **one essence of its rarity**. That's the MMO loop: your old gear powers your next craft.

## 11. Loot from enemies
ChatGPT's bestiary lists *what* each enemy can drop. This table says *how good* it is. The GM rolls loot at wrap-up (not mid-fight) and records it on the website.

| Tier | Drops ✎ | Common | Uncommon | Rare | Epic | Legendary |
|---|---|---|---|---|---|---|
| Critter | One common material per pack | 100% | — | — | — | — |
| Minion | One roll per group of 3 | 90% | 10% | — | — | — |
| Standard | One roll each | 75% | 25% | — | — | — |
| Elite | One roll | — | 80% | 20% | — | — |
| Boss | Two rolls | — | 65% | 30% | 5% | — |
| Legendary | One roll per raider | — | — | 75% | 20% | 5% |

- Items above a player's equip level still drop. They can be kept, salvaged or sold.
- **Minions are pooled across the whole session:** count all Minions defeated, and roll once per 3 at wrap-up (rounding down).
- **Wyrm Scales:** rolled **separately** from item loot. Each raider on a **successful** Legendary raid has a **15%** ✎ chance of one. A Legendary item drop is a separate prize and never has to be traded for a scale.

## 12. Prices
Shops (Supply Shop, Arcane Exchange) sell **Common** gear and, when a world counter unlocks it, some **Uncommon or Rare** stock, as with today's Ironwood Shield. Epic and Legendary are never sold by shops.

| Common item | Price ✎ |
|---|---|
| Light weapon | 5 gold |
| Standard weapon or shield | 10 gold |
| Heavy weapon | 20 gold |
| Light / medium / heavy armor | 10 / 25 / 40 gold |
| Spell focus | 15 gold |
| Healing Draught | 15 gold (as today) |

**Value by rarity** (shop price, and a guide for the Auction Hall) ✎: Uncommon **×5** · Rare **×20** · Epic **×60** (Auction Hall only) · Legendary: Auction Hall only, at the seller's price (up to the Auction Hall maximum).

Why these numbers: the starting quests pay **each adventurer** 25–120 gold, and errands at most 50. A Rare standard weapon (about 200 gold) costs **two or three** of the 75–120-gold quests, or about **eight** of the gentle 25-gold contracts, starting from zero savings. Common gear stays cheap so new players can kit out quickly. Repairs (§15), crafting costs and Auction Hall fees are the gold sinks.

## 13. Starting kits (all Common)
*Superseded by §21 (starting kits with choices, 2026-11-25). Kept for reference.*

Every character also gets an adventurer's pack (rope, torches, 3 rations), a **Plain Belt** (3 slots) holding **1 Healing Draught**, and **50 gold**.
| Class | Kit |
|---|---|
| Vanguard | Heavy armor; a standard weapon + shield, *or* a heavy weapon |
| Wildstrider | Light armor; hunting bow + 20 arrows; a light melee weapon |
| Shadowblade | Light armor; two light weapons *or* one standard weapon; thieves' tools |
| Luminary | Medium armor; holy symbol (focus); a standard weapon (mace or staff) |
| Arcanist | Cloth; wand, staff or orb (focus); dagger |
| Resonant | Cloth; instrument (focus); a light weapon |

## 14. Today's items under the new rules
The database already has these. Under this draft, rarity moves **from the item type to each individual item**, so one Iron Dagger can be Common and another Rare. *(Website change: ROADMAP Phase 5.)*
| Item | Becomes |
|---|---|
| Iron Dagger | Novice light weapon (d6) |
| Ironwood Shield | Journeyman shield (recipe skill 4); the shop sells a Rare one once the merchant route opens |
| Frostforged Blade | Journeyman standard weapon (recipe skill 6) with **Elemental (frost)** built in |
| Hunter's Jerkin | Journeyman light armor (recipe skill 4) with **Silent** built in |
| Traveler's Pack | +1 belt slot |
| Lantern of Clear Sight | Trinket: **Bright** + Edge to see through illusions |
| Resonance Ward | Journeyman trinket: once per session, as a reaction, one spell attack against you misses |
| Glimmer Charm | Cosmetic trinket (glows near magic) |
| Healing Draught, Ember Tonic, Elixir of Clear Sight, foods | See §9 |

## 15. Durability and repairs
Added now so players don't have to learn a new rule later.

| Rarity | Durability ✎ |
|---|---|
| Common | 3 |
| Uncommon | 4 |
| Rare | 5 |
| Epic | 6 |
| Legendary | 8 |

- **Losing durability (1 point):** a weapon or focus when you roll a **natural 1** with it; your armor **and** your shield (each) when you're **Downed** or hit by a **critical hit**. One hit costs each item **at most 1 point**, even if it's a critical hit that also Downs you.
- **At 0, the item is Broken.** It works as a plain Common item of its type (no rarity bonus, no properties) until repaired. A **Broken Common** item is worse still: a weapon or focus has **Strain**, and armor or a shield gives **−1 Guard**. A Legendary item is never Broken: it stops at 1.
- **Repairs restore an item to full.** At the Guild Hall they cost **10% of the item's shop value**, rounded up, minimum 1 gold ✎ (for Legendary, count its value as the base price ×120), or by any adventurer with the matching profession (Blacksmithing for metal, Leatherworking for leather, Artificing for foci and trinkets) for materials only. Repairing gives that crafter a little profession XP.
- Consumables, belts and cosmetics have no durability.
- *Website:* durability is tracked per item and shown on the GM tablet (ROADMAP Phase 5).

## 16. Binding
Every item has one of three binding tags, set by whoever creates it (the recipe, the loot table, or the GM for story items):
| Tag | Meaning |
|---|---|
| **Tradeable** | Can be sold, traded and auctioned. **The default for everything, Legendary included** |
| **Bound when equipped** | Tradeable until someone equips it, then locked to them. Only for items marked this way, e.g. a special raid reward |
| **Bound on pickup** | Locked to the adventurer who receives it. For story items: quest rewards, keys, trophies, heirlooms |

**Nothing is bound by default, at any rarity.** Binding is only for **specific story items or other special items**, marked by the recipe, the loot table or the GM. A GM can mark any item bound when the story calls for it. The website's existing "tradeable" setting becomes this three-way tag.

## 17. Status of each section and open questions
| § | Section | Status |
|---|---|---|
| 1 | The idea | **Approved** |
| 2 | Rarity and equip levels | **Approved**, with caps +2 to hit and +3 Guard |
| 3 | Slots | **Approved** (4 trinkets, belt items) |
| 4 | Weapons | **Approved** |
| 5 | Armor and shields | **Approved**, including wearing heavier armor |
| 6 | Spell foci | **Approved** |
| 7 | Properties | **Approved**; stacking and built-in rules added |
| 8 | Lineage gear | **Approved** |
| 9 | Consumables | **Approved**; more items added |
| 10 | Crafting | **Approved**, including push the forge |
| 11 | Loot | **Approved**, including Minion pooling and Wyrm Scale drops |
| 12 | Prices | **Approved** (×5 / ×20 / ×60) |
| 13 | Starting kits | **Approved** |
| 14 | Today's items | **Approved** |
| 15 | Durability | **Approved** |
| 16 | Binding | **Approved:** nothing bound by default; only specific story or special items |
| 18 | Weapons catalog | **New (2026-11-25), owner review**: 23 weapons with handling tags |
| 19 | Armor, shields, foci | **New, owner review**: 11 armors, 3 shields, 7 foci |
| 20 | Adventuring gear | **New, owner review**: 23 tools and supplies |
| 21 | Starting kits with choices | **New, owner review**: replaces §13 (weapon package A/B/C + two gear bundles) |

**Confirmed by the owner (2026-11-24, 21:11)**
- **A.** Equip levels Rare 3, Epic 5, Legendary 8, and caps of +2 to hit and +3 Guard: Claude recommends keeping both.
- **B.** Wearing armor one type heavier: −1 move, Strain on Stealth, Acrobatics and spell attacks.
- **C.** Push the forge: reroll at +10, keep the new result, ruined on 1–15.
- **D.** Wyrm Scales: a separate 15% per raider on a successful raid.
- **E.** Prices: Uncommon ×5, Rare ×20, Epic ×60.
- **F.** Elemental weaknesses and resistances (owner said yes): **Weak** takes +2 damage from that element per hit; **Resistant** takes −2 (minimum 1). ChatGPT's bestiary sets which enemies have which.

## 18. Weapons catalog
*Added 2026-11-25 at the owner's request, so players have real choices from the first session. **Draft, for owner review.***

Every weapon here is the **Common** base item. Any of them can be found, bought or crafted at higher rarities (§4). **Handling tags** describe how a weapon is used; they're not rarity properties and don't count toward any cap.

| Tag | Meaning ✎ |
|---|---|
| **Light** | Melee: add Might or Grace (EB-01 §6) |
| **Two-handed** | Needs both hands, so no shield or focus in the off hand |
| **Versatile** | One hand: base die. Two hands: **+1 damage** |
| **Thrown X** | Can be thrown, range X squares (long range double, with Strain) |
| **Reach** | Melee reach **2 squares** instead of 1 |
| **Heavy draw** | Reloading takes your **quick action** each turn you fire it |
| **Easy aim** | Add Grace or Wits to attack and damage, so even a scholar can use it well |
| **Parry** | When you take the Defend action, +1 more Guard |
| **Crushing** | +1 damage against constructs, skeletons and other hard-shelled foes |
| **Ammo** | Uses arrows or bolts (20 come with the weapon; 20 more cost 1 gold) |

### Light weapons (d6)
| Weapon | Tags | Price ✎ |
|---|---|---|
| Dagger | Light, Thrown 4 | 2 gold |
| Hand Axe | Light, Thrown 4 | 5 gold |
| Short Sword | Light | 8 gold |
| Club | Light, Crushing | 1 gold |
| Sickle | Light | 3 gold |
| Throwing Knives (set of 3) | Light, Thrown 6 | 6 gold |
| Whip | Light, Reach, **d4** damage | 4 gold |
| Sling | Ranged 12, adds Grace, free stones | 1 gold |

### Standard weapons (d8)
| Weapon | Tags | Price ✎ |
|---|---|---|
| Longsword | Versatile | 15 gold |
| Battleaxe | Versatile | 12 gold |
| Warhammer | Versatile, Crushing | 12 gold |
| Mace | Crushing | 8 gold |
| Spear | Versatile, Thrown 4 | 5 gold |
| Rapier | Light (adds Might or Grace) | 15 gold |
| Quarterstaff | Two-handed, Parry | 2 gold |
| Shortbow | Two-handed, ranged 16, Ammo | 12 gold |
| Hunting Bow | Two-handed, ranged 24, Ammo | 15 gold |
| Crossbow | Two-handed, ranged 20, Ammo, Heavy draw, **d10** damage, **Easy aim** (add Grace *or* Wits) | 20 gold |

### Heavy weapons (d10, all Two-handed)
| Weapon | Tags | Price ✎ |
|---|---|---|
| Greatsword | — | 25 gold |
| Greataxe | — | 20 gold |
| Maul | Crushing | 18 gold |
| Halberd | Reach | 22 gold |
| Longbow | Ranged 30, Ammo, adds Grace | 30 gold |

## 19. Armor, shields and foci catalog
**Armor.** Every armor of the same type gives the same Guard (§5); choose by look, price and the small extras below.
| Type | Armor | Extra ✎ | Price ✎ |
|---|---|---|---|
| Cloth | Traveler's Clothes | — | Free |
| Cloth | Padded Robe | Edge on Endurance against cold | 5 gold |
| Light | Leather Jerkin | — | 10 gold |
| Light | Hide Vest | Edge on Endurance against cold | 10 gold |
| Light | Studded Leather | — | 15 gold |
| Medium | Chain Shirt | — | 25 gold |
| Medium | Scale Coat | Strain on Stealth | 20 gold |
| Medium | Brigandine | — | 30 gold |
| Heavy | Chain Hauberk | Strain on Stealth | 40 gold |
| Heavy | Splint Mail | Strain on Stealth | 45 gold |
| Heavy | Plate Armor | Strain on Stealth | 60 gold |

**Shields.** A shield's Guard counts toward the +3 gear cap (§5). A Tower Shield gives **+1 more** than the shield table for its rarity, still within the cap.
| Shield | Guard | Extra ✎ | Price ✎ |
|---|---|---|---|
| Buckler | +1 | Leaves the hand free enough to hold a torch or potion | 5 gold |
| Round Shield | +1 | — | 10 gold |
| Tower Shield | +2 | −1 move; Strain on Athletics and Acrobatics | 25 gold |

**Spell foci** (EB-01 §8.8)
| Focus | Used by | Extra ✎ | Price ✎ |
|---|---|---|---|
| Wand | Arcanist | — | 15 gold |
| Staff | Arcanist | Also counts as a Quarterstaff (two-handed) | 15 gold |
| Orb | Arcanist | — | 15 gold |
| Holy Symbol | Luminary | — | 10 gold |
| Prayer Beads | Luminary | Worn on the wrist: both hands stay free | 10 gold |
| Lute, Flute or Drum | Resonant | — | 15 gold |
| Voice Charm | Resonant | Worn at the throat: both hands stay free | 15 gold |

## 20. Adventuring gear
Mundane tools give **Edge** on the check they're made for, or make a task possible at all. They never give an automatic success.
| Item | What it does ✎ | Price ✎ |
|---|---|---|
| Rope (50 ft) | Climb, tie, haul | 5 gold |
| Grappling Hook | With rope: Edge on Athletics to climb | 5 gold |
| 10-foot Pole | Probe deep water, floors and traps from 2 squares away | 1 gold |
| Crowbar | Edge on Force to pry open doors, crates and lids | 3 gold |
| Thieves' Tools | Needed to pick locks and disarm traps (Finesse) | 15 gold |
| Healer's Kit | 3 uses: Edge on Medicine | 10 gold |
| Herbalism Kit | Edge on Survival to forage and identify plants | 8 gold |
| Lantern | Bright light 6 squares for a session | 8 gold |
| Torches (×3) | Bright light 4 squares, an hour each; can set things alight | 1 gold |
| Oil Flask (×2) | Lantern fuel, or thrown range 4 to make a fire patch (1 square, 1d4 fire to anyone who ends a turn in it) | 2 gold |
| Tinderbox | Light a fire or torch as a quick action | 1 gold |
| Chalk and Mirror | Mark routes; peek around corners | 2 gold |
| Signal Whistle | Heard by allies up to a mile away in the open | 1 gold |
| Caltrops (bag) | Action: cover 1 square; anyone entering Resists (Grace) vs 12 or stops moving and takes 1 damage | 3 gold |
| Manacles | Bind a surrendered enemy (a Hard 15 Finesse or Force check to escape) | 6 gold |
| Hunting Trap | Set like a Snare Kit; pins small animals | 4 gold |
| Fishing Kit | Catch food; Edge on Survival near water | 3 gold |
| Ink, Quill and Paper | Copy inscriptions and maps; Edge on Lore to compare notes | 4 gold |
| Map Case | Keeps papers dry; Edge on Survival to navigate with a map | 3 gold |
| Disguise Kit | Edge on Deception to pass as someone else | 12 gold |
| Spyglass (Uncommon) | Edge on Perception at long distance | 60 gold |
| Tent and Bedroll | Rest outdoors without Strain on the next day's Endurance | 6 gold |
| Waterskin and Rations (3 days) | Travel food and water | 2 gold |

## 21. Starting kits with choices
Replaces the fixed kits in §13. Every character starts with:
- **Everyone:** adventurer's pack (rope, tinderbox, torches, waterskin and rations), a **Plain Belt** with **1 Healing Draught**, and **50 gold** to spend in the Supply Shop before the first session.
- **Class armor** (Common, of the class's type) and **one weapon package**.
- **Two gear bundles** from the list below.

**Weapon packages**
| Class | A | B | C |
|---|---|---|---|
| Vanguard (Chain Hauberk) | Longsword + Round Shield | Greataxe *or* Maul | Warhammer + Round Shield + Throwing Knives |
| Wildstrider (Leather Jerkin) | Hunting Bow + Short Sword | Longbow + Hand Axe | Spear + Shortbow |
| Shadowblade (Leather Jerkin) | Short Sword + 2 Daggers | Rapier + Throwing Knives | Crossbow + Dagger |
| Luminary (Chain Shirt) | Mace + Round Shield + Holy Symbol | Quarterstaff + Holy Symbol | Spear + Prayer Beads |
| Arcanist (Traveler's Clothes) | Wand + Dagger | Staff | Orb + Sling |
| Resonant (Traveler's Clothes) | Lute + Rapier | Drum + Short Sword | Voice Charm + Spear |

**Gear bundles (pick two)**
| Bundle | Contents |
|---|---|
| Explorer | Grappling Hook, Lantern, 2 Oil Flasks |
| Healer | Healer's Kit, 1 extra Healing Draught |
| Scout | Chalk and Mirror, Signal Whistle, Caltrops |
| Burglar | Thieves' Tools, Crowbar |
| Hunter | Hunting Trap, Fishing Kit, Herbalism Kit |
| Scholar | Ink, Quill and Paper, Map Case, 10-foot Pole |
| Camp | Tent and Bedroll, 3 extra days of rations |
| Brawler | Manacles, Club, 1 extra Healing Draught |

**Why choices:** two players of the same class can now start noticeably different (a sword-and-board Vanguard vs a greataxe Vanguard), and the bundles give everyone something useful to do outside combat from session one.
