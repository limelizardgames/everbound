"""Build printable two-sided Everbound creature and NPC cards.

Usage: python3 presentation/tools/cards/build_cards.py [card ids | --region SLUG | --all-regions]
The default deck uses the approved playtest cards. Regional decks use the world
roster, generated people cards, universal fight templates and crafting references.

Print on US Letter, double-sided, "flip on long edge", at 100% scale.
Each sheet is a page of 6 PLAYER sides followed by a page of the 6 matching
GM sides, mirrored so each GM side lands on the back of its player side.
"""
import argparse, html, json, os
from pathlib import Path

HERE = os.path.dirname(os.path.abspath(__file__))
CARDS_DIR = os.path.abspath(os.path.join(HERE, '..', '..', 'cards'))
SRC = os.path.join(CARDS_DIR, 'cards.json')
OUT = os.path.join(CARDS_DIR, 'Everbound_Cards.html')
WORLD_DIR = Path(CARDS_DIR).parent / 'world'
DECKS = Path(CARDS_DIR) / 'decks'
APPROVED_NPC_REGIONS = {
    'oswin': 'heartlands', 'bram': 'heartlands', 'bryn-tallow': 'heartlands',
    'wounded-courier': 'heartlands', 'foreman-dagna': 'greyridge',
    'mother-wren': 'glimmering-marsh', 'sergeant-hale': 'frostmarch',
}
PER_ROW, ROWS = 3, 2
TIERS = ['Critter', 'Minion', 'Standard', 'Elite', 'Boss', 'Legendary']
RES = ['MIG', 'GRA', 'VIG', 'WIT', 'INS', 'PRE']
e = lambda s: html.escape(str(s or ''))

def pips(n):
    n = max(0, min(6, int(n or 0)))
    return '<span class="pips" title="Danger">' + '◆' * n + '<span class="off">' + '◇' * (6 - n) + '</span></span>'

def player_side(c, art_base=''):
    p = c.get('player', {}); kind = c.get('kind', 'creature')
    label = 'FIGHT TEMPLATE' if c['id'].startswith('tpl-') else ('CREATURE' if kind == 'creature' else 'CHARACTER')
    art = p.get('art')
    art_html = (f'<img src="{e(art_base + art)}" alt="">' if art else f'<div class="emblem"><span>{e(c["name"][:1])}</span></div>')
    danger = f'<div class="danger">{pips(p.get("danger"))}</div>' if kind == 'creature' and p.get('danger') else ''
    tell = f'<p class="tell">{e(p["tell"])}</p>' if p.get('tell') else ''
    where = f'<div class="where">{e(p["where"])}</div>' if p.get('where') else ''
    return f'''<div class="card front {kind}">
  <div class="kind">{label}</div>
  <div class="art">{art_html}</div>
  <h2>{e(c["name"])}</h2><div class="subtitle">{e(p.get("subtitle"))}</div>
  {danger}<p class="desc">{e(p.get("description"))}</p>{tell}{where}
  <div class="brand">EVERBOUND</div></div>'''

def lst(title, items):
    items = [i for i in (items or []) if i]
    return f'<div class="blk"><b>{title}</b><ul>' + ''.join(f'<li>{e(i)}</li>' for i in items) + '</ul></div>' if items else ''

