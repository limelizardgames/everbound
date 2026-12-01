#!/usr/bin/env python3
"""Build the Season 1 world from presentation/world/data/*.py.

Writes:
  presentation/world/world.json           everything in one file (site, map, atlas and GM tools read this)
  presentation/world/world_creatures.json the new creature cards (same format as presentation/cards/cards.json)
  supabase/world_season1.sql              loads places and counters into the live database (new places hidden until discovered)
Validates: every quest hook exists, every foe has a card, fights fit the v0.3 budget, coordinates sit on the chart.
Run: python3 presentation/world/build_world.py
"""
import json, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE / "data"))
from realm import REALM, REGIONS, FACTIONS          # noqa: E402
from places import PLACES                            # noqa: E402
from creatures import CREATURES                      # noqa: E402
from creatures_more import MORE_CREATURES, TEMPLATES  # noqa: E402
from npcs import NPCS                                # noqa: E402
from npcs_towns import TOWNSFOLK                     # noqa: E402
from settlements import SETTLEMENTS                  # noqa: E402
from frame import on_chart, to_chart                 # noqa: E402

NPCS = NPCS + TOWNSFOLK
from encounters import SIGHTS                        # noqa: E402

CREATURES = CREATURES + MORE_CREATURES + TEMPLATES
from quests import ACTS, QUESTS, WORLD_FLAGS         # noqa: E402
from quests_more import MORE_QUESTS, MORE_FLAGS      # noqa: E402
import contracts                                     # noqa: E402
from events import EVENTS                            # noqa: E402

QUESTS = QUESTS + MORE_QUESTS
WORLD_FLAGS = WORLD_FLAGS + MORE_FLAGS

COST = {"Critter": 1, "Minion": 1, "Standard": 2, "Elite": 4, "Boss": 8, "Legendary": 0}   # Boss = 2 x 4 adventurers
BUDGET = {"gentle": 4, "moderate": 8, "hard": 10, "deadly": 12}


def load_cards():
    cards = json.loads((ROOT / "presentation" / "cards" / "cards.json").read_text(encoding="utf-8"))["cards"]
    return {c["id"]: c for c in cards}


