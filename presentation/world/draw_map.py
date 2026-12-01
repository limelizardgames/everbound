#!/usr/bin/env python3
"""Draw the Season 1 world map (Caldreth) from world.json.

Coordinates are map units (see data/frame.py): the chart shows -12 to 112 on both axes, so the Sunscour Expanse
and the Galeward Spires are on it. Outputs (1600 x 900; the site's locations.map_x / map_y are percent of this chart):
  presentation/world/map/caldreth_atlas.svg      GM atlas: every place, region and label (dark, site style)
  presentation/world/map/caldreth_atlas_parchment.svg   the same on parchment, for print
  public/world/map-terrain.svg                   terrain only (no labels, no places, no hidden regions) for the site
  src/lib/worldGeo.ts                            region outlines + label anchors for the site's fog and labels
Run: python3 presentation/world/draw_map.py   (after build_world.py)
"""
import json, math, random
from pathlib import Path
import numpy as np
from shapely.geometry import Polygon, MultiPolygon, Point, LineString, box
from shapely.ops import unary_union

HERE = Path(__file__).resolve().parent
import sys
sys.path.insert(0, str(HERE / "data"))
from frame import X0, Y0, SPAN, LEAGUES_PER_UNIT  # noqa: E402
ROOT = HERE.parents[1]
W, H = 1600, 900
WORLD = json.loads((HERE / "world.json").read_text())
PLACES = WORLD["places"]
REGIONS = {r["id"]: r for r in WORLD["regions"]}

def P(x, y): return ((x - X0) * W / SPAN, (y - Y0) * H / SPAN)   # map units -> drawing units
def PS(px, py): return (px * W / 100, py * H / 100)                 # percent of the chart -> drawing units

# ------------------------------------------------------------------ noise helpers (deterministic)
rng = random.Random(7)
PHASES = [(rng.uniform(0, 6.28), rng.uniform(0, 6.28), rng.uniform(0.6, 1.6)) for _ in range(12)]
def noise(x, y, scale=1.0):
    v = 0.0
    for i, (a, b, f) in enumerate(PHASES):
        k = (i % 4 + 1) * 0.004 * f / scale
        v += math.sin(x * k + a) * math.cos(y * k * 1.3 + b) / (i % 4 + 1)
    return v

def roughen(pts, depth=5, amp=0.22, seed=1):
    """Midpoint displacement on a closed ring, for natural coastlines."""
    r = random.Random(seed)
    ring = list(pts)
    for d in range(depth):
        out = []
        for i in range(len(ring)):
            a, b = ring[i], ring[(i + 1) % len(ring)]
            mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
            dx, dy = b[0] - a[0], b[1] - a[1]
            L = math.hypot(dx, dy)
            off = (r.random() - 0.5) * amp * L
            out += [a, (mx - dy / (L or 1) * off, my + dx / (L or 1) * off)]
        ring = out
        amp *= 0.62
    return ring

def chaikin(pts, n=2, closed=True):
    for _ in range(n):
        out = []
        rng_ = range(len(pts)) if closed else range(len(pts) - 1)
        for i in rng_:
            a, b = pts[i], pts[(i + 1) % len(pts)]
            out += [(0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]), (0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1])]
        if not closed: out = [pts[0]] + out + [pts[-1]]
        pts = out
    return pts

def path_of(geom, close=True):
    def ring(c):
        c = list(c)
        return "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in c) + (" Z" if close else "")
    if geom.is_empty: return ""
    polys = geom.geoms if isinstance(geom, MultiPolygon) else [geom]
    return " ".join(ring(p.exterior.coords) + " " + " ".join(ring(i.coords) for i in p.interiors) for p in polys)

def smooth_line(pts, n=3):
    """Catmull-Rom through percent points -> SVG path in pixels."""
    pts = [P(*p) for p in pts]
    if len(pts) < 3: return "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts)
    d = f"M{pts[0][0]:.1f} {pts[0][1]:.1f}"
    for i in range(len(pts) - 1):
        p0 = pts[i - 1] if i else pts[i]; p1, p2 = pts[i], pts[i + 1]; p3 = pts[i + 2] if i + 2 < len(pts) else p2
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f" C{c1[0]:.1f} {c1[1]:.1f} {c2[0]:.1f} {c2[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}"
    return d

def wiggle_line(pts, seed, amp=0.9, depth=4):
    r = random.Random(seed)
    line = [P(*p) for p in pts]
    for d in range(depth):
        out = [line[0]]
        for a, b in zip(line, line[1:]):
            dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy) or 1
            off = (r.random() - 0.5) * amp * L * 0.25
            out += [((a[0] + b[0]) / 2 - dy / L * off, (a[1] + b[1]) / 2 + dx / L * off), b]
        line = out; amp *= 0.6
    return line

# ------------------------------------------------------------------ geography
MAINLAND = [(11, 13), (14, 9.5), (19, 8), (24, 9), (29, 8.5), (33, 6), (38, 4.5), (43, 2.5), (46, -14), (75, -16), (104, -16), (106, 50), (104, 116), (80, 117),
            (57, 116), (53, 98.5), (49, 98), (45, 97.2), (41, 96.8), (37, 94.5), (34.5, 92.8), (32, 93.5), (29, 92), (25, 90.5),
            (21, 90), (16, 89.5), (12, 88), (8.5, 86), (6, 81), (6.5, 74), (8.5, 67), (7, 60), (8.5, 52), (7, 45), (8, 38), (6.5, 31),
            (7.5, 24), (9, 17)]
