#!/usr/bin/env python3
"""
Turn a balance proposal (proposal_v0.2.json) into proposed stat blocks for every creature card.
Writes proposed_creatures.json and prints a Markdown table. It does NOT change cards.json:
the cards are owner-approved, so the proposal is applied only after the owner signs off.
"""
import json, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import combat_sim as c

def bump_dcs(text, n):
    return re.sub(r"\bvs (\d+)\b", lambda m: f"vs {int(m.group(1)) + n}", text) if n else text

def propose(prop):
    cards = json.loads(c.CARDS.read_text()); cards = cards["cards"] if isinstance(cards, dict) else cards
    out = {}
    for card in cards:
        if card.get("kind") != "creature": continue
        g = card["gm"]; t = prop["_tiers"].get(g["tier"])
        if not t:
            out[card["id"]] = {"name": card["name"], "tier": g["tier"], "changed": False, "gm": g}; continue
        new = c.apply_tier(dict(g), t)
        dc = 1 if g["tier"] in ("Standard", "Elite", "Boss") else 0
        new["actions"] = [new["actions"][0]] + [bump_dcs(a, dc) for a in g["actions"][1:]]
        new["traits"] = [bump_dcs(x, dc) for x in g["traits"]]
        if g["tier"] == "Boss":
            new["actions"] = [new["actions"][0].rstrip(".") + ". Attacks once per two adventurers each turn (3: one, 4–5: two, 6: three)."] + new["actions"][1:]
        new.pop("extra", None)
        out[card["id"]] = {"name": card["name"], "tier": g["tier"], "changed": True, "gm": new, "old": g}
    return out

def atk_dmg(a):
    a = a.replace("−", "-")
    m = re.search(r"([+-]\d+)", a); d = re.search(r"(\d+d\d+(?:[+-]\d+)?|\b\d+ (?:damage|acid)\b)", a)
    return (m.group(1) if m else "?"), (d.group(1) if d else "?")

def table(out):
    rows = ["| Creature | Tier | HP | Guard | Attack | Damage |", "|---|---|---|---|---|---|"]
    order = {"Critter": 0, "Minion": 1, "Standard": 2, "Elite": 3, "Boss": 4, "Legendary": 5}
    for k, v in sorted(out.items(), key=lambda kv: (order.get(kv[1]["tier"], 9), kv[1]["name"])):
        if not v["changed"]: continue
        o, n = v["old"], v["gm"]
        oa, od = atk_dmg(o["actions"][0]); na, nd = atk_dmg(n["actions"][0])
        hp_o, hp_n = str(o["hp"]).replace(" x players", " ×adv").replace(" × players", " ×adv"), str(n["hp"]).replace(" x players", " ×adv")
        rows.append(f"| {v['name']} | {v['tier']} | {hp_o} → **{hp_n}** | {o['guard']} → **{n['guard']}** | {oa} → **{na}** | {od} → **{nd}** |")
    return "\n".join(rows)

if __name__ == "__main__":
    prop = json.loads((HERE / "proposal_v0.2.json").read_text())
    out = propose(prop)
    (HERE / "proposed_creatures.json").write_text(json.dumps(out, indent=1, ensure_ascii=False))
    print(table(out))
