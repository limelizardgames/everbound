"""Build the Everbound Ability Bar cards (one per class, two-sided).

Usage:  python3 presentation/tools/cards/build_ability_cards.py
Reads:  presentation/cards/ability_bars.json
Writes: presentation/cards/Everbound_Ability_Bars.html

Each card is 8.5 x 5.5 in (half a Letter page, landscape), two per Letter page, stacked.
Print double-sided, flip on LONG edge: the back of each "level 1 bar" is its "grow your bar".
"""
import html, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
CARDS = os.path.abspath(os.path.join(HERE, '..', '..', 'cards'))
e = lambda s: html.escape(str(s or ''))

def front(c, common):
    tiles = ''
    for b in c['bar']:
        tok = '<span class="tok">○</span>' if b.get('token') else ''
        tiles += f'''<div class="tile {'core' if b['slot'] == 'Core Technique' else ''}">
          <div class="slot">{e(b["slot"])} · {e(b["freq"])}{tok}</div><div class="nm">{e(b["name"])}</div><div class="tx">{e(b["text"])}</div></div>'''
    return f'''<div class="card">
  <div class="top"><div><div class="cls">{e(c["name"])}</div><div class="tag">{e(c["tagline"])}</div></div>
    <div class="lvl">LEVEL 1<br>ABILITY BAR</div></div>
  <div class="role">{e(c["role"])}</div>
  <div class="bar">{tiles}</div>
  <div class="extra"><div class="slotx">+ Your skill</div><div class="slotx">+ Your skill</div><div class="slotx">+ Your skill</div><div class="slotx">+ Racial skill</div><div class="slotx">+ Gear or item</div></div>
  <div class="std"><div><b>ACTION</b> (one) · {e(common["actions"])}</div>
    <div><b>QUICK ACTION</b> (one) · {e(common["quick"])}</div>
    <div><b>REACTION</b> (one per round) · {e(common["reaction"])}</div>
    <div><b>MOVE</b> · up to your move, before and/or after your action</div></div>
  <div class="nums">{e(c["numbers"])}</div>
  <div class="foot">○ = flip a token when used; it comes back when the fight ends · Roll d20 + attribute + Training vs Guard or the Difficulty</div>
</div>'''

def back(c, common):
    rows = ''.join(f'<tr><td class="t">{e(g["tier"])}</td><td class="p">{e(g["path"])}</td><td><b>{e(g["name"])}</b></td><td class="u">{e(g["use"])}</td><td>{e(g["text"])}</td></tr>' for g in c['grow'])
    return f'''<div class="card back">
  <div class="top"><div><div class="cls">{e(c["name"])}</div><div class="tag">Grow your bar</div></div>
    <div class="lvl">LEVELS 1–4<br>CLASS TREE</div></div>
  <div class="how">You get <b>2 Skill Points</b> at level 1 and <b>1 more each level</b>. {e(common["tier_rule"])} Each skill you buy goes on your bar.</div>
  <table class="grow"><tr><th>Tier</th><th>Path</th><th>Skill</th><th>Use</th><th>What it does</th></tr>{rows}</table>
  <div class="t3"><b>Tier III (from level 5):</b> {e(c["tier3"])} · <b>Level 4:</b> pass a Guild Trial to choose your specialization (its bonus point buys the specialization's Tier I).</div>
  <div class="foot">Full rules: EB-01 Core Rules §8 and §11 · Class-Tree Numbers · Your racial skills go on the bar too.</div>
</div>'''

