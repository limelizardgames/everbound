#!/usr/bin/env python3
"""Builds the GM Table reference (creatures, NPCs, rules, conditions, items, abilities, quest scripts)
from the design docs, for the staff-only `gm-reference` Edge Function.

    python3 presentation/tools/gm/build_gm_reference.py

Output: supabase/functions/gm-reference/reference.json (committed; deployed with the function).
Sources (edit these, then re-run): presentation/cards/cards.json, pdf_src/EB-01_Core_Rules.md,
docs/Everbound_GM_Screen_v0.1_draft.md, docs/Everbound_Bestiary_v0.1_draft.md,
docs/Everbound_Highmere_Shops_v0.1_draft.md, docs/Everbound_Missing_Caravan_Session_Script_v0.1_draft.md,
docs/Everbound_Test_Pilot_Session_v0.1_draft.md, builder/rules-data.json,
presentation/world/world.json and world_creatures.json (Caldreth places, quests and draft creatures).
"""
import json, re, os, datetime

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
P = lambda *a: os.path.join(ROOT, 'presentation', *a)
OUT = os.path.join(ROOT, 'supabase', 'functions', 'gm-reference', 'reference.json')

def read(path):
    return open(path, encoding='utf-8').read().replace('\r\n', '\n')

def clean(md):
    md = re.sub(r'<span class="badge[^"]*">[^<]*</span>', '', md)
    md = re.sub(r'<[^>]+>', '', md)
    md = re.sub(r'\n{3,}', '\n\n', md)
    return md.strip()

def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')

def sections(md, levels=(2, 3)):
    """Split markdown into (level, title, body) at the given heading levels; body excludes deeper sections
    only when they are themselves split out."""
    out, cur = [], None
    for line in md.split('\n'):
        m = re.match(r'^(#{1,6})\s+(.*)$', line)
        if m and len(m.group(1)) in levels:
            if cur: out.append(cur)
            cur = [len(m.group(1)), clean(m.group(2)), []]
        elif cur is not None:
            cur[2].append(line)
    if cur: out.append(cur)
    return [(lv, t, clean('\n'.join(b))) for lv, t, b in out]

entries = []
def add(kind, title, body='', sub='', tags=(), data=None, id_=None):
    entries.append({'id': id_ or f'{kind}:{slug(title)}', 'kind': kind, 'title': title, 'sub': sub,
                    'tags': [t for t in tags if t], 'body': body, 'data': data or {}})

# ---------------------------------------------------------------- creatures and NPCs (cards.json)
cards = json.load(open(P('cards', 'cards.json'), encoding='utf-8'))
cards = cards['cards'] if isinstance(cards, dict) else cards
CREATURES = {}
for c in cards:
    pl, gm = c.get('player', {}), c.get('gm', {})
    if c['kind'] == 'creature':
        name = re.sub(r'\s*\(.*?\)$', '', c['name'])
        CREATURES[c['id']] = {'name': c['name'], **gm}
        body = '\n'.join([f"*{pl.get('description', '')}*", f"**Tell:** {pl['tell']}" if pl.get('tell') else '',
                          '**Actions:** ' + ' '.join(gm.get('actions', [])), '**Traits:** ' + ' '.join(gm.get('traits', [])) if gm.get('traits') else '',
                          f"**Weak:** {gm['weak']}" if gm.get('weak') else '', f"**Resistant:** {gm['resistant']}" if gm.get('resistant') else '',
                          '**Loot:** ' + ', '.join(gm.get('loot', [])) if gm.get('loot') else '', f"**GM note:** {gm['notes']}" if gm.get('notes') else ''])
        add('creature', c['name'], re.sub(r'\n+', '\n\n', body).strip(), f"{gm.get('tier', '')} · level {gm.get('level', 1)} · {pl.get('where', '')}",
            [gm.get('tier', ''), pl.get('where', ''), name], {**gm, 'where': pl.get('where', ''), 'subtitle': pl.get('subtitle', '')}, id_=f"creature:{c['id']}")
    else:
        body = '\n\n'.join(x for x in [f"*{pl.get('description', '')}*", f"**Role:** {gm.get('role', '')}" if gm.get('role') else '',
                                       f"**Wants:** {gm['wants']}" if gm.get('wants') else '',
                                       '**Knows:**\n' + '\n'.join('- ' + k for k in gm.get('knows', [])) if gm.get('knows') else '',
                                       f"**Attitude:** {gm['attitude']}" if gm.get('attitude') else '',
                                       f"**Reward:** {gm['reward']}" if gm.get('reward') else '', f"**GM note:** {gm['notes']}" if gm.get('notes') else ''] if x)
        add('npc', c['name'], body, f"{pl.get('subtitle', '')} · {pl.get('where', '')}", [pl.get('where', '')], {'where': pl.get('where', '')}, id_=f"npc:{c['id']}")

