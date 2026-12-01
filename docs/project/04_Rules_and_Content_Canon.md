# Rules and content canon: which document is current

*Compiled by Claude, 2026-12-01. When two documents disagree, the one listed here as current wins, and EB-12 wins
over everything. "Approved" means recorded as approved in EB-12; "playtest values" means the numbers may still
change after beta.*

## The rulebook set (`presentation/pdf_src/`, EB-00 to EB-12)
| Book | Covers | Status |
|---|---|---|
| EB-00 Index | Overview of the set | Reference |
| **EB-01 Core Rules (v0.2)** | Dice, six attributes, combat, enemies and morale, casting, death and recovery, XP | **Framework approved**; numbers are playtest values |
| EB-02 Classes and Specializations | 6 classes, 18 specializations, trees | Identity approved; Tier IV, specialization skills and Discipline Traits have no numbers yet |
| EB-03 Races and Lineages | 12 races, 60 lineages | Approved |
| EB-04 Racial Skill Trees | Racial trees v1.1 | Roster approved; Tier III and capstones have no numbers yet |
| EB-05 Lineage Specialization Synergies | Synergy techniques | Names approved; effects come later (only 18 effects needed) |
| EB-06 Guild Trials | Specialization trials | **Open questions** (SP milestone, format, retries, group help, cross-training) |
| EB-07 Allegiances and PvP | Factions, opt-in PvP | Approved |
| EB-08 Code of Conduct | Oaths, ages (top rating 15+, playing adult for 15–17) | Approved; legal review pending |
| EB-09 World and Lore | The original world text (v1.1, Nov 24) | Draft. **Season 1 detail now lives in `presentation/world/`.** |
| EB-10 Business and Operations | Pricing, venues, legal | **Open** (price, date, legal documents) |
| EB-11 Platform and GM Handbook | The website and GM tools | Reference; operating detail is in `docs/OPERATIONS.md` |
| **EB-12 Decisions Log** | Every decision | **Source of truth** |

The built PDFs in `presentation/pdf/` and the loose copies on the owner's computer can lag behind these sources.
Rebuild them before sharing.

## Working documents (`presentation/docs/`)
| Topic | Current document | Status |
|---|---|---|
| Core rules | `pdf_src/EB-01_Core_Rules.md` | See above. **Superseded:** `Everbound_Core_Rules_v0.1.md` (kept for history). |
| Worked combat examples | `Everbound_Combat_Guide_v0.2_draft.md` | Merged into EB-01; kept as examples |
| Classes and progression | `Everbound_Complete_Character_Progression_Compendium_v1.3.md` | Approved names and roster |
| Class-tree numbers (Tiers I–III, 54 skills) | `Everbound_Class_Tree_Numbers_v0.1_draft.md` | **Draft, awaiting sign-off** as playtest values |
| Racial trees | `Everbound_Racial_Skill_Trees_v1.1.md` | Approved roster |
| Racial skills key (300 applied rules) | `Everbound_Racial_Skills_Key_v0.1_draft.md` | **Draft, awaiting sign-off** |
| Synergies | `Everbound_Lineage_Specialization_Synergy_Techniques_v1.1.md`, `Everbound_Lineage_Synergies_v1.1.json` | Names approved |
| Gear, items, prices, durability | `Everbound_Gear_and_Crafting_v0.1_draft.md` (contents are **v0.2**) | **Approved for playtest** |
| Crafting, professions, gathering, masters | `Everbound_Crafting_and_Gathering_v0.1.md` | **Approved** 2026-11-30; numbers marked ✎ are playtest values |
| Crafting player guide | `Everbound_Choosing_Your_Crafts_v0.1_draft.md` | Draft |
| Shops | `Everbound_Highmere_Shops_v0.1_draft.md`, the PDFs in `presentation/SHOPS/` | Draft |
| Creatures | `presentation/cards/cards.json` (43 approved), `presentation/world/world_creatures.json` (Season 1, balance v0.3) | 43 cards **approved**; the rest **draft** (balance v0.3) |
| Creature roster (original) | `Everbound_Bestiary_v0.1_draft.md` | **Superseded** by the cards and the world data; kept for history |
| GM aids | `Everbound_GM_Screen_v0.1_draft.md`, the GM Table and the Co-GM (`docs/CO_GM.md`) | Draft |
| Quest script | `Everbound_Missing_Caravan_Session_Script_v0.1_draft.md` | **Approved** (playtested 2026-11-28) |
| Player guides | `Everbound_Players_Guide_v0.1_draft.md`, `Everbound_Quick_Start_v0.1_draft.md`, `Everbound_Player_Battle_Guide_v0.1_draft.md` | Drafts; inputs for the beta rule books |
| Test-pilot kit | `Everbound_Test_Pilot_Quick_Start_v0.1_draft.md`, `Everbound_Test_Pilot_Session_v0.1_draft.md`, `Everbound_Playtest_Feedback_Form_v0.1_draft.md` | Drafts, used for the first paper playtest |
| Character options | `Everbound_Character_Options_v0.1_draft.md` | **Generated**: rebuild, don't edit |
| Lineage lore | `Everbound_Lineage_Bios_v0.1_draft.md`, `Everbound_Race_Intro_Pages_v0.1_draft.md`, `Everbound_Race_and_Lineage_Histories_v0.1_draft.md` | Drafts; the source text of the Player Edition |
| **Races & Lineages Player Edition** | `Everbound_Races_and_Lineages_Player_Edition.pdf` (73 pages), with `Everbound_Lineages_Cover.pdf` and `Histories_of_the_Twelve_Peoples.pdf` | **Finished.** Earlier versions are archived on the owner's computer. |
| Playtest packet | `presentation/Everbound_Playtest_Packet.html` | Compiled 2026-11-29; rebuild with `tools/pdfs/build_packet.py` |

## Season 1 world (`presentation/world/`)
| What | Where | Status |
|---|---|---|
| Regions, places, people, creatures, towns, encounters, contracts, quests | `data/*.py`, built into `world.json`, `world_creatures.json` and `supabase/world_season1.sql` | Draft; approved as enough for beta |
| Map | `map/caldreth_atlas*.svg`, the site terrain `public/world/map-terrain.webp`, geography (`geography.json`, `place_briefs.md`) | Current. The painted map was set aside; it will be reworked by hand. |
| Names approved 2026-11-30 | Rivers (Aldwen, Rimewater, Silverrun, Ironwater, Hollowbrook), the Dawnward Sea; the Sunscour and the Galeward on the chart this season | Approved |

## Platform
| What | Where |
|---|---|
| How to run sessions, approvals, the GM Table, raids | `docs/OPERATIONS.md` |
| Character system design | `docs/CHARACTER_SYSTEM_SPEC.md` |
| Co-GM (models, budget, NPC memory) | `docs/CO_GM.md` |
| Setting up a fresh copy | `docs/SETUP.md` |
