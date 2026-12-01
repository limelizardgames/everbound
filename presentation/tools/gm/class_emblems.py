#!/usr/bin/env python3
"""Draws the six class emblems used as pictures for class abilities in the GM search.

    python3 presentation/tools/gm/class_emblems.py   (then build_gm_reference.py)

Writes presentation/cards/art/emblems/class-<class>.svg and public/ref-art/class-<class>.webp (480 x 359).
Simple gold-on-midnight seals in the site's colours; a stand-in until painted class art exists.
"""
import subprocess, os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
SVG_DIR = ROOT / "presentation" / "cards" / "art" / "emblems"
OUT = ROOT / "public" / "ref-art"
GOLD, GOLD_SOFT, BG, BG2 = "#D9B46A", "#9C7E44", "#0E1626", "#1B2740"

GLYPHS = {
    # Vanguard: a kite shield with a raised boss and a bar, The Unyielding Front
    "vanguard": '<path d="M0 -62 L48 -44 Q48 22 0 64 Q-48 22 -48 -44 Z" fill="none" stroke-width="7"/>'
                '<path d="M0 -44 V44 M-30 -18 H30" stroke-width="6"/><circle r="11" fill="{g}" stroke="none"/>',
    # Wildstrider: an arrow through a leaf, The Path Unseen
    "wildstrider": '<path d="M-44 44 Q-46 -30 40 -46 Q46 30 -44 44 Z" fill="none" stroke-width="6"/>'
                   '<path d="M-44 44 L40 -46" stroke-width="4"/><path d="M-62 62 L58 -58" stroke-width="6"/>'
                   '<path d="M58 -58 L36 -54 M58 -58 L54 -36" stroke-width="6"/><path d="M-62 62 l-4 -16 M-62 62 l16 4 M-54 54 l-4 -16 M-54 54 l16 4" stroke-width="4"/>',
    # Shadowblade: a dagger before a crescent moon, The Silent Edge
    "shadowblade": '<path d="M26 -56 A60 60 0 1 0 26 56 A46 46 0 1 1 26 -56 Z" fill="{g}" fill-opacity=".25" stroke-width="5"/>'
                   '<path d="M14 -64 L24 18 L4 18 Z" fill="{g}" stroke="none"/><path d="M-6 18 H34" stroke-width="7"/>'
                   '<path d="M14 18 V46" stroke-width="7"/><circle cx="14" cy="54" r="7" fill="{g}" stroke="none"/>',
    # Luminary: a bell inside a sunburst, The Light That Endures
    "luminary": ''.join(f'<path d="M0 -50 V-66" stroke-width="5" transform="rotate({a})"/>' for a in range(0, 360, 30))
                + '<path d="M-30 26 Q-30 -36 0 -38 Q30 -36 30 26 L38 34 H-38 Z" fill="{g}" fill-opacity=".2" stroke-width="6"/>'
                  '<circle cy="44" r="8" fill="{g}" stroke="none"/><path d="M0 -38 V-46" stroke-width="6"/>',
    # Arcanist: an eight-pointed star in a rune ring, The Weaver of the Arcane
    "arcanist": '<circle r="58" fill="none" stroke-width="3" stroke-dasharray="10 6"/>'
                '<path d="M0 -50 L12 -12 L50 0 L12 12 L0 50 L-12 12 L-50 0 L-12 -12 Z" fill="{g}" fill-opacity=".3" stroke-width="5"/>'
                '<path d="M0 -50 L12 -12 L50 0 L12 12 L0 50 L-12 12 L-50 0 L-12 -12 Z" fill="none" stroke-width="5" transform="rotate(45) scale(.7)"/>'
                '<circle r="8" fill="{g}" stroke="none"/>',
    # Resonant: a tuning fork sending out rings of sound, The Voice That Moves Worlds
    "resonant": '<path d="M-16 -54 V0 Q-16 18 0 18 Q16 18 16 0 V-54" fill="none" stroke-width="7"/><path d="M0 18 V60" stroke-width="7"/>'
                + ''.join(f'<path d="M{s * r * .5:.0f} {-r * .87:.0f} A{r} {r} 0 0 {1 if s > 0 else 0} {s * r * .5:.0f} {r * .87 - 30:.0f}" fill="none" stroke-width="4" stroke-opacity="{o}"/>'
                          for r, o in ((44, .9), (60, .6), (76, .35)) for s in (1, -1)),
}


def svg(cls):
    g = GLYPHS[cls].replace("{g}", GOLD)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 359" width="480" height="359">
<defs><radialGradient id="bg" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="{BG2}"/><stop offset="1" stop-color="{BG}"/></radialGradient></defs>
<rect width="480" height="359" fill="url(#bg)"/>
<g transform="translate(240 180)" stroke="{GOLD}" fill="none" stroke-linecap="round" stroke-linejoin="round">
<circle r="128" stroke="{GOLD_SOFT}" stroke-width="2"/><circle r="118" stroke="{GOLD}" stroke-width="4"/>
<circle r="108" stroke="{GOLD_SOFT}" stroke-width="1.5" stroke-dasharray="2 7"/>
<g transform="scale(1.25)">{g}</g></g></svg>'''


def main():
    SVG_DIR.mkdir(parents=True, exist_ok=True); OUT.mkdir(parents=True, exist_ok=True)
    for cls in GLYPHS:
        s = svg(cls)
        (SVG_DIR / f"class-{cls}.svg").write_text(s)
        png = subprocess.run(["rsvg-convert", "-w", "480"], input=s.encode(), capture_output=True, check=True).stdout
        subprocess.run(["convert", "png:-", "-quality", "85", str(OUT / f"class-{cls}.webp")], input=png, check=True)
    print("emblems:", ", ".join(GLYPHS))


if __name__ == "__main__":
    main()
