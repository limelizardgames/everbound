# Co-GM (approved 2026-11-30)

An AI helper for the GM at the GM Table (tab **Co-GM**). GMs only; players never see it.

## What it does
- **Ask:** quick rules calls, NPC reactions, and help when the party leaves the script, within the Everbound rules.
- **Think harder:** sends one question to the stronger model. Limit: `cogm_deep_per_session` (15) per session.
- **NPC memories:** every answer can suggest what an NPC will remember about an adventurer (or the party). Nothing is saved until the GM taps Save. The **Wrap-up** button reads the Session notes and the night's questions and lists the interactions worth remembering.
- **Briefing:** the side panel shows what NPCs remember about tonight's party. This is a plain database lookup, with no AI and no cost. The Co-GM sees the same list.

## How it stays cheap
Each call sends three layers, most stable first:
1. **Core** (~6k tokens): instructions, the core rules (EB-01 sections and GM screen), and the season acts. The bytes are identical on every call, so they're cached (explicit breakpoint, 30 min).
2. **Session** (~1–3k tokens): the quest card, script scenes (done ones marked), party, and NPC memories. It stays the same all evening, so it's cached too.
3. **Turn** (~1–2k tokens): up to 6 reference entries picked by keyword (no AI), the last 3 turns, and the question.

At list prices in November 2026, per 1M tokens:

| Model | Input | Cached | Output |
|---|---|---|---|
| gpt-6-luna | $0.10 | $0.01 | $0.50 |
| gpt-6.1-sol | $2 | $0.10 | $10 |

| Use | Cost |
|---|---|
| Everyday answer (Luna) | about $0.0005–0.001 |
| Think harder (Sol) | about $0.02 |
| Busy session: 30 answers, 3 Think harder, 1 wrap-up | about $0.10 |

The **$25/month cap** (`cogm_monthly_cap_usd`) covers roughly 250 busy sessions. The function stops answering at the cap and warns from 80%.

## Settings (Command Center, Settings)
- `cogm_enabled`
- `cogm_model` (gpt-6-luna)
- `cogm_deep_model` (gpt-6.1-sol)
- `cogm_deep_per_session` (15)
- `cogm_calls_per_session` (200)
- `cogm_monthly_cap_usd` (25)

Change the model names here if OpenAI renames or retires them. Add the new model's prices to `TEXT_RATES` in `supabase/functions/_shared/openai.ts` so the cost log stays right.

## Where things live
- Function: `supabase/functions/cogm/`
  - `index.ts`: access, budget, data and the call.
  - `context.ts`: prompt layers, retrieval and the reply schema.
  - It reads `../gm-reference/reference.json`. Rebuild that with `presentation/tools/gm/build_gm_reference.py` after rules or world changes.
- Database: `supabase/migrations/20261130000003_cogm.sql`
  - `cogm_calls`: cost log, one row per call.
  - `npc_memories`
  - `npc_memory_save`, `npc_memory_retire`, `npc_memories_for`, `cogm_usage`.
- Site: `src/components/CoGmTab.tsx` and `src/lib/cogm.ts`.

## Privacy
Sent to OpenAI:
- character names and sheet numbers;
- the GM's question and Session notes;
- NPC memories;
- the quest and rules text.

Not sent: player real names, emails or ages. Requests use `store: false` and a per-GM `safety_identifier`. The privacy policy should say GMs use an AI assistant that receives character and session details.
