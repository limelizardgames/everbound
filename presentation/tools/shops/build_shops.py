#!/usr/bin/env python3
"""Build one illustrated PDF per Highmere shop (plus a market guide and GM notes) into presentation/SHOPS/.

Source of truth: presentation/docs/Everbound_Highmere_Shops_v0.1_draft.md (edit that, then rebuild).
Art: shopkeeper figures in presentation/tools/shops/keepers/ (cut-outs from ChatGPT's lineage plates, used as
stand-ins until the keepers get their own portraits) and card art in presentation/cards/art/.
Needs: pandoc, Python bs4, and Google Chrome/Chromium for the PDFs.

    python3 presentation/tools/shops/build_shops.py            # HTML + PDFs
    python3 presentation/tools/shops/build_shops.py --html-only
"""
import argparse, os, re, shutil, subprocess, sys, tempfile
from bs4 import BeautifulSoup

HERE = os.path.dirname(os.path.abspath(__file__))
P = os.path.abspath(os.path.join(HERE, '..', '..'))          # presentation/

# ---------------------------------------------------------------- shop identity (art direction lives here)
SHOPS = {
  1: dict(slug='01_Brams_Counter', sign="Bram's Counter", tag='Guild Hall Supplies', board='#5b3a29', paint='#e3bd62',
          emblem='lantern', keepers=['card:bram'],
          quote="Pay on time and we'll get on fine. Rope's by the door. Draughts are behind me, where I can see them."),
  2: dict(slug='02_Ashgrins_Forge', sign="Ashgrin's Forge", tag='Weapons · Repairs', board='#3b2822', paint='#f08a4b',
          emblem='anvil', keepers=['torvald'],
          quote="Pick her up. Feel that balance? That's Gretchen. She likes you. Gretchen doesn't like anybody."),
  3: dict(slug='03_Hide_and_Hauberk', sign='Hide & Hauberk', tag='Armour · Shields · Belts', board='#4a3526', paint='#d6b37a',
          emblem='shield', keepers=['ivetta'],
          quote="Don't tell me your size. I already know it. Tell me what's been trying to bite you."),
  4: dict(slug='04_Arcane_Exchange', sign='The Arcane Exchange', tag='Foci · Trinkets · Curious Magic', board='#2c2347', paint='#c4b2ff',
          emblem='eye', keepers=['corvin'],
          quote="Gently, please. Some of these are sleeping, and one of them dreams rather loudly."),
  5: dict(slug='05_Copper_Kettle', sign='The Copper Kettle', tag='Potions · Alchemy', board='#4b3a22', paint='#e39a57',
          emblem='kettle', keepers=['pell', 'posy'],
          quote="“Red's for healing—” “—unless it's the other red.” “It's never the other red.” “It was once.”"),
  6: dict(slug='06_Cracked_Bell_Tavern', sign='The Cracked Bell', tag='Food · Drink · Rumours', board='#5a2e22', paint='#efcd73',
          emblem='bell', keepers=['hetta'],
          quote="Sit, eat, and tell me everything. I'll know if you skip a bit. I always know."),
  7: dict(slug='07_Fenlows_Fletchery', sign="Fenlow's Fletchery", tag='Bows · Arrows · Traps', board='#2f3e2a', paint='#b7d184',
          emblem='arrows', keepers=['sabine'],
          quote="Wind's from the east. You'll want the longer string."),
  8: dict(slug='08_Chapel_of_the_Bell', sign='Chapel of the Bell', tag='Healing · Blessings', board='#3c4150', paint='#f1e8cf',
          emblem='candle', keepers=['odile'],
          quote="Sit down before you fall down. Then tell me who did this, and whether you've thanked them yet."),
  9: dict(slug='09_Magpies_Nest', sign="The Magpie's Nest", tag='Curios · Maps · Second-hand', board='#202a33', paint='#9cc0d6',
          emblem='magpie', keepers=['tamsin'],
          quote="Everything's for sale, love. Even the things that aren't mine. Especially those."),
}
QUEST_ART = [('Ash on the Campsites', 'bram'), ('Missing Caravan', 'bryn-tallow'), ('Upper Galleries', 'foreman-dagna'),
             ('Whispers', 'foreman-dagna'), ('Herbs for the Apothecary', 'mother-wren')]
QUEST_WHO = {'bram': 'Quartermaster Bram', 'bryn-tallow': 'Bryn Tallow', 'foreman-dagna': 'Foreman Dagna', 'mother-wren': 'Mother Wren'}

