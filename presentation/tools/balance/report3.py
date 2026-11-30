#!/usr/bin/env python3
"""proposal_v0.3.json vs current cards, with enemy tactics, for a coordinated (team) and a plain party. Writes results_v0.3.json."""
import json, sys, statistics as st
from multiprocessing import Pool
from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE))
import combat_sim as c
PROP = json.loads((HERE / "proposal_v0.3.json").read_text())
N = 1500
F = {k: v for k, v in c.budget_fights().items() if not k.startswith("old") and "boss + 1" not in k}
F["hard 10: boss + 2 minions"] = [("gallery-gatekeeper-construct", 1), ("bellwing-bat", 2)]
SIZES = {
 3: {"gentle": [("bandit", 3)], "routine": [("rusk", 1), ("bandit", 2)], "hard": [("rusk", 1), ("cinder-snout", 1), ("bandit", 1)], "boss alone": [("gallery-gatekeeper-construct", 1)]},
 5: {"gentle": [("bandit", 3), ("roadside-skeleton", 1)], "routine": [("rusk", 1), ("cinder-snout", 1), ("bandit", 4)], "hard": [("rusk", 1), ("cinder-snout", 2), ("bandit", 2), ("roadside-skeleton", 1)], "boss alone": [("gallery-gatekeeper-construct", 1)]},
 6: {"gentle": [("bandit", 4), ("roadside-skeleton", 1)], "routine": [("rusk", 1), ("cinder-snout", 2), ("bandit", 4)], "hard": [("rusk", 1), ("thorncrown-stag", 1), ("cinder-snout", 2), ("bandit", 2)], "boss alone": [("gallery-gatekeeper-construct", 1)]},
}
def band(n): return "boss" if "boss alone" in n else n.split()[0]
def cr(w, lv):
    p = PROP if w == "new" else None
    return c.scaled(c.load_creatures(p), lv, p)
def job(a):
    kind, w, lv, size, team, name, scn = a
    out = c.run(scn, cr(w, lv), N, lv, size, tactics=(w == "new"), team=team)
    return dict(kind=kind, w=w, lv=lv, size=size, team=team, name=name, s=[c.summarize(out, i) for i in range(len(scn))])
if __name__ == "__main__":
    J = [("budget", w, lv, 4, tm, n, [fl]) for w in ("cur", "new") for lv in (1, 3, 5, 8, 10) for tm in (True, False) for n, fl in F.items()]
    J += [("size", "new", 1, s, tm, n, [fl]) for s, d in SIZES.items() for tm in (True, False) for n, fl in d.items()]
    J += [("script", w, 1, 4, tm, n, scn) for w in ("cur", "new") for tm in (True, False) for n, scn in c.SCRIPTS.items()]
    with Pool(2) as p: R = p.map(job, J, chunksize=3)
    (HERE / "results_v0.3.json").write_text(json.dumps(R, indent=0))
    agg = {}
    for r in R:
        if r["kind"] == "budget": agg.setdefault((r["w"], r["lv"], r["team"], band(r["name"])), []).append(r["s"][0])
    for (w, lv, tm, b), ss in sorted(agg.items()):
        m = lambda k: st.mean(x[k] for x in ss)
        print(f"{w} L{lv:<2} {'TEAM ' if tm else 'plain'} {b:8} {m('rounds'):.1f}r lost {m('lost'):4.0%} down {m('anydown'):4.0%} fallen {m('fallen'):4.0%} wipe {m('tpk'):5.1%}")
    for r in R:
        if r["kind"] != "budget":
            for i, s in enumerate(r["s"]):
                print(f"{r['kind']} {r['w']} {r['size']}p {'TEAM ' if r['team'] else 'plain'} {r['name'][:38]:38} #{i+1} {s['rounds']:.1f}r lost {s['lost']:4.0%} down {s['anydown']:4.0%} wipe {s['tpk']:5.1%} min1hit {s['kills'].get('Minion', {}).get('one', 0):.0%}")