def main():
    errors, warnings = [], []
    existing = load_cards()
    new = {c["id"]: c for c in CREATURES}
    dup = set(existing) & set(new)
    if dup: errors.append(f"creature ids already on cards: {sorted(dup)}")
    allc = {**existing, **new}
    region_ids = {r["id"] for r in REGIONS}
    place_ids = {p["slug"] for p in PLACES}
    quest_ids = {q["slug"] for q in QUESTS}
    if len(place_ids) != len(PLACES): errors.append("duplicate place slugs")
    if len(quest_ids) != len(QUESTS): errors.append("duplicate quest slugs")

    for p in PLACES:
        if p["region"] not in region_ids: errors.append(f"{p['slug']}: unknown region {p['region']}")
        if not on_chart(p["x"], p["y"]): errors.append(f"{p['slug']}: off the chart")
        for h in p["hooks"]:
            if h not in quest_ids: errors.append(f"{p['slug']}: hook {h} has no quest")
        for c in p["creatures"]:
            if c not in allc: errors.append(f"{p['slug']}: creature {c} has no card")
    for q in QUESTS:
        if q["region"] not in region_ids: errors.append(f"{q['slug']}: unknown region")
        if q["place"] not in place_ids: errors.append(f"{q['slug']}: unknown place {q['place']}")
        for u in q["unlocks"]:
            if u not in place_ids and u not in quest_ids: errors.append(f"{q['slug']}: unlock {u} unknown")
        pts = 0
        for cid, n in q["foes"]:
            if cid not in allc: errors.append(f"{q['slug']}: foe {cid} has no card"); continue
            t = allc[cid]["gm"]["tier"]
            pts += COST[t] * (1 if t == "Critter" else n)     # a critter pack counts as one
        if q["foes"] and pts > BUDGET[q["difficulty"]] and q["slug"] != "the-crimson-wyrm":
            warnings.append(f"{q['slug']}: main fight {pts} points > {q['difficulty']} budget {BUDGET[q['difficulty']]}")
        for f in q["flags"]:
            if f not in {w["key"] for w in WORLD_FLAGS}: errors.append(f"{q['slug']}: flag {f} unknown")

    # new creatures live in their habitat places (so the board and encounter tables draw them with their neighbours)
    for c in CREATURES:
        for h in c.get("habitat", []):
            pl = next((p for p in PLACES if p["slug"] == h), None)
            if not pl: errors.append(f"{c['id']}: habitat {h} unknown"); continue
            if pl["region"] != c["region"]: warnings.append(f"{c['id']}: habitat {h} is outside its region")
            if c["id"] not in pl["creatures"]: pl["creatures"].append(c["id"])
    rares = {r["id"]: [c["id"] for c in CREATURES if c.get("rare") and c["region"] == r["id"]] for r in REGIONS}
    contracts.UNIQUE |= {c["id"] for c in CREATURES if c.get("rare") or c["region"] is None}

    # people: every card in a real place, fighting as a real template, in real quests
    tpl_ids = {t["id"] for t in TEMPLATES}
    npc_ids = [n["id"] for n in NPCS]
    if len(set(npc_ids)) != len(npc_ids): errors.append("duplicate NPC ids")
    for n in NPCS:
        if n["region"] not in region_ids: errors.append(f"npc {n['id']}: unknown region")
        if n["place"] not in place_ids: errors.append(f"npc {n['id']}: unknown place {n['place']}")
        elif next(p for p in PLACES if p["slug"] == n["place"])["region"] != n["region"]: errors.append(f"npc {n['id']}: place outside region")
        if n["fights_as"] not in tpl_ids: errors.append(f"npc {n['id']}: template {n['fights_as']} unknown")
        for h in n["hooks"]:
            if h not in quest_ids: errors.append(f"npc {n['id']}: hook {h} unknown")
    # town guides: a real place, and every ruler and keeper is a real person (a new card or an approved NPC card)
    people = set(npc_ids) | {cid for cid, c in existing.items() if c["kind"] == "npc"}
    seen = set()
    for t in SETTLEMENTS:
        if t["place"] not in place_ids: errors.append(f"settlement {t['place']}: unknown place"); continue
        if t["place"] in seen: errors.append(f"settlement {t['place']}: listed twice")
        seen.add(t["place"])
        for who in [t["ruled_by"]] + [sp["keeper"] for sp in t["spots"] if sp["keeper"]]:
            if who not in people: errors.append(f"settlement {t['place']}: {who} has no card")
        if len(t["rumours"]) != 6: errors.append(f"settlement {t['place']}: needs 6 rumours")
    # every card's name joins its place's people list (keeping the names places.py already had)
    for p in PLACES:
        for n in NPCS:
            if n["place"] == p["slug"] and not any(x.startswith(n["name"]) or n["name"].startswith(x) for x in p["npcs"]):
                p["npcs"].append(n["name"])
    for rid in SIGHTS:
        if rid not in region_ids: errors.append(f"sights: unknown region {rid}")

    # every quest is hooked to the place it starts at (places.py lists the original hooks; new quests join here)
    for p in PLACES:
        for q in QUESTS:
            if q["place"] == p["slug"] and q["slug"] not in p["hooks"]:
                p["hooks"].append(q["slug"])

    # pacing: every quest's week sits inside its act; spines exist
    act_weeks = {a["n"]: a["weeks"] for a in ACTS}
    for a in ACTS:
        for sl in a["spine"]:
            if sl not in quest_ids: errors.append(f"act {a['n']} spine: {sl} unknown")
    for q in QUESTS:
        w = q.get("week")
        if w is not None and not (act_weeks[q["act"]]["opens"] <= w <= 52):
            errors.append(f"{q['slug']}: week {w} outside act {q['act']}")
    # events
    for e in EVENTS:
        if e["region"] not in region_ids or e["place"] not in place_ids: errors.append(f"event {e['name']}: unknown region/place")

    # creatures per region (existing cards placed by where they're used)
    by_region = {r["id"]: set() for r in REGIONS}
    for p in PLACES:
        by_region[p["region"]].update(p["creatures"])
    for c in CREATURES:
        if c["region"]:
            by_region[c["region"]].add(c["id"])
    unplaced = sorted(cid for cid, c in existing.items() if c["kind"] == "creature" and not any(cid in s for s in by_region.values()))
    if unplaced: warnings.append(f"existing creatures not placed in any region: {unplaced}")

    def tier(cid): return allc[cid]["gm"]["tier"]
    order = {"Critter": 0, "Minion": 1, "Standard": 2, "Elite": 3, "Boss": 4, "Legendary": 5}
    regions_out = []
    for r in REGIONS:
        cs = sorted(by_region[r["id"]], key=lambda c: (order[tier(c)], allc[c]["name"]))
        regions_out.append({**r, "creatures": [{"id": c, "name": allc[c]["name"], "tier": tier(c), "new": c in new} for c in cs],
                            "places": [p["slug"] for p in PLACES if p["region"] == r["id"]],
                            "quests": [q["slug"] for q in QUESTS if q["region"] == r["id"]]})

    # contract board: every region, goal and difficulty must produce a fight that fits the budget, with no {gaps}
    tiers_of = {cid: c["gm"]["tier"] for cid, c in allc.items() if c["kind"] == "creature"}
    names = {cid: c["name"] for cid, c in allc.items()}
    board_rosters = {}
    for rid, b in contracts.BOARDS.items():
        if rid not in region_ids: errors.append(f"board {rid}: unknown region"); continue
        rc = sorted(by_region[rid])
        ros = contracts.roster(rc, tiers_of)
        fg = contracts.groups(rid, PLACES, rc, tiers_of)
        board_rosters[rid] = fg
        if not (ros["Minion"] or ros["Standard"]): errors.append(f"board {rid}: no minions or standards")
        for n in range(1, 401):
            for size, diff in ((3, "gentle"), (4, "moderate"), (6, "hard")):
                c = contracts.generate(rid, n, 3, size, diff, fg, tiers_of, names)
                pts = sum(contracts.COST[tiers_of[f]] * (1 if tiers_of[f] == "Critter" else k) for f, k in c["foes"])
                if pts > int(contracts.PER_PLAYER[diff] * size): errors.append(f"contract {c['code']}: {pts} points over budget")
                if c["goal"] != "deliver" and not c["foes"]: errors.append(f"contract {c['code']}: no foes")
                if "{" in c["title"] + c["pitch"] + "".join(c["beats"]): errors.append(f"contract {c['code']}: unfilled template")
    board = {"goals": contracts.GOALS, "twists": contracts.GENERIC_TWISTS, "boards": contracts.BOARDS,
             "groups": board_rosters, "tiers": {c: tiers_of[c] for g in board_rosters.values() for grp in g for c in grp}, "unique": sorted(contracts.UNIQUE), "per_player": contracts.PER_PLAYER, "cost": contracts.COST}

    world = {"version": "season-1-draft", "generated": "2026-11-30", "realm": REALM, "factions": FACTIONS,
             "acts": ACTS, "flags": WORLD_FLAGS, "regions": regions_out, "places": PLACES, "quests": QUESTS,
             "creatures": CREATURES, "events": EVENTS, "board": board, "npcs": NPCS,
             "encounters": {"sights": SIGHTS, "rares": rares}, "settlements": SETTLEMENTS}
    (HERE / "world.json").write_text(json.dumps(world, indent=1, ensure_ascii=False), encoding="utf-8")
    (HERE / "world_creatures.json").write_text(json.dumps({"_format": "Same card format as presentation/cards/cards.json. Draft, v0.3 level-1 numbers.", "cards": CREATURES}, indent=1, ensure_ascii=False), encoding="utf-8")
    (ROOT / "supabase" / "world_season1.sql").write_text(sql(world), encoding="utf-8")

    print(f"{len(REGIONS)} regions · {len(PLACES)} places ({sum(not p['existing'] for p in PLACES)} new) · "
          f"{len(QUESTS)} quests ({sum(q['status'] == 'scripted' for q in QUESTS)} scripted, {sum(q['sessions'] for q in QUESTS)} sessions) · "
          f"{len(CREATURES) - len(TEMPLATES)} new creatures + {len(TEMPLATES)} NPC templates · {len(NPCS)} people · {len(SETTLEMENTS)} town guides · {len(WORLD_FLAGS)} counters · {len(EVENTS)} events · {len(contracts.BOARDS)} contract boards")
    for a in ACTS:
        qs = [q for q in QUESTS if q["act"] == a["n"]]
        print(f"  Act {a['n']}: {len(qs)} quests, {sum(q['sessions'] for q in qs)} sessions, weeks {a['weeks']['opens']}-{a['weeks']['target_end']}")
    for w in warnings: print("WARN", w)
    for e in errors: print("ERROR", e)
    return 1 if errors else 0


