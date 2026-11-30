# Combat balance tools

- `combat_sim.py`: plays fights thousands of times with real party numbers (EB-01 v0.2, Gear v0.1, the Combat Guide's example characters) against creature stat blocks. `python3 combat_sim.py` runs the current cards; `--stats proposal_v0.2.json` runs the proposal; `--levels 1,5,10` and `--size 3` change the party.
- `proposal_v0.2.json`: the proposed tier changes (`_tiers`, level 1) and level scaling (`_scaling`, per level above 1).
- `apply_proposal.py`: writes `proposed_creatures.json` (every creature's proposed stat block) and prints the old → new table. It does not touch `cards.json`; the cards change only after the owner approves.
- `report.py`: current vs proposed across levels, party sizes and quest scripts, written to `results.json`.

The write-up is the "Everbound Creature Balance Proposal v0.2" doc (2026-11-29). Limits: no movement, terrain, cover, Defend/Help, class-tree skills or most signature abilities, so real tables do a little better than the numbers.
