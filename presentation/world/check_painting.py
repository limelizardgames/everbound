#!/usr/bin/env python3
"""Check a painted world map against Caldreth's geography, and install it on the site.

    python3 presentation/world/check_painting.py path/to/painting.png            # writes <name>_overlay.jpg
    python3 presentation/world/check_painting.py path/to/painting.png --install  # also puts it on the site

The painting must be the 16:9 plate (caldreth_plate.png) painted over, or the 3:2 plate (caldreth_plate_3x2.png)
with the map kept inside the same band: the 3:2 band is cropped off automatically.
The overlay draws the true coast, rivers, roads and every place on top of the painting in bright colours, so you
can see at a glance whether anything drifted. Places must land on the right ground: a town on its river, a port
on the coast, Hammerdeep in the mountains.
--install saves the painting as presentation/world/map/caldreth_painted.jpg and the site's map background as
public/world/map-terrain.webp (2400 px wide). The site draws its own pins, labels and fog on top, so the painting
must have no text, no place icons and no buildings at hidden places.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))


def load(path):
    im = Image.open(path).convert("RGB")
    w, h = im.size
    ratio = w / h
    if abs(ratio - 16 / 9) < 0.02:
        return im
    if abs(ratio - 1.5) < 0.02:  # the 3:2 plate: the map sits in a centred 16:9 band
        band = round(w * 9 / 16)
        top = (h - band) // 2
        return im.crop((0, top, w, top + band))
    raise SystemExit(f"{path}: {w} x {h} is neither 16:9 nor 3:2. Paint over caldreth_plate.png or caldreth_plate_3x2.png.")


def overlay(im):
    import draw_map as dm
    land, main, mere = dm.land_geometry()
    W = im.width
    s = W / dm.W
    out = im.copy()
    d = ImageDraw.Draw(out)

    def pts(coords): return [(x * s, y * s) for x, y in coords]
    for poly in (land.geoms if hasattr(land, "geoms") else [land]):
        d.line(pts(poly.exterior.coords), fill=(255, 40, 200), width=max(2, W // 900))
    for line in dm.RIVERS.values():
        d.line(pts([dm.P(*p) for p in line]), fill=(0, 200, 255), width=max(2, W // 1100))
    for line in dm.ROADS.values():
        d.line(pts([dm.P(*p) for p in line]), fill=(255, 200, 0), width=max(1, W // 1600))
    r = max(5, W // 300)
    for p in dm.PLACES:
        if p["region"] in ("underdeep", "galeward", "sunscour"):
            continue
        X, Y = dm.P(p["x"], p["y"]); X *= s; Y *= s
        d.ellipse([X - r, Y - r, X + r, Y + r], outline=(255, 60, 60), width=max(2, r // 3))
        d.text((X + r + 3, Y - r), p["name"], fill=(255, 255, 255), stroke_width=2, stroke_fill=(0, 0, 0))
    return out


def main():
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    src = Path(sys.argv[1])
    im = load(src)
    ov = overlay(im)
    dst = src.with_name(src.stem + "_overlay.jpg")
    ov.save(dst, quality=85)
    print(f"overlay: {dst}  (pink = coast, blue = rivers, yellow = roads, red rings = places)")
    if "--install" in sys.argv:
        keep = HERE / "map" / "caldreth_painted.jpg"
        im.save(keep, quality=90)
        web = im.resize((2400, round(2400 * im.height / im.width)), Image.LANCZOS)
        web.save(ROOT / "public" / "world" / "map-terrain.webp", "WEBP", quality=80, method=6)
        print(f"installed: {keep} and public/world/map-terrain.webp")


if __name__ == "__main__":
    main()