# ---------------------------------------------------------------- Caldreth world (presentation/world, DRAFT)
# New creatures, places and quests from the Season 1 world build. Marked draft until approved in EB-12.
WORLD = P('world', 'world.json')
if os.path.exists(WORLD):
    world = json.load(open(WORLD, encoding='utf-8'))
    wc = json.load(open(P('world', 'world_creatures.json'), encoding='utf-8'))['cards']
    RNAME = {r['id']: r['name'] for r in world['regions']}
    for c in wc:
        pl, gm = c.get('player', {}), c.get('gm', {})
        name = re.sub(r'\s*\(.*?\)$', '', c['name'])
        CREATURES[c['id']] = {'name': c['name'], **gm}
        body = '\n\n'.join(x for x in [f"*{pl.get('description', '')}*", f"**Tell:** {pl['tell']}" if pl.get('tell') else '',
                                       '**Actions:** ' + ' '.join(gm.get('actions', [])), '**Traits:** ' + ' '.join(gm.get('traits', [])) if gm.get('traits') else '',
                                       f"**Weak:** {gm['weak']}" if gm.get('weak') else '', f"**Resistant:** {gm['resistant']}" if gm.get('resistant') else '',
                                       '**Loot:** ' + ', '.join(gm.get('loot', [])) if gm.get('loot') else '', f"**GM note:** {gm['notes']}" if gm.get('notes') else '',
                                       '*Draft card (v0.3 numbers), not yet approved.*'] if x)
        add('creature', c['name'], body, f"{gm.get('tier', '')} · level {gm.get('level', 1)} · {pl.get('where', '')} · draft",
            [gm.get('tier', ''), pl.get('where', ''), RNAME.get(c.get('region'), ''), name, 'draft', 'caldreth'],
            {**gm, 'where': pl.get('where', ''), 'subtitle': pl.get('subtitle', ''), 'draft': True}, id_=f"creature:{c['id']}")
    QT = {q['slug']: q['title'] for q in world['quests']}
    PN = {pl['slug']: pl['name'] for pl in world['places']}
    def cname(cid):
        return CREATURES.get(cid, {}).get('name', cid)
    PEOPLE = {n['id']: n['name'] for n in world.get('npcs', [])}
    PEOPLE.update({c['id']: c['name'] for c in json.load(open(P('cards', 'cards.json'), encoding='utf-8'))['cards'] if c['kind'] == 'npc'})
    TOWN = {t['place']: t for t in world.get('settlements', [])}
    def town_guide(t):
        who = lambda i: PEOPLE.get(i, i)
        parts = [f"### Town guide: {t['kind']}", f"**Size:** {t['size']} · **Ruled by:** {who(t['ruled_by'])}", f"*{t['feel']}*",
                 '**Where to go:**\n' + '\n'.join(f"- **{sp['name']}**: {sp['what']}" + (f" ({who(sp['keeper'])})" if sp['keeper'] else '') for sp in t['spots']),
                 '**Services:** ' + '; '.join(t['services']), '**Customs:** ' + ' '.join(t['customs']), f"**Law:** {t['law']}",
                 '**Rumours (d6):**\n' + '\n'.join(f"{i + 1}. {r}" for i, r in enumerate(t['rumours'])),
                 '**Small troubles:**\n' + '\n'.join(f"- {x}" for x in t['troubles'])]
        if t.get('note'): parts.insert(1, f"*{t['note']}*")
        return '\n\n'.join(parts)
    for pl in world['places']:
        body = '\n\n'.join(x for x in [f"*{pl['summary']}*", pl.get('lore') or '', f"**Threat:** {pl['threat']}" if pl.get('threat') else '',
                                       '**Creatures here:** ' + ', '.join(cname(c) for c in pl.get('creatures', [])) if pl.get('creatures') else '',
                                       '**People:** ' + ', '.join(pl.get('npcs', [])) if pl.get('npcs') else '',
                                       '**Quests that start here:** ' + ', '.join(QT.get(h, h) for h in pl.get('hooks', [])) if pl.get('hooks') else '',
                                       '' if pl.get('discovered') else '*Hidden from players until a session reveals it.*',
                                       town_guide(TOWN[pl['slug']]) if pl['slug'] in TOWN else ''] if x)
        add('place', pl['name'], body, f"{RNAME.get(pl['region'], '')} · {pl['kind']}" + ('' if pl.get('discovered') else ' · hidden'),
            [RNAME.get(pl['region'], ''), pl['kind'], pl.get('status', '')], {'region': pl['region'], 'slug': pl['slug']}, id_=f"place:{pl['slug']}")
    for q in world['quests']:
        fl = ', '.join(f"{k} {'+' if v > 0 else ''}{v}" for k, v in q.get('flags', {}).items())
        body = '\n\n'.join(x for x in [f"*{q['pitch']}*", f"**The truth:** {q['truth']}",
                                       '**Beats:**\n' + '\n'.join(f"{i + 1}. {b}" for i, b in enumerate(q.get('beats', []))) if q.get('beats') else '',
                                       '**Foes:** ' + ', '.join(f"{n}× {cname(c)}" for c, n in q['foes']) if q.get('foes') else '',
                                       f"**World changes on success:** {fl}" if fl else '',
                                       '**Unlocks:** ' + ', '.join(QT.get(u, u) for u in q['unlocks']) if q.get('unlocks') else '',
                                       f"**Not before:** season week {q['week']}" if q.get('week') else '',
                                       f"**Sessions:** {q['sessions']}" if q.get('sessions', 1) > 1 else '',
                                       f"**Script:** {'written (see Story tab)' if q.get('status') == 'scripted' else 'outline only; run from the beats'}"] if x)
        add('quest', q['title'], body, f"Act {q['act']} · {q['type']} · level {q['level']} · {q['difficulty']} · {PN.get(q['place'], RNAME.get(q['region'], ''))}",
            [RNAME.get(q['region'], ''), PN.get(q['place'], ''), q['type'], q['difficulty'], 'spine' if q.get('spine') else '', 'pvp' if q.get('pvp') else ''],
            {'slug': q['slug'], 'act': q['act']}, id_=f"quest:{q['slug']}")
    TPL = {c['id']: c['name'].replace(' (template)', '') for c in wc if c.get('region') is None}
    for n in world.get('npcs', []):
        body = '\n\n'.join(x for x in [f"*{n['role']}.*", f"**Look:** {n['look']}", f"**Play them:** {n['manner']}",
                                       f"**Wants:** {n['wants']}", f"**Secret:** {n['secret']}",
                                       f"**Fights as:** {TPL.get(n['fights_as'], n['fights_as'])} (search the template for stats)",
                                       '**Appears in:** ' + ', '.join(QT.get(h, h) for h in n['hooks']) if n['hooks'] else '',
                                       '*Draft character card.*'] if x)
        add('npc', n['name'], body, f"{n['role']} · {PN.get(n['place'], '')} · draft", [RNAME.get(n['region'], ''), PN.get(n['place'], ''), 'person', 'draft'],
            {'region': n['region'], 'place': n['place'], 'fights_as': n['fights_as'], 'wants': n['wants']}, id_=f"person:{n['id']}")
    ENC = dict(world.get('encounters', {}))
    ENC['people'] = {r['id']: [f"person:{n['id']}" for n in world.get('npcs', []) if n['region'] == r['id']] for r in world['regions']}
    for ev in world.get('events', []):
        body = '\n\n'.join([f"*{ev['pitch']}*", '**What tables do:**\n' + '\n'.join(f"- {a}" for a in ev['activities']),
                             f"**World result:** {ev['results']}", f"**Reward (proposal):** {ev['reward']}",
                             '*Every table can run the event once while it is on. The Senior GM tallies the results at the end and approves the change once.*'])
        add('event', ev['name'], body, f"Month {ev['month']} · weeks {ev['weeks'][0]}-{ev['weeks'][1]} · {PN.get(ev['place'], '')} · {ev['kind']}",
            [RNAME.get(ev['region'], ''), ev['kind'], 'event', f"month {ev['month']}"], {'month': ev['month']}, id_=f"event:{ev['month']}")
    for a in world['acts']:
        wk = a.get('weeks', {})
        body = '\n\n'.join([a['summary'], f"**Ends when:** {a['ends_when']}",
                             f"**Pacing:** opens week {wk.get('opens')}; can't end before week {wk.get('earliest_end')}; aim to finish by week {wk.get('target_end')}." if wk else '',
                             '**Story quests in order:** ' + ', '.join(QT.get(sl, sl) for sl in a['spine'])])
        add('rule', f"Act {a['n']}: {a['name']}", body, f"Season pacing · levels {a['levels']}", ['act', 'pacing', 'season'], {'act': a['n']}, id_=f"act:{a['n']}")
    BOARD = world.get('board')