ISLANDS = {
    "galeward": [[(2, 3), (5, 2), (6.5, 5), (4, 8), (2, 6)], [(7, 6.5), (9.5, 6), (10, 9), (8, 10.5)], [(3, 10), (5.5, 10.5), (5, 13), (2.5, 12.5)],
                 [(-8.5, -6), (-5, -9.5), (0, -10), (5, -8), (6.5, -4), (4, 0.5), (-1, 2), (-6.5, 0.5)],   # the Hundred Winds
                 [(8.5, -9), (13, -10.5), (18.5, -8), (17.5, -3.5), (12, -2.5), (9, -5)],                   # Gullstair
                 [(-10.5, 5.5), (-6.5, 4), (-4, 7.5), (-5.5, 11.5), (-9.5, 12)],                            # Lanthorn
                 [(-3, 14), (0, 13.5), (0.5, 16.5), (-2.5, 17)]],
    "saltreach": [[(1, 89), (4, 88), (5.5, 91.5), (3, 94), (0.5, 92)], [(5.5, 95), (9, 94.5), (10, 98), (6.5, 99)], [(11.5, 95.5), (13.5, 95), (14, 97.5), (12, 98)]],
    "reefward": [[(19, 92.5), (22.5, 92), (23.5, 94), (20, 95)]],
}
MERE = [(51, 49.5), (53.5, 49), (55, 51), (53, 53), (50.5, 52.5)]

def land_geometry():
    main = Polygon(chaikin(roughen([P(*p) for p in MAINLAND], depth=6, amp=0.32, seed=3), 1)).buffer(0)
    isl = [Polygon(chaikin(roughen([P(*p) for p in poly], depth=4, amp=0.35, seed=11 + i), 1)).buffer(0)
           for i, poly in enumerate(sum(ISLANDS.values(), []))]
    mere = Polygon(chaikin(roughen([P(*p) for p in MERE], depth=4, amp=0.3, seed=5), 2)).buffer(0)
    land = unary_union([main] + isl).intersection(box(0, 0, W, H))
    return land, main, mere

RIVERS = {
    "aldwen": [(39, 24), (40.5, 32), (42, 39), (44, 45), (47.5, 50), (50.5, 53), (49, 58.5), (45, 63.5), (42, 70), (40.8, 75.5), (38, 83), (35.5, 89), (34.6, 92.5)],
    "rime": [(28, 13), (33, 18), (36.5, 21), (40, 24)],
    "silverrun": [(26, 30), (25, 40), (26.5, 50), (28.5, 60), (30, 66), (25, 72), (21, 76), (17, 82), (14, 87.5)],
    "ironwater": [(84, 55), (80, 61), (76, 66.5), (70, 74), (63, 81), (58, 89), (54.5, 98.5)],
    "hollow": [(70, 22), (66, 28), (60, 35), (54, 42), (51, 48.5)],
}
ROADS = {
    "Old King's Road": [(50, 55), (47, 47), (44, 40), (44, 32), (47, 25), (52, 18), (57, 15), (63, 12)],
    "The Ashen Road": [(50, 55), (56, 52), (62, 48), (67, 40)],
    "Crossroads east": [(67, 40), (74, 42), (80, 46), (85, 49)],
    "Crossroads north": [(67, 40), (66, 31), (70, 22)],
    "Southern way": [(50, 55), (46, 60), (45, 64), (42, 71), (40, 78), (36, 85), (33, 90)],
    "Fen causeway": [(50, 55), (42, 57), (35, 61), (30, 66), (25, 70), (21, 74)],
    "Forge road": [(50, 55), (58, 61), (65, 66), (72, 71)],
    "Rimeford spur": [(44, 32), (40, 26), (36, 21)],
    "Tumblehill lane": [(47, 47), (41, 46)],
    "Thornwood track": [(41, 46), (36, 43), (31, 39), (26, 35), (22, 32)],
    "Coast road": [(33, 90), (40, 93), (46, 95)],
    "Cinder trail": [(72, 71), (77, 78), (79, 84), (88, 80)],
    "The caravan way": [(79, 84), (75, 91), (70, 98), (64, 104)],
    "Khezra road": [(70, 98), (78, 103), (84, 106.5), (92, 105)],
    "Thornwall steps": [(78, 103), (77, 110)],
}
MOUNTAINS = [  # (center x, y, spread x, spread y, count, size, kind)
    (82, 52, 6, 7, 46, 1.0, "grey"), (78, 64, 4, 3, 14, 0.85, "grey"), (88, 44, 4, 3, 10, 0.95, "grey"),
    (82, 8, 15, 5, 58, 1.15, "red"), (95, 20, 4, 5, 12, 1.05, "red"),
    (40, 17, 9, 4, 16, 0.6, "hill"), (58, 22, 6, 4, 12, 0.6, "hill"), (68, 28, 5, 4, 8, 0.55, "hill"), (41, 44, 3.5, 2.5, 9, 0.5, "hill"),  # Tumblehill: Hillfoot country
    (95, 76, 3, 5, 9, 0.8, "ash"), (84, 72, 3, 3, 6, 0.65, "ash"),
    (76, -6, 16, 4, 46, 1.1, "red"), (100, 4, 3, 6, 10, 1.0, "red"),          # the Peaks run on north, off the chart
    (-2, -4, 4, 2.5, 9, 0.7, "grey"), (13, -6.5, 2.5, 1.5, 4, 0.6, "grey"),   # Galeward sea stacks
    (-7.5, 8, 1.5, 2, 3, 0.55, "grey"),
    (76, 109, 4, 1.5, 7, 0.7, "ash"),                                         # Thornwall Ravine's red rock
]
FOREST_AREAS = [(20, 30, 11, 12, 520), (30, 46, 3, 3, 30), (58, 60, 3, 2.5, 26), (38, 70, 2.5, 2.5, 18), (66, 34, 3, 2.5, 24), (13, 46, 3, 3, 26), (62, 25, 3, 2.5, 18)]
MARSH_AREAS = [(22, 64, 10, 12, 120), (14, 58, 4, 5, 22)]
FIELDS = [(46, 60, 5, 4, 18), (41, 74, 4, 4, 14), (55, 56, 4, 3, 10), (43, 52, 3, 3, 8), (36, 84, 3, 3, 7)]
PINES = [(46, 27, 4, 3, 40), (36, 15, 6, 3, 34), (54, 12, 4, 2.5, 22), (30, 21, 3, 2, 16)]
SNOW_AREAS = [(42, 20, 14, 8, 160), (56, -6, 9, 4, 110)]               # the Frostmarch, and the frozen lands beyond it
DUNE_AREAS = [(89, 98.6, 9, 1.2, 34), (88, 107, 13, 3.5, 150), (102, 108, 5, 3, 40)]
STEPPE_AREAS = [(64, 104, 7, 3.5, 70), (70, 99, 5, 2, 30)]              # the steppe orcs' grass
SALT_PANS = [(100, 101.5, 34, 12), (82, 111, 26, 9)]                    # (x, y, rx, ry in drawing units)
OASIS = (92, 105)

