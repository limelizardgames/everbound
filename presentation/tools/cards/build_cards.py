"""Build printable two-sided Everbound creature and NPC cards.

Usage:  python3 presentation/tools/cards/build_cards.py [optional: card ids to include]
Reads:  presentation/cards/cards.json
Writes: presentation/cards/Everbound_Cards.html

Print on US Letter, double-sided, "flip on long edge", at 100% scale.
Each sheet is a page of 6 PLAYER sides followed by a page of the 6 matching
GM sides, mirrored so each GM side lands on the back of its player side.
"""
import html, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
CARDS_DIR = os.path.abspath(os.path.join(HERE, '..', '..', 'cards'))
SRC = os.path.join(CARDS_DIR, 'cards.json')
OUT = os.path.join(CARDS_DIR, 'Everbound_Cards.html')
PER_ROW, ROWS = 3, 2
TIERS = ['Critter', 'Minion', 'Standard', 'Elite', 'Boss', 'Legendary']
RES = ['MIG', 'GRA', 'VIG', 'WIT', 'INS', 'PRE']
e = lambda s: html.escape(str(s or ''))

def pips(n):
    n = max(0, min(6, int(n or 0)))
    return '<span class="pips" title="Danger">' + '◆' * n + '<span class="off">' + '◇' * (6 - n) + '</span></span>'

def player_side(c):
    p = c.get('player', {}); kind = c.get('kind', 'creature')
    art = p.get('art')
    art_html = (f'<img src="{e(art)}" alt="">' if art else f'<div class="emblem"><span>{e(c["name"][:1])}</span></div>')
    danger = f'<div class="danger">{pips(p.get("danger"))}</div>' if kind == 'creature' and p.get('danger') else ''
    tell = f'<p class="tell">{e(p["tell"])}</p>' if p.get('tell') else ''
    where = f'<div class="where">{e(p["where"])}</div>' if p.get('where') else ''
    return f'''<div class="card front {kind}">
  <div class="kind">{'CREATURE' if kind == 'creature' else 'CHARACTER'}</div>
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
  {lst("Knows", g.get("knows"))}
  <div class="blk"><b>Attitude</b> {e(g.get("attitude"))}</div>
  {f'<div class="blk"><b>Stats</b> {e(g["stats"])}</div>' if g.get("stats") else ''}
  {f'<div class="blk"><b>Reward</b> {e(g["reward"])}</div>' if g.get("reward") else ''}'''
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

def main():
    data = json.load(open(SRC, encoding='utf-8'))
    cards = data['cards']
    if len(sys.argv) > 1:
        want = set(sys.argv[1:]); cards = [c for c in cards if c['id'] in want]
    per = PER_ROW * ROWS
    pages = []
    for i in range(0, len(cards), per):
        group = cards[i:i + per]
        fronts = [player_side(c) for c in group] + ['<div class="card"></div>'] * (per - len(group))
        backs = [gm_side(c) for c in group] + ['<div class="card"></div>'] * (per - len(group))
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
    open(OUT, 'w', encoding='utf-8').write(page)
    print(f'wrote {OUT}: {len(cards)} cards on {len(pages)} pages')

if __name__ == '__main__':
    main()
