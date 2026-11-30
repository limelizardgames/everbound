"""Build the Everbound character sheet (4 pages, US Letter).

Usage:  python3 presentation/tools/sheets/build_sheet.py            -> blank sheet
        python3 presentation/tools/sheets/build_sheet.py pregens    -> one filled sheet per character in sheets/pregens.json
Writes: presentation/sheets/Everbound_Character_Sheet.html (blank)
        presentation/sheets/Everbound_Pregens.html (filled, if pregens.json exists)
Print at 100% scale, double-sided (flip on long edge): pages 1-2 on one sheet, pages 3-4 (crafts and recipe book) on a second.
"""
import html, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SHEETS = os.path.abspath(os.path.join(HERE, '..', '..', 'sheets'))
e = lambda s: html.escape(str(s if s is not None else ''))
ATTRS = ['Might', 'Grace', 'Vigor', 'Wits', 'Insight', 'Presence']
SKILLS = [('Athletics', 'Might'), ('Force', 'Might'), ('Acrobatics', 'Grace'), ('Stealth', 'Grace'), ('Finesse', 'Grace'),
          ('Endurance', 'Vigor'), ('Arcana', 'Wits'), ('Lore', 'Wits'), ('Investigation', 'Wits'), ('Craft', 'Wits'),
          ('Perception', 'Insight'), ('Empathy', 'Insight'), ('Survival', 'Insight'), ('Medicine', 'Insight'),
          ('Persuasion', 'Presence'), ('Deception', 'Presence'), ('Performance', 'Presence'), ('Command', 'Presence')]
CONDS = ['Exposed', 'Staggered', 'Pinned', 'Prone', 'Frightened', 'Hidden', 'Poisoned', 'Shielded', 'Downed']

def box(label, value='', cls=''):
    return f'<div class="box {cls}"><div class="v">{e(value)}</div><div class="l">{label}</div></div>'

def circles(n, filled=0):
    return '<span class="circ">' + '●' * filled + '○' * max(0, n - filled) + '</span>'