# ---------------------------------------------------------------- core rules and conditions (EB-01)
eb01 = read(P('pdf_src', 'EB-01_Core_Rules.md'))
for lv, title, body in sections(eb01):
    if not body or title.lower().startswith(('14. decided', '13. what the website')):
        continue
    add('rule', title, body, 'Core Rules (EB-01)', ['EB-01'])
cond = re.search(r'### 8\.9 Conditions\n(.*?)\n###', eb01, re.S)
for row in re.findall(r'^\| \*\*(.+?)\*\* \| (.+?) \| (.+?) \|$', cond.group(1), re.M):
    add('condition', row[0], f"{row[1]}.\n\n**Ends:** {row[2]}.", 'Condition (EB-01 §8.9)', ['condition'])

# ---------------------------------------------------------------- GM screen
gs = read(P('docs', 'Everbound_GM_Screen_v0.1_draft.md'))
for page in re.split(r'^# ', gs, flags=re.M)[1:]:
    head, _, rest = page.partition('\n')
    for m in re.finditer(r'^\*\*(.+?)\*\*\s*(.+)$', rest, re.M):
        add('rule', f"GM screen: {m.group(1).strip().rstrip('.')}", clean(m.group(2)), clean(head), ['GM screen'])
    for tbl in re.findall(r'((?:^\|.*\|\n?)+)', rest, re.M):
        first = tbl.split('\n')[0]
        name = 'Conditions table' if 'Condition' in first else 'Loot by tier' if 'Tier' in first else 'Table: ' + clean(first.strip('| ').split('|')[0])
        add('rule', f'GM screen: {name}', tbl.strip(), clean(head), ['GM screen'])