def gm_side(c):
    g = c.get('gm', {})
    if c.get('kind') == 'npc':
        body = f'''<div class="blk"><b>Who</b> {e(g.get("role"))}</div>
  <div class="blk"><b>Wants</b> {e(g.get("wants"))}</div>
  {lst("Knows", g.get("knows"))}{f"""
  <div class="blk"><b>Appears in</b> {e(", ".join(g["quests"]))}</div>""" if g.get("quests") else ''}{f"""
  <div class="blk"><b>Attitude</b> {e(g["attitude"])}</div>""" if g.get("attitude") else ''}
  {f'<div class="blk"><b>Stats</b> {e(g["stats"])}</div>' if g.get("stats") else ''}
  {f'<div class="blk"><b>Reward</b> {e(g["reward"])}</div>' if g.get("reward") else ''}'''
        if g.get("teaching"):
            body += f'<div class="blk"><b>{e(g["teaching"])}</b></div>'
        head = '<span class="tier npc">NPC</span>'
    else:
        tier = g.get('tier', '')
        res = g.get('resists') or [''] * 6
        ew = []
        if g.get('weak'): ew.append(f'<b>Weak</b> {e(g["weak"])}')
        if g.get('resistant'): ew.append(f'<b>Resistant</b> {e(g["resistant"])}')
        body = f'''<table class="stats"><tr><th>HP</th><th>Guard</th><th>Move</th><th>Init</th></tr>
  <tr><td>{e(g.get("hp"))}</td><td>{e(g.get("guard"))}</td><td>{e(g.get("move"))}</td><td>{e(g.get("init"))}</td></tr></table>
  <table class="res"><tr>{''.join(f'<th>{r}</th>' for r in RES)}</tr><tr>{''.join(f'<td>{e(v)}</td>' for v in res)}</tr></table>
  {lst("Actions", g.get("actions"))}{lst("Traits", g.get("traits"))}
  <div class="blk"><b>Morale</b> {e(g.get("morale"))}{(' · ' + ' · '.join(ew)) if ew else ''}</div>
  <div class="blk"><b>Loot</b> {e(', '.join(g.get("loot") or []))} <span class="hint">(roll rarity by tier: Gear §11)</span></div>'''
        lvl = f' · L{e(g.get("level"))}' if g.get('level') else ''
        head = f'<span class="tier t{TIERS.index(tier) if tier in TIERS else 0}">{e(tier)}{lvl}</span>'
    note = f'<div class="note">{e(g.get("notes"))}</div>' if g.get('notes') else ''
    return f'''<div class="card back">
  <div class="gmhead"><h3>{e(c["name"])}</h3>{head}</div>
  {body}{note}<div class="brand">GM ONLY</div></div>'''

