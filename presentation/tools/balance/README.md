# Combat balance tools

- `combat_sim.py`: plays fights thousands of times with real party numbers (EB-01 v0.2, Gear v0.1, the Combat Guide's example characters) against creature stat blocks. `python3 combat_sim.py` runs the current cards; `--stats proposal_v0.2.json` runs the proposal; `--levels 1,5,10` and `--size 3` change the party.
- `proposal_v0.3.json` (current) and `proposal_v0.2.json` (superseded): the proposed tier changes (`_tiers`, level 1) and level scaling (`_scaling`, per level above 1). v0.3 is tuned for a coordinated party against enemies that use tactics.
- `apply_proposal.py`: writes `proposed_creatures.json` (every creature's proposed stat block) and prints the old → new table. It does not touch `cards.json`; the cards change only after the owner approves.
- `report3.py`: current cards vs v0.3, for a coordinated (team) and a plain party, across levels, party sizes and quest scripts, written to `results_v0.3.json`. `report.py`/`results.json` are the v0.2 run.
- Play styles: `run(..., tactics=True, team=True)`. Tactics = Standards and up go for the most hurt adventurer half the time and ignore Shieldbreak half the time. Team = focus the most damage per HP, Snare that target, screen the casters, Shield at a third HP, pour draughts into Downed allies, Rite of Clarity.

The write-up is the "Everbound Creature Balance Proposal" doc (revised to v0.3 on 2026-11-29). Limits: no movement, terrain, cover, Defend/Help, class-tree skills or most signature abilities, so real tables do a little better than the numbers.
