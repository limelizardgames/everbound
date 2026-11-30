#!/usr/bin/env python3
"""
Everbound combat simulator (playtest balance tool).

Plays the scripted quest encounters thousands of times with real party numbers (EB-01 v0.2,
Gear v0.1, the Combat Guide's four example characters) against creature stat blocks, and
reports how long fights last and how much they hurt. It is an estimate, not the game:
it models attacks, crits, Edge/Strain, the class level-1 Ability Bars, morale, Downed rolls,
Stand Before Me, Wellspring and Breathers, but not movement, terrain, cover or clever play.

Usage:
  python3 combat_sim.py                       # current cards vs the scripted encounters
  python3 combat_sim.py --stats proposed.json # a proposed stat set (same shape as cards' gm block)
  python3 combat_sim.py --levels 1,3,5,8,10   # the budget sweep at other party levels
"""
import argparse, json, random, re, statistics
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
CARDS = ROOT / "cards" / "cards.json"
ATTRS = ["Might", "Grace", "Vigor", "Wits", "Insight", "Presence"]
# Play styles (set by run()):
#  TACTICS: smart enemies. Standards and up go for the most hurt adventurer they can reach half the time,
#           and only half of them obey a Vanguard's Shieldbreak (the rest take Strain instead).
#  TEAM:    a coordinated party. Everyone focuses the enemy that does the most damage for its remaining HP;
#           the Wildstrider Snares that target so the others get Edge; the front line screens the casters
#           (smart enemies reach the most hurt adventurer less often, Stand Before Me is in reach more often);
#           the Luminary Shields an ally at a third of their HP; the Arcanist saves Sigilburst for 3+ foes;
#           a Downed ally gets a draught poured in (a full action) or the Luminary's Rite of Clarity.
MODE = {"tactics": False, "team": False}

# ------------------------------------------------------------------ dice
def d(n, s): return sum(random.randint(1, s) for _ in range(n))
def d20(edge=0):
    a, b = random.randint(1, 20), random.randint(1, 20)
    return max(a, b) if edge > 0 else min(a, b) if edge < 0 else a
def parse_dice(t):
    """'1d6+2' -> (1, 6, 2); '1' -> (0, 0, 1)."""
    t = t.replace("−", "-").replace(" ", "")
    m = re.match(r"(\d+)d(\d+)([+-]\d+)?", t)
    if m: return int(m.group(1)), int(m.group(2)), int(m.group(3) or 0)
    m = re.match(r"([+-]?\d+)", t)
    return (0, 0, int(m.group(1))) if m else (0, 0, 1)
def num(v, default=0):
    m = re.search(r"-?\d+", str(v).replace("−", "-"))
    return int(m.group(0)) if m else default

# ------------------------------------------------------------------ party
def level_numbers(level, gear="typical"):
    """What a character of this level can do. 'typical' gear is one rarity below the best usable."""
    T = 2 if level <= 4 else 3 if level <= 8 else 4
    prim = 4 if level < 4 else 5
    best = 0 if level < 2 else 1 if level < 3 else 2 if level < 5 else 3 if level < 8 else 4   # Common..Legendary usable
    r = max(0, best - 1) if gear == "typical" else best
    to_hit = [0, 1, 1, 2, 2][r]
    steps = [0, 0, 1, 1, 2][r]
    guard_gear = [0, 1, 1, 2, 3][r]
    scale = 0 if level < 5 else 1 if level < 9 else 2       # "+1d6 at L5 and L9" style
    return dict(T=T, prim=prim, to_hit=to_hit, steps=steps, guard_gear=guard_gear, scale=scale)

STEP = {4: 6, 6: 8, 8: 10, 10: 12, 12: 12}
def step_die(s, n):
    bonus = 0
    for _ in range(n):
        if s >= 12: bonus += 2
        else: s = STEP[s]
    return s, bonus

