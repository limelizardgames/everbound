# EVERBOUND — Combat Guide (draft v0.2)

**Status:** Battle rules **approved for playtest** by the owner (2026-11-24). **The rules in Part 2 are now merged into EB-01 Core Rules v0.2 §8, which is the version to edit.** This file keeps the worked examples, including the guided first battle. Numbers marked ✎ are still examples to be set in Phase 3.
**Builds on:** EB-01 Core Rules **v0.2** (the rules in Part 2 are merged into its §8). Enemy numbers follow the Starter Bestiary. Nothing here changes an Approved decision.

How to read the tags:
- **[EB-01]**: already in the Core Rules draft.
- **[proposed]**: new in this guide, needs your approval.
- **[recommended]**: Claude's recommendation after your first review, still needs your approval.
- **[owner-approved for playtest]**: you said yes; numbers can still change after playtesting.
- ✎: an example number made up to show how something works.

The examples use the same party and the same bandit ambush as before: Brakka (Dwarf Vanguard), Wren (Wood Elf Wildstrider), Sela (Ashborn Luminary) and Pip (Halfling Arcanist), all level 1.

---

# Part 1 — A guided first battle (for new players)

*This is how a Guild Master might walk a brand-new player through their first fight. Sam is playing Pip and has never played a tabletop RPG.*

### Before the fight
**GM:** "Your party reaches the burned caravan. Wren, your Keen Instinct catches movement behind the wagons. It's an ambush, but you spotted it, so nobody is caught off guard."

**GM:** "Everyone roll a d20 and add your **Grace**. That's your **Initiative**, and it decides the turn order."

Sam looks at Pip's sheet: Initiative **+3**. Sam rolls a 9, so **12**.

The GM writes the order on the board: **Wren 18 → Captain 14 → Pip 12 → Bandits 12 → Sela 8 → Brakka 6.** "Ties go to the players, so Pip goes before the bandits."

### Your first turn
**GM:** "Sam, it's Pip's turn. Every turn you get four things:"

> **1. Move**: up to 5 squares for Pip (each square is about 5 feet).
> **2. One Action**: the main thing you do.
> **3. One Quick action**: something small, like drinking a draught or swapping weapons.
> **4. One Reaction**: saved for something that happens on someone else's turn.

**GM:** "Look at the **Actions** box on your card. Those are your choices."

```
PIP — Arcanist                 HP 19/19   Guard 14   Move 5
ACTIONS — pick one
  ▸ Weavebolt          roll +6 vs Guard   1d8+4   range 12   (any time)
  ▸ Sigilburst   ○     area, each creature Resists vs 14   2d6  (once per fight)
  ▸ Dagger             roll +5 vs Guard   1d6+3   melee
  ▸ Dash · Defend · Help · Use Item
REACTION — one per round
  ▸ Elemental Guard    cut fire/frost/lightning damage by 3
```

**Sam:** "What's the difference between Weavebolt and Sigilburst?"

**GM:** "Weavebolt is your bread and butter. You can cast it every turn, forever. Sigilburst hits **everyone** in a whole area, friends included, so aim it carefully, and you only get it **once per fight**. When you use it, flip that circle. It comes back when the fight ends. Right now there's an archer alone on the wagon, so a single target makes sense."

**Sam:** "Weavebolt on the archer."

**GM:** "Pick an element. Each one adds a little extra: frost slows them, lightning stops their reactions, fire sets things alight, force shoves them back."

**Sam:** "Frost."

**GM:** "Roll a d20 and add **+6**. You need to meet or beat the archer's **Guard**."

Sam rolls a 13: **13 + 6 = 19.** The GM checks the archer's Guard of 13. "**Hit!** Now roll the damage: 1d8 and add 4."

Sam rolls a 5: **5 + 4 = 9.** The archer had 7 HP. "**The archer drops.** Want to move? You've got 5 squares."

**Sam:** "Back behind the wagon wheel."

**GM:** "Done. Turn over."