def sheet(c=None):
    c = c or {}
    a = c.get('attributes', {}); tr = set(c.get('trained', [])); trr = set(c.get('trained_resists', []))
    T = c.get('training', '')
    def tot(attr, trained):
        if attr not in a or T == '': return ''
        v = int(str(a[attr]).replace('−', '-')) + (int(T) if trained else 0)
        return f'{v:+d}'
    attr_html = ''.join(f'''<div class="attr"><div class="an">{x}</div><div class="av">{e(a.get(x, ''))}</div>
        <div class="ar"><span class="ck">{'■' if x in trr else '□'}</span> Resist {e(tot(x, x in trr))}</div></div>''' for x in ATTRS)
    skill_rows = ''.join(f'<tr><td class="ck">{"■" if s in tr else "□"}</td><td>{s}</td><td class="mut">{at[:3]}</td><td class="num">{e(tot(at, s in tr))}</td></tr>' for s, at in SKILLS)
    bar = c.get('ability_bar', [])
    bar_rows = ''.join(f'<tr><td><b>{e(r.get("name"))}</b></td><td class="mut">{e(r.get("use"))}</td><td>{e(r.get("effect"))}</td></tr>' for r in bar)
    bar_rows += ''.join('<tr class="blank"><td></td><td></td><td></td></tr>' for _ in range(max(0, 11 - len(bar))))
    gear = c.get('gear', {})
    def slot(name, key):
        g = gear.get(key, {}) if isinstance(gear.get(key), dict) else {'item': gear.get(key, '')}
        mx = {'Common': 3, 'Uncommon': 4, 'Rare': 5, 'Epic': 6, 'Legendary': 8}.get(g.get('rarity'), 0)
        lost = int(g.get('lost', 0) or 0)
        boxes = ('☒' * lost + '□' * (mx - lost)) if mx else '<span class="faint">□□□□□□□□</span>'
        return f'''<tr><td class="mut">{name}</td><td><b>{e(g.get("item"))}</b></td><td>{e(g.get("rarity"))}</td><td>{e(g.get("stats"))}</td>
            <td class="dur">{boxes}</td></tr>'''
    slots = (slot('Main hand', 'main') + slot('Off hand', 'off') + slot('Armor', 'armor')
             + ''.join(slot(f'Trinket {i}', f'trinket{i}') for i in range(1, 5)))
    belt = c.get('belt', []); belt_cap = c.get('belt_slots', 3)
    belt_html = ''.join(f'<div class="belt{" off" if i >= belt_cap else ""}">{e(belt[i]) if i < len(belt) else ""}</div>' for i in range(6))
    pack = c.get('pack', [])
    pack_html = ''.join(f'<div class="line">{e(pack[i]) if i < len(pack) else ""}</div>' for i in range(10))
    picks = c.get('skills_bought', [])
    picks_html = ''.join(f'<div class="line">{e(picks[i]) if i < len(picks) else ""}</div>' for i in range(8))
    racial = c.get('racial', {})
    return f'''
<section class="page">
  <header><div class="logo">EVERBOUND</div><div class="ttl">Adventurer's Sheet</div><div class="card">Guild card # {e(c.get("card"))}</div></header>
  <div class="row id">
    {box("Character name", c.get("name"), "w3")}{box("Player", c.get("player"), "w2")}{box("Pronouns", c.get("pronouns"))}
  </div>
  <div class="row id">
    {box("Race / Lineage", c.get("race"), "w2")}{box("Class", c.get("class"), "w2")}{box("Specialization (from level 4)", c.get("spec"), "w2")}
  </div>
  <div class="row id">
    {box("Level", c.get("level"))}{box("XP", c.get("xp"))}{box("Training bonus", ("+" + str(T)) if T != "" else "")}{box("Guild rank", c.get("rank"))}{box("Renown", c.get("renown"))}{box("Allegiance · PvP", c.get("allegiance"), "w2")}
  </div>
  <div class="cols">
    <div class="left">
      <h4>Attributes <span class="mut">(■ = trained Resist: add Training)</span></h4>
      <div class="attrs">{attr_html}</div>
      <h4>Skills <span class="mut">(■ = trained)</span></h4>
      <table class="skills"><tr><th></th><th>Skill</th><th>Attr</th><th>Total</th></tr>{skill_rows}</table>
      <div class="ref"><b>Difficulty</b> Easy 8 · Standard 12 · Hard 15 · Heroic 18 · Legendary 21<br>
        <b>Edge</b> roll 2 d20, keep the higher · <b>Strain</b> keep the lower · they cancel<br>
        <b>Natural 20</b> on an attack: roll damage dice twice · <b>Natural 1</b>: miss<br>
        <b>Morale, cover, range:</b> ask your Guild Master</div>
    </div>
    <div class="right">
      <div class="row core">
        {box("Max HP", c.get("hp"))}{box("Current HP", "", "tall")}{box("Guard", c.get("guard"))}{box("Move", c.get("move"))}{box("Initiative", c.get("init"))}
      </div>
      <div class="row core">
        {box("Ability DC", c.get("dc"))}{box("Passive Perception", c.get("passive"))}
        <div class="box w2"><div class="v">{circles(int(c.get("level") or 1)) if c.get("recovery") else ""} {e(c.get("recovery"))}</div><div class="l">Recovery Dice (one per level)</div></div>
        <div class="box"><div class="v">○ ○</div><div class="l">Breathers</div></div>
      </div>
      <h4>Ability Bar <span class="mut">(○ = once per fight / per session: mark when used)</span></h4>
      <table class="bar"><tr><th>Ability</th><th>Use · how often</th><th>What it does</th></tr>{bar_rows}</table>
      <div class="row">
        <div class="box w3 conds"><div class="v">{" ".join(f"<span>□ {x}</span>" for x in CONDS)}</div><div class="l">Conditions</div></div>
      </div>
      <div class="row">
        <div class="box w2"><div class="v">Successes ○○○ &nbsp; Failures ○○○</div><div class="l">Downed: Last Breath (d20, 10+ succeeds)</div></div>
        <div class="box w2"><div class="v"></div><div class="l">Lingering Wound</div></div>
      </div>
    </div>
  </div>
  <footer>Your turn: <b>Move</b> · <b>Action</b> · <b>Quick action</b> · <b>Reaction</b> (once per round). Roll <b>d20 + attribute + Training</b>, meet or beat the number. Edge: roll 2, keep higher. Strain: keep lower.</footer>
</section>
<section class="page">
  <header><div class="logo">EVERBOUND</div><div class="ttl">{e(c.get("name")) or "Gear, growth and story"}</div><div class="card">Gold: {e(c.get("gold"))}</div></header>
  <h4>Equipment <span class="mut">(durability: one box per point; Common 3 · Uncommon 4 · Rare 5 · Epic 6 · Legendary 8. Cross one off when the item loses a point; at none left it's Broken)</span></h4>
  <table class="gear"><tr><th>Slot</th><th>Item</th><th>Rarity</th><th>Stats and properties</th><th>Durability</th></tr>{slots}</table>
  <div class="cols">
    <div class="left">
      <h4>Belt <span class="mut">(quick action to use; grey = no slot)</span></h4><div class="belts">{belt_html}</div>
      <h4>Pack</h4>{pack_html}
      <div class="row"><div class="box w3"><div class="v">{e(c.get("materials"))}</div><div class="l">Crafting materials and essences</div></div></div>
      <div class="mut small">Professions, gathering and masters' marks: page 3.</div>
    </div>
    <div class="right">
      <h4>Skill Points (SP) <span class="mut">class tree and specialization, 1 each</span></h4>
      <div class="row">{box("SP total", c.get("sp_total"))}{box("SP spent", c.get("sp_spent"))}{box("Guild Trial", c.get("trial"), "w2")}</div>
      <div class="mut small">Class tree tiers unlock at 0 / 2 / 5 / 8 SP already spent in the tree.</div>
      {picks_html}
      <h4>Racial Points (RP) <span class="mut">racial tree, 1 each</span></h4>
      <div class="row">{box("RP total", c.get("rp_total"))}{box("RP spent", c.get("rp_spent"))}{box("Synergy slot", c.get("synergy"), "w2")}</div>
      <table class="racial"><tr><td class="mut">Free trait</td><td colspan="3"><b>{e(racial.get("trait"))}</b></td></tr>
        <tr><td class="mut">Branch A</td><td>I: {e(racial.get("a1"))}</td><td>II: {e(racial.get("a2"))}</td><td>III: {e(racial.get("a3"))}</td></tr>
        <tr><td class="mut">Branch B</td><td>I: {e(racial.get("b1"))}</td><td>II: {e(racial.get("b2"))}</td><td>III: {e(racial.get("b3"))}</td></tr>
        <tr><td class="mut">Capstone</td><td colspan="3">{e(racial.get("cap"))}</td></tr></table>
    </div>
  </div>
  <div class="row"><div class="box w6 notes"><div class="v">{e(c.get("notes"))}</div><div class="l">Notes, backstory, allies, rivals, quests</div></div></div>
  <footer>Between sessions: level up (SP, RP, attributes at 4 and 8) · run errands · craft · trade on the Auction Hall · book Guild Trials. HP, Recovery Dice and uses reset at check-in.</footer>
</section>''' + crafts_page(c) + recipes_page(c)

