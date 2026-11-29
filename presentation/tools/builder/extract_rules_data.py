#!/usr/bin/env python3
"""Build the character builder's rules data (rules-data.json) from the Everbound source documents.

Every number and every piece of text the builder shows comes from here, so the builder can never drift from the
rules documents: re-run this after any rules edit.
    python3 presentation/tools/builder/extract_rules_data.py [--src presentation] [--out path/to/rules-data.json]
Sources: EB-01 (attributes, skills, races, lineage skills, classes, levels), EB-03 (lineage looks and specialties),
tools/trees_v11.json + Racial Skills Key (racial trees and rules), cards/ability_bars.json (Ability Bar, class tree I-II),
Gear & Crafting §18-21 (weapons, armour, foci, kits), Lineage Bios + Race Intro Pages (descriptions),
Test-Pilot Session (backstory questions and tables).
"""
import argparse, json, os, re, sys

ap = argparse.ArgumentParser()
ap.add_argument('--src', default=os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))
ap.add_argument('--out', default=None)
o = ap.parse_args()
S = o.src
rd = lambda p: open(os.path.join(S, p), encoding='utf-8').read().replace('\r\n', '\n')
strip = lambda s: re.sub(r'\*\*|\*|<[^>]+>', '', s).strip()
def rows(md, start, end=None):
    seg = md[md.find(start):] if start else md
    if end and end in seg[len(start):]:
        seg = seg[:len(start) + seg[len(start):].find(end)]
    out = []
    for line in seg.split('\n'):
        if line.startswith('|') and not re.match(r'^\|\s*-', line):
            out.append([c.strip() for c in line.strip().strip('|').split('|')])
    return out

eb01 = rd('pdf_src/EB-01_Core_Rules.md'); eb03 = rd('pdf_src/EB-03_Races_and_Lineages.md')
ATTRS = ['Might', 'Grace', 'Vigor', 'Wits', 'Insight', 'Presence']

# ---- attributes and skills (EB-01 §1-2)
attributes = []
for r in rows(eb01, '## 1. The six attributes', '## 2.')[1:]:
    attributes.append(dict(key=strip(r[0]), measures=r[1], skills=[x.strip() for x in r[2].split(',')]))
skills = []
for r in rows(eb01, '## 2. The 18 skills', '## 3.')[1:]:
    skills.append(dict(key=strip(r[0]), attr=r[1], use=r[2]))
assert len(attributes) == 6 and len(skills) == 18, (len(attributes), len(skills))

# ---- races (EB-01 §4) + overviews (Race Intro Pages)
intro = rd('docs/Everbound_Race_Intro_Pages_v0.1_draft.md')
races = []
for r in rows(eb01, '## 4. Races', '## 5.')[1:]:
    name = strip(r[0]); sec = intro[intro.find('## ' + name + '\n'):]
    sec = sec[:sec.find('\n## ', 3)] if '\n## ' in sec[3:] else sec
    ov = re.search(r'\*\*Overview\.\*\* (.+)', sec)
    lines = re.findall(r'^- \*\*(.+?):\*\* (.+)$', sec, re.M)
    races.append(dict(key=name, hp=int(r[1].replace('+', '')), attr=('any' if 'any' in r[2] else r[2].strip()),
                      move=int(r[3]), note=r[4], overview=ov.group(1).strip() if ov else '',
                      lineage_lines={k: v for k, v in lines}))
assert len(races) == 12

# ---- lineages: EB-01 §5 trained skill, EB-03 look/specialty, trees, key rules, bios
lskill = {}
for r in rows(eb01, '## 5. Lineage trained skills', '## 6.')[1:]:
    for m in re.finditer(r'([A-Z][\w ]+?): (\w+)', r[1]):
        lskill[m.group(1).strip()] = m.group(2)
spec = {}
for m in re.finditer(r'^\| \*\*([^*]+)\*\* \| ([^|]+) \| ([^|]+) \| ([^|]+) \|', eb03, re.M):
    spec[m.group(1).strip()] = dict(look=m.group(2).strip(), good_at=m.group(3).strip(), grows=m.group(4).strip())
