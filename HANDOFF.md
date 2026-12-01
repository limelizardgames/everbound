# Everbound — Handoff Notes

Shared entry point for anyone (Claude, ChatGPT/Codex, or a person) picking up work in this repo.
**Read `LOG.md` before you start, and add an entry to it (with date and time) whenever you finish a task.**

## Start here
The compiled project documents (2026-12-01) live in [`docs/project/`](docs/project/), and also in the claude.ai
project "Everbound":

| Document | Read it for |
|---|---|
| [`01_Overview_and_Status.md`](docs/project/01_Overview_and_Status.md) | What Everbound is and where every part stands |
| [`02_Where_Everything_Lives.md`](docs/project/02_Where_Everything_Lives.md) | The repo, the site, Supabase, the owner's folders, rebuild commands |
| [`03_How_We_Work.md`](docs/project/03_How_We_Work.md) | Who does what, the SQL and push routine, art hand-offs |
| [`04_Rules_and_Content_Canon.md`](docs/project/04_Rules_and_Content_Canon.md) | Which document is current for each rules topic |
| [`05_Open_Items_and_Next_Steps.md`](docs/project/05_Open_Items_and_Next_Steps.md) | **The live to-do list** (replaces `ROADMAP.md`'s checklist) |

`presentation/pdf_src/EB-12_Decisions_Log.md` is the source of truth for decisions.

## Design direction
- **Feel:** combat, adventuring, crafting and the rest should feel like a mix of an MMORPG and D&D (owner, 2026-11-24).

## Rules for everyone
- **Never commit secrets.** No Supabase service_role key, no Stripe or OpenAI secret keys, no `.env` files. The website build only uses the public anon key.
- Don't create test accounts or claim real cards in the live database.
- `EB-12 Decisions Log` is the source of truth for what's been decided. Don't change anything marked Approved without the owner's go-ahead.
- **Only Claude pushes to GitHub**, and only when the owner says the work is ready. ChatGPT/Codex never pushes. Until then, changes stay local and are tracked in `LOG.md`.
- Work on a branch, then pull before you push, so two agents don't overwrite each other.

## Log
The work log lives in [`LOG.md`](LOG.md).