CRAFTS = [('Blacksmithing', 'Metal weapons, medium/heavy armor, shields', 'Mining, Salvaging'),
          ('Leatherworking', 'Light armor, packs, snare and climbing kits', 'Skinning'),
          ('Tailoring', 'Cloth armor, robes, cloaks, pouches', 'Herbalism, Skinning'),
          ('Alchemy', 'Draughts, antidotes, bombs, salves, elixirs', 'Herbalism, Fishing'),
          ('Cooking', 'Well Fed meals, party meals', 'Fishing, Herbalism'),
          ('Artificing', 'Spell foci, trinkets, charms, wards', 'Mining, Salvaging'),
          ('Runescribing', 'Scrolls, maps, runes for your gear', 'Salvaging')]
GATHER = [('Mining', 'Ore, stone, crystal, gems'), ('Herbalism', 'Herbs, roots, moss, fungus'), ('Skinning', 'Hide, bone, scale, silk'),
          ('Fishing', 'Fish, ink, shells, pearls'), ('Salvaging', 'Old iron, relics, runestones')]

def track(filled=0):
    out = ''
    for i in range(1, 11):
        if i in (4, 7):
            out += f'<i class="gate">{"J" if i == 4 else "M"}</i>'
        out += '■' if i <= filled else '□'
    return f'<span class="trk">{out}</span>'

