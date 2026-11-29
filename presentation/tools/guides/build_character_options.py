"""Build the player-facing Character Options guide: compare every class, race and lineage.

Usage:  python3 presentation/tools/guides/build_character_options.py
Reads (so the guide always matches the rules):
  pdf_src/EB-01_Core_Rules.md (race numbers, lineage trained skills)
  pdf_src/EB-02_Classes_and_Specializations.md (roles, strengths, specializations)
  pdf_src/EB-03_Races_and_Lineages.md (identities, art, lineage looks and specialties)
  docs/Everbound_Racial_Skills_Key_v0.1_draft.md (free traits, skill paths)
  cards/ability_bars.json (class numbers and starting moves)
Writes: docs/Everbound_Character_Options_v0.1_draft.md
"""
import json, os, re

P = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))   # presentation/
rd = lambda *a: open(os.path.join(P, *a), encoding='utf-8').read().replace('\r\n', '\n')
eb01, eb02, eb03 = rd('pdf_src', 'EB-01_Core_Rules.md'), rd('pdf_src', 'EB-02_Classes_and_Specializations.md'), rd('pdf_src', 'EB-03_Races_and_Lineages.md')
key = rd('docs', 'Everbound_Racial_Skills_Key_v0.1_draft.md')
bars = json.loads(rd('cards', 'ability_bars.json'))
strip = lambda s: re.sub(r'\*\*|<[^>]+>', '', s).strip()

# --- races (EB-01 §4) and lineage trained skills (EB-01 §5)
races = []
for m in re.finditer(r'^\| \*\*(\w+)\*\* \| ([+−\-]?\d+) \| ([^|]+) \| (\d+) \| ([^|]+) \|$', eb01, re.M):
    races.append(dict(name=m.group(1), hp=m.group(2), attr=m.group(3).strip(), move=m.group(4), note=m.group(5).strip()))
skills = {}
for m in re.finditer(r'^\| \*\*(\w+)\*\* \| ([^|]+:[^|]+) \|$', eb01, re.M):
    for part in m.group(2).split('·'):
        ln, sk = [x.strip() for x in part.split(':')]
        skills[ln] = sk

# --- EB-03: identity, art and lineage rows per race
eb3 = {}
for sec in re.split(r'\n## \d+\. ', eb03)[1:]:
    name = sec.split('\n', 1)[0].strip()
    ident = re.search(r'\*\*Base identity:\*\* (.+)', sec)
    art = re.search(r'<img src="([^"]+)"', sec)
    rows = re.findall(r'^\| \*\*([^*]+)\*\* \| ([^|]+) \| ([^|]+) \| ([^|]+) \|$', sec, re.M)
    if ident and rows:
        eb3[name] = dict(identity=strip(ident.group(1)), art=art.group(1) if art else '', rows=[(a.strip(), b.strip(), c.strip()) for a, b, c, _ in rows])

# --- racial key: free trait and Tier I paths per lineage
traits, paths = {}, {}
for sec in re.split(r'\n### ', key)[1:]:
    ln = sec.split('\n', 1)[0].strip()
    t = re.search(r'^\| \*\*([^*]+)\*\* \(free trait\) \| ([^|]+) \|', sec, re.M)
    if t: traits[ln] = (t.group(1).strip(), t.group(2).strip())
    paths[ln] = re.findall(r'^\| \*\*[^*]+\*\* - ([^,]+), Tier I \|', sec, re.M)

# --- EB-02: roles, strengths, specializations
roster = {m.group(1): (m.group(2).strip(), m.group(3).strip()) for m in re.finditer(r'^\| \w+ \| \*\*(\w+)\*\* \| [^|]+ \| ([^|]+) \| ([^|]+) \|$', eb02, re.M)}
strengths = {m.group(1): [x.strip() for x in m.group(2).split('|')] for m in re.finditer(r'^\| (Vanguard|Wildstrider|Shadowblade|Luminary|Arcanist|Resonant) \| ((?:[^|\n]+\|){3}[^|\n]+) \|$', eb02, re.M)}
specs = {m.group(1): [strip(x) for x in m.group(2).split('|')] for m in re.finditer(r'^\| (Vanguard|Wildstrider|Shadowblade|Luminary|Arcanist|Resonant) \| (\*\*[^\n]+?) \|$', eb02, re.M)}