# class, hp at L1 (Combat Guide examples; Shadowblade/Resonant built the same way), hp/level, guard at L1, weapon die
CLASSES = {
    "Vanguard":    dict(hp=29, per=9, guard=16, die=8,  role="tank"),
    "Wildstrider": dict(hp=21, per=6, guard=16, die=8,  role="striker"),
    "Luminary":    dict(hp=21, per=6, guard=14, die=8,  role="healer"),
    "Arcanist":    dict(hp=19, per=5, guard=14, die=8,  role="caster"),
    "Shadowblade": dict(hp=21, per=6, guard=16, die=6,  role="striker"),
    "Resonant":    dict(hp=20, per=5, guard=13, die=6,  role="support"),
}
ORDER = ["Vanguard", "Wildstrider", "Luminary", "Arcanist", "Shadowblade", "Resonant"]

class PC:
    def __init__(self, cls, level, gear):
        c, L = CLASSES[cls], level_numbers(level, gear)
        self.cls, self.level = cls, level
        self.max = c["hp"] + c["per"] * (level - 1) + (L["prim"] - 4 if cls == "Vanguard" else 0)
        self.hp = self.max
        self.guard = c["guard"] + L["guard_gear"]
        self.atk = L["prim"] + L["T"] + L["to_hit"]
        die, extra = step_die(c["die"], L["steps"])
        self.die, self.dmg = die, L["prim"] + extra
        self.dc = 8 + L["T"] + L["prim"]
        self.scale = L["scale"]
        self.rec_die = {"Vanguard": 10, "Arcanist": 6, "Resonant": 6}.get(cls, 8)
        self.rec = level
        self.draught = 1          # every character starts with a Healing Draught on the Plain Belt
        self.reset_fight()
    def reset_fight(self):
        self.down = False; self.out = False; self.succ = 0; self.fail = 0
        self.once = True; self.shielded = False; self.defending = False; self.boost = 0

    @property
    def up(self): return not self.down and not self.out