CSS = '''
@page { size: letter; margin: 0.35in 0.125in; }
* { box-sizing: border-box; }
body { margin: 0; font-family: "Liberation Sans", "DejaVu Sans", Arial, sans-serif; color: #231a2b; }
.help { max-width: 7.8in; margin: 0 auto 12pt; font-size: 10pt; border: 1px solid #d9d2c7; padding: 8pt 12pt; background: #fbf8f2; }
@media print { .help { display: none; } }
.sheet { display: grid; grid-template-columns: repeat(3, 2.75in); grid-auto-rows: 4.75in; gap: 0; width: 8.25in; margin: 0 auto; page-break-after: always; }
.card { position: relative; width: 2.75in; height: 4.75in; padding: 0.16in; border: 1px dashed #c9bfb2; overflow: hidden; }
.front { background: linear-gradient(#fbf8f2, #f1e9dc); display: flex; flex-direction: column; }
.front.npc { background: linear-gradient(#f6f8fb, #e6ebf2); }
.kind { font-size: 6.5pt; letter-spacing: .25em; color: #9a7420; font-weight: 700; }
.art { height: 1.9in; margin: 5pt 0 6pt; border: 1px solid #d9d2c7; border-radius: 4pt; overflow: hidden; background: #efe8df; display: flex; align-items: center; justify-content: center; }
.art img { width: 100%; height: 100%; object-fit: cover; }
.emblem { width: 1.1in; height: 1.1in; border-radius: 50%; border: 2px solid #9a7420; display: flex; align-items: center; justify-content: center; background: radial-gradient(#fff9ee, #e8dcc8); }
.emblem span { font-family: "Liberation Serif", Georgia, serif; font-size: 40pt; color: #4a1d3f; }
.front h2 { font-family: "Liberation Serif", Georgia, serif; font-size: 15pt; color: #4a1d3f; margin: 0; line-height: 1.1; }
.subtitle { font-size: 8pt; font-style: italic; color: #6a6170; margin-bottom: 3pt; }
.danger { font-size: 9pt; color: #8a2b2b; letter-spacing: 1pt; margin-bottom: 3pt; }
.pips .off { color: #c9bfb2; }
.desc { font-family: "Liberation Serif", Georgia, serif; font-size: 9pt; line-height: 1.3; margin: 2pt 0 4pt; }
.tell { font-size: 7.6pt; color: #3b3040; border-left: 2px solid #9a7420; padding-left: 5pt; margin: 2pt 0; font-style: italic; }
.where { margin-top: auto; font-size: 7pt; color: #6a6170; }
.brand { position: absolute; bottom: 0.08in; right: 0.16in; font-size: 5.5pt; letter-spacing: .3em; color: #b8ad9e; }
.back { background: #fff; font-size: 7.8pt; line-height: 1.3; }
.gmhead { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1.5px solid #4a1d3f; margin-bottom: 4pt; }
.gmhead h3 { margin: 0; font-size: 11pt; color: #4a1d3f; }
.tier { font-size: 6.5pt; font-weight: 700; padding: 1pt 4pt; border-radius: 3pt; color: #fff; background: #6a6170; }
.tier.t0 { background: #8d8478; } .tier.t1 { background: #4f7a4f; } .tier.t2 { background: #3d6a8f; }
.tier.t3 { background: #6b3f8f; } .tier.t4 { background: #a3631d; } .tier.t5 { background: #8a2b2b; } .tier.npc { background: #4a1d3f; }
table { width: 100%; border-collapse: collapse; margin: 0 0 4pt; text-align: center; }
th { font-size: 5.8pt; color: #6a6170; font-weight: 700; } td { font-size: 8.5pt; font-weight: 700; border-top: 1px solid #e3dcd2; }
.res td { font-size: 7.5pt; }
.blk { margin: 0 0 3.5pt; } .blk b { color: #4a1d3f; }
.blk ul { margin: 1pt 0 0 10pt; padding: 0; } .blk li { margin: 0 0 1pt; }
.hint { color: #8d8478; font-size: 6pt; }
.note { margin-top: 3pt; padding: 3pt 5pt; background: #fbf8f2; border-left: 2px solid #9a7420; font-style: italic; }
'''

REGION_CSS = '''
.regional .front.npc .art { height: 1.58in; flex-shrink: 0; }
.regional .back { font-size: 7.8pt; line-height: 1.25; }
.regional .brand { bottom: 0.06in; }
.regional .ref { background: linear-gradient(#faf7ed, #f0e8d7); }
.regional .ref h2 { font: bold 14pt Georgia, serif; color: #4a1d3f; margin: 4pt 0 7pt; }
.regional .ref h3 { font: bold 8.7pt Arial, sans-serif; color: #4a1d3f; margin: 5pt 0 2pt;
  padding-bottom: 1.5pt; border-bottom: 1px solid #c7a970; }
.regional .ref p { font-size: 8.2pt; line-height: 1.23; margin: 0 0 3pt; }
.regional .ref strong { color: #4a1d3f; }
'''


def reference_side(card, side):
    groups = []
    for title, rows in card[side]:
        entries = [f'<p><strong>{e(label)}</strong> {e(detail)}</p>' for label, detail in rows]
        groups.append(f'<h3>{e(title)}</h3>' + ''.join(entries))
    imprint = 'GM ONLY' if side == 'gm' else 'EVERBOUND'
    return (f'<div class="card ref {side}"><div class="kind">CRAFTING REFERENCE</div>'
            f'<h2>{e(card["name"])}</h2>{"".join(groups)}<div class="brand">{imprint}</div></div>')


def read(path):
    return json.loads(Path(path).read_text(encoding='utf-8'))