# ---------------------------------------------------------------- drawings
EMBLEMS = {
 'lantern': '<path d="M38 22h24l-3 8H41z"/><rect x="34" y="30" width="32" height="40" rx="4" fill="none" stroke="currentColor" stroke-width="5"/><path d="M50 40c6 7 6 14 0 20-6-6-6-13 0-20z"/><path d="M36 74h28l-4 6H40z"/><path d="M44 22c0-10 12-10 12 0" fill="none" stroke="currentColor" stroke-width="4"/>',
 'anvil': '<path d="M14 36h56c10 0 18 6 20 12H62v6c0 6 4 9 10 10v8H26v-8c6-1 10-4 10-10v-6H24c-6 0-10-5-10-12z"/><rect x="58" y="12" width="9" height="26" rx="2" transform="rotate(35 62 25)"/><rect x="62" y="6" width="22" height="11" rx="2" transform="rotate(35 73 12)"/><path d="M30 86h40" stroke="currentColor" stroke-width="5"/>',
 'shield': '<path d="M50 10l32 10v24c0 22-14 36-32 46C32 80 18 66 18 44V20z" fill="none" stroke="currentColor" stroke-width="6"/><path d="M50 20v62M26 42h48" stroke="currentColor" stroke-width="5"/><circle cx="50" cy="42" r="7"/>',
 'eye': '<path d="M50 8l36 42-36 42-36-42z" fill="none" stroke="currentColor" stroke-width="5"/><path d="M26 50c14-16 34-16 48 0-14 16-34 16-48 0z"/><circle cx="50" cy="50" r="7" fill="#fff8"/><path d="M84 14l3 7 7 3-7 3-3 7-3-7-7-3 7-3zM16 70l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>',
 'kettle': '<path d="M24 46c0-12 12-20 26-20s26 8 26 20v18c0 8-8 14-26 14S24 72 24 64z"/><path d="M76 50l16-10-6 18-10 6" /><path d="M24 50c-10 0-12 14-2 16" fill="none" stroke="currentColor" stroke-width="5"/><rect x="42" y="18" width="16" height="8" rx="3"/><path d="M40 14c-4-6 4-8 0-14M52 12c-4-6 4-8 0-14M64 14c-4-6 4-8 0-14" fill="none" stroke="currentColor" stroke-width="3" transform="translate(0 2)"/><path d="M20 84h60" stroke="currentColor" stroke-width="5"/>',
 'bell': '<path d="M50 12c-16 0-24 14-24 30v18l-10 12h68L74 60V42c0-16-8-30-24-30z"/><circle cx="50" cy="80" r="7"/><rect x="46" y="4" width="8" height="10" rx="3"/><path d="M52 16l-6 14 8 8-6 14 6 10" fill="none" stroke="#0007" stroke-width="3.5"/>',
 'arrows': '<path d="M14 86L80 20M20 86L86 20" stroke="currentColor" stroke-width="5"/><path d="M86 14l-4 18-14-14zM14 14l18 4-14 14z"/><path d="M86 86L20 20" stroke="currentColor" stroke-width="5"/><path d="M14 80l10-2-2 10zM8 74l12 2-6 8zM92 80l-10-2 2 10zM98 74l-12 2 6 8z"/>',
 'candle': '<rect x="40" y="40" width="20" height="44" rx="3"/><path d="M50 14c8 10 8 18 0 24-8-6-8-14 0-24z"/><path d="M30 88h40" stroke="currentColor" stroke-width="6"/><circle cx="50" cy="28" r="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="3 4"/>',
 'magpie': '<path d="M18 46c8-14 26-18 38-10l12-8c6-4 14 0 12 6l-6 2 8 4-12 2c-2 10-10 18-22 20L22 92l6-24c-8-4-12-12-10-22z"/><circle cx="70" cy="34" r="2.5" fill="#fff"/><path d="M40 50c8 0 14 4 16 10" fill="none" stroke="#fff9" stroke-width="4"/>',
 'scales': '<path d="M50 12v70M30 86h40M20 26h60" stroke="currentColor" stroke-width="5"/><path d="M20 26L8 54h24zM80 26L68 54h24z" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M8 54c2 8 22 8 24 0zM68 54c2 8 22 8 24 0z"/><circle cx="50" cy="12" r="5"/>',
 'quill': '<path d="M84 10C50 18 30 44 22 80l6 2c4-10 10-18 18-24 18-4 30-16 38-48z"/><path d="M22 80l-6 12" stroke="currentColor" stroke-width="4"/><path d="M14 92h40" stroke="currentColor" stroke-width="3"/>',
}

