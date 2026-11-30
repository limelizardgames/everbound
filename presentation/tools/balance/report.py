#!/usr/bin/env python3
"""Current cards vs proposal_v0.2.json: the numbers behind the balance proposal. Writes results.json."""
import json, sys, statistics
from multiprocessing import Pool
from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE))
import combat_sim as c
PROP = json.loads((HERE / "proposal_v0.2.json").read_text())
N = 2000
SIZES = {
 3: {"gentle": [("bandit", 3)], "routine": [("rusk", 1), ("bandit", 2)], "hard": [("rusk", 1), ("cinder-snout", 1), ("bandit", 1)], "boss": [("gallery-gatekeeper-construct", 1)]},
 5: {"gentle": [("bandit", 3), ("roadside-skeleton", 1)], "routine": [("rusk", 1), ("cinder-snout", 1), ("bandit", 4)], "hard": [("rusk", 1), ("cinder-snout", 2), ("bandit", 2), ("roadside-skeleton", 1)], "boss": [("gallery-gatekeeper-construct", 1)]},
 6: {"gentle": [("bandit", 4), ("roadside-skeleton", 1)], "routine": [("rusk", 1), ("cinder-snout", 2), ("bandit", 4)], "hard": [("rusk", 1), ("thorncrown-stag", 1), ("cinder-snout", 2), ("bandit", 3)], "boss": [("gallery-gatekeeper-construct", 1)]},
}
def cr(which, lv):
    p = PROP if which == "new" else None
    return c.scaled(c.load_creatures(p), lv, p)
def j_budget(a):
    w, lv, name, fl = a
    return ("budget", w, lv, 4, name, c.summarize(c.run([fl], cr(w, lv), N, lv, 4), 0))
def j_size(a):
    w, size, name, fl = a
    return ("size", w, 1, size, name, c.summarize(c.run([fl], cr(w, 1), N, 1, size), 0))
def j_script(a):
    w, size, name, scn = a
    out = c.run(scn, cr(w, 1), N, 1, size)
    return ("script", w, 1, size, name, [c.summarize(out, i) for i in range(len(scn))])
def job(a): return {"b": j_budget, "s": j_size, "q": j_script}[a[0]](a[1:])
if __name__ == "__main__":
    jobs = [("b", w, lv, n, fl) for w in ("cur", "new") for lv in (1, 3, 5, 8, 10) for n, fl in c.budget_fights().items()]
    jobs += [("s", w, s, n, fl) for w in ("cur", "new") for s, d in SIZES.items() for n, fl in d.items()]
    jobs += [("q", w, s, n, scn) for w in ("cur", "new") for s in (4,) for n, scn in c.SCRIPTS.items()]
    with Pool(2) as p: res = p.map(job, jobs, chunksize=3)
    (HERE / "results.json").write_text(json.dumps(res, indent=0))
    print(len(res), "results")