trees = json.load(open(os.path.join(S, 'tools/trees_v11.json'), encoding='utf-8'))
key = rd('docs/Everbound_Racial_Skills_Key_v0.1_draft.md')
keyrule = {}
for m in re.finditer(r'^\| \*\*(.+?)\*\*(?: \(free trait\)| - [^|]+) \| ([^|]+) \| ([^|]+) \| ([^|]+) \|', key, re.M):
    keyrule.setdefault(m.group(1).strip(), dict(effect=m.group(2).strip(), limits=m.group(3).strip(), rule=m.group(4).strip()))
bios_md = rd('docs/Everbound_Lineage_Bios_v0.1_draft.md')
bios = {m.group(1): m.group(2).strip() for m in re.finditer(r'^\*\*(.+?)\*\* \(page \d+\)\. (.+)$', bios_md, re.M)}
lineages = []
for name, t in trees.items():
    tiers = []
    for ti, pair in enumerate(t['tiers']):
        for bi, (sk, eff) in enumerate(pair):
            kr = keyrule.get(sk, {})
            tiers.append(dict(id=f'{name}:{bi}:{ti + 1}', name=sk, branch=t['branches'][bi], b=bi, tier=ti + 1,
                              effect=kr.get('effect', eff), rule=kr.get('rule', '')))
    tr = keyrule.get(t['trait'][0], {})
    lineages.append(dict(key=name, race=t['race'], trained=lskill[name], bio=bios.get(name, ''),
                         look=spec.get(name, {}).get('look', ''), good_at=spec.get(name, {}).get('good_at', ''),
                         trait=dict(name=t['trait'][0], effect=tr.get('effect', t['trait'][1]), rule=tr.get('rule', '')),
                         branches=t['branches'], skills=tiers,
                         capstone=dict(id=f'{name}:cap', name=t['cap'][0], effect=t['cap'][1])))
assert len(lineages) == 60 and all(l['bio'] for l in lineages), [l['key'] for l in lineages if not l['bio']]

# ---- classes: EB-01 §6 table + §11 + ability_bars.json
bars = json.load(open(os.path.join(S, 'cards/ability_bars.json'), encoding='utf-8'))
POWER = dict(Arcanist='Wits', Luminary='Insight', Resonant='Presence')
ARMOR = dict(Vanguard='Heavy', Wildstrider='Light', Shadowblade='Light', Luminary='Medium', Arcanist='Cloth', Resonant='Cloth')
CASTER_FOCUS = dict(Arcanist=['Wand', 'Staff', 'Orb'], Luminary=['Holy Symbol', 'Prayer Beads'], Resonant=['Lute', 'Drum', 'Voice Charm', 'Lute, Flute or Drum'])
classes = []
for r in rows(eb01, '## 6. Classes and core numbers', '- **Health')[1:]:
    name = strip(r[0]); g = re.match(r'(\d+) \+ Grace(?: \(max \+(\d)\))?', r[3])
    pk = re.match(r'Pick (\d+): (.+)', r[6])
    b = next(c for c in bars['classes'] if c['name'] == name)
    classes.append(dict(key=name, hp=int(r[1]), hp_per_level=int(r[2].replace('+', '')), guard_base=int(g.group(1)),
                        guard_grace_max=int(g.group(2)) if g.group(2) else None, primary=r[4],
                        power=POWER.get(name, r[4]), resists=[x.strip() for x in r[5].split(',')],
                        skill_picks=int(pk.group(1)), skill_options=[x.strip() for x in pk.group(2).split(',')],
                        recovery_die=r[7], armor=ARMOR[name], tagline=b['tagline'], role=b['role'],
                        bar=b['bar'], tree=b['grow'], tree_tier3=b.get('tier3', '')))
assert len(classes) == 6

# ---- levels (EB-01 §10)
levels = []
for r in rows(eb01, '## 10. Levels and progression', '- **SP**')[1:]:
    levels.append(dict(level=int(r[0]), xp=int(r[1].replace(',', '')), training=int(r[2].replace('+', '')),
                       sp=int(r[3]), rp=int(r[4]), also=r[5]))

