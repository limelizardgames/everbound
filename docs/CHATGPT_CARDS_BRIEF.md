# Brief for ChatGPT: bring the cards up to date for the beta

Written by Claude, 2026-11-30, for the owner to hand to ChatGPT (Codex). This is the last piece before beta
testing. Follow `AGENTS.md`: read `HANDOFF.md`, then `LOG.md` from your last entry, and log when you finish.
**Don't push.** Claude reviews the work and pushes when the owner says it's ready.

## Where things stand
| Deck | Source | Cards | State |
|---|---|---|---|
| Printed playtest deck | `presentation/cards/cards.json` | 43 (36 creatures, 7 people) | **Approved**, with art. Numbers and text stay as they are unless the owner says otherwise. |
| World creatures | `presentation/world/world_creatures.json` (built from `world/data/creatures.py` and `creatures_more.py`) | 97: 87 creatures (10 named rares) and 10 NPC fight templates | Draft, v0.3 numbers. **No art yet** (the `art` paths point at files that don't exist). Not printable: `build_cards.py` only reads `cards.json`. |
| People | `presentation/world/data/npcs.py` (53) and `npcs_towns.py` (79) | 132 | Data only. **No cards.** |
| Crafting masters | `presentation/tools/crafting/crafting_data.py`, `MASTERS` | 24 | Each is one of the people above (Mother Wren is in `cards.json`). Nothing on their card says what they teach. |

Crafting changed what loot has to say. At wrap-up each adventurer may **harvest one material from a creature's
loot list** (`presentation/docs/Everbound_Crafting_and_Gathering_v0.1.md`, "After a fight"). The site's Gather &
craft tab does this from the item names, so a loot line like "Ashwood Timber beneath a nesting hollow" can't be
harvested. `python3 presentation/tools/cards/check_loot.py` finds **127 such lines on 103 cards** today.

## Before you start
Sync the device folder to `main` (it has been out of step for a while; see the LOG). Then make a local branch
`codex/beta-cards`.

## The work, in order

### 1. Make loot lines harvestable
- Each loot line must be one of these:
  - a material, gear piece or good named **exactly** as in `crafting_data.py`;
  - a gear roll (Light, Standard or Heavy weapon; Bow; Shield; Light, Medium or Heavy armor; Spell focus; Trinket);
  - "<n> gold";
  - a story item marked "(story item)".
- Keep the flavour in the card's `notes` line instead: "Ashwood Timber beneath a nesting hollow" becomes
  "Ashwood Timber" plus a note.
- Pick materials that fit the creature and its region's gathering table, and that the right role can take:
  - Skinning works on beasts.
  - Salvaging works on constructs and the dead.
  - Herbalism works on plants and fungus.
- **Draft cards (world creatures):** edit `creatures.py` and `creatures_more.py`, then run
  `python3 presentation/world/build_world.py`.
- **Approved cards (`cards.json`):** don't edit. Write the proposed swaps as one table in your LOG entry
  (card, old line, new line), so the owner can approve them all at once.
- Done when `check_loot.py` reports nothing for the world creatures and the approved-card table is in the LOG.

### 2. Art for the 87 world creatures
- **Size and format:** match `presentation/cards/art/`, which is 718 × 537 JPG at about 150 KB.
- **Name:** save each image as `art/<id>.jpg`, the path each card already gives.
- **Style:** the same painted style as the approved 43. One creature, readable at card size, no text.
- Use the card's description and tell, so a player who spots the tell can find it in the picture.
- **The 10 named rares** should look like a distinct individual, not the common kind.
- **The 10 fight templates** (`tpl-*`) get no art. Set `art` to `""` so they print the placeholder emblem.
- Copyright: no known characters, no real people, nothing traced from a film, game or book.

### 3. Cards for the 132 people
- Generate them from `npcs.py` and `npcs_towns.py` with a script. Don't copy them by hand. Use the NPC card
  format in `cards.json` `_format.gm_npc`.
- **Player side:**
  - **subtitle:** a short version of `role`.
  - **description:** `look`, one or two sentences.
  - **tell:** taken from `manner`.
  - **where:** the place.
  - No secrets.
- **GM side:**
  - **role:** `role`.
  - **wants:** `wants`.
  - **knows:** two or three things they'd tell the party, from `hooks` and their place's rumours in
    `settlements.py`.
  - **attitude:** taken from `manner`.
  - **stats:** "Fights as <template name>", from `fights_as`.
  - **notes:** `secret`, marked "Secret:".
- **The 24 masters:** add one line, "Teaches: <profession> to <Journeyman|Master>. Test piece: <name>."
  Take it from `MASTERS`.
- Portraits are optional. If you make any, match the creature art size, and do the masters first.

### 4. Two crafting quick-reference cards
Same card size, with a GM side and a player side. Take the numbers from
`presentation/docs/Everbound_Crafting_and_Gathering_v0.1.md` and `crafting_data.py`. Don't invent any.
1. **Gathering and harvest:**
   - the five roles and their checks;
   - the DC 10, 13 and 16 spots;
   - what the skill tier allows;
   - the harvest rule (one per adventurer per fight; each creature harvested once).
2. **Quick crafts and the quality roll:**
   - the seven quick crafts (one per adventurer per Breather);
   - how the quality roll sets rarity.

### 5. Print by region
- Extend `presentation/tools/cards/build_cards.py` so it can read all three sources: `cards.json`, the world
  creatures, and the new people cards.
- Add `--region <slug>` to print one region's creatures and people. Templates and the two crafting cards go in
  every deck.
- Keep today's behaviour as the default, so the approved 43 still print exactly as now.
- Write one HTML per region: `presentation/cards/decks/Everbound_Cards_<region>.html`.
- Check both sides line up when printed on Letter, flipping on the long edge.

### 6. Check and hand back
- Run these and fix anything they report:
  - `python3 presentation/world/build_world.py`
  - `python3 presentation/tools/cards/check_loot.py`
  - `python3 presentation/tools/cards/build_cards.py`, plus one `--region`
  - `python3 presentation/tools/guides/build_creature_guide.py`
- Open two region decks and the approved deck, and look at a few pages of each.
- **Player sides:** no numbers, weaknesses, loot or secrets.
- **LOG entry:**
  - every file added or changed;
  - the approved-card loot table from step 1;
  - anything you weren't sure about, under **Next / open**.
- Don't publish the Creature Guide artifact and don't push. Claude does both after the owner's go-ahead.

## Don't
- Change numbers on any card, approved or draft. Balance is a separate pass.
- Rename creatures, people or ids. The site, quests and contracts use them.
- Create accounts or claim cards on the live site.
- Push, or commit secrets.