def crafts_page(c):
    rows = ''.join(f'<tr><td class="ck">□</td><td><b>{n}</b></td><td class="mut">{m}</td><td>{track()}</td><td class="mut">{g}</td></tr>' for n, m, g in CRAFTS)
    gath = ''.join(f'<tr><td><b>{n}</b> <span class="mut">{w}</span></td><td>{track(1)}</td><td class="ck">□</td></tr>' for n, w in GATHER)
    blank = lambda cols, n: ''.join('<tr>' + '<td></td>' * cols + '</tr>' for _ in range(n))
    return f'''
<section class="page">
  <header><div class="logo">EVERBOUND</div><div class="ttl">{e(c.get("name")) or "Crafts, gathering and masters"}</div><div class="card">Specializations: ___ / 2</div></header>
  <h4>Professions <span class="mut">(tick your two specializations; everyone can reach skill 3 in every craft. <b>J</b> = Journeyman master's mark needed for skill 4, <b>M</b> = Master's mark for skill 7)</span></h4>
  <table class="crafts"><tr><th>Spec</th><th>Profession</th><th>Makes</th><th>Skill</th><th>Gathering tie</th></tr>{rows}</table>
  <div class="cols">
    <div class="half">
      <h4>Gathering <span class="mut">(everyone starts at 1)</span></h4>
      <table class="crafts"><tr><th>Role</th><th>Skill</th><th>Tied</th></tr>{gath}</table>
      <div class="mut small">Skill 1–3 takes Common materials, 4–6 Uncommon, 7–10 Rare. Tied to a specialization: +2 on checks, +1 of every haul.</div>
    </div>
    <div class="half">
      <h4>Masters' marks <span class="mut">(and the signature recipe each taught)</span></h4>
      <table class="wr"><tr><th>Craft</th><th>Mark</th><th>Master, place</th><th>Signature recipe</th></tr>{blank(4, 6)}</table>
    </div>
  </div>
  <div class="row"><div class="box w6 notes"><div class="v">{e(c.get("materials"))}</div><div class="l">Materials and notes</div></div></div>
  <footer>Quick craft: during a Breather, make one small thing from your pack (specialists +2); the GM marks the materials used. Bigger work is timed and done on the website. Swap a specialization through a master, at most once per act; the old one sleeps at skill 3.</footer>
</section>'''

def recipes_page(c):
    blank = lambda cols, n: ''.join('<tr>' + '<td></td>' * cols + '</tr>' for _ in range(n))
    return f'''
<section class="page">
  <header><div class="logo">EVERBOUND</div><div class="ttl">{e(c.get("name")) or "Recipe book"}</div><div class="card">Recipes known: ___</div></header>
  <h4>Recipes I know <span class="mut">(Novice Guild recipes are open to everyone, so list the rest here)</span></h4>
  <div class="mut small">Source: <b>Guild</b> (learned at a skill) · <b>Scroll</b> · <b>Signature</b> (name the master) · <b>Invented</b> · <b>Licence</b> (name the inventor) · <b>Rediscovered</b> (name the inventor)</div>
  <table class="wr book"><tr><th style="width:22%">Recipe</th><th>Craft</th><th>Skill</th><th>Source</th><th style="width:22%">Materials</th><th style="width:26%">What it makes or does</th></tr>{blank(6, 27)}</table>
  <h4>My inventions <span class="mut">(the recipe stays secret; the item shows "Recipe by" you)</span></h4>
  <table class="wr"><tr><th>Recipe</th><th>Craft</th><th>Shared as (private · free · licence)</th><th>Licence price</th><th>Licences sold</th></tr>{blank(5, 4)}</table>
  <footer>Invent from skill 4 in the Recipe Workshop, and make your inventions only while you specialize in that craft. Licences can't be resold. Signature and invented recipes can't be put on a recipe scroll.</footer>
</section>'''