### Someone else's turn: getting hit
**GM:** "The bandit leader shouted a rally, so this bandit has **Edge**. That means he rolls two dice and keeps the higher." *(rolls 11 and 17)* "17, plus 4 is 21. Pip's Guard is 14, so it **hits** for 5."

**GM:** "Sela, a hit just landed on Pip. Your **Flicker Ward** can trigger now, as your reaction."

**Sela's player** rolls a d6 and gets 3. "Pip only takes 2."

Sam crosses out HP: **19 → 17.**

**GM:** "That's how reactions work. You save them, and they go off on other people's turns."

### Your second turn: choosing again
**GM:** "The bandit captain is nearly down, at 2 HP. Pip has Weavebolt again. Lightning would also stop him using a reaction this round."

Sam rolls 8: **8 + 6 = 14** vs the captain's Guard 14. **Meeting the number is a hit.** The captain falls.

**GM:** "With their leader down, the bandits **check morale**. Each rolls a d20 and adds their Presence, which is −1, needing 12." *(rolls 7 and 15)* "That's 6: this one throws down his sword and begs. That's 14: this one keeps fighting."

Sela and Brakka finish the last bandit on their turns. **The fight is over.**

**GM:** "If you'd used Sigilburst, it would come back now, ready for the next fight."

### After the fight
**GM:** "You can take a **Breather**: ten minutes of rest. Spend your **Recovery Dice** to heal. Pip has one d6, and you add your Vigor."

Sam rolls a 4: **4 + 1 = 5.** Pip is at 17, so he's back to full at 19.

**What Sam learned in one fight:** take turns, Move + Action + Reaction, attack by rolling d20 + bonus vs Guard, damage dice, everyday vs once-per-fight abilities, reactions, Edge, and the Breather.

---

# Part 2 — The full combat rules

## 1. How a fight runs
1. **Spot or surprise** [EB-01 + proposed]. If one side is hiding, compare its Stealth roll against the other side's passive Perception (10 + Perception). Anyone who doesn't notice is **surprised**: they can't act or react in round 1 [proposed].
2. **Initiative** [EB-01]: d20 + Grace, highest first, ties to players. [proposed] Identical enemies (all "Bandit") share one initiative and act together, to keep the table moving.
3. **Rounds** [EB-01]: everyone takes one turn, in order. One round is about 6 seconds of story time [proposed].
4. **The fight ends** [EB-01] on defeat, retreat, surrender or completing the objective. Once-per-fight abilities come back.
5. **Breather** [EB-01]: up to two per session. Spend Recovery Dice to heal.

## 2. Your turn
| Part | What it is | Examples |
|---|---|---|
| **Move** [EB-01] | Up to your Move in squares. You can split it, moving before and after your action. [proposed] | Step behind cover, close to melee |
| **Action** [EB-01] | One per turn | Attack, use an ability, Dash, Defend, Help, use an item, make a check |
| **Quick action** [owner-approved for playtest] | One per turn, small and fast. It can't be an attack or a spell unless the ability says "quick action" | Drink a draught yourself, swap weapons, switch stance, open a door, grab an item, Mark the Threat |
| **Reaction** [EB-01] | One per round, on anyone's turn, when its trigger happens | Opportunity Strike, Stand Before Me, Flicker Ward |
| **Free** [EB-01] | Small things | Talk, draw a weapon, drop an item, flip a "used" token |

**Quick action limits** [recommended]: drinking a draught yourself is quick; pouring one into a Downed ally takes your full action. Abilities that should be quick will say so on the card.

**The standard actions everyone has** [EB-01]:
- **Attack:** a plain weapon attack.
- **Dash:** move your Move again.
- **Defend:** +2 Guard and Edge on Resists until your next turn.
- **Help:** give one ally Edge on their next roll.
- **Use an item:** drink a draught, throw a flask, light a lantern.
- **Make a check:** pick a lock, shove open a gate, read a rune.

## 3. Your Ability Bar: how attacks and spells are chosen
Everbound has **no spell slots and no spell lists to prepare**. Spells are abilities like any other, and every character works from the same kind of **Ability Bar** — much like an MMO hotbar.