def beta_sources(approved):
    world = read(WORLD_DIR / 'world.json')
    creatures = read(WORLD_DIR / 'world_creatures.json')['cards']
    people = read(Path(CARDS_DIR) / 'people_cards.json')
    # Only beta renderers apply the crafting overlay to approved NPCs.
    legacy = []
    for card in approved:
        cid = card['id']
        if cid in APPROVED_NPC_REGIONS:
            gm = dict(card['gm'])
            if cid in people['approved_teaching']:
                gm['teaching'] = people['approved_teaching'][cid]
            card = {**card, 'region': APPROVED_NPC_REGIONS[cid], 'gm': gm}
        legacy.append(card)
    return world['regions'], legacy, creatures, people['cards']


def render(cards, out, region=None):
    per = PER_ROW * ROWS
    pages = []
    art_base = '../' if region else ''
    for i in range(0, len(cards), per):
        group = cards[i:i + per]
        blanks = ['<div class="card"></div>'] * (per - len(group))
        fronts = [reference_side(c, 'player') if c['kind'] == 'reference' else player_side(c, art_base) for c in group] + blanks
        backs = [reference_side(c, 'gm') if c['kind'] == 'reference' else gm_side(c) for c in group] + blanks
        # mirror each row so a GM side prints on the back of its own player side (long-edge flip)
        mirrored = []
        for r in range(ROWS):
            mirrored += list(reversed(backs[r * PER_ROW:(r + 1) * PER_ROW]))
        pages.append('<div class="sheet">' + ''.join(fronts) + '</div>')
        pages.append('<div class="sheet">' + ''.join(mirrored) + '</div>')
    help_box = (f'<div class="help"><b>Everbound creature and NPC cards</b> · {len(cards)} cards. '
                'Print on US Letter at <b>100% scale</b>, <b>double-sided, flip on long edge</b>. '
                'Pages alternate: player sides, then the matching GM sides (already mirrored). '
                'Cut on the dashed lines. Player sides never show numbers; GM sides stay behind the screen.</div>')
    page = (f"<!doctype html><html><head><meta charset='utf-8'><title>Everbound Cards</title><style>{CSS}</style></head><body>"
            + help_box + '\n'.join(pages) + '</body></html>')
    if region:
        name = e(region['name'])
        page = page.replace('<title>Everbound Cards</title>', f'<title>Everbound Cards · {name}</title>')
        page = page.replace('</style></head><body>', REGION_CSS + '</style></head><body class="regional">')
        page = page.replace('Everbound creature and NPC cards</b>', f'Everbound cards · {name}</b>')
        page = page.replace('Player sides never show numbers;', 'Crafting references include player rules;')
    Path(out).write_text(page, encoding='utf-8')
    print(f'wrote {out}: {len(cards)} cards on {len(pages)} pages')


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--region', metavar='SLUG')
    mode.add_argument('--all-regions', action='store_true')
    parser.add_argument('ids', nargs='*')
    args = parser.parse_args()
    approved = read(SRC)['cards']
    if not (args.region or args.all_regions):
        cards = [card for card in approved if not args.ids or card['id'] in args.ids]
        render(cards, OUT)
        return
    if args.ids:
        parser.error('card IDs are only supported for the approved deck')
    from crafting_reference import references
    regions, legacy, creatures, people = beta_sources(approved)
    selected = [region for region in regions if args.all_regions or region['id'] == args.region]
    if not selected:
        parser.error(f"unknown region {args.region!r}; choose from: " + ', '.join(r['id'] for r in regions))
    by_id = {c['id']: c for c in legacy + creatures}
    templates = [c for c in creatures if c['id'].startswith('tpl-')]
    DECKS.mkdir(exist_ok=True)
    for region in selected:
        cards = [by_id[entry['id']] for entry in region['creatures']]
        cards += [c for c in legacy + people if c['kind'] == 'npc' and c.get('region') == region['id']]
        render(cards + templates + references(), DECKS / f"Everbound_Cards_{region['id']}.html", region)

if __name__ == '__main__':
    main()
