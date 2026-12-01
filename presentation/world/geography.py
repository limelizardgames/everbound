#!/usr/bin/env python3
"""Caldreth's geography as one shared source: for painting the world map and every place picture so they agree.

    python3 presentation/world/geography.py                 # after build_world.py (and draw_map.py if the land moved)
    python3 presentation/world/geography.py locate 41 63    # what is at map point x=41%, y=63%? (for new places)

Reads the same land, rivers, roads and terrain that draw_map.py draws, plus world.json, and writes:
  presentation/world/geography.json          coordinates, scale, regions, rivers, roads, terrain, and the travel network
  presentation/world/place_briefs.md         one setting brief per place: terrain, water, roads, neighbours, horizon
  presentation/world/map/caldreth_plate.png  3200 x 1800 painting plate: land, water, terrain, roads; no text, no places
  presentation/world/map/caldreth_plate_3x2.png  the same plate centred in a 3:2 frame, for image tools that only do 3:2
  presentation/world/map/caldreth_guide.jpg  the plate with every place, name and a 5% grid, for checking a painting

Map space: x and y are map units (data/frame.py): 4 leagues each way, north up. The chart shows -12 to 112 on both
axes (496 leagues across, 16:9), which takes in the Sunscour Expanse and the Galeward Spires. A road day is 20 leagues; an off-road
day is 12; marsh, forest, snow and mountain days are 8; a day under sail is 25.
"""
import io, json, math, re, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT_DIR = HERE.parents[1]
sys.path.insert(0, str(HERE))
import draw_map as dm  # noqa: E402  (same geometry the atlas uses)
from shapely.geometry import LineString, Point  # noqa: E402
from shapely.ops import unary_union  # noqa: E402

W, H = dm.W, dm.H                  # 1600 x 900 drawing units
from frame import X0, Y0, SPAN, LEAGUES_PER_UNIT  # noqa: E402
LEAGUES_ACROSS = SPAN * LEAGUES_PER_UNIT
LPU = LEAGUES_ACROSS / W           # leagues per drawing unit (4 leagues per 16 units = 1 % of width)
DAY = {"road": 20, "open": 12, "rough": 8, "sail": 25}

RIVER_NAMES = {  # all five approved by the owner, 2026-11-30 (EB-12)
    "aldwen": "the River Aldwen", "rime": "the Rimewater", "silverrun": "the Silverrun",
    "ironwater": "the Ironwater", "hollow": "the Hollowbrook",
}
TERRAIN = [  # (kind, list of (cx, cy, sx, sy)) from draw_map's glyph areas; a point is "in" within 1.2 spreads
    ("mountains", [(m[0], m[1], m[2], m[3]) for m in dm.MOUNTAINS if m[6] in ("grey", "red")]),
    ("ash peaks", [(m[0], m[1], m[2], m[3]) for m in dm.MOUNTAINS if m[6] == "ash"]),
    ("hills", [(m[0], m[1], m[2], m[3]) for m in dm.MOUNTAINS if m[6] == "hill"]),
    ("forest", [a[:4] for a in dm.FOREST_AREAS]),
    ("pine woods", [a[:4] for a in dm.PINES]),
    ("marsh", [a[:4] for a in dm.MARSH_AREAS]),
    ("snowfields", [a[:4] for a in dm.SNOW_AREAS]),
    ("farmland", [a[:4] for a in dm.FIELDS]),
    ("dunes", [a[:4] for a in dm.DUNE_AREAS]),
    ("steppe grass", [a[:4] for a in dm.STEPPE_AREAS]),
]
ROUGH = {"mountains", "ash peaks", "forest", "pine woods", "marsh", "snowfields", "dunes"}
# (sea stacks on the Galeward islands are "mountains" too)
RANGES = [  # named horizon features (percent centre, name, farthest it can be seen in leagues)
    ((82, 8), "the Crimson Peaks", 110), ((82, 52), "the Greyridge", 90), ((95, 76), "Mount Kharrow's smoking cone", 110),
    ((42, 20), "the Frostmarch snowfields", 45), ((20, 30), "the Thornwood's dark canopy", 40), ((52.8, 51), "the High Mere", 20),
    ((88, 107), "the red dunes of the deep Sunscour", 45), ((-2, -4), "the sea stacks of the Hundred Winds", 50),
]
UNDERDEEP_ENTRANCE = (82, 52)  # the Underdeep places sit in an inset on the atlas; really they're beneath the Greyridge
INSET = {"underdeep"}   # drawn in an inset on the atlas; really beneath the Greyridge