ICON = {  # 24x24 line icons
 'sword': '<path d="M19 3l2 2-11 11-2-2zM6 15l3 3-2 2-3-3zM4 20l-1 1"/><path d="M5 13l6 6"/>',
 'dagger': '<path d="M17 3l4 4-9 9-3-3z"/><path d="M8 13l3 3M6 15l3 3-3 3-3-3z"/>',
 'axe': '<path d="M5 21L17 9"/><path d="M14 4c4-1 7 2 6 6l-3 1-4-4z"/>',
 'hammer': '<path d="M5 21l9-9"/><path d="M11 6l5-3 5 5-3 5z"/>',
 'spear': '<path d="M4 20L18 6"/><path d="M15 3l6 0 0 6-3-3z"/>',
 'bow': '<path d="M6 3c8 3 12 9 15 15"/><path d="M6 3L21 18" stroke-dasharray="2 2"/><path d="M3 21l9-9M3 18v3h3"/>',
 'arrow': '<path d="M4 20L20 4M20 4h-6M20 4v6M4 20l3-1M4 20l1-3M7 17l-2 1M6 16l1-2"/>',
 'shield': '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>',
 'armour': '<path d="M8 3l4 2 4-2 4 4-3 3v11H7V10L4 7z"/><path d="M12 5v16"/>',
 'potion': '<path d="M10 3h4M10 3v5l-4 7a5 5 0 0 0 4 7h4a5 5 0 0 0 4-7l-4-7V3"/><path d="M7 15h10"/>',
 'bomb': '<circle cx="11" cy="14" r="6"/><path d="M15 9l3-3M18 6c1-2 3-2 3-2"/>',
 'wand': '<path d="M4 20L15 9"/><path d="M17 3l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM20 11l.5 1 1 .5-1 .5-.5 1-.5-1-1-.5 1-.5z"/>',
 'sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
 'music': '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
 'gem': '<path d="M6 4h12l3 5-9 12L3 9z"/><path d="M3 9h18M9 4l3 17M15 4l-3 17"/>',
 'lantern': '<path d="M9 3h6M10 3v2h4V3M8 5h8l1 13H7z"/><path d="M12 9c2 2 2 4 0 6-2-2-2-4 0-6z"/><path d="M6 20h12"/>',
 'rope': '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.5"/>',
 'food': '<path d="M3 13h18a9 9 0 0 1-18 0z"/><path d="M8 9c0-2 2-2 2-4M12 9c0-2 2-2 2-4M16 9c0-2 2-2 2-4"/>',
 'bag': '<path d="M6 8h12l1 13H5z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
 'tool': '<path d="M14 6a4 4 0 0 0 5 5l-9 9-3-3 9-9"/><path d="M5 5l4 4"/>',
 'map': '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
 'coin': '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>',
 'mug': '<path d="M5 6h11v13H5z"/><path d="M16 9h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2"/><path d="M8 3v1M11 2v2"/>',
 'curio': '<path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>',
}
ICON_RULES = [  # first match wins; tested against the lower-cased item name
 ('bomb', ['fire flask', 'oil flask', 'smoke pellet', 'flash powder', 'caltrops']),
 ('potion', ['draught', 'antidote', 'tonic', 'elixir', 'salve', 'whetstone oil']),
 ('mug', ['cider', 'tea', 'room for']),
 ('food', ['ration', 'cake', 'pie', 'roast', 'stew']),
 ('music', ['lute', 'flute', 'drum', 'voice charm']),
 ('sun', ['holy symbol', 'prayer beads']),
 ('wand', ['wand', 'orb', 'any focus']),
 ('lantern', ['lantern', 'torches', 'tinderbox']),
 ('gem', ['charm', 'lenses', 'brooch', 'mantle', 'dye', 'spyglass']),
 ('spear', ['staff', 'spear', 'pole', 'halberd']),
 ('bow', ['bow', 'sling']),
 ('arrow', ['arrows', 'bolts']),
 ('shield', ['shield', 'buckler']),
 ('armour', ['robe', 'clothes', 'jerkin', 'vest', 'leather', 'coat', 'shirt', 'brigandine', 'hauberk', 'mail', 'plate', 'armour']),
 ('dagger', ['dagger', 'knives', 'sickle', 'whip']),
 ('axe', ['axe']),
 ('hammer', ['hammer', 'maul', 'mace', 'club', 'crowbar']),
 ('sword', ['sword', 'rapier', 'any weapon']),
 ('rope', ['rope', 'grappling', 'climbing', 'manacles', 'snare', 'trap']),
 ('bag', ['pack', 'belt', 'bandolier', 'tent', 'waterskin']),
 ('map', ['map', 'chart', 'ink', 'chalk']),
 ('tool', ['kit', 'tools', 'whistle']),
 ('coin', ['repairs', 'tending', 'rite']),
]

def icon_for(name):
    n = name.lower()
    for key, words in ICON_RULES:
        if any(w in n for w in words):
            return key
    return 'curio'

def svg_icon(key, cls='ic'):
    return (f'<svg class="{cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" '
            f'stroke-linecap="round" stroke-linejoin="round">{ICON[key]}</svg>')

def svg_emblem(key, color):
    return f'<svg viewBox="0 0 100 100" class="emb" style="color:{color};fill:{color}">{EMBLEMS[key]}</svg>'

def sign_svg(cfg):
    """A hanging wooden shop sign on an iron bracket, with the shop's emblem and name."""
    b, p = cfg['board'], cfg['paint']
    name = cfg['sign'].replace('&', '&amp;')
    size = 40 if len(cfg['sign']) <= 16 else 34
    return f'''<svg class="sign" viewBox="0 0 760 210" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{b}" stop-opacity=".92"/><stop offset=".5" stop-color="{b}"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></linearGradient>
  <pattern id="grain" width="120" height="14" patternUnits="userSpaceOnUse"><path d="M0 7c30-5 60 5 120 0" stroke="#fff" stroke-opacity=".06" fill="none" stroke-width="2"/></pattern></defs>
  <path d="M8 18h620" stroke="#2a211b" stroke-width="10" stroke-linecap="round"/>
  <path d="M8 18v44M8 50c40 0 60-24 60-32" stroke="#2a211b" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M600 12c18-14 40 4 26 18-10 10-26 2-20-8" stroke="#2a211b" stroke-width="6" fill="none"/>
  <path d="M150 18v34M560 18v34" stroke="#2a211b" stroke-width="4" stroke-dasharray="7 4"/>
  <rect x="86" y="52" width="540" height="142" rx="16" fill="url(#wood)" stroke="#20160f" stroke-width="5"/>
  <rect x="86" y="52" width="540" height="142" rx="16" fill="url(#grain)"/>
  <rect x="100" y="66" width="512" height="114" rx="10" fill="none" stroke="{p}" stroke-width="2.5" stroke-opacity=".75"/>
  <circle cx="102" cy="68" r="4" fill="{p}"/><circle cx="610" cy="68" r="4" fill="{p}"/><circle cx="102" cy="178" r="4" fill="{p}"/><circle cx="610" cy="178" r="4" fill="{p}"/>
  <g transform="translate(116 76) scale(.94)" style="color:{p};fill:{p}">{EMBLEMS[cfg['emblem']]}</g>
  <text x="400" y="128" text-anchor="middle" font-family="Cardo, 'GFS Baskerville', serif" font-weight="700" font-size="{size}" fill="{p}" letter-spacing="1">{name}</text>
  <text x="400" y="162" text-anchor="middle" font-family="Cardo, serif" font-size="17" fill="{p}" fill-opacity=".85" letter-spacing="3">{cfg['tag'].upper().replace('&', '&amp;')}</text>
</svg>'''

