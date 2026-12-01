# Where everything lives

*Compiled by Claude, 2026-12-01.*

## Online
| What | Where |
|---|---|
| Live site | https://everbound.limelizardgames.com (GitHub Pages; every push to `main` redeploys it) |
| Code | GitHub `limelizardgames/everbound`. `main` is live; Claude works on `claude/character-builder` and pushes to `main` on the owner's word. |
| Database, auth, storage, Edge Functions | Supabase. The owner runs SQL in the SQL Editor (**Run without RLS**). Secrets, such as `OPENAI_API_KEY`, live only in Supabase. |
| Edge Functions | `character-submit`, `character-review`, `appearance-review`, `portrait-generate`, `portrait-choose`, `gm-reference`, `cogm`, `create-checkout`, `stripe-webhook`. Deployed by `.github/workflows/functions.yml` on push. |
| Creature Guide (claude.ai artifact) | https://claude.ai/artifact/DJ1qv7oLGVFvPtQg318iTN (only Claude republishes) |
| Workshop whiteboard (claude.ai artifact) | https://claude.ai/artifact/FAtTWH5NSa6usfyhfpG4kp |
| claude.ai project "Everbound" | Holds these `docs/project/` files, so every new Claude chat starts with the context. |

## The repo
| Path | What it is |
|---|---|
| `AGENTS.md`, `CLAUDE.md` | What each AI reads first |
| `HANDOFF.md` | Short entry point: rules for everyone, pointers here |
| `LOG.md` | Shared work log. Every change, newest at the bottom, Central time. |
| `ROADMAP.md` | The original phased checklist (2026-11-24). Kept for history; the live list is `05_Open_Items_and_Next_Steps.md`. |
| `docs/project/` | **These compiled documents** |
| `docs/` | Operating docs: `OPERATIONS.md` (running sessions, approvals, GM Table), `SETUP.md`, `CO_GM.md`, `CHARACTER_SYSTEM_SPEC.md`, `TEST_QUESTS_COGM.md`, `ART_NEEDED.md`, and the two ChatGPT briefs (cards, world map) |
| `src/` | Website (Next.js 15 static export, Tailwind) |
| `supabase/migrations/` | Database schema and logic. `supabase/setup.sql` is the bundle (`npm run db:bundle`). |
| `supabase/world_season1.sql` | Season 1 world content (re-runnable). Built by `presentation/world/build_world.py`. |
| `supabase/content_*.sql`, `seed.sql` | Professions, crafting, PvP and seed content |
| `supabase/tests/` | Database tests (`run.sh`, local Postgres) |
| `supabase/undo/` | Undo scripts for each migration |
| `presentation/pdf_src/` | **Rulebook sources** EB-00 to EB-12 (Markdown and HTML) and `manifest.json`. EB-12 is the decisions log. |
| `presentation/pdf/` | Built PDFs of EB-00 to EB-12. Rebuild from `pdf_src/` before sharing. |
| `presentation/docs/` | Working rules and design documents (see `04_Rules_and_Content_Canon.md`), plus the finished Races & Lineages Player Edition PDF |
| `presentation/world/` | Season 1 world data (`data/*.py`), builders, atlas, geography (place briefs, travel network, painting plate). See its `README.md`. |
| `presentation/cards/` | Approved cards (`cards.json`, 43), people cards (`people_cards.json`, 142), card art (`art/`), deck HTML (`Everbound_Cards.html`, `decks/`) |
| `presentation/creature-guide/` | The Creature Guide page (built, then published by Claude) |
| `presentation/builder/` | Character builder rules data (`rules-data.json`) and sheet layout |
| `presentation/sheets/` | Printable character sheet (4 pages) |
| `presentation/SHOPS/` | Highmere shop PDFs |
| `presentation/tools/` | Builders: cards, guides, GM reference, art thumbnails, crafting, balance, sheets, PDFs |
| `public/ref-art/` | Small pictures for the GM search (built by `presentation/tools/gm/build_ref_art.py`) |
| `public/world/` | The site's map terrain |

## The owner's computer (`Documents\ChatGPT\Everbound`)
| Folder | What it is |
|---|---|
| `everbound-repo` | ChatGPT's copy of the repo, on `main` (reset clean 2026-12-01). ChatGPT branches or adds a worktree from here; Claude brings the work in. |
| `Cards` | The 13 deck PDFs (approved 43 plus 12 regions) |
| `Archive` | `Lineage book drafts` (ten superseded lineage-book versions) and `Old repo state 2026-11-24` (a patch of the folder's old uncommitted changes) |
| `Races` | Race portraits (12 PNGs) |
| `Everbound_Caldreth_Map.pdf`, `Everbound_Character_Sheet.pdf` | The current atlas (17 × 11 in) and the blank 4-page sheet (Letter), built 2026-12-01 |

`Documents\Everbound_Races` is also connected to Claude.

## Rebuild commands (most used)
- **World:** `python3 presentation/world/build_world.py`, then `draw_map.py` and `geography.py`.
- **Cards:** `presentation/tools/cards/build_cards.py`, with `--all-regions` for the region decks. People cards: `build_people_cards.py`. Loot check: `check_loot.py`.
- **GM search:** `presentation/tools/gm/build_ref_art.py`, then `build_gm_reference.py`, then `build_ref_art.py --report`.
- **Creature Guide:** `presentation/tools/guides/build_creature_guide.py`.
- **Database bundle:** `npm run db:bundle`. **Tests:** `supabase/tests/run.sh`.
- **Site:** `npm run build` (needs `node_modules`).