PLACES = dm.PLACES
REG = dm.REGIONS
LAND, MAIN, MERE = dm.land_geometry()
REGIONS = dm.region_geometry(LAND)
COAST = unary_union([MAIN.exterior, LAND.difference(MAIN.buffer(1)).boundary])   # real shores, not the chart's edge
RIVERS = {k: LineString([dm.P(*p) for p in pts]) for k, pts in dm.RIVERS.items()}
ROADS = {k: LineString([dm.P(*p) for p in pts]) for k, pts in dm.ROADS.items()}


def pct(X, Y): return (round(X * SPAN / W + X0, 2), round(Y * SPAN / H + Y0, 2))   # drawing units -> map units
def leagues(a, b): return math.hypot(a[0] - b[0], a[1] - b[1]) * LPU   # a, b in drawing units


def compass(a, b):
    ang = math.degrees(math.atan2(-(b[1] - a[1]), b[0] - a[0])) % 360   # 0 = east, counter-clockwise; y grows south
    names = ["east", "north-east", "north", "north-west", "west", "south-west", "south", "south-east"]
    return names[int(((ang + 22.5) % 360) // 45)]


def terrain_at(x, y):
    """Terrain kinds at a percent point, strongest first."""
    out = []
    for kind, areas in TERRAIN:
        best = min((((x - cx) / max(sx, .5)) ** 2 + ((y - cy) / max(sy, .5)) ** 2) for cx, cy, sx, sy in areas)
        if best <= 1.44:
            out.append((best, kind))
    return [k for _, k in sorted(out)]


def region_at(X, Y):
    pt = Point(X, Y)
    for rid, g in REGIONS.items():
        if not g.is_empty and g.contains(pt):
            return rid
    return None


def describe_point(x, y):
    X, Y = dm.P(x, y); pt = Point(X, Y)
    on_land = LAND.contains(pt)
    coast = LAND.exterior if hasattr(LAND, "exterior") else LAND.boundary
    d_coast = pt.distance(COAST) * LPU
    river = min(((pt.distance(g) * LPU, k) for k, g in RIVERS.items()))
    road = min(((pt.distance(g) * LPU, k) for k, g in ROADS.items()))
    near = sorted(((leagues((X, Y), dm.P(p["x"], p["y"])), p) for p in PLACES if p["region"] not in INSET), key=lambda t: t[0])[:4]
    return {
        "x": x, "y": y, "on_land": on_land, "region": region_at(X, Y), "terrain": terrain_at(x, y) or ["open country"],
        "coast_leagues": round(d_coast, 1), "on_mere": MERE.contains(pt),
        "river": {"name": RIVER_NAMES[river[1]], "leagues": round(river[0], 1)},
        "road": {"name": road[1], "leagues": round(road[0], 1)},
        "roads_here": sorted(k for k, g in ROADS.items() if pt.distance(g) * LPU <= 3),
        "nearest": [{"slug": p["slug"], "name": p["name"], "leagues": round(d), "direction": compass((X, Y), dm.P(p["x"], p["y"]))} for d, p in near],
    }


# ---------------------------------------------------------------- travel network
SEA_ROUTES = [  # (from, to, name): the regular sailings this season
    ("whitethorn-hall", "gullstair-landing", "the Hoarwater crossing"),
    ("port-saltmere", "gullstair-landing", "the Western Deep passage"),
    ("port-saltmere", "the-reefward", "the Saltreach ferry"),
]


def travel_graph():
    """Places joined along the roads (through road junctions), plus off-road tracks to their two closest
    neighbours, plus the regular sailings. Junctions are nodes named junction:<x>,<y>."""
    nodes = {p["slug"]: dm.P(p["x"], p["y"]) for p in PLACES if p["region"] not in INSET}
    edges = {}

    def add(a, b, lg, kind, via):
        key = tuple(sorted((a, b)))
        days = lg / DAY[kind]
        if key not in edges or edges[key]["days"] > days:
            edges[key] = {"a": key[0], "b": key[1], "leagues": round(lg), "days": round(days, 2), "kind": kind, "via": via}

    def jid(pt):
        u = pct(*pt)
        return f"junction:{u[0]:g},{u[1]:g}"

    # roads: every vertex and every place within 3 leagues, in order along the road; shared vertices are junctions
    for name, line in ROADS.items():
        stops = [(line.project(Point(c)), jid(c)) for c in line.coords]
        stops += [(line.project(Point(xy)), s) for s, xy in nodes.items() if line.distance(Point(xy)) * LPU <= 3]
        stops.sort(key=lambda t: t[0])
        for (d1, a), (d2, b) in zip(stops, stops[1:]):
            if a != b:
                add(a, b, (d2 - d1) * LPU, "road", name)
    # tracks: everyone to their two nearest places; by boat if the line crosses open water, slower over rough ground
    for s, xy in nodes.items():
        near = sorted(((leagues(xy, o), t) for t, o in nodes.items() if t != s), key=lambda q: q[0])[:2]
        for lg, t in near:
            line = LineString([xy, nodes[t]])
            if (line.length - line.intersection(LAND).length) * LPU > 8:
                add(s, t, lg, "sail", "by boat")
                continue
            mid = pct((xy[0] + nodes[t][0]) / 2, (xy[1] + nodes[t][1]) / 2)
            rough = bool(set(terrain_at(*mid)) & ROUGH)
            add(s, t, lg * 1.15, "rough" if rough else "open", "cross-country")
    for a, b, name in SEA_ROUTES:
        add(a, b, leagues(nodes[a], nodes[b]) * 1.3, "sail", name)
    return nodes, list(edges.values())


def shortest(nodes, edges, src):
    adj = {}
    for e in edges:
        adj.setdefault(e["a"], []); adj.setdefault(e["b"], [])
        adj[e["a"]].append((e["b"], e)); adj[e["b"]].append((e["a"], e))
    import heapq
    best = {src: (0.0, [])}; q = [(0.0, src)]
    while q:
        d, s = heapq.heappop(q)
        if d > best[s][0]: continue
        for t, e in adj[s]:
            nd = d + e["days"]
            if t not in best or nd < best[t][0] - 1e-9:
                best[t] = (nd, best[s][1] + [e]); heapq.heappush(q, (nd, t))
    return best


# ---------------------------------------------------------------- outputs
def geography_json(nodes, edges):
    simp = lambda g, t=2.0: [[pct(*c) for c in (poly.exterior.coords)] for poly in (g.geoms if hasattr(g, "geoms") else [g]) if not poly.is_empty]
    return {
        "about": "Caldreth geography in map units (4 leagues each, north up; the chart shows -12 to 112 on both axes). Generated by presentation/world/geography.py; don't edit.",
        "scale": {"leagues_per_unit": LEAGUES_PER_UNIT, "chart": {"from": X0, "to": X0 + SPAN}, "leagues_across": LEAGUES_ACROSS, "leagues_per_day": DAY},
        "seas": {"north": "the Hoarwater", "west": "the Western Deep", "south": "the Saltreach", "east": "the Dawnward Sea"},
        "coast": simp(MAIN.simplify(2)),
        "islands": {k: [[pct(*dm.P(*p)) for p in poly] for poly in v] for k, v in dm.ISLANDS.items()},
        "high_mere": [pct(*dm.P(*p)) for p in dm.MERE],
        "regions": {rid: {"name": REG[rid]["name"], "outline": simp(g.simplify(4))} for rid, g in REGIONS.items() if not g.is_empty},
        "rivers": {RIVER_NAMES[k]: [list(p) for p in v] for k, v in dm.RIVERS.items()},
        "roads": {k: [list(p) for p in v] for k, v in dm.ROADS.items()},
        "terrain": {kind: [{"x": a[0], "y": a[1], "spread_x": a[2], "spread_y": a[3]} for a in areas] for kind, areas in TERRAIN},
        "places": {p["slug"]: {"name": p["name"], "x": p["x"], "y": p["y"], "region": p["region"], "kind": p["kind"],
                               "inset": p["region"] in INSET} for p in PLACES},
        "travel": edges,
    }


def lineage_homes():
    """Which regions each playable lineage calls home, read from the regions' peoples lists in data/realm.py."""
    rd = json.loads((ROOT_DIR / "presentation" / "builder" / "rules-data.json").read_text())
    homes = {}
    for l in rd["lineages"]:
        words = l["key"].split()
        found = []
        for rid, r in REG.items():
            for item in r["peoples"]:
                low = item.lower()
                if len(words) == 1:
                    ok = words[0].lower() in low
                else:
                    last = words[-1].lower()
                    forms = {last, {"elf": "elves", "dwarf": "dwarves"}.get(last, last + "s")}
                    has = lambda w: re.search(rf"\b{re.escape(w)}\b", low)
                    ok = any(has(w.lower()) for w in words[:-1]) and any(has(f) for f in forms)
                if ok:
                    found.append(rid); break
        homes[l["key"]] = (l["race"], found)
    return homes


def place_briefs(nodes, edges):
    by = {p["slug"]: p for p in PLACES}
    out = ["# Caldreth place briefs", "",
           "Generated by `python3 presentation/world/geography.py`. Don't edit by hand: change `data/places.py` or the",
           "geography in `draw_map.py`, then re-run. Use these when painting a place or writing a scene, so every picture",
           "agrees with the map and with its neighbours. Distances are in leagues; days are on horseback.", ""]
    homes = lineage_homes()
    out += ["## Where the peoples live", "",
            "Every playable lineage and the regions that list it as home (from `data/realm.py`). A painting of a place",
            "should show these peoples living there; others are travellers.", "",
            "| Lineage | Race | Home regions |", "|---|---|---|"]
    for k, (race, rs) in homes.items():
        out.append(f"| {k} | {race} | {', '.join(REG[r]['name'] for r in rs) or '**none: fix realm.py**'} |")
    out.append("")
    out += ["The Sunscour Expanse and the Galeward Spires are on the chart and reachable this season (by the caravan way",
            "from Smokeveil, and by ship from Whitethorn Hall or Port Saltmere), with contracts and travel but no story quests.", ""]
    for rid in REG:
        ps = [p for p in PLACES if p["region"] == rid]
        if not ps: continue
        r = REG[rid]
        out += [f"## {r['name']}", "", f"*{r['climate']}.* Peoples: {', '.join(r['peoples'])}.", ""]
        for p in ps:
            out += [f"### {p['name']} (`{p['slug']}`)", ""]
            out.append(f"- **What:** {p['kind']}{'' if p['discovered'] else ', hidden from players until discovered'}. {p['summary']}")
            if p.get("lore"): out.append(f"- **Lore:** {p['lore']}")
            if rid == "underdeep":
                out.append("- **Where:** deep beneath the Greyridge, reached through the Deepgate and the Whisperstone Mines. No sky: "
                           "stone, fungus light, still black water. (The atlas shows it in an inset; it has no surface position.)")
            else:
                d = describe_point(p["x"], p["y"])
                bits = [", ".join(d["terrain"])]
                if d["coast_leagues"] <= 8: bits.append(f"on the coast ({d['coast_leagues']:.0f} leagues from open sea)")
                if d["river"]["leagues"] <= 4: bits.append(f"on {d['river']['name']}")
                elif d["river"]["leagues"] <= 15: bits.append(f"{d['river']['leagues']:.0f} leagues from {d['river']['name']}")
                if d["roads_here"]: bits.append("on " + ", ".join(d["roads_here"]))
                out.append(f"- **Ground:** {'; '.join(bits)}. Map point {p['x']}, {p['y']} (map units).")
                X, Y = nodes[p["slug"]]
                hz = []
                for (cx, cy), name, seen in RANGES:
                    lg = leagues((X, Y), dm.P(cx, cy))
                    if 6 < lg <= seen: hz.append(f"{name} to the {compass((X, Y), dm.P(cx, cy))} ({lg:.0f} leagues)")
                if hz: out.append(f"- **On the horizon:** {'; '.join(hz)}.")
                best = shortest(nodes, edges, p["slug"])
                near = sorted(((v[0], s, v[1]) for s, v in best.items() if s != p["slug"] and s in nodes), key=lambda t: t[0])[:4]
                nb = []
                for days, s, path in near:
                    via = " then ".join(dict.fromkeys(e["via"] for e in path))
                    path_leagues = sum(e["leagues"] for e in path)
                    nb.append(f"{by[s]['name']} {compass((X, Y), nodes[s])}, {path_leagues} leagues, "
                              f"{days:.1f} days ({via})")
                out.append("- **Neighbours:** " + "; ".join(nb) + ".")
            if p.get("creatures"): out.append(f"- **Creatures here:** {', '.join(p['creatures'])}.")
            if p.get("npcs"): out.append(f"- **People:** {', '.join(p['npcs'])}.")
            out.append("")
    return "\n".join(out)


def png(svg_text, width, out):
    out.parent.mkdir(parents=True, exist_ok=True)
    p = subprocess.run(["rsvg-convert", "-w", str(width), "-o", str(out)], input=svg_text.encode(), capture_output=True)
    if p.returncode: raise SystemExit(p.stderr.decode())


def plate_and_guide():
    from PIL import Image, ImageDraw, ImageFont
    terrain, _, _ = dm.draw("terrain", "parchment")
    plate = HERE / "map" / "caldreth_plate.png"
    png(terrain, 3200, plate)
    im = Image.open(plate).convert("RGB")
    framed = Image.new("RGB", (3200, 2133), (24, 22, 20)); framed.paste(im, (0, (2133 - im.height) // 2))
    framed.save(HERE / "map" / "caldreth_plate_3x2.png")
    g = im.copy(); d = ImageDraw.Draw(g)
    try: f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22); fs = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 18)
    except OSError: f = fs = ImageFont.load_default()
    sx, sy = im.width / SPAN, im.height / SPAN
    gx = lambda u: (u - X0) * sx
    gy = lambda u: (u - Y0) * sy
    for i in range(-10, 111, 5):
        a = 90 if i % 10 == 0 else 40
        d.line([(gx(i), 0), (gx(i), im.height)], fill=(60, 60, 140, a), width=1)
        d.line([(0, gy(i)), (im.width, gy(i))], fill=(60, 60, 140, a), width=1)
        if i % 10 == 0:
            d.text((gx(i) + 4, 4), str(i), fill=(40, 40, 150), font=fs); d.text((4, gy(i) + 4), str(i), fill=(40, 40, 150), font=fs)
    for p in PLACES:
        if p["region"] in INSET: continue
        X, Y = gx(p["x"]), gy(p["y"])
        col = (170, 20, 20) if p["discovered"] else (120, 60, 160)
        d.ellipse([X - 9, Y - 9, X + 9, Y + 9], outline=col, width=4)
        d.text((X + 13, Y - 13), p["name"], fill=col, font=f, stroke_width=3, stroke_fill=(255, 250, 235))
    g.save(HERE / "map" / "caldreth_guide.jpg")


def main():
    if len(sys.argv) >= 4 and sys.argv[1] == "locate":
        print(json.dumps(describe_point(float(sys.argv[2]), float(sys.argv[3])), indent=2)); return
    nodes, edges = travel_graph()
    (HERE / "geography.json").write_text(json.dumps(geography_json(nodes, edges), ensure_ascii=False, indent=1))
    (HERE / "place_briefs.md").write_text(place_briefs(nodes, edges))
    # every surface place must be reachable from Highmere
    best = shortest(nodes, edges, "highmere")
    cut = sorted(set(nodes) - set(best))
    if cut: raise SystemExit(f"not connected to Highmere: {cut}")
    homeless = [k for k, (_, rs) in lineage_homes().items() if not rs]
    if homeless: raise SystemExit(f"lineages with no home region in realm.py: {homeless}")
    if "--no-images" not in sys.argv: plate_and_guide()
    far = max(((k, v) for k, v in best.items() if k in nodes), key=lambda kv: kv[1][0])
    print(f"geography: {len(nodes)} surface places, {len(edges)} routes; farthest from Highmere: {far[0]} at {far[1][0]:.1f} days")


if __name__ == "__main__":
    main()