def map_svg():
    """A simple illustrated plan of the Market Quarter (proposed layout)."""
    pins = [  # (n, x, y, label)
        (1, 380, 166, "Bram's Counter (Guild Hall)"), (8, 452, 140, 'Chapel of the Bell'), (4, 308, 140, 'Arcane Exchange'),
        (6, 380, 262, 'The Cracked Bell'), (9, 250, 300, "Magpie's Nest"), (5, 566, 244, 'Copper Kettle'),
        (2, 690, 372, "Ashgrin's Forge"), (3, 612, 306, 'Hide & Hauberk'), (7, 160, 70, "Fenlow's Fletchery")]
    out = ['<svg class="map" viewBox="0 0 760 430" xmlns="http://www.w3.org/2000/svg">',
           '<rect x="6" y="6" width="748" height="418" rx="14" fill="#efe2c4" stroke="#6b5235" stroke-width="3"/>',
           '<path d="M540 10C590 110 640 150 760 186" stroke="#9fc1cf" stroke-width="16" fill="none" opacity=".8"/>',
           ''.join(f'<g fill="#8fa86a" stroke="#5f7a45" stroke-width="1.5"><circle cx="{x}" cy="{y}" r="11"/><circle cx="{x+13}" cy="{y+5}" r="9"/><circle cx="{x-11}" cy="{y+6}" r="8"/></g>'
                   for x, y in ((80, 150), (110, 250), (640, 90), (230, 400), (470, 395), (700, 290), (300, 40), (60, 300))),
           '<path d="M30 400C120 330 180 340 250 300S330 250 380 220 470 210 600 300 700 380 740 410" stroke="#c9b48a" stroke-width="26" fill="none" stroke-linecap="round"/>',
           '<path d="M380 220L380 40M380 220L160 70" stroke="#c9b48a" stroke-width="20" fill="none" stroke-linecap="round"/>',
           '<path d="M520 250L700 230" stroke="#c9b48a" stroke-width="14" fill="none" stroke-linecap="round"/>',
           '<ellipse cx="380" cy="235" rx="78" ry="42" fill="#dcc9a0" stroke="#a88d5e" stroke-width="2"/>',
           '<text x="380" y="240" text-anchor="middle" font-family="Cardo,serif" font-size="14" fill="#6b5235" font-style="italic">Market Square</text>',
           '<g transform="translate(362 108)"><rect width="36" height="44" fill="#d8d0bf" stroke="#5c4a36" stroke-width="2"/><path d="M-4 0h44L18 -30z" fill="#8a6d4a" stroke="#5c4a36" stroke-width="2"/></g>',
           '<text x="380" y="68" text-anchor="middle" font-family="Cardo,serif" font-size="13" fill="#5c4a36">Guild Hall &amp; Great Bell</text>',
           '<text x="640" y="408" font-family="Cardo,serif" font-size="13" fill="#6b5235" font-style="italic">Anvil Row</text>',
           '<text x="96" y="46" font-family="Cardo,serif" font-size="13" fill="#6b5235" font-style="italic">North Gate Road ↑</text>',
           '<text x="40" y="380" font-family="Cardo,serif" font-size="13" fill="#6b5235" font-style="italic">to the Ashen Road ↙</text>',
           '<text x="676" y="246" font-family="Cardo,serif" font-size="13" fill="#6b5235" font-style="italic">Mill banks →</text>',
           '<g transform="translate(690 60)" fill="#6b5235" font-family="Cardo,serif" font-size="12" text-anchor="middle"><path d="M0-26l6 22L0 0l-6-4z"/><text y="16">N</text></g>']
    for n, x, y, label in pins:
        out.append(f'<g><circle cx="{x}" cy="{y}" r="15" fill="#6d2e46" stroke="#f4e7c7" stroke-width="3"/>'
                   f'<text x="{x}" y="{y+5}" text-anchor="middle" font-family="Cardo,serif" font-weight="700" font-size="15" fill="#fff">{n}</text></g>')
    out.append('</svg>')
    return ''.join(out)

# ---------------------------------------------------------------- markdown → sections
def split_sections(md):
    md = md.replace('\r\n', '\n')
    parts = re.split(r'^## ', md, flags=re.M)
    head, secs = parts[0], {}
    for p in parts[1:]:
        title, _, body = p.partition('\n')
        secs[title.strip()] = body
    return head, secs

def pandoc(md):
    return subprocess.run(['pandoc', '-f', 'gfm+raw_html', '-t', 'html5'], input=md, capture_output=True,
                          text=True, check=True).stdout

def tidy_md(md):
    # pandoc needs a blank line before a table
    out = []
    for line in md.split('\n'):
        if line.startswith('|') and out and out[-1].strip() and not out[-1].startswith('|'):
            out.append('')
        out.append(line)
    return '\n'.join(out).replace('---\n', '').replace('<div style="page-break-before:always"></div>', '')