# ---------------------------------------------------------------- bestiary rules (not the roster: that's the cards)
best = read(P('docs', 'Everbound_Bestiary_v0.1_draft.md'))
for lv, title, body in sections(best, (2, 3)):
    if title.startswith('Roster') or not body:
        continue
    add('rule', f'Bestiary: {title}', body, 'Starter Bestiary', ['bestiary'])

# ---------------------------------------------------------------- shops and items
shops = read(P('docs', 'Everbound_Highmere_Shops_v0.1_draft.md'))
for lv, title, body in sections(shops, (2,)):
    shop = re.sub(r'^\d+\.\s*', '', title)
    if not re.match(r'^\d+\.', title):
        add('rule', f'Shops: {title}', body, 'Highmere market', ['shop'])
        continue
    add('shop', shop, body, 'Highmere market', ['shop'])
    for tbl in re.findall(r'((?:^\|.*\|\n?)+)', body, re.M):
        rows = [r for r in tbl.strip().split('\n') if r.strip()]
        hdr = [h.strip().lower() for h in rows[0].strip('|').split('|')]
        if not any('price' in h for h in hdr):
            continue
        for r in rows[2:]:
            cells = [clean(x.strip()) for x in r.strip().strip('|').split('|')]
            if len(cells) != len(hdr):
                continue
            rec = dict(zip(hdr, cells))
            playtest = '✎' in cells[0]
            name = cells[0].replace('*', '').replace('✎', '').strip()
            price = next((v for k, v in rec.items() if 'price' in k), '') + (' (playtest value)' if playtest else '')
            what = ' · '.join(f"{k.capitalize()}: {v}" for k, v in rec.items() if k not in (hdr[0],) and 'price' not in k and v)
            add('item', name, f"{what}\n\n**Price:** {price} at {shop.split(':')[0]}.", f"{price} · {shop.split(':')[0]}", ['item', shop.split(':')[0]],
                {'price': price, 'shop': shop}, id_=f"item:{slug(shop)}:{slug(name)}")

