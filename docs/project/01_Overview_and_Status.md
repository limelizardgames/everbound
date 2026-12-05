# Everbound: overview and status

*Compiled by Claude, 2026-12-01, from the repo, `LOG.md` and EB-12. Read this first; it replaces the need to dig
through old chats. Update it when the big picture changes.*

## What Everbound is
A persistent, in-person fantasy tabletop game run by Lime Lizard Games, with a companion website.
- **Players** carry a physical QR guild card and build one adventurer. They book hosted sessions at a partner game
  store, earn XP, gold and renown, craft, trade, and watch their choices change a shared world.
- **Feel:** a mix of an MMORPG and D&D (owner, 2026-11-24). No permanent death without consent; fights should be
  intense because there's no other repercussion.
- **Season 1:** the realm of **Caldreth**. The rival faction is **the Sleeper's Hand**; **Brother Calloway** is
  secretly the Hollow Prophet; the season builds towards the **Crimson Wyrm** raid. World names never use "Everbound".
- **Who works on it:**
  - **The owner** decides and approves.
  - **Claude** builds and pushes code, writes rules and integrates.
  - **ChatGPT (Codex)** drafts, illustrates and reviews, locally only.

  See `03_How_We_Work.md`.

## Status at a glance (2026-12-01)
| Area | State |
|---|---|
| **Website** | **Live** at https://everbound.limelizardgames.com. Booking, guild cards, portal, Tavern, auction, errands, world map, Chronicle and raids, plus the GM Command Center. |
| **Character builder** | **Live.** Online sheets with GM approval, live play sheets, and AI portraits with a monthly budget. |
| **GM Table** | **Live.** Check-in and walk-ins, party cards, quest scripts, foe and initiative tracker, **Loot & notes** (gold, items and journal notes per adventurer, paid on approval), Gather & craft, the Co-GM, a picture search across every rule, creature, person and item, and session reopen. Players keep their own notes on each session they booked. |
| **Co-GM** | **Live** (OpenAI, about $25 a month cap). Quick rules calls, off-script story help, and NPC memories the GM saves. The three test quests in `docs/TEST_QUESTS_COGM.md` haven't been reported back yet. |
| **Crafting** | **Live.** Professions (dabble cap 3, two specializations), masters, gathering and harvest, gear rarity, recipe book, the Recipe Workshop for inventions and licences, and quick crafts. |
| **Core Rules** (EB-01 v0.2) | **Framework approved**; numbers are playtest values. |
| **Identity** | **Approved**: 6 classes, 18 specializations, 12 races, 60 lineages, art. |
| **Gear & crafting rules** | **Approved for playtest.** |
| **Class-tree numbers (T I–III), racial skills key** | **Draft**, awaiting owner sign-off. |
| **Creatures** | 43 approved playtest cards, plus the Season 1 population (111 world creatures and templates) on balance v0.3 (**draft**). |
| **World** | **Season 1 Caldreth** (draft, approved as enough for beta). 12 regions, including the Sunscour Expanse and the Galeward Spires on the widened chart; 51 places; 142 people with cards; 24 town guides; contracts; encounters. |
| **Art** | **Complete for beta**: every creature, person, place, item, shop and condition has a picture; class abilities use six emblems. The painted world map was set aside; it will be reworked by hand. |
| **Cards** | Approved deck (43) plus 12 region decks, as Letter PDFs in the owner's `Everbound/Cards` folder. |
| **Books** | Races & Lineages Player Edition (73 pages) is done. The **beta rule books are the next big job** (EB-12, "Beta rule books"). |
| **Business & legal** | **Open**: seat price, playtest date, legal documents, SMTP and backups, trademark check. |

## The next few things
See `05_Open_Items_and_Next_Steps.md` for the full list. In short:
1. Run the Co-GM test quests and report back.
2. Compile the **beta rule books** (no quest book).
3. Owner sign-offs on the draft numbers (class trees, racial key, balance v0.3, Season 1 world).
4. Business and legal decisions before public sessions.

## Where to look
- `02_Where_Everything_Lives.md`: the repo, the site, Supabase, the owner's folders, artifacts.
- `03_How_We_Work.md`: Claude/ChatGPT/owner rules, the SQL and push routine, the log.
- `04_Rules_and_Content_Canon.md`: which document is current for each rules topic.
- `05_Open_Items_and_Next_Steps.md`: everything still open.
- `presentation/pdf_src/EB-12_Decisions_Log.md`: **the source of truth** for decisions.
- `LOG.md`: every change, in order.
