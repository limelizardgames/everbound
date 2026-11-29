"""Build the Everbound Playtest Packet: one HTML file with every current rules document,
each marked APPROVED, PARTLY APPROVED or DRAFT.

Run from anywhere:  python3 presentation/tools/pdfs/build_packet.py
Needs pandoc. Output: presentation/Everbound_Playtest_Packet.html
Sources are read as they are now, so rebuild after any edit.
UPDATE THE STATUS COLUMN BELOW whenever the owner approves something (and record it in EB-12 and LOG.md).
"""
import os, re, subprocess, datetime
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))   # presentation/
DOCS = os.path.join(ROOT, 'docs'); SRC = os.path.join(ROOT, 'pdf_src')

# (title, source, status: approved | partial | draft, what the status covers, audience)
PARTS = [
    ("Test pilot: organizer's quick-start", os.path.join(DOCS, 'Everbound_Test_Pilot_Quick_Start_v0.1_draft.md'), 'draft', "Written by Claude 2026-11-26 for the first test group", 'GM only'),
    ("Test pilot: The Founding Charter (opening, backstory round, Quest Board)", os.path.join(DOCS, 'Everbound_Test_Pilot_Session_v0.1_draft.md'), 'draft', "Written by Claude 2026-11-26; six quests to choose from", 'GM only'),
    ("Player Quick-Start (v0.2)", os.path.join(DOCS, 'Everbound_Quick_Start_v0.1_draft.md'), 'draft', "Rewritten by Claude 2026-11-27 at the owner's request: fuller and plainer, with a one-page cheat sheet; awaiting owner review", 'Players'),
    ("Player's Guide", os.path.join(DOCS, 'Everbound_Players_Guide_v0.1_draft.md'), 'draft', "Written by ChatGPT; owner asked for the character options guide to go with it (added)", 'Players'),
    ("The Market Quarter of Highmere: starting shops", os.path.join(DOCS, 'Everbound_Highmere_Shops_v0.1_draft.md'), 'draft', "Written by Claude 2026-11-27: nine shops built from the gear catalog; new prices and small rules marked ✎", 'Players (last page GM)'),
    ("Choosing Your Adventurer: classes, races and lineages", os.path.join(DOCS, 'Everbound_Character_Options_v0.1_draft.md'), 'draft', "Generated from the rules docs (2026-11-26); awaiting owner review", 'Players'),
    ("Your First Fight, and Everything Around It", os.path.join(DOCS, 'Everbound_Player_Battle_Guide_v0.1_draft.md'), 'draft', "Written by Claude; awaiting owner review", 'Players'),
    ("Core Rules (EB-01 v0.2)", os.path.join(SRC, 'EB-01_Core_Rules.md'), 'partial', "Framework approved 2026-11-24: dice, six attributes, combat, enemies and morale, casting, death, recovery. All numbers are playtest values. §10 Earning XP: principle approved 2026-11-26, numbers awaiting confirmation", 'Everyone'),
    ("Gear and Crafting (v0.2, with catalog)", os.path.join(DOCS, 'Everbound_Gear_and_Crafting_v0.1_draft.md'), 'partial', "§1–17 approved for playtest 2026-11-24 (rarity, caps, slots, crafting, loot, prices, durability, binding). §18–21 weapons, armor, gear and starting kits awaiting review", 'Everyone'),
    ("Class-Tree Skills, Tiers I–III (v0.1)", os.path.join(DOCS, 'Everbound_Class_Tree_Numbers_v0.1_draft.md'), 'draft', "Four flagged skills kept as written (2026-11-24); full sign-off pending", 'Everyone'),
    ("Racial Skills Key (v0.1)", os.path.join(DOCS, 'Everbound_Racial_Skills_Key_v0.1_draft.md'), 'draft', "Stone Drive change approved (2026-11-24); full sign-off pending", 'Everyone'),
    ("GM Screen", os.path.join(DOCS, 'Everbound_GM_Screen_v0.1_draft.md'), 'draft', "Written by ChatGPT; awaiting owner review", 'GM only'),
    ("Starter Bestiary (v0.1)", os.path.join(DOCS, 'Everbound_Bestiary_v0.1_draft.md'), 'partial', "Creature and NPC cards made from it approved 2026-11-26; the bestiary's rules and numbers await sign-off", 'GM only'),
    ("The Missing Caravan: session script", os.path.join(DOCS, 'Everbound_Missing_Caravan_Session_Script_v0.1_draft.md'), 'approved', "Approved by the owner 2026-11-26", 'GM only'),
    ("Combat Guide: worked examples (v0.2)", os.path.join(DOCS, 'Everbound_Combat_Guide_v0.2_draft.md'), 'approved', "Battle rules approved for playtest 2026-11-24 (now EB-01 §8); worked examples", 'Everyone'),
    ("Playtest feedback form", os.path.join(DOCS, 'Everbound_Playtest_Feedback_Form_v0.1_draft.md'), 'draft', "Written by ChatGPT; awaiting owner review", 'Players and GM'),
    ("Decisions Log (EB-12)", os.path.join(SRC, 'EB-12_Decisions_Log.md'), 'approved', "The record of everything decided", 'Everyone'),
]
# Printed separately (not inside the packet)
PRINTABLES = [
    ("Creature and NPC cards (43, two-sided)", 'cards/Everbound_Cards.html', 'approved', "Approved by the owner 2026-11-26"),
    ("Ability Bar cards (6 classes, two-sided)", 'cards/Everbound_Ability_Bars.html', 'draft', "Awaiting owner review"),
    ("Character sheet (2 pages)", 'sheets/Everbound_Character_Sheet.html', 'draft', "Awaiting owner review"),
    ("Player feedback sheet (6 pages, fill in during play)", 'sheets/Everbound_Player_Feedback.html', 'draft', "Written by Claude 2026-11-27; PDF alongside"),
]
BADGE = {'approved': '<span class="badge approved">APPROVED</span>',
         'partial': '<span class="badge approved">PARTLY APPROVED</span> <span class="badge draft">DRAFT</span>',
         'draft': '<span class="badge draft">DRAFT</span>'}

