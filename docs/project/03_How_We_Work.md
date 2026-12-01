# How we work

*Compiled by Claude, 2026-12-01. The rules themselves come from the owner; `AGENTS.md` and `HANDOFF.md` carry the
short version.*

## Who does what
| Who | Does | Never |
|---|---|---|
| **Owner** | Decides and approves (EB-12). Runs SQL in Supabase. Says "push". | Shares secret keys with the AIs. |
| **Claude** | Builds the site, database and tools. Writes and integrates rules and content. Reviews ChatGPT's work and brings it into the repo. **Pushes to GitHub, only on the owner's word.** Republishes the Creature Guide. | Pushes without the owner's go-ahead, or changes anything Approved without it. |
| **ChatGPT (Codex)** | Drafts, illustrates (all card, place and people art), reviews Claude's work, and writes briefs back. Works locally in the owner's `everbound-repo` folder, on a branch or worktree. | Pushes, or commits secrets. |

The usual loop:
1. One AI drafts.
2. The other reviews.
3. Claude integrates.
4. The owner approves.
5. Claude pushes.

Hand-offs between the AIs go through brief files in `docs/` and the Next / open part of `LOG.md`.

## Rules for everyone
- **Never commit secrets** (`.env`, the Supabase service_role key, Stripe or OpenAI secret keys).
- **Don't create test accounts or claim real cards** in the live database. Tests use the owner's own account and characters, or a staff test named exactly `TEST` (see `docs/OPERATIONS.md`).
- **EB-12 is the source of truth.** Nothing marked Approved changes without the owner's go-ahead. Every new owner approval is recorded in EB-12 as well as the log.
- **Work on a branch; pull before pushing.**
- **Log every finished task** at the bottom of `LOG.md`, using its template:
  - the date and time in US Central, from the clock;
  - what the owner asked for, in their words;
  - every file added, changed, moved or deleted;
  - Next / open.

  Never edit someone else's entry.

## Releasing a change (the routine)
1. Claude builds on `claude/character-builder`. Before showing the owner, Claude runs:
   - the database tests;
   - type check, lint and the site build;
   - a mocked browser check for anything visual.
2. **If the database changes**, Claude prepares an owner file such as `Everbound_<Thing>_Database.txt`:
   - one transaction, safe to run twice;
   - **no comments**, because an unmatched apostrophe in a comment breaks the Supabase editor;
   - tested twice on a copy of the live database first.
3. The owner pastes the file into the Supabase SQL Editor, chooses **Run without RLS**, and runs it. Usually this
   happens **before** the push, so the new site finds its tables. A world-map change is the exception: the SQL runs
   **after** the deploy finishes, so the pins match the new picture.
4. The owner says **"push"**. Claude pushes to `main`, waits for both deploys (Pages, and the Edge Functions) to go
   green, and logs it.

## Art and content hand-offs
- **Card art:** 718 × 537 JPG in `presentation/cards/art/<id>.jpg`, in the approved painted style. No text, no known
  characters, nothing copied. Thumbnails for the GM search come from `build_ref_art.py`.
- **Places:** painted from `presentation/world/place_briefs.md`, so pictures agree with the map and their neighbours.
- **New places:** chosen with `geography.py locate X Y`, added in `data/places.py`, then rebuilt. The build refuses
  unreachable places and lineages without a home.
- **Loot:** every loot line must name something harvestable (`check_loot.py`).

## The claude.ai project
The `docs/project/` files are also saved in the claude.ai project "Everbound", so a new chat starts with the
context. When they change in the repo, Claude updates the project copies too. Old chats can be cleared once
their outcomes are in these documents, the log or EB-12.