# ---- gear: weapons, armour, shields, foci, kits (§18-21)
gear = rd('docs/Everbound_Gear_and_Crafting_v0.1_draft.md')
weapons = {}
for title, die in (('### Light weapons', 'd6'), ('### Standard weapons', 'd8'), ('### Heavy weapons', 'd10')):
    for r in rows(gear, title, '###' if 'Heavy' not in title else '## 19')[1:]:
        nm, tags = strip(r[0]), strip(r[1])
        d = re.search(r'\b(d\d+)\b', tags); rng = re.search(r'(?:Ranged|ranged) (\d+)', tags); th = re.search(r'Thrown (\d+)', tags)
        ranged = bool(rng) or nm in ('Sling',)
        weapons[nm] = dict(name=nm, die=d.group(1) if d else die, tags=tags, ranged=ranged,
                           range=int(rng.group(1)) if rng else None, thrown=int(th.group(1)) if th else None,
                           light='Light' in tags or die == 'd6', two_handed='Two-handed' in tags or title.startswith('### Heavy'),
                           easy_aim='Easy aim' in tags, price=strip(r[2]))
shields = {strip(r[0]): dict(name=strip(r[0]), guard=int(r[1].replace('+', '')), extra=strip(r[2])) for r in rows(gear, '**Shields.**', '**Spell foci**')[1:]}
foci = {strip(r[0]): dict(name=strip(r[0]), used_by=r[1], extra=strip(r[2])) for r in rows(gear, '**Spell foci**', '## 20')[1:]}
armor = {strip(r[1]): dict(name=strip(r[1]), type=r[0], extra=strip(r[2])) for r in rows(gear, '## 19.', '**Shields.**')[1:]}
pk = rows(gear, '**Weapon packages**', '**Gear bundles')[1:]
packages = {}
for r in pk:
    m = re.match(r'(\w+) \((.+)\)', r[0]); cls = m.group(1)
    packages[cls] = dict(armor=m.group(2), options=[dict(id=k, text=strip(v)) for k, v in zip('ABC', r[1:4])])
bundles = [dict(name=strip(r[0]), contents=r[1]) for r in rows(gear, '**Gear bundles', '**Why choices')[1:]]
everyone = re.search(r'- \*\*Everyone:\*\* (.+)', gear).group(1)

# ---- backstory (Test-Pilot Session, Part 2)
tp = rd('docs/Everbound_Test_Pilot_Session_v0.1_draft.md')
qs = re.findall(r'^\d\. \*\*(.+?)\*\*', tp[tp.find('### The five questions'):tp.find('### Then make one bond')], re.M)
tab = rows(tp, '| d6 | Why you joined the Guild', '**Founding Adventurer')[1:]
backstory = dict(questions=qs, why=[strip(r[1]) for r in tab], keepsake=[strip(r[2]) for r in tab], bond=[strip(r[3]) for r in tab])
assert len(qs) == 5 and len(tab) == 6, (qs, len(tab))

# ---- core numbers (EB-01 §3, §6, §7)
core = dict(points=6, start=0, max_before=3, max_after=4, may_lower_one=True, base_hp=10,
            difficulties=dict(Easy=8, Standard=12, Hard=15, Heroic=18, Legendary=21), starting_gold=50,
            dc_base=8, shield_guard=1, belt_slots=3)
m = re.search(r'Spend (\d+) attribute points', eb01); core['points'] = int(m.group(1))

data = dict(_about='Generated by extract_rules_data.py from the Everbound rules documents. Do not edit by hand.',
            core=core, attributes=attributes, skills=skills, races=races, lineages=lineages, classes=classes, levels=levels,
            weapons=weapons, armor=armor, shields=shields, foci=foci, kits=dict(packages=packages, bundles=bundles, everyone=everyone),
            backstory=backstory)
out = o.out or os.path.join(S, 'tools', 'builder', 'rules-data.json')
os.makedirs(os.path.dirname(out), exist_ok=True)
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('wrote', out, f'{os.path.getsize(out)//1024} KB', '·', len(races), 'races', len(lineages), 'lineages', len(classes), 'classes',
      len(weapons), 'weapons', sum(len(l["skills"]) for l in lineages), 'racial skills')