| Slot | How often | At level 1 | Shown on the card as |
|---|---|---|---|
| **Basic attack** | Every turn | Your weapon | ▸ |
| **Core Technique** | Every turn, unlimited [EB-01] | 1 per class | ▸ |
| **Once-per-fight** | Once, then it recharges when the fight ends [EB-01] | 1 per class | ▸ ○ (flip the circle to ● when used) |
| **Reaction** | One per round [EB-01]; some also once per fight | Opportunity Strike + class reactions | under REACTION |
| **Per-session** | A set number per session, reset at check-in [EB-01] | Some class-tree skills, consumables | ▸ ○○ |
| **Always on** | Passive | Traits, exploration abilities | under ALWAYS ON |

On each turn you **pick one action from the bar**. The everyday choice is your Core Technique. The tactical choice is **when** to spend your once-per-fight ability.

### The starting bar for each class [EB-01]
| Class | Core Technique (every turn) | Once per fight | Reaction | Always on |
|---|---|---|---|---|
| **Vanguard** | Shieldbreak: hit + push, or the target has Strain vs others | — | Stand Before Me (once per fight): take an ally's hit (see below) | Iron Resolve, Siegeborn |
| **Wildstrider** | Skirmisher's Strike: hit, then slip 2 squares | Predator's Snare: Pin a target | — | Keen Instinct, Pathfinder |
| **Shadowblade** | Feint & Slip: hit, then slip 2 squares to cover | Veilstep: vanish 3 squares and become Hidden | — | Exploit Weakness (+1d6 once per turn), Underhand |
| **Luminary** | Radiant Hand: Shield an ally, or 1d8 radiant | Wellspring: heal 1d8 + Insight | — | Guiding Flame, Rite of Clarity |
| **Arcanist** | Weavebolt: 1d8 + Wits, pick an element | Sigilburst: area 2d6, every creature in it Resists | — | Arcane Sense, Runic Insight |
| **Resonant** | Harmonic Cue: ally +1d4, or 1d6 sonic + Strain | — | Grand Refrain (once per fight): ally rerolls +2 | Attunement, Echo of Words |

As you level up, **class-tree skills, specialization skills, racial skills and gear** add more buttons to the bar.

