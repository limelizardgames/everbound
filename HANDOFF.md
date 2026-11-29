# Everbound — Handoff Notes

Shared notes for anyone (Claude, Codex/OpenAI, or a person) picking up work in this repo.
**Read `LOG.md` before you start, and add an entry to it (with date and time) whenever you finish a task.**

## What's where

| Path | What it is |
|---|---|
| `ROADMAP.md` | The prioritized checklist: what to work on next, and in what order |
| `LOG.md` | Shared work log: every change by every AI, with date and time |
| `AGENTS.md`, `CLAUDE.md` | Auto-read instructions for Codex and Claude: read HANDOFF + LOG first |
| `src/` | Website (Next.js 15 static export, deployed to GitHub Pages) |
| `supabase/migrations/` | Database schema; `supabase/setup.sql` is the bundled version (`node scripts/bundle-sql.mjs`) |
| `supabase/tests/flow_test.sql` | Database flow tests (run against a local Postgres) |
| `presentation/docs/` | Working design docs (Markdown/JSON): progression compendium v1.3, racial trees v1.1, synergies v1.1, Core Rules v0.1 (superseded), **Combat Guide v0.2 (worked examples)**, **Gear and Crafting v0.2 (approved for playtest; file name still says v0.1)**, **Class-Tree Numbers v0.1 (draft)**, [Starter Bestiary v0.1 (GM playtest draft)](presentation/docs/Everbound_Bestiary_v0.1_draft.md). [Racial Skills Key v0.1 (draft, 300 applied rules)](presentation/docs/Everbound_Racial_Skills_Key_v0.1_draft.md). **The current Core Rules (v0.2) live in `presentation/pdf_src/EB-01_Core_Rules.md`.** |
| `presentation/pdf/` | The PDF set EB-00 to EB-12. **Out of date: rebuild from `pdf_src/` before sharing any PDF.** EB-01 in particular is still v0.1 |
| `presentation/pdf_src/` | Markdown/HTML sources for the PDFs, plus `manifest.json` |
| `presentation/art/` | Lineage art sheets (canon art style) |
| `presentation/cards/` | Two-sided creature and NPC cards. Data: `cards.json`; build `Everbound_Cards.html` with `python3 presentation/tools/cards/build_cards.py` |
| `presentation/tools/guides/` | `build_character_options.py` generates `docs/Everbound_Character_Options_v0.1_draft.md` straight from the rules docs. **Rebuild it, don't hand-edit it** |
| `presentation/creature-guide/` | **Creature Guide** web page (search, filters, auto-scaled HP, encounter budget, player view with card art from `cards/art/`). Built from `cards/cards.json` by `tools/guides/build_creature_guide.py`. Published by Claude as a claude.ai artifact: https://claude.ai/artifact/DJ1qv7oLGVFvPtQg318iTN (slug 638dd3e8-0130-42c4-b333-089a78e61b55). **After changing cards.json, rebuild; only Claude republishes** |
| `presentation/sheets/` | Character sheet. Build with `python3 presentation/tools/sheets/build_sheet.py` (blank) or `... pregens` (from `pregens.json`) |
| `presentation/Everbound_Playtest_Packet.html` | **Compiled playtest packet**: all current rules docs in one file. Rebuild with `python3 presentation/tools/pdfs/build_packet.py` after any edit |
| `presentation/Everbound-Overview.pptx` | 24-slide overview deck |
| `presentation/tools/` | Build scripts for the deck (pptxgenjs), PDFs (pandoc + Playwright) and Core Rules doc. **Paths inside are hard-coded to the old build machine; edit them before running.** |

Whiteboard (workshop board): https://claude.ai/artifact/FAtTWH5NSa6usfyhfpG4kp

## Design direction

- **Feel:** combat, adventuring, crafting and the rest should feel like a mix of an MMORPG and D&D (owner, 2026-11-24).

## Rules for everyone

- **Never commit secrets.** No Supabase service_role key, no Stripe secret keys, no `.env` files. The website build only uses the public anon key.
- Don't create test accounts or claim real cards in the live database.
- `EB-12 Decisions Log` is the source of truth for what's been decided. Don't change anything marked Approved without the owner's go-ahead.
- **Only Claude pushes to GitHub**, and only when the owner says the work is ready. ChatGPT/Codex never pushes. Until then, changes stay local and are tracked in `LOG.md`.
- Work on a branch, then pull before you push, so two agents don't overwrite each other.

## Open decisions (as of 2026-11-24)

The full ordered list is in [`ROADMAP.md`](ROADMAP.md).

- Guild Trials open questions (see EB-06).
- Business: seat price, playtest date, legal documents.
- Website: update classes, races and lineages once the rules are final.

## Log

The work log now lives in [`LOG.md`](LOG.md).