def card_img(card_dir, art):
    return os.path.join(card_dir, art + '.jpg')

def decorate(html, card_dir):
    """Icons on item names, coin prices, rarity badges, locked 'behind the counter' panels, quest-giver portraits."""
    s = BeautifulSoup(html, 'html.parser')
    for table in s.find_all('table'):
        heads = [th.get_text(strip=True).lower() for th in table.find_all('th')]
        col = lambda *names: next((i for i, h in enumerate(heads) if any(h.startswith(n) for n in names)), None)
        ip, ir, iw = col('price'), col('rarity', 'type'), col('available when')
        first_is_item = heads and heads[0] not in ('d6', 'if you\'re a…', 'shop', 'difficulty')
        last_art = None
        for tr in table.find_all('tr'):
            tds = tr.find_all('td')
            if not tds:
                continue
            if first_is_item:
                name = ' '.join(tds[0].get_text(' ', strip=True).split())
                tds[0].insert(0, BeautifulSoup(svg_icon(icon_for(name)), 'html.parser'))
                tds[0]['class'] = tds[0].get('class', []) + ['item'] + (['nw'] if len(name) <= 24 else [])
            if ip is not None and ip < len(tds):
                txt = tds[ip].get_text(' ', strip=True)
                m = re.fullmatch(r'(\d+)\s*gold\s*(✎?)', txt)
                if m:
                    tds[ip].clear()
                    tds[ip].append(BeautifulSoup(f'<span class="coin">{svg_icon("coin", "ci")}<b>{m.group(1)}</b>'
                                                 f'<small>gp</small>{"<i class=pen>✎</i>" if m.group(2) else ""}</span>', 'html.parser'))
                tds[ip]['class'] = tds[ip].get('class', []) + ['price']
            if ir is not None and ir < len(tds) and heads[ir] == 'rarity':
                txt = tds[ir].get_text(' ', strip=True)
                r = next((k for k in ('Uncommon', 'Common', 'Rare', 'Cosmetic') if k in txt), None)
                if r:
                    rest = txt.replace(r, '').strip()
                    tds[ir].clear()
                    tds[ir].append(BeautifulSoup(f'<span class="rar {r.lower()}">{r}</span>' + (f' <small>{rest}</small>' if rest else ''), 'html.parser'))
            if iw is not None and iw < len(tds):
                txt = ' '.join(tds[iw].get_text(' ', strip=True).split())
                art = next((a for k, a in QUEST_ART if k in txt), None)
                if art is None and txt.lower().startswith('same as above'):
                    art = last_art
                if art and os.path.exists(card_img(card_dir, art)):
                    tds[iw].insert(0, BeautifulSoup(f'<img class="qa" src="file://{card_img(card_dir, art)}" title="{QUEST_WHO[art]}">', 'html.parser'))
                    last_art = art
    # "Everyday stock" / "Behind the counter" headings
    for p in s.find_all('p'):
        strong = p.find('strong')
        if not strong or p.contents[0] is not strong:
            continue
        label = strong.get_text(strip=True)
        if label == 'Behind the counter':
            panel = s.new_tag('div', attrs={'class': 'locked'})
            note = p.get_text(' ', strip=True)[len(label):].strip()
            panel.append(BeautifulSoup('<div class="lockhead"><svg viewBox="0 0 24 24" class="lk" fill="none" stroke="currentColor" stroke-width="2">'
                                       '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><circle cx="12" cy="16" r="1.5"/></svg>'
                                       '<span>Behind the counter</span><em>Better stock, unlocked when the world changes. Usually because of you.</em></div>', 'html.parser'))
            if note:
                panel.append(BeautifulSoup(f'<p>{note}</p>', 'html.parser'))
            sib = p.find_next_sibling()
            p.replace_with(panel)
            if sib is not None and sib.name == 'table':
                panel.append(sib.extract())
        elif label.startswith('Everyday stock'):
            rest = p.get_text(' ', strip=True)[len('Everyday stock'):].strip()
            p.replace_with(BeautifulSoup(f'<h3 class="stock">Everyday stock {f"<small>{rest}</small>" if rest else ""}</h3>', 'html.parser'))
    return str(s)

