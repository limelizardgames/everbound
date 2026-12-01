# Everbound — Roadmap and Checklist

> **Kept for history (2026-12-01).** The live to-do list is now [`docs/project/05_Open_Items_and_Next_Steps.md`](docs/project/05_Open_Items_and_Next_Steps.md), and the current status is in [`docs/project/01_Overview_and_Status.md`](docs/project/01_Overview_and_Status.md).

Written 2026-11-24 by Claude after reviewing everything in the repo: the EB-00 to EB-12 set, the design docs in `presentation/docs/`, the website (`src/`), the database (`supabase/`) and the build tools.

**How to use this:** work top to bottom. Tick a box (`[x]`) when it's done and add a line to `LOG.md`. Each item says who acts:
- **Owner**: a decision only you can make. The AIs can prepare options, but don't decide.
- **AI**: drafting or building work Claude or ChatGPT can do once the decisions above it are made.

Anything marked Approved in EB-12 stays as it is unless you say otherwise.

---

## Where things stand (updated 2026-11-24, 21:42)

| Area | State |
|---|---|
| Platform (website, cards, booking, GM tools, moderation, PvP) | **Built and live**, but still running **placeholder rules** (4 attributes, Warrior/Mage and so on). No lineage, SP, RP, trained skills, Guard, trials, synergy slot, item rarity or durability in the database yet (Phase 5). |
| Identity (6 classes, 18 specializations, 12 races, 60 lineages, art) | **Approved.** |
| Core Rules (EB-01 **v0.2**) | **Framework approved**: dice, six attributes, combat, enemies and morale, casting, death and recovery. All numbers are playtest values. |
| Gear and crafting | **Approved for playtest** (v0.2): rarity, caps, slots, crafting rolls, loot, prices, durability, binding. |
| Class-tree skills, Tiers I–III (54) | **Draft with numbers.** Reviewed by ChatGPT and revised; awaiting owner sign-off as playtest values. |
| Racial skills: traits, Tier I–II (300) | **Draft with rules** (ChatGPT). Reviewed by Claude and revised; awaiting owner sign-off. |
| Enemies | **Starter Bestiary draft** (ChatGPT): 36 creatures across all six tiers, encounter budgets, all six starting quests, a Wyrm raid sketch. Awaiting owner sign-off. |
| Still without numbers | 18 Discipline Traits, specialization skills, class Tier IV, racial Tier III and capstones, synergies. Not needed until level 5+. |
| World, quests, Chronicle | Seed content written and live. Good enough for a pilot. |
| Business and legal | Plan drafted. Price, playtest date, privacy policy, refund terms, partner terms and trademark check all still open. |
| PDFs (`presentation/pdf/`) | **Out of date.** The current sources are the `.md` files in `presentation/pdf_src/` and `presentation/docs/`. The PDFs must be rebuilt before anything is shared (Phase 0). |

**Next:** play aids and pregenerated characters, then a paper playtest. The website waits until after the playtest.

---

## Phase 0: Keep the two-AI workflow clean (quick, do now)

- [ ] **AI:** Add a `.gitattributes` line-ending fix so the ~154 "changed" files stop showing as changed. Local only; it goes up with the first push.
- [ ] **AI:** Make each document have **one editable source**. Right now the PDF build reads from several places, including a file that isn't in the repo (the Guild Trials source came from an old upload folder) and a live database query (World and Lore). Proposal: `presentation/pdf_src/*.md` becomes the only thing anyone edits, and the build script just renders those to PDF. Also fix the hard-coded `/home/user/...` paths.
- [x] **Owner:** Decide how Claude and ChatGPT split the work. **Done 2026-11-24:** Phase 3 split, with Claude on gear and crafting and ChatGPT on the bestiary, each reviewing the other's draft. A simple option: one drafts a section, the other reviews it, both log it. Or split by area (for example, one on rules and content, the other on business and lore).

## Phase 1: Quick naming decisions (one sitting)