# ------------------------------------------------------------------ enemies
class Foe:
    def __init__(self, cid, g, party_size, level_add=None):
        self.id = cid; self.tier = g["tier"]
        hp = str(g["hp"]).lower()
        if "x" in hp or "×" in hp or "per" in hp: self.max = num(hp) * party_size
        else: self.max = num(hp, 1)
        self.hp = self.max
        self.guard = int(g["guard"]); self.init = num(g["init"])
        self.res = [num(x) for x in g["resists"]]
        a = g["actions"][0]
        m = re.search(r"([+-]\d+)", a.replace("−", "-"))
        self.atk = int(m.group(1)) if m else 3
        dm = re.search(r"(\d+d\d+(?:[+-]\d+)?|\b\d+\s*(?:damage|acid)\b)", a)
        self.dice = parse_dice(dm.group(1) if dm else "1")
        self.multi = int(g.get("attacks", 1)) if str(g.get("attacks", "1")).isdigit() else 1       # proposed field: attacks per turn
        if str(g.get("attacks", "")) == "half-party": self.multi = max(1, party_size // 2)
        mor = g.get("morale", "Checks").lower()
        self.morale = "fearless" if "fearless" in mor or self.tier in ("Boss", "Legendary") else \
                      "skittish" if "skittish" in mor or self.tier == "Critter" else \
                      "elite" if self.tier == "Elite" or "elite" in mor else "checks"
        self.leader = self.tier in ("Elite", "Boss")
        self.edge = 0; self.strain = 0; self.taunt = False; self.gone = False; self.hurt = False
        self.extra = g.get("extra")                 # proposed signature move: {"kind":"area","dice":"2d6","dc":13,"targets":2}
        self.extra_used = False
        self.hits = 0
    @property
    def alive(self): return not self.gone and self.hp > 0

def load_creatures(path=None):
    cards = json.loads(CARDS.read_text())
    cards = cards["cards"] if isinstance(cards, dict) else cards
    base = {c["id"]: c["gm"] for c in cards if c.get("kind") == "creature"}
    for k, x in CURRENT_EXTRAS.items():
        if k in base: base[k] = {**base[k], "extra": x}
    if path:
        prop = json.loads(Path(path).read_text()) if isinstance(path, str) else path
        if "_tiers" in prop:
            base = {k: apply_tier(g, prop["_tiers"].get(g["tier"])) for k, g in base.items()}
        for k, v in prop.items():
            if k.startswith("_"): continue
            base[k] = {**base.get(k, {}), **v}
    return base

# Signature moves already on the cards that matter to the numbers (both bosses: the half-HP area surge).
CURRENT_EXTRAS = {
    "gallery-gatekeeper-construct": {"dice": "2d6", "dc": 13, "targets": 2},
    "mossback-ferry-beast": {"dice": "2d6", "dc": 13, "targets": 2},
}

def apply_tier(g, t):
    """Move a creature onto a tier template, keeping its personality (its offsets from the old numbers)."""
    if not t: return g
    g = dict(g)
    hp = str(g["hp"])
    if g["tier"] in ("Boss",): g["hp"] = f"{round(num(hp) * t.get('hp_x', 1) + t.get('hp_add', 0))} x players"
    elif g["tier"] != "Legendary": g["hp"] = str(max(1, round(num(hp) * t.get("hp_x", 1) + t.get("hp_add", 0))))
    g["guard"] = int(g["guard"]) + t.get("guard", 0)
    g["actions"] = [bump_action(g["actions"][0], t.get("atk", 0), t.get("dmg", 0))] + g["actions"][1:]
    if t.get("attacks"): g["attacks"] = t["attacks"]
    if t.get("extra") and not g.get("extra"): g["extra"] = t["extra"]
    return g

# ------------------------------------------------------------------ one fight
def attack_roll(bonus, guard, edge):
    r = d20(edge)
    if r == 1: return 0
    if r == 20: return 2
    return 1 if r + bonus >= guard else 0

def harm(pc, n, party, log):
    """Damage a PC, with Stand Before Me from an adjacent Vanguard on a hit that would drop them."""
    if not pc.up: return
    vg = next((p for p in party if p.cls == "Vanguard" and p.up and p is not pc and p.once), None)
    if vg and pc.hp - n <= 0 and random.random() < (0.85 if MODE["team"] else 0.6):
        vg.once = False
        n = max(0, n - (d(1, 8) + 1)); pc = vg
    pc.hp -= n
    if pc.hp <= 0:
        pc.hp = 0
        if not pc.down: log["downs"] += 1
        pc.down = True

def heal(pc, n):
    pc.hp = min(pc.max, pc.hp + n)
    if pc.hp > 0 and pc.down and not pc.out: pc.down = False; pc.succ = pc.fail = 0

def threat(f):
    n, s_, b = f.dice
    return f.multi * (n * (s_ + 1) / 2 + b)

def priority(live):
    """Kill order a coordinated table uses: most damage removed per HP it takes."""
    return max(live, key=lambda f: (threat(f) + (6 if f.extra and not f.extra_used else 0)) / max(1, f.hp))

def pick_target(foes, pc):
    live = [f for f in foes if f.alive]
    if not live: return None
    r = random.random()
    if r < 0.5: return min(live, key=lambda f: f.hp)
    if r < 0.75: return max(live, key=lambda f: (f.leader, f.max))
    return random.choice(live)

def morale(foes, trig, fired):
    if trig in fired: return
    fired.add(trig)
    for f in foes:
        if not f.alive or f.morale == "fearless": continue
        if f.morale == "elite" and trig != "leader": continue
        if f.morale == "skittish": continue
        if d20() + f.res[5] < 12: f.gone = True

def fight(party, foe_list, log, max_rounds=15):
    foes = foe_list
    for p in party: p.reset_fight()
    for p in party:
        if p.hp <= 0: p.down = True
    start = len([f for f in foes if f.morale != "skittish"]) or len(foes)
    fired = set()
    rnd = 0
    while rnd < max_rounds:
        rnd += 1
        # Initiative order is approximated: players then foes in alternation by seat.
        actors = [("pc", p) for p in party] + [("foe", f) for f in foes]
        random.shuffle(actors)
        for side, a in actors:
            if not any(f.alive for f in foes) or not any(p.up for p in party): break
            if side == "pc":
                pc_turn(a, party, foes, log, rnd)
            else:
                foe_turn(a, party, foes, log)
            # morale triggers
            leaders = [f for f in foes if f.leader]
            if leaders and all(f.hp <= 0 for f in leaders): morale(foes, "leader", fired)
            down = len([f for f in foes if not f.alive and f.morale != "skittish"])
            if start >= 2 and down * 2 >= start: morale(foes, "half", fired)
            for f in foes:
                if f.alive and f.morale == "checks" and f.hp <= f.max // 4 and len([x for x in foes if x.alive]) == 1:
                    morale(foes, f"quarter-{id(f)}", fired)
                if f.alive and f.morale == "skittish" and f.hurt: f.gone = True
        for f in foes: f.strain = max(0, f.strain - 1)
        if not any(f.alive for f in foes) or not any(p.up for p in party): break
    for f in foes:
        if f.hp <= 0:
            log.setdefault("kills", []).append((f.tier, f.hits))
    log["rounds"].append(rnd)
    log["tpk"] += 0 if any(p.up for p in party) else 1
    return rnd

def pc_turn(pc, party, foes, log, rnd):
    if pc.out: return
    if pc.down:
        r = d20()
        if r >= 10: pc.succ += 1
        else: pc.fail += 1
        if pc.succ >= 3: pc.out = True      # stable but out of this fight
        if pc.fail >= 3: pc.out = True; log["fallen"] += 1
        return
    live = [f for f in foes if f.alive]
    if not live: return
    pc.defending = False
    if pc.cls == "Luminary":
        for p in party: p.shielded = False
    if pc.draught and pc.hp < pc.max * 0.4:          # quick action: drink, then still act
        pc.draught -= 1; heal(pc, d(2, 4) + 2)
    team = MODE["team"]
    # Class choices
    if pc.cls == "Luminary":
        hurt = [p for p in party if (p.down and not p.out) or (p.up and p.hp < p.max * 0.35)]
        if pc.once and hurt:
            pc.once = False
            heal(min(hurt, key=lambda p: p.hp), d(1 + pc.scale, 8) + pc.dmg); return
    if pc.cls == "Arcanist" and pc.once and len(live) >= 3:
        pc.once = False
        for f in random.sample(live, min(3, len(live))):
            n = d(2 + pc.scale, 6)
            if d20() + f.res[1] >= pc.dc: n //= 2
            hit_foe(f, n)
        return
    if pc.cls == "Wildstrider" and pc.once and any(f.tier in ("Standard", "Elite", "Boss") for f in live):
        pc.once = False
        f = priority(live) if team else max(live, key=lambda f: f.max)
        if d20() + f.res[1] < pc.dc: f.edge_against = rnd
        return
    if team:
        downed = [p for p in party if p.down and not p.out]
        if downed:
            who = downed[0]
            if who.draught or pc.draught:              # pour a draught into a Downed ally: full action
                if who.draught: who.draught -= 1
                else: pc.draught -= 1
                heal(who, d(2, 4) + 2); return
            if pc.cls == "Luminary":                   # Rite of Clarity: stabilize, no roll
                who.out = True; who.succ = 3; return
    if team and pc.cls == "Luminary":
        hurt = [p for p in party if p.up and p is not pc and p.hp < p.max * 0.35]
        if hurt:
            min(hurt, key=lambda p: p.hp / p.max).shielded = True; return
    t = priority(live) if team else pick_target(foes, pc)
    edge = 1 if getattr(t, "edge_against", -9) in (rnd, rnd - 1) else 0
    if pc.cls == "Resonant":
        if d20() + t.res[5] < pc.dc:
            hit_foe(t, d(1, 6)); t.strain = 2
        return
    bonus = d(1, 4) if pc.boost else 0
    pc.boost = 0
    hit = attack_roll(pc.atk + bonus, t.guard, edge)
    if hit:
        n = d(hit, pc.die) + pc.dmg
        if pc.cls == "Shadowblade" and random.random() < 0.75: n += d(hit * (1 + pc.scale), 6)
        hit_foe(t, n)
        if pc.cls == "Vanguard" and t.alive: t.taunt = True

def hit_foe(f, n):
    f.hp -= n; f.hurt = True; f.hits += 1
    if f.hp <= 0: f.hp = 0

def foe_turn(f, party, foes, log):
    if not f.alive: return
    up = [p for p in party if p.up]
    if not up: return
    if f.extra and not f.extra_used and (f.hp <= f.max // 2 or f.extra.get("when") == "open"):
        f.extra_used = True
        x = f.extra
        n, s, b = parse_dice(x["dice"])
        for p in random.sample(up, min(x.get("targets", 2), len(up))):
            dmg = d(n, s) + b
            if d20() + 2 >= x.get("dc", 13): dmg //= 2
            harm(p, dmg, party, log)
        return
    for _ in range(f.multi):
        up = [p for p in party if p.up]
        if not up: return
        vg = next((p for p in up if p.cls == "Vanguard"), None)
        smart = MODE["tactics"] and f.tier in ("Standard", "Elite", "Boss")
        obey = 0.5 if smart else 0.7
        if f.taunt and vg and random.random() < obey: tgt, strain = vg, 0
        elif smart and random.random() < (0.3 if MODE["team"] else 0.5):
            tgt = min(up, key=lambda p: (p.hp, p.guard)); strain = 1 if f.taunt and tgt is not vg else 0
        elif vg and random.random() < 0.4: tgt, strain = vg, 0
        else:
            tgt = random.choice(up); strain = 1 if f.taunt and tgt is not vg else 0
        if f.strain: strain = 1
        guard = tgt.guard + (2 if tgt.shielded else 0) + (2 if tgt.defending else 0)
        hit = attack_roll(f.atk, guard, -1 if strain else f.edge)
        if hit:
            n, s, b = f.dice
            harm(tgt, d(n * hit, s) + b if s else b, party, log)
    f.taunt = False; f.edge = 0

# ------------------------------------------------------------------ scenarios
def run(scn, creatures, n=3000, level=1, size=4, gear="typical", breather=True, seed=1, tactics=False, team=False):
    """scn = list of fights; each fight is a list of (creature id, count)."""
    random.seed(seed)
    MODE["tactics"], MODE["team"] = tactics, team
    out = []
    for _ in range(n):
        party = [PC(ORDER[i % 6], level, gear) for i in range(size)]
        total = sum(p.max for p in party)
        res = []
        for fi, fl in enumerate(scn):
            log = dict(rounds=[], downs=0, fallen=0, tpk=0)
            hp0 = sum(p.hp for p in party)
            foes = [Foe(cid, creatures[cid], size) for cid, k in fl for _ in range(k)]
            fight(party, foes, log)
            lost = hp0 - sum(p.hp for p in party)
            res.append(dict(rounds=log["rounds"][0], lost=lost / total, downs=log["downs"], fallen=log["fallen"], tpk=log["tpk"], kills=log.get("kills", [])))
            for p in party:
                if p.out or p.down: p.down = False; p.out = False; p.hp = max(p.hp, 1)
            if breather and fi < len(scn) - 1:
                for p in party:
                    while p.rec and p.hp < p.max - p.rec_die / 2:
                        p.rec -= 1; heal(p, d(1, p.rec_die) + 1)
        out.append(res)
    return out

def summarize(out, i):
    rows = [r[i] for r in out]
    rounds = [r["rounds"] for r in rows]
    return dict(
        rounds=statistics.mean(rounds),
        r_le2=sum(1 for x in rounds if x <= 2) / len(rows),
        lost=statistics.mean(r["lost"] for r in rows),
        anydown=sum(1 for r in rows if r["downs"]) / len(rows),
        fallen=sum(1 for r in rows if r["fallen"]) / len(rows),
        tpk=sum(r["tpk"] for r in rows) / len(rows),
        kills=kill_stats([k for r in rows for k in r["kills"]]),
    )

def kill_stats(ks):
    out = {}
    for tier in ("Critter", "Minion", "Standard", "Elite", "Boss"):
        h = [n for t, n in ks if t == tier]
        if h: out[tier] = dict(hits=statistics.mean(h), one=sum(1 for n in h if n <= 1) / len(h))
    return out

SCRIPTS = {
    "Missing Caravan: burned bridge (gentle, 4 pts)": [[("bandit", 2), ("bandit-archer", 2)], [("rusk", 1), ("bandit", 2), ("bandit-archer", 1)]],
    "Ash on the Campsites (routine, 5 pts)": [[("cinder-snout", 1), ("soot-jackal", 3)]],
    "Whispers: the voices (2 bats + wraith)": [[("bellwing-bat", 2), ("whisperstone-echo-wraith", 1)]],
    "Whispers: optional finale (gatekeeper)": [[("gallery-gatekeeper-construct", 1)]],
}

def budget_fights():
    """Budget fights for 4 players (gentle 4, routine 8, hard 10 points; the old hard 12 for comparison), at most one active enemy per adventurer plus one."""
    return {
        "gentle 4: 4 minions": [("bandit", 4)],
        "gentle 4: 2 standards": [("roadside-skeleton", 2)],
        "routine 8: elite + 4 minions": [("rusk", 1), ("bandit", 4)],
        "routine 8: 4 standards": [("frost-touched-ghoul", 4)],
        "routine 8: 2 elites": [("thorncrown-stag", 1), ("charcoal-prowler", 1)],
        "routine 8: boss alone": [("gallery-gatekeeper-construct", 1)],
        "hard 10: elite + 3 standards": [("rusk", 1), ("cinder-snout", 2), ("frost-touched-ghoul", 1)],
        "hard 10: 2 elites + 1 standard": [("thorncrown-stag", 1), ("rubblemaw-mole", 1), ("cinder-snout", 1)],
        "hard 10: boss + 1 standard": [("gallery-gatekeeper-construct", 1), ("whisperstone-echo-wraith", 1)],
        "hard 10: elite + 2 std + 2 minions": [("rusk", 1), ("cinder-snout", 2), ("bandit", 2)],
        "old hard 12: elite + 4 standards": [("rusk", 1), ("cinder-snout", 2), ("frost-touched-ghoul", 2)],
    }

def fmt(s):
    k = " ".join(f"{t[:3]} {v['hits']:.1f}h/{v['one']:.0%}1h" for t, v in s["kills"].items())
    return f"{s['rounds']:4.1f} rds | ≤2 rds {s['r_le2']:4.0%} | HP lost {s['lost']:4.0%} | someone Downed {s['anydown']:4.0%} | Fallen {s['fallen']:4.0%} | wipe {s['tpk']:4.1%} | {k}"

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--stats"); ap.add_argument("--levels", default="1"); ap.add_argument("--size", type=int, default=4)
    ap.add_argument("--n", type=int, default=3000); ap.add_argument("--gear", default="typical"); ap.add_argument("--json")
    a = ap.parse_args()
    cr = load_creatures(a.stats)
    result = {}
    for lv in [int(x) for x in a.levels.split(",")]:
        if lv == 1:
            print(f"\n== Quest scripts, {a.size} level-1 adventurers ==")
            for name, scn in SCRIPTS.items():
                out = run(scn, cr, a.n, 1, a.size, a.gear)
                for i in range(len(scn)):
                    s = summarize(out, i); result[f"L1 {name} #{i+1}"] = s
                    print(f"  {name} fight {i+1}: {fmt(s)}")
        print(f"\n== Budget fights, {a.size} level-{lv} adventurers, {a.gear} gear ==")
        for name, fl in budget_fights().items():
            fl2 = [(cid, k) for cid, k in fl]
            out = run([fl2], scaled(cr, lv, a.stats), a.n, lv, a.size, a.gear)
            s = summarize(out, 0); result[f"L{lv} {name}"] = s
            print(f"  {name:45} {fmt(s)}")
    if a.json: Path(a.json).write_text(json.dumps(result, indent=1))

def scaled(cr, lv, proposed):
    """Apply a level-scaling rule to every creature. Current rule (Bestiary v0.1) or the proposed table."""
    if lv == 1: return cr
    out = {}
    for k, g in cr.items():
        g = dict(g)
        prop = (json.loads(Path(proposed).read_text()) if isinstance(proposed, str) else proposed) if proposed else {}
        if "_scaling" in prop:
            out[k] = apply_scaling(g, lv, prop["_scaling"]); continue
        # Bestiary v0.1: HP per level above 1 (Minion +1, Standard +3, Elite +5, Boss +2/adv), +1 atk/dmg at L3+; Guard unchanged.
        if g["tier"] == "Critter": out[k] = g; continue
        per = {"Minion": 1, "Standard": 3, "Elite": 5}.get(g["tier"], 0)
        hp = str(g["hp"])
        if g["tier"] == "Boss": g["hp"] = f"{num(hp) + 2 * (lv - 1)} x players"
        else: g["hp"] = str(num(hp) + per * (lv - 1))
        if lv >= 3:
            g["actions"] = [bump_action(g["actions"][0], 1, 1)] + g["actions"][1:]
        out[k] = g
    return out

def bump_action(a, atk, dmg):
    a = re.sub(r"([+-]\d+)", lambda m: f"{int(m.group(1)) + atk:+d}", a.replace("−", "-"), count=1)
    def dfix(m):
        b = int(m.group(2) or 0) + dmg
        return f"{m.group(1)}{b:+d}" if b else m.group(1)
    return re.sub(r"(\d+d\d+)([+-]\d+)?", dfix, a, count=1)

def apply_scaling(g, lv, sc):
    t = sc.get(g["tier"]) if g["tier"] != "Critter" else None
    if not t: return g
    g = dict(g); k = lv - 1
    hp = str(g["hp"])
    per = t.get("hp", 0) * k
    if g["tier"] == "Boss": g["hp"] = f"{round(num(hp) * (1 + t.get('hp_pct', 0) * k)) + per} x players"
    else: g["hp"] = str(round(num(hp) * (1 + t.get("hp_pct", 0) * k)) + per)
    g["guard"] = int(g["guard"]) + int(k * t.get("guard", 0))
    g["actions"] = [bump_action(g["actions"][0], int(k * t.get("atk", 0)), int(k * t.get("dmg", 0)))] + g["actions"][1:]
    for at, n in sorted((int(a), b) for a, b in t.get("attacks_at", {}).items()):
        if lv >= at: g["attacks"] = max(int(g.get("attacks", 1)), n)
    if g.get("extra") and t.get("extra_dmg"):
        x = dict(g["extra"]); n_, s_, b_ = parse_dice(x["dice"]); x["dice"] = f"{n_}d{s_}{b_ + int(k * t['extra_dmg']):+d}"; x["dc"] = x.get("dc", 13) + int(k * t.get("atk", 0)); g["extra"] = x
    return g

if __name__ == "__main__":
    main()