# ---------------------------------------------------------------- page template
CSS = r"""
@page { size: Letter; margin: 0; }
html { background: #ecdcb8; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font: 11pt/1.42 'Crimson Text', 'Cardo', Georgia, serif; color: #2b2118; }
.sheet { padding: 0.5in 0.62in 0.62in; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
.frame { position: fixed; inset: 0.2in; pointer-events: none; z-index: -1;
  background: radial-gradient(ellipse at 20% 10%, #fbf3df 0, transparent 55%), radial-gradient(ellipse at 85% 90%, #e6d4ad 0, transparent 60%),
              radial-gradient(ellipse at 50% 50%, #f6ecd5 0, #ecdcb8 100%);
  border: 2px solid #8a6b44; outline: 1px solid #8a6b4466; outline-offset: -7px; border-radius: 6px; }
.frame .c { position: absolute; width: 46px; height: 46px; color: #8a6b44; }
.frame .c.tl { top: 4px; left: 4px } .frame .c.tr { top: 4px; right: 4px; transform: scaleX(-1) }
.frame .c.bl { bottom: 4px; left: 4px; transform: scaleY(-1) } .frame .c.br { bottom: 4px; right: 4px; transform: scale(-1) }
.foot { position: fixed; bottom: 0.3in; left: 0; right: 0; text-align: center; font: italic 8.5pt Cardo, serif; color: #7a6346; }
h1, h2, h3 { font-family: Cardo, 'GFS Baskerville', serif; color: var(--ink, #4a2a1c); }
h2 { font-size: 15pt; margin: 14pt 0 5pt; border-bottom: 1.5px solid #b79a6c; padding-bottom: 2pt; page-break-after: avoid; }
h3 { font-size: 12.5pt; margin: 12pt 0 4pt; page-break-after: avoid; }
h3.stock { display: flex; align-items: baseline; gap: 8px; border-bottom: 1px dashed #b79a6c; padding-bottom: 2pt; }
h3.stock small { font: italic 10pt 'Crimson Text', serif; color: #7a6346; }
.sign { width: 92%; display: block; margin: -8px auto 0; }
.where { text-align: center; font-style: italic; color: #6d5538; margin: 0 0 4pt; }
.keeper { display: grid; grid-template-columns: 1.7in 1fr; gap: 14pt; align-items: end; margin: 4pt 0 10pt; page-break-inside: avoid; }
.keeper.two { grid-template-columns: 2.9in 1fr; }
.figs { position: relative; height: 1.9in; display: flex; justify-content: center; align-items: flex-end; }
.figs::before { content: ""; position: absolute; left: 6%; right: 6%; bottom: 0; top: 10%; border-radius: 50% 50% 8px 8px / 38% 38% 8px 8px;
  background: radial-gradient(circle at 50% 35%, var(--paint) 0, color-mix(in srgb, var(--board) 55%, #f3e8cf) 75%); opacity: .55; border: 2px solid color-mix(in srgb, var(--board) 60%, #fff); }
.figs img { position: relative; height: 1.84in; filter: drop-shadow(0 4px 4px #0004); }
.figs.two img { height: 1.78in; margin: 0 -10px; }
.figs img.card { height: auto; width: 1.55in; border-radius: 50% / 42%; border: 4px solid var(--board); box-shadow: 0 0 0 3px var(--paint), 0 5px 10px #0005; aspect-ratio: 4/5; object-fit: cover; margin-bottom: .2in; }
.who h2 { border: 0; margin: 0 0 3pt; font-size: 17pt; }
.who p { margin: 0 0 8pt; }
.bubble { position: relative; background: #fffaf0; border: 2px solid var(--board); border-radius: 14px; padding: 9pt 12pt; font: italic 12pt/1.35 Cardo, serif; color: #3a2a1d; box-shadow: 3px 3px 0 color-mix(in srgb, var(--board) 30%, transparent); }
.bubble::before { content: ""; position: absolute; left: -14px; bottom: 18px; border: 8px solid transparent; border-right: 12px solid var(--board); }
.bubble::after { content: ""; position: absolute; left: -9px; bottom: 20px; border: 6px solid transparent; border-right: 9px solid #fffaf0; }
.note { font-size: 10pt; color: #4d3b2a; }
table { width: 100%; border-collapse: separate; border-spacing: 0; margin: 4pt 0 10pt; font-size: 10pt; page-break-inside: auto;
  background: #fffaf0b0; border: 1.5px solid #b79a6c; border-radius: 8px; overflow: hidden; }
thead th { background: var(--board); color: var(--paint); font: 700 9.5pt Cardo, serif; letter-spacing: .6px; text-transform: uppercase; text-align: left; padding: 5pt 7pt; }
td { padding: 3.6pt 7pt; border-top: 1px solid #e3d3b2; vertical-align: middle; }
tr { page-break-inside: avoid; }
tbody tr:nth-child(even) td { background: #f6ecd6a0; }
td.item { font-weight: 600; } td.item.nw { white-space: nowrap; }
.locked td:last-child { width: 30%; font-size: 9.5pt; } .locked td:nth-child(3) { min-width: 1in; }
td.item .ic { width: 17px; height: 17px; vertical-align: -4px; margin-right: 6px; color: var(--board); }
td.price { text-align: right; width: 1px; } td.price:has(.coin) { white-space: nowrap; } .locked td.price:not(:has(.coin)) { min-width: 1.1in; text-align: left; font-size: 9pt; }
.coin { display: inline-flex; align-items: center; gap: 3px; background: linear-gradient(#f9df8b, #d9a93d); border: 1px solid #9c7420; color: #4a3308; border-radius: 999px; padding: 1px 8px 1px 3px; }
.coin .ci { width: 15px; height: 15px; color: #7a5510; } .coin b { font: 700 10.5pt Cardo, serif; } .coin small { font-size: 8pt; }
.pen { font-style: normal; color: #8a3b2b; margin-left: 2px; }
.rar { display: inline-block; font: 700 8.5pt Cardo, serif; letter-spacing: .5px; padding: 1px 7px; border-radius: 4px; text-transform: uppercase; border: 1px solid; }
.rar.common { color: #555; border-color: #999; background: #fff } .rar.uncommon { color: #1f6a32; border-color: #2f8a48; background: #e8f6ec }
.rar.rare { color: #1c4f8a; border-color: #2c6bb3; background: #e6f0fb } .rar.cosmetic { color: #7a3b7a; border-color: #a35aa3; background: #f7ebf7 }
.locked { margin: 9pt 0; padding: 10pt 12pt 2pt; border-radius: 10px; page-break-inside: avoid;
  background: linear-gradient(135deg, #3a2a20, #24180f); color: #f2e6cc; border: 3px solid #1a110b; box-shadow: inset 0 0 0 2px #c9a35a88; }
.locked .lockhead { display: flex; align-items: center; gap: 8px; margin-bottom: 6pt; flex-wrap: wrap; }
.locked .lk { width: 20px; height: 20px; color: #e3bd62; }
.locked .lockhead span { font: 700 13pt Cardo, serif; color: #e3bd62; }
.locked .lockhead em { font-size: 9.5pt; color: #d9c7a3; flex-basis: 100%; }
.locked table { background: #fff8ea; color: #2b2118; }
.locked thead th { background: #6b4a22; color: #fbe7b0; }
img.qa { width: 34px; height: 34px; border-radius: 50%; object-fit: cover; float: left; margin: 0 6px 0 0; border: 2px solid #6b4a22; }
blockquote { margin: 8pt 0; padding: 6pt 12pt; background: #fffaf0; border-left: 4px solid var(--board); border-radius: 0 8px 8px 0; font-style: italic; }
.tip { margin: 10pt 0; padding: 8pt 12pt; background: #fffaf0; border: 1.5px dashed var(--board); border-radius: 10px; font-size: 10pt; }
.dir { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8pt; margin: 8pt 0 12pt; }
.dir div { background: #fffaf0b0; border: 1.5px solid #b79a6c; border-radius: 10px; padding: 6pt 8pt; display: grid; grid-template-columns: 40px 1fr; gap: 6pt; align-items: center; page-break-inside: avoid; }
.dir .emb { width: 40px; height: 40px; }
.dir b { font: 700 11pt Cardo, serif; display: block; } .dir small { color: #6d5538; font-size: 8.8pt; line-height: 1.25; display: block; }
.dir .n { font: 700 9pt Cardo, serif; color: #6d2e46; }
.map { width: 86%; display: block; margin: 2pt auto 6pt; }
.title { text-align: center; margin: 0 0 6pt; } .title h1 { font-size: 26pt; margin: 4pt 0 0; } .title p { margin: 0; font-style: italic; color: #6d5538; }
.title .emb { width: 54px; height: 54px; }
td img.kp { width: 46px; height: 46px; object-fit: cover; object-position: top; border-radius: 50%; border: 2px solid #8a6b44; background: #e9dcc0; }
ul { padding-left: 16pt; } li { margin: 2pt 0; }
"""