Cheap to decide, and they block the trademark check, card printing and website text.

- [x] **Owner:** Rename **the Ashen Covenant** (EB-07). Keep it clear of race words (ash, ember, cinder, smoke, wyrm, crimson). Ideas on file: The Sealbreakers, The Hollow Accord, The Order of the Open Gate. **Rule from the owner:** no "Everbound" in world names, since each season can have its own world. **Done 2026-11-24: The Sleeper's Hand**, this season's rival faction only.
- [x] **Owner:** Retitle **guild rank C "Vanguard"** (EB-09), which clashes with the class. Ideas on file: Warden, Sentinel. **Done 2026-11-24: Veteran.** (Rank D "Pathfinder" also matches a Wildstrider ability; owner chose to keep both.)
- [x] **Owner:** Reword **Oath I** for opt-in PvP (EB-08). **Done 2026-11-24:** "Raise no blade against a guildmate outside the field of honour."
- [x] **Owner:** Fix a small age-rating mismatch. EB-12 says "some quests rated 15+", but EB-08 says "15+ or 18+", and the website allows ratings up to 18+. Pick one. **Done 2026-11-24:** 15+ is the top rating (no 18+), and ages 15–17 need a playing adult in the same session: a parent/guardian or an adult the guardian names in writing.
- [x] **AI:** Update EB-07, EB-08, EB-09 and EB-12 to match. *(Done 2026-11-24. The live site still needs the push and database steps in LOG.md.)* The live site changes through Command Center → Names & Lore (no code needed).

## Phase 2: Lock the Core Rules framework (the keystone)

EB-01 §14 already proposes an answer for each one. You can accept, change or reject each.

- [x] **Owner:** Review `presentation/docs/Everbound_Combat_Guide_v0.2_draft.md` (guided first battle + full combat rules). **Done 2026-11-24: battle rules approved for playtest.**
- [x] **Owner:** Dice. Proposed: d20 + attribute + training vs a target number. **Approved with the battle rules.**
- [x] **Owner:** Attributes. Proposed: six (Might, Grace, Vigor, Wits, Insight, Presence) instead of the website's four.
- [x] **Owner:** Death. Proposed: no permanent death without the player's consent; falling leaves a Lingering Wound.
- [x] **Owner:** HP between sessions. Proposed: full reset at check-in; injuries carry over only as story.
- [x] **Owner:** Starting numbers. Proposed: accept EB-01's HP, Guard and damage as **playtest values**, not final.
- [x] **AI:** Merge the Combat Guide into EB-01 (Core Rules v0.2). *(Done 2026-11-24.)*
- [x] **AI:** Record the decisions in EB-12 and mark the EB-01 **framework** Approved, with numbers still Draft.

## Phase 3: Make levels 1 to 4 playable (needed for the first playtest)

A pilot player reaches about level 4 in the first couple of months (5 SP, 2 RP). So only the first tiers need numbers now; higher tiers can wait.

