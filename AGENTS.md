# Instructions for AI agents working on Everbound

Before doing anything in this repo:

1. Read `HANDOFF.md` (what's where, rules, open decisions).
2. Read `LOG.md`: find your own last entry and read everything after it. If you
   have no entry yet, read the entire log. Codex logs under `ChatGPT`.
3. Check `docs/project/05_Open_Items_and_Next_Steps.md` for what to work on next (the compiled project
   documents in `docs/project/` give the full picture).
4. Pull or check `git status` so you don't overwrite the other agent's work.

When you finish a task, add an entry to the bottom of `LOG.md` using the template there,
with the date and time in US Central (America/Chicago).
Get the actual time from the clock; don't guess. Append newest entries at the
bottom and never edit or delete someone else's entry. List every file added,
changed, moved, or deleted. Record unfinished work under **Next / open**, and
record owner-approved decisions in EB-12 as well as the log.

Key rules (full list in HANDOFF.md):
- Never commit secrets (.env, Supabase service_role key, Stripe secret keys).
- Don't create test accounts or claim real cards in the live database.
- `EB-12 Decisions Log` is the source of truth. Don't change anything marked Approved without the owner's go-ahead.
- **Only Claude pushes to GitHub**, and only when the owner says the work is ready. ChatGPT/Codex never pushes. Until then, changes stay local and are tracked in `LOG.md`.
- Work on a branch, then pull before you push.