CORNER = ('<svg class="c {p}" viewBox="0 0 46 46" fill="none" stroke="currentColor" stroke-width="2">'
          '<path d="M4 42V12C4 7 7 4 12 4h30"/><path d="M10 36V16c0-3 3-6 6-6h20"/><circle cx="12" cy="12" r="3" fill="currentColor"/>'
          '<path d="M18 18c6 0 8 4 4 7s-7-2-3-4"/></svg>')

def page(title, body, board='#5b3a29', paint='#e3bd62', foot=''):
    corners = ''.join(CORNER.format(p=p) for p in ('tl', 'tr', 'bl', 'br'))
    return (f'<!DOCTYPE html><html><head><meta charset="utf-8"><title>{title}</title><style>{CSS}</style></head>'
            f'<body style="--board:{board};--paint:{paint};--ink:{board}"><div class="frame">{corners}</div>'
            f'<div class="foot">{foot}</div><div class="sheet">{body}</div></body></html>')

def keeper_block(cfg, keeper_html, keeper_dir, card_dir):
    imgs = []
    for k in cfg['keepers']:
        if k.startswith('card:'):
            imgs.append(f'<img class="card" src="file://{card_img(card_dir, k[5:])}">')
        else:
            imgs.append(f'<img src="file://{os.path.join(keeper_dir, k + ".png")}">')
    two = ' two' if len(imgs) > 1 else ''
    soup = BeautifulSoup(keeper_html, 'html.parser')
    strong = soup.find('strong')
    name = strong.get_text(strip=True).rstrip(':') if strong else ''
    if strong:
        strong.decompose()
    desc = soup.get_text(' ', strip=True).lstrip(':, ').strip()
    desc = desc[0].upper() + desc[1:] if desc else desc
    return (f'<div class="keeper{two}"><div class="figs{two}">{"".join(imgs)}</div>'
            f'<div class="who"><h2>{name}</h2><p>{desc}</p><div class="bubble">{cfg["quote"]}</div></div></div>')