# ---------------------------------------------------------------- abilities (class trees, Ability Bars, lineage skills)
rd = json.load(open(P('builder', 'rules-data.json'), encoding='utf-8'))
for c in rd['classes']:
    for b in c.get('bar', []):
        add('ability', b['name'], f"{b['text']}\n\n**Use:** {b.get('freq', '')}.", f"{c['key']} · Ability Bar · {b['slot']}", [c['key'], 'ability bar'],
            id_=f"ability:{slug(c['key'])}:bar:{slug(b['name'])}")
    for t in c.get('tree', []):
        add('ability', t['name'], f"{t['text']}\n\n**Use:** {t.get('use', '')}.", f"{c['key']} · {t['path']} · Tier {t['tier']}", [c['key'], t['path']],
            id_=f"ability:{slug(c['key'])}:{slug(t['name'])}")
for l in rd['lineages']:
    tr = l.get('trait') or {}
    if tr.get('name'):
        add('ability', tr['name'], f"{tr.get('effect', '')}\n\n**Rule:** {tr.get('rule', '')}", f"{l['key']} ({l['race']}) · free trait", [l['key'], l['race']],
            id_=f"ability:{slug(l['key'])}:trait")
    for s in l.get('skills', []):
        add('ability', s['name'], f"{s.get('effect', '')}\n\n**Rule:** {s.get('rule', '')}", f"{l['key']} ({l['race']}) · {s.get('branch', '')} · Tier {s.get('tier', '')}",
            [l['key'], l['race']], id_=f"ability:{slug(s['id'])}")

# ---------------------------------------------------------------- quest scripts
ALIASES = {'archer': 'bandit-archer', 'archers': 'bandit-archer', 'rusk': 'rusk', 'bandits': 'bandit', 'bandit': 'bandit',
           'jackal': 'soot-jackal', 'jackals': 'soot-jackal', 'boar': 'cinder-snout', 'echo-wraith': 'whisperstone-echo-wraith',
           'gatekeeper': 'gallery-gatekeeper-construct', 'rabbits': 'giant-rabbit', 'rabbit pack': 'giant-rabbit', 'bats': 'bellwing-bat'}