**Weapon techniques use your weapon** [recommended]. A Core Technique that says "weapon attack" (Shieldbreak, Skirmisher's Strike, Feint & Slip) uses your weapon's damage dice and its rarity bonuses. Better weapons make your everyday technique better. Spell techniques get the same boost from a spell focus (§10).

### Stand Before Me at range [owner-approved for playtest]
| Distance to the ally | What happens |
|---|---|
| 1 square (adjacent) | Automatic: you take the hit |
| 2 squares | You dive in: roll **d20 + Grace (+2 if trained in Athletics) vs 12**. Success: move next to the ally and take the hit. Failure: you don't make it in time. Your reaction is used, but the once-per-fight use is **not** spent. Brakka (Grace +1, Athletics trained) succeeds on 9+, about **60%** |
| 3+ squares | Not possible without a special feat or skill, for example a Guardian specialization skill |

### What the four example cards look like
```
BRAKKA — Vanguard              HP 29   Guard 16   Move 5   Init +1
ACTIONS
  ▸ Shieldbreak        +6 vs Guard   1d8+4   + push 1 OR Strain vs others
  ▸ Longsword          +6 vs Guard   1d8+4
  ▸ Mark the Threat ✎  ○  quick action: one ally gets Edge vs a target
REACTION
  ▸ Stand Before Me    ○  take an adjacent ally's hit, reduce by 1d8+3
  ▸ Opportunity Strike
ALWAYS ON
  • Brace ✎ (−2 damage per hit if you didn't move) • Iron Resolve • Stout

WREN — Wildstrider             HP 21   Guard 16   Move 6   Init +4
ACTIONS
  ▸ Skirmisher's Strike  +6 vs Guard  1d8+4, then slip 2 squares
  ▸ Hunting Bow          +6 vs Guard  1d8+4   range 24
  ▸ Predator's Snare  ○  target Resists (Grace) vs 14 or is Pinned
REACTION
  ▸ Opportunity Strike
ALWAYS ON
  • Steady Aim ✎ (+1 ranged if you didn't move last turn) • Keen Instinct

SELA — Luminary                HP 21   Guard 14   Move 6   Init +1
ACTIONS
  ▸ Radiant Hand       ally gains Shielded (+2 Guard)  OR  +6 vs Guard, 1d8+4
  ▸ Wellspring      ○  ally heals 1d8+4 or ends a minor condition
  ▸ Gentle Mend ✎  ○○ heal 1d4+4 (per session)
REACTION
  ▸ Flicker Ward ✎  ○  cut an ally's damage by 1d6
ALWAYS ON
  • Rite of Clarity (stabilize with no roll) • Guiding Flame

PIP — Arcanist                 HP 19   Guard 14   Move 5   Init +3
ACTIONS
  ▸ Weavebolt          +6 vs Guard   1d8+4   range 12   frost/lightning/fire/force
  ▸ Sigilburst      ○  2-square area within 8: Resist (Grace) vs 14, 2d6, half on success
  ▸ Dagger             +5 vs Guard   1d6+3
REACTION
  ▸ Elemental Guard ✎  cut fire/frost/lightning damage by 3
ALWAYS ON
  • Arcane Sense • Small (move through bigger creatures)
```
[proposed] The website's GM tablet, and later a player phone view, show this same card, with the ○ tokens tapped off as abilities are used.

## 4. Three ways an ability works
Every attack, spell or ability resolves in one of three ways. The card always says which.

| Type | Who rolls | Against what | Examples |
|---|---|---|---|
| **A. Attack roll** | You: d20 + attribute + Training | The target's **Guard** | Longsword, bow, Shieldbreak, Weavebolt, Radiant Hand (damage) |
| **B. Resist** | The target: d20 + its Resist | Your **Ability DC** (8 + Training + power attribute) | Predator's Snare, Sigilburst, Harmonic Cue (debuff) |
| **C. Automatic** | Nobody, or just the effect dice | — | Radiant Hand (Shield), Wellspring, Harmonic Cue (buff), Mark the Threat |

- **Areas** [EB-01 + proposed]: every creature in the area Resists separately. Allies in the area are hit too unless the ability says otherwise.
- **Edge and Strain** [EB-01] apply to whoever is rolling: you on an attack roll, the target on a Resist.
- **A natural 20 on an attack roll** [EB-01] is a critical hit: roll the damage dice twice. **A natural 1** always misses.
- [proposed] A natural 20 or 1 on a **Resist** means nothing special: just add the numbers as usual.

## 5. Weapons, range and cover
**Weapons** [EB-01]: light d6, standard d8, heavy d10.
- [proposed] **Melee weapons add Might**, except light weapons, which can use Might or Grace.
- [proposed] **Ranged weapons always add Grace**, including the longbow. This fixes the EB-01 conflict.

**Range** [proposed]
| Weapon | Normal range | Long range (Strain) |
|---|---|---|
| Thrown (dagger, hand axe) | 4 squares | 8 |
| Sling, shortbow, Hunting Bow | 16–24 | double |
| Longbow (heavy) | 30 | 60 |
| Spells | As written (Weavebolt 12, Radiant Hand 6) | No long range |

**Melee reach** [EB-01]: 1 square, which includes diagonals.

*Ranges and cover: owner-approved for playtest.*

**Cover** [proposed]
| Cover | Effect |
|---|---|
| Half (wagon wheel, low wall, another creature) | +2 Guard |
| Heavy (arrow slit, thick tree) | +4 Guard |
| Full | Can't be targeted directly |

## 6. Moving around
- **Opportunity Strike** [EB-01]: when an enemy leaves your reach, you can use your reaction for one weapon attack against it. Abilities that say "without provoking" skip this.
- [proposed] **Difficult terrain** (mud, rubble, deep snow) costs 2 squares of Move per square. Some racial skills ignore it, like Rootstep and Rockset Feet.
- [proposed] You can move through allies but not end your turn in their square. You can't move through enemies unless you're Small (Halflings) and the enemy is bigger.
- **Prone** [EB-01]: standing up costs half your Move.

## 7. Conditions [EB-01]
Exposed · Staggered · Pinned · Prone · Frightened · Hidden · Poisoned · Shielded · Downed. *The full table is in EB-01 §8.* Most end at the end of your next turn or on a successful Resist.

## 8. Damage, healing and going down
- **Damage** [EB-01]: dice + attribute. HP can't go below 0.
- **Healing** [EB-01]: can't go above max HP. Any healing gets a Downed character back up.
- **Downed** [EB-01]: at 0 HP. Each turn, roll a d20: 10 or more is a success. Three successes and you stabilize. Three failures and you've **Fallen**: out of the fight, back at 1 HP afterwards with a Lingering Wound. Taking damage while Downed counts as a failure.
- **No permanent death** [EB-01] unless the player chooses a Heroic Sacrifice.

## 9. Enemies [proposed]
**Stat block format**, so every GM runs enemies the same way:
```
BANDIT ✎                          Threat: Minion · Level 1
HP 9   Guard 12   Move 6   Init +1
Resists  Might +2 · Grace +1 · Vigor +1 · Wits 0 · Insight 0 · Presence −1
ACTIONS
  ▸ Short sword   +4 vs Guard   1d6+2
TRAITS
  • Cowardly: if its leader falls, Resist (Presence) vs 12 or it flees or surrenders
```
### Threat tiers [owner-approved for playtest]
| Tier | What it is | Rough toughness ✎ | Loot ✎ | Morale |
|---|---|---|---|---|
| **Critter** | Slimes, giant rabbits, cave beetles. Beginner monsters, farmable for materials during quests | 1–4 HP, one weak attack | Common materials | Skittish: flees when hurt |
| **Minion** | Bandits, cultists, wolves. Drop in 1–2 hits | ~9 HP at level 1 | Common, small chance of Uncommon | Checks |
| **Standard** | A fair one-on-one fight | ~2× Minion | Common–Uncommon | Checks |
| **Elite** | One signature ability, e.g. a captain's Rally | ~2× Standard | Uncommon, chance of Rare | Checks only when its leader falls |
| **Boss** | Its own mechanics and phases; the end of a quest | ~5×+ Standard, scaled to party size | Guaranteed Uncommon+, chance of Rare/Epic | Fearless |
| **Legendary** | Raid-level threats, like the Crimson Wyrm. Several phases, may act more than once per round, may need several parties | Scaled to every player in the raid | Guaranteed Rare+, chance of Epic/Legendary | Fearless |

**Critters at the table** [recommended]: with only three hours per session, a critter fight shouldn't take a full combat. Resolve a pack of critters in **one quick round**: everyone gets a single attack, then the pack scatters and you roll for drops. Bigger farming happens between sessions through **expeditions** (errands).

### Morale: when enemies give up [recommended]
**The problem it solves.** In D&D, enemies normally fight to the last one standing unless the GM decides otherwise. That causes two problems:
- the end of a fight drags, mopping up the last two bandits who've already lost;
- different GMs make different calls, and in a **shared world with many GMs**, the same bandits shouldn't fight to the death at one table and run at another.

A morale rule gives everyone the same answer.

**How it works**
1. **Triggers.** Check morale when one of these happens:
   - the group's **leader falls**;
   - **half the group** is down;
   - a lone enemy drops to **a quarter of its HP or less**.
2. **The roll.** Each enemy that's still standing rolls **d20 + its Presence Resist vs 12**.
3. **Fail:** it breaks. The GM picks what fits the creature: it **flees**, **surrenders** or **begs for mercy**.
4. **Pass:** it keeps fighting and doesn't check again unless a new trigger happens.
5. **Who never checks:** creatures marked **Fearless**: Bosses, Legendary threats, mindless things (slimes, constructs, most undead) and anything fighting to protect its lair or young.

**In the bandit fight:** the Captain fell, which is a trigger. Both bandits rolled d20 − 1 (their Presence, from the Bestiary) vs 12. Bandit 2 rolled 7 (6), failed, and surrendered. Bandit 1 rolled 15 (14), passed, and kept swinging. That's what happened in the example, but this time a rule decided it, not the GM.

**Why players care**
- **Surrendered enemies are story.** You can question them, hand them to the Guild for **renown**, or let them go. That fits the world-reacts-to-you design.
- **Players can trigger it.** As an action, make a **Command check vs 12** (intimidate) to force a morale check early. This gives Presence characters, like Resonants and some Vanguards, a battlefield role beyond damage.

## 10. Gear in combat [proposed sketch]
| What | How it shows up on the Ability Bar |
|---|---|
| **Weapon rarity** | Better to-hit and damage dice. Common d8 → Uncommon +1 → Rare d10 +1 → Epic d10 +2 + trait → Legendary d12 +2 + unique effect |
| **Armor rarity** | Armor's base protection is already in class Guard. Rarity adds to it: Uncommon/Rare +1, Epic/Legendary +2 |
| **Spell focus** (wand, holy symbol, instrument) | See "Casting" below. Rarity adds to spell attacks and Ability DC, the same way weapons do |
| **Trait gear** | Grants another lineage's trait, like dim-light sight, a short glide or a keen nose |
| **Lineage-attuned gear** | An extra bonus when the wearer's lineage matches |
| **Consumables** | Draughts, flasks, bombs. They use your action and show as ○ tokens |

## 11. Casting [recommended]
### Spell focus
Arcanists use a wand, staff or orb. Luminaries use a holy symbol. Resonants use an instrument or a voice charm.

| | With a focus | Without a focus |
|---|---|---|
| Spell attacks | Normal, plus the focus's rarity bonus | **Strain** (roll twice, keep the lower) |
| Your Ability DC | Normal, plus the focus's rarity bonus | **−2** |
| Healing and buffs | Normal | Normal. Healing never needs a focus, so a disarmed healer can still save someone |

Losing your focus hurts but never shuts you out, and a better focus is the caster's version of a better sword.

**Difficulty of casting.** Adding a separate "casting roll" to every spell would double the rolling for casters and slow every turn, so I'd keep casting to one roll. Difficulty comes in only in tough moments: casting while **Pinned**, while **Prone**, or with an enemy adjacent to you gives your spell attack **Strain**. That's the MMO "you got interrupted" feel without an extra roll each time.

### Sustained spells (concentration)
Some later spells and specialization skills keep going after you cast them: a ward, an illusion, a held storm.
- You can sustain **one** effect at a time. Starting a second one ends the first.
- It lasts until the fight ends, about 10 minutes outside combat, or until you choose to drop it.
- **When you take damage**, roll **d20 + your power attribute vs 10, or half the damage taken if that's higher**. On a failure, the effect ends. Being **Downed** or **Staggered** ends it automatically.
- The Arcanist's **Steady Weave** skill gives Edge on this roll, which gives that skill a clear job.
- **Runes** (Runecasters) are placed objects, not sustained spells. They have their own limit: **2 active runes** at a time.

## 12. Questions for you before approving
| # | Question | Status |
|---|---|---|
| 1 | Ranges and cover | **Approved for playtest** |
| 2 | Morale rule | **Approved** (§9) |
| 3 | Spell focus | **Approved** (§11) |
| 4 | Sustained spells | **Approved** (§11) |
| 5 | Core Technique vs basic attack | **Approved.** Recommendation added in §3: weapon techniques use the weapon's dice and rarity |
| 6 | Stand Before Me reach | **Approved:** automatic at 1 square, a roll at 2 (§3), 3+ only with a special feat |
| 7 | Quick action | **Approved** (§2) |
| 8 | Threat tiers | **Approved**, with Critter and Legendary added (§9) |