# region anchors: places plus a few extra points so borders follow the land
EXTRA = {
    "heartlands": [(50, 62), (56, 58), (46, 55), (38, 62), (48, 72), (52, 78), (60, 58), (56, 72), (46, 86), (60, 50), (36, 74), (50, 90), (62, 90), (66, 82)],
    "glimmering-marsh": [(14, 55), (10, 72), (26, 78), (13, 78), (24, 50), (11, 46)],
    "greyridge": [(80, 52), (76, 56), (84, 58), (78, 70), (88, 55), (93, 50), (97, 60), (68, 64)],
    "thornwood": [(10, 30), (20, 20), (30, 30), (24, 42), (12, 16), (33, 34)],
    "frostmarch": [(40, 14), (48, 10), (56, 22), (32, 26), (20, 11), (46, 26), (38, 8)],
    "brinecoast": [(14, 87), (28, 86), (40, 92), (24, 90)],
    "cinderlands": [(90, 85), (97, 80), (92, 72), (80, 79), (75, 86), (95, 90), (86, 76)],
    "northern-ruins": [(60, 22), (73, 16), (62, 28), (76, 30), (82, 26), (58, 34), (70, 36)],
    "crimson-peaks": [(70, 4), (82, 12), (90, 6), (96, 10), (94, 18), (97, 30), (88, 24)],
    "sunscour": [(80, 99.6), (89, 99.6), (98, 98.5), (58, 108), (62, 103), (70, 106), (78, 101), (86, 103), (96, 104),
                 (104, 106), (90, 110), (70, 111), (98, 99), (60, 111), (104, 98)],
}
HIDDEN_SURFACE = {"underdeep", "galeward"}   # not on the surface map / islands only

def region_geometry(land):
    anchors = []
    for p in PLACES:
        if p["region"] in HIDDEN_SURFACE: continue
        anchors.append((p["x"], p["y"], p["region"]))
    for rid, pts in EXTRA.items():
        anchors += [(x, y, rid) for x, y in pts]
    A = np.array([[P(x, y)[0], P(x, y)[1]] for x, y, _ in anchors])
    labels = [r for _, _, r in anchors]
    step = 4
    xs = np.arange(0, W, step) + step / 2; ys = np.arange(0, H, step) + step / 2
    gx, gy = np.meshgrid(xs, ys)
    flat = np.stack([gx.ravel(), gy.ravel()], 1)
    d = np.sqrt(((flat[:, None, :] - A[None, :, :]) ** 2).sum(-1))
    nz = np.array([noise(x, y) for x, y in flat]) * 26
    d = d + nz[:, None] * np.array([1 if i % 2 else -1 for i in range(len(anchors))])[None, :] * 0.6
    idx = d.argmin(1).reshape(gy.shape)
    reg_of_idx = np.array([list(REGIONS).index(l) for l in labels])
    grid = reg_of_idx[idx]
    out = {}
    for ri, rid in enumerate(REGIONS):
        boxes = []
        for row in range(grid.shape[0]):
            cols = np.where(grid[row] == ri)[0]
            if not len(cols): continue
            start = prev = cols[0]
            for c in list(cols[1:]) + [None]:
                if c is None or c != prev + 1:
                    boxes.append(box(start * step, row * step, (prev + 1) * step, (row + 1) * step))
                    if c is not None: start = c
                if c is not None: prev = c
        if not boxes: continue
        g = unary_union(boxes).buffer(3).buffer(-3).simplify(2.5)
        polys = g.geoms if isinstance(g, MultiPolygon) else [g]
        sm = unary_union([Polygon(chaikin(list(p.exterior.coords)[:-1], 2)) for p in polys if p.area > 400]).buffer(0)
        out[rid] = sm.intersection(land)
    # islands belong to their own regions
    out["galeward"] = unary_union([Polygon(chaikin(roughen([P(*p) for p in poly], 4, 0.35, 11 + i), 1)).buffer(0) for i, poly in enumerate(ISLANDS["galeward"])])
    return out

# ------------------------------------------------------------------ glyphs
def scatter(cx, cy, sx, sy, n, seed, avoid, min_d=1.6, within=None):
    r = random.Random(seed); pts = []; tries = 0
    while len(pts) < n and tries < n * 40:
        tries += 1
        x = cx + r.gauss(0, sx / 1.6); y = cy + r.gauss(0, sy / 1.6)
        if within is not None and not within.contains(Point(*P(x, y))): continue
        if any(math.hypot((x - ax) * 1.6, (y - ay)) < 3.2 for ax, ay in avoid): continue
        if any(math.hypot((x - px) * 1.6, y - py) < min_d * 1.6 for px, py in pts): continue
        pts.append((x, y))
    return pts