- [x] **ChatGPT: Starter bestiary draft.** [GM roster and encounter budgets](presentation/docs/Everbound_Bestiary_v0.1_draft.md) cover the six starting quests. Expanded to 36 creatures. ChatGPT addressed Claude's review on 2026-11-24. Claude reviewed the expansion (2026-11-24); owner sign-off and table testing pending.
- [x] **Claude (assigned 2026-11-24):** **Gear list.** *v0.2 approved for playtest 2026-11-24 (file `Everbound_Gear_and_Crafting_v0.1_draft.md`).* Armor (EB-01 mentions armor but never says what it does to Guard), weapons, shields, the adventurer's pack and prices against the 50 starting gold. Line up the crafting items' "Table effect" text with the same numbers. **Owner direction (2026-11-24):** lean into gear. Each rarity tier (common → legendary) needs a stat step, and crafting needs percentage chances to come out one or more rarities higher, perhaps better with higher profession skill. Also: **trait-granting gear** (borrow another lineage's trait) and **lineage-attuned gear** (extra bonus for a matching lineage). Characters stay even at creation (EB-12, Lineage parity).
- [x] **ChatGPT: Racial-skills translation draft.** [Key and all 60 lineages](presentation/docs/Everbound_Racial_Skills_Key_v0.1_draft.md) contain the compact table key and 300 applied rules, preserving source Effects and Limits. Claude reviewed it and fixed Stone Drive and the small nits (2026-11-24); owner sign-off and playtesting pending.
- [x] **Claude (assigned 2026-11-24):** **Numbers for the class-tree skills, Tiers I to III** (54 skills: 6 classes × 3 paths × 3 tiers). Tier IV can wait. *Draft v0.1 written 2026-11-24 (`presentation/docs/Everbound_Class_Tree_Numbers_v0.1_draft.md`); ChatGPT reviewed it and Claude revised it; owner sign-off pending.*
- [x] **Claude:** **Printable character sheet** (2026-11-25: `presentation/sheets/`, 2 pages, also prints pregens from data).
- [ ] **ChatGPT:** **Player's Guide** and a **one-page player quick-start** (assigned 2026-11-25).
- [x] **Claude:** **Two-sided creature and NPC card system** (2026-11-25: `presentation/cards/`; first 7 cards).
- [ ] **ChatGPT:** **Card data** for every other bestiary creature and the quest NPCs (assigned 2026-11-25).
- [x] **Claude:** **Weapons and items catalog** with starting-kit choices (Gear §18–21, 2026-11-25; owner review pending).
- [x] **Claude:** **Ability Bar cards** for all six classes (2026-11-25: `presentation/cards/ability_bars.json`, built with `build_ability_cards.py`).
- [x] **Claude:** **Player battle guide** with a turn-by-turn fight and everything outside combat (2026-11-25: `presentation/docs/Everbound_Player_Battle_Guide_v0.1_draft.md`).
- [x] **Owner:** How much **XP** a session awards. *2026-11-26: XP comes from finishing quests, scaled by difficulty and type (EB-01 §10); numbers are playtest values awaiting owner confirmation.*
- [x] **Claude:** **Creature Guide web page** (2026-11-26): searchable creature/NPC stats with HP auto-scaled for party size and level, an encounter budget tray and a player view. Published at https://claude.ai/artifact/DJ1qv7oLGVFvPtQg318iTN.
- [x] **Claude:** **Character options guide** comparing all classes, races and lineages (2026-11-26: generated by `presentation/tools/guides/build_character_options.py`).
- [x] **Claude:** **Test-pilot kit** (2026-11-26): `presentation/docs/Everbound_Test_Pilot_Quick_Start_v0.1_draft.md` (organizer's print list, 3-hour plan, fast build) and `presentation/docs/Everbound_Test_Pilot_Session_v0.1_draft.md` (*The Founding Charter*: world opening, backstory round, a Quest Board of six quests). Both in the Playtest Packet.
- [x] **Claude:** Creature Guide shows ChatGPT's card art (2026-11-26, republished).
- [ ] **ChatGPT (assigned 2026-11-25):** **GM screen / cheat sheet**: difficulties, conditions, Downed rules, encounter budget and session checklist on one or two pages.
- [ ] **Owner:** Review and approve the above as **playtest values**.

## Phase 4: Paper playtest (before touching the website)

- [ ] **Owner:** Run 1 to 3 internal sessions with friends, on paper, with pregenerated characters. Use one or two of the starting quests.
- [ ] **AI:** Make 6 pregenerated characters, one per class, using a spread of races and lineages.
- [ ] **Owner + AI:** Write down what felt slow, too strong or too weak, and adjust EB-01. Then mark the playtested numbers Approved.

## Phase 5: Bring the website up to the rules

EB-12 already approves "the website tracks SP, RP, synergy slots and Guild Trials" and "switches to the final classes, races and lineages". None of that is built yet. **Do this after Phase 4** so the database shape is settled.

- [ ] **AI:** New `rule_sets` entry: 6 attributes, 12 races, 60 lineages, 6 classes and the level table. The old placeholder ruleset stays for any test characters.
- [ ] **AI:** Database: add lineage, trained skills and Resists, Guard, move, Recovery Dice, ability uses, SP/RP spent, the skills bought, active specialization, Guild Trial records (the EB-06 record template), synergy slot and Lingering Wounds. Purchases are checked in the database, like everything else.
- [ ] **AI:** Character creator follows EB-01 §3 step by step (race → lineage → class → points → HP/Guard → gear).
- [ ] **AI:** Replace the hard-coded Warrior/Mage class preview on the home page, and update the races, classes and How It Works pages.
- [ ] **AI:** Booking check for the playing-adult rule: a 15–17-year-old can't book a 15+ quest unless their linked parent/guardian or guardian-named adult is booked into the same session. Until then, the GM checks at check-in.
- [ ] **AI:** GM tablet roster shows the new fields (HP, Guard, conditions, uses, Recovery Dice).
- [ ] **AI:** Level-up screen: spend SP and RP, with the tier rules enforced.
- [ ] **AI:** Update the SQL tests, then rebuild `setup.sql`.
- [ ] **Owner:** Run the new database migration on the live Supabase project (the AIs don't have that key, by design).
- [ ] **Claude:** Push to GitHub when you say it's ready. **Note: every push to `main` redeploys the live site automatically**, so website work gets pushed as one finished batch.

## Phase 6: Pilot readiness (business, legal, operations)

Can run alongside Phases 3 to 5.

- [ ] **Owner:** Seat price (guess on file: $15) and the first playtest date (guess on file: January 2027).
- [ ] **Owner:** Store partner terms and revenue share.
- [ ] **AI drafts, Owner approves (lawyer recommended):** a guardian consent form that names the playing adult for 15+ quests; privacy policy, refund and no-show terms, Tavern rules for ages 13 to 17, then a legal review of the Code of Conduct.
- [ ] **Owner:** Trademark check on "Everbound" and the final faction names (after Phase 1).
- [ ] **Owner:** Set up an email sender (SMTP) in Supabase, turn **Confirm email** back on, and set up backups (Supabase Pro, about $25/month).
- [ ] **Owner:** Card printing quotes, then print the 12 founding cards. **Wait until the rank names are final** (Phase 1).
- [ ] **Owner + AI:** Recruit and brief Guild Masters. Give them the GM screen, the bestiary and a run-through of the Command Center (EB-11).

## Phase 7: After the pilot starts

Needed when players reach level 4 to 5, so roughly a month or two into the pilot.

- [ ] **Owner:** Settle the Guild Trials questions (EB-06 §7): the SP milestone, Standard or Field trial by default, retries, group help and cross-specialization training.
- [ ] **AI:** Numbers for the 18 Discipline Traits and the specialization Tier I to II skills, then Tiers III to IV.
- [ ] **AI:** Finish racial Tier III skills and the capstones (players can reach a capstone at level 9).
- [ ] **AI:** Synergies (EB-05). They need a specialization Tier I skill, a racial Tier II skill and a synergy slot, so they're late-game. Since techniques on the same specialization share one effect, only **18 effects** need numbers, not 360.
- [ ] **Owner:** Beastwarden companion rules, retraining cost and the other open items in EB-02 §10.2.
- [ ] **Later:** online payments (Stripe), the first two-sided Crimson Wyrm raid, more GMs and stores, then public launch.

---

## If the playtest really is January 2027

That's about 5 to 6 weeks away. Phases 1 to 4 fit if the decisions come quickly. Phase 5 (website) is the tightest part. A safe fallback: run the first pilot sessions with **paper character sheets**, using the website only for cards, booking, XP, gold, renown and the world. Then move characters onto the site once Phase 5 lands.
