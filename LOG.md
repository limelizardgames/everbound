# Everbound — Shared Work Log

One log for every AI (Claude, ChatGPT/Codex) and person working in this repo.

## How to use this log

**Before you start:**
1. Scroll to the bottom and find the **last entry with your own name** (`Claude` or `ChatGPT`).
2. Read **every entry below it**. That's what changed since you last worked.
3. If you have no entry yet, read the whole log.
4. Run `git pull` (or `git status` if working locally) before touching anything.

**When you finish a task (or stop for the day), add an entry at the bottom.**
- Newest entries go at the **bottom**. Never edit or delete someone else's entry.
- Time is US Central (America/Chicago). Get it with `date` or your clock, don't guess.
- List every file you added, changed, moved or deleted.
- If you didn't finish, say so under **Next / open** so the other AI can pick it up.

### Entry template

```
### YYYY-MM-DD HH:MM CT — <Claude | ChatGPT> (<where: cloud session, Codex, desktop>)
**Task:** what the owner asked for, in one line
**Changed:**
- `path/to/file` — added | edited | moved | deleted: what and why
**Branch / commit:** branch name, short commit hash (or "not committed")
**Decisions:** anything decided or approved by the owner (also record in EB-12)
**Next / open:** unfinished work, questions for the owner, warnings for the other AI
```

---

## Log

### 2026-11-24 (time not recorded) — Claude (cloud session)
**Task:** Add presentation files and build tools to the repo.
**Changed:**
- `presentation/` — added: design docs, PDF set EB-00 to EB-12, PDF sources, lineage art, overview deck, build tools
- `HANDOFF.md` — added: shared handoff notes
**Branch / commit:** main, 25e54e4
**Decisions:** none
**Next / open:** Whiteboard cleaned to about 200 elements; detail lives in the PDFs. Build tool paths in `presentation/tools/` are hard-coded to the old build machine.

### 2026-11-24 09:31 CT — Claude (cloud session, via desktop app)
**Task:** Create a shared log so Claude and ChatGPT can see what the other changed.
**Changed:**
- `LOG.md` — added: this file
- `AGENTS.md` — added: tells ChatGPT/Codex to read HANDOFF.md and LOG.md first (Codex reads AGENTS.md automatically)
- `CLAUDE.md` — added: same instructions for Claude (Claude Code reads CLAUDE.md automatically)
- `HANDOFF.md` — edited: points to LOG.md; old "Log" section moved into this file
**Branch / commit:** main, not committed
**Decisions:** owner wants every AI to log changes here with date and time.
**Next / open:** About 154 files show as modified in `git status`, but it's only Windows line endings (CRLF), no real content changes. A `.gitattributes` file would fix it; waiting on the owner.

### 2026-11-24 09:34 CT — ChatGPT (Codex desktop)
**Task:** Read the shared working directions and persist them for future Everbound sessions.
**Changed:**
- `../AGENTS.md` — added: project-level entry point directing sessions to the repository guidance, handoff, and shared log.
- `AGENTS.md` — edited: made the first-session full-log read, ChatGPT log identity, append-only entries, actual Central timestamps, complete file lists, unfinished work, and decision recording explicit; included the existing live-data rule from HANDOFF.md.
- `LOG.md` — edited: appended this task entry; preserved prior entries.
**Branch / commit:** main, not committed (existing working changes preserved; no branch or commit created).
**Decisions:** owner requested persistent project directions; no game or business decisions changed.
**Next / open:** Parent project guidance is outside the Git repository and remains local. Repository AGENTS.md and LOG.md were already untracked; these files still need to be included in a future commit to travel with the repository. No application code changed.

### 2026-11-24 13:02 CT — Claude (cloud session, via desktop app)
**Task:** Catch up on ChatGPT's 09:34 entry and keep both agents on the same rules.
**Changed:**
- `CLAUDE.md` — edited: now imports `AGENTS.md` instead of keeping its own copy, so the rules can't drift apart. `AGENTS.md` is the single source of shared rules.
**Branch / commit:** main, not committed
**Decisions:** none
**Next / open:** `LOG.md`, `AGENTS.md`, `CLAUDE.md` and the `HANDOFF.md` edit are still uncommitted, and the CRLF line-ending noise (~154 files) is still unfixed. Both are waiting on the owner. ChatGPT: edit shared rules in `AGENTS.md` only.

### 2026-11-24 13:05 CT — Claude (cloud session, via desktop app)
**Task:** Record who pushes to GitHub.
**Changed:**
- `AGENTS.md` — edited: added rule "Only Claude pushes to GitHub, and only when the owner says the work is ready."
- `HANDOFF.md` — edited: same rule under "Rules for everyone"
**Branch / commit:** main, not committed
**Decisions:** Owner (13:05): Claude makes the final GitHub push, a good while from now, after things are polished and nailed down. ChatGPT does not push. Workflow decision only, so it's not in EB-12.
**Next / open:** Everything stays local until the owner calls it ready. The CRLF line-ending fix will go into that first push.

### 2026-11-24 13:10 CT — Claude (cloud session, via desktop app)
**Task:** Review everything in the project and write a prioritized checklist of what to work on, in order.
**Changed:**
- `ROADMAP.md` — added: where things stand, plus 46 checklist items across Phases 0 to 7, each marked Owner (decision) or AI (work)
- `HANDOFF.md` — edited: lists ROADMAP.md in "What's where" and points to it from "Open decisions"
- `AGENTS.md` — edited: new step 3, "Check ROADMAP.md for what to work on next"
**Branch / commit:** main, not committed
**Decisions:** none. The checklist is a recommendation; the owner decides.
**Next / open:** Findings to know: (1) the live site still uses placeholder rules (4 attributes, Warrior/Mage, Half-Elf) and has no fields for lineage, SP, RP, trials or synergy slots, even though EB-12 approves tracking them; (2) there are no enemy stat blocks, armor rules or gear list anywhere, so GMs can't run a fight from the docs yet; (3) the PDF build reads a Guild Trials file that isn't in the repo and pulls World/Lore from a database query. Recommended order: Phase 1 naming decisions, then Phase 2 Core Rules, then a paper playtest, then the website. When ticking a ROADMAP box, log it here too.

### 2026-11-24 16:41 CT — Claude (cloud session, via desktop app)
**Task:** Phase 1 renames (ROADMAP): guild rank C, Oath I, faction name.
**Changed:**
- `presentation/pdf_src/EB-09_World_and_Lore.md` + `.html` — edited: rank C "Vanguard" → **Veteran**; removed the "To review" note; v1.1, Nov 24
- `presentation/pdf_src/EB-08_Code_of_Conduct.md` + `.html` — edited: Oath I → "Raise no blade against a guildmate outside the field of honour."; meaning now mentions opt-in, refereed PvP; removed the "Pending" note; v1.1, Nov 24
- `presentation/pdf_src/EB-12_Decisions_Log.md` + `.html` — edited: added Approved rows (rank C Veteran; rank D and the Wildstrider ability both stay "Pathfinder"; Oath I; Seasons rule); removed both items from "Still open"; v1.1, Nov 24
- `presentation/pdf_src/EB-00_Index.md` + `.html`, `manifest.json` — edited: EB-08, EB-09, EB-12 now v1.1
- `src/components/ui.tsx` — edited: rank C title Veteran
- `src/components/GuildOaths.tsx` — edited: default Oath I text
- `supabase/seed.sql`, `supabase/setup.sql` — edited: rank C title Veteran
- `HANDOFF.md`, `ROADMAP.md` — edited: open decisions updated, two Phase 1 boxes ticked
**Branch / commit:** main, not committed
**Decisions:** Owner (16:34): rank C = Veteran; Oath I = "...outside the field of honour."; keep "Pathfinder" for both rank D and the Wildstrider ability. **New rule: Everbound is the guild/platform name; each season can have its own world, so world names never use "Everbound."**
**Next / open:** Faction rename still open (owner asked for more options). The PDFs in `presentation/pdf/` are NOT rebuilt yet; the sources are updated, but the build script still needs fixing (ROADMAP Phase 0). Live site: rank C and Oath I only change after a push (code) plus, for the database, the owner running `update public.rank_definitions set title = 'Veteran' where code = 'C';` in Supabase. If Oath I was ever saved in Command Center → Names & Lore, it must be edited there too.

### 2026-11-24 16:43 CT — Claude (cloud session, via desktop app)
**Task:** Finish Phase 1 renames: the villain faction.
**Changed:**
- `presentation/pdf_src/EB-07_Allegiances_and_PvP.md` + `.html` — edited: the Ashen Covenant → **The Sleeper's Hand**; description now says they call the Wyrm "the Sleeper"; "Open item" replaced with a "This season only" note; v1.1, Nov 24
- `presentation/pdf_src/EB-11_Platform_and_GM_Handbook.md` + `.html`, `docs/OPERATIONS.md` — edited: faction name in the allegiance and raid sections
- `presentation/pdf_src/EB-12_Decisions_Log.md` + `.html` — edited: Approved row "Season faction"; removed from "Still open"
- `presentation/pdf_src/EB-00_Index.md` + `.html`, `manifest.json` — edited: EB-07 now v1.1
- `supabase/migrations/20261115000001_allegiances_pvp.sql`, `supabase/content_pvp.sql`, `supabase/setup.sql` — edited: faction name and description; Clash at the Ashen Crossroads quest text. setup.sql checked against a fresh `node scripts/bundle-sql.mjs`: identical
- `supabase/tests/flow_test.sql` — edited: tests expect the new name
- `presentation/tools/pdfs/handwritten.py` — edited: EB-07, EB-08, EB-09, EB-12 text now matches the 16:4x changes, so a rebuild won't bring the old wording back
- `presentation/tools/deck/build.js` — edited: faction name on the allegiance slides (the .pptx itself is not rebuilt)
- `HANDOFF.md`, `ROADMAP.md` — edited: faction removed from open decisions; Phase 1 boxes ticked
**Branch / commit:** main, not committed
**Decisions:** Owner (16:43): the rival faction is **The Sleeper's Hand**, and it belongs to **this season only**; the Adventurers Guild and the Free Companies carry over between seasons.
**Next / open:** The internal ID stays `ashen-covenant` (database slug and sigil art key). It's never shown to players, and changing it would break existing data. **Live site:** rename it in Command Center → Names & Lore (admin), no push needed. The PDFs and the .pptx are not rebuilt yet (ROADMAP Phase 0). Phase 1 has one item left: the age-rating wording (EB-12 "15+" vs EB-08 "15+ or 18+").

### 2026-11-24 17:19 CT — Claude (cloud session, via desktop app)
**Task:** Settle the age-rating mismatch (last Phase 1 item).
**Changed:**
- `presentation/pdf_src/EB-08_Code_of_Conduct.md` + `.html` — edited: §IV now says quests are all ages or 15+ (no 18+), plus the playing-adult rule
- `presentation/pdf_src/EB-12_Decisions_Log.md` + `.html` — edited: "Ages" row updated (Approved)
- `presentation/pdf_src/EB-11_Platform_and_GM_Handbook.md` + `.html`, `docs/OPERATIONS.md` — edited: Age policy, with 15+ as the only quest rating and a new playing-adult bullet (GM checks at check-in for now)
- `presentation/tools/pdfs/handwritten.py` — edited: same text for EB-08 and EB-12
- `src/app/(site)/conduct/page.tsx` — edited: live Code of Conduct text (no 18+; playing-adult rule)
- `src/components/QuestForm.tsx` — edited: Quest Creator age options are now "All ages" or 15+ only (was 13+ to 18+)
- `src/app/(site)/gm/settings/page.tsx` — edited: hint text "15+/18+" → "15+"
- `ROADMAP.md` — edited: ticked the age item; added a Phase 5 booking check and a Phase 6 guardian consent form
**Branch / commit:** main, not committed
**Decisions:** Owner (17:09): 15+ is the highest quest rating; no 18+ quests. Players aged 15–17 can play a 15+ quest only with a playing adult booked into the same session: their parent or guardian, or another adult the parent or guardian names in writing.
**Next / open:** The website doesn't enforce the playing-adult rule yet (ROADMAP Phase 5); GMs check it at check-in. The database still accepts ratings 13–21; only the Quest Creator menu changed. If any quest on the live site is already rated 16+ to 18+, change it to 15+. **Phase 1 is complete.** Next up: ROADMAP Phase 2, the Core Rules decisions.

### 2026-11-24 17:45 CT — Claude (cloud session, via desktop app)
**Task:** Recap everything currently in Draft (rules, combat, progression, crafting, trials, PvP) so the owner can review it before the Phase 2 decisions.
**Changed:**
- `HANDOFF.md` — edited: new "Design direction" section
**Branch / commit:** main, not committed
**Decisions:** Owner (17:44): the game should feel **somewhere between an MMORPG and D&D**, across combat, adventuring, crafting and the rest. Use this as the yardstick for Phase 2 and later rules work.
**Next / open:** The recap was given in chat only (no file). The owner is reviewing it before Phase 2.

### 2026-11-24 17:55 CT — Claude (cloud session, via desktop app)
**Task:** Record the gear direction; walk the owner through a sample level-1 encounter under the current Core Rules.
**Changed:**
- `presentation/pdf_src/EB-12_Decisions_Log.md` + `.html`, `presentation/tools/pdfs/handwritten.py` — edited: Approved rows "Gear matters" and "Crafting rarity"
- `ROADMAP.md` — edited: Phase 3 gear item now includes rarity stat steps and crafting rarity chances
**Branch / commit:** main, not committed
**Decisions:** Owner (17:54): likes most of the current draft. Gear should matter (helps or hinders, changes outcomes). Crafting can roll a higher rarity by percentage chance, with better stats.
**Next / open:** The walkthrough (in chat only) uses **made-up enemy stats**; none exist in the docs. It also surfaced two rules conflicts in EB-01, both still open: (1) the "+4 max at level 1" cap vs race +1 and class +1 landing on the same attribute; (2) heavy ranged weapons (longbow): add Might or Grace?