def mountain(x, y, s, kind, pal):
    X, Y = P(x, y); w = 15 * s; h = 13 * s + (2 if kind != "hill" else -5)
    stroke = pal["mount_red"] if kind in ("red", "ash") else pal["ink"]
    if kind == "hill":
        return f'<path d="M{X - w:.1f} {Y:.1f} Q{X:.1f} {Y - h:.1f} {X + w:.1f} {Y:.1f}" fill="none" stroke="{stroke}" stroke-opacity=".55" stroke-width="1.2"/>'
    shade = pal["shade_red"] if kind in ("red", "ash") else pal["shade"]
    tip = (X + (0.5 if kind != "ash" else 0) * s, Y - h)
    body = f'<path d="M{X - w:.1f} {Y:.1f} L{tip[0]:.1f} {tip[1]:.1f} L{X + w:.1f} {Y:.1f} Z" fill="{pal["land"]}" stroke="none"/>'
    sh = f'<path d="M{tip[0]:.1f} {tip[1]:.1f} L{X + w:.1f} {Y:.1f} L{X + w * 0.15:.1f} {Y:.1f} Z" fill="{shade}"/>'
    ol = f'<path d="M{X - w:.1f} {Y:.1f} L{tip[0]:.1f} {tip[1]:.1f} L{X + w:.1f} {Y:.1f}" fill="none" stroke="{stroke}" stroke-width="1.3" stroke-linejoin="round"/>'
    snow = ""
    if kind == "grey" and s > 0.9:
        snow = f'<path d="M{tip[0] - w * 0.28:.1f} {tip[1] + h * 0.28:.1f} L{tip[0]:.1f} {tip[1]:.1f} L{tip[0] + w * 0.28:.1f} {tip[1] + h * 0.28:.1f}" fill="none" stroke="{pal["snow"]}" stroke-width="1.6"/>'
    smoke = ""
    if kind == "ash" and s > 0.75:
        smoke = f'<path d="M{tip[0]:.1f} {tip[1]:.1f} q -6 -10 2 -18 q 8 -8 0 -18" fill="none" stroke="{pal["ink"]}" stroke-opacity=".35" stroke-width="1.6"/>'
    return body + sh + ol + snow + smoke

def tree(x, y, s, pal, r):
    X, Y = P(x, y); h = 6.5 * s
    if r.random() < 0.6:
        return f'<path d="M{X:.1f} {Y - h:.1f} L{X + h * 0.45:.1f} {Y:.1f} L{X - h * 0.45:.1f} {Y:.1f} Z" fill="{pal["forest"]}" stroke="{pal["forest_ink"]}" stroke-width=".8"/>'
    return f'<circle cx="{X:.1f}" cy="{Y - h * 0.45:.1f}" r="{h * 0.42:.1f}" fill="{pal["forest"]}" stroke="{pal["forest_ink"]}" stroke-width=".8"/>'

def reed(x, y, pal):
    X, Y = P(x, y)
    return (f'<path d="M{X - 4:.1f} {Y:.1f} h8 M{X - 1.6:.1f} {Y:.1f} l-1.2 -5 M{X:.1f} {Y:.1f} v-6.5 M{X + 1.6:.1f} {Y:.1f} l1.2 -5" '
            f'stroke="{pal["marsh"]}" stroke-opacity=".7" stroke-width=".9" fill="none" stroke-linecap="round"/>')

KIND_ICON = {
    "city": lambda X, Y, c, k: f'<g><rect x="{X - 7}" y="{Y - 7}" width="14" height="14" transform="rotate(45 {X} {Y})" fill="{c}" stroke="{k}" stroke-width="2"/><circle cx="{X}" cy="{Y}" r="2.6" fill="{k}"/></g>',
    "town": lambda X, Y, c, k: f'<circle cx="{X}" cy="{Y}" r="6" fill="{c}" stroke="{k}" stroke-width="2"/>',
    "village": lambda X, Y, c, k: f'<circle cx="{X}" cy="{Y}" r="4" fill="{c}" stroke="{k}" stroke-width="1.6"/>',
    "outpost": lambda X, Y, c, k: f'<rect x="{X - 4.5}" y="{Y - 4.5}" width="9" height="9" fill="{c}" stroke="{k}" stroke-width="1.6"/>',
    "road": lambda X, Y, c, k: f'<circle cx="{X}" cy="{Y}" r="3.5" fill="{k}" stroke="{c}" stroke-width="1.6"/>',
    "dungeon": lambda X, Y, c, k: f'<path d="M{X} {Y - 7} L{X + 7} {Y + 5} L{X - 7} {Y + 5} Z" fill="{c}" stroke="{k}" stroke-width="1.8"/>',
    "ruin": lambda X, Y, c, k: f'<path d="M{X - 6} {Y + 5} V{Y - 3} L{X - 2} {Y - 6} V{Y + 5} M{X + 1} {Y + 5} V{Y - 1} L{X + 6} {Y - 4} V{Y + 5}" fill="none" stroke="{c}" stroke-width="2.2"/>',
    "wild": lambda X, Y, c, k: f'<path d="M{X} {Y - 6} L{X + 5} {Y} L{X} {Y + 6} L{X - 5} {Y} Z" fill="none" stroke="{c}" stroke-width="1.8"/>',
    "landmark": lambda X, Y, c, k: f'<path d="M{X} {Y - 8} L{X + 2.4} {Y - 2.4} L{X + 8} {Y} L{X + 2.4} {Y + 2.4} L{X} {Y + 8} L{X - 2.4} {Y + 2.4} L{X - 8} {Y} L{X - 2.4} {Y - 2.4} Z" fill="{c}" stroke="{k}" stroke-width="1.2"/>',
}