CSS = '''
@page { size: letter; margin: 0.4in; }
* { box-sizing: border-box; }
body { margin: 0; font-family: "Liberation Sans", "DejaVu Sans", Arial, sans-serif; color: #231a2b; font-size: 8pt; }
.page { width: 7.7in; height: 10.15in; margin: 0 auto; display: flex; flex-direction: column; page-break-after: always; overflow: hidden; }
header { display: flex; align-items: baseline; gap: 10pt; border-bottom: 2px solid #4a1d3f; padding-bottom: 3pt; margin-bottom: 5pt; }
.logo { font-family: "Liberation Serif", Georgia, serif; font-size: 15pt; letter-spacing: .2em; color: #4a1d3f; font-weight: 700; }
.ttl { font-size: 10pt; color: #9a7420; letter-spacing: .1em; text-transform: uppercase; flex: 1; }
.card { font-size: 8pt; color: #6a6170; }
h4 { margin: 6pt 0 3pt; font-size: 8.5pt; color: #4a1d3f; text-transform: uppercase; letter-spacing: .06em; }
.mut { color: #8d8478; font-weight: 400; text-transform: none; letter-spacing: 0; } .small { font-size: 6.8pt; margin: 2pt 0; }
.row { display: flex; gap: 4pt; margin-bottom: 4pt; }
.box { flex: 1; border: 1px solid #b8ad9e; border-radius: 3pt; padding: 2pt 4pt; min-height: 0.42in; display: flex; flex-direction: column; justify-content: space-between; }
.box .v { font-size: 10pt; font-weight: 700; min-height: 12pt; } .box .l { font-size: 6pt; color: #6a6170; text-transform: uppercase; letter-spacing: .05em; }
.w2 { flex: 2; } .w3 { flex: 3; } .w6 { flex: 6; } .tall { min-height: 0.42in; }
.cols { display: flex; gap: 8pt; }
.left { width: 2.55in; } .right { flex: 1; }
.attrs { display: grid; grid-template-columns: 1fr 1fr; gap: 4pt; }
.attr { border: 1.5px solid #4a1d3f; border-radius: 4pt; padding: 2pt 4pt; text-align: center; }
.an { font-size: 7pt; font-weight: 700; color: #4a1d3f; text-transform: uppercase; } .av { font-size: 15pt; font-weight: 700; min-height: 18pt; }
.ar { font-size: 6.8pt; color: #6a6170; }
table { width: 100%; border-collapse: collapse; }
th { text-align: left; font-size: 6.2pt; color: #6a6170; text-transform: uppercase; border-bottom: 1px solid #b8ad9e; }
td { border-bottom: 1px solid #e3dcd2; padding: 1.6pt 3pt; vertical-align: top; }
.skills td { padding: 1.2pt 3pt; } .ck { width: 10pt; } .num { width: 30pt; text-align: center; font-weight: 700; }
.bar td { height: 0.24in; font-size: 7.2pt; } .bar tr.blank td { height: 0.24in; }
.conds .v { font-size: 7pt; font-weight: 400; display: flex; flex-wrap: wrap; gap: 2pt 8pt; }
.gear td { height: 0.3in; font-size: 7.5pt; } .dur { font-size: 9pt; letter-spacing: 1pt; white-space: nowrap; }
.belts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3pt; }
.belt { border: 1px solid #b8ad9e; border-radius: 3pt; height: 0.32in; padding: 2pt; font-size: 7pt; } .belt.off { background: repeating-linear-gradient(45deg, #eee8df, #eee8df 4px, #f7f3ec 4px, #f7f3ec 8px); }
.line { border-bottom: 1px solid #cfc6b9; height: 0.24in; font-size: 7.5pt; padding-top: 4pt; }
.racial td { font-size: 7.2pt; height: 0.26in; }
.circ { letter-spacing: 1pt; } .faint { color: #cfc6b9; }
.ref { margin-top: 8pt; border: 1px solid #b8ad9e; border-radius: 4pt; padding: 5pt 6pt; background: #fbf8f2; font-size: 7.2pt; line-height: 1.5; }
.notes { min-height: 1.3in; flex: 1; } .page > .row:last-of-type { flex: 1; } .notes .v { font-size: 8pt; font-weight: 400; }
.half { flex: 1; min-width: 0; }
.crafts td { height: 0.27in; vertical-align: middle; font-size: 7.5pt; } .crafts .ck { text-align: center; font-size: 10pt; }
.trk { font-size: 10pt; letter-spacing: 1pt; white-space: nowrap; } .gate { font-style: normal; font-size: 6pt; font-weight: 700; color: #fff; background: #8c2f2a; border-radius: 50%; padding: 0 2.5pt; margin: 0 1pt; vertical-align: 2pt; letter-spacing: 0; }
.wr td { height: 0.27in; } .book td + td { border-left: 1px solid #e3dcd2; }
footer { margin-top: auto; font-size: 7pt; color: #4a1d3f; border-top: 1px solid #b8ad9e; padding-top: 3pt; }
'''

def page(title, body):
    return f"<!doctype html><html><head><meta charset='utf-8'><title>{title}</title><style>{CSS}</style></head><body>{body}</body></html>"

def main():
    os.makedirs(SHEETS, exist_ok=True)
    if len(sys.argv) > 1 and sys.argv[1] == 'pregens':
        data = json.load(open(os.path.join(SHEETS, 'pregens.json'), encoding='utf-8'))
        out = os.path.join(SHEETS, 'Everbound_Pregens.html')
        open(out, 'w', encoding='utf-8').write(page('Everbound Pregenerated Characters', ''.join(sheet(c) for c in data['characters'])))
    else:
        out = os.path.join(SHEETS, 'Everbound_Character_Sheet.html')
        open(out, 'w', encoding='utf-8').write(page('Everbound Character Sheet', sheet()))
    print('wrote', out)

if __name__ == '__main__':
    main()