CSS = '''
@page { size: letter portrait; margin: 0; }
* { box-sizing: border-box; }
body { margin: 0; font-family: "Liberation Sans", "DejaVu Sans", Arial, sans-serif; color: #231a2b; }
.help { max-width: 8in; margin: 10pt auto; font-size: 10pt; border: 1px solid #d9d2c7; padding: 8pt 12pt; background: #fbf8f2; }
@media print { .help { display: none; } }
.sheet { width: 8.5in; height: 11in; page-break-after: always; overflow: hidden; }
.card { width: 8.5in; height: 5.5in; padding: 0.3in 0.35in 0.25in; position: relative; border-bottom: 1px dashed #c9bfb2;
        background: linear-gradient(#fbf8f2, #f3ecdf); display: flex; flex-direction: column; }
.card.back { background: #fff; }
.top { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #4a1d3f; padding-bottom: 3pt; }
.cls { font-family: "Liberation Serif", Georgia, serif; font-size: 24pt; color: #4a1d3f; font-weight: 700; line-height: 1; }
.tag { font-size: 9pt; color: #9a7420; letter-spacing: .12em; text-transform: uppercase; margin-top: 2pt; }
.lvl { text-align: right; font-size: 8pt; font-weight: 700; color: #6a6170; letter-spacing: .15em; line-height: 1.3; }
.role { font-family: "Liberation Serif", Georgia, serif; font-style: italic; font-size: 10.5pt; margin: 6pt 0 7pt; }
.bar { display: grid; grid-template-columns: 1.25fr 1.25fr 1fr 1fr; gap: 6pt; }
.tile { border: 1.5px solid #b8ad9e; border-radius: 6pt; padding: 6pt 7pt; background: #fff; min-height: 1.45in; }
.tile.core { border-color: #4a1d3f; box-shadow: inset 0 0 0 1px #4a1d3f; }
.slot { font-size: 6.6pt; font-weight: 700; letter-spacing: .06em; color: #9a7420; text-transform: uppercase; }
.tok { float: right; font-size: 12pt; line-height: 0.8; color: #4a1d3f; }
.nm { font-size: 12pt; font-weight: 700; color: #4a1d3f; margin: 3pt 0 3pt; }
.tx { font-size: 8.6pt; line-height: 1.32; }
.extra { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5pt; margin-top: 6pt; }
.slotx { border: 1.2px dashed #b8ad9e; border-radius: 5pt; height: 0.62in; padding: 3pt 5pt; font-size: 6.6pt; color: #9a8f80; letter-spacing: .05em; text-transform: uppercase; background: rgba(255,255,255,.5); }
.std { margin-top: 6pt; font-size: 7.8pt; line-height: 1.5; border: 1px solid #d9d2c7; border-radius: 5pt; padding: 5pt 8pt; background: #fffdf8; }
.std b { color: #4a1d3f; }
.nums { margin-top: 6pt; font-size: 8pt; color: #3b3040; }
.foot { margin-top: auto; font-size: 6.8pt; color: #8d8478; }
.how { font-size: 8.6pt; margin: 7pt 0 6pt; line-height: 1.4; }
table.grow { width: 100%; border-collapse: collapse; font-size: 8.3pt; }
.grow th { text-align: left; font-size: 6.6pt; color: #6a6170; text-transform: uppercase; border-bottom: 1.5px solid #4a1d3f; padding: 2pt 4pt; }
.grow td { border-bottom: 1px solid #e3dcd2; padding: 4pt 4pt; vertical-align: top; line-height: 1.3; }
.grow .t { font-weight: 700; color: #4a1d3f; width: 26pt; } .grow .p { color: #6a6170; width: 62pt; } .grow .u { color: #6a6170; width: 92pt; font-size: 7.6pt; }
.t3 { margin-top: 7pt; font-size: 8pt; color: #3b3040; }
'''

def main():
    data = json.load(open(os.path.join(CARDS, 'ability_bars.json'), encoding='utf-8'))
    com = data['common']; cls = data['classes']
    pages = []
    for i in range(0, len(cls), 2):
        pair = cls[i:i + 2]
        pages.append('<div class="sheet">' + ''.join(front(c, com) for c in pair) + '</div>')
        pages.append('<div class="sheet">' + ''.join(back(c, com) for c in pair) + '</div>')
    helpbox = ('<div class="help"><b>Everbound Ability Bar cards</b> · one per class. Print on US Letter at 100%, '
               '<b>double-sided, flip on long edge</b>, then cut each page in half. Front: your level-1 bar. Back: the skills you can add as you level.</div>')
    out = os.path.join(CARDS, 'Everbound_Ability_Bars.html')
    open(out, 'w', encoding='utf-8').write(f"<!doctype html><html><head><meta charset='utf-8'><title>Everbound Ability Bars</title><style>{CSS}</style></head><body>{helpbox}{''.join(pages)}</body></html>")
    print('wrote', out, '-', len(cls), 'classes on', len(pages), 'pages')

if __name__ == '__main__':
    main()