def clean(md):
    md = md.replace('\r\n', '\n')
    md = re.sub(r'<div class="cover">.*?\n</div>\n', '', md, count=1, flags=re.S)   # drop EB cover blocks
    md = re.sub(r'\A\s*# [^\n]*\n', '', md, count=1)                                 # drop the doc's own title
    md = md.replace('](../art/', '](art/').replace('src="../art/', 'src="art/')     # images relative to presentation/
    return md

css = re.search(r"<style>(.*?)</style>", open(os.path.join(SRC, 'EB-01_Core_Rules.html'), encoding='utf-8').read(), flags=re.S).group(1)
css += """
.part { page-break-before: always; } .status { color: var(--muted); font-size: 9pt; }
table.toc td, table.toc th { font-size: 8.6pt; } .summary { border: 1px solid #8cc9a2; background: #f1faf4; padding: 8pt 12pt; border-radius: 6pt; margin: 8pt 0; }
.summary.d { border-color: #e7c46a; background: #fffaeb; } .summary ul { margin: 2pt 0 0 14pt; padding: 0; } .summary li { margin: 1.5pt 0; }
img { max-width: 100%; }"""
from zoneinfo import ZoneInfo
today = datetime.datetime.now(ZoneInfo('America/Chicago')).strftime('%B %d, %Y').replace(' 0', ' ')   # project time zone
n = {k: sum(1 for p in PARTS if p[2] == k) for k in BADGE}
toc = ''.join(f'<tr><td><a href="#part-{i+1}"><b>{i+1}.</b> {t}</a></td><td>{BADGE[s]}</td><td>{who}</td><td>{note}</td></tr>' for i, (t, _, s, note, who) in enumerate(PARTS))
prn = ''.join(f'<tr><td>{t}</td><td>{BADGE[s]}</td><td><code>presentation/{p}</code></td><td>{note}</td></tr>' for t, p, s, note in PRINTABLES)
approved_list = [t for t, _, s, _, _ in PARTS if s == 'approved'] + [t for t, _, s, _ in PRINTABLES if s == 'approved']
partial_list = [f'{t}: {note}' for t, _, s, note, _ in PARTS if s == 'partial']
html = [f"""<div class="cover"><div class="brand">EVERBOUND · The Living Adventurers Guild</div><div class="docid">PLAYTEST PACKET</div>
<h1 class="title">Everything needed to run a level 1–4 paper playtest</h1>
<div class="meta">Compiled {today} · {n['approved']} approved · {n['partial']} partly approved · {n['draft']} draft</div>
<p class="purpose">Every part is marked. <b>Approved</b> parts are ready to use as written. <b>Draft</b> parts are proposals: use them at the table, but expect changes. ✎ marks a playtest number.</p></div>
<div class="summary"><b>Approved and ready</b><ul>{''.join(f'<li>{x}</li>' for x in approved_list)}</ul></div>
<div class="summary"><b>Partly approved</b><ul>{''.join(f'<li>{x}</li>' for x in partial_list)}</ul></div>
<div class="summary d"><b>Still draft (awaiting the owner's review)</b><ul>{''.join(f'<li>{t}</li>' for t, _, s, _, _ in PARTS if s == 'draft')}{''.join(f'<li>{t} (printed separately)</li>' for t, _, s, _ in PRINTABLES if s == 'draft')}</ul></div>
<h2>Contents</h2><table class="toc"><tr><th>Part</th><th>Status</th><th>For</th><th>What the status covers</th></tr>{toc}</table>
<h2>Printed separately</h2><table class="toc"><tr><th>Item</th><th>Status</th><th>File</th><th>Notes</th></tr>{prn}</table>
<p><b>Not made yet:</b> pregenerated characters (on hold), and anything needed only at level 5+ (specializations, Guild Trials, synergies).</p>"""]
for i, (title, path, status, note, who) in enumerate(PARTS):
    body = subprocess.run(['pandoc', '-f', 'gfm+raw_html', '-t', 'html5', '--shift-heading-level-by=1'],
                          input=clean(open(path, encoding='utf-8').read()), capture_output=True, text=True, check=True).stdout
    html.append(f'<section class="part" id="part-{i+1}"><h1>Part {i+1}. {title} {BADGE[status]}</h1>'
                f'<p class="status"><b>{who}</b> · {note} · source: {os.path.relpath(path, os.path.dirname(ROOT))}</p>{body}</section>')
out = os.path.join(ROOT, 'Everbound_Playtest_Packet.html')
open(out, 'w', encoding='utf-8').write(f"<!doctype html><html><head><meta charset='utf-8'><title>Everbound Playtest Packet</title><style>{css}</style></head><body class='port'>" + '\n'.join(html) + "</body></html>")
print("wrote", out, os.path.getsize(out), "bytes |", n)