PALETTES = {
    "dark": dict(bg="#070b14", sea="#0b1527", sea_line="#8FE3F2", land="#14233d", land_edge="#D4AA5A", ink="#D4AA5A", shade="#0d1830",
                 shade_red="#2a1418", mount_red="#E0725A", snow="#E8EEF6", forest="#1d3a33", forest_ink="#6FBF8F", marsh="#5fb7c9",
                 river="#46BDD6", road="#E8C77A", text="#F3E6C4", text_soft="#C9B98E", halo="#070b14", region_text="#EBD39A",
                 frame="#D4AA5A", fog="#070b14", place="#EBD39A", place_ink="#070b14", lava="#E0533D", snowdot="#E8EEF6", dune="#F0D79A"),
    "parchment": dict(bg="#e9dcc0", sea="#cfd8d3", sea_line="#3d6b7a", land="#efe4c8", land_edge="#5b4524", ink="#5b4524", shade="#d9c9a2",
                      shade_red="#e2b9a4", mount_red="#8e3b25", snow="#ffffff", forest="#a9bf8e", forest_ink="#4c6a3a", marsh="#4f8a8a",
                      river="#3d7f99", road="#7a5a2a", text="#2e2414", text_soft="#5b4524", halo="#efe4c8", region_text="#6b4f22",
                      frame="#5b4524", fog="#bfae8a", place="#8e3b25", place_ink="#efe4c8", lava="#b5402a", snowdot="#ffffff", dune="#c9a86a"),
}

FONT = "Cinzel, 'Cormorant Garamond', Georgia, serif"
UI = "Rajdhani, Inter, system-ui, sans-serif"

def text(x, y, s, size, pal, anchor="start", weight=600, spacing=0.5, color=None, italic=False, opacity=1, font=FONT, halo=True):
    col = color or pal["text"]
    st = "font-style:italic;" if italic else ""
    h = (f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" font-family="{font}" font-size="{size}" font-weight="{weight}" '
         f'letter-spacing="{spacing}" style="{st}" fill="none" stroke="{pal["halo"]}" stroke-width="{size / 3.2:.1f}" stroke-linejoin="round" opacity="{opacity * 0.9}">{esc(s)}</text>') if halo else ""
    return h + (f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{anchor}" font-family="{font}" font-size="{size}" font-weight="{weight}" '
                f'letter-spacing="{spacing}" style="{st}" fill="{col}" opacity="{opacity}">{esc(s)}</text>')

def esc(s): return s.replace("&", "&amp;").replace("<", "&lt;").replace("'", "&#39;")

REGION_LABEL = {  # where each region's name sits (percent), letter spacing, anchor
    "heartlands": (51, 74, 6, "middle"), "glimmering-marsh": (17, 69.5, 3, "middle"), "greyridge": (76.5, 44.8, 4, "middle"),
    "thornwood": (19.5, 27.5, 6, "middle"), "frostmarch": (47, 7.8, 7, "middle"), "brinecoast": (27, 82.5, 5, "middle"),
    "cinderlands": (87, 87, 5, "middle"), "northern-ruins": (75, 28.6, 3, "middle"), "crimson-peaks": (86, 3.5, 5, "middle"),
    "sunscour": (99, 111.2, 4, "middle"), "galeward": (1.5, 20.5, 3, "middle"),
}
FRONTIER_SLUGS = set()   # (the frontier regions are on the chart from 2026-11-30)

def label_positions(places, size=13):
    """Greedy label placement: right, left, below, above. Returns {slug: (x, y, anchor)} in pixels."""
    taken = []
    for p in places:
        X, Y = P(p["x"], p["y"]); taken.append((X - 9, Y - 9, X + 9, Y + 9))
    out = {}
    for p in sorted(places, key=lambda p: ({"city": 0, "town": 1, "dungeon": 2}.get(p["kind"], 3), p["x"])):
        X, Y = P(p["x"], p["y"]); w = len(p["name"]) * size * 0.66; h = size * 1.1
        cands = [(X + 11, Y + 4.5, "start", (X + 11, Y - h / 2, X + 11 + w, Y + h / 2)),
                 (X - 11, Y + 4.5, "end", (X - 11 - w, Y - h / 2, X - 11, Y + h / 2)),
                 (X, Y + 22, "middle", (X - w / 2, Y + 10, X + w / 2, Y + 10 + h)),
                 (X, Y - 13, "middle", (X - w / 2, Y - 13 - h, X + w / 2, Y - 13))]
        best = None
        for c in cands:
            bx = c[3]
            if bx[0] < 6 or bx[2] > W - 6 or bx[1] < 6 or bx[3] > H - 6: continue
            hits = sum(1 for t in taken if not (bx[2] < t[0] or bx[0] > t[2] or bx[3] < t[1] or bx[1] > t[3]))
            if best is None or hits < best[0]: best = (hits, c)
            if hits == 0: break
        c = best[1] if best else cands[0]
        taken.append(c[3]); out[p["slug"]] = (c[0], c[1], c[2])
    return out