def build(md_path, keeper_dir, card_dir, out_dir, html_dir, pdf=True):
    md_path, keeper_dir, card_dir, out_dir, html_dir = map(os.path.abspath, (md_path, keeper_dir, card_dir, out_dir, html_dir))
    md = open(md_path, encoding='utf-8').read()
    head, secs = split_sections(md)
    os.makedirs(out_dir, exist_ok=True); os.makedirs(html_dir, exist_ok=True)
    foot = 'Everbound · The Market Quarter of Highmere · draft v0.1 · ✎ marks a proposed price or rule awaiting approval'
    built = []

    # ---- each shop
    for title, body in secs.items():
        m = re.match(r'(\d+)\.\s', title)
        if not m:
            continue
        cfg = SHOPS[int(m.group(1))]
        lines = tidy_md(body).strip().split('\n')
        where = next((l for l in lines if l.startswith('*') and not l.startswith('**')), '')
        rest = [l for l in lines if l != where]
        k_i = next(i for i, l in enumerate(rest) if l.startswith('**') and not l.startswith('**Everyday') and not l.startswith('**Behind'))
        keeper_md, body_md = rest[k_i], '\n'.join(rest[k_i + 1:])
        html = decorate(pandoc(body_md), card_dir)
        html = html.replace('<p><em>', '<p class="tip"><em>', 1) if 'Lost your focus' in html or 'Remember:' in html or 'never turns anyone away' in html else html
        content = (sign_svg(cfg) + f'<p class="where">{pandoc(where)[3:-5] if where else ""}</p>'
                   + keeper_block(cfg, pandoc(keeper_md), keeper_dir, card_dir) + html)
        fn = os.path.join(html_dir, cfg['slug'] + '.html')
        open(fn, 'w', encoding='utf-8').write(page(cfg['sign'], content, cfg['board'], cfg['paint'], foot))
        built.append(fn)

    # ---- 00 guide: title, map, directory, how shopping works
    how = next(v for k, v in secs.items() if k.startswith('How shopping works'))
    howhtml = decorate(pandoc(tidy_md(how).replace('### ', '## ')), card_dir)
    intro = pandoc(tidy_md(head.split('\n', 1)[1])).replace('Everything before the GM page at the end is for players.', 'The GM notes are in their own file (10), so these shop sheets are safe to hand out.')
    dir_cells = ''.join(
        f'<div>{svg_emblem(c["emblem"], c["board"])}<span><span class="n">{n}</span> <b>{c["sign"].replace("&", "&amp;")}</b><small>{c["tag"]}</small></span></div>'
        for n, c in SHOPS.items())
    guide = (f'<div class="title">{svg_emblem("scales", "#6d2e46")}<h1>The Market Quarter of Highmere</h1>'
             f'<p>Nine shops for new adventurers, a short walk from the Guild Hall</p></div>{intro}'
             f'<h2>Where to find them</h2>{map_svg()}<div class="dir">{dir_cells}</div>'
             f'<h2>How shopping works</h2>{howhtml}')
    fn = os.path.join(html_dir, '00_Market_Quarter_Guide.html')
    open(fn, 'w', encoding='utf-8').write(page('The Market Quarter of Highmere', guide, '#6d2e46', '#f3d98a', foot))
    built.insert(0, fn)

    # ---- 10 GM notes, with keeper portraits in the rumour table
    gm_key = next(k for k in secs if k.startswith('GM page'))
    gmhtml = pandoc(tidy_md(secs[gm_key]))
    s = BeautifulSoup(gmhtml, 'html.parser')
    who_img = {'Bram': 'card:bram', 'Torvald': 'torvald', 'Ivetta': 'ivetta', 'Corvin': 'corvin', 'Pell': 'pell',
               'Hetta': 'hetta', 'Sabine': 'sabine', 'Sister': 'odile', 'Tamsin': 'tamsin'}
    for table in s.find_all('table'):
        if table.find('th') and table.find('th').get_text(strip=True) == 'Shop':
            for tr in table.find_all('tr')[1:]:
                td = tr.find('td'); name = td.get_text(' ', strip=True)
                k = next((v for key, v in who_img.items() if name.startswith(key)), None)
                if k:
                    src = card_img(card_dir, k[5:]) if k.startswith('card:') else os.path.join(keeper_dir, k + '.png')
                    td.insert(0, BeautifulSoup(f'<img class="kp" src="file://{src}"><br>', 'html.parser'))
    gm = (f'<div class="title">{svg_emblem("quill", "#3a2a1d")}<h1>GM Notes: the Market Quarter</h1>'
          f'<p>Shopkeeper voices, rumours and what to watch. Not for players</p></div>{s}')
    fn = os.path.join(html_dir, '10_GM_Market_Notes.html')
    open(fn, 'w', encoding='utf-8').write(page('GM Notes: the Market Quarter', gm, '#3a2a1d', '#e3bd62', foot))
    built.append(fn)

    if pdf:
        chrome = next((c for c in ('google-chrome', 'chromium', 'chromium-browser', 'chrome') if shutil.which(c)), None)
        if not chrome:
            sys.exit('No Chrome/Chromium found: HTML written, PDFs skipped.')
        for fn in built:
            out = os.path.join(out_dir, os.path.basename(fn).replace('.html', '.pdf'))
            subprocess.run([chrome, '--headless', '--no-sandbox', '--disable-gpu', '--no-pdf-header-footer',
                            '--allow-file-access-from-files', f'--print-to-pdf={out}', 'file://' + fn],
                           check=True, capture_output=True)
            print('wrote', out)
    return built

if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('--md', default=os.path.join(P, 'docs', 'Everbound_Highmere_Shops_v0.1_draft.md'))
    a.add_argument('--keepers', default=os.path.join(HERE, 'keepers'))
    a.add_argument('--cards', default=os.path.join(P, 'cards', 'art'))
    a.add_argument('--out', default=os.path.join(P, 'SHOPS'))
    a.add_argument('--html', default=os.path.join(tempfile.gettempdir(), 'everbound_shops_html'))   # intermediate pages (absolute file:// links)
    a.add_argument('--html-only', action='store_true')
    o = a.parse_args()
    build(o.md, o.keepers, o.cards, o.out, o.html, pdf=not o.html_only)