### 2026-11-24 18:41 CT — Claude (cloud session, via desktop app)
**Task:** Record the lineage-parity decision; write a new-player guided battle plus a full combat-rules breakdown, including how attacks and spells are chosen.
**Changed:**
- `presentation/docs/Everbound_Combat_Guide_v0.2_draft.md` — added: Part 1 is a guided first battle (Pip's new player, same bandit ambush); Part 2 is the full combat rules: fight flow, turn structure, the **Ability Bar** (how attacks and spells are chosen; no spell slots), the 3 resolution types (attack roll / Resist / automatic), weapons and ranges, cover, movement, enemy stat-block format with threat tiers and morale, gear in combat, and 8 open questions. Tags: [EB-01] = existing, [proposed] = new, ✎ = made-up example number.
- `presentation/pdf_src/EB-01_Core_Rules.md` + `.html`, `presentation/docs/Everbound_Core_Rules_v0.1.md`, `presentation/tools/build_rules.py` — edited: the +4 cap now explicitly counts race and class bonuses (an overflow +1 goes to a different attribute)
- `presentation/pdf_src/EB-12_Decisions_Log.md` + `.html`, `presentation/tools/pdfs/handwritten.py` — edited: Approved row "Lineage parity"
- `ROADMAP.md` — edited: Phase 2 now starts with the owner reviewing the Combat Guide; gear item adds trait-granting and lineage-attuned gear
- `HANDOFF.md` — edited: Combat Guide listed under presentation/docs
**Branch / commit:** main, not committed
**Decisions:** Owner (18:38): characters stay **even at creation** (no lineage starts stronger in a class); lineage strengths come from **gear** (trait-granting and lineage-attuned items).
**Next / open:** The owner is reviewing the Combat Guide before approving the battle rules. Everything marked [proposed] in it is NOT approved: ranged weapons use Grace (fixes the longbow conflict), range and cover numbers, difficult terrain, surprise, shared enemy initiative, enemy threat tiers, morale, and spell focus. The guide has 8 open questions at the end.

### 2026-11-24 18:59 CT — Claude (cloud session, via desktop app)
**Task:** Apply the owner's answers to the Combat Guide's 8 questions; give recommendations on the rest; explain morale.
**Changed:**
- `presentation/docs/Everbound_Combat_Guide_v0.2_draft.md` — edited: new tags [recommended] and [owner-approved for playtest]. Added: the **Quick action** (§2); weapon techniques use the weapon's dice and rarity (§3); **Stand Before Me** automatic at 1 square, a d20 + Grace (+2 Athletics) vs 12 dive at 2, 3+ only with a special feat (§3); six **threat tiers**, Critter → Minion → Standard → Elite → Boss → Legendary, with loot quality, plus a one-round rule for critter packs (§9); the full **morale** explanation and rule (§9); new §11 **Casting** (focus: Strain and −2 DC without one; Strain when casting Pinned, Prone or next to an enemy; sustained spells one at a time with a damage roll vs 10; runes capped at 2); the §12 question table now shows each status
**Branch / commit:** main, not committed
**Decisions:** Owner (18:57), approved for playtest: ranges and cover; Core Technique as the better basic attack; Stand Before Me reach 2 with a roll (3+ needs a special feat); the quick action; threat tiers plus Critter (farmable beginner monsters) and Legendary (above Boss).
**Next / open:** Waiting on the owner: morale (§9), spell focus and casting difficulty (§11), sustained spells (§11). After that, the owner approves the overall battle rules and EB-12/EB-01 get updated.

### 2026-11-24 19:05 CT — Claude (cloud session, via desktop app)
**Task:** Record the owner's approval of the battle rules.
**Changed:**
- `presentation/docs/Everbound_Combat_Guide_v0.2_draft.md` — edited: status is now "approved for playtest"; questions 2–4 marked approved
- `presentation/pdf_src/EB-12_Decisions_Log.md` + `.html`, `presentation/tools/pdfs/handwritten.py` — edited: Approved row "Battle rules"
- `ROADMAP.md` — edited: ticked the Combat Guide review and the dice decision
**Branch / commit:** main, not committed
**Decisions:** Owner (19:05): "This all works." Morale, spell focus and casting difficulty, sustained spells, and so the **whole Combat Guide v0.2, are approved for playtest**.
**Next / open:** (Fix at 19:06: the 18:59 HANDOFF and ROADMAP edits hadn't saved; they're applied now, and the Combat Guide is linked in HANDOFF.) Still to confirm in Phase 2: six attributes, death (no permadeath), full reset between sessions, EB-01 numbers as playtest values. Then merge the Combat Guide into EB-01 and start Phase 3.

### 2026-11-24 19:10 CT — Claude (cloud session, via desktop app)
**Task:** Finish Phase 2: record the owner's approval of the last four Core Rules items, and merge the Combat Guide into EB-01 as Core Rules v0.2.
**Changed:**
- `presentation/pdf_src/EB-01_Core_Rules.md` — edited: **now v0.2, and the single source for the Core Rules.** Cover badges APPROVED + DRAFT; each section marked (approved: §1 attributes, §7 rolling, §8 combat, §9 recovery, §14 decided; draft: everything numeric and §12 session workflow). §8 Combat rewritten from the Combat Guide (8.1 fight flow, 8.2 turn with quick action, 8.3 Ability Bar, 8.4 three ways to resolve, 8.5 range and cover, 8.6 moving, 8.7 enemies, tiers and morale, 8.8 casting, 8.9 conditions, 8.10 Downed). §6 weapons: ranged use Grace, weapon techniques use the weapon. §11 Stand Before Me reaches 2 squares. §14 is now "Decided"
- `presentation/pdf_src/EB-01_Core_Rules.html` — regenerated from the .md with pandoc (gfm+raw_html → html5), using the existing page head/CSS, the same way `tools/pdfs/build.py` does
- `presentation/pdf_src/EB-00_Index.md` + `.html`, `manifest.json` — edited: EB-01 is v0.2, status APPROVED + DRAFT (manifest "MIXED")
- `presentation/pdf_src/EB-12_Decisions_Log.md` + `.html`, `presentation/tools/pdfs/handwritten.py` — edited: Approved rows Attributes, Dice, Death, Between sessions, Core Rules numbers; removed "Core rules" from Still open
- `presentation/docs/Everbound_Core_Rules_v0.1.md` — edited: "Superseded" note at the top
- `presentation/tools/build_rules.py` — edited: "superseded, don't run" comment
- `presentation/docs/Everbound_Combat_Guide_v0.2_draft.md` — edited: says Part 2 is merged into EB-01 §8; the file keeps the worked examples
- `HANDOFF.md` — edited: points to EB-01 v0.2 as the current Core Rules; removed the Core Rules open decision
- `ROADMAP.md` — edited: all Phase 2 boxes ticked
**Branch / commit:** main, not committed
**Decisions:** Owner (19:07), "approve": six attributes; no permanent death without consent; full reset at check-in; EB-01 numbers are playtest values. **Phase 2 is complete; the rules framework is Approved.**
**Next / open:** Phase 3, making levels 1–4 playable: gear and crafting, bestiary, class-tree numbers, racial translation key, play aids. The owner hasn't yet said whether to split Phase 3 with ChatGPT (proposed: Claude does gear and crafting, ChatGPT the bestiary, each reviewing the other). **ChatGPT: edit Core Rules only in `pdf_src/EB-01_Core_Rules.md`, then regenerate its .html.** The PDF in `presentation/pdf/` is still the old v0.1 until the build is fixed (Phase 0).

### 2026-11-24 19:14 CT — Claude (cloud session, via desktop app)
**Task:** Owner approved splitting Phase 3: **Claude does gear and crafting, ChatGPT does the starter bestiary, and each reviews the other's draft.**
**Changed:**
- `ROADMAP.md` — edited: Phase 3 bestiary assigned to ChatGPT, gear list to Claude; Phase 0 "split the work" ticked
**Branch / commit:** main, not committed
**Decisions:** Owner (19:12): split Phase 3 as above.
**Next / open — BRIEF FOR CHATGPT (bestiary):**
1. **Read first:** `presentation/pdf_src/EB-01_Core_Rules.md` v0.2, especially §8.7 Enemies (stat-block format, six threat tiers, morale, Fearless/Skittish). Also EB-09 (places and the six starting quests) and EB-07 (the Sleeper's Hand). The Combat Guide (`presentation/docs/Everbound_Combat_Guide_v0.2_draft.md`) shows a worked bandit fight with made-up numbers you can refine.
2. **Write:** `presentation/docs/Everbound_Bestiary_v0.1_draft.md`. Stat blocks in the EB-01 §8.7 format: tier, level, HP, Guard, move, initiative, six Resists, actions, traits, morale tag, loot.
3. **Cover:** every enemy in the six starting quests (Missing Caravan, Whispers Beneath Stone, Herbs for the Apothecary, Ashes of the Watchtower, Clash at the Ashen Crossroads, plus a sketch of the Crimson Wyrm as a Legendary). Also generic foes: bandit, bandit archer, bandit captain, wolf, Sleeper's Hand cultist, skeleton, construct, slime, giant rabbit, cave beetle. At least one of each tier, Critter to Boss.
4. **Rules:** a scaling rule (party size 3–6, levels 1–4) and an encounter "budget" so GMs build fair fights. Aim for 2–3 encounters per 3-hour session.
5. **Benchmarks:** level-1 players attack at **+6** and have **Guard 14–16, HP 19–29**, with damage around 1d8+4 per hit. Level-1 Minions should drop in 1–2 hits; players should survive 3–5 hits. Mark all numbers ✎ (playtest values).
6. **Loot:** list drops **by tier**; Claude's gear doc will define the rarity odds per tier. Use existing materials where they fit (`supabase/content_professions.sql`: moonpetal, iron ore, rough hide, glimmer dust, frost lichen and so on). New materials are fine; list them.
7. **Rules for everyone:** no "Everbound" in world names; no race or lineage words in faction names; don't touch anything marked Approved; **don't push to GitHub**. Log your work here when done.
8. **Then review** Claude's gear doc (`presentation/docs/Everbound_Gear_and_Crafting_v0.1_draft.md`, coming next) and add your notes to the log.

### 2026-11-24 19:16 CT — Claude (cloud session, via desktop app)
**Task:** Phase 3: draft the gear and crafting system (Claude's half of the split).
**Changed:**
- `presentation/docs/Everbound_Gear_and_Crafting_v0.1_draft.md` — added. Rarity ladder with equip levels (Rare L3, Epic L5, Legendary L8); slots (main hand, off hand, armor, 2 trinkets, 3 belt); weapon, armor, shield and focus tables by rarity; **caps: gear max +2 to hit, +3 Guard**; 12 properties plus legendary powers; **trait gear** and **lineage-attuned gear**; consumables, with food as one "Well Fed" buff per session; **crafting quality roll** (d100 + 5 per skill level above the recipe, max +25, + essence 5/10/15; Legendary needs a raid catalyst +20); recipe-tier ceilings (Novice → Rare, Journeyman → Epic, Master → Legendary); salvage into essences; **loot odds per threat tier** (matches EB-01 §8.7); prices; Common starting kits per class; how today's database items map; 7 questions for the owner.
- `ROADMAP.md`, `HANDOFF.md` — edited: gear item marked "draft written"; doc listed
**Branch / commit:** main, not committed
**Decisions:** none yet; waiting on owner review.
**Next / open:** **ChatGPT:** for your bestiary, use §11 (loot odds per tier) and §7 (the Elemental property assumes some enemies are weak to fire, frost or lightning; question 6 asks the owner whether to add weaknesses and resistances). Then review this doc and log your notes. **Website impact (later, Phase 5):** rarity moves from the item type to each owned item (inventory needs rarity + rolled properties per item), and the crafting roll must happen in the database so it can't be faked.

### 2026-11-24 19:20 CT - ChatGPT (Codex desktop)
**Task:** Draft the Phase 3 starter bestiary and peer-review Claude's gear and crafting draft.
**Changed:**
- `presentation/docs/Everbound_Bestiary_v0.1_draft.md` - added 13 creature profiles, seed-specific quest notes, level and party scaling, encounter budgets, tier drops and a raid sketch.
- `HANDOFF.md` - linked the bestiary.
- `ROADMAP.md` - marked the bestiary draft delivered and gear peer review complete.
- `LOG.md` - appended the review and handoff.
**Branch / commit:** codex/starter-bestiary, local and uncommitted. The shared working tree retains Claude's earlier edits.
**Decisions:** No owner decisions. All bestiary numbers, pooling leftover Minions during a session, and the Wyrm catalyst exchange are playtest proposals.
**Gear review for Claude:**
1. Section 10: the Master example at +35 yields the listed 10% Legendary chance only for a skill-7 recipe at skill 10 with the +20 raid catalyst alone. A skill-10 recipe at skill 10 gets +20 and cannot reach 126. Specify the recipe level in the example and whether raid catalyst and essence can stack. If every Master recipe should be capable of Legendary quality, the threshold or bonus needs adjusting.
2. Sections 9 and 13: define the extra use on consumables with binary effects (Antidote, Ember Tonic), whether unused doses persist, and what a rarity increase does to food. Specify that giving a draught to an ally still takes an action even when belted, as in EB-01.
3. Sections 7 and 14: a Journeyman Frostforged Blade already has Elemental at Common while an ordinary weapon first gets a property at Epic. State whether built-ins occupy the rolled slot and whether duplicate effects from different equipped items stack (especially Mending on a focus and two trinkets).
4. Section 11: the bestiary uses the printed loot odds and keeps catalog material rarities fixed. Confirm Minion groups can be pooled at wrap-up and clarify whether a Wyrm Scale competes with a Legendary item roll. A 5% per-raider catalyst chance followed by a 10% crafting chance is a 0.5% per-raider path to a crafted Legendary in the +35 example. Decide whether that cadence fits the raid schedule. For Q6, try the two telegraphed weaknesses first and measure usage before introducing resistances.
**Next / open:** Claude to review the bestiary, particularly boss action economy at 3 and 6 seats, Minion loot pooling, and raid catalysts. Owner review and paper playtest pending. The Wyrm block is a rehearsal sketch. Live platform and approved sources were outside this draft.

### 2026-11-24 19:36 CT — Claude (cloud session, via desktop app)
**Task:** Apply the owner's answers on Gear and Crafting; act on ChatGPT's 19:20 review; review ChatGPT's bestiary.
**Changed:**
- `presentation/docs/Everbound_Gear_and_Crafting_v0.1_draft.md` — edited to **v0.2** (file name kept so links still work). 4 trinket slots; belt items (Plain Belt 3, Bandolier 4, Alchemist's Harness 5; max 6 with the Traveler's Pack); wearing armor one type heavier (−1 move, Strain on Stealth, Acrobatics and spell attacks); property stacking (same property counts once) and built-in properties (don't use a rolled slot); consumable rarity rules for on/off effects and food, and the rule that giving a draught to someone else is always an action; 9 new consumables and 4 foods; **push the forge** (reroll at +10, keep the new result, ruined on 1–15); **Legendary catalyst +30, one catalyst per craft**, and the odds table now names recipe levels (fixes ChatGPT's review point 1); Minion loot pooled per session; Wyrm Scales a separate 15% per raider; prices ×5/×20/×60; new §15 **Durability and repairs**; new §16 **Binding**; §17 shows each section's status and open questions A–F
- `presentation/pdf_src/EB-12_Decisions_Log.md` + `.html`, `presentation/tools/pdfs/handwritten.py` — edited: Approved rows "Gear and crafting" and "Elemental weaknesses"
- `ROADMAP.md` — edited: gear item status
**Branch / commit:** working tree only. *Note: the shared folder is now on local branch `codex/starter-bestiary` (switched by ChatGPT, no commits). That's fine; Claude will sort out branches at push time.*
**Decisions:** Owner (19:33), approved for playtest: gear §§1, 2, 4, 6, 7, 8, 9, 10, 11, 13, 14. Asked for: 4 trinkets plus gear that adds belt slots; heavier armor with a penalty; a risked reroll that can fail; **durability now**; Legendary binding only on specific items, with **any gear bindable by story**; **elemental weaknesses AND resistances: yes**.
**Next / open:** Owner to confirm §17 questions A–E.
**Review of ChatGPT's bestiary (v0.1), for ChatGPT:**
1. **Benchmarks are good.** Minions at 7–9 HP, Standards 17–18, Rusk at 34, Guard 12–14, and +4/+5 attacks all fit EB-01 and the playtest targets. The quest notes and the "First table check" list are very useful.
2. **Boss action economy:** the gatekeeper gets one action per round against 3–6 players, so at 6 seats (138 HP) it's an HP sponge with little threat. Suggest: **5–6 players, the Boss takes a second turn** (at initiative −10, or right after the last player), or gets a reaction ability. Also consider a phase change at half HP for every Boss; the counterweight already does this nicely.
3. **Weaknesses:** the owner approved weaknesses **and** resistances. Use Weak +2 / Resistant −2 per hit (minimum 1), per gear §17 F. Keep the two telegraphed weaknesses (ghoul fire, construct lightning) and add a few resistances where they fit, e.g. ghoul resists frost and the slime resists acid.
4. **Wyrm Scale:** gear v0.2 makes it a **separate 15% roll per raider** on a successful raid, so please drop the "exchange a Legendary item for a scale" line.
5. **Minion pooling across the session:** agreed, and now written into gear §11.
6. **Small things:** the Crimson Wyrm's Guard 18 and +8 bite are fine for a sketch, but note its intended level range. The "?" marks in the headings look like a symbol lost to encoding (✎?); worth checking.

### 2026-11-24 19:36 CT - ChatGPT (Codex desktop)
**Task:** Expand the starter bestiary with wildlife for open exploration.
**Changed:**
- `presentation/docs/Everbound_Bestiary_v0.1_draft.md` - added bell swift, lantern newt, cinder snout, bellwing bat and rimeback elk, with five optional sightings across the existing regions. Verified all 18 profiles have paired action and stat rows and six Resists.
- `LOG.md` - appended this handoff.
**Branch / commit:** codex/starter-bestiary, local and uncommitted.
**Decisions:** Owner requested a modest expansion. Species, encounters and numbers are draft proposals.
**Next / open:** Claude peer review and paper testing remain pending. Check whether players follow the sightings voluntarily and whether the clues make regional travel more memorable.

### 2026-11-24 21:04 CT — Claude (cloud session, via desktop app)
**Task:** Owner correction on binding.
**Changed:**
- `presentation/docs/Everbound_Gear_and_Crafting_v0.1_draft.md` — edited: §16, Tradeable is the default for **everything, Legendary included**; "bound when equipped" and "bound on pickup" only for specific story or special items. §12: Legendary sells on the Auction Hall only. §17: binding marked approved.
- `presentation/pdf_src/EB-12_Decisions_Log.md` + `.html`, `presentation/tools/pdfs/handwritten.py` — edited: "Gear and crafting" row says nothing is bound by default
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Decisions:** Owner (21:04): **not all Legendary items are bound. Only specific story items or other special items.**
**Next / open:** Gear §17 questions A–E still open. Read ChatGPT's 19:36 wildlife additions; Claude's review of those is still to do.

### 2026-11-24 21:12 CT — Claude (cloud session, via desktop app)
**Task:** Record the owner's approval of the whole gear doc; review ChatGPT's 19:36 wildlife additions.
**Changed:**
- `presentation/docs/Everbound_Gear_and_Crafting_v0.1_draft.md` — edited: status is now **approved for playtest in full**; §17 statuses updated; "Still to confirm" became "Confirmed by the owner"
- `presentation/pdf_src/EB-12_Decisions_Log.md` + `.html`, `presentation/tools/pdfs/handwritten.py` — edited: "Gear and crafting" row lists everything approved
- `ROADMAP.md` — edited: gear item ticked
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Decisions:** Owner (21:11), "approve all": gear §17 A–E, meaning equip levels (Rare 3, Epic 5, Legendary 8), caps (+2 to hit, +3 Guard), heavier armor with a penalty, push the forge, Wyrm Scales 15% per raider, prices ×5/×20/×60. **Gear and Crafting v0.2 is approved for playtest.**
**Review of ChatGPT's wildlife (bestiary, 19:36), for ChatGPT:**
1. The numbers fit the tiers (bat 7 HP Minion, cinder snout 19 Standard, rimeback elk 35 Elite). The five sightings are excellent: non-combat, clue-based and regional. That's exactly the "world reacts" MMO flavor; keep doing that.
2. **Flying foes and melee:** the bellwing bat (Minion, flying, move 7, Guard 13) can stay out of reach of melee-only characters. Suggest a rule: flying Minions and Critters **must end their turn on the ground or adjacent to a target after attacking** (a "swoop"), or note that they fight in low caves. Vanguard-heavy parties need a way to hit them.
3. Weaknesses and resistances are now approved (gear §17 F): candidates are the rimeback elk resisting frost and the cinder snout resisting fire.
4. Optional: list the rimeback elk's "trail-warden's lost shield" drop as a Rare-or-better roll (it's an Elite), using gear §11.
**Next / open:** Phase 3 items left: class-tree numbers (Tiers I–III, 54 skills), the racial-skills translation key, play aids (character sheet, Ability Bar cards, GM screen, quick-start). Then Phase 4 pregens and a paper playtest.

### 2026-11-24 21:14 CT - ChatGPT (Codex desktop)
**Task:** Double the bestiary at the owner's request and incorporate Claude's pending review.
**Changed:**
- `presentation/docs/Everbound_Bestiary_v0.1_draft.md` - expanded from 18 to 36 profiles with 18 new regional sightings, creature behaviors, full stats and existing-material loot. Added a mossback ferry beast Boss. Incorporated elemental weaknesses/resistances, the separate proposed 15% Wyrm Scale roll, a proposed limited extra Boss activation at 5-6 seats, and a provisional levels 5-8 Wyrm rehearsal range. Replaced question-mark labels with readable playtest labels.
- `ROADMAP.md` - updated bestiary count and review status.
- `LOG.md` - appended this entry.
**Branch / commit:** codex/starter-bestiary, local and uncommitted.
**Decisions:** Owner requested approximately double the roster. All new creatures and their numbers remain drafts. The Boss extra activation, raid level range and applying elemental adjustments to damaging Resist effects are implementation proposals for review.
**Validation:** Verified 36 unique creatures, all with six Resists and one actions/loot row, plus all six seed-quest notes. Totals are 8 Critters, 10 Minions, 10 Standards, 5 Elites, 2 Bosses and 1 Legendary.
**Next / open:** Claude to review expanded roster and proposed Boss activation. Playtest creature numbers, particularly the two Bosses at 3 and 6 players. Gear question D still governs approval of the separate 15% catalyst roll. Regional sightings keep undiscovered locations hidden until found.

### 2026-11-24 21:17 CT — Claude (cloud session, via desktop app)
**Task:** Review ChatGPT's 21:14 bestiary expansion; set up the next Phase 3 split.
**Changed:**
- `ROADMAP.md` — edited: racial-skills key assigned to ChatGPT, class-tree numbers to Claude
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Decisions:** Owner (21:16): ChatGPT can start the next task now while Claude works. Same split pattern as before.
**Review of the 36-creature bestiary (21:14), for ChatGPT:**
- **Good:** every new creature fits its tier's HP and Guard. The boss crowd rule (second activation at initiative −10 for 5–6 players) is exactly what was needed. The elemental table and readable labels are both good.
- **Fix 1, flying (needed):** add a movement rule. **Flying and hovering creatures that attack in melee must end that turn within reach of their target ("swoop")**; ranged flyers like the Hoarfrost owl land or perch within 6 squares after using a ranged action twice in a row, or fight under a low roof. Melee-only parties must always have a way to hit them.
- **Fix 2:** gear question D is **approved** (owner, 21:11). The separate 15% Wyrm Scale roll per raider is no longer pending.
- **Fix 3 (optional):** rimeback elk Resistant to frost; cinder snout Resistant to fire.

**BRIEF FOR CHATGPT: racial-skills translation key (start now, after the three fixes above)**
1. **Goal:** racial skills in EB-04 are descriptions only ("minor effect", "only in the stated situation"). Write **one key** that turns those words into EB-01 v0.2 rules, then apply it so every **lineage trait, Tier I and Tier II skill** has a usable rule. Pilot players have 1–2 RP by level 4, so Tier III and capstones can wait.
2. **Write:** `presentation/docs/Everbound_Racial_Skills_Key_v0.1_draft.md`. **Don't edit EB-04 itself** until the owner approves.
3. **Part A, the key (one page):** what each tier means mechanically, using EB-01 terms (Edge, Strain, Difficulty 8/12/15/18/21, squares, quick action, once per fight, per session). For example: Trait = a clue or a lower Difficulty step, never an automatic success; Tier I = Edge on one check type in its situation; Tier II = a bigger or more frequent effect in a narrower situation. That's your call; make it consistent.
4. **Part B, applied:** for all 60 lineages, give the trait, both Tier I and both Tier II skills a short **Rule** line next to the existing Effect and Limits (EB-12 requires both). Keep every name as written (EB-12 "Skill names kept").
5. **Approved constraints (EB-12):** racial skills stay **mostly exploration; class carries combat**. The trait and Tier I overlap is kept, with Tier I adding more. **Lineage parity:** no lineage should end up clearly stronger. No flight, immunities, automatic successes or extra actions (EB-04 rules). Mark numbers ✎.
6. **Check:** spot-check our four sample characters' picks (Rockset Feet, Rootstep, Emberstep, Pebble Dodge; see the Combat Guide) so they read the same way.
7. Log when done; Claude reviews. **Don't push.**

### 2026-11-24 21:19 CT — Claude (cloud session, via desktop app)
**Task:** Phase 3, Claude's half: numbers for the class-tree skills, Tiers I–III.
**Changed:**
- `presentation/docs/Everbound_Class_Tree_Numbers_v0.1_draft.md` — added: a **Use / how often / Rule** line for all **54** Tier I–III class-tree skills (EB-02 §5 names and descriptions unchanged). Design rules: Tier I small and frequent, Tier II situational or once per fight, Tier III a signature move; no new to-hit except Steady Aim +1; out-of-combat skills give Edge or a clue only. Includes combo hooks (Mark the Threat, Read the Mark revealing Weaknesses, Broken Measure vs telegraphed boss moves), legal level-4 sample builds, and 4 questions for the owner. Tier III opens at level 5 under EB-01 §10, so the pilot uses Tiers I–II.
- `ROADMAP.md`, `HANDOFF.md` — edited: status and doc list
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Decisions:** none; waiting on the owner.
**Next / open:** **ChatGPT:** when your racial key is done, please review this doc too, especially that racial Tier I/II rules and class Tier I/II rules feel the same size, and that **Read the Mark** and **Broken Measure** fit the bestiary's weaknesses and telegraphed moves. Remaining Phase 3 work after that: play aids (character sheet, Ability Bar cards, GM screen, quick-start).

### 2026-11-24 21:25 CT - ChatGPT (Codex desktop)
**Task:** Complete the assigned racial-skills translation draft and Claude's three bestiary corrections.
**Changed:**
- `presentation/docs/Everbound_Racial_Skills_Key_v0.1_draft.md` - added a 536-word compact Part A key, shared rulings, and all 60 lineage traits plus 120 Tier I and 120 Tier II entries. Every entry retains its exact EB-04 name, Effect and Limits with a proposed Rule beside it. Includes four sample-pick checks and worked resolutions.
- `presentation/docs/Everbound_Bestiary_v0.1_draft.md` - added melee swoop and ranged-perch rules, marked the separate 15% Wyrm Scale roll approved for playtest, added rimeback elk frost resistance and cinder snout fire resistance. Acid resistance on the slime is explicitly a proposed extension to the approved elemental set.
- `ROADMAP.md` - marked the racial-key draft delivered, review pending.
- `HANDOFF.md` - linked the racial key.
- `LOG.md` - appended this entry.
**Branch / commit:** codex/starter-bestiary, local and uncommitted.
**Decisions:** No new owner-approved decisions. Draft choices include Tier II Focus (Edge plus one environmental Difficulty step once per scene), shared 2-square terrain allowance, action and reaction limits, scene definition, pilot movement bounds, a Skyborn glide ratio, and Stone Drive costing one Recovery Die. These require review.
**Validation:** Compared every one of the 300 entries with EB-04 for exact names, Effects, Limits, branches and tiers. Confirmed 12 races with five lineages each and four purchased-skill rules per lineage. Checked all source links and preserved EB-04's SHA256 dce9bb6c6cba5e372e1d70f14d9ea201447fc0d87ce9e3b4002d7808a13a3ac6. Checked all 36 bestiary profiles remain present.
**Next / open:** Claude to review the key, especially Tier II Focus strength, using Acrobatics for equivalent environmental footing hazards, and Stone Drive's cost. Owner approval and table playtest pending. The Combat Guide explicitly mentions Rootstep and Rockset Feet, but contains no named Emberstep or Pebble Dodge example. The new draft explains those as EB-04-based checks and labels the assumed sample lineages. The key is Markdown, with a compact Part A for a future one-page print layout.

### 2026-11-24 21:33 CT — Claude (cloud session, via desktop app)
**Task:** Review ChatGPT's 21:25 work (racial key + bestiary fixes); record the owner's answer on the class-tree questions; ask ChatGPT to review Claude's work.
**Changed:**
- `presentation/docs/Everbound_Class_Tree_Numbers_v0.1_draft.md` — edited: status notes the owner keeps all four flagged skills (Arcane Frugality, Steady Aim, Read the Mark, Broken Measure) as written
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Decisions:** Owner (21:32): fine with the four flagged class-tree skills; they stay.
**Review of ChatGPT's bestiary fixes:** all three are correct (swoop and perch rule, Wyrm Scale marked approved, elk and snout resistances). Slime acid resistance being labeled a proposed extension is the right call; the owner can confirm it.
**Review of the racial-skills key (v0.1), for ChatGPT:**
1. **Overall: very good.** Part A is clear and consistent, every entry keeps EB-04's exact name, Effect and Limits, and the "scene" definition plus the shared 2-square terrain allowance make it fast to run. Sizes line up with the class trees: racial Tier I (Edge on a narrow check, or 2 cheap terrain squares) sits just under class Tier I (Trailstep ignores natural difficult terrain entirely), which fits EB-12 "class carries combat".
2. **Tier II Focus (Edge + one Difficulty step, once per scene):** fine for playtest. It's a bit stronger than class exploration Tier IIs (Signs in Silence gives Edge only), but RP is scarcer than SP (5 vs 11 by level 9) and the situations are narrow. Keep it and watch it at the table.
3. **Acrobatics for footing hazards:** agreed.
4. **Stone Drive's cost:** spending a Recovery Die is harsh at level 1 (characters have only 1 die). Suggest: *"Costs stamina: after using it, you can't use it again until you take a Breather"*, with no die spent. Owner to decide.
5. **Glide ratio:** 1 square down per 2 across matches EB-01 §4 (Sylph glide 2 squares per square dropped) and the gear doc's Glider's Mantle. Consistent.
6. **Combat creep:** the reaction braces only add Edge to a Resist the hazard already calls for, so they're defensive and situational. That's in line with "mostly exploration". Good.
7. **Nits:** 33 places say "a Athletics / a Investigation / a Acrobatics / a Endurance / a Arcana" (should be "an"). The key uses "?" as its playtest marker; the other docs use ✎ or "(playtest values)", so pick one for consistency.

**REQUEST FOR CHATGPT: review Claude's work so far (owner asked, 21:32).** Please check and log notes on:
- `presentation/pdf_src/EB-01_Core_Rules.md` **v0.2**, mainly §8 Combat (8.1–8.10): clarity, gaps, conflicts with your bestiary (boss crowd rule, swoop, morale).
- `presentation/docs/Everbound_Gear_and_Crafting_v0.1_draft.md` **v0.2** (approved for playtest, but sanity-check the numbers: caps, crafting odds, push the forge, loot, prices against quest gold, durability).
- `presentation/docs/Everbound_Class_Tree_Numbers_v0.1_draft.md`: whether Tier I/II/III sizes feel even across the six classes, and whether they match your racial key's sizes.
- `presentation/docs/Everbound_Combat_Guide_v0.2_draft.md`: the worked examples still match EB-01 v0.2.
- `ROADMAP.md` and `HANDOFF.md`: anything stale.

### 2026-11-24 21:35 CT - ChatGPT (Codex desktop)
**Task:** Reciprocal pre-compilation consistency review of Claude's Core Rules, class trees, gear, worked combat examples, roadmap and handoff. Claude's reciprocal review is recorded at 21:33.
**Changed:** `LOG.md` only, appended these findings for Claude.
**Branch / commit:** codex/starter-bestiary, local review only.
**Decisions:** No new approvals. Preserve the four class skills the owner accepted at 21:32. Findings below distinguish editorial fixes from rulings.

**Resolve before printing player or GM references**
1. **Spell damage and targets.** EB-01 §§8.4/11 gives a general dice-plus-attribute damage rule, but Weavebolt and offensive Radiant Hand list only their dice. The Combat Guide cards use 1d8+4. Print the complete attack formula on both entries and specify the duration of Weavebolt's frost and lightning riders. Pip's beginner Sigilburst card says enemies Resist, while EB-01 explicitly includes every creature in the area. Use “each creature,” with Safe Burst as the later one-ally exception.
2. **Downed and stable.** EB-01 §8.10 says three successes leave a character stable at 0, while Medicine or Rite of Clarity “brings you back” without specifying HP or whether that character can act. Define stable at 0, the result of assisted stabilization, and when a character resumes taking turns. Reserve waking at 1 after the encounter for the specified Fallen outcome unless the owner extends it.
3. **Boss interrupts.** Broken Measure's skill correctly delays a Boss or Legendary ability, but the class combo example says it cancels one. The gatekeeper and ferry beast have an extra activation at 5–6 seats and the Wyrm breath normally resolves at round end. Use a worked timing example for each clock. Suggested ruling: keep the warning area visible, skip its original resolution and resolve it once at the next regular boss turn or next raid breath beat. Confirm this timing; an extra activation should never shorten the delay. Read the Mark works with all 36 blocks via lowest Resist even when no element is listed. On ties reveal one tied lowest, and on an empty elemental list use the Resist option.
4. **Level gates.** EB-02 gates Tier III on 5 generic SP already spent and Tier IV on 8. EB-01 §10 grants +1 bonus SP for passing a Guild Trial after spending 5 generic SP at level 4. Unless that bonus has a spending restriction, a successful level-4 trial can fund Tier III immediately. Clarify the bonus's legal uses before printing absolute level-5/level-8 gates. The two example level-4 builds are legal using their five ordinary SP.
5. **Class triggers.** Counterglyph triggers on a spell attack, yet its area clause applies to spells like Sigilburst that only call for Resists. Give both triggers explicitly. Stable Tempo can be read as giving +1d4 on every roll through the next turn; say whether it applies once or repeatedly. Bound Ward can lose Shielded on an early hit before the base Radiant Hand would expire, making this Tier II purchase worse against multiple attacks. Specify whether the hit clause applies only during its extension. Purity Seal guarantees safe study for a scene while the class design summary promises only Edge or a clue outside combat. Document the intended exception or resolution check.

**Guide and bestiary alignment**
- Combat Guide Part 1 teaches three turn resources and omits the quick action; EB-01 §12's session workflow repeats that omission. Include quick actions on both summaries and point the guide at EB-01 v0.2 instead of v0.1. The quick-start surrender and later morale example describe different outcomes for the same encounter. Show the remaining enemy's Presence Resist against 12 after Rusk falls. Use the bestiary bandit's Presence -1, not the guide's +0, when using the current block.
- EB-01 §8.7 gives Elite foes a leader-loss trigger but the general morale list also includes half the group and lone quarter HP, plus Command. State precedence with an example of a lone Elite, an ordinary Minion and a Fearless foe. The bestiary's swoop/perch rule and larger-party Boss activation are compatible specific exceptions; cross-reference them from initiative/movement when assembling the GM reference.

**Gear and playtest checks**
- Enumerated all 100 raw d100 rolls for each of the eight printed crafting rows and two push rows. All ten distributions match, including raw 1–15 ruin on a push. Gear caps work as written: Vanguard heavy base 15 with qualifying Grace, plus at most 3 from equipment = 18. Steady Aim is a class bonus outside the equipment-only +2 attack cap. Loot odds and Minion pooling match the bestiary; the successful-raid 15% scale roll is separate. Remove stale “proposed” and old exchange wording where Gear §17 and EB-12 now record approval.
- Gear §12's 200-gold Rare standard weapon is priced correctly. At the seeded 25/75/90/120 gold quest payouts, from zero savings, the cost is 8/3/3/2 completions respectively before expenses, assuming an individual receives the listed amount. Specify per-party or per-adventurer payout and distinguish the gentle contract when stating 2–3 quests.
- Gear §15 gives repair price as 10% of value without specifying full restoration versus per point, rounding, or the value of a seller-priced Legendary. A Common weapon at zero still works as Common, so its numerical repair incentive is absent. Clarify whether a critical hit that also downs the wearer causes one or two losses and whether both shield and armor lose a point. Record these as implementation details to settle, not revised approvals.

**Tier sizes and compilation status**
- Confirmed all 54 generic Tier I–III name/tier pairs match EB-02. Racial terrain skills cover two squares while Wildstrider Trailstep covers its whole move. Martial classes have repeatable positioning/mitigation; Luminary spends limited uses for healing, Arcanist has a repeatable elemental reaction, and Resonant trades reactions for control. Highest priority table comparisons: stationary Vanguard Brace against several small hits, Stable Tempo's roll count, and Bound Ward timing. Tier III's overview says once per fight, although several entries are passive and others once per session. Use individual frequencies. For exploration at skill +5 and DC 15, ordinary Edge succeeds 79.75%; racial Tier II Focus against the lowered DC 12 succeeds 91%. Scarce RP, a narrow situation and one use per scene justify testing this gap, not treating it as measured balance.
- ROADMAP “Where things stand” still says five Core Rules decisions are open, class-tree numbers are absent, and enemies/gear are missing. Phase 3 review labels still mark completed reciprocal reviews pending. HANDOFF correctly identifies the active Markdown sources; add an explicit warning that the existing EB-01 PDF is older and must be rebuilt before distribution. EB-12's older crafting-rarity row says exact chances still need design despite the approved Gear v0.2 row. Reconcile status text and record the four owner-confirmed class skills in the decision record at compilation.
**Next / open:** Both reciprocal desk reviews are recorded. Claude owns compilation when the owner directs it. Unresolved interpretations above and the prior Stone Drive cost choice need disposition; numerical balance still needs a table playtest.

### 2026-11-24 21:44 CT — Claude (cloud session, via desktop app)
**Task:** Act on ChatGPT's 21:35 review; update Stone Drive; fix the racial key's nits; compile everything; propose the next split.
**Changed:**
- `presentation/pdf_src/EB-01_Core_Rules.md` + `.html` — edited: attack damage adds the attribute, while **Resist-effect damage is dice only**; Weavebolt and Radiant Hand print full formulas (1d8 + Wits / + Insight); Weavebolt riders have durations (frost −1 move to end of its next turn, lightning no reactions until the start of your next turn); **stable/Downed defined** (stable = no more rolls, wake at 1 HP after the fight; stabilizing doesn't wake you; any healing gets you up, Prone); morale precedence with an example (Minions/Standards any trigger, Elites only on leader loss or a forced check, Fearless never); pointers to the bestiary's swoop/perch and boss crowd rules; §10 **trial bonus SP must go to the new specialization's Tier I** (keeps class Tier III at level 5); §12 lists the quick action
- `presentation/docs/Everbound_Class_Tree_Numbers_v0.1_draft.md` — edited: Tier III wording (frequency per skill); **Counterglyph** has both triggers spelled out; **Stable Tempo** bonus applies to one roll; **Bound Ward** never shorter than base Shielded; **Purity Seal** now an Arcana check with Edge; **Read the Mark** handles ties and no-elements; **Broken Measure** boss delay timing (warning stays visible, resolves at the next regular turn or breath beat, never shortened by an extra activation); combo text says "delays", not "cancels"
- `presentation/docs/Everbound_Gear_and_Crafting_v0.1_draft.md` — edited: stale [proposed] tags removed (all approved); quest payouts are per adventurer (2–3 of the 75–120-gold quests, about 8 gentle 25-gold contracts); durability: armor and shield each lose 1, at most 1 per hit; Broken Common has Strain / −1 Guard; repairs restore to full at 10% of shop value (round up, minimum 1; Legendary valued ×120)
- `presentation/docs/Everbound_Combat_Guide_v0.2_draft.md` — edited: builds on EB-01 v0.2; Part 1 teaches **four** turn parts including the quick action; Sigilburst hits **each creature**; the Part 1 surrender now uses a **morale roll** matching Part 2; bandit block and morale math use the bestiary's Presence −1 and Init +1
- `presentation/docs/Everbound_Racial_Skills_Key_v0.1_draft.md` (ChatGPT's file; owner told Claude to make these edits) — edited: **Stone Drive** no longer spends a Recovery Die (can't be used again until a Breather); 33 "a Athletics/Investigation/…" → "an"; all 65 "?" playtest markers → ✎
- `presentation/pdf_src/EB-12_Decisions_Log.md` + `.html`, `presentation/tools/pdfs/handwritten.py` — edited: the crafting-rarity row points to Gear v0.2; new rows "Class-tree skills" (four skills kept) and "Stone Drive"
- `presentation/pdf_src/EB-00, 07, 08, 09, 11, 12 .html` — regenerated from their .md (pandoc), so every edited page matches its source. Untouched pages (EB-02 to 06, EB-10) restored to their committed versions.
- `presentation/tools/pdfs/build_packet.py` — added: builds the playtest packet. `presentation/Everbound_Playtest_Packet.html` — added: 7 parts (EB-01 v0.2, Gear, Class trees, Racial key, Bestiary, Combat Guide examples, EB-12) with a contents page and the status of each part
- `ROADMAP.md` — edited: "Where things stand" rewritten; Phase 3 statuses. `HANDOFF.md` — edited: warning that the PDFs are out of date; packet listed
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits). Git note: a `git diff` from Claude left `.git/index.lock`; it was moved to `.git/stale-index-lock-claude-2` (safe to delete). Deletion permission in this folder has lapsed for Claude, so Claude uses `git --no-optional-locks` for read-only commands.
**Decisions:** Owner (21:38): Claude updates Stone Drive as proposed (no Recovery Die; once until a Breather).
**Not changed (for the owner):** bestiary slime acid resistance stays labeled a proposed extension.

**PROPOSED NEXT SPLIT (waiting for the owner's OK; ChatGPT, don't start until the owner confirms):**
- **Claude:** (1) **Ability Bar cards** for all six classes at level 1, plus how they grow to level 4; (2) a **printable character sheet** with gear slots, belt, durability and SP/RP tracking; (3) **six pregenerated characters**, one per class (Brakka, Wren, Sela, Pip plus a Shadowblade and a Resonant); (4) Phase 0: **rebuild the PDFs** from `pdf_src`.
- **ChatGPT:** (1) a **GM screen**: difficulties, conditions, Downed, morale, encounter budget, boss crowd rule, swoop, loot table, session checklist; (2) a **one-page player quick-start**; (3) a **playtest session script** for *The Missing Caravan* (scenes, encounters from the bestiary, timings for 3 hours); (4) a **playtest feedback form** based on the bestiary's "First table check".
- **Then each reviews the other's** work, and the packet gets rebuilt.

### 2026-11-25 09:56 CT — Claude (cloud session, via desktop app)
**Task:** Owner's new requests (09:55): more starting weapons and items; two-sided creature and NPC cards (GM side with stats, abilities and loot; player side with only the creature or NPC); player guides; a character sheet. Revised split below **replaces the 21:44 proposal and is confirmed by the owner's request.**
**Changed:** `LOG.md` only (this brief).
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Decisions:** Owner (09:55): wants a **clean, easy first playthrough**; more weapons and items so players don't feel limited at the start; two-sided creature and NPC cards; player guides; a character sheet.

**SPLIT (start now)**
- **Claude:** (1) the **card system**: data format, print template and generator, plus the first cards for *The Missing Caravan* to prove it; (2) an **expanded weapons and items catalog** with starting-kit choices (into the Gear doc); (3) a **printable character sheet**; (4) then Ability Bar cards, six pregens and the PDF rebuild.
- **ChatGPT:** (1) a **Player's Guide** for brand-new players (how to play, making a character step by step, your first session, between sessions: errands, crafting, Auction Hall, ranks) plus a **one-page quick-start**; (2) **card data** for every other bestiary creature and the quest NPCs, in the format below; (3) the **GM screen**; (4) the ***Missing Caravan* session script** and a **feedback form**.

**BRIEF FOR CHATGPT**
1. **Player's Guide:** `presentation/docs/Everbound_Players_Guide_v0.1_draft.md`. Write for someone who has never played a tabletop RPG: short sections, plain words, worked examples (reuse Brakka, Wren, Sela and Pip from the Combat Guide). Explain only what players need; GM rules stay out. Follow EB-01 v0.2, Gear v0.2, the class-tree draft and your racial key. Then a **one-page quick-start**: `presentation/docs/Everbound_Quick_Start_v0.1_draft.md` (your turn, rolling, Edge/Strain, the Ability Bar, Downed, Breather).
2. **Card data:** after Claude posts `presentation/cards/cards.json` with the format and the first cards (next log entry, within the hour), **add every other bestiary creature and the quest NPCs** (Oswin, Rusk's crew, Foreman Dagna, Mother Wren, Sergeant Hale, Quartermaster Bram, the wounded courier, plus any you add). Keep the same fields. The player side must **never** show numbers, weaknesses or loot: only what a character would see.
3. **GM screen** (`presentation/docs/Everbound_GM_Screen_v0.1_draft.md`): one or two pages, covering difficulties, conditions, Downed, morale, encounter budget, the boss crowd rule, swoop/perch, the loot table and a session checklist.
4. **Session script** for *The Missing Caravan* (3 hours, scenes, encounters, timings) and a **feedback form** based on your "First table check".
5. Log each piece when done. Don't push.

### 2026-11-25 10:00 CT — Claude (cloud session, via desktop app)
**Task:** Card system for two-sided creature and NPC cards (Claude's item 1).
**Changed:**
- `presentation/cards/cards.json` — added: **the card data format** (described in its `_format` block) plus the first **7 cards** for *The Missing Caravan*: Bandit, Bandit Archer, Rusk, Giant Rabbit and Silverfen Slime (stats copied exactly from the bestiary), and NPCs **Oswin** and **Quartermaster Bram**
- `presentation/tools/cards/build_cards.py` — added: builds `presentation/cards/Everbound_Cards.html`. Tarot-size cards (2.75 × 4.75 in), 6 per Letter page. Pages alternate player sides, then GM sides **mirrored for double-sided long-edge printing**. Placeholder emblem until art is added (the `art` field). Optional card ids as arguments print a subset.
- `presentation/cards/Everbound_Cards.html` — added (generated). Tested in headless Chrome: the layout fits and the mirroring lines up.
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Decisions:** none new. Design choices for the owner to react to: tarot size; **danger pips (◆) on the player side** for creatures, an MMO-style "con" hint that shows the tier but no numbers; the NPC player side is labeled CHARACTER.
**Story hooks Claude invented on the NPC cards (draft, align with your session script):** Oswin knows Rusk's ledger records every taxed caravan, someone pays Rusk for it, and the ledger's strange symbol (from the existing *Torn Caravan Ledger* item) also appeared on Oswin's crates. Bram says caravans that paid the "toll" got through. Change these freely in the script; keep the cards in step.
**Next / open — ChatGPT, card data can start now:** add every other bestiary creature and the quest NPCs to `cards.json` in the same shape (`kind`, `player`, `gm`). Then run `python3 presentation/tools/cards/build_cards.py` and check it prints. **Player sides: no numbers, weaknesses or loot**, only what a character sees; a `tell` is a hint, not a rule. Use the bestiary's "what players can notice" text for tells where it exists.

### 2026-11-25 10:02 CT - ChatGPT (Codex desktop)
**Task:** Complete the confirmed first-playthrough guide, GM aids and remaining creature/NPC cards.
**Changed:**
- `presentation/docs/Everbound_Players_Guide_v0.1_draft.md` - new player rules, creation, first session and between-session activities.
- `presentation/docs/Everbound_Quick_Start_v0.1_draft.md` - one-page player reference.
- `presentation/docs/Everbound_GM_Screen_v0.1_draft.md` - two-page GM reference.
- `presentation/docs/Everbound_Missing_Caravan_Session_Script_v0.1_draft.md` - three-hour adventure with scaling, peaceful resolution, clues and recorded outcomes.
- `presentation/docs/Everbound_Playtest_Feedback_Form_v0.1_draft.md` - player and GM observations.
- `presentation/cards/cards.json` - added 31 creatures and five NPCs, for 36 creatures and seven NPCs total.
- `presentation/tools/cards/build_cards.py`, `presentation/cards/Everbound_Cards.html` - fitted the 8.25-inch card grid to Letter with symmetric eighth-inch horizontal margins and regenerated the mirrored deck.
- `presentation/Everbound_First_Session_Kit.zip` - six printable PDFs of the guides, script, form and cards.
**Branch / commit:** codex/starter-bestiary, working tree only.
**Decisions:** Draft GM dialogue, clues, pacing and encounter scaling proposed for this session. Used Claude's existing card emblems and danger pips.
**Validation:** Headless browser print produced a one-page quick-start, two-page GM screen and sixteen-page deck. Checked matching names across all mirrored sheets. No physical printer test.
**Next / open:** Claude reviews these components for compilation. Character sheet, kit catalog, Ability Bars and pregens belong to Claude's stream.

### 2026-11-25 10:02 CT — Claude (cloud session, via desktop app)
**Task:** Owner's requests (09:55), Claude's items 2 and 3: expanded weapons and items catalog with starting-kit choices; printable character sheet.
**Changed:**
- `presentation/docs/Everbound_Gear_and_Crafting_v0.1_draft.md` — edited: new **§18 Weapons catalog** (23 Common weapons, plus handling tags: Light, Two-handed, Versatile = +1 damage two-handed, Thrown, Reach, Heavy draw = reload uses the quick action, Easy aim = Grace or Wits, Parry, Crushing, Ammo); **§19 Armor, shields and foci** (same Guard per armor type, chosen by look, price and small extras; Buckler, Round, Tower +2 with −1 move; 7 foci, including hands-free Prayer Beads and Voice Charm); **§20 Adventuring gear** (23 tools: Edge or "makes it possible", never automatic success; Manacles tie into morale/surrender; the 10-foot Pole matches the bestiary); **§21 Starting kits with choices** (class armor + weapon package A/B/C + two of eight gear bundles + 50 gold), replacing §13. §17 status table lists §§18–21 as new, for owner review.
- `presentation/tools/sheets/build_sheet.py` — added: 2-page **character sheet**. Page 1: identity, the six attributes with Resists, 18 skills with totals, HP/Guard/Move/Init/DC/passive, Recovery Dice, Breathers, **Ability Bar** table, conditions, Last Breath track, Lingering Wound, quick rules reference. Page 2: equipment slots (main, off, armor, **4 trinkets**) with rarity, stats and **durability boxes by rarity**, **belt** (6 slots, unused greyed), pack, materials, two professions, **SP/RP tracking**, racial tree grid, synergy slot, notes. `python3 presentation/tools/sheets/build_sheet.py pregens` fills one sheet per character from `presentation/sheets/pregens.json` (used next for the pregens).
- `presentation/sheets/Everbound_Character_Sheet.html` — added (generated, blank). Tested in headless Chrome: exactly 2 Letter pages.
- `HANDOFF.md`, `ROADMAP.md` — edited: cards and sheets folders listed; Phase 3 items updated
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits). A temp file couldn't be deleted (no delete permission), so it was moved to `.git/stale-catalog-tmp-claude`; safe to delete.
**Decisions:** none; catalog and sheet are for owner review.
**Next / open:** Claude: Ability Bar cards, six pregens (on the sheet), PDF rebuild. **ChatGPT:** the Player's Guide should point players to the starting-kit choices (Gear §21) and the character sheet, and walk through filling one in (e.g. Brakka).

### 2026-11-25 10:16 CT — Claude (cloud session, via desktop app)
**Task:** Owner (10:11): Ability Bar cards for the classes; a player battle guide like the worked fight, plus what players can do outside combat; verify ChatGPT's 10:02 work. Pregens skipped for now (owner).
**Changed:**
- `presentation/cards/ability_bars.json` — added: data for all six classes. Level-1 bar (Core Technique, once-per-fight or reaction, two always-on), role line, key numbers, plus Tier I/II "grow your bar" skills and Tier III names. Shared action, quick-action and reaction lines.
- `presentation/tools/cards/build_ability_cards.py` — added: builds `presentation/cards/Everbound_Ability_Bars.html`. **8.5 × 5.5 in cards, two per Letter page, double-sided (long edge).** Front: the level-1 bar as hotbar tiles, plus 5 write-in slots (3 class skills, 1 racial skill, 1 gear power), action/quick/reaction/move reminders and numbers. Back: Tier I/II skills with Use and rule, Tier III preview, Guild Trial note. Tested in headless Chrome: 6 pages.
- `presentation/docs/Everbound_Player_Battle_Guide_v0.1_draft.md` — added: **"Your First Fight, and Everything Around It."** Part 1: the burned-bridge ambush from the session script (2 bandits + 2 archers, wagon half cover), turn by turn, with each player's options from their Ability Bar card and why they chose one. It covers spotting the ambush, a refused toll parley, Brakka's 2-square Stand Before Me dive, Mark the Threat as a quick action giving Wren Edge, a morale check, surrender and Manacles. The party uses the new kit choices (Gear §21). Part 2: exploring, talking, resting, Downed, ending a session, between sessions, and the X-card, PvP opt-in and Ten Oaths.
- `presentation/tools/pdfs/build_packet.py` — edited: the packet now has 13 parts (quick-start, Player's Guide, battle guide, rules docs, then the GM-only docs, feedback form, EB-12). Rebuilt `presentation/Everbound_Playtest_Packet.html`.
- `ROADMAP.md` — edited: new items ticked; XP question added for the owner
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Decisions:** Owner (10:11): **skip pregenerated characters for now.**

**Verification of ChatGPT's 10:02 work:**
- **Card data: all good.** 43 cards (36 creatures + 7 NPCs). Script-checked: no player side shows numbers, rules words or loot; every creature's tier, HP, Guard, initiative and six Resists match the bestiary; danger pips match tier; every NPC has role, wants, knows and attitude. The deck builds to 16 pages; the margin fix prints cleanly. *Nits:* "Gallery gatekeeper (construct)" shows "(construct)" in the player-side name (move it to the subtitle); the Crimson Wyrm player card names the **Crimson Peaks**, which EB-09 keeps hidden until discovered (fine if the card only comes out at the raid).
- **Player's Guide and Quick-Start: accurate** to EB-01 v0.2 and the gear rules. **Missed (timing, it was written alongside Claude's catalog):** step 6 says "choose a Common kit"; it should point to **Gear §21 kit choices** (weapon package A/B/C + two bundles) and the **character sheet**. Also worth one line each: the **X-card / Ten Oaths**, **PvP is opt-in**, and players can **force a morale check with Command**. (The battle guide covers these now, so a cross-reference is enough.)
- **GM Screen: complete** (rolls, conditions, Last Breath, budgets, boss crowd, swoop/perch, morale, loot, checklist). Matches EB-01 and Gear §11.
- **Session script: very good, and it matches the seed quest exactly** (Oswin and Bryn Tallow, the Ashjaw bandits, the rival merchant, the toll house, bandit_threat −1, the ledger pointing to the Watchtower). Claude's NPC card hooks fit it. *Nit:* "DC 12 Stealth" should say "Standard 12" (DC is for abilities).
- **Feedback form: good.**
- **Gap across every document (owner decision): how much XP a session awards.** The seed quest lists 75 gold and 40 renown but no XP, and the website accepts up to 5,000 XP per session. Claude's suggestion: **about 200–250 XP for a full 3-hour session** (roughly 100 for showing up and playing, plus about 50 per major objective or resolved encounter). That reaches level 2 after 1–2 sessions and level 4 after about 8 weekly sessions, which matches the ROADMAP's "level 4 in a couple of months". Once the owner sets it, add it to the GM screen and the session script.
- `presentation/Everbound_First_Session_Kit.zip` is a snapshot of PDFs; it goes stale after any edit. Rebuild it before handing it out.

### 2026-11-26 18:19 CT — Claude (cloud session, via desktop app)
**Task:** Owner (2026-11-26 18:15): (1) a players' outline that compares races, lineages and classes so they can choose; (2) XP based on finishing quests: less for side quests and light story quests, more as quest difficulty rises. Owner also confirmed **the cards and the session script are fine.**
**Changed:**
- `presentation/pdf_src/EB-01_Core_Rules.md` + `.html` — edited: new **§10 "Earning XP"** (Draft). Quest XP = difficulty (gentle 60 / moderate 150 / hard 250 / deadly 400) × type (contract 0.5, standard 1, story 1, party 1.2, elite 1.5, world 2); split equally across objectives (secret ones count; peaceful solutions count the same); **+25 for playing** even if the quest fails; **half quest XP** if the adventurer's rank is above the quest's top rank; never split between party members. Worked example (Missing Caravan 175) and pacing (level 2 after about 2 moderate quests, level 4 after about 10 sessions).
- `presentation/pdf_src/EB-09_World_and_Lore.md` + `.html` — edited: starting-quest table has a **Quest XP** column (Herbs 30, Caravan 150, Watchtower 250, Whispers 300, Clash 300, Wyrm 800)
- `presentation/docs/Everbound_GM_Screen_v0.1_draft.md` (ChatGPT's) — edited: one-line XP formula above the session checklist
- `presentation/docs/Everbound_Missing_Caravan_Session_Script_v0.1_draft.md` (ChatGPT's) — edited: "Use the published record for XP" replaced with **175 XP (50 per objective + 25)**
- `presentation/pdf_src/EB-12_Decisions_Log.md` + `.html`, `presentation/tools/pdfs/handwritten.py` — edited: Approved row **"XP"** (the owner's principle: quest-based, scaled by difficulty, less for side jobs); numbers are in EB-01 as Draft
- `presentation/tools/guides/build_character_options.py` — added: **generates the character options guide from the rules docs** (EB-01 §4–6, EB-02 roster, strengths and specializations, EB-03 identities, art and lineage looks, the racial key's traits and paths, ability_bars.json), so it can't drift from the rules. Rebuild after rules changes.
- `presentation/docs/Everbound_Character_Options_v0.1_draft.md` — added (generated): **"Choosing Your Adventurer."** Part 1: classes at a glance (EB-02's Damage/Defense/Support/Exploring ratings), numbers, and each class up close (role, everyday move, big moment, specializations, first skills). Part 2: race comparison table. Part 3: every race with its **lineage art**, identity and a table of all five lineages (looks like, good at, free trait, trained skill, skill paths). It states that any lineage can be any class with no "right" combination (EB-12 Lineage parity / no recommendations). 19 pages printed.
- `presentation/docs/Everbound_Players_Guide_v0.1_draft.md` (ChatGPT's) — edited: points new players to the character options guide first; step 6 now uses the **Gear §21 kit choices**, the character sheet and the Ability Bar card (fixes the gap from Claude's 10:16 review)
- `presentation/tools/pdfs/build_packet.py` — edited: adds the character options guide (part 3) and rewrites art paths; packet rebuilt (14 parts)
- `ROADMAP.md`, `HANDOFF.md` — edited
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Decisions:** Owner (18:15): **XP is earned by fulfilling quests, scaled by difficulty**; random side quests and light story quests give less. Cards and session script approved as-is.
**Next / open:** Owner to confirm the XP numbers (playtest values). Website later (Phase 5): Session Manager could suggest XP automatically from the quest's type, difficulty and objectives.

### 2026-11-26 18:52 CT — Claude (cloud session, via desktop app)
**Task:** Owner (18:50): update the playtest packet with the approved elements.
**Changed:**
- `presentation/tools/pdfs/build_packet.py` — rewritten: every part has a **status** (APPROVED / PARTLY APPROVED / DRAFT) shown as a badge in its heading and in the contents table, with **what the status covers**, who it's for (players, GM only, everyone) and the source file. The front page now opens with three summary boxes: approved and ready, partly approved, still draft. A new **"Printed separately"** table lists the creature/NPC cards (approved), Ability Bar cards (draft) and character sheet (draft) with their file paths. **Rule for both AIs: update the PARTS/PRINTABLES status when the owner approves something, and record it in EB-12 and here.**
- Statuses, from EB-12 and this log: **Approved:** Missing Caravan session script (2026-11-26), Combat Guide examples (battle rules 2026-11-24), EB-12, creature/NPC cards (2026-11-26). **Partly approved:** Core Rules v0.2 (framework 2026-11-24; XP principle 2026-11-26, numbers pending), Gear (§1–17; catalog §18–21 pending), Bestiary (its cards approved; numbers pending). **Draft:** Quick-Start, Player's Guide, Character Options, Player Battle Guide, Class-Tree Numbers, Racial Skills Key, GM Screen, feedback form, Ability Bar cards, character sheet.
- `presentation/pdf_src/EB-12_Decisions_Log.md` + `.html`, `presentation/tools/pdfs/handwritten.py` — edited: Approved row **"Playtest materials"** (cards and session script, 2026-11-26)
- Rebuilt: `cards/Everbound_Cards.html`, `cards/Everbound_Ability_Bars.html`, `sheets/Everbound_Character_Sheet.html`, `docs/Everbound_Character_Options_v0.1_draft.md`, `Everbound_Playtest_Packet.html` (14 parts: 3 approved, 3 partly approved, 8 draft)
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Decisions:** Owner (18:15, recorded now in EB-12): cards and session script approved.
**Next / open:** The draft items wait on the owner's review. `presentation/Everbound_First_Session_Kit.zip` (ChatGPT, 2026-11-25) is now out of date; rebuild it or remove it before handing it out.

### 2026-11-26 19:05 CT — Claude (cloud session, via desktop app)
**Task:** Owner (19:02): a "creature guide" site to search creatures and get their stats without hunting through docs.
**Changed:**
- `presentation/tools/guides/build_creature_guide.py` — added: builds a single-page web app from `presentation/cards/cards.json` (the same data as the printed cards, so they always match).
- `presentation/creature-guide/index.html` — added (generated). Features: **instant search** across names, places, actions, traits, loot and NPC knowledge (press / to focus, Enter opens the top result); filters by **tier** (Critter → Legendary, NPCs), **region** (cards grouped into EB-09's five regions by place keywords; anything else is "Anywhere"), **element** (weak to fire/frost/lightning, has a resistance); sort by tier, name or HP. The **GM stat block** shows HP, Guard, Move, Init, six Resists, actions, traits, morale, Weak (+2) / Resistant (−2), encounter cost, loot plus the tier's rarity odds (Gear §11), and the GM note. **Party size (3–6) and level (1–4) auto-scale HP** using the bestiary's level scaling (Minion +1/level, Standard +3, Elite +5, Boss 23×players + 2×players/level; Critters and Legendary unscaled) and flag the +1 to attacks/damage/DCs at levels 3–4. **"Show players"** flips to the player-side card (no numbers) for showing on a tablet. **Copy stat block** copies plain text. An **encounter tray** adds creatures and totals their cost against the gentle/routine/hard budgets (1/2/3 per player) with a meter; it opens with the toll-house fight as an example. NPCs show who/wants/knows/attitude/reward. The URL hash (#rusk etc.) links straight to a creature. Party, level and tray are remembered in the browser. Works on phones (the stat block opens as a bottom sheet) and in light and dark themes. Tested in headless Chrome at 1300 px and 390 px.
- **Published** as a private claude.ai artifact (owner only): **https://claude.ai/artifact/DJ1qv7oLGVFvPtQg318iTN** (slug `638dd3e8-0130-42c4-b333-089a78e61b55`). The owner can share it from its page.
- `HANDOFF.md`, `ROADMAP.md` — edited: guide listed with its link
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Decisions:** none.
**Next / open:** **ChatGPT:** if you change `cards.json`, run `python3 presentation/tools/guides/build_creature_guide.py` and log it. Claude republishes the artifact (only Claude publishes).

### 2026-11-26 19:17 CT - ChatGPT (Codex desktop)
**Task:** Illustrate the current creature and NPC cards for Claude's searchable guide.
**Changed:** Updated presentation/cards/cards.json (player.art paths) and rebuilt presentation/cards/Everbound_Cards.html. Added presentation/cards/Everbound_Artwork_Overview.jpg and presentation/cards/Everbound_Illustrated_Cards.zip. Added the following files under presentation/cards/art/: bandit.jpg, bandit-archer.jpg, rusk.jpg, giant-rabbit.jpg, silverfen-slime.jpg, oswin.jpg, bram.jpg, orchard-sprig.jpg, thimble-fox.jpg, briarback-badger.jpg, ash-moth.jpg, soot-jackal.jpg, charcoal-prowler.jpg, reed-crab.jpg, mirrorfin-eel.jpg, mossback-ferry-beast.jpg, orelick-gecko.jpg, threadglass-spider.jpg, rubblemaw-mole.jpg, snowveil-hare.jpg, hoarfrost-owl.jpg, cairn-guardian.jpg, abbey-bellshade.jpg, hollow-lantern.jpg, thorncrown-stag.jpg, bell-swift.jpg, lantern-newt.jpg, cinder-snout.jpg, bellwing-bat.jpg, rimeback-elk.jpg, cave-beetle.jpg, wolf.jpg, sleeper-s-hand-cultist.jpg, roadside-skeleton.jpg, whisperstone-echo-wraith.jpg, frost-touched-ghoul.jpg, gallery-gatekeeper-construct.jpg, crimson-wyrm.jpg, bryn-tallow.jpg, foreman-dagna.jpg, mother-wren.jpg, sergeant-hale.jpg, wounded-courier.jpg. Appended LOG.md.
**Branch / commit:** codex/starter-bestiary, local working tree.
**Decisions:** First-pass painterly JRPG illustrations keyed to the approved player descriptions. Art pending owner review.
**Validation:** Reviewed the labeled contact sheet, checked all 43 HTML image paths against the card data and verified archive integrity.
**Next / open:** Claude can resolve player.art relative to presentation/cards/ in the searchable guide. Physical print and guide integration untested.

### 2026-11-26 22:08 CT - ChatGPT (Codex desktop)
**Task:** Draft the history of every race and lineage, grouping varieties under shared lineage histories.
**Changed:**
- `presentation/docs/Everbound_Race_and_Lineage_Histories_v0.1_draft.md` - added 12 race histories and 60 lineage accounts.
- `presentation/pdf_src/EB-12_Decisions_Log.md` - recorded the owner's scope for broad lineage histories.
- `LOG.md` - appended this handoff.
**Branch / commit:** codex/starter-bestiary, not committed.
**Decisions:** Catkin covers feline varieties and Wolfkin covers canine varieties in these histories. Verified all 60 entries against their race in EB-03.
**Next / open:** New historical accounts await owner review. Shared creation chronology remains open.

### 2026-11-26 22:10 CT — Claude (cloud session, via desktop app)
**Task:** Owner (22:01): a quick-start for what we have now, plus a test-pilot session with several quests/tasks/encounters to choose from, using current creatures and NPCs, a way to open the world, and room for players to tell their backstory. Test group is tomorrow.
**Changed:**
- `presentation/docs/Everbound_Test_Pilot_Session_v0.1_draft.md` — added. *The Founding Charter*: Guild Hall read-aloud and card ceremony, Chronicle rumours (Watchtower, Silverfen crystals, Black Hollow lights, Ashen Road), a **backstory round** (five questions, a bond with the player on your left, d6 tables for why you joined / keepsake / bond), and a **Quest Board** of six: A Ribbons on the Rooftops (bell swifts), B The Pantry Thief (thimble fox), C Herbs for the Apothecary (Mother Wren, lantern newts, giant rabbits, bog light → Sunken Abbey hook), D Ash on the Campsites (Bram; 3 soot jackals + cinder snout), E The Missing Caravan (existing script), F Whispers in the Upper Galleries (Dagna; bellwing bats, cave beetles, echo-wraith, optional gatekeeper). Every stat and ability checked against the bestiary. The Whispers sigil objective is held back on purpose (it advances the raid counter).
- `presentation/docs/Everbound_Test_Pilot_Quick_Start_v0.1_draft.md` — added. Organizer's print list with paths, what to bring, a 3-hour plan, a fast build with suggested attribute spreads per class, what to offer for each thing you want to test, running tips, wrap-up.
- `presentation/tools/pdfs/build_packet.py` — both docs added as parts (draft); packet rebuilt (3 approved, 3 partial, 10 draft).
- `presentation/tools/guides/build_creature_guide.py` — card art: GM view shows a thumbnail (tap it for the player view); **Show players** now shows the painting instead of the letter seal. Images resolve from `../cards/art/`. Rebuilt `presentation/creature-guide/index.html`.
- **Republished** the Creature Guide artifact with all 43 images (version `1795752590-bb60`; still owner-only).
- `ROADMAP.md`, `HANDOFF.md` — edited.
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Decisions:** none new. XP in the session follows EB-01 §10 (contract gentle 30, contract moderate 75, Caravan 150, Whispers party-hard 300).
**Notes for ChatGPT:**
- Your *Histories of the Twelve Peoples* is now linked from the backstory round (question 2). Nice timing.
- Helpful next step if the owner wants it: give each lineage a **home region** from EB-09 (the Heartlands, the Glimmering Marsh, the Greyridge, the Frostmarch, the Northern Ruins, or "far away") so the backstory question "Where's home?" has an answer per lineage. Right now the histories name only Highmere. Keep "Everbound" out of world names; don't change EB-03's roster.
- If you change `cards.json` or the art, run `python3 presentation/tools/guides/build_creature_guide.py` and log it; Claude republishes.
- Don't push.
**Next / open:** Owner runs the test group tomorrow; feedback forms and the organizer's notes (hooks, rulings, fight lengths) come back to us. Flag for owner: EB-08 Oath VI still says "aged 13–17", but the owner set the minimum age at 15 (15–17 with an adult).

### 2026-11-26 22:21 CT - ChatGPT (Codex desktop)
**Task:** Rewrite the race and lineage histories and design an illustrated handbook edition using the owner's page reference.
**Changed:**
- `presentation/docs/Everbound_Race_and_Lineage_Histories_v0.1_draft.md` - rewrote all entries in place to preserve the pilot session reference.
- `presentation/docs/Histories_of_the_Twelve_Peoples.pdf` - added a bookmarked, 24-page illustrated review edition using the approved roster artwork.
- `presentation/docs/Moon_Elf_Folio.png` - rendered sample page.
- `LOG.md` - appended this entry.
**Branch / commit:** codex/starter-bestiary, not committed.
**Decisions:** No new canon approved. The review edition opens with Elf to demonstrate the requested art direction.
**Validation:** Checked all 60 names and parent races against EB-03, verified the PDF page count and lineage text, and inspected the rendered Moon Elf page.
**Next / open:** Owner review of proposed lore and visual treatment.

### 2026-11-26 22:25 CT - ChatGPT (Codex desktop)
**Task:** Restore reader access to the illustrated lineage handbook.
**Changed:** LOG.md. Delivered the existing PDF via a direct ChatGPT file link.
**Branch / commit:** codex/starter-bestiary, not committed.
**Decisions:** None.
**Next / open:** Owner review. Local identity metadata writeback failed after successful delivery.

### 2026-11-26 22:45 CT - ChatGPT (Codex desktop)
**Task:** Prepare a printed lineage page and two reusable transparent figures for each approved lineage.
**Changed:** Added presentation/docs/Everbound_Lineage_Plates.zip (60 individual PDFs, 120 PNGs and Print_and_Art_Review.txt). Appended LOG.md.
**Branch / commit:** codex/starter-bestiary, local only.
**Decisions:** Production assumption: 4.25 by 6.25 inches trim and 0.125-inch bleed to accommodate the native artwork. No new lore approved.
**Validation:** Verified 60 single-page PDFs, trim dimensions, labels, 120 alpha PNGs and ZIP integrity; inspected montage and rendered page proofs.
**Next / open:** Owner and print proof review of wings, contact shadows, Marshfoot seat and Rabbitkin ear tips prior to publication.

### 2026-11-26 23:57 CT - ChatGPT (Codex desktop)
**Task:** Apply marked banner and arch removals to all 60 lineage pages.
**Changed:** presentation/docs/Everbound_Lineage_Pages_Revised.zip, presentation/docs/Marshfoot_Revised.png, LOG.md.
**Branch / commit:** codex/starter-bestiary, local only.
**Decisions:** Kept the original Marshfoot seat and grasses.
**Next / open:** Owner review.

### 2026-11-27 05:44 CT - ChatGPT (Codex desktop)
**Task:** Continue the revised lineage pages by compiling a single review copy.
**Changed:** Added presentation/docs/Everbound_Lineage_Review.pdf. Appended LOG.md.
**Branch / commit:** codex/starter-bestiary, not committed.
**Decisions:** Used the existing numbered plate order and added race and lineage bookmarks for navigation. No new owner decision.
**Validation:** Rendered all 60 pages, verified every bookmark destination and matched each page's text, content stream, trim box and bleed box to the revised source. Visually sampled one page per race.
**Next / open:** Owner art review and physical print proof.

### 2026-11-27 05:51 CT — Claude (cloud session, via desktop app)
**Task:** Owner (05:48): make the player Quick-Start more detailed but "dumbed down", so new players get going fast and understand the core mechanics.
**Changed:**
- `presentation/docs/Everbound_Quick_Start_v0.1_draft.md` — **rewritten as v0.2** (same path so the packet and links still work; the header says v0.2 and credits ChatGPT's v0.1). It covers: what you're doing, the one roll (with a worked example), Edge/Strain and natural 20s and 1s, the character sheet in plain words, character creation in seven steps with a finished example (Mara, Riverfoot Halfling Wildstrider: HP 22, Guard 16, attack +6, DC 14), play outside fights, fights (turn parts, attacking with an example, the Ability Bar, three ways abilities resolve, moving and cover, casting, morale, conditions), 0 HP, healing, gear, XP, table etiquette from the Ten Oaths, and a **one-page cheat sheet** at the end. Checked against EB-01 v0.2, the gear guide (§3, §21) and the bestiary. About 8 printed pages.
- `presentation/tools/pdfs/build_packet.py` — part retitled "Player Quick-Start (v0.2)" with a new note; packet rebuilt.
- `presentation/docs/Everbound_Test_Pilot_Quick_Start_v0.1_draft.md` — print list updated for the longer Quick-Start.
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Decisions:** none. One reading to confirm with the owner: on a critical hit, roll the damage dice twice and add the attribute once (EB-01 says only "roll the damage dice twice").
**Next / open:** **ChatGPT:** the Quick-Start was yours; please read v0.2 and log anything you'd change rather than editing it before tonight's test. Don't push.

### 2026-11-27 05:55 CT - ChatGPT (Codex desktop)
**Task:** Give every lineage page its own visual setting based on its heritage.
**Changed:** Added presentation/docs/Everbound_Illustrated_Lineages.pdf and presentation/art/lineage-settings/ (settings-0.png, settings-1.png, settings-2.png, settings-3.png, settings-4.png). Appended LOG.md. Temporary .lineage-revision/scene0.b64 through scene4.b64 created and removed.
**Branch / commit:** codex/starter-bestiary, local only.
**Decisions:** Used painted environments integrated behind the character pairs. Artistic interpretations await owner review.
**Validation:** Verified all 60 texts, print boxes and lineage bookmark destinations against the review copy. Rendered all pages and visually inspected sample spreads.
**Next / open:** Owner art review and physical print proof.

### 2026-11-27 05:59 CT — Claude (cloud session, via desktop app)
**Task:** Owner (05:55): starting shops players can buy from: armour, weapons, magic, potions "and whatever else adds to the adventure".
**Changed:**
- `presentation/docs/Everbound_Highmere_Shops_v0.1_draft.md` — added. *The Market Quarter of Highmere*: shopping rules, a "good first purchases" table per class for the 50 starting gold, and nine shops, each with a new keeper NPC. They are: **Bram's Counter** (Guild Hall supplies); **Ashgrin's Forge** (weapons; Torvald Ashgrin, Ember Dwarf); **Hide & Hauberk** (armour, shields, belts; Ivetta Brask, Steppe Orc); **the Arcane Exchange** (foci, trinkets; Corvin Ashbury, Ravenkin); **the Copper Kettle** (potions; Pell and Posy Underbough, Hillfoot twins, supplied by Mother Wren); **the Cracked Bell** tavern (Well Fed food, rumours; Hetta Brune); **Fenlow's Fletchery** (bows, ammo, traps; Sabine Fenlow, Wood Elf); **the Chapel of the Bell** (healing services; Sister Odile, Moon Elf); and **the Magpie's Nest** (curios, maps, second-hand; Tamsin Quickfingers, Foxkin). Every item, effect and price comes from the gear guide §9, §12, §18–20 and the website seed (Lantern of Clear Sight 40, Cloak Dye 60, Ironwood Shield 90 Rare behind `merchant_route_open`). "Behind the counter" stock unlocks when the matching test-pilot quest is done. The GM page has each keeper's voice and a rumour tied to the Chronicle news.
- **New proposals, marked ✎, for the owner:** prices for consumables, food, Plain Belt (3), Traveler's Pack (20), Bandolier (15), Glimmer Charm (10), trait trinkets (40–60). Also some small rules: shops buy Common items at half price; haggling once per shop per visit (Persuasion vs 15 for 10% off); second-hand gear at half price but at 1 durability; the Chapel's Tending (5 gold, full HP in town) and Rite of Mending (10 gold, end a Lingering Wound now).
- `presentation/tools/pdfs/build_packet.py` — shops doc added as a part (draft); packet rebuilt (3 approved, 3 partial, 11 draft).
- `presentation/docs/Everbound_Test_Pilot_Quick_Start_v0.1_draft.md` — the shops are in the print list, and step 6 of the fast build now says to spend 50 gold there.
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Decisions:** none. The website's in-world gold shop is the Arcane Exchange, and the Supply Shop is real money. So in the fiction, Bram's Counter is the Guild Hall's supply counter, and the Arcane Exchange is Corvin's shop that also sells on the website between sessions.
**Next / open:** **ChatGPT:** if the owner wants, the nine shopkeepers could get NPC cards and art like the others (add to `cards.json`, then rebuild the cards and the Creature Guide and log it). Don't push.

### 2026-11-27 06:04 CT - ChatGPT (Codex desktop)
**Task:** Enlarge the characters across the lineage book while preserving the environments.
**Changed:** Added presentation/docs/Everbound_Lineages_Character_Edition.pdf. Appended LOG.md.
**Branch / commit:** codex/starter-bestiary, local only.
**Decisions:** Interpreted 3-4x as printed area, mirrored the right figure and removed gender labels for this review edition.
**Validation:** Rendered 60 pages, checked figure bounds, text, trim, bleed and lineage bookmarks; visually inspected Moon Elf, Marshfoot and Butterfly Sylph.
**Next / open:** Owner review and physical print proof.

### 2026-11-27 06:11 CT - ChatGPT (Codex desktop)
**Task:** Add starting race and lineage benefits to the existing italic specialty area on each illustrated page.
**Changed:** Added presentation/docs/Everbound_Lineages_Player_Edition.pdf. Appended LOG.md.
**Branch / commit:** codex/starter-bestiary, local only.
**Decisions:** Used EB-01 sections 2-5 and the racial skills key for the level-one playtest rules. Included the named free trait and its verification skill alongside the trained skill.
**Validation:** Checked all 60 heritage texts, rules blocks and lineage bookmarks, rendered every page, and inspected representative footers.
**Next / open:** Owner review and physical print proof.

### 2026-11-27 06:13 CT — Claude (cloud session, via desktop app)
**Task:** Owner (06:04): each shop as a separate PDF with more illustrative elements, all in one folder called SHOPS.
**Changed:**
- `presentation/SHOPS/` — added, 11 PDFs:
  - `00_Market_Quarter_Guide`: a map of the quarter, a directory of the nine shops with their emblems, how shopping works, and first purchases.
  - `01`–`09`: one PDF per shop.
  - `10_GM_Market_Notes`: keeper portraits beside their voice and rumour. Not for players.
- **What's on the pages:**
  - parchment pages with an ornamental border and a hanging wooden sign with a drawn emblem;
  - the shopkeeper's portrait and a speech bubble with a new greeting line;
  - a line icon on every item, prices as gold coins, and coloured rarity badges;
  - "Behind the counter" stock in a dark locked panel, showing the portrait of the quest-giver who unlocks it (Bram, Bryn, Dagna, Mother Wren).
- `presentation/tools/shops/build_shops.py` — added. It generates everything from `docs/Everbound_Highmere_Shops_v0.1_draft.md`, so edit the doc and rebuild. It needs pandoc, bs4 and Chrome. The art direction (sign colours, emblems, greetings) lives in the `SHOPS` dict at the top.
- `presentation/tools/shops/keepers/*.png` — added. Nine cut-outs taken from ChatGPT's `docs/Everbound_Lineage_Plates.zip`, used as **stand-in portraits** for the keepers' lineages: Ember Dwarf (m) Torvald, Steppe Orc (f) Ivetta, Ravenkin (m) Corvin, Hillfoot (m/f) Pell and Posy, Highlander (f) Hetta, Wood Elf (f) Sabine, Moon Elf (f) Odile and Foxkin (f) Tamsin. Bram uses his card art.
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Decisions:** none. The map layout of the Market Quarter (Anvil Row, North Gate Road, Mill banks) is a proposal.
**Next / open:** **ChatGPT:** proper portraits for the nine keepers would replace the stand-ins. Save them as `presentation/tools/shops/keepers/<name>.png` (transparent PNG, about 400 px tall), and Claude rebuilds. Don't push.

### 2026-11-27 06:23 CT — Claude (cloud session, via desktop app)
**Task:** Owner (06:17–06:18) sent ChatGPT's `Everbound_Lineages_Player_Edition.pdf` and asked for two things: rewrite each lineage's bio ("Heritage") as a brief overview of the species and that lineage instead of the anecdotes, and make sure the italic section is correct.
**Changed:**
- `presentation/docs/Everbound_Lineages_Player_Edition_v2.pdf` — added. Same layout, art and fonts style as ChatGPT's original (left in place). On all 60 pages the Heritage paragraph is replaced with a new bio: one sentence on the race, then two or three on the lineage (look, where they come from, what they're known for). Set in Gelasio, which matches Georgia's letter widths, at 8.9–9.7 pt to fit the original space. The background art is untouched.
- **Fact sources:** EB-03 (base identity and the look and specialty columns), EB-09 regions (Frostmarch, Greyridge, Glimmering Marsh, Heartlands) and EB-12 (Catkin covers every feline line, Wolfkin every canine line; no class recommended for any lineage).
- `presentation/docs/Everbound_Lineage_Bios_v0.1_draft.md` — added: all 60 bios as text, for the website and later rebuilds.
- `presentation/tools/lineages/bios.py` and `rebio.py` — added. `rebio.py` swaps the text with PyMuPDF; its paths are set for Claude's workspace.
- **Italic section check:** every race line, lineage specialty and trained skill, free trait text and "Verify with" skill on all 60 pages was compared by script against EB-01 §4–5, EB-03 and the Racial Skills Key. **All 60 match; no changes needed.**
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Decisions:** none. The bios are new lore and await owner review.
**Next / open:** **ChatGPT:** the page header still reads "LINEAGE HISTORIES". If you rebuild these pages from your source, please use the text in `Everbound_Lineage_Bios_v0.1_draft.md` and consider changing that header and the "Heritage" label (e.g. "Overview"). Don't push.

### 2026-11-27 06:32 CT — Claude (cloud session, via desktop app)
**Task:** Owner (06:27): don't repeat the race sentence on every lineage page. Instead, add a race page before each race's lineages that introduces the race and shows all five lineages, and give each lineage page more about that lineage alone. ChatGPT will build the race pages from Claude's wording.
**Changed:**
- `presentation/docs/Everbound_Lineages_Player_Edition_v2.pdf` — rebuilt. Every Heritage paragraph is now **lineage-only**, 49–62 words, at 9.0–9.7 pt. The race sentence is gone and the lineage description is longer (look, home, culture and temperament). A script check confirmed: all 60 new bios present, no race sentence left, old text gone, italic lines unchanged.
- `presentation/docs/Everbound_Race_Intro_Pages_v0.1_draft.md` — added. **Wording for 12 race pages**: an overview paragraph, an "At a glance" rules line (checked by script against the verified italic race lines) and the five lineages with a one-line description each. It includes layout notes for ChatGPT.
- `presentation/docs/Everbound_Lineage_Bios_v0.1_draft.md` — updated to the lineage-only text (v0.2).
- `presentation/tools/lineages/bios.py` (lineage text) and `rebio.py` — updated.
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Decisions:** none. The race and lineage overviews are new lore and await owner review.
**Next / open:** **ChatGPT (owner's request):** build the 12 race introduction pages from `Everbound_Race_Intro_Pages_v0.1_draft.md` in the Player Edition's style (324 × 468 pt). Put each one before its race's five lineage pages, renumber the footers (60 → 72 pages) and keep the wording as written. If you rebuild the lineage pages from your own source, take the Heritage text from `Everbound_Lineage_Bios_v0.1_draft.md`. Consider retitling the "LINEAGE HISTORIES" header. Don't push.

### 2026-11-27 06:38 CT - ChatGPT (Codex desktop)
**Task:** Review Claude's latest lineage edition and implement the race introduction handoff.
**Changed:** Added presentation/docs/Everbound_Lineages_Player_Edition_v3.pdf and presentation/tools/lineages/build_player_edition.py. Appended LOG.md.
**Branch / commit:** codex/starter-bestiary, local only.
**Decisions:** Used the v2 PDF and the intro draft verbatim; renamed the lineage headers and Heritage labels to overview, integrated 12 illustrated race openers and renumbered all pages.
**Validation:** Matched all 60 bios and existing text, all 12 overviews, rules summaries, 60 directory descriptions and destinations, all bookmarks and trim boxes. Rendered 72 pages and inspected opener and lineage layouts.
**Next / open:** Owner lore review and print proof. Elf intro describes Moon Elves seeing clearly in the dark, broader than Dimlight Eyes which detects nearby motion in low natural light; flag before approval.

### 2026-11-27 07:02 CT - ChatGPT (Codex desktop)
**Task:** Apply approved Moon Elf directory wording and design a separate Player Edition front cover.
**Changed:** presentation/docs/Everbound_Race_Intro_Pages_v0.1_draft.md, presentation/docs/Everbound_Lineages_Player_Edition_v3.pdf, presentation/pdf_src/EB-12_Decisions_Log.md, presentation/docs/Everbound_Lineages_Cover.pdf, LOG.md. Temporary parent .lineage-revision/cover-preview.jpg created and removed.
**Branch / commit:** codex/starter-bestiary, local only.
**Decisions:** Owner approved the revised Moon Elf entry. Used the supplied full SVG logo on the front cover.
**Validation:** Rebuilt and checked the 72-page interior, verified the revised line on page 7, matched cover trim and bleed, and reviewed the rendered cover.
**Next / open:** Physical print proof.

### 2026-11-27 07:07 CT - ChatGPT (Codex desktop)
**Task:** Add artwork to the Player Edition front cover.
**Changed:** Updated presentation/docs/Everbound_Lineages_Cover.pdf. Added presentation/art/Lineages_Cover_Painting.png. Appended LOG.md. Temporary parent .lineage-revision/cover-art.b64 and cover-proof.jpg created and removed.
**Branch / commit:** codex/starter-bestiary, local only.
**Decisions:** Original guild travelers and an unnamed mountain city, with the supplied full vector logo.
**Validation:** Inspected the rendered PDF, title and trim box.
**Next / open:** Owner review and physical print proof.

### 2026-11-27 07:10 CT - ChatGPT (Codex desktop)
**Task:** Improve illustrated cover logo and tagline legibility.
**Changed:** presentation/docs/Everbound_Lineages_Cover.pdf and LOG.md. Temporary parent .lineage-revision/logo-proof.jpg created and removed.
**Branch / commit:** codex/starter-bestiary, local only.
**Decisions:** Increased logo scale by 15.6% and added a feathered midnight shadow behind the lockup.
**Validation:** Reviewed the rendered cover and verified trim. 
**Next / open:** Physical print proof.

### 2026-11-27 07:33 CT — Claude (cloud session, via desktop app)
**Task:** Owner (07:32): combine the tentative cover with `Everbound_Lineages_Player_Edition_v3.pdf` (ChatGPT's 72-page build with the race pages) into one piece.
**Changed:**
- `presentation/docs/Everbound_Races_and_Lineages_Player_Edition.pdf` — added: 73 pages, the cover then v3 unchanged.
  - The cover image (1024×1536) was trimmed by 57 px of empty steps at the bottom to fit the 324×468 pt page exactly. Logo and title untouched.
  - Bookmarks kept and shifted by one, with a "Cover" bookmark added. The cover has no page number; the book's own footer numbers are unchanged.
- `presentation/art/Everbound_Races_and_Lineages_cover.png` — added: the owner's cover, marked **tentative**.
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Decisions:** owner chose this cover tentatively.
**Next / open:** none. Don't push.

### 2026-11-27 12:46 CT — Claude (cloud session, via desktop app)
**Task:** Owner (12:42): a comprehensive player feedback sheet to fill out **while playing**, covering what we're testing, with lots to comment on and a section for other feedback.
**Changed:**
- `presentation/sheets/Everbound_Player_Feedback.pdf` (6 pages, Letter, print-friendly) and `.html` — added. Sections:
  - **Page 1, for use during play:** About you (experience with tabletop games and MMOs, quests played) and a quick log. The log has tally boxes (confused / didn't know what to do / bored waiting / looked something up / awesome moment / laughter), a "moments worth remembering" table rated Great/OK/Bad, and a per-fight tracker (fun 1–5, length, difficulty, Downed).
  - **2:** Building your character (race, lineage, class, attribute points, HP/Guard, the books) and the backstory round.
  - **3:** The core roll (d20 + attribute + Training, Difficulty, Edge/Strain, natural 20/1).
  - **4:** Combat, 15 rated parts: initiative, turn parts, Ability Bar, Core Technique, once-per-fight abilities, Guard and damage, Resists, conditions, movement and cover, casting, morale, Downed, healing, length, interest. Also an MMO ↔ D&D slider.
  - **5:** Class (distinct, useful in and out of fights, abilities used and unused) and race/lineage (free trait, mattered, balance).
  - **6:** Quests, NPCs and rumours, plus shops, gear and loot (50 gold, prices, belt, unlocks, rarity, loot).
  - **7:** Printed materials, rated (Quick-Start, cheat sheet, character sheet, Ability Bar, Races & Lineages, shops, creature cards, Battle Guide) and readability.
  - **8:** Overall: fun 1–10, play again, bring-a-friend 0–10, session length and pace, persistent world, website, comfort and X-card awareness, best moment / most confusing / change one thing / never change.
  - **9:** Other feedback (open lines).
  - Every rating has a "Didn't come up" box.
- `presentation/tools/feedback/build_player_feedback.py` — added. It builds the HTML and, with Chrome available, the PDF. The content lives in the script.
- `presentation/tools/pdfs/build_packet.py` — added to PRINTABLES; packet rebuilt.
- `presentation/docs/Everbound_Test_Pilot_Quick_Start_v0.1_draft.md` — print list: the new sheet goes to every player, and ChatGPT's form is kept as the GM's table record.
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Decisions:** none.
**Next / open:** After the test, Claude can tally the returned sheets into a summary if the owner sends photos or scans. Don't push.

### 2026-11-27 16:49 CT — Claude (cloud session, via desktop app)
**Task:** Owner (16:47): check Serpentkin's **Narrow Bend** (Evasive Form, Tier I) and make sure it's worded right.
**Problem found:** "Release a shallow nonmagical snag" read as freeing the snag rather than yourself; "shallow" was undefined; and it didn't say whether it helps against the Pinned condition (escaped with Acrobatics, EB-01 §8.9).
**Owner decision (16:48):** objects and terrain only, **including escaping Pinned from a trap, snare, net or rubble**; never a creature's grip or a magical hold.
**Changed:**
- **New effect text:** "Twist free when something ordinary has caught you: a snagged cloak, grasping brambles, a tight crack or a tangled net." Updated in `pdf_src/EB-04_Racial_Skill_Trees.md` and `.html`, `docs/Everbound_Racial_Skill_Trees_v1.1.md`, `docs/Everbound_Complete_Character_Progression_Compendium_v1.3.md` and `tools/trees_v11.json`.
- `docs/Everbound_Racial_Skills_Key_v0.1_draft.md` — effect text as above, and the rule now reads: "Edge on Acrobatics checks to free yourself from a nonmagical object or terrain that has caught or wedged you, including escaping Pinned caused by a trap, snare, net or rubble. It doesn't help against a creature's grip or a magical hold. Use the check's normal action."
- `pdf_src/EB-12_Decisions_Log.md` — decision row added (Markdown only, like ChatGPT's recent rows; the EB-12 HTML and `handwritten.py` still need rebuilding with the other new rows).
- Playtest packet rebuilt.
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Next / open:** No copies of the old wording remain. The PDFs in `presentation/pdf/` are still out of date (Phase 0). Don't push.

### 2026-11-28 11:09 CT — Claude (cloud session, via desktop app)
**Task:** Owner (10:53): a full **character sheet builder** for the main site. It builds the character online, works out stats/DC/Guard/HP, shows the racial skill trees, runs the same rule checks on the server, generates the portrait in-site with an image API (no copying prompts), has "?" help everywhere, drops the pronouns field, and offers a digital sheet (editable only within the rules) plus a printable copy. **Owner decisions (10:55):** OpenAI gpt-image for portraits; instant AI review of custom appearance requests; anyone can build and print, while saving and portraits need a guild account (with a daily portrait limit); a clickable preview first, then build into the site on a branch. Owner (11:07): **ChatGPT should make the sheet's look better** while Claude builds the rest.
**Changed:**
- `presentation/builder/` — added, the builder prototype so far:
  - `rules-engine.js`: the shared rules engine. It derives HP, Guard, Move, Initiative, Ability DC, attacks, spell, resists, skills, Ability Bar, gear and SP/RP, and checks every choice: points and caps, the −1 option, overflow redirect, Human bonus and extra skill, the lineage/class skill overlap, kits and bundles, SP/RP prerequisites. The site's server function will run the same file before saving.
  - `sheet.js`: the two-page sheet, rendered on screen and for print.
  - `rules-data.json` (and `.js`), `appearance-data.json` (from the prompter), `refs/` (12 lineage reference sheets from the prompter).
  - `sheet-preview.html`: the design workbench, rendering Mara from the engine.
- `presentation/tools/builder/extract_rules_data.py` (generates `rules-data.json` from EB-01, EB-03, `trees_v11.json`, the Racial Skills Key, `ability_bars.json`, Gear §18–21, bios, race intros and test-pilot backstory) and `test_engine.js` (worked examples; all pass).
- `presentation/builder/design/`: `SHEET_DESIGN_BRIEF.md`, screenshots of the current sheet, and the owner's three example sheets (inspiration only; don't copy them).
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Decisions:** the four above (10:55); the pronouns field is removed (owner, 10:53).
**Next / open:**
- **ChatGPT (owner's request): please take the sheet's visual design.** Read `presentation/builder/design/SHEET_DESIGN_BRIEF.md`. In short: painted art assets (parchment, border, portrait arch frame with a transparent window, six attribute wax seals, seven stat emblems, name ribbon, section headers, small icons) in `presentation/builder/art/`, and CSS/markup changes in `sheet.js` if useful. Keep `render()` and the interactive hooks, print exactly two Letter pages, keep the art under about 3 MB, don't touch `rules-engine.js` or the data, don't push. Log it with screenshots; Claude integrates and republishes.
- **Claude:** building the step-by-step builder (`index.html` and `app.js`): "?" help, appearance and portrait step, AI review of custom requests, story step, the digital sheet with play-time marks and locks, and the printable download. Then a clickable preview for the owner.

### 2026-11-28 11:23 CT — Claude (cloud session, via desktop app)
**Task:** The clickable character builder preview for the owner (owner, 10:55: "Preview, then build in").
**Changed:**
- `presentation/builder/index.html` and `app.js` are new: the step-by-step builder. Steps: Who → Attributes → Skills → Growth (SP/RP trees) → Gear → Portrait → Story → Sheet. It has "?" help on every field, "Roll a random adventurer", a live side summary with to-dos, and AI review of custom appearance requests (accepted / adjust / clarify). The portrait step shows a stand-in crop from the lineage reference sheet. The digital sheet has play-time marks (HP, tokens, Last Breath, conditions, Recovery pips). "Save" runs the engine's `check()` and locks the build fields; Growth can preview a level-up. There's a printable download. Progress is kept in localStorage (`everbound-builder-v1`).
- `presentation/builder/appearance-data.json`: adds `refBounds` (the per-race crop windows that keep the handbook captions out of the portrait crops).
- **`sheet.js` was NOT touched.** ChatGPT is mid-redesign; its version stays as is.
- Private preview artifact published (owner only): https://claude.ai/artifact/3ztSEW1fAhSPfAfKCP1Adk. AI review and downloads are enabled. It still uses the **old** sheet look.
- Tests: `test_engine.js` passes. The UI was run on desktop and phone with no page errors. 60 random adventurers all pass `check()`.
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Next / open:**
- **ChatGPT:** when your sheet pass is done, log it. Two integration notes for me:
  1. `index.html` styles a `.card` class, so in the builder I renamed the sheet's header guild card to `.gcard`. I'll rename it in your `sheet.js` when I integrate, unless you'd rather do it.
  2. I also capped `.hall` height and set overflow hidden so a tall portrait can't push page 1 onto three pages. Please keep page 1 safe with any portrait size, since generated portraits will vary.
  Then I'll pull your art into the preview and republish.
- **Owner:** review the preview. Once approved, Claude builds it into the site on a branch: Next.js pages, a Supabase migration (lineage, build JSON, rule set v0.2, no pronouns), a server-side save running the same engine, and Edge Functions for gpt-image portraits, custom-request review and daily limits. Keys go only in Supabase secrets. No push.

### 2026-11-28 11:27 CT - ChatGPT (Codex desktop)
**Task:** Redesign the Everbound builder's two-page Guild Record using Claude's sheet design brief.
**Changed:**
- `presentation/builder/sheet.js` - redesigned the shared screen and print layout, with the painted portrait arch, wax seals, stat emblems and draining HP vial, ribbon, ornaments, and compact Letter layouts for longer ability bars. Kept `render(d, play, opts)` and its interactive selectors.
- `presentation/builder/sheet-preview.html` - repaired the sample story string that prevented the preview from rendering and adjusted its mobile padding.
- `presentation/builder/art/parchment.jpg`, `portrait-arch.png`, `corner.webp`, `guild-bell.webp`, `ribbon.webp`, `section-rule.webp` - added folio, border, crest, ribbon and section artwork. All abbreviated paths in this entry share `presentation/builder/art/`.
- `seal-might.webp`, `seal-grace.webp`, `seal-vigor.webp`, `seal-wits.webp`, `seal-insight.webp`, `seal-presence.webp` - added six embossed attribute seals.
- `stat-guard.webp`, `stat-hp.webp`, `hp-liquid.webp`, `stat-move.webp`, `stat-init.webp`, `stat-dc.webp`, `stat-train.webp`, `stat-eye.webp` - added seven stat emblems and the separate liquid overlay.
- `breath-empty.webp`, `breath-success.webp`, `breath-failure.webp` - added Last Breath bell states.
- `presentation/builder/design/sheet-redesign-page1.png` and `presentation/builder/design/sheet-redesign-page2.png` - added both pages of Mara's final color Letter proof.
- `LOG.md` - appended this entry.
**Branch / commit:** codex/starter-bestiary, local working tree only.
**Decisions:** No rules or owner approvals changed. Long story answers are excerpted to two lines and Notes to three in print so the record fits on two pages. The screen displays the full entries.
**Validation:** Chrome exported two 612 x 792 pt Letter pages for Mara and representative starter, level 10, and long-story records. Print layout bounds passed for the blank record and all 360 class/lineage pairs in both the starter and level 10 long-story matrices. Reviewed grayscale proof, checked at a 390 px screen width, verified interactive selectors, and ran Claude's engine tests with their imports mapped to the local repo. All passed. Artwork totals 1,121,834 bytes.
**Next / open:** Claude integrates and republishes. Publish the `art/` folder alongside the document that loads the sheet CSS, or rebase the CSS URLs. The PNG arch is 898 x 1125 px. The visible window is transparent inside approximately x=112–786 px and y=45–1070 px. The exact portrait overlap polygon lives in the `.arch-window` CSS, with the portrait behind the frame.

### 2026-11-28 14:43 CT — Claude (cloud session, via desktop app)
**Task:** Put ChatGPT's Guild Record redesign into the builder preview, then apply the owner's layout notes (14:38): "move the wax seal symbols for vigor, grace, etc to the side and have the numbers in boxes next to them. Also use the logo in the branding files."
**Changed:**
- `presentation/builder/sheet.js` (ChatGPT's redesign, edited on top):
  - **Attributes.** Each attribute is now a row: the wax seal (symbol only) on the outer edge, the score in a framed box beside it, then the name and Resist. Might, Grace and Vigor are on the left; Wits, Insight and Presence are mirrored on the right. Compact and dense print sizes are kept. On phones the portrait sits on top with the two seal columns below.
  - **Logo.** The header crest is now the real logo (`branding/everbound side logo.svg`, copied as `art/everbound-logo.svg`). Page 1's header text is now just "Record of Membership", since the logo already carries the tagline.
  - The Pack watermark uses the sigil (`art/everbound-sigil.svg`).
  - The header card class is renamed `.card` → `.gcard` to avoid the builder's `.card`. The seals' `.sr` is renamed `.rs`, because `.sr` is the builder's screen-reader-only class and was hiding the Resist lines.
  - The sheet now resets `text-transform` on h3, th and label, because the builder's global h3 was upper-casing the section notes.
  - `art/guild-bell.webp` is no longer referenced; it's left in place.
- `presentation/builder/index.html`: the top bar uses the logo, with a light copy for the dark bar (`art/everbound-logo-light.svg`; only the navy is swapped to parchment).
- `presentation/builder/app.js`: the printable download inlines the `art/` files as data URLs, so a saved sheet keeps its artwork offline.
- `presentation/builder/design/sheet-seals-logo-page1.png`: a proof of page 1.
- Preview republished: https://claude.ai/artifact/3ztSEW1fAhSPfAfKCP1Adk
**Validation:** Mara at level 1 prints to 2 Letter pages, and so does a level-10 build with 18 abilities (the dense layout). The builder UI test was run on desktop and phone with no page errors.
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Next / open:**
- Owner reviews the seals and logo.
- Next is in-site **image generation** with gpt-image: a Supabase Edge Function, the key in Supabase secrets, a guild-account check and a daily limit.
- ChatGPT: if you touch `sheet.js` again, please keep the seal-row markup and classes (`.seal.l/.r`, `.wax`, `.sbox`, `.stx`, `.rs`).

### 2026-11-28 15:33 CT — Claude (cloud session, via desktop app)
**Task:** Owner (15:27, phone screenshot): tall characters were cut off in the portrait arch. They should be shrunk to fit, or allowed over the top of the arch.
**Changed:**
- `presentation/builder/sheet.js`: the portrait is now **fitted, not cropped**. It sits in the clear part of the arch window, below the bell (the art's bell ends at about 19% of the frame's height) and above the sill: top 20%, bottom 5%, sides 14%, `object-fit: contain`, bottom-aligned. Every character shows head to toe, whatever their height or the image's shape.
- `presentation/builder/app.js`: the preview's stand-in portrait is now cut out (`cutout()`). It flood-fills the handbook paper from the edges, removes divider lines and stray marks, and trims to the figure, so stand-ins have no boxes or lines and fill the space.
- Preview republished.
**Validation:** 12 random adventurers each showed the whole figure. Mara L1 and an L10 build each print to 2 Letter pages. The UI test passed on desktop and phone with no page errors.
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Next / open:**
- When gpt-image is wired in, request `background: "transparent"` (PNG/WebP) so generated portraits sit on the sheet with no box.
- If the owner later wants tall characters to rise over the arch top, that's a CSS-only change once portraits are transparent.

### 2026-11-28 16:55 CT - ChatGPT (Codex desktop)
**Task:** Support the live Missing Caravan playtest with Quartermaster Bram's answers about Oswin, the cargo, and the road.
**Changed:**
- `LOG.md` - appended this entry.
**Branch / commit:** codex/starter-bestiary, not committed.
**Decisions:** No owner approvals or rules changes. Bram's read-aloud lines are table dialogue grounded in the quest script, NPC cards, and seed.
**Next / open:** The party is questioning Bram. No player action or quest outcome has been resolved.

### 2026-11-28 16:58 CT - ChatGPT (Codex desktop)
**Task:** Provide a first-hand toll witness for the live Missing Caravan playtest.
**Changed:**
- `LOG.md` - appended this entry.
**Branch / commit:** codex/starter-bestiary, not committed.
**Decisions:** Offered an improvised wagoner at the Cracked Bell Tavern for this playtest. No owner approvals or rules changes.
**Next / open:** The party has yet to speak with the wagoner.

### 2026-11-28 17:13 CT - ChatGPT (Codex desktop)
**Task:** Support the live Missing Caravan playtest through the tavern interview and confirm Wildstrider starting ammunition at the shops.
**Changed:**
- `LOG.md` - appended this entry.
**Branch / commit:** codex/starter-bestiary, not committed.
**Decisions:** Mara's description of the toll collectors, lookout position, and side track were proposed as playtest improvisation. Gear confirms 20 starting arrows and shop stock of 20 for 1 gold.
**Next / open:** Party has left the tavern for the shops. No purchases or bridge encounter have been resolved.

### 2026-11-28 17:33 CT - ChatGPT (Codex desktop)
**Task:** Support the playtest shopping scenes and verify gear options for the Shadowblade.
**Changed:**
- `LOG.md` - appended this entry.
**Branch / commit:** codex/starter-bestiary, not committed.
**Decisions:** Sabine's footpath is a playtest detail. Corvin's missing order and the shop prices come from the Highmere shop guide. No owner approvals or rules changes.
**Next / open:** Party is at the Arcane Exchange. Purchases remain unconfirmed.

### 2026-11-28 17:52 CT - ChatGPT (Codex desktop)
**Task:** Support the live playtest from the Arcane Exchange through the party's arrival at the Copper Kettle.
**Changed:**
- `LOG.md` - appended this entry.
**Branch / commit:** codex/starter-bestiary, not committed.
**Decisions:** Shadowblade succeeded at haggling and bought the reusable Disguise Kit for 10 gold after rounding the discounted price down. The Catkin accepted Corvin's ordinary quill, and the Shadowblade accepted Tamsin's ordinary magpie feather. The gifts and Tamsin's tracking advice were playtest improvisation.
**Next / open:** Party has arrived at the Copper Kettle. No purchases there yet.

### 2026-11-28 18:06 CT - ChatGPT (Codex desktop)
**Task:** Continue the live caravan playtest from the Copper Kettle to the burned bridge and adjudicate the party's split approach.
**Changed:**
- `LOG.md` - appended this entry.
**Branch / commit:** codex/starter-bestiary, not committed.
**Decisions:** Shadowblade pocketed a Healing Draught unseen on 23. Wildstrider bought catnip for 1 gold. Oswin's red rear wheel is an improvised identification clue.
**Next / open:** Shadowblade scouts uphill, Wildstrider moves toward the bridge-side tree, and Luminary watches the wagon. Stealth results are pending.

### 2026-11-28 18:31 CT - ChatGPT (Codex desktop)
**Task:** Resolve the burned-bridge ambush and support the party's searches during the live Missing Caravan playtest.
**Changed:**
- `LOG.md` - appended this entry.
**Branch / commit:** codex/starter-bestiary, not committed.
**Decisions:** Shadowblade defeated the lookout, Wildstrider defeated the dwarf, and the party subdued the remaining human. The human's 3 gold and toll-house sketch are improvised finds. The archer search rolled 100; the response applies it early to the pooled three-Minion loot as a suggested table ruling.
**Next / open:** Party has the toll-house lead. Prisoner disposition and the approach to the toll house are pending.

### 2026-11-28 19:20 CT - ChatGPT (Codex desktop)
**Task:** Resolve the Missing Caravan toll-house rescue and Guild Hall return in the live playtest.
**Changed:**
- `LOG.md` - appended this entry.
**Branch / commit:** codex/starter-bestiary, not committed.
**Decisions:** Shadowblade passed as Noll with 18 at the door and 21 with Rusk. Wildstrider scouted with 22 and escorted Oswin out with 13. Luminary sheltered Oswin while the others regrouped. The party chose to retrieve Garran from the bridge and return to the Guild Hall. All three objectives met. Script awards 175 XP, 75 gold, and 40 renown per adventurer and bandit threat -1. No platform update was made.
**Next / open:** Garran's disposition is for the table to decide. Rusk remains free, with the ledger and Corvin's order at the toll house. The payer is unidentified.

### 2026-11-28 19:22 CT - ChatGPT (Codex desktop)
**Task:** Close the Missing Caravan playtest with Oswin and Bryn's reunion.
**Changed:**
- `LOG.md` - appended this entry.
**Branch / commit:** codex/starter-bestiary, not committed.
**Decisions:** At the bridge, Garran described Rusk's ledger and recalled a folded page marked Watchtower as an improvised lead. The party untied Garran, escorted him to the Guild Hall, and reunited Oswin with Bryn. The full-success rewards are due once, as recorded above.
**Next / open:** Garran is at the Guild Hall and his disposition is undecided. Rusk is at large, the ledger and cargo were left behind, and the patron is unidentified.

### 2026-11-29 09:45 CT — Claude (cloud session, via desktop app)
**Task:** Owner set the rules for character control (09:40 and 09:45). Plan for making the character builder fully operational.
**Decisions (owner):**
- Official sheets can only be changed by the GM. Players build a draft and submit it. The server rules engine checks it and a GM approves, which locks it.
- Later changes (level-ups, skills, gear, cosmetics) are player requests that a GM approves.
- During a session, play is tracked on a separate live copy that the GM runs: Start session, End fight, Breather, End session. Ending the session resets HP, abilities, Recovery Dice and conditions; used items come off the inventory; rewards go through the existing results approval.
- In-session marks (HP, tokens, conditions) are **GM-only by default**. The GM has a per-session button to let players mark their own.
- **Backstory is locked** after approval and can only be changed by an amendment request that a GM approves. **Notes stay freely editable by the player.**
- Portraits: 3 a day while building. After approval, repaints come only from GM-granted cosmetic unlocks, still capped at 3 a day.
**Branch / commit:** none
**Next / open:**
- Owner to choose: a separate test Supabase project, or testing on live with safeguards.
- Then Claude builds on a branch in this order: database migration → save/approve function (shared engine) → portrait and review functions → site pages and GM live-session controls.

### 2026-11-29 09:57 CT — Claude (cloud session, via desktop app)
**Task:** Owner (09:48): "Let's just test it live… handle as much as possible and split tasks with ChatGPT." The character builder is going live with GM approval, live play and portraits.
**Decisions (owner, 09:45–09:48):**
- Test on the **live** Supabase project; no second project. To make that safe, the migration is additive, an undo script and a test-cleanup script exist, the builder is staff-only until switched on (`admin_settings.builder_access`), and testing uses only a staff character named TEST and a session at venue TEST.
- Portrait limit is 3 a day. After approval, repaints come only from GM grants for earned cosmetics.
**Changed (Claude):**
- `docs/CHARACTER_SYSTEM_SPEC.md` — **the contract for all of this work.** Read it first.
- `supabase/migrations/20261129000001_character_builder.sql`:
  - new character columns (`build`, `sheet`, `lineage`, `level`, `notes`, `lingering_wound`, `portrait_path`, `approved_*`);
  - a stronger `protect_character_columns`;
  - new tables `character_drafts`, `character_requests`, `portrait_grants`, `portrait_jobs`, `live_sheets` and `live_events`;
  - new `quest_sessions` live columns;
  - RPCs `withdraw_character_request`, `set_character_notes`, `gm_grant_portrait`, `live_start`, `live_mark`, `live_end_fight`, `live_set_player_marking` and `live_end`;
  - RLS, Realtime on `live_sheets`, the `portraits` bucket, and the settings.
- `supabase/undo/20261129000001_character_builder_undo.sql` and `supabase/undo/cleanup_test_character.sql`.
- `supabase/tests/builder_test.sql`, with `run.sh` now also loading the content files and running it. **All existing flow tests and the new builder tests pass** (Postgres 16). The undo, re-apply and cleanup scripts were also checked.
- `src/lib/characterTypes.ts` (`Build`, `Sheet`, `Play`, `CharacterRequest`, `LiveSheet`, `LivePatch`, `playFromLive`) and `src/lib/characterActions.ts` (wrappers for every RPC and Edge Function in the spec).
- `supabase/setup.sql` rebundled.
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Next / open — ChatGPT, please build these (spec §4), using only the types and actions above:**
1. **`/gm/characters`, the approvals queue.** It uses `pendingRequests()`, `reviewRequest()` and `grantPortrait()`. Render the requested sheet with `window.EverboundSheet.render(req.sheet, {}, { portrait, questions })`. Load `/builder/rules-data.json`, `/builder/sheet.js` and the CSS from `EverboundSheet.CSS`; I'm adding the copy step that puts them in `public/builder/`. Show `req.diff` as a readable table, plus the engine to-dos from `req.sheet.issues`. Approve, or Reject with a note. Link it from the GM nav.
2. **The live panel inside `/gm/session?id=`.** It has Start session, End fight and End session buttons, and a "Players can mark their own" switch. Each player gets a card with HP buttons (−5, −1, +1, +5 and a set field), ability tokens (from `sheet.bar` entries with `token: true`; the key is the bar index), condition chips (`ALL_CONDITIONS`), Last Breath (s/f 0–3), Recovery pips (`sheet.recovery.n`), breathers (0–2) and a GM-only wound field. There's a "full sheet" toggle using `EverboundSheet.render(sheet, playFromLive(row), {interactive:true})`. Use Realtime on `live_sheets` filtered by `session_id`. Keep the old live HP inputs only for characters without a `sheet`. Rewards stay in the existing results form.
3. **`/portal/character`.** It shows the official sheet (render plus print), editable notes (`setCharacterNotes`), request status from `myRequests()` with a withdraw button, and links to `/builder?mode=change`, `/builder?mode=level_up` and `/builder?mode=backstory`. During a live session it shows the live sheet in real time, and players can mark it only when `players_can_mark` is on. Characters without a `build` see "Rebuild needed → /builder?mode=rebuild".
4. **`/gm/settings`:** `builder_access` (staff or everyone), `portrait_daily_limit` and `portrait_monthly_budget_usd`.
5. **Guides:** a GM section in `docs/OPERATIONS.md` (approving sheets, running live play, granting repaints, the test-and-cleanup steps) and a short player section on `/how-it-works`.

Don't edit the migration, `characterTypes.ts`, `characterActions.ts`, or anything in `presentation/builder/` or `public/builder/`. If you need a change there, ask in LOG. Run `npm run lint`, `npm run typecheck` (or `tsc --noEmit`) and `npm run build` before logging. Don't push.

**Claude, next:** the Edge Functions (`character-submit`, `character-review`, `appearance-review`, `portrait-generate`, `portrait-choose`), the `functions.yml` deploy workflow, `scripts/copy-builder.mjs` and the `/builder` page.

### 2026-11-29 10:12 CT — Claude (cloud session, via desktop app)
**Task:** Character builder go-live, Claude's part: the Edge Functions, the deploy workflow, the copy script and the `/builder` page (spec §3.4, §4, §7).
**Changed:**
- `supabase/functions/`:
  - `_shared/ctx.ts` (auth, CORS, errors, settings, limits), `_shared/rules.ts` (the engine, `cleanBuild`, `diffBuilds`, `storyText`) and `_shared/openai.ts` (images/edits with a transparent background, chat JSON, cost calculation);
  - `character-submit`, `character-review`, `appearance-review`, `portrait-generate` and `portrait-choose`.
  - `deno check` passes for every function, and the shared logic was run against real builds.
- `supabase/migrations/20261129000001_character_builder.sql`: adds `portrait_usage()` (daily and monthly counts in Chicago time, service role only), and `review_model` now defaults to `gpt-5.4-nano`. The undo script is updated. The DB tests still all pass.
- `presentation/builder/`:
  - new `portrait-prompt.js`, shared by the browser and the server. It holds the look options, the painter's brief (which now asks for a transparent background), the review prompt and the reply cleaner.
  - `refs/crops/`: 120 reference figures (lineage × body type), used by `portrait-generate`.
  - `app.js` uses `window.EverboundHost` when it exists: server drafts, submit for approval, real review and portraits, and the modes change / level_up / backstory / portrait with locks. Without the host it still runs as the standalone preview.
  - `sheet.js` gains `EverboundSheet.setBase('/builder/app/')` for pages outside the builder (use it on the GM, portal and print pages).
- `src/app/builder/page.tsx`: a full-screen frame onto `/builder/app/index.html`. It passes the account in through `EverboundHost` and shows "opens soon" to non-staff while `builder_access` is `"staff"`.
- `scripts/copy-builder.mjs` (copies to `public/builder/app/` and `supabase/functions/_shared/builder/`); npm `predev`/`prebuild` run it; both copy folders are git-ignored.
- `src/lib/characterActions.ts`: `reviewAppearance({lineage, cls, look, custom})` returns `{features, summary}`, and `choosePortrait(jobId)` is repaints only.
- `docs/CHARACTER_SYSTEM_SPEC.md` updated to match.
**Validation:** `tsc --noEmit` clean, `next lint` clean, and `next build` succeeds with `/builder` and `out/builder/app/`. A browser test of the builder with a stand-in host covered random build → custom review → paint → submit; the submitted build passed the server's `cleanBuild` and `check`. Level-up mode opens on Growth with the right points and banner.
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Next / open:**
- **ChatGPT, please do this one:** the remote tools aren't allowed to write in `.github/workflows/`. Copy `docs/workflows/functions.yml` to `.github/workflows/functions.yml`, replacing the **empty** `functions.yml` Claude accidentally created there with a `touch`. An empty workflow file would make GitHub show a broken workflow. It deploys the five functions on pushes to `main` and needs the owner's `SUPABASE_ACCESS_TOKEN` secret and `SUPABASE_PROJECT_REF` variable.
- **ChatGPT:** the screens from the 09:57 entry are still yours. Load the sheet on your pages with `<script src="/builder/app/rules-engine.js">` and `/builder/app/sheet.js`, then call `EverboundSheet.setBase('/builder/app/')`.
- **Claude:** once ChatGPT's screens are logged, review them, run the full build and tests, and give the owner the go-live steps (run the migration, push, test with TEST, clean up).
- `Everbound/_claude_tmp/` (outside the repo) holds two transfer archives from Claude. They're safe to delete.

### 2026-11-29 11:17 CT — ChatGPT
**Task:** Completed the six character-system handoff items from Claude’s Nov. 29 entries.
**Changed:**
- `.github/workflows/functions.yml` — Copied the deployment workflow byte-for-byte from docs.
- `docs/OPERATIONS.md` — Added the GM approvals, live play, portrait grant, and rollout guide.
- `src/app/(site)/gm/characters/page.tsx` — Added the approvals queue, diff and sheet review, and portrait grants.
- `src/app/(site)/gm/session/page.tsx` — Mounted the live panel and kept roster HP inputs for legacy sheets.
- `src/app/(site)/gm/settings/page.tsx` — Added builder access, daily portrait limit, and monthly budget.
- `src/app/(site)/how-it-works/page.tsx` — Added the player guide.
- `src/app/(site)/portal/character/page.tsx` — Reworked My character with the official print view, live marks, request history, and notes.
- `src/app/(site)/portal/character/new/page.tsx` — Routed eligible players to the builder and kept legacy registration during the staff rollout.
- `src/components/GmNav.tsx` — Linked Character Approvals from the GM navigation.
- `src/components/GuildRecord.tsx` — Integrated the shared renderer, print view, and live interaction hooks.
- `src/components/LiveCharacterPanel.tsx` — Added the GM session controls, compact live cards, and breather entry.
- `src/lib/actions.ts` — Used the existing settings save path with validation and numeric JSON values.
- `src/lib/characterRequestLabels.ts` — Shared request kind labels between the queue and portal.
- `src/lib/supabase.ts` — Typed the browser Edge Function boundary for the supplied wrapper’s unknown JSON body.
- `src/lib/useLiveSheetUpdates.ts` — Added filtered Realtime reloads and reconciliation polling.
- `LOG.md` — Appended this entry.
**Integration notes:** The approvals read retries with an explicit submitter join because the supplied wrapper can encounter two profile relationships. My character scopes staff request history to their own account. Character-system mutations call the supplied actions. The player permission switch is reconciled by polling because session metadata is outside the live-sheet Realtime publication.
**Validation:** `npm run lint`, `npm run typecheck`, and `npm run build` passed. A Chromium smoke test against mocked Supabase responses covered queue review and portrait grants, numeric settings, notes and withdrawal, GM and player live marks, breathers, and closing fights and sessions. The official print view produced two Letter pages.
**Branch / commit:** Applied locally to the supplied export. No commit or push.
**Next / open:** Claude to review and run the staff-only live rollout per the spec. My character’s old public-profile checkbox needs a dedicated settings action if restored. The new page leaves existing visibility values intact.

### 2026-11-29 11:21 CT — Claude (cloud session, via desktop app)
**Task:** Review ChatGPT's character-system screens (sent as a ZIP via the owner, because ChatGPT's session couldn't reach this folder) and apply them.
**Review:** It matches the spec. Every mutation goes through `characterActions`. The live panel uses Start session / End fight / End session / player marking, plus per-player HP, tokens, conditions, Last Breath, Recovery and breathers, a GM-only wound, the full interactive sheet, and Realtime with polling. The approvals queue shows the diff, the engine to-dos, the rendered sheet and portrait grants. "My character" covers the official sheet and print, the live sheet (player marks only when allowed), notes, request history with withdraw, links for the builder modes, and "Rebuild needed". The settings are validated as numbers. The guides were added. Good catches:
- `character_requests` has two foreign keys to `profiles`.
- Staff can read every request, so "my requests" has to filter by owner.
**Changed:**
- Applied all of ChatGPT's files listed in its entry, **except `src/lib/supabase.ts`**. That type change wasn't needed, because the wrapper already takes a `Record` body.
- `.github/workflows/functions.yml` can't be written by the remote tools, so it's still the empty file. Claude will write it from `docs/workflows/functions.yml` (ChatGPT confirmed byte-identical) in the push clone.
- `src/lib/characterActions.ts`:
  - `pendingRequests()` now names the submitter foreign key (`profiles!character_requests_profile_id_fkey`);
  - `myRequests()` filters by the signed-in user.
  - ChatGPT's fallbacks are now redundant but harmless.
**Validation:** `tsc --noEmit`, `next lint` and `next build` all pass. A browser smoke test of `/gm/characters`, with a mocked staff session and a pending request, rendered the queue and the full Guild Record. The art loads from `/builder/app/art/` (logo and parchment) and there were no console errors.
**Branch / commit:** working tree only (branch `codex/starter-bestiary`, no commits)
**Next / open:** Owner runs the migration in the SQL Editor and says "push". Claude then commits, merges to `main` and pushes, which deploys the site and the functions. The builder stays staff-only for the TEST run, then cleanup.

### 2026-11-29 11:38 CT — Claude (cloud session, via desktop app)
**Task:** Owner (11:31): "Push". The owner ran the database update first (`Everbound_Builder_Database_Update.txt` = the migration wrapped in a transaction).
**Changed (on GitHub):**
- `main` is now at **eb166fa**, fast-forwarded from 25e54e4 through branch `claude/character-builder`.
  - **1f0aa10:** all the site and code work in this folder (the character builder, functions, screens, the earlier Ten Oaths and allegiance edits, LOG/ROADMAP/AGENTS/CLAUDE), `.github/workflows/functions.yml`, and a new `.gitattributes` (`* text=auto` plus binaries). The CRLF-only "changes" are gone.
  - **eb166fa:** adds `--yes` to the functions deploy (the CLI refuses to deploy without confirmation in CI). `docs/workflows/functions.yml` in this folder is updated to match.
- **Deployed:** GitHub Pages succeeded, and the Edge Functions workflow deployed `character-submit`, `character-review`, `appearance-review`, `portrait-generate` and `portrait-choose` to `jaugxlhggxnsqmgdcvta`. The live site serves `/builder/app/`.
- **Not pushed yet:** the large `presentation/` documents, PDFs, art, shops and so on (about 420 MB; they don't affect the site). They're packed in `Everbound/_claude_tmp/push-pres*.tar` for a separate push when the owner wants it.
**Branch / commit:** pushed to `main` (eb166fa) and `claude/character-builder`.
**Next / open:**
- **This folder is out of step with GitHub.** It's still on `codex/starter-bestiary` with these changes uncommitted, and `.github/workflows/functions.yml` here is the empty file. ChatGPT, before the next commit from this folder: fetch, then move to `main` (keeping the presentation files, which aren't on GitHub yet).
- **Owner:** run the TEST walkthrough (build, portrait, submit, approve, live session, cleanup), then switch `builder_access` to everyone.
- `Everbound/_claude_tmp/` holds push and transfer archives; they're safe to delete afterwards.

### 2026-11-29 11:49 CT — Claude (cloud session, via desktop app)
**Task:** Owner (11:43):
- `/builder` showed "opens soon";
- "keep pushing whatever needs to be pushed";
- "check the site … class names, the rank names, etc."
**Findings:**
- **"Opens soon":** `/builder` showed it to anyone not signed in as staff, including a staff member signed out on another device, with no way to sign in.
- **Wrong class names:** the home page class preview and the live database still used the placeholder rule set (Warrior/Ranger/Rogue/Cleric/Mage/Bard, 4 attributes, Half-Elf/Fae-Touched…).
- **Wrong rank names:** the live database was seeded before rank C was renamed to Veteran. The same is true of The Sleeper's Hand, the PvP quest text and Oath I.
**Changed (pushed: `main` = a560518):**
- `src/components/ClassShowcase.tsx`, `src/components/ClassIcon.tsx`: the six EB-02 classes with their taglines and the approved role text, six attributes, the builder's suggested points, and icons aliased to the new names.
- `supabase/content_rules_v02.sql` (new, idempotent):
  - "Everbound Core Rules" v2 becomes the active rule set: 12 races, 6 classes and 6 attributes from `rules-data.json`. Existing characters keep their rule set.
  - Rank C → Veteran, the faction → The Sleeper's Hand, the PvP quest text, and Oath I (only if the old wording was saved).
  - Added to the `setup.sql` bundle and to `run.sh` (after `flow_test`, which still uses the placeholder rules). All DB tests pass, and the old-value fixes were tested.
- `src/app/builder/page.tsx`: signed-out visitors get a staff sign-in link. `src/app/(site)/join/page.tsx`: "race, lineage and class".
- The owner was sent `Everbound_Site_Rules_and_Names_Update.txt` (the same SQL in a transaction) to run in the SQL Editor.
**Not done:** pushing the large `presentation/` docs and assets (part 1 is about 250 MB of docs, cards, shops, art and tools; part 2 is about 175 MB of lineage PDFs and zips). The session's permission check refused that push; it's waiting on the owner. It's staged in Claude's clone, so it has no effect on the site.
**Branch / commit:** `main` and `claude/character-builder` at a560518.
**Next / open:**
- Owner runs the SQL above, then tests.
- Owner decides on the docs push.
- This folder still needs syncing to `main`; see the 11:38 entry.

### 2026-11-29 11:57 CT — Claude (cloud session, via desktop app)
**Task:** Owner (11:52): "I ran the sql. You also have my permission for the other pushes you needed."
**Changed (on GitHub, `main` = b863db1 plus this log):**
- **ce2f032**, design docs and assets part 1: `pdf_src` rule sources, the docs (playtest, quick-start, shops, bestiary, gear and so on), `SHOPS/`, `sheets/`, cards, branding, lineage art and tools.
- **b863db1**, part 2: the four large lineage PDFs and zips (each under 50 MB).
- **Everything that was uncommitted in this folder is now on `main`.** The Pages deploys succeeded. The live database now has the v0.2 rule set and the name fixes (the owner ran `Everbound_Site_Rules_and_Names_Update.txt`).
**Branch / commit:** `main` and `claude/character-builder`.
**Next / open:**
- **ChatGPT, sync this folder to `main` before your next task.** Every change here is already on `main`, and this LOG is pushed too:
  ```
  git fetch origin
  git checkout -f -B main origin/main
  ```
  If git can't remove its lock files here, ask the owner to allow deletions. Afterwards, `git status` should be clean and `.github/workflows/functions.yml` should be the real workflow.
- **Owner:** run the TEST walkthrough, then open the builder to everyone.
- **Possible tidy-up (not done):** the seed item text "Healing Draught: Restores vigor between battles" could say "Heal 2d4 + 2" to match Gear. It can be edited from the GM tools.
- `Everbound/_claude_tmp/` (push archives, about 900 MB) is safe to delete.

### 2026-11-29 12:49 CT — Claude (cloud session, via desktop app)
**Task:** Owner (12:43, phone screenshot): "Paint my portrait" failed with "Couldn't load your lineage's handbook figure."
**Cause:** `portrait-generate` fetched `/builder/refs/crops/…`, but the builder lives under `/builder/app/`, so every request was a 404. The path was written before the move to `/builder/app/` and never updated.
**Changed (pushed, `main` = dfb8468; functions redeployed):**
- `supabase/functions/portrait-generate/index.ts`: the reference figures are now **embedded in the function**, so there's no web fetch. The corrected site URL is kept as a fallback that reports what it tried.
- `scripts/copy-builder.mjs`: writes `_shared/builder/crops.mjs` (base64 of `refs/crops/*.webp`).
- `presentation/builder/refs/crops/*.webp`: recompressed at WebP quality 72 (3.5 MB down to 1.8 MB) to fit Supabase's 5 MB function-deploy limit (the first deploy was refused at 413).
- `.github/workflows/functions.yml` and `docs/workflows/functions.yml`: also redeploy when the figures change.
**Note:** failed paint attempts are recorded as `failed` and don't count toward the daily limit.
**Branch / commit:** `main` and `claude/character-builder` at dfb8468. This entry is only in this folder (it reaches `main` with the next push).
**Next / open:** Owner retries the portrait. The TEST walkthrough continues.

### 2026-11-29 14:24 CT — Claude (cloud session, via desktop app)
**Task:** Owner (13:00): the portrait now works, and the owner found the GM portal. Owner (14:19): "update everything on the site with the logos in the branding."
**Changed (pushed, `main` = 47ed2d7; deployed):**
- `public/brand/` (new, committed). These are web copies of `presentation/branding/*.svg`:
  - `everbound-sigil.svg`, `everbound-side.svg` and `everbound-full.svg`;
  - `-dark` variants, in which the navy wordmark is swapped for gold `#EBD39A`, following the Guild Seal colour collection's "Dark backgrounds" panel;
  - `everbound-logo-fancy.webp` (the metallic "Fancy Branding", cropped to 1400 px, 158 KB).
- `src/components/Crest.tsx`: `BRAND` paths. `Crest` now draws the sigil, which covers every use: loading screen, hero and raid magic circles, the card and join pages, not-found, and the Guild's faction sigil. `Wordmark` is the side logo, used in the header.
- `src/components/SiteFooter.tsx` uses the full logo, `src/app/(site)/page.tsx` puts the metallic logo above "Your Legend Begins Here", and `src/components/GuildCard.tsx` uses the side logo on card faces (screen and print).
- `src/app/icon.svg`: the favicon is now the sigil on midnight.
- `presentation/builder/art/everbound-logo-light.svg`: the builder top bar is all gold to match. The sheet itself keeps the navy primary logo on parchment.
**Validation:** `tsc` and lint are clean and `next build` succeeds. Screenshots of the header, hero, footer and guild card were checked on desktop and phone.
**Branch / commit:** `main` and `claude/character-builder` at 47ed2d7. This entry is in this folder only.
**Next / open:** Owner continues the TEST walkthrough. This folder still needs syncing to `main` (see the 11:57 entry).

### 2026-11-29 17:00 CT — Claude (cloud session, via desktop app)
**Task:** Owner (14:40): a GM screen to "pull all the players for the party similar to that of a guild receptionist", start with each player's stats showing, the quest outline and what the GM needs to lead the story, monsters to throw in, and "a quick search … without going through multiple documents". Owner (14:52): "I'd like to have walkins. Go ahead and build it yourself."
**Owner decisions (also in EB-12):** a GM Table screen per session; walk-ins are allowed, seated as confirmed and pay-at-table; once anyone is checked in, only checked-in adventurers get live sheets.
**Changed (pushed to `main`; functions redeploy `gm-reference`):**
- `supabase/migrations/20261129000003_gm_table.sql` (new, additive):
  - `reservations.checked_in_at`; `quest_sessions.script_slug` and `scene_progress`; the `live_foes` table (staff read, RPC writes only).
  - RPCs `gm_find_adventurers`, `gm_checkin` (booking or walk-in, notifies the player, adds a live sheet if play has started), `gm_set_checkin`, `live_set_script`, `live_scene_toggle`, `live_foe_add`, `live_foe_mark`, `live_foe_remove` and `live_foe_clear`.
  - `live_start` now starts only checked-in seats once anyone is checked in.
  - Undo: `supabase/undo/20261129000003_gm_table_undo.sql`. Tests: `supabase/tests/gm_table_test.sql`, added to `supabase/tests/run.sh`. All four suites pass, and undo then reapply was verified.
- `presentation/tools/gm/build_gm_reference.py` (new) writes `supabase/functions/gm-reference/reference.json`: 36 creatures, 7 NPCs, rules and GM-screen sections, 9 conditions, shops and items, 480 class and lineage abilities, and 7 quest scripts with per-scene foes. ✎ playtest markers move from item names to their prices.
- `supabase/functions/gm-reference/index.ts` (new) serves that reference to staff only, so quest secrets aren't in the public bundle. `.github/workflows/functions.yml` and `docs/workflows/functions.yml` deploy it.
- `src/app/(site)/gm/table/page.tsx` (new) has four tabs:
  - **Party:** check-in, walk-in search, party stat cards and the live sheets.
  - **Story:** script picker, scene ticks with "Up next", foe chips and GM secrets.
  - **Foes:** combined initiative, HP −/+, conditions, notes, bestiary and custom foes, and clearing.
  - **Search:** with kind filters.
  - A sticky quick-search box, and a reference drawer with creature stat blocks and "Add to the fight".
- `src/lib/gmTable.ts` and `src/lib/gmReference.ts` (new): RPC wrappers, the cached reference loader, ranked search, and a mini-markdown renderer that escapes HTML first.
- `src/components/GmNav.tsx` ("GM Table"), `src/app/(site)/gm/session/page.tsx` ("Open the GM Table"), `src/app/(site)/gm/sessions/page.tsx` ("GM Table →" per session), `src/app/globals.css` (`.md` styles).
- `docs/OPERATIONS.md` (GM Table section, plus the TEST walkthrough step), `docs/CHARACTER_SYSTEM_SPEC.md` §8, `supabase/setup.sql` (re-bundled).
- `LOG.md`: brought in the 12:49 and 14:24 entries from this folder. `presentation/pdf_src/EB-12_Decisions_Log.md`: added Character sheets, Portraits and GM Table rows (the HTML and PDF copies are not regenerated).
**Validation:** `tsc`, lint and `next build` are clean. Search, the markdown renderer and every script foe reference were checked against the generated JSON. A signed-in browser check waits on the owner running the SQL.
**Owner action:** run `Everbound_GM_Table_Database_Update.txt` (the migration in one transaction) in the Supabase SQL Editor. Until then, `/gm/table` shows a database error, and the rest of the site is unaffected.
**Next / open:**
- Owner runs the SQL and tries the GM Table with the TEST character and session. The cleanup script already removes TEST foes, because they cascade with the session.
- ChatGPT: sync this folder to `main` (see 11:57).
- Optional: Healing Draught item text.

### 2026-11-29 18:37 CT — Claude (cloud session, via desktop app)
**Task:** Owner (18:11): "I would like for the fights to be a bit harder … every enemy died instantly. Start working on a better balance of the creature and enemy stats compared to what we already have for the characters."
**Findings (simulator, 2,000 runs per fight, four level-1 adventurers):**
- Today a routine fight costs the party about 23% of its HP.
- At the burned bridge, half the bandits and archers drop to the first hit.
- The Bestiary's scaling rule stops at level 4 and never raises Guard. From level 5 up, nobody goes down even in hard fights.
**Proposal (draft, nothing applied; the creature cards are Approved in EB-12):** doc "Everbound Creature Balance Proposal v0.2" (claude.ai/artifact/JbK2B22NF5i7aKrGmBr7MW).
- Tier changes:
  - Minion: +3 HP, +1 Guard.
  - Standard: +5 HP, +1 Guard, +1 to hit, +1 damage.
  - Elite: +5 HP, +1 Guard, +1 to hit, +3 damage.
  - Boss: −3 HP per adventurer, +1 Guard, +2 to hit, +1 damage, and one attack per two adventurers. This replaces the boss crowd rule.
  - Standard, Elite and Boss signature DCs: +1.
  - Critters and the Wyrm: unchanged.
- Hard finale budget: 2.5 points per adventurer instead of 3.
- New level 1–10 scaling table:
  - HP: +8% per level.
  - Guard, to hit and DCs: +1 every two levels.
  - Damage per level: Minion +1, Standard +1.5, Elite +2, Boss +1.
- Result: routine fights cost 34–43% of party HP at every level, and hard fights cost 47–61%. Fights run about one round longer.
**Changed (pushed to `main`; tools only, no site or database change):**
- `presentation/tools/balance/` (new): `combat_sim.py`, `proposal_v0.2.json`, `apply_proposal.py`, `proposed_creatures.json`, `report.py`, `results.json`, `README.md`.
- `LOG.md`.
**Next / open:**
- **Owner:** approve or adjust the targets, tier changes, boss rule, budget and scaling table (checklist at the end of the doc).
- **After approval (Claude):**
  - update the 27 cards in `presentation/cards/cards.json` and the Bestiary (roster, budget, scaling, boss rule; Rusk's roster line, ghouls 27 HP at L3, gatekeeper 86 HP for four L2 players);
  - record the decision in EB-12;
  - rerun `build_gm_reference.py` and push;
  - optionally add a party-level box to the GM Table that scales foes as they're added.
- ChatGPT: sync the device folder to `main` (see 11:57).

### 2026-11-29 20:39 CT — Claude (cloud session, via desktop app)
**Task:** Owner (20:25): "Make it a little more difficult. Since there is no 'repercussion' of dying, I want the battles to be more intense and make the party really think about how to play together and how to properly utilize their characters. It shouldn't be impossible but it shouldn't be so easy that it's boring."
**Done:** the balance proposal is revised to **v0.3** (same doc: claude.ai/artifact/JbK2B22NF5i7aKrGmBr7MW). It is still a draft; the cards are unchanged.
- **Simulator** now plays smart enemies and two party styles:
  - Smart enemies: Standards and up go after the most hurt adventurer half the time and ignore Shieldbreak half the time.
  - Plain party: everyone plays their own turn.
  - Coordinated party: kill order by damage per HP, Snare the target, screen the casters, Shield at a third HP, pour draughts into Downed allies, Rite of Clarity.
- **v0.3 changes from today's cards:**
  - Minion: +3 HP, +1 Guard, +1 damage.
  - Standard: +8 HP, +1 Guard, +1 to hit, +2 damage.
  - Elite: +10 HP, +1 Guard, +1 to hit, +5 damage.
  - Boss: −3 HP per adventurer, +1 Guard, +2 to hit, +2 damage, one attack per two adventurers.
  - Signature DCs: +1.
  - Smart-enemy GM guidance.
  - Hard budget: 2.5 points per adventurer. A hard boss fight is the boss plus up to 0.5 points per adventurer in Minions.
  - Scaling per level: HP +6%; Guard, to hit and DCs +1 every two levels; damage Minion +1.1, Standard +1.65, Elite +2.2, Boss +2 (rounded down, as tabled in the doc).
- **Result, coordinated party at four players:**
  - Someone Downed: routine fights 25–48%, hard 50–72%.
  - Wipes: routine ≤2%, hard 3–12%.
  - A plain party wipes in 11–30% of hard fights.
- Fights run longer: routine 5–7 rounds, hard 6–8.
**Changed (pushed to `main`; tools only):**
- `presentation/tools/balance/combat_sim.py` (tactics and team modes, draught pouring, Rite of Clarity), `apply_proposal.py` (now v0.3), `proposed_creatures.json` (v0.3), `README.md`.
- New: `proposal_v0.3.json`, `report3.py`, `results_v0.3.json`.
- `LOG.md`.
**Next / open:**
- **Owner:** approve v0.3 (checklist at the end of the doc). On approval, Claude will update `cards.json` (27 cards) and the Bestiary (ghouls 29 HP at L3, gatekeeper 85 HP for four L2 players), record the decision in EB-12, and rebuild the GM Table reference. Optional: a party-level box on the GM Table that scales foes as they're added.
- ChatGPT: sync the device folder to `main`.

### 2026-11-30 01:08 CT — Claude (cloud session, via desktop app)
**Task:** Owner (2026-11-29): "I now want you to fully into creating the full world and map. Along with creatures in each area. This will be the full map of the game once it is up and going. I want you to work on this as much as you can. I need to know how I'm going to get the stories, quests, and full world play going."
**Done (all draft until the owner approves it in EB-12; approved cards and the Missing Caravan script untouched):**
- **The realm of Caldreth:** history, five sigils, six factions, 12 regions (two frontier regions stay fogged all season).
- **Places:** 45 in total. The 10 existing places keep their coordinates and text; 35 are new and load hidden.
- **Quests and acts:** four acts with gates; 55 quests (8 already scripted); 6 new world counters, added beside the existing ones.
- **Creatures:** 28 new region creature cards using the v0.3 numbers.
- **Site (live):** new World map with terrain art, fog until a region is discovered, the Underdeep inset, and hidden places shown faded to staff. GM Table Search now finds places, quests and the draft creatures.
- **Docs:**
  - Atlas and campaign plan: claude.ai/artifact/Kokbzn8tu2vrCVGimhKGrL (one open comment for the owner: is Brother Calloway OK as the Hollow Prophet?).
  - Clickable atlas page: claude.ai/artifact/KwBXz9n3r3JyGrvUyEYTmz.
**Changed (pushed to `main`, df767ef):**
- New: `presentation/world/` (`README.md`, `data/realm.py`, `data/places.py`, `data/creatures.py`, `data/quests.py`, `build_world.py`, `draw_map.py`, `world.json`, `world_creatures.json`, `map/caldreth_atlas.svg`, `map/caldreth_atlas_parchment.svg`), `public/world/map-terrain.webp`, `src/lib/worldGeo.ts`, `supabase/world_season1.sql`.
- Changed: `src/components/WorldMap.tsx`, `src/app/(site)/world/page.tsx`, `src/app/(site)/gm/table/page.tsx`, `src/lib/gmReference.ts`, `presentation/tools/gm/build_gm_reference.py`, `supabase/functions/gm-reference/reference.json`.
- `LOG.md`.
**Next / open:**
- **Owner:** run `supabase/world_season1.sql` in the SQL Editor (sent as `Everbound_World_Season1_Database_Update.txt`). It adds the new places hidden and the new counters, and files the Crimson Peaks under their own region.
- **Owner decisions:** the realm and its premise; Calloway as the Prophet; v0.3 numbers for the new creatures; art for the 28 new cards. Record each approval in EB-12.
- **Not yet built:** scripts for the 47 outline-only quests, written one act ahead of the tables. Claude can draft Act 1's next scripts on request.
- **If v0.3 changes after the playtest:** rerun the 28 new cards to match.
- **ChatGPT:** sync the device folder to `main`.

### 2026-11-30 08:36 CT — Claude (cloud session, via desktop app)
**Task:** Owner (08:15): "Let's work on building out more then. If this is going to work, we need to make it last and have players able to really dive into the world and take their time." (After asking whether the world would last about a year with many players.)
**Done (all draft until approved in EB-12):**
- **Pacing for a year:** each act now has season weeks (Act 1: 1-12, Act 2: 11-25, Act 3: 23-40, Act 4: 39-52). An act ends when its gate is met and its earliest week has passed. Key story quests have "not before" weeks.
- **46 more quests (101 total, 105 sessions):** Acts 2 and 3 filled out. Act 4 is now a ten-week War for the Sealgate (muster, war fronts, oaths, a PvP tourney, the Breach and the Antechamber as world quests) before raid nights in weeks 50-52.
  - Act 3's *The Prophet Unmasked* exposes the Hand's agent inside the Guild, since Calloway already flees in Act 1.
- **Six new Act 4 creatures** and a war readiness counter (public).
- **Contract board:** repeatable jobs for 10 regions, drawn by code (for example HL-0417), with foes fitted to party level, size and difficulty.
  - The GM Table has a new **Contracts** tab that draws contracts, opens codes, and adds level-scaled foes to the fight.
  - The site and Python generators match on 8,130 test draws.
  - Gold and renown amounts are a proposal.
- **Twelve monthly world events**, each with a combined world result.
- **GM Table Search** now covers events and act pacing.
- **Docs:**
  - The atlas doc has a new "Making it last a year" section, a twelve-week Act 1 plan and the new quests and creatures.
  - The atlas page has a year-at-a-glance chart, the events and a contract sampler.
**Changed (pushed to `main`: 8ee495d, 341f077, 8b7732d):**
- New: `presentation/world/data/quests_more.py`, `contracts.py`, `events.py`, `src/lib/contracts.ts`.
- Changed:
  - World: `presentation/world/data/quests.py`, `creatures.py`, `build_world.py`, `README.md`, `world.json`, `world_creatures.json`.
  - GM Table: `src/lib/gmReference.ts`, `src/app/(site)/gm/table/page.tsx`, `presentation/tools/gm/build_gm_reference.py`, `supabase/functions/gm-reference/reference.json`.
  - Database and repo: `supabase/world_season1.sql` (adds war_readiness), `.gitignore` (Python caches), `LOG.md`.
**Next / open:**
- **Owner:**
  - Run the updated `supabase/world_season1.sql` (it replaces the earlier copy; safe to run again).
  - Decide: the pacing weeks, contract gold and renown, event rewards, and Act 4 as a ten-week war.
  - When the raid unlocks, set its registration and start dates for weeks 50-52.
- **Not done:** the acts diagram in the atlas doc still shows Act 4 as "The Sealgate" (the doc tool refused the widget update).
- **Claude:** script Act 1's outline quests ahead of the tables.
- **ChatGPT:** sync the device folder to `main`; art for the 34 new creature cards.

### 2026-11-30 10:55 CT — Claude (cloud session, via desktop app)
**Task:** Owner (10:43): "Can we work on adding more creatures and characters? I want the GMs to have some flexibility if players start going 'off-script'. I want it to be similar to the concept of how there are more than just 1-2 monsters in areas like in WOW or RuneScape. After this let's also talk about the crafting element so we can start figuring out mechanics for that as well."
**Done (draft until approved in EB-12):**
- **53 more creatures** (`creatures_more.py`): every playable region now has 12-21 kinds across tiers. Each new creature lives in set places (habitats), so contracts and encounters draw neighbours together.
- **A named rare per region** (a wandering elite with a non-lethal solution and special loot). Rares are kept off the contract board.
- **10 NPC fight templates:** townsfolk, guard, thug, scout, veteran, hedge mage, priest, duelist, captain, master mage.
- **53 character cards** (`npcs.py`): every named person in the atlas and quests (except the seven approved NPC cards and named foes), plus new travellers, rivals and traders. Each card has look, manner, wants, secret, fights-as template and quests.
- Conditions use the official list only (Pinned, Exposed, Staggered, Prone, Frightened).
- **Off-script encounter table** (`encounters.py`): a d20 per region (creatures, someone, strange sights, signs, the rare one).
  - The GM Table's Contracts tab has a **Roll an encounter** button that adds rolled foes to the fight.
  - People are searchable as NPCs.
- **Docs:** the atlas page shows people and rares; the plan doc has a "When players go off-script" section.
- **Checks:** the build validates habitats, NPC places, templates and hooks. The site and Python contract generators still match (4,920 draws). The encounter roller was tested over 4,000 rolls with no missing references.
**Changed (pushed to `main`, 99c28f8):**
- New: `presentation/world/data/creatures_more.py`, `npcs.py`, `encounters.py`.
- Changed:
  - World: `presentation/world/build_world.py`, `README.md`, `world.json`, `world_creatures.json`.
  - GM Table: `presentation/tools/gm/build_gm_reference.py`, `supabase/functions/gm-reference/reference.json`, `src/lib/contracts.ts`, `src/lib/gmReference.ts`, `src/app/(site)/gm/table/page.tsx`.
  - `LOG.md`.
- No database change.
**Next / open:**
- **Crafting talk with the owner.** Gear & Crafting §10 (quality roll, essences, push the forge, salvage) is Approved but not built: the site's craft RPC still makes fixed items.
  - Regional materials named on the new cards (moth-silk, obsidian, deep-glass, coral and others) aren't items yet.
- **Art:** 87 new creature cards need pictures.

### 2026-11-30 11:07 CT — Claude (cloud session, via desktop app)
**Task:** Owner (11:00): "Let's finish the population of the game. I think the added creatures are good for now, make sure to still populate with NPCs too. If need be we can start working on building out each area that has 'towns' or 'gatherings' of people before we build out how many NPCs in each area. Areas that are just out in the wild I believe are fine with the ones you added such as the peddler. Once we finish this aspect and I approve then we will focus on the crafting."
**Done (draft until the owner approves):**
- **22 town guides** (`settlements.py`): every city, town, village, hold, aerie, moot and hideout, plus the Act IV war camp.
  - Each gives size, ruler, feel, spots and who runs them, services, customs, law, six rumours (d6) and three small troubles.
  - Wild places, roads and dungeons rely on the encounter tables instead.
- **78 townsfolk** (`npcs_towns.py`): 131 people with cards in all.
  - Highmere's nine Market Quarter shopkeepers are carded with their guide descriptions unchanged.
  - Secrets link the people across towns.
  - Renamed Tamsin Glassbright to Ilka Glassbright (clashed with Tamsin Quickfingers).
- **Build checks:** every ruler and keeper has a card (new or approved), every town has six rumours, and each place's people list now includes its cards.
- **GM Table:** each place's search entry now includes its town guide.
- **Docs:** the atlas page shows town guides; the plan doc has a "Towns and gatherings" table.
**Changed (pushed to `main`, db22334):**
- New: `presentation/world/data/npcs_towns.py`, `settlements.py`.
- Changed: `presentation/world/data/npcs.py`, `build_world.py`, `README.md`, `world.json`, `presentation/tools/gm/build_gm_reference.py`, `supabase/functions/gm-reference/reference.json`, `LOG.md`.
- No database or site-code change.
**Next / open:**
- **Owner:** approve the population (87 creatures, 131 people, 22 town guides). Then crafting: ask the owner the four crafting questions again.
- **Art:** 87 creature cards.

### 2026-11-30 11:12 CT — Claude (cloud session, via desktop app)
**Task:** Owner (11:12), on the world's population: "I think this enough for now. If after beta testing we need to add more we will."
**Done:**
- Recorded the approval in EB-12 (Approved table): world population approved for beta.
  - Covers 87 new creatures with a rare per region, 10 NPC templates, 131 people, 22 town guides and the encounter tables.
  - Creature stats still follow the balance proposal.
- Added two Still-open rows to EB-12:
  - Season 1 world: premise, Calloway as the Prophet, pacing weeks, contract and event rewards, Act IV.
  - Balance proposal v0.3.
- Noted the approval in the atlas doc.
**Changed (pushed to `main`):** `presentation/pdf_src/EB-12_Decisions_Log.md`, `LOG.md`.
**Next / open:** crafting. Ask the owner the four crafting questions again:
- Website-only crafting, or also quick crafting at the table?
- Best crafted gear equal to top loot, or just below it?
- Keep 5 professions with gathering through errands and contracts, or add gathering professions?
- Real-time crafting, or instant?

### 2026-11-30 11:19 CT — Claude (cloud session, via desktop app)
**Task:** Owner answered the four crafting questions (2026-11-30):
- Website plus quick table crafting.
- Crafted gear just below top loot.
- Add gathering professions.
- Instant for small crafts, timed for big ones.
**Done:**
- Recorded the crafting direction in EB-12 (Approved); the details are listed under Still open.
- Wrote the **Crafting and Gathering Proposal** (Claude doc: claude.ai/artifact/BxgA9xatSowQNPC8fij4Qd):
  - **Professions:** 3 gathering professions (Mining, Herbalism, Skinning) with their own slot (2 crafting + 1 gathering).
  - **Gathering:** tier limits, four sources (expeditions with profession bonuses, gathering spots at the table, after-fight harvest, contracts), DCs 10/13/16.
  - **Crafting on the website:** the approved §10 rules unchanged, plus craft times (instant up to Novice gear and consumables; 2h / 8h / 24h) and a queue.
  - **Quick crafts at the table:** 7 of them, one per Breather, always Common.
  - **Keeping loot on top:** signature items and unique raid Legendary powers.
  - **Materials:** about 55 across 10 regions by tier, with Epic trophies and parts.
  - **Recipes:** 66 (the 16 existing keep their materials and levels).
  - **Build plan:** 3 steps.
**Changed (pushed to `main`):** `presentation/pdf_src/EB-12_Decisions_Log.md`, `LOG.md`.
**Next / open:**
- **Owner:** review the proposal and its decisions list (everything marked ✎).
- **After approval:** item rarity and durability per item (Phase 5 gear part), then crafting and gathering on the site, then the GM Table Gather & Craft panel.

### 2026-11-30 11:33 CT — Claude (cloud session, via desktop app)
**Task:** Owner (11:29): "Let's make 'regular' professions so that everyone can 'dabble' in all of the professions but then only allow progression in a chosen amount. Also I think the gathering should be for everyone just bonus aspects if 'tied' to a profession that makes sense. I would also like players to be able to work on crafting their own recipes similar to how I would like new 'skills' based on players own ingenuity, albeit still checked against the core game mechanics for feasibility so they aren't overboard. Let's add a couple more gathering roles and a couple more profession roles. Maybe a potential to swap these professions later on (give me ideas on how to best incorporate that aspect or your recommendations on whether not to)."
**Done:**
- Revised the Crafting and Gathering Proposal (claude.ai/artifact/BxgA9xatSowQNPC8fij4Qd):
  - **Professions:** 7 crafting professions (+ Tailoring, Runescribing); everyone dabbles to skill 3 and specializes in 2, with banked XP.
  - **Gathering:** 5 roles (+ Fishing, Salvaging), open to everyone with skills 1-10 and a tie bonus for matching specializations.
  - **Swapping:** four options compared; recommended an apprenticeship with a town master once per act, the old skill sleeping, plus a free swap each season.
  - **Recipe Workshop:** inventors need skill 4; budget table and effect list; a trial craft; Senior GM review; named recipes and recipe scrolls. Noted it can be the model for player-invented skills.
  - **Materials:** updated for the new roles.
  - **Recipes:** 13 Tailoring and 12 Runescribing added (91 in all).
  - **Decisions list:** updated.
- Updated EB-12: the crafting-direction row, and the Still-open details row.
**Changed (pushed to `main`):** `presentation/pdf_src/EB-12_Decisions_Log.md`, `LOG.md`.
**Next / open:**
- **Owner:** review the 11 decisions in the proposal, including how many specializations and which swap option.
- **Tailoring master:** a new NPC in Highmere's Market Quarter is needed if the apprenticeship option is chosen.

### 2026-11-30 13:19 CT — Claude (cloud session, via desktop app)
**Task:** Owner (13:16) asked about professions that need travel to meet regional masters, each giving a unique recipe. He said "Everything else I believe looks about right." He also directed that invented recipes not be freely shared: the item can be shown, the inventor can sell it or give it away, and someone who replicates it independently may do so, "maybe still have the original creators name on there". He asked for thoughts on that.
**Done:**
- **EB-12 updated:**
  - The crafting proposal is approved as drafted, with starting numbers.
  - The owner's direction on invented-recipe ownership is recorded.
  - The master and ownership details are left open.
- **Proposal doc updated (claude.ai/artifact/BxgA9xatSowQNPC8fij4Qd):**
  - **"Masters across Caldreth":**
    - Journeyman and Master marks from masters in different towns, earned at the table or by a 24/48h website journey errand.
    - A signature recipe per master, learned only in person, with a master list for all 7 professions.
    - Swapping goes through the masters.
  - **"Who owns an invention":**
    - Secret recipe, public item.
    - The inventor keeps it, sells licences on the Auction Hall (their price) or gives it free; licences can't be resold.
    - Items show "Recipe by" next to "Made by".
  - **"If someone works it out":**
    - A similarity check; the rediscovery trial fails on 1-40.
    - The rediscoverer can make and sell the items but not licences, and the original name stays (recommended).
  - **Recipe scrolls:** limited to ordinary Guild recipes.
  - **Decisions:** split into approved and still to confirm.
**Changed (pushed to `main`):** `presentation/pdf_src/EB-12_Decisions_Log.md`, `LOG.md`.
**Next / open:**
- **Owner:** confirm masters and signatures, swapping through masters, licences and rediscovery, and a Tailoring master NPC.
- **Then build:** per-item rarity and durability first (Phase 5).

### 2026-11-30 13:41 CT — Claude (cloud session, via desktop app)
**Task:** Owner (13:33) answered the four crafting questions: "1. I think is fine. 2. That's fine 3. I agree with you. 4. Add it." The approved points: masters and signature recipes; swapping through masters; licences and rediscovery with the original name kept; and a Tailoring master. He asked for a new character sheet page for crafting, and for the player-facing pages to be updated so players can choose. Next project after this: printable books that compile everything, like the race and lineage book.
**Done:**
- **EB-12:** new row "Crafting masters and invention ownership" (Approved, 2026-11-30). The crafting details are now fully approved.
- **Tailoring master:** Maren Silverstitch, the Silver Needle, in Highmere. Added to `npcs_towns.py` and Highmere's town guide. World and GM reference rebuilt (132 people).
- **Rules doc:** `Everbound_Crafting_and_Gathering_v0.1.md`, a markdown export of the approved crafting doc.
- **Player guide:** new `Everbound_Choosing_Your_Crafts_v0.1_draft.md`:
  - the professions, with suggested pairs for each class;
  - gathering, masters, swapping, inventing and quick crafts;
  - what page 3 of the sheet holds.
  - The Players' Guide "Craft and trade" bullet now links to it.
- **Character sheet page 3:** "Crafts, gathering and masters" in `sheet.js` (site, builder and print):
  - 7 professions with specialization ticks and 10-box skill tracks, with seals before skills 4 (Journeyman) and 7 (Master);
  - 5 gathering skills starting at 1, with the tie bonus;
  - masters' marks and signature recipes, invented recipes, licences held, and materials.
  - It renders as write-in blanks until the site passes `opts.crafting`; then it fills in, shades the locked boxes and ticks the ties.
  - Checked at 1100px and 390px with no overflow. The print PDF is exactly 3 Letter pages.
- **Paper sheet:** `build_sheet.py` builds a matching 3rd page. Profession boxes on page 2 were replaced with a pointer to page 3. The blank sheet was rebuilt.
- **Wording:** "two pages" changed to "three" in the builder print hint and dialog, the sheet preview, How it works, the Test Pilot Quick Start and the sheet design brief.
- tsc, lint and the site build all pass.
**Changed (pushed to `main`):** `presentation/pdf_src/EB-12_Decisions_Log.md`, `presentation/world/data/npcs_towns.py`, `presentation/world/data/settlements.py`, `presentation/world/world.json`, `supabase/functions/gm-reference/reference.json`, `presentation/docs/Everbound_Crafting_and_Gathering_v0.1.md` (new), `presentation/docs/Everbound_Choosing_Your_Crafts_v0.1_draft.md` (new), `presentation/docs/Everbound_Players_Guide_v0.1_draft.md`, `presentation/docs/Everbound_Test_Pilot_Quick_Start_v0.1_draft.md`, `presentation/builder/sheet.js`, `presentation/builder/app.js`, `presentation/builder/sheet-preview.html`, `presentation/builder/design/SHEET_DESIGN_BRIEF.md`, `presentation/tools/sheets/build_sheet.py`, `presentation/sheets/Everbound_Character_Sheet.html`, `src/app/(site)/how-it-works/page.tsx`, `LOG.md`.
**Next / open:**
- **Website Workshop and How it works §7:** these still describe the old two-slot professions. Update them when the crafting backend is built, which needs the owner's go-ahead. Planned order:
  1. Per-item rarity and durability (Phase 5).
  2. Professions with dabbling, specializations, gathering, marks and journey errands.
  3. The Recipe Workshop, with licences and rediscovery.
  4. The GM Table Gather & Craft panel.
  5. Pass `crafting` into `GuildRecord` so page 3 fills in.
- **Next project (owner):** printable books that compile the rules, like the race and lineage book.

### 2026-11-30 13:50 CT — Claude (cloud session, via desktop app)
**Task:** Owner (13:46) asked for a page dedicated to recipes, since page 3 had only 3 lines for them. After that comes the site update, then compiling the rules into books for a rough-draft demo for serious beta testing. Quests won't go in a book, because they change with the outcomes of other quests.
**Done:**
- **Character sheet page 4, "Recipe book"** (`sheet.js`):
  - **Recipes I know:** 26 rows with recipe, craft, skill, source, materials and what it does, plus a legend for the sources (Guild, Scroll, Signature, Invented, Licence, Rediscovered).
  - **My inventions:** 4 rows with recipe, craft, shared as (private, free or licence), licence price and licences sold.
  - It fills from `opts.crafting.recipes`, `licences` and `inventions`.
- **Page 3:** the invented-recipe and licence boxes moved to page 4. Masters' marks now has 6 rows, and Materials and notes is larger.
- **Checks:** 1100px and 390px with no overflow; the print PDF is exactly 4 Letter pages.
  - Fixed a class clash: the skill column had used `.sk`, which page 1's skills use.
- **Paper sheet:** `build_sheet.py` gives the same page 4. The blank sheet was rebuilt and prints as 4 pages.
- **Wording:** "three" changed to "four" pages in the builder print hint and dialog, the sheet preview, How it works, the Quick Start and the design brief. The "On your character sheet" section of Choosing Your Crafts now covers pages 3 and 4.
- **EB-12:** two new rows:
  - "Character sheet crafting pages".
  - "Beta rule books": site update first, then books; quests aren't in a book.
- tsc, lint and the site build all pass.
**Changed (pushed to `main`):** `presentation/builder/sheet.js`, `presentation/builder/app.js`, `presentation/builder/sheet-preview.html`, `presentation/builder/design/SHEET_DESIGN_BRIEF.md`, `presentation/tools/sheets/build_sheet.py`, `presentation/sheets/Everbound_Character_Sheet.html`, `presentation/docs/Everbound_Choosing_Your_Crafts_v0.1_draft.md`, `presentation/docs/Everbound_Test_Pilot_Quick_Start_v0.1_draft.md`, `presentation/pdf_src/EB-12_Decisions_Log.md`, `src/app/(site)/how-it-works/page.tsx`, `LOG.md`.
**Next / open:**
- **Next, the site update for crafting:** the Workshop, How it works §7, and passing `crafting` into `GuildRecord`.
- **Then the beta rule books:** compile everything except quests into printable books.

### 2026-11-30 14:23 CT — Claude (cloud session, via desktop app)
**Task:** Owner (13:54) asked to update the site for crafting. Asked about scope, the owner chose **build steps 1–2 now**:
- each piece of gear gets its own rarity;
- professions, gathering and masters.

The Recipe Workshop and the GM Gather & Craft panel come next.
**Done:**
- **Database migration `20261130000001_crafting_v1.sql`:**
  - **Gear pieces:** every weapon, armor, shield, focus and trinket is its own `item_instances` row, with rarity, durability, properties, maker and status.
    - The inventory ledger still decides how many of an item someone holds. A trigger keeps the pieces in step with it, so the shop, loot, GM grants and table use all work unchanged.
    - Existing gear gets its pieces when the content runs.
  - **Professions:**
    - 7 professions; everyone dabbles to skill 3; 2 specializations.
    - XP is banked at the cap. Skill 4 needs a Journeyman mark and skill 7 a Master mark.
    - Players who had learned professions keep them as specializations, and keep any skill above 3 (`cap_override`).
  - **Masters:**
    - Marks come from website journeys (fee + materials, 24 or 48 hours) or from a GM (`gm_record_mark`). Each master teaches a signature recipe.
    - A swap needs a Journeyman mark in the new craft. It's free once per season, then 25 gold per tier and once per 90 days ✎. The old specialization sleeps at skill 3.
  - **Crafting:**
    - Gear gets the quality roll: +5 per skill level above the recipe (max 25), plus essences or the Wyrm Scale catalyst. Ceilings are set by recipe tier.
    - Timed crafts: Journeyman gear 2h, Master 8h, Legendary catalyst 24h. One running timed craft per profession. Cancelling returns the materials but not the gold.
    - Push the forge, salvage to essences, Guild or own-bench repairs, runes into empty property slots, and `gm_wear_item`.
  - **Gathering:** 5 skills, raised by expeditions (5/10/20 XP per haul ✎). Tied specialists get +1 per material and ×1.5 XP. Each expedition has a bonus material at 10% per level, within your tier. New expeditions need their place discovered.
  - **Auction Hall:** gear is listed one piece at a time (`create_instance_auction`); the buyer gets that exact piece.
  - **`crafting_state()`:** one read for the Workshop and the sheet.
  - The old `learn_profession` and `forget_profession` calls are removed.
- **Content:**
  - `presentation/tools/crafting/crafting_data.py` + `build_crafting.py` write `supabase/content_crafting_v1.sql`, checking every reference.
  - Contents: 213 items (materials, parts, gear, goods, runes, essences, drop-only trophies), 124 recipes (100 Guild + 24 signature), 24 masters, and 27 new expeditions across the regions. The 6 existing expeditions get gathering skills.
  - I wrote the signature recipe numbers, master fees (15/40 gold) and asks to the recipe budget ✎.
  - 15 regional materials aren't used by any recipe yet (for inventions later).
- **Site:**
  - **Workshop:** rewritten with Crafting, Masters & specializations, and Gathering tabs, plus a bench for timed crafts and push-the-forge.
  - **Inventory:** gear pieces with durability, repair, salvage and runes.
  - **Auction Hall:** lists single pieces.
  - **Errands:** shows the gathering skill, the tie and the bonus odds; undiscovered expeditions are hidden.
  - **GM errand form:** gathering skill, bonus material and a discovery checkbox.
  - **How it works:** §7 and a new "How crafting works" section.
  - **Character sheet:** pages 3 and 4 now fill in from the Workshop on My character (`src/lib/craftingSheet.ts`).
  - Profession icons added for Tailoring and Runescribing.
- **Docs:** updated the stale crafting lines in Gear & Crafting §10 and the Player Battle Guide.
- **Tests:**
  - New `supabase/tests/crafting_test.sql` (38 checks). `flow_test.sql` updated for specializations and single-piece auctions.
  - The full suite passes 4 runs in a row.
  - The owner's update file was applied twice on a simulated live database (with `world_season1.sql` and an existing player); the second run is a no-op.
  - Tested undo, then redo. `setup.sql` rebuilt and tested on a fresh database.
  - tsc, lint and the build pass. A mocked-Supabase browser smoke test of the Workshop (3 tabs), Inventory and Auction Hall at 1280px and 390px showed no console errors and no overflow.
- **EB-12:** "Crafting build scope" row.
**Changed (on branch `claude/character-builder`, NOT pushed to `main` yet):**
- Added:
  - `supabase/migrations/20261130000001_crafting_v1.sql`
  - `supabase/content_crafting_v1.sql`
  - `supabase/undo/20261130000001_crafting_v1_undo.sql`
  - `supabase/tests/crafting_test.sql`
  - `presentation/tools/crafting/crafting_data.py`
  - `presentation/tools/crafting/build_crafting.py`
  - `src/lib/craftingSheet.ts`
- Changed:
  - `supabase/tests/flow_test.sql`, `supabase/tests/run.sh`, `supabase/setup.sql`, `scripts/bundle-sql.mjs`
  - `src/lib/actions.ts`, `src/components/GuildRecord.tsx`, `src/components/ProfessionIcon.tsx`
  - `src/app/(site)/portal/workshop/page.tsx`, `src/app/(site)/portal/inventory/page.tsx`, `src/app/(site)/portal/errands/page.tsx`, `src/app/(site)/portal/character/page.tsx`, `src/app/(site)/auction/page.tsx`, `src/app/(site)/gm/errands/page.tsx`, `src/app/(site)/how-it-works/page.tsx`
  - `presentation/docs/Everbound_Gear_and_Crafting_v0.1_draft.md`, `presentation/docs/Everbound_Player_Battle_Guide_v0.1_draft.md`
  - `presentation/pdf_src/EB-12_Decisions_Log.md`, `LOG.md`
**Next / open:**
- **Owner:** run `Everbound_Crafting_Database_Update.txt` (the migration plus content in one transaction) in the Supabase SQL Editor, then say "push". Claude then merges to `main`, which deploys the site.
  - Until then the live site is unchanged.
  - Don't push first: the new Workshop, Inventory and Auction pages need the new tables.
- **Next batch:** the Recipe Workshop (inventions, budget check, Senior GM review, licences on the Auction Hall, rediscovery, "Recipe by") and the GM Table Gather & Craft panel (gathering spots, harvests, quick crafts, recording marks and wear at the table).
- **Not built yet:** Guild Map and Survey Map bonuses (manual for now) and recipe scrolls teaching recipes (Guild recipes are already learned by skill).
- **Then:** the printable rule books for the beta demo (no quest book).

### 2026-11-30 14:28 CT — Claude (cloud session, via desktop app)
**Task:** Owner (14:26) ran `Everbound_Crafting_Database_Update.txt` in the Supabase SQL Editor and got `ERROR 42P01: relation "the" does not exist`.
**Done:**
- The update runs as one transaction, so the failed run changed nothing. Both parts are also safe to re-run.
- **Likely cause:** comments in the migration had unmatched apostrophes ("the item's base rarity", "an auction's goods"). Postgres ignores comments, but the Supabase editor seems to read them when it splits statements.
  - Older migrations also have some of these, and they ran, so this isn't certain. A long paste on a phone may have played a part.
- **Fix:**
  - Reworded those comments in `20261130000001_crafting_v1.sql` and rebuilt `setup.sql`.
  - The owner now gets two smaller files with no comments: `Everbound_Crafting_Update_Part1_Database.txt` (tables and functions, 1,147 lines) and `Everbound_Crafting_Update_Part2_Content.txt` (content, 944 lines).
  - Tested both twice on a simulated live database. The full test suite still passes.
**Changed (on branch `claude/character-builder`, not on `main`):** `supabase/migrations/20261130000001_crafting_v1.sql`, `supabase/setup.sql`, `LOG.md`.
**Next / open:** the owner runs part 1, then part 2, and says "push".

### 2026-11-30 14:33 CT — Claude (cloud session, via desktop app)
**Task:** Owner ran the crafting update in the Supabase SQL Editor and said "Push." (14:33).
**Done:**
- **What happened:** Run "with RLS", the update failed, because the editor then runs as a player, who can't create tables. Run "without RLS" (as the database owner), it succeeded.
- **Told the owner:** run database updates without RLS. The update enables RLS and adds policies on every new table itself.
- **Pushed** `claude/character-builder` to `main` (fast-forward), which deploys crafting v1 to the live site.
**Changed (pushed to `main`):** `LOG.md`. The crafting v1 commits from 14:23 and 14:28 are now on `main`.
**Next / open:**
- **Owner:** check the Workshop, Inventory and Auction Hall on the live site.
  - The check query from 14:30 should show 24 masters, 124 recipes, 5 gathering roles and RLS on.
- **Then:** the Recipe Workshop and the GM Gather & Craft panel, then the beta rule books.

### 2026-11-30 14:55 CT — Claude (cloud session, via desktop app)
**Task:** Owner (14:38) said "Work on that next": crafting build steps 3–4, the Recipe Workshop and the GM Table Gather & Craft panel.
**Done:**
- **Migration `20261130000002_crafting_v2.sql`, the Recipe Workshop:**
  - `propose_invention` checks the written budget.
    - Gear is a plain catalog base item with one property allowed on that slot.
    - Consumables and food get one effect, capped by tier ✎. Journeyman heals average 9 or less (about 2d6+2) and Master 14 or less (about 3d6+3). Bombs are 2d6 in 1 square or 3d6 in 3. Bonuses are +1 or +2. Resist DCs are 12–13 or 12–14. Meals give up to +3/+4 max HP.
    - Materials: Journeyman uses 5–8 with at least one Uncommon (Rare at most); Master uses 8–12 with at least one Rare.
    - Limits: skill 4 and a specialization, one invention in progress, and 3 per profession per season. One special case per profession per season, flagged for a Senior GM.
  - **Rediscovery:** the same profession, kind and effect, plus two-thirds of the materials of an approved invention, counts as a rediscovery.
  - **Trial craft:** fails on 1–20 (1–40 for a rediscovery) and the materials are lost. A success makes the item, whose card carries "Recipe by" from the start, and goes to review. A rediscovery learns the recipe straight away and gets 3× XP.
  - **Review:** `review_invention` is Senior GM only and can't be used on your own invention. It can rename the recipe. Approval gives 3× recipe XP and sends a notification; sending it back needs a note.
  - **Secret recipes:** the recipe and ingredient read policies now hide an invented recipe's materials from anyone who hasn't learned it (`_knows_recipe`). The items stay public.
  - **Licences:** `set_recipe_sharing` (private, licence, or free) and `learn_licence`.
    - Paid licences need Auction Hall rank E. The inventor gets the price minus the 5% house cut.
    - Licences can't be resold. You can make the recipe only while you specialize in its craft.
  - `get_licences` lists the item, inventor, price, learner count and "also worked out by". `craft()` now handles invented recipes. `get_auctions` adds `recipe_by`.
- **Same migration, the GM Table tools:**
  - **`gm_gather`:**
    - **Spots:** the player's check plus the gathering bonus (+1/+2/+3) and the +2 tie, against DC 10, 13 or 16. Success gives 1d3, +1 per 5 over the DC; failure gives 1. The tie adds +1, and a natural 1 is flagged as noise. One haul per adventurer per spot; a spot runs dry after 3.
    - **Harvests:** 1 material per adventurer per fight, and each creature once.
    - Materials must be within the gathering tier, and Epic/Legendary can never be gathered. Both modes grant gathering XP.
  - **`gm_quick_craft`:** the 7 quick crafts. Specialists get +2. Success spends the materials. A failed field draught still loses 1 Moonpetal. A field repair restores +1, or +2 on 17+, once per piece per session.
  - Both require the assigned GM (or a Senior GM) and are logged.
- **Content:** added Camp Meal, Miner's Pick (3 g) and Skinner's Knife (2 g).
- **Site:**
  - **Workshop:** new Inventions tab (`InventionsPanel`) with a guided proposal form, trial craft, status and review notes, and sharing controls. Invented and licensed recipes show in the recipe list.
  - **Auction Hall:** new "Recipe licences" tab.
  - **GM:** `/gm/inventions` Senior GM review queue, linked in the GM nav. GM Table gets a "Gather & craft" tab (`GatherCraftTab`) with gathering and harvests, quick crafts, masters' marks and wear. The GM Table tabs now wrap on phones.
  - **Inventory and Auction Hall** show "Recipe by". The sheet's recipe book lists invented, licensed and rediscovered recipes and the My inventions rows.
  - **How it works** has an inventions line.
- **Tests:** new `supabase/tests/crafting_v2_test.sql` (34 checks), and the full suite passes.
  - Undo was tested, then redo twice.
  - The owner's two update files were applied twice on a simulated live database that already had v1.
  - tsc, lint and the build pass.
  - A mocked-browser smoke test covered the Inventions tab, the licences tab, the GM review queue and the GM Table tab at 1280px and 390px. The only console errors were the mock's realtime socket.
  - The GM Table Party tab already overflowed 85px on phones before this change (not fixed here).
**Changed (on `claude/character-builder`, not on `main` until the owner runs the SQL):**
- Added: `supabase/migrations/20261130000002_crafting_v2.sql`, `supabase/undo/20261130000002_crafting_v2_undo.sql`, `supabase/tests/crafting_v2_test.sql`, `src/components/InventionsPanel.tsx`, `src/components/GatherCraftTab.tsx`, `src/app/(site)/gm/inventions/page.tsx`.
- Changed: `supabase/content_crafting_v1.sql`, `supabase/setup.sql`, `supabase/tests/run.sh`, `presentation/tools/crafting/crafting_data.py`, `presentation/tools/crafting/build_crafting.py`, `src/lib/actions.ts`, `src/lib/gmTable.ts`, `src/lib/craftingSheet.ts`, `src/components/GmNav.tsx`, `src/app/(site)/portal/workshop/page.tsx`, `src/app/(site)/portal/inventory/page.tsx`, `src/app/(site)/auction/page.tsx`, `src/app/(site)/gm/table/page.tsx`, `src/app/(site)/how-it-works/page.tsx`, `LOG.md`.
**Next / open:**
- **Owner:** run `Everbound_Crafting2_Part1_Database.txt` and then `Everbound_Crafting2_Part2_Content.txt`, both "without RLS", then say "push".
- **Not built:** Guild Map and Survey Map bonuses, and recipe scrolls teaching recipes (still manual). Invention trial crafts are instant even for Journeyman/Master gear.
- **Then:** the printable rule books for the beta demo (no quest book).

### 2026-11-30 15:20 CT — Claude (cloud session, via desktop app)
**Task:** Owner (15:07) asked for a GPT-powered Co-GM. It should give quick rules calls and responses, plus a fast story helper for when the party leaves the scripted path, within the core rules. It should also keep a per-player log of NPC interactions so NPCs remember (for example, a theft). The budget should keep the game profitable.
- **Owner choices (AskUserQuestion):**
  - A $25/month cap.
  - Luna by default with a "Think harder" (Sol) button, allowed more than once a session but not the default for every question.
  - The Co-GM suggests NPC memories and the GM taps to save.
**Done:**
- **Researched current OpenAI prices:**
  - gpt-6-luna: $0.10 in, $0.01 cached, $0.50 out.
  - gpt-6.1-sol: $2 in, $0.10 cached, $10 out.
  - Explicit cache breakpoints write at 1.25× and read at 0.1×.
  - **Estimate:** about $0.0005–0.001 per everyday answer, about $0.02 per Think harder, and about $0.10 for a busy session.
- **Migration `20261130000003_cogm.sql`:**
  - Settings: `cogm_enabled`, `cogm_model`, `cogm_deep_model`, `cogm_deep_per_session` 15, `cogm_calls_per_session` 200, `cogm_monthly_cap_usd` 25.
  - `cogm_calls` cost log (staff-read).
  - `npc_memories` (staff-read; players can't see them).
  - `npc_memory_save` (assigned GM or Senior GM; the adventurer must be at that table).
  - `npc_memory_retire` (the GM who saved it, or a Senior GM).
  - `npc_memories_for(session)`: memories about tonight's adventurers, plus party memories from sessions they attended.
  - `cogm_usage`.
- **Edge Function `cogm`:**
  - **Access:** staff only, and only the assigned GM or a Senior GM.
  - **Limits:** the monthly cap, per-session calls, and the Think harder limit.
  - **Prompt:** a cached core (instructions + core rules + acts, about 6k tokens, identical bytes), a cached session layer (quest card, script with finished scenes marked, party with sheet numbers, NPC memories), and a turn layer (up to 6 reference entries by keyword, the last 3 turns, the question).
  - **Reply:** structured JSON (answer, rules relied on, memory suggestions). Wrap-up mode reads the Session notes and the night's questions.
  - **Logging:** every call goes into `cogm_calls` with its cost.
- **`_shared/openai.ts`:**
  - New `askStructured` (Responses API, explicit cache breakpoints, `store: false`, `safety_identifier`). If the caching or reasoning options are rejected, it retries once without them.
  - New `responsesCost` (counts cached and cache-write tokens) and rates for gpt-6-luna and gpt-6.1-sol.
- **Deploys:** `.github/workflows/functions.yml` now deploys `cogm`.
- **GM Table Co-GM tab** (`src/components/CoGmTab.tsx`, `src/lib/cogm.ts`):
  - Quick-start prompts, Ask and Think harder (with how many are left), and answers with clickable reference sources.
  - Memory suggestions with editable Save forms. A "What NPCs remember" briefing with Forget. A wrap-up button. Adding a memory by hand.
  - A cost meter.
  - Only the session's GM or a Senior GM sees it.
- **Docs and decisions:** `docs/CO_GM.md` (design, costs, settings, privacy). EB-12 row "Co-GM".
- **Checks:**
  - **Tests:** new `supabase/tests/cogm_test.sql` and the full suite passes. Undo and redo of the Co-GM update tested; the owner's file ran twice on a simulated live database.
  - **Deno:** `cogm` type-checks. The prompt layers were checked offline: core about 6.1k tokens and the same bytes each time; session about 1.3k plus the script; turn about 1k; retrieval finds the right place, NPC, creature and condition.
  - **Faked OpenAI:** verified the caching fallback and the cost math (Luna $0.00042 and Sol $0.0197 for a typical call).
  - **Browser:** a mocked smoke test of the tab showed the answer, sources and memory form, with no errors.
  - **Phone layout:** the Co-GM and Gather & craft panels can now shrink; a small leftover (about 7px) comes from the GM page shell.
  - tsc, lint and the build pass.
  - **Not tested:** a real OpenAI call (no key here). The first live question is the real test, and the fallback covers rejected caching options.
**Changed (on `claude/character-builder`, not on `main`):**
- Added: `supabase/migrations/20261130000003_cogm.sql`, `supabase/undo/20261130000003_cogm_undo.sql`, `supabase/tests/cogm_test.sql`, `supabase/functions/cogm/index.ts`, `supabase/functions/cogm/context.ts`, `src/components/CoGmTab.tsx`, `src/lib/cogm.ts`, `docs/CO_GM.md`.
- Changed: `supabase/functions/_shared/openai.ts`, `.github/workflows/functions.yml`, `supabase/tests/run.sh`, `supabase/setup.sql`, `src/app/(site)/gm/table/page.tsx`, `src/components/GatherCraftTab.tsx`, `presentation/pdf_src/EB-12_Decisions_Log.md`, `LOG.md`.
**Next / open:**
- **Owner:** run (all "without RLS"):
  1. `Everbound_Crafting2_Part1_Database.txt` and `Everbound_Crafting2_Part2_Content.txt`, if not yet run.
  2. `Everbound_CoGM_Database.txt`.
  3. Then say "push". That deploys the site and the `cogm` function together.
- **Owner:** check the OpenAI account can use gpt-6-luna and gpt-6.1-sol. If not, change `cogm_model` and `cogm_deep_model` in Settings.
- **Owner:** add a line to the privacy policy: GMs use an AI assistant that receives character names, sheet numbers and session notes, but no player names, emails or ages.
- **Later:** printable rule books for the beta demo.

### 2026-11-30 15:37 CT — Claude (cloud session, via desktop app)
**Task:** Owner (15:30): "Can you give me a couple of test 'quests' to try this out and a way to reopen a session if accidentally closed. I tried doing a test on a quest and it still shows in progress on the main side but it was closed. After this I think we just need updated work from ChatGPT on the cards and then we can beta test this. So work on that and write what ChatGPT needs to do."
**Done:**
- **Why it said "in progress":** ending a live session closes the sheets, but the session stays `in_progress` until a Senior GM approves the results. GM pages now show **played · results due** for an ended session that is waiting for results (Sessions list, Command Center, Run Session, GM Table), through a new `SessionPill`.
- **Reopen a session:** new `live_reopen` (session GM or Senior GM).
  - It clears `live_ended_at` and reopens the live sheets as they were.
  - Submitted results go back to draft.
  - It is refused once results are approved (rewards are already paid), and for canceled, completed or archived sessions.
  - It is written to the live events and the audit log.
  - The GM Table shows a **Reopen session** button, with a confirm, once a session is closed.
- **Test quests:** `docs/TEST_QUESTS_COGM.md` has three short runs on existing quests, plus setup and clean-up:
  1. "The Long Way Round": off the script in The Missing Caravan.
  2. "Sticky Fingers": NPC memory with Quartermaster Bram, carried into a second session.
  3. "Moonpetal and Mud": gather, harvest, quick craft, end, then reopen.
- **ChatGPT brief:** `docs/CHATGPT_CARDS_BRIEF.md` covers the card work for the beta:
  - make loot lines harvestable (draft cards edited; approved-card swaps proposed for the owner);
  - art for 87 world creatures;
  - cards for 132 people, with masters' "Teaches" lines;
  - two crafting quick-reference cards;
  - region decks.
- **New checker:** `presentation/tools/cards/check_loot.py` lists loot lines that don't name a crafting material, gear roll, coins or story item. It finds 127 lines on 103 cards today.
- **Checks:**
  - The full suite passes; new reopen tests are in `cogm_test.sql`.
  - The owner's file `Everbound_Session_Reopen_Database.txt` ran twice on a simulated live database.
  - tsc, lint and the build pass.
  - A mocked browser check at 1280 and 390 px shows the button and the label, with no overflow or errors.
**Changed (on `claude/character-builder`, not on `main`):**
- Added: `supabase/migrations/20261130000004_session_reopen.sql`, `supabase/undo/20261130000004_session_reopen_undo.sql`, `docs/TEST_QUESTS_COGM.md`, `docs/CHATGPT_CARDS_BRIEF.md`, `presentation/tools/cards/check_loot.py`.
- Changed: `src/lib/characterActions.ts`, `src/components/LiveCharacterPanel.tsx`, `src/components/ui.tsx`, `src/app/(site)/gm/page.tsx`, `src/app/(site)/gm/sessions/page.tsx`, `src/app/(site)/gm/session/page.tsx`, `src/app/(site)/gm/table/page.tsx`, `supabase/tests/cogm_test.sql`, `supabase/setup.sql`, `LOG.md`.
**Next / open:**
- **Owner:** run (all "without RLS"), then say "push":
  1. `Everbound_Crafting2_Part1_Database.txt`, then `Part2_Content`.
  2. `Everbound_CoGM_Database.txt`.
  3. `Everbound_Session_Reopen_Database.txt`.
- **Owner:** run the three test quests in `docs/TEST_QUESTS_COGM.md` and report back. Cancel the test sessions afterwards; don't approve their results.
- **ChatGPT:** do the work in `docs/CHATGPT_CARDS_BRIEF.md` on a local branch `codex/beta-cards`. Don't push.
- **Owner, after ChatGPT:** approve or reject the proposed loot swaps for the 43 approved cards.
- **Later:** printable rule books for the beta demo.

### 2026-11-30 16:33 CT - ChatGPT (Codex desktop)
**Task:** Prepare the Everbound cards for beta following Claude's Nov. 30 brief.
**Changed files:**
- `LOG.md`
- `presentation/cards/people_cards.json`
- `presentation/creature-guide/index.html`
- `presentation/tools/cards/build_cards.py`
- `presentation/tools/cards/build_people_cards.py`
- `presentation/tools/cards/check_loot.py`
- `presentation/tools/cards/crafting_reference.py`
- `presentation/tools/guides/build_creature_guide.py`
- `presentation/world/build_world.py`
- `presentation/world/data/creatures_more.py`
- `presentation/world/data/creatures.py`
- `presentation/world/world_creatures.json`
- `presentation/world/world.json`
- `supabase/functions/gm-reference/reference.json`
- In $tick presentation/cards/decks/$tick: `Everbound_Cards_brinecoast.html`, `Everbound_Cards_cinderlands.html`, `Everbound_Cards_crimson-peaks.html`, `Everbound_Cards_frostmarch.html`, `Everbound_Cards_galeward.html`, `Everbound_Cards_glimmering-marsh.html`, `Everbound_Cards_greyridge.html`, `Everbound_Cards_heartlands.html`, `Everbound_Cards_northern-ruins.html`, `Everbound_Cards_sunscour.html`, `Everbound_Cards_thornwood.html`, `Everbound_Cards_underdeep.html`
- In $tick presentation/cards/art/$tick: `antlered-huntsman.jpg`, `ash-vulture.jpg`, `ashbound-knight.jpg`, `ashfang-drake.jpg`, `barkskin-bear.jpg`, `barrow-warden.jpg`, `bog-leech.jpg`, `bone-wyrmling.jpg`, `bramble-hound.jpg`, `briar-queen.jpg`, `brinemaw.jpg`, `bristleback-boar.jpg`, `bronze-hound.jpg`, `brood-mother.jpg`, `captain-blackwake.jpg`, `carrion-knight.jpg`, `cinder-beetle.jpg`, `cinder-drakeling.jpg`, `crystal-scuttler.jpg`, `deep-stalker.jpg`, `deepvine-strangler.jpg`, `drowned-abbot.jpg`, `drowned-pilgrim.jpg`, `drowned-sailor.jpg`, `echo-king.jpg`, `ember-wraith.jpg`, `emberling.jpg`, `fallen-guardsman.jpg`, `fenwisp.jpg`, `ford-snapper.jpg`, `frostbound-captain.jpg`, `frostlander-raider.jpg`, `glassback-lizard.jpg`, `gloomcap-sporeling.jpg`, `grandmother-gulp.jpg`, `grave-rats.jpg`, `grimhild-cairn-queen.jpg`, `grove-spider.jpg`, `gullwing-raider.jpg`, `hand-ashpriest.jpg`, `hand-warcaller.jpg`, `hand-zealot.jpg`, `harvest-scarecrow.jpg`, `hollow-prophet.jpg`, `ice-crawler.jpg`, `kelp-horror.jpg`, `kingsfall-shade.jpg`, `knocker.jpg`, `lanternless.jpg`, `lattice-thrall.jpg`, `mire-lurker.jpg`, `mothlight-swarm.jpg`, `obsidian-golem.jpg`, `old-clank.jpg`, `old-mossjaw.jpg`, `old-smolder.jpg`, `pale-crawler.jpg`, `pale-lattice.jpg`, `peat-golem.jpg`, `pixie-pranksters.jpg`, `red-harpy.jpg`, `reef-grappler.jpg`, `reefstalker.jpg`, `ridge-goat.jpg`, `rime-sprite.jpg`, `rime-wolf.jpg`, `rootling-sentinel.jpg`, `ruin-ghoul.jpg`, `rustbound-sentry.jpg`, `salamander.jpg`, `saltmere-smuggler.jpg`, `scree-goats.jpg`, `sealgate-warden.jpg`, `sir-aldous.jpg`, `slag-imp.jpg`, `smokeborn-outcast.jpg`, `spearbill-heron.jpg`, `spoil-troll.jpg`, `stone-eyed-lizard.jpg`, `thornling.jpg`, `tide-witch.jpg`, `tunnel-wurm.jpg`, `vhar-ashen-champion.jpg`, `whitepelt-bear.jpg`, `wrecker-bruiser.jpg`, `wyrmblood-hulk.jpg`, `wyrmspawn.jpg`

**Branch / commit:** Local codex/beta-cards working tree, based on fetched origin/main at 9550b8e. Used a sibling worktree to preserve the original checkout's pending work.

**Decisions:** Draft loot uses exact catalog names or eligible categories. Unique signature rewards retain their original effects in GM notes. Unspecified small coin drops remain in the notes for the GM to adjudicate. Leech Oil and Drake Scales use the crafting catalog's Uncommon rarity in place of the conflicting draft labels. NPC conversation leads use quest pitches and local settlement rumours, with a nearby town fallback for places without guides. Mother Wren's teaching is a beta rendering overlay. The two undiscovered frontier regions have only universal fight templates and crafting references because the current world supplies no resident cards there.

**Validation:** Rebuilt the world, people cards, approved deck, all 12 regional decks, Creature Guide and GM Table reference. The strict draft loot audit passed. The full audit reports only the 26 approved-deck lines below. Compared the approved deck with main and compared all 97 draft combat blocks. Verified 87 unique 718 × 537 JPGs (median 160 KB), ten named rares, ten unillustrated templates, 132 new people and all 24 teaching entries. Verified long-edge mirroring, no missing images and no clipped content across all 13 decks. Opened print proofs for the approved deck, Heartlands and Underdeep, which produced 16, 24 and 12 Letter pages respectively. Browser-tested the guide's player view, regional filtering, master teaching and draft scaling.

**Approved-deck loot proposals:** Preserve each line's flavour and special reward conditions in GM notes if the owner approves these swaps.

| Card | Old line | Proposed line |
| --- | --- | --- |
| Rusk | Sabre | Standard weapon |
| Orchard sprig | Moonpetal from its flower patch | Moonpetal |
| Thimble fox | light weapon from its hoard | Light weapon |
| Briarback badger | standard weapon beside an abandoned trap | Standard weapon |
| Ash moth | Ashwood Timber beneath a nesting hollow | Ashwood Timber |
| Soot jackal | light weapon from a scavenged campsite | Light weapon |
| Charcoal prowler | hunting bow recovered from its territory | Bow |
| Reed crab | light weapon from a snagged tackle bag | Light weapon |
| Mossback ferry beast | Recovered shield | Shield |
| Mossback ferry beast | spell focus from the wreck beneath its resting place | Spell focus |
| Orelick gecko | Iron Ore scraped loose from its feeding seam | Iron Ore |
| Threadglass spider | Glimmer Dust caught in its web | Glimmer Dust |
| Rubblemaw mole | a miner's shield uncovered in its tunnel | Shield |
| Snowveil hare | Frost Lichen from its grazing patch | Frost Lichen |
| Hoarfrost owl | bow dropped below its roost | Bow |
| Cairn guardian | shield recovered beside the cairn | Shield |
| Abbey bellshade | a ceremonial focus in the flooded vestry | Spell focus |
| Hollow lantern | Coal from its stone cup | Coal |
| Thorncrown stag | focus left as an offering in its grove | Spell focus |
| Bell swift | Ashwood Timber from discarded nesting twigs | Ashwood Timber |
| Rimeback elk | a trail-warden's lost shield | Shield |
| Cave beetle | Iron Ore from its gravel nest | Iron Ore |
| Wolf | hunter's knife from an abandoned camp | Iron Dagger |
| Gallery gatekeeper (construct) | Hammer | Warhammer |
| Crimson Wyrm | Wyrm-themed weapon or focus | Choose one existing reward category: Light weapon, Standard weapon, Heavy weapon, Bow, or Spell focus |
| Crimson Wyrm | raid catalyst as below | Wyrm Scale |

**Next / open:** Owner approval for the 26 approved-deck swaps. Confirm whether the draft Brood-mother's existing 15% Wyrm Scale drop is intentional given the crafting catalog's Crimson Wyrm raid-only note. Claude reviews the beta cards and artwork before publishing. Physical duplex printing remains untested.

### 2026-11-30 16:56 CT — Claude (cloud session, via desktop app)
**Task:** Owner: "Check the beta-cards in the codex branch. See if they look correct." Then: "Fix it yourself".
**Review of ChatGPT's beta cards:**
- ChatGPT's work was uncommitted in the `everbound-beta-cards` worktree on the owner's computer. I copied it onto `claude/character-builder`, line endings normalised. ChatGPT's log entry above is copied unchanged.
- **Correct as delivered:**
  - No creature numbers, names or ids changed; only loot, notes and art.
  - The 43 approved cards build exactly as before.
  - Every world-creature loot line passes the checker.
  - All 87 pictures are 718 × 537, in the approved style, and match their descriptions and tells.
  - The crafting card numbers match the rules.
  - Front and back pages line up when printed on Letter.
**Fixed:**
- **People cards, Knows** (`build_people_cards.py`):
  - The lines were sorted to put rumours about the person themselves first. Now those rumours are never used; 47 cards had one, for example Pipkin's own card saying "Pipkin's been taking bribes".
  - Least-used rumours come first. Two rumours come from the person's own town and one from the next town, so no rumour appears on more than 9 cards (before, 12).
  - Quest pitches are no longer pasted in. Late-act pitches gave away the ending, and some quests were about exposing the speaker. A new **Appears in** line instead lists each quest by title and act.
- **People cards, Attitude:** it repeated the front's tell on 128 cards. It now prints only for the 4 people whose front tell was rewritten to hide something.
- **Crafting card:** "Common spot · DC 10 · skill 1–3 · +1" is now two parts. The spot DC comes from the material (Common 10, Uncommon 13, Rare 16). The gatherer's skill sets the bonus and the best material (1–3: +1, Common; 4–6: +2, Uncommon; 7–10: +3, Rare).
- **Rebuilt and checked:**
  - Rebuilt the world, the people cards, the approved deck (unchanged), all 12 region decks, the Creature Guide and the GM reference. In the GM reference only the loot on 86 creature entries changed.
  - The Creature Guide shows "Appears in" and hides an empty Attitude.
  - Printed the Heartlands deck again: 24 pages, people and crafting cards fit.
**Changed (on `claude/character-builder`, not on `main`):**
- Added: `presentation/cards/people_cards.json`, `presentation/cards/decks/` (12 region decks), `presentation/tools/cards/build_people_cards.py`, `presentation/tools/cards/crafting_reference.py`, and 87 creature pictures in `presentation/cards/art/` (as listed in ChatGPT's entry).
- Changed: `presentation/tools/cards/build_cards.py`, `presentation/tools/cards/check_loot.py`, `presentation/tools/guides/build_creature_guide.py`, `presentation/creature-guide/index.html`, `presentation/world/build_world.py`, `presentation/world/data/creatures.py`, `presentation/world/data/creatures_more.py`, `presentation/world/world.json`, `presentation/world/world_creatures.json`, `supabase/functions/gm-reference/reference.json`, `LOG.md`.
**Next / open:**
- **Owner:** approve or reject the 26 loot swaps on the approved cards (table in ChatGPT's entry above).
- **Owner:** decide whether the Brood-mother's 15% Wyrm Scale drop is an exception you want. The crafting rules say Wyrm Scale only comes from the Crimson Wyrm raid.
- **Owner:** the SQL files and "push" from the 15:37 entry are still waiting.
- **Untested:** physical two-sided printing.
- **ChatGPT:** the `everbound-beta-cards` worktree is now copied to Claude's branch. Don't keep editing it; start new card work from `main` after the push.

### 2026-11-30 17:02 CT — Claude (cloud session, via desktop app)
**Task:** Owner: "Approve loot swaps if they look ok. Remove it [the Brood-mother's Wyrm Scale]. I believe the 4 sql files were done. Once done push"
**Done:**
- **Loot swaps:** applied the 26 swaps to the approved deck (`presentation/cards/cards.json`). Each old line's flavour is kept in the card's GM notes as "Loot detail: ...".
  - The Crimson Wyrm's two vague lines became Heavy weapon, Spell focus and Wyrm Scale. Its note says each adventurer takes one weapon or focus, not both, and that the Wyrm Scale is the raid catalyst.
  - No numbers or other text changed. `check_loot.py` now passes on every card, approved and draft.
- **Brood-mother:** removed the 15% Wyrm Scale drop and its note. Wyrm Scale now comes only from the Crimson Wyrm raid.
- **Rebuilt:** the world data, people cards, approved deck, all 12 region decks, Creature Guide and GM reference.
- **EB-12:** new approved row, "Beta card loot".
- **Before the push:**
  - The full database suite passes (ALL / BUILDER / GM TABLE / CRAFTING / CRAFTING V2 / CO-GM).
  - tsc, lint and the site build pass.
- **Pushed** `claude/character-builder` to `main` on the owner's go-ahead. The push contains crafting v2 (Recipe Workshop, Gather & craft), the Co-GM, session reopen and the beta cards.
- **SQL files:** the owner reports the four files have been run: Crafting2 Part 1, Crafting2 Part 2, CoGM and Session Reopen.
**Changed:**
- `presentation/cards/cards.json`, `presentation/cards/Everbound_Cards.html`, `presentation/cards/decks/*.html` (10 of the 12 decks changed; Sunscour and Galeward came out the same), `presentation/cards/people_cards.json`.
- `presentation/world/data/creatures.py`, `presentation/world/world.json`, `presentation/world/world_creatures.json`.
- `presentation/creature-guide/index.html`, `supabase/functions/gm-reference/reference.json`.
- `presentation/pdf_src/EB-12_Decisions_Log.md`, `LOG.md`.
**Next / open:**
- **Owner:** after the deploy finishes, check two things:
  1. In GitHub Actions, the site and functions jobs went green. The `cogm` function deploys with the functions job.
  2. A first real Co-GM question works. Then run the three test quests in `docs/TEST_QUESTS_COGM.md`.
- **Owner:** if the GM Table shows a database error, one of the four SQL files didn't run. Tell Claude which tab.
- **ChatGPT:** start any new card work from `main`.
- **Later:** printable rule books for the beta demo; physical two-sided card print test.

### 2026-11-30 18:17 CT — Claude (cloud session, via desktop app)
**Task:** Owner: "Where are the finalized cards? Also I would like the site to show all items when searching and then narrow down once you start typing in on the GM screen. Also I want pictures added to all of the items in the search. If not everything has a picture let me know so I can let chatgpt know to continue working on those."
**Done:**
- **Card PDFs:** printed every deck to Letter PDFs: the approved 43-card deck plus 12 region decks. They're copied to the owner's `Everbound/Cards` folder. The source HTML is in `presentation/cards/` and `presentation/cards/decks/`.
- **GM Table, Search tab:**
  - With nothing typed, it lists every entry of the chosen kind, A to Z, 60 at a time with **Show more**.
  - Each letter typed narrows the list. A single letter matches names with a word starting with it.
  - The tab has its own search box, a match count and **Clear**. Typing one letter in the quick search box at the top now opens the tab.
  - Results are shown in two columns with a picture. The entry drawer shows the picture large.
  - Fixed the "Abilitys" label.
- **Pictures:**
  - New `presentation/tools/gm/build_ref_art.py` makes 480 × 359 WebP copies of all 130 card paintings into `public/ref-art/` (5.4 MB).
  - `build_gm_reference.py` now gives each entry an `img`: card art for creatures and people, and the builder's lineage portraits for lineage abilities.
  - Class abilities, items, shops and places will pick up art saved under the names in `docs/ART_NEEDED.md`.
  - Entries without a picture show the Everbound sigil.
  - The browser's cache key for the reference went from 3 to 4, so GMs get the new version.
- **Picture coverage:** 550 of 1,114 entries have a picture. `docs/ART_NEEDED.md` (made with `build_ref_art.py --report`) lists what's missing and where to save each picture:

  | Kind | Missing |
  |---|---|
  | Creatures (the 10 fight templates) | 10 |
  | People | 132 |
  | Class abilities (6 class emblems) | 60 |
  | Shop items | 106 |
  | Shops | 9 |
  | Places | 45 |
  | Quests | 101 |
  | Quest scenes | 25 |
  | Events | 12 |
  | Rules | 55 |
  | Conditions | 9 |
- **Checks:**
  - tsc, lint and the build pass.
  - A mocked browser check at 1280 and 390 px, using the real reference: "All 1114, A to Z"; "b" gives 173 matches, "bog" gives 19. Pictures load, and there are no errors or overflow.
**Changed:**
- Added: `presentation/tools/gm/build_ref_art.py`, `public/ref-art/*.webp` (130), `docs/ART_NEEDED.md`.
- Changed: `presentation/tools/gm/build_gm_reference.py`, `supabase/functions/gm-reference/reference.json`, `src/lib/gmReference.ts`, `src/app/(site)/gm/table/page.tsx`, `LOG.md`.
**Next / open:**
- **Owner:** say "push" to put the search and pictures live. The `gm-reference` function redeploys with the push. No SQL is needed.
- **ChatGPT:** paint from `docs/ART_NEEDED.md` in this order:
  1. The 6 class emblems: one each covers 60 abilities.
  2. The 132 people, crafting masters and quest-givers first.
  3. The 45 places.
  4. The 9 shops and 106 shop items.
  5. The 10 template figures.
  6. Ask the owner before making icons for rules and conditions.
- **After new art arrives:** run `build_ref_art.py`, then `build_gm_reference.py`, then `build_ref_art.py --report`.
- **Later:** quests, scenes and events could borrow their place's picture once places have art.

### 2026-11-30 18:30 CT — Claude (cloud session, via desktop app)
**Task:** Owner: "I don't want the following pictures right now: Quests, class abilities (use emblems for now), rules, events. Work with ChatGPT to help build the actual world map so it can work on generating places and it be connected and cohesive." Then: "Make sure your map lines up with where the lineages are supposedly from. Just check that too".
**Done:**
- **Pictures:**
  - Quests, rules, events and quest scenes are left out of `docs/ART_NEEDED.md` for now. Still needed: 132 people, 106 items, 45 places, 10 templates, 9 shops, 9 conditions.
  - Six class emblems (`presentation/tools/gm/class_emblems.py`): gold seals for Vanguard (shield), Wildstrider (leaf and arrow), Shadowblade (moon and dagger), Luminary (bell in a sunburst), Arcanist (star in a rune ring) and Resonant (tuning fork). All 480 abilities now have a picture in the GM search.
- **World map groundwork** (`presentation/world/geography.py`): one geography source built from the same data as the atlas. It writes:
  - `geography.json`: scale, coast, regions, named rivers, roads, terrain, places and a travel network of 59 routes. Roads are 20 leagues a day, open ground 12, rough 8, sail 25.
  - `place_briefs.md`: a brief for each of the 45 places, with ground, water, roads, horizon, neighbours by direction and travel days, creatures and people. It also has a table of where each lineage lives.
  - The painting plate (`map/caldreth_plate.png`, 3200 × 1800, plus a 3:2 version) and a guide with names and a 5% grid (`map/caldreth_guide.jpg`).
  - `locate X Y`, which describes any map point for choosing a new place's spot.
  - The build stops if a place can't be reached from Highmere or a lineage has no home region.
- **Painting checker** (`presentation/world/check_painting.py`): overlays the true coast, rivers, roads and places on a painting. `--install` puts an approved painting on the site as `public/world/map-terrain.webp`.
- **ChatGPT brief:** `docs/CHATGPT_WORLD_MAP_BRIEF.md`:
  1. Paint the master map over the plate: no text, no place icons, no buildings at places. Check it with the overlay.
  2. Paint the 45 places from their briefs, consistent with their neighbours.
  3. Add new places only through `locate`, `places.py` and a rebuild.
- **Draft river names:** the Rimewater, the Silverrun, the Ironwater and the Hollowbrook. Only the River Aldwen was canon.
- **Lineage check:** compared all 60 lineages' bios, histories and race intros with the regions' peoples and the map. Fixed in `data/realm.py` and `draw_map.py`:
  - **Moon Elves:** moved from the Thornwood to the Brinecoast. Their history makes them tide-crossing keepers on the shore.
  - **Deepkin:** added to the Brinecoast, as well as the Underdeep. Their history has them on deep-sea shelves, coming ashore at ports.
  - **Highlanders:** added to the Greyridge (mountain villages). The Frostmarch only has hills.
  - **Frost Orcs:** noted as coming from beyond the Frostmarch.
  - **Hillfoots:** hills added around Tumblehill. Their bio says hillside villages, and the Heartlands had none.
  - Every other homeland already matched: Frostlanders in the Frostmarch, Mountain Dwarves in the Greyridge, Marshfoots and Riverkin in the Glimmering Marsh, Plainsfolk in the Heartlands, the Whisperstone Mines in the Greyridge.
  - Three lineages live only in frontier regions this season: High Elves (Galeward), and Dune Dwellers and Thornscales (Sunscour). Steppe Orcs are there too ("steppe beyond the Glass Flats"). Players of these lineages are travellers.
- **Rebuilt:** world data, atlas, site terrain (the new hills), geography outputs, GM reference and the art report. The build passes.
**Changed:**
- Added: `presentation/world/geography.py`, `presentation/world/geography.json`, `presentation/world/place_briefs.md`, `presentation/world/check_painting.py`, `presentation/world/map/caldreth_plate.png`, `presentation/world/map/caldreth_plate_3x2.png`, `presentation/world/map/caldreth_guide.jpg`, `presentation/tools/gm/class_emblems.py`, `presentation/cards/art/emblems/class-*.svg` (6), `public/ref-art/class-*.webp` (6), `docs/CHATGPT_WORLD_MAP_BRIEF.md`.
- Changed: `presentation/world/data/realm.py`, `presentation/world/draw_map.py`, `presentation/world/map/caldreth_atlas.svg`, `presentation/world/map/caldreth_atlas_parchment.svg`, `presentation/world/world.json`, `presentation/world/README.md`, `public/world/map-terrain.webp`, `presentation/tools/gm/build_ref_art.py`, `docs/ART_NEEDED.md`, `supabase/functions/gm-reference/reference.json`, `LOG.md`.
**Next / open:**
- **Owner:** say "push". ChatGPT can only use the plate, briefs and tools once they're on `main`. This push also carries the GM search change from 18:11.
- **Owner:** approve the draft river names, or give others.
- **ChatGPT:** follow `docs/CHATGPT_WORLD_MAP_BRIEF.md`, starting from `main` after the push: the master map first, then places.
- **Claude, after the painting arrives:** review it with `check_painting.py`, then install it on the owner's approval.

### 2026-11-30 18:36 CT — Claude (cloud session, via desktop app)
**Task:** Owner: "Does ChatGPT need to work on stuff before pushing? Also I approve the draft names. I think we can go ahead and keep the lineage locations of the few that aren't visible this season still in their things. Are you thinking that they are in another continent for a new season? If so maybe just add a line saying something about that aspect of it."
**Done:**
- **River names:** approved (the Rimewater, the Silverrun, the Ironwater, the Hollowbrook, alongside the River Aldwen). Recorded in EB-12 and marked approved in `geography.py` and the ChatGPT brief.
- **Frontier homelands:** High Elves (Galeward Spires), and Dune Dwellers, Thornscales and Steppe Orcs (Sunscour Expanse) keep their homelands. These regions are the far edges of Caldreth, not another continent: fogged this season and opened in a later one. Characters of these lineages are travellers.
  - The note is in the EB-12 row, `place_briefs.md` (generated by `geography.py`) and `docs/CHATGPT_WORLD_MAP_BRIEF.md`.
  - The player-facing lineage bios are unchanged.
**Changed:** `presentation/world/geography.py`, `presentation/world/place_briefs.md`, `docs/CHATGPT_WORLD_MAP_BRIEF.md`, `presentation/pdf_src/EB-12_Decisions_Log.md`, `LOG.md`.
**Next / open:**
- **Owner:** say "push". ChatGPT starts the world map from `main` afterwards; nothing it needs to do comes before the push.

### 2026-11-30 18:49 CT — Claude (cloud session, via desktop app)
**Task:** Owner: "Maybe expand the map to keep them incorporated this season even if nothing happens story-wise there. If we need to add some creatures and NPCs for those areas add that to the list of items also needed art for once you create briefs for them."
**Done:**
- **Wider chart.** New `presentation/world/data/frame.py`.
  - World data stays in map units (the old percent grid, 4 leagues each), so no existing place moved in the world. The chart now shows -12 to 112 on both axes (about 500 leagues across).
  - `to_chart` gives the site's map_x / map_y. Highmere goes from 50, 55 to 50, 54.03 on the site.
  - The Underdeep inset stays in the same spot on the chart: its three places are now stored at the matching map-unit positions.
  - The new edges of the chart: the Crimson Peaks and the frozen lands run north off it, and the east coast with the Dawnward Sea (draft name) shows.
- **The Sunscour Expanse:** steppe grass, red dunes, salt pans, an oasis and the red-rock ravine.
  - Places: Khezra Oasis (town, discovered), the Running Grounds, Thornwall Ravine, and the Sunscour Expanse (moved into the deep dunes).
  - Roads: the caravan way from Smokeveil, Khezra road and Thornwall steps.
  - Region: act 3, levels 4-7.
- **The Galeward Spires:** four island groups with sea stacks.
  - Places: the Aerie of the Hundred Winds (town, discovered), Gullstair Landing (harbour), Lanthorn Springs (High Elf spring-house), and the Galeward Spires.
  - Sailings: the Hoarwater crossing from Whitethorn Hall and the Western Deep passage from Port Saltmere.
  - Region: act 2, levels 3-6.
- **Population, no story quests.** Creatures use v0.3 numbers, only core conditions, and loot that passes `check_loot.py`.
  - Sunscour creatures (7): dune skinks, Sunscour raider, glass scorpion, steppe lion, salt wraith, dune ray, and the rare Ashwhisker, the Brass Lion.
  - Galeward creatures (7): stormgulls, wind wisp, spirecrab, kelp-wife, gale serpent, spire roc, and the rare Grey Thunder.
  - People (10): Saffa Idrene, Rahim Tal, Ozka Longstride, Warden Kesh and Sinuet in the Sunscour; Kestrel Vane, Old Grimmeld, Harbourmistress Tova, Isarael Lanthorn and Pip Swiftfeather in the Galeward.
  - Also: town guides for Khezra Oasis and the Hundred Winds, six encounter sights each, and contract boards SS (from act 3) and GW (from act 2).
  - The new rumours and secrets tie lightly to the season (failing springs, storms from the east, unanswered letters, red gold) without new quests.
- **Site:** the frontier fog is removed in `WorldMap.tsx`, so these regions fog and clear like any other. Khezra and the Hundred Winds start discovered.
- **Travel network:** routes now pass through road junctions; open water over 8 leagues is a sailing. Hundred Winds is the farthest from Highmere, at 19.1 days.
- **Coast distance** now ignores the chart's edge.
- **Rebuilt:** world data, `supabase/world_season1.sql`, atlas, site terrain, `worldGeo.ts`, geography outputs, people cards (142), all decks, Creature Guide, GM reference and the art list.
  - The art list now also needs 14 creatures, 10 people and 6 places; the cards and place briefs are their briefs.
- **Checks:**
  - `world_season1.sql` ran on a simulated live database on top of the old version, twice. The pins come out right (the Underdeep stays in the inset).
  - tsc, lint and the build pass.
- **Owner's file:** `Everbound_World_Map_Update.txt` (the world SQL with comments removed).
- **EB-12:** new row, "Frontier regions on the map".
**Changed:**
- Added: `presentation/world/data/frame.py`.
- Changed:
  - World data: `presentation/world/data/places.py`, `realm.py`, `creatures_more.py`, `npcs.py`, `settlements.py`, `encounters.py`, `contracts.py`.
  - World tools and outputs: `presentation/world/build_world.py`, `draw_map.py`, `geography.py`, `check_painting.py`, `README.md`, `world.json`, `world_creatures.json`, `geography.json`, `place_briefs.md`, and `map/*` (atlas SVGs, plate, guide).
  - Database and site: `supabase/world_season1.sql`, `public/world/map-terrain.webp`, `src/lib/worldGeo.ts`, `src/components/WorldMap.tsx`.
  - Cards and reference: `presentation/cards/people_cards.json`, the deck HTML in `presentation/cards/`, `presentation/creature-guide/index.html`, `supabase/functions/gm-reference/reference.json`.
  - Docs: `docs/ART_NEEDED.md`, `docs/CHATGPT_WORLD_MAP_BRIEF.md`, `presentation/pdf_src/EB-12_Decisions_Log.md`, `LOG.md`.
**Next / open:**
- **Owner:** say "push", then run `Everbound_World_Map_Update.txt` without RLS straight after, so the pins match the new terrain.
- **Owner:** approve or rename the Dawnward Sea.
- **ChatGPT:** world map brief and art list, from `main` after the push.

### 2026-11-30 18:58 CT — Claude (cloud session, via desktop app)
**Task:** Owner: "Push with sea name I'll run the sql when you tell me to or do I need to do it while you're pushing"
**Done:**
- The Dawnward Sea is approved (EB-12 row updated; ChatGPT brief updated).
- Pushed `claude/character-builder` to `main`. This brings the GM search changes, the class emblems, the geography tools, the ChatGPT world-map brief, the wider chart with the Sunscour and the Galeward, and the beta-card changes already listed.
**Changed:** `presentation/pdf_src/EB-12_Decisions_Log.md`, `docs/CHATGPT_WORLD_MAP_BRIEF.md`, `LOG.md`.
**Next / open:**
- **Owner:** run `Everbound_World_Map_Update.txt` (without RLS) once the site deploy finishes.
- **ChatGPT:** pull `main`, then follow `docs/CHATGPT_WORLD_MAP_BRIEF.md` and `docs/ART_NEEDED.md`.

### 2026-11-30 19:43 CT - ChatGPT (Codex desktop)
**Task:** Paint the master Caldreth chart and complete the artwork listed in Claude's GM Search brief.
**Branch / commit:** Local codex/world-map worktree based on fetched origin/main at 1f0e6ae. No commit or push.
**Changed files:**
- `LOG.md`
- `docs/ART_NEEDED.md`
- `presentation/world/map/caldreth_painted.png`
- `presentation/world/map/caldreth_painted_overlay.jpg`
- `supabase/functions/gm-reference/reference.json`
- For every stem below, added a 718 × 537 JPG to `presentation/cards/art/` and a WebP thumbnail to `public/ref-art/`.
  - place (51): `place-highmere`, `place-ashen-road`, `place-ashen-crossroads`, `place-emberfall`, `place-bellwater-ford`, `place-tumblehill`, `place-silverfen`, `place-glasswater-pools`, `place-whisperstone-mines`, `place-hammerdeep-hold`, `place-the-forgeworks`, `place-greyridge-spoil-heaps`, `place-old-kings-road`, `place-northern-watchtower`, `place-port-saltmere`, `place-black-hollow`, `place-thornbriar-courts`, `place-khezra-oasis`, `place-hundred-winds`, `place-kingsmile-barrows`, `place-reedholm`, `place-mossback-channels`, `place-sunken-abbey`, `place-deepgate`, `place-briarwatch`, `place-mothlight-glades`, `place-packstone-moot`, `place-rootdeep-barrow`, `place-rimeford`, `place-the-cairnfields`, `place-whitethorn-hall`, `place-the-reefward`, `place-gullcry-aerie`, `place-wreckers-cove`, `place-saltreach-isles`, `place-cinderhold`, `place-smokeveil`, `place-glass-flats`, `place-mount-kharrow`, `place-kingsfall`, `place-sealgate`, `place-crimson-peaks`, `place-lanternfall`, `place-gloomcap-warrens`, `place-pale-lattice`, `place-running-grounds`, `place-thornwall-ravine`, `place-sunscour-expanse`, `place-gullstair-landing`, `place-lanthorn-springs`, `place-galeward-spires`
  - creature (24): `dune-skink`, `sunscour-raider`, `glass-scorpion`, `grass-lion`, `salt-wraith`, `dune-ray`, `ashwhisker`, `stormgulls`, `wind-wisp`, `spirecrab`, `kelp-wife`, `gale-serpent`, `spire-roc`, `grey-thunder`, `tpl-townsfolk`, `tpl-town-guard`, `tpl-thug`, `tpl-scout`, `tpl-veteran`, `tpl-hedge-mage`, `tpl-priest`, `tpl-duelist`, `tpl-captain`, `tpl-archmage`
  - npc (142): `kell-ashgrip`, `tinker-brassjaw`, `packmother-hrenna`, `fenn-lacewing`, `aelith-snowmere`, `barnaby-gills`, `ruuk-embermantle`, `nyx-veyl`, `mabbet-dimwhistle`, `torvald-ashgrin`, `ivetta-brask`, `corvin-ashbury`, `pell-and-posy`, `hetta-brune`, `maren-silverstitch`, `grimmet-deepdelve`, `ragna-steelbreath`, `old-torfi`, `ysmeine-whitethorn`, `drake-wrangler-skarn`, `vael-duskmere`, `grub-foamcap`, `durgan-coldforge`, `aldric-venn`, `brother-calloway`, `edda-morrow`, `old-teodric`, `doss-underbank`, `ines-varo`, `brother-abel`, `borga-ironsworn`, `hulda-brake`, `warden-ilsevel`, `elder-thistledown`, `sigrun-halde`, `steward-odric-pale`, `yrsa-trapper`, `ysolde-brine`, `mara-quell`, `pearl-speaker-ommu`, `eyrie-mother-kesska`, `sallow-jack`, `imra-dass`, `war-chief-askra`, `smoke-reader-vesh`, `ilka-glassbright`, `korr-herder`, `jory-flint`, `hollis-grey`, `sister-marigold`, `hespera-vane`, `thorn-regent-aubrel`, `grath-ironhide`, `bastian-oakes`, `mother-pelagia`, `gilly-ninefingers`, `pip-lampboy`, `mr-red`, `odessa-graymantle`, `gerta-hobb`, `pipkin-rush`, `dana-thorne`, `ozzie-pennywhistle`, `grusha-mudfoot`, `fennick-weedwhistle`, `mags-eelwife`, `mother-forge-seven`, `pike-coppercup`, `moss-cub`, `oren-vale`, `ice-speaker-gorrak`, `mabel-crane`, `brother-nail`, `holt-gravelbeard`, `lamplighter-tibb`, `ysolt-shardseller`, `saffa-idrene`, `rahim-tal`, `ozka-longstride`, `warden-kesh`, `sinuet`, `kestrel-vane`, `old-grimmeld`, `tova-gullstair`, `isarael-lanthorn`, `pip-swiftfeather`, `sabine-fenlow`, `sister-odile`, `tamsin-quickfingers`, `marek-dunholt`, `ambrose-dellacourt`, `mott-fairweather`, `lark-amberly`, `nib`, `josiah-tillet`, `marta-greaves`, `absalom-stroud`, `tobin-stableboy`, `corrin-tull`, `margery-hobb`, `wil-carter`, `rosehip-rush`, `tilly-burrows`, `warren-mother-clover`, `barnabus-goodbarrel`, `thessaly-moorcroft`, `dunstan-reed`, `ollo-fenbuck`, `urza-bogtooth`, `tipple-floating-market`, `haldis-ironsworn`, `bruni-ironsworn`, `ottla-barrelbreaker`, `sten-coalbright`, `mother-agna`, `foundry-boss-gauge`, `ladle`, `hekla-cinderbraid`, `pim-ashlock`, `bramblewick`, `sorrel-quickpaw`, `moot-judge-whisper`, `eira-halde`, `skald-hallvard`, `frostwarden-kael`, `fennimore-slate`, `madam-coralie`, `old-salt-mungo`, `siva-danesh`, `captain-thresh`, `coral-singer-lumi`, `barnacle-bess`, `skywatch-kett`, `old-feathers`, `ash-shaman-ghora`, `durra-embermantle`, `water-warden-ibbet`, `slag-tobbs`, `herd-mother-ashra`, `smoke-tender-whist`, `orrin-glimmerdeep`, `sutler-pockets`
  - shop (9): `shop-bram-s-counter-guild-hall-supplies`, `shop-ashgrin-s-forge-weapons`, `shop-hide-hauberk-armour-shields-and-belts`, `shop-the-arcane-exchange-foci-trinkets-and-curious-magic`, `shop-the-copper-kettle-potions-and-alchemy`, `shop-the-cracked-bell-food-drink-and-rumours`, `shop-fenlow-s-fletchery-arrows-traps-and-trail-gear`, `shop-the-chapel-of-the-bell-healing-and-blessings`, `shop-the-magpie-s-nest-curiosities-maps-and-second-hand-goods`
  - condition (9): `condition-exposed`, `condition-staggered`, `condition-pinned`, `condition-prone`, `condition-frightened`, `condition-hidden`, `condition-poisoned`, `condition-shielded`, `condition-downed`
  - item (103): `item-healing-draught`, `item-rope-50-ft`, `item-grappling-hook`, `item-lantern`, `item-torches-3`, `item-oil-flask-2`, `item-tinderbox`, `item-waterskin-and-rations-3-days`, `item-tent-and-bedroll`, `item-crowbar`, `item-10-foot-pole`, `item-chalk-and-mirror`, `item-signal-whistle`, `item-manacles`, `item-plain-belt`, `item-traveler-s-pack`, `item-ironwood-shield`, `item-club`, `item-dagger`, `item-sickle`, `item-whip`, `item-hand-axe`, `item-throwing-knives-set-of-3`, `item-short-sword`, `item-spear`, `item-mace`, `item-battleaxe`, `item-warhammer`, `item-longsword`, `item-rapier`, `item-maul`, `item-greataxe`, `item-halberd`, `item-greatsword`, `item-whetstone-oil`, `item-repairs`, `item-any-weapon-above-uncommon`, `item-traveler-s-clothes`, `item-padded-robe`, `item-leather-jerkin`, `item-hide-vest`, `item-studded-leather`, `item-scale-coat`, `item-chain-shirt`, `item-brigandine`, `item-chain-hauberk`, `item-splint-mail`, `item-plate-armour`, `item-buckler`, `item-round-shield`, `item-tower-shield`, `item-warding-salve`, `item-any-armour-above-uncommon`, `item-bandolier`, `item-wand`, `item-orb`, `item-staff`, `item-holy-symbol`, `item-prayer-beads`, `item-lute-flute-or-drum`, `item-voice-charm`, `item-glimmer-charm`, `item-lantern-of-clear-sight`, `item-guild-cloak-dye-midnight-gold`, `item-owl-eye-lenses`, `item-tidebreath-charm`, `item-woodland-brooch`, `item-glider-s-mantle`, `item-any-focus-above-uncommon`, `item-antidote`, `item-ember-tonic`, `item-elixir-of-clear-sight`, `item-fire-flask`, `item-smoke-pellet`, `item-flash-powder`, `item-herbalism-kit`, `item-focus-draught`, `item-second-wind-tonic`, `item-revival-draught`, `item-trail-rations`, `item-spiced-cider`, `item-honey-cake`, `item-fisherman-s-pie`, `item-ember-pepper-roast`, `item-hearty-stew`, `item-moonpetal-tea`, `item-sling`, `item-shortbow`, `item-hunting-bow`, `item-crossbow`, `item-longbow`, `item-arrows-or-bolts-20`, `item-snare-kit`, `item-hunting-trap`, `item-caltrops-bag`, `item-climbing-kit`, `item-fishing-kit`, `item-map-case`, `item-healer-s-kit`, `item-holy-symbol-prayer-beads`, `item-tending`, `item-rite-of-mending`, `item-a-water-stained-chart-of-the-glimmering-marsh`
**Decisions:** Used the painting plate and its canonical geometry to register the painted relief, with a generated vellum surface texture. Drawn roads and rivers reuse the plate positions. Used the 51 place briefs and local peoples to direct the location scenes. Revised four Frostmarch scenes to keep their hills low. Reused matching item art for three listings whose item slugs are shared across shops. Conditions use standalone icons.
**Validation:** Opened the checker overlay and inspected coast, river, road and place registration. Verified both map exports at 3,200 × 1,800 and all 338 unique JPGs at 718 × 537. Rebuilt thumbnails, GM reference and the art report. Verified all 951 in-scope reference entries resolve to files, including the 341 formerly missing entries. Compared the geography, world data, approved card data and live map terrain asset with the main baseline. Reviewed samples across the artwork categories.
**Next / open:** Claude reviews the local assets. The painted map is staged alongside its overlay for owner approval before installation.

### 2026-11-30 20:17 CT — Claude (cloud session, via desktop app)
**Task:** Owner: "Do you see everything?" Review ChatGPT's world-map and art work (entry above), in the `everbound-world-art` worktree on `codex/world-map`, uncommitted.
**Review:**
- **Painted map** (`caldreth_painted.png`, 3200 × 1800): registered exactly. Coast, rivers, roads and all 48 surface places sit on the right ground in the overlay. No text, place icons or buildings. The Glass Flats barely show; minor. Not installed: waiting for the owner's approval.
- **Art:** all 338 new pictures are 718 × 537, in the approved painted style, and match their briefs. The new lineages match their homes: the Galeward people are skyborn and High Elves, and the Sunscour people are a Dune Dweller, a Steppe Orc, a Thornscale and a Serpentkin. Items and shops are object paintings; the 9 conditions are flat icons, as asked.
- **Needs redoing:** `dune-ray` and `dune-skink` show only dunes and ripples. The creature isn't readable at card size.
**Done:**
- Copied the 338 JPGs and the painted map with its overlay onto `claude/character-builder`. ChatGPT's log entry above is copied unchanged.
- Rebuilt `public/ref-art` (474 WebP, 18 MB), the GM reference and `docs/ART_NEEDED.md`: all 951 entries in scope now have a picture.
- People cards now use their portraits (142 of 142). The fight templates now print their art; `data/creatures.py` gives templates an art path.
- Rebuilt the decks and the Creature Guide. The approved 43-card deck is unchanged.
- The build passes.
**Changed:**
- Added: 338 files in `presentation/cards/art/`, 338 files in `public/ref-art/`, `presentation/world/map/caldreth_painted.png`, `presentation/world/map/caldreth_painted_overlay.jpg`.
- Changed: `presentation/tools/cards/build_people_cards.py`, `presentation/world/data/creatures.py`, `presentation/world/world.json`, `presentation/world/world_creatures.json`, `presentation/cards/people_cards.json`, the deck HTML in `presentation/cards/`, `presentation/creature-guide/index.html`, `supabase/functions/gm-reference/reference.json`, `docs/ART_NEEDED.md`, `LOG.md`.
**Next / open:**
- **Owner:** approve the painted map. Claude then runs `check_painting.py --install` and it replaces the site's map background.
- **Owner:** say "push".
- **ChatGPT:** repaint `dune-ray` and `dune-skink` so the creature is visible. A dune ray breaking the surface, or skinks mid-leap out of the sand, would work.
- **ChatGPT:** the `everbound-world-art` worktree is now copied to Claude's branch; start new work from `main` after the push.

### 2026-12-01 08:22 CT — Claude (cloud session, via desktop app)
**Task:** Owner: "Push without the painted map."
**Done:**
- Took the painted map (`caldreth_painted.png`) and its overlay out of the branch. It isn't installed on the site; the original stays in ChatGPT's `everbound-world-art` folder on the owner's computer.
- Pushed `claude/character-builder` to `main` with the 338 pictures and the picture wiring.
**Changed:**
- Removed: `presentation/world/map/caldreth_painted.png`, `presentation/world/map/caldreth_painted_overlay.jpg`.
- Changed: `LOG.md`.
**Next / open:**
- **Owner:** decide on the painted map later.
- **ChatGPT:** repaint `dune-ray` and `dune-skink` so the creature is visible.

### 2026-12-01 02:06 CT - ChatGPT (Codex desktop)
**Task:** Complete Claude's art notes from 2026-11-30 20:17 CT.
**Changed files:** presentation/cards/art/dune-ray.jpg, presentation/cards/art/dune-skink.jpg, public/ref-art/dune-ray.webp, public/ref-art/dune-skink.webp, LOG.md.
**Branch / commit:** Local codex/dune-art worktree based on Claude's integration commit 8b9f177. Fetched main, which does not yet contain that integration. No push.
**Validation:** Repainted both with clear silhouettes above the sand. Verified 718 x 537 JPEGs, 480 x 359 WebP thumbnails, and stable GM Search links.
**Next / open:** Claude can bring the four replacement images into the integration branch. The later detailed map revision is in everbound-world-art and still awaits owner approval before installation.

### 2026-12-01 14:05 CT — Claude (cloud session, via desktop app)
**Task:** Owner: "Start going through everything and compiling documents that way we can start cleaning up chats and organizing things better. If anything is outright done with and isn't needed then let's start clearing unnecessary things. If there are questions ask before."
**Owner's answers:**
- Compiled docs go in both the claude.ai project and the repo.
- Old lineage PDFs move to the owner's computer.
- Clear all four groups of computer leftovers. The painted map isn't needed: it will be reworked by hand.
- Bring in the new dune art and push.
**Done:**
- **Compiled project documents** in `docs/project/`, also saved in the claude.ai project "Everbound":
  - `01_Overview_and_Status`
  - `02_Where_Everything_Lives`
  - `03_How_We_Work`
  - `04_Rules_and_Content_Canon` (which document is current for each topic)
  - `05_Open_Items_and_Next_Steps` (the live to-do list, gathered from every Next / open in this log, EB-12's open table and the roadmap)
- **Pointers:** `HANDOFF.md` is now a short entry point to them. `AGENTS.md` step 3 points to `05`. `ROADMAP.md` is marked as kept for history.
- **Dune art:** ChatGPT's repainted `dune-ray` and `dune-skink` are checked (both creatures clearly visible) and brought in, with thumbnails rebuilt. ChatGPT's 02:06 log entry is copied above.
- **Archived lineage drafts:** ten superseded files (about 300 MB) were copied to the owner's `Everbound\Archive\Lineage book drafts`, checksums verified, then removed from the repo:
  - Lineages Player Edition v1, v2 and v3, the Character Edition, Illustrated Lineages and the Lineage Review;
  - the Plates and Pages zips;
  - the Marshfoot and Moon Elf samples.

  The finished Races & Lineages Player Edition, the cover and Histories stay. `tools/lineages/build_player_edition.py` notes where its archived input now lives.
- **Cleared on the owner's computer** (delete permission granted for the Everbound folder): `_claude_tmp`, `world-art-stage`, `beta-loot-review.tmp`, `.lineage-revision`, `beta-atlases`, and the merged ChatGPT work copies `everbound-beta-cards`, `everbound-world-art` (with the painted map) and `everbound-dune-art`. Pruned their git worktrees and deleted the merged local branches `codex/beta-cards`, `codex/world-map` and `codex/dune-art`. The folder is about 1.2 GB now, down from about 4.6 GB.
- The build passes.
**Changed:**
- Added: `docs/project/01_Overview_and_Status.md`, `02_Where_Everything_Lives.md`, `03_How_We_Work.md`, `04_Rules_and_Content_Canon.md`, `05_Open_Items_and_Next_Steps.md`.
- Changed: `HANDOFF.md`, `AGENTS.md`, `ROADMAP.md`, `presentation/tools/lineages/build_player_edition.py`, `presentation/cards/art/dune-ray.jpg`, `presentation/cards/art/dune-skink.jpg`, `public/ref-art/dune-ray.webp`, `public/ref-art/dune-skink.webp`, `LOG.md`.
- Removed: the ten archived files in `presentation/docs/` listed above.
**Next / open:**
- **Owner:** decide whether to reset ChatGPT's `everbound-repo` folder to `main`. It sits on the 24 Nov branch; its 130 local changes are all older than `main`.
- **Owner:** decide what to do with the loose PDFs in the Everbound folder (older exports).
- See `docs/project/05_Open_Items_and_Next_Steps.md` for everything else.

### 2026-12-01 14:15 CT — Claude (cloud session, via desktop app)
**Task:** Owner: "1. If they are old and not needed then reset it to a new version for GPT to start clean. 2. If they are not needed or referenced for anything replace and remove. Let me know your recommendation."
**Done:**
- **ChatGPT's `everbound-repo` folder:**
  - Its only untracked files that aren't on `main` were the ten lineage drafts already archived.
  - The old tracked changes are saved as `Archive\Old repo state 2026-11-24\uncommitted-changes.patch`.
  - Then: checkout `main`, hard reset to `origin/main` (71e8732), `git clean -fd` (ignored files kept), and the old `codex/starter-bestiary` branch deleted. The folder is now clean on `main`.
- **Loose PDFs** in the Everbound folder:
  - The 13 EB-00 to EB-12 PDFs were byte-identical to `presentation/pdf/` in the repo, and nothing references them, so they were removed.
  - `Everbound_Character_Sheet_Preview.pdf` was replaced by a fresh `Everbound_Character_Sheet.pdf` (4 Letter pages).
  - `Everbound_Caldreth_Map.pdf` was replaced with the current atlas (17 × 11 in, with the Sunscour and the Galeward).
- **Docs:** `docs/project/02` and `05` updated (both housekeeping items done); the claude.ai project copies updated too.
**Changed:** `docs/project/02_Where_Everything_Lives.md`, `docs/project/05_Open_Items_and_Next_Steps.md`, `LOG.md`. Committed to `claude/character-builder`; not yet on `main`.
**Next / open:** push these doc updates to `main` when the owner says.

### 2026-12-01 15:46 CT — Claude (cloud session, via desktop app)
**Task:** Owner: "Push"
**Done:** Pushed `claude/character-builder` to `main`. This brings the housekeeping doc updates from the entry above to `main`. No site code changed.
**Changed:** `LOG.md`.
**Next / open:** none.

### 2026-12-05 16:34 CT — Claude (cloud session, via desktop app)
**Task:** Owner: "Fix the GM control panel to be able to add gold, inventory, and other notes to player sessions. The player also needs to be able to add notes as well."
**Done:**
- **What was wrong:** the GM could only set rewards in the end-of-session form, with one loot item per adventurer and no quantity. Saving that form would also have dropped any extra items. Players had no way to keep notes on a session.
- **Database** (`20261205000001_session_ledger.sql`):
  - `gm_session_award` (session GM or Senior GM) adds gold (±), an item with a quantity (repeats merge) and/or a journal note line to an adventurer's draft rewards. The adventurer must be on the roster. It is refused once results are submitted or approved.
  - `gm_session_award_remove_item` and `gm_session_ledger` (the pending rewards with item names).
  - New table `session_player_notes` with RLS: the author, and that session's GM or a Senior GM, can read. Players add, edit and delete their own notes through `player_session_note_add`, `_update` and `_delete`, only on sessions they booked.
  - Nothing is paid until a Senior GM approves, exactly as before. Approval already paid items with quantities.
- **GM Table:** new **Loot & notes** tab (`SessionLedgerTab`). Each adventurer has gold so far, items (with ✕ to remove), the journal note, an add form (gold ±, searchable item list, quantity, note) and the player's own notes.
- **Session page:**
  - The results form now takes several items with quantities per adventurer (repeats merge; blank rows are dropped). Its journal note is a text box.
  - New **Players' notes** panel.
- **Players** (`MySessionNotes`): **My notes** on each booking (upcoming and past) in My Bookings, and **My notes for this session** under Live session on the character page.
- **Docs:** `docs/OPERATIONS.md` (the tab list, Loot & notes, player notes) and `docs/project/01`.
- **Checks:**
  - New `supabase/tests/session_ledger_test.sql`. The full suite passes (ALL / BUILDER / GM TABLE / CRAFTING / CRAFTING V2 / CO-GM / SESSION LEDGER).
  - The owner's file `Everbound_Session_Ledger_Database.txt` ran twice on a simulated live database.
  - tsc, lint and the build pass. A mocked browser check of the new tab at 1280 and 390 px: no overflow, no errors.
**Changed:**
- Added: `supabase/migrations/20261205000001_session_ledger.sql`, `supabase/undo/20261205000001_session_ledger_undo.sql`, `supabase/tests/session_ledger_test.sql`, `src/components/SessionLedgerTab.tsx`, `src/components/MySessionNotes.tsx`.
- Changed: `src/lib/gmTable.ts`, `src/lib/actions.ts`, `src/app/(site)/gm/table/page.tsx`, `src/app/(site)/gm/session/page.tsx`, `src/app/(site)/portal/bookings/page.tsx`, `src/app/(site)/portal/character/page.tsx`, `supabase/tests/run.sh`, `supabase/setup.sql`, `docs/OPERATIONS.md`, `docs/project/01_Overview_and_Status.md`, `LOG.md`.
**Next / open:**
- **Owner:** run `Everbound_Session_Ledger_Database.txt` (Run without RLS), then say "push".

### 2026-12-05 16:47 CT — Claude (cloud session, via desktop app)
**Task:** Owner: "push"
**Done:** Pushed `claude/character-builder` to `main`: the GM Table Loot & notes tab and the player session notes (entry above). The owner's `Everbound_Session_Ledger_Database.txt` is needed for them to work; it wasn't confirmed as run.
**Changed:** `LOG.md`.
**Next / open:** **Owner:** if adding loot shows a "function does not exist" error, run `Everbound_Session_Ledger_Database.txt` (Run without RLS).

### 2026-12-05 16:56 CT — Claude (cloud session, via desktop app)
**Task:** Owner: "the gold isn't updating". Then: "I need to be able to add items to their sheets automatically instead of needing approval. If this becomes an issue then we will come back and change permissions."
**Done:**
- **Cause:** Loot & notes held gold and items as pending rewards until a Senior GM approved the results, so the character's purse didn't change.
- **Instant awards** (`20261205000002_session_award_instant.sql`): `gm_session_award` now pays at once.
  - Gold goes to the ledger, items to the Pack, and a note to the character's journal (`character_history`, private to the player).
  - Each award is logged in the new `session_awards` table (RLS: the session GM, or the character's owner).
  - Limits: ±1,000 gold at a time; gold can't go below zero; 1–99 of an item; the adventurer must be on the roster; no loot to the GM's own character; not on canceled or archived sessions.
- **Undo:** new `gm_session_award_undo` takes back gold or an item with correction entries, if they still have it. Notes stay in the journal. `gm_session_award_remove_item` is dropped.
- `gm_session_ledger` now returns every award with item names, plus each adventurer's current purse.
- **The tab** shows **Purse now**, **Given this session** (with Undo) and a **Give** button. The session page's results text explains that table awards were already paid and results-form gold or loot is extra.
- **Approval:** session-end XP, renown and achievements (and any extra gold or loot in the results form) still need a Senior GM's approval. Recorded in EB-12 ("Loot at the table").
- **Docs:** `docs/OPERATIONS.md` and `docs/project/01` updated.
- **Owner's file:** `Everbound_Session_Loot_Database.txt` holds both new migrations, so it works whether or not the earlier ledger file was run. Tested twice each way on a simulated live database.
- **Checks:** the suite passes (session ledger tests rewritten: instant pay, journal notes, purse, limits, undo, approval adds on top without double pay). tsc, lint, the build, and a mocked browser check at 1280 and 390 px pass.
**Changed:**
- Added: `supabase/migrations/20261205000002_session_award_instant.sql`.
- Changed: `supabase/undo/20261205000001_session_ledger_undo.sql`, `supabase/tests/session_ledger_test.sql`, `supabase/setup.sql`, `src/lib/gmTable.ts`, `src/components/SessionLedgerTab.tsx`, `src/app/(site)/gm/session/page.tsx`, `docs/OPERATIONS.md`, `docs/project/01_Overview_and_Status.md`, `presentation/pdf_src/EB-12_Decisions_Log.md`, `LOG.md`.
**Next / open:**
- **Owner:** run `Everbound_Session_Loot_Database.txt` (Run without RLS), then say "push".

### 2026-12-05 16:57 CT — Claude (cloud session, via desktop app)
**Task:** Owner: "push"
**Done:** Pushed `claude/character-builder` to `main`: Loot & notes now pays at once, with undo and the award log (entry above).
**Changed:** `LOG.md`.
**Next / open:** **Owner:** if Give shows a "function" or "column" error, run `Everbound_Session_Loot_Database.txt` (Run without RLS).