NUM = {'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'a': 1, 'an': 1}

def detect_foes(text):
    """Creatures named in a scene (cards' names or aliases), with a count when one is written before the name."""
    found = {}
    names = {re.sub(r'\s*\(.*?\)$', '', v['name']).lower(): k for k, v in CREATURES.items()}
    names.update(ALIASES)
    low = text.lower()
    for nm, cid in sorted(names.items(), key=lambda x: -len(x[0])):
        if cid not in CREATURES:
            continue
        for m in re.finditer(r'(?:\b(\d+|one|two|three|four|five|six)\s+(?:\*\*)?)?' + re.escape(nm) + r'(?:s|es)?\b', low):
            n = m.group(1)
            cnt = int(n) if n and n.isdigit() else NUM.get(n, 1) if n else 1
            found[cid] = max(found.get(cid, 0), cnt)
    return [{'ref': k, 'count': v} for k, v in found.items()]

scripts = []
def script(slug_, title, source, scenes, foes_override=None):
    out = []
    for i, (t, minutes, body) in enumerate(scenes):
        foes = (foes_override or {}).get(i)
        out.append({'key': f'{slug_}:{i}', 'title': t, 'minutes': minutes, 'body': body, 'foes': foes if foes is not None else detect_foes(body)})
    scripts.append({'slug': slug_, 'title': title, 'source': source, 'scenes': out})
    for s in out:
        add('scene', f"{title}: {s['title']}", s['body'], f"Quest script · {s['minutes']}" if s['minutes'] else 'Quest script', ['quest', title],
            {'script': slug_, 'scene': s['key']}, id_=f"scene:{s['key']}")

# The Missing Caravan (ChatGPT's approved script): timing table + bold-led scene paragraphs.
mc = read(P('docs', 'Everbound_Missing_Caravan_Session_Script_v0.1_draft.md'))
times = re.findall(r'^\| (\d+–\d+) \| (.+?) \| (.+?) \|$', mc, re.M)
paras = re.findall(r'^\*\*(.+?)\.\*\*\s*(.+)$', mc, re.M)
intro = clean(mc.split('\n\n')[1])
mcs = [('Before you start', '', intro)]
for i, (t, body) in enumerate(paras):
    mins = f"{times[i][0]} min · ends when: {times[i][2]}" if i < len(times) else ''
    mcs.append((t, mins, clean(body)))
script('the-missing-caravan', 'The Missing Caravan', 'Everbound_Missing_Caravan_Session_Script_v0.1_draft.md', mcs,
       {0: [], 1: [], 2: [], 3: [{'ref': 'bandit', 'count': 2}, {'ref': 'bandit-archer', 'count': 2}], 4: [], 5: [],
        6: [{'ref': 'rusk', 'count': 1}, {'ref': 'bandit', 'count': 2}, {'ref': 'bandit-archer', 'count': 1}], 7: []})

# The Founding Charter (test-pilot session) and its quest board A–F.
tp = read(P('docs', 'Everbound_Test_Pilot_Session_v0.1_draft.md'))
parts = re.split(r'^## ', tp, flags=re.M)
charter = []
for p in parts[1:]:
    head, _, body = p.partition('\n')
    if head.startswith('Part 3'):
        body = body.split('\n### A.')[0]
    mins = (re.search(r'about ([^)]+)\)', head) or [None, ''])[1]
    charter.append((clean(re.sub(r'\s*\([^)]*about [^)]+\)', '', head)), mins, clean(body)))
script('founding-charter', 'The Founding Charter (test-pilot session)', 'Everbound_Test_Pilot_Session_v0.1_draft.md', charter, {i: [] for i in range(len(charter))})
board = {'A': 'ribbons-on-the-rooftops', 'B': 'the-pantry-thief', 'C': 'herbs-for-the-apothecary', 'D': 'ash-on-the-campsites',
         'E': None, 'F': 'whispers-beneath-stone'}
for m in re.finditer(r'^### ([A-F])\. (.+?) \*\((.+?)\)\*\n(.*?)(?=^### |^## |\Z)', tp, re.M | re.S):
    letter, title, kind, body = m.groups()
    sl = board[letter]
    if not sl:
        continue
    scs = re.split(r'^\*\*(Scene(?: \d+)?[^*]*?)\.\*\*', body, flags=re.M)
    scenes = [('Briefing', kind, clean(scs[0]))]
    for i in range(1, len(scs), 2):
        scenes.append((clean(scs[i]), '', clean(scs[i + 1])))
    if len(scenes) == 1 and '**The fight:**' in body:
        pre, _, fight = body.partition('**The fight:**')
        scenes = [('Briefing', kind, clean(pre)), ('The fight', '', clean('**The fight:**' + fight))]
    override = {0: []}  # briefings name creatures in passing; foes belong to the scenes
    if letter == 'B':
        override[1] = [{'ref': 'thimble-fox', 'count': 1}]
    script(sl, title + (' (Whispers in the Upper Galleries)' if letter == 'F' else ''), 'Everbound_Test_Pilot_Session_v0.1_draft.md', scenes, override)

# Quest entries point at the Story tab only when a script for them is loaded there.
SCRIPTED = {x['slug'] for x in scripts}
for e in entries:
    if e['kind'] == 'quest' and 'written (see Story tab)' in e['body'] and e['data']['slug'] not in SCRIPTED:
        e['body'] = e['body'].replace('written (see Story tab)', 'written in the Test Pilot session doc (not on the Story tab)')

data = {'version': 1, 'generated': datetime.datetime.now().strftime('%Y-%m-%d %H:%M'), 'entries': entries, 'scripts': scripts,
        'board': BOARD if os.path.exists(WORLD) else None, 'encounters': ENC if os.path.exists(WORLD) else None}
# ---------------------------------------------------------------- pictures (public/ref-art from build_ref_art.py)
ART = os.path.join(ROOT, 'public', 'ref-art')
CROPS = os.path.join(ROOT, 'public', 'builder', 'app', 'refs', 'crops')
LINEAGE_KEYS = {l['key'] for l in rd['lineages']}
for e in entries:
    key = e['id'].split(':', 1)[1]
    if e['kind'] in ('creature', 'npc') and os.path.exists(os.path.join(ART, key + '.webp')):
        e['img'] = f'/ref-art/{key}.webp'
    elif e['kind'] == 'ability':
        lin = next((t for t in e['tags'] if t in LINEAGE_KEYS), None)
        cls = e['tags'][0] if e['tags'] else ''
        if lin:
            # The lineage's builder portrait; alternate the two so a list of skills isn't one face over and over.
            name = lin.replace(' ', '') + ('-Female' if sum(map(ord, e['id'])) % 2 else '-Male') + '.webp'
            if os.path.exists(os.path.join(CROPS, name)):
                e['img'] = f'/builder/app/refs/crops/{name}'
        elif os.path.exists(os.path.join(ART, f'class-{slug(cls)}.webp')):
            e['img'] = f'/ref-art/class-{slug(cls)}.webp'
    elif os.path.exists(os.path.join(ART, f"{e['kind']}-{key.split(':')[-1]}.webp")):
        e['img'] = f"/ref-art/{e['kind']}-{key.split(':')[-1]}.webp"

os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(data, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter
print(OUT, os.path.getsize(OUT) // 1024, 'KB', dict(Counter(e['kind'] for e in entries)))
for s in scripts:
    print(' ', s['slug'], [(x['title'], [f"{f['count']}×{f['ref']}" for f in x['foes']]) for x in s['scenes']])