def q(s):
    return "null" if s is None else "'" + str(s).replace("'", "''") + "'"


def sql(world):
    region_name = {r["id"]: r["name"] for r in world["regions"]}
    out = ["-- EVERBOUND · Season 1 world (Caldreth): places and world counters. Draft 2026-11-30, generated by",
           "-- presentation/world/build_world.py. Paste into Supabase -> SQL Editor -> Run. One transaction.",
           "-- New places load with is_discovered = false: players can't see them until a session result reveals them",
           "-- (staff always can). Existing places keep their text and status; they get new map coordinates and the",
           "-- region name the new map uses (only the Crimson Peaks changes: it was filed under The Northern Ruins).",
           "-- Safe to run again: it upserts by slug and key.", "", "begin;", ""]
    out.append("-- 1. Existing places: move onto the new map (text and status untouched).")
    for p in world["places"]:
        if p["existing"]:
            cx, cy = to_chart(p["x"], p["y"])
            out.append(f"update public.locations set map_x = {cx}, map_y = {cy}, region = {q(region_name[p['region']])} where slug = {q(p['slug'])};")
    out.append("")
    out.append("-- 2. New places.")
    out.append("insert into public.locations (slug, name, region, status, summary, lore, threat, is_discovered, discovered_by, map_x, map_y) values")
    rows = []
    for p in world["places"]:
        if p["existing"]: continue
        rows.append(f"  ({q(p['slug'])}, {q(p['name'])}, {q(region_name[p['region']])}, '{p['status']}', {q(p['summary'])}, {q(p['lore'])}, "
                    f"{q(p['threat'])}, {'true' if p['discovered'] else 'false'}, {q('The Founding Guild' if p['discovered'] else None)}, {', '.join(map(str, to_chart(p['x'], p['y'])))})")
    out.append(",\n".join(rows))
    out.append("on conflict (slug) do update set name = excluded.name, region = excluded.region, summary = excluded.summary,")
    out.append("  lore = excluded.lore, threat = excluded.threat, map_x = excluded.map_x, map_y = excluded.map_y;")
    out.append("")
    out.append("-- 3. New world counters (existing counters keep their current values).")
    out.append("insert into public.world_flags (key, label, value, is_public) values")
    out.append(",\n".join(f"  ({q(f['key'])}, {q(f['label'])}, {f['start']}, {'true' if f['public'] else 'false'})" for f in world["flags"] if not f["existing"]))
    out.append("on conflict (key) do nothing;")
    out += ["", "commit;", ""]
    return "\n".join(out)


if __name__ == "__main__":
    sys.exit(main())