out = []
w = out.append
w("# Choosing Your Adventurer\n")
w("**Character options guide · draft v0.1** · Built from the current rules (EB-01, EB-02, EB-03 and the racial skills key) by `presentation/tools/guides/build_character_options.py`. Rebuild it after any rules change; don't edit by hand.\n")
w("You make three choices: a **class** (how you play), a **race** (your people and a few perks) and one of that race's five **lineages** (your heritage: a free trait and a trained skill). **Any lineage can be any class**, and no combination is the \"right\" one. Pick what you'd enjoy playing and what you'd like to look like. Gear and skills you earn later shape you far more than where you started.\n")
w("**Tip:** if you know how you want to play, choose your class first. If you fell in love with a look, choose your race first; every class works with it.\n")
w("---\n\n## Part 1 — Classes: how you play\n")
w("### At a glance\n")
w("| Class | In one line | Damage | Defense | Support | Exploring |\n|---|---|---|---|---|---|")
for c in bars['classes']:
    s = strengths.get(c['name'], ['', '', '', ''])
    w(f"| **{c['name']}** | {c['role']} | {s[0]} | {s[1]} | {s[2]} | {s[3]} |")
w("\n*From EB-02. Any party works: you never need a fixed tank, healer and damage dealer.*\n")
w("### The numbers\n")
w("| Class | Starting HP (per level) | Guard | Armor | Main attribute | Recovery die |\n|---|---|---|---|---|---|")
for c in bars['classes']:
    parts = [x.strip() for x in c['numbers'].split('·')]
    hp = parts[0].replace('HP ', ''); guard = parts[1].replace('Guard ', ''); armor = parts[2]
    prim = next((x.split(':')[1].strip() for x in parts if x.startswith('Primary')), '')
    rec = next((x.replace('Recovery die ', '') for x in parts if x.startswith('Recovery')), '')
    w(f"| **{c['name']}** | {hp} | {guard} | {armor} | {prim} | {rec} |")
w("\n### Each class up close\n")
for c in bars['classes']:
    core = next(b for b in c['bar'] if b['slot'] == 'Core Technique')
    big = next((b for b in c['bar'] if b.get('token')), None)
    role, strong = roster.get(c['name'], ('', ''))
    w(f"#### {c['name']} — *{c['tagline']}*")
    w(f"{c['role']}\n")
    w(f"- **Role:** {role}. **Strong at:** {strong.lower()}.")
    w(f"- **Every turn:** *{core['name']}*. {core['text']}")
    if big: w(f"- **Big moment ({big['freq'].lower() if big['slot'] == 'Reaction' else 'once per fight'}):** *{big['name']}*. {big['text']}")
    w(f"- **Specializations (from level 4):** " + ' · '.join(specs.get(c['name'], [])))
    w(f"- **First skills to look at:** " + ', '.join(g['name'] for g in c['grow'] if g['tier'] == 'I') + ".\n")
w("---\n\n## Part 2 — Races: your people\n")
w("| Race | Bonus HP | +1 to | Move | Special |\n|---|---|---|---|---|")
for r in races:
    w(f"| **{r['name']}** | {r['hp']} | {r['attr']} | {r['move']} | {r['note']} |")
w("\n*Lower bonus HP is always balanced by movement or senses, never by weaker skills (EB-01 §4). No race is better at any class: race and class bonuses can't push an attribute past +4 at level 1.*\n")
w("---\n\n## Part 3 — Lineages: your heritage\n")
w("Each race has five lineages. Your lineage gives you a **free trait** (a clue you notice in its situation, never an automatic success), **one trained skill**, and **two skill paths** you can grow with Racial Points.\n")
for r in races:
    d = eb3.get(r['name'])
    if not d: continue
    w('<div class="pb"></div>\n')
    w(f"### {r['name']}")
    if d['art']: w(f"\n![{r['name']} lineages]({d['art']})\n")
    w(f"{d['identity']}\n")
    w(f"*{r['name']}: +{r['hp'].lstrip('+')} HP · +1 {r['attr'].replace('+1 ', '')} · move {r['move']} · {r['note']}*\n")
    w("| Lineage | Looks like | Good at | Free trait | Trained skill | Skill paths |\n|---|---|---|---|---|---|")
    for ln, looks, good in d['rows']:
        t = traits.get(ln, ('', ''))
        w(f"| **{ln}** | {looks} | {good} | **{t[0]}**: {t[1]} | {skills.get(ln, '')} | {' · '.join(paths.get(ln, []))} |")
    w("")
w("---\n\n## Now build your adventurer\nGo to the **Player's Guide** (steps 1–6) with your choices, and use the **character sheet** and your class's **Ability Bar card**. Starting gear choices are in Gear and Crafting §21.\n")
dst = os.path.join(P, 'docs', 'Everbound_Character_Options_v0.1_draft.md')
open(dst, 'w', encoding='utf-8').write('\n'.join(out))
print('wrote', dst, '|', len(races), 'races,', sum(len(v['rows']) for v in eb3.values()), 'lineages,', len(traits), 'traits,', len(bars['classes']), 'classes')