def draw(mode="atlas", palname="dark"):
    pal = PALETTES[palname]
    land, main, mere = land_geometry()
    regions = region_geometry(land)
    avoid = [(p["x"], p["y"]) for p in PLACES if p["region"] != "underdeep"]
    FH = 100 if mode == "atlas" else 0
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H + FH}" width="{W}" height="{H + FH}" role="img" aria-label="Map of Caldreth">']
    if FH: o.append(f'<rect width="{W}" height="{H + FH}" fill="{pal["bg"]}"/>')
    o.append(f'<defs><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="7" stroke="{pal["sea_line"]}" stroke-opacity=".22" stroke-width="1"/></pattern>'
             f'<pattern id="foghatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><line x1="0" y1="0" x2="0" y2="9" stroke="{pal["ink"]}" stroke-opacity=".18" stroke-width="1.2"/></pattern>'
             f'<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .83 0 0 0 0 .67 0 0 0 0 .35 0 0 0 .07 0"/></filter>'
             f'<radialGradient id="vign" cx="50%" cy="48%" r="70%"><stop offset="60%" stop-color="{pal["bg"]}" stop-opacity="0"/><stop offset="100%" stop-color="{pal["bg"]}" stop-opacity=".75"/></radialGradient></defs>')
    o.append(f'<rect width="{W}" height="{H}" fill="{pal["sea"]}"/>')
    # sea texture and coast ripples
    o.append(f'<rect width="{W}" height="{H}" fill="url(#hatch)" opacity=".5"/>')
    for i, dist in enumerate([26, 16, 8]):
        o.append(f'<path d="{path_of(land.buffer(dist, join_style=1))}" fill="none" stroke="{pal["sea_line"]}" stroke-opacity="{0.07 + i * 0.05:.2f}" stroke-width="1.2"/>')
    o.append(f'<path d="{path_of(land)}" fill="{pal["land"]}" stroke="none"/>')
    # region tints
    for rid, g in regions.items():
        if g.is_empty: continue
        o.append(f'<path d="{path_of(g)}" fill="{REGIONS[rid]["color"]}" fill-opacity="{0.07 if palname == "dark" else 0.12}" stroke="none"/>')
    # terrain glyphs
    r = random.Random(21)
    for (cx, cy, sx, sy, n) in SNOW_AREAS:
        for x, y in scatter(cx, cy, sx, sy, n, 31, [], 0.9, within=land):
            X, Y = P(x, y); o.append(f'<circle cx="{X:.1f}" cy="{Y:.1f}" r="1.2" fill="{pal["snowdot"]}" fill-opacity=".45"/>')
    for (cx, cy, sx, sy, n) in MARSH_AREAS:
        for x, y in scatter(cx, cy, sx, sy, n, 41 + int(cx), avoid, 1.5, within=land):
            o.append(reed(x, y, pal))
    for i, (cx, cy, sx, sy, n) in enumerate(DUNE_AREAS):
        for x, y in scatter(cx, cy, sx, sy, n, 51 + i, avoid, 1.4, within=land):
            X, Y = P(x, y); o.append(f'<path d="M{X - 7:.1f} {Y:.1f} q7 -5 14 0" fill="none" stroke="{pal["dune"]}" stroke-opacity=".55" stroke-width="1.1"/>')
    for i, (cx, cy, sx, sy, n) in enumerate(STEPPE_AREAS):
        for x, y in scatter(cx, cy, sx, sy, n, 57 + i, avoid, 1.1, within=land):
            X, Y = P(x, y); o.append(f'<path d="M{X - 3:.1f} {Y:.1f} l1.5 -5 M{X:.1f} {Y:.1f} l0 -6 M{X + 3:.1f} {Y:.1f} l-1.5 -5" stroke="{pal["ink"]}" stroke-opacity=".3" stroke-width=".8"/>')
    for (x, y, rx, ry) in SALT_PANS:
        X, Y = P(x, y); o.append(f'<ellipse cx="{X:.1f}" cy="{Y:.1f}" rx="{rx}" ry="{ry}" fill="{pal["snowdot"]}" fill-opacity=".22" stroke="{pal["ink"]}" stroke-opacity=".25" stroke-dasharray="1 3"/>')
    X, Y = P(*OASIS)
    o.append(f'<ellipse cx="{X + 9:.1f}" cy="{Y + 6:.1f}" rx="7" ry="3.5" fill="{pal["sea"]}" stroke="{pal["river"]}" stroke-opacity=".8"/>')
    gx, gy = P(86, 90.5)
    o.append(f'<ellipse cx="{gx}" cy="{gy}" rx="70" ry="26" fill="#0a0a10" fill-opacity="{0.35 if palname == "dark" else 0.18}" stroke="{pal["ink"]}" stroke-opacity=".35" stroke-dasharray="2 4"/>')
    # farm fields around the Heartlands towns
    for i, (cx, cy, sx, sy, n) in enumerate(FIELDS):
        for x, y in scatter(cx, cy, sx, sy, n, 91 + i, avoid, 1.3, within=land):
            X, Y = P(x, y); a = r.uniform(-30, 30); fw = r.uniform(11, 18); fh = r.uniform(7, 10)
            o.append(f'<g transform="rotate({a:.0f} {X:.0f} {Y:.0f})"><rect x="{X - fw / 2:.1f}" y="{Y - fh / 2:.1f}" width="{fw:.1f}" height="{fh:.1f}" fill="{pal["ink"]}" fill-opacity=".04" stroke="{pal["ink"]}" stroke-opacity=".2" stroke-width=".7"/>'
                     f'<path d="M{X - fw / 2 + 3:.1f} {Y - fh / 2 + 3:.1f} h{fw - 6:.1f} M{X - fw / 2 + 3:.1f} {Y:.1f} h{fw - 6:.1f} M{X - fw / 2 + 3:.1f} {Y + fh / 2 - 3:.1f} h{fw - 6:.1f}" stroke="{pal["ink"]}" stroke-opacity=".18" stroke-width=".7"/></g>')
    # rivers and the mere
    for name, pts in RIVERS.items():
        o.append(f'<path d="{smooth_line(pts)}" fill="none" stroke="{pal["river"]}" stroke-opacity=".75" stroke-width="{2.6 if name == "aldwen" else 1.8}" stroke-linecap="round"/>')
    o.append(f'<path d="{path_of(mere)}" fill="{pal["sea"]}" stroke="{pal["river"]}" stroke-opacity=".8" stroke-width="1.4"/>')
    # lava from Kharrow
    o.append(f'<path d="{smooth_line([(95, 71), (93, 75), (91.5, 78.5), (90.5, 83)])}" fill="none" stroke="{pal["lava"]}" stroke-opacity=".8" stroke-width="2.2"/>')
    # forests and mountains, back to front
    glyphs = []
    for i, (cx, cy, sx, sy, n) in enumerate(FOREST_AREAS):
        for x, y in scatter(cx, cy, sx, sy, n, 61 + i, avoid, 0.75, within=land):
            glyphs.append((y, tree(x, y, 0.9 + r.random() * 0.4, pal, r)))
    for i, (cx, cy, sx, sy, n) in enumerate(PINES):
        for x, y in scatter(cx, cy, sx, sy, n, 81 + i, avoid, 0.8, within=land):
            X, Y = P(x, y); h = 7 + r.random() * 2
            glyphs.append((y, f'<path d="M{X:.1f} {Y - h:.1f} L{X + h * 0.38:.1f} {Y:.1f} L{X - h * 0.38:.1f} {Y:.1f} Z" fill="{pal["shade"]}" stroke="{pal["snow"]}" stroke-opacity=".55" stroke-width=".8"/>'))
    for i, (cx, cy, sx, sy, n, s, kind) in enumerate(MOUNTAINS):
        for x, y in scatter(cx, cy, sx, sy, n, 71 + i, avoid, 1.5 * s, within=land):
            glyphs.append((y, mountain(x, y, s * (0.8 + r.random() * 0.45), kind, pal)))
    vx, vy = P(95, 71)
    glyphs.append((71.1, mountain(95, 71.5, 1.9, "ash", pal)))
    for _, g in sorted(glyphs, key=lambda t: t[0]): o.append(g)
    # roads
    for name, pts in ROADS.items():
        line = wiggle_line(pts, hash(name) % 1000, 0.8, 3)
        d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in chaikin(line, 2, closed=False))
        o.append(f'<path d="{d}" fill="none" stroke="{pal["road"]}" stroke-opacity=".7" stroke-width="1.6" stroke-dasharray="5 4" stroke-linecap="round"/>')
    # region borders
    for rid, g in regions.items():
        if g.is_empty or rid in ("galeward",): continue
        o.append(f'<path d="{path_of(g)}" fill="none" stroke="{pal["ink"]}" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="1 5" stroke-linecap="round"/>')
    o.append(f'<path d="{path_of(land)}" fill="none" stroke="{pal["land_edge"]}" stroke-opacity=".85" stroke-width="1.8"/>')
    o.append(f'<rect width="{W}" height="{H}" filter="url(#grain)"/>')
    if palname == "dark": o.append(f'<rect width="{W}" height="{H}" fill="url(#vign)"/>')

    if mode == "atlas":
        # region names
        for rid, (x, y, sp, an) in REGION_LABEL.items():
            X, Y = P(x, y); size = 20 if rid not in ("galeward", "sunscour", "crimson-peaks") else 16
            o.append(text(X, Y, REGIONS[rid]["name"].upper(), size, pal, an, 600, sp, pal["region_text"], opacity=0.85))
        # sea names
        for (x, y, s, sp) in [(26, 2.2, "THE HOARWATER", 8), (30, 104, "THE SALTREACH", 7)]:
            X, Y = P(x, y); o.append(text(X, Y, s, 15, pal, "middle", 500, sp, pal["sea_line"], italic=True, opacity=0.55, halo=False))
        X, Y = P(109.5, 78)
        o.append(f'<g transform="rotate(90 {X:.0f} {Y:.0f})">' + text(X, Y, "THE DAWNWARD SEA", 15, pal, "middle", 500, 6, pal["sea_line"], italic=True, opacity=0.55, halo=False) + "</g>")
        X, Y = P(-8.5, 56)
        o.append(f'<g transform="rotate(-90 {X:.0f} {Y:.0f})">' + text(X, Y, "THE WESTERN DEEP", 15, pal, "middle", 500, 6, pal["sea_line"], italic=True, opacity=0.55, halo=False) + "</g>")
        # Underdeep inset
        ix, iy, iw, ih = PS(86.6, 25.2) + (PS(99.4, 46.8)[0] - PS(86.6, 25.2)[0], PS(99.4, 46.8)[1] - PS(86.6, 25.2)[1])   # fixed spot on the chart
        o.append(f'<rect x="{ix}" y="{iy}" width="{iw}" height="{ih}" rx="6" fill="{pal["bg"]}" fill-opacity=".92" stroke="{pal["frame"]}" stroke-opacity=".7" stroke-width="1.4"/>')
        o.append(text(ix + iw / 2, iy + 18, "BENEATH THE GREYRIDGE", 10.5, pal, "middle", 700, 1.5, pal["region_text"], halo=False))
        o.append(text(ix + iw / 2, iy + 33, "The Underdeep", 13, pal, "middle", 600, 1, pal["text_soft"], italic=True, halo=False))
        for k in range(14):
            cx_ = ix + 14 + (k * 37) % (iw - 28); cy_ = iy + 48 + (k * 53) % (ih - 60)
            o.append(f'<path d="M{cx_ - 6:.1f} {cy_:.1f} q6 -8 12 0" fill="none" stroke="{pal["sea_line"]}" stroke-opacity=".25"/>')
        dx, dy = P(89, 60)
        o.append(f'<path d="M{dx:.1f} {dy - 8:.1f} C{dx + 20:.1f} {dy - 60:.1f} {ix + iw * 0.3:.1f} {iy + ih + 40:.1f} {ix + iw * 0.3:.1f} {iy + ih:.1f}" fill="none" stroke="{pal["ink"]}" stroke-opacity=".6" stroke-dasharray="3 4"/>')
        # places
        shown = [p for p in PLACES if p["slug"] not in FRONTIER_SLUGS]
        labels = label_positions([p for p in shown if p["region"] != "underdeep"])
        for p in shown:
            if p["region"] == "underdeep":
                X, Y = P(p["x"], p["y"]); labels[p["slug"]] = (X + 10, Y + 4, "start")
        for p in shown:
            X, Y = P(p["x"], p["y"])
            col = pal["place"] if p["discovered"] else pal["text_soft"]
            o.append(KIND_ICON[p["kind"]](round(X, 1), round(Y, 1), col, pal["place_ink"]))
        for p in shown:
            lx, ly, an = labels[p["slug"]]
            size = 15 if p["kind"] == "city" else 12.5
            if p["region"] == "underdeep": size = 11
            o.append(text(lx, ly, p["name"], size, pal, an, 700 if p["kind"] == "city" else 600, 0.3,
                          pal["text"] if p["discovered"] else pal["text_soft"], italic=not p["discovered"]))
        # title cartouche
        tx, ty = 18, H + 8
        o.append(f'<g><rect x="{tx}" y="{ty}" width="300" height="84" rx="6" fill="{pal["bg"]}" fill-opacity=".85" stroke="{pal["frame"]}" stroke-opacity=".7"/>'
                 + text(tx + 150, ty + 38, "CALDRETH", 30, pal, "middle", 700, 8, pal["region_text"], halo=False)
                 + text(tx + 150, ty + 62, "Season I · The Wyrm Beneath the Peaks", 12.5, pal, "middle", 600, 1, pal["text_soft"], halo=False)
                 + "</g>")
        # legend
        lx0, ly0 = 1250, H + 30
        o.append(f'<rect x="{lx0 - 16}" y="{ly0 - 22}" width="318" height="88" rx="6" fill="{pal["bg"]}" fill-opacity=".85" stroke="{pal["frame"]}" stroke-opacity=".5"/>')
        for i, (k, lab) in enumerate([("city", "City"), ("town", "Town"), ("village", "Village"), ("dungeon", "Dungeon"), ("ruin", "Ruin"), ("wild", "Wilds"), ("landmark", "Landmark"), ("road", "Road")]):
            X = lx0 + (i % 4) * 76; Y = ly0 + (i // 4) * 30
            o.append(KIND_ICON[k](X, Y, pal["place"], pal["place_ink"]) + text(X + 12, Y + 4.5, lab, 12, pal, "start", 600, 0.5, pal["text_soft"], font=UI, halo=False))
        o.append(text(lx0 + 143, ly0 + 56, "Italic names: not yet discovered by players", 11, pal, "middle", 500, 0.3, pal["text_soft"], italic=True, font=UI, halo=False))
        # compass
        cx_, cy_ = 1530, 120
        o.append(f'<g stroke="{pal["frame"]}" fill="none" opacity=".75"><circle cx="{cx_}" cy="{cy_}" r="34"/><circle cx="{cx_}" cy="{cy_}" r="26" stroke-dasharray="2 3"/>'
                 f'<path d="M{cx_} {cy_ - 46} L{cx_ + 6} {cy_ - 6} L{cx_} {cy_} L{cx_ - 6} {cy_ - 6} Z" fill="{pal["frame"]}"/><path d="M{cx_} {cy_ + 46} L{cx_ + 6} {cy_ + 6} L{cx_} {cy_} L{cx_ - 6} {cy_ + 6} Z"/>'
                 f'<path d="M{cx_ - 46} {cy_} L{cx_ - 6} {cy_ - 6} L{cx_} {cy_} L{cx_ - 6} {cy_ + 6} Z"/><path d="M{cx_ + 46} {cy_} L{cx_ + 6} {cy_ - 6} L{cx_} {cy_} L{cx_ + 6} {cy_ + 6} Z"/></g>'
                 + text(cx_, cy_ - 52, "N", 14, pal, "middle", 700, 0, pal["region_text"], halo=False))
        # scale bar: the chart is about 496 leagues across (124 map units of 4 leagues)
        sx0, sy0 = 360, H + 62
        o.append(f'<g stroke="{pal["frame"]}" opacity=".8"><path d="M{sx0} {sy0} h160 M{sx0} {sy0 - 5} v10 M{sx0 + 80} {sy0 - 4} v8 M{sx0 + 160} {sy0 - 5} v10"/></g>'
                 + text(sx0 + 80, sy0 - 10, "about 50 leagues · 2½ days' ride", 11, pal, "middle", 600, 0.5, pal["text_soft"], font=UI, halo=False))
    # frame
    o.append(f'<rect x="5" y="5" width="{W - 10}" height="{H - 10}" fill="none" stroke="{pal["frame"]}" stroke-opacity=".55" stroke-width="2"/>'
             f'<rect x="11" y="11" width="{W - 22}" height="{H - 22}" fill="none" stroke="{pal["frame"]}" stroke-opacity=".25" stroke-width="1"/>')
    if mode == "atlas":
        o.append(f'<rect x="5" y="{H + 2}" width="{W - 10}" height="{FH - 7}" fill="none" stroke="{pal["frame"]}" stroke-opacity=".35" stroke-width="1"/>')
    o.append("</svg>")
    return "\n".join(o), regions, land

def geo_ts(regions):
    lines = ["// Generated by presentation/world/draw_map.py. Region outlines and label anchors for the world map (1600 x 900).",
             "// The site fogs a region until a location in it is discovered.", "",
             "export type WorldRegionGeo = { id: string; name: string; path: string; label: [number, number]; spacing: number };",
             "export const WORLD_VIEWBOX = { w: 1600, h: 900 } as const;", "",
             "export const WORLD_REGIONS: WorldRegionGeo[] = ["]
    for rid, g in regions.items():
        if g.is_empty or rid not in REGION_LABEL: continue
        x, y, sp, _an = REGION_LABEL[rid]
        simp = g.simplify(3)
        lx, ly = (x - X0) * 100 / SPAN, (y - Y0) * 100 / SPAN
        lines.append(f'  {{ id: "{rid}", name: {json.dumps(REGIONS[rid]["name"])}, path: "{path_of(simp)}", label: [{lx:.1f}, {ly:.1f}], spacing: {sp} }},')
    lines.append("];")
    lines.append("")
    return "\n".join(lines)

if __name__ == "__main__":
    (HERE / "map").mkdir(exist_ok=True)
    svg, regions, land = draw("atlas", "dark")
    (HERE / "map" / "caldreth_atlas.svg").write_text(svg)
    svg_p, _, _ = draw("atlas", "parchment")
    (HERE / "map" / "caldreth_atlas_parchment.svg").write_text(svg_p)
    terrain, _, _ = draw("terrain", "dark")
    (ROOT / "public" / "world").mkdir(parents=True, exist_ok=True)
    (ROOT / "public" / "world" / "map-terrain.svg").write_text(terrain)
    (ROOT / "src" / "lib" / "worldGeo.ts").write_text(geo_ts(regions))
    print("map written:", {k: round(v.area) for k, v in regions.items()})
