#!/usr/bin/env python3
"""Player feedback sheet for Everbound playtests: fill in with a pencil, during and after play.

    python3 presentation/tools/feedback/build_player_feedback.py            # HTML + PDF
Writes presentation/sheets/Everbound_Player_Feedback.html and .pdf (PDF needs Chrome/Chromium).
Edit the content in SECTIONS below; layout helpers are at the top.
"""
import os, shutil, subprocess, sys, html as H

HERE = os.path.dirname(os.path.abspath(__file__))
P = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT_HTML = os.path.join(P, 'sheets', 'Everbound_Player_Feedback.html')
OUT_PDF = os.path.join(P, 'sheets', 'Everbound_Player_Feedback.pdf')

e = H.escape
box = '<span class="bx"></span>'

def opts(options):
    return '<span class="opts">' + ''.join(f'<span class="op">{box}{e(o)}</span>' for o in options) + '</span>'

def scale(n=5):
    return '<span class="sc">' + ''.join(f'<span class="ci">{i}</span>' for i in range(1, n + 1)) + '</span>'

def lines(n=2):
    return '<div class="ln"></div>' * n

def q(text, body='', extra=''):
    return f'<div class="q"><div class="qt">{text}</div>{body}{extra}</div>'

def rate_table(rows, left='Not clear / not fun', right='Very clear / great', na='Didn’t come up'):
    head = f'<tr><th></th><th class="r">1 = {e(left)} · 5 = {e(right)}</th><th class="na">{e(na)}</th></tr>'
    body = ''.join(f'<tr><td>{r}</td><td class="r">{scale()}</td><td class="na">{box}</td></tr>' for r in rows)
    return f'<table class="rt">{head}{body}</table>'

def section(num, title, sub, content, cls=''):
    return (f'<section class="{cls}"><h2><span class="n">{num}</span>{e(title)}<small>{e(sub)}</small></h2>{content}</section>')

# ------------------------------------------------------------------ content
about = f'''<div class="grid4">
<div><label>Name or nickname <i>(optional)</i></label><div class="ln"></div></div>
<div><label>Character name</label><div class="ln"></div></div>
<div><label>Race and lineage</label><div class="ln"></div></div>
<div><label>Class</label><div class="ln"></div></div></div>
{q("Tabletop RPGs (D&amp;D and similar) before today:", opts(["Never", "A few times", "Regularly"]))}
{q("Online RPGs / MMOs:", opts(["Never", "Sometimes", "A lot"]))}
{q("Quests we played today:", opts(["A Rooftops", "B Pantry Thief", "C Herbs", "D Campsites", "E Missing Caravan", "F Whispers"]))}'''

log = f'''<p class="hint">Keep this page next to your character sheet. Make a mark the <b>moment</b> something happens. One tick or a few words is perfect.</p>
<table class="tally">
<tr><th>When this happens…</th><th>Tally</th></tr>
<tr><td>I was confused about a rule</td><td></td></tr>
<tr><td>I didn’t know what to do on my turn</td><td></td></tr>
<tr><td>I waited a long time for my turn and got bored</td><td></td></tr>
<tr><td>I had to look something up</td><td></td></tr>
<tr><td>My character did something that felt <b>awesome</b></td><td></td></tr>
<tr><td>I laughed, or the table cheered</td><td></td></tr></table>
<h3>Moments worth remembering</h3>
<table class="moments"><tr><th class="t">Roughly when</th><th>What happened</th><th class="f">How it felt</th></tr>
{"".join(f'<tr><td></td><td></td><td class="f">{opts(["Great", "OK", "Bad"])}</td></tr>' for _ in range(4))}</table>
<h3>Each fight</h3>
<table class="fights"><tr><th>Fight</th><th>Against what?</th><th>Fun<br><small>1–5</small></th><th>Length</th><th>Difficulty</th><th>I was Downed</th></tr>
{"".join(f'<tr><td class="c"><b>{i}</b></td><td></td><td class="c">{scale()}</td><td class="o">{opts(["Short","OK","Long"])}</td><td class="o">{opts(["Easy","OK","Hard"])}</td><td class="c">{box}</td></tr>' for i in (1, 2, 3))}</table>
'''

build = f'''{q("Making my character took…", opts(["Too long", "About right", "Quicker than I expected"]))}
{rate_table(["Choosing a <b>race</b>", "Choosing a <b>lineage</b>", "Choosing a <b>class</b>", "Spending my <b>6 attribute points</b>", "Working out HP and Guard", "The <b>Races &amp; Lineages</b> book helped me choose", "The class comparison / character options guide helped"], "Hard / unclear", "Easy / clear")}
{q("By the end, did your character feel like the person you imagined?", opts(["Not really", "Partly", "Yes"]) + lines(1))}
<h3>The backstory round (“Who are you?”)</h3>
{rate_table(["The five questions helped me invent my character", "Making a <b>bond</b> with another player", "The roll-or-pick tables (why you joined, keepsake, bond)"], "Not helpful", "Very helpful")}
{q("Did your backstory come up during play? Would you like it to?", lines(2))}'''

rules = f'''{rate_table(["The main roll: <b>d20 + attribute + Training</b>", "Knowing the <b>Difficulty</b> (Standard 12 and so on)", "<b>Edge and Strain</b> (roll two dice, keep one)", "<b>Natural 20 and natural 1</b>", "Knowing which <b>attribute or skill</b> to use"], "Confusing", "Easy")}
{q("Which rule did you understand <b>least</b>? What did you think it meant?", lines(2))}'''

combat = f'''{rate_table([
 "<b>Initiative</b> and turn order",
 "My turn: <b>Move, Action, Quick action, Reaction</b>",
 "Reading my <b>Ability Bar card</b>",
 "Using my <b>Core Technique</b> every turn",
 "Saving and spending <b>once-per-fight</b> abilities",
 "Attack rolls vs <b>Guard</b> and adding damage",
 "Abilities the <b>enemy Resists</b> (my Ability DC)",
 "<b>Conditions</b> (Exposed, Pinned, Prone…)",
 "<b>Moving</b>: cover, free hits when you step away",
 "<b>Spellcasting</b>: focus, casting next to enemies, keeping a spell going",
 "Enemies <b>fleeing or surrendering</b> (morale)",
 "Going <b>Downed</b> and the Last Breath rolls",
 "<b>Healing</b>: draughts, the Breather, Recovery Dice",
 "Fights were the right <b>length</b>",
 "I always had something <b>interesting</b> to do",
 ], "Confusing / dull", "Clear / fun")}
{q("Combat felt like…", opts(["Mostly an MMO", "Leans MMO", "An even mix", "Leans D&D", "Mostly D&D"]))}
{q("What felt most like an <b>MMO</b>? What felt most like <b>D&amp;D</b>? Is that mix what you want?", lines(2))}
{q("Did an enemy run away or surrender? Did it feel right when it happened?", lines(1))}
{q("One thing that slowed fights down:", lines(1))}'''

roles = f'''<h3>Your class</h3>
{rate_table(["My class felt <b>different</b> from the others", "I felt <b>useful in fights</b>", "I felt <b>useful outside fights</b> (talking, exploring, puzzles)", "My abilities were <b>exciting</b> to use"], "No", "Very much")}
{q("Ability I used most: <span class='ln inl'></span> Ability I never used: <span class='ln inl'></span>")}
{q("Something your class <b>should</b> be able to do but couldn’t:", lines(1))}
<h3>Your race and lineage</h3>
{q("Did your lineage’s <b>free trait</b> or trained skill come up?", opts(["Yes, it helped", "I saw a chance but didn’t use it", "Never came up"]))}
{rate_table(["Being my race/lineage <b>mattered</b> in play", "My lineage felt <b>balanced</b> against the others at the table"], "No", "Yes")}
{q("Would you pick the same race and lineage again? Why?", lines(1))}'''

world = f'''<h3>Quests</h3>
{rate_table(["Choosing from the <b>Quest Board</b> was fun", "Quest <b>objectives</b> were clear", "We could solve problems <b>without fighting</b>", "The <b>XP</b> we earned felt fair", "The <b>opening</b> at the Guild Hall pulled me in"], "No", "Very much")}
{q("Did your group solve anything by talking, sneaking or thinking? What?", lines(1))}
{q("Favourite <b>NPC</b> or creature, and why:", lines(1))}
{q("Which rumour or mystery do you most want to follow next time?", opts(["Northern Watchtower", "Silverfen crystals", "Black Hollow lights", "Ashen Road", "The drowned abbey", "Other"]) + lines(1))}
<h3>Shops, gear and loot</h3>
{rate_table(["Spending my <b>50 starting gold</b> was easy and fun", "Prices felt <b>fair</b>", "The <b>belt</b> (quick-use slots) made sense", "“<b>Behind the counter</b>” items made me want to do quests", "Rarity colours (white, green, blue…) made sense", "<b>Loot</b> at the end of the session felt exciting"], "No", "Very much")}
{q("Something you wanted to buy or find but couldn’t:", lines(1))}'''

materials_rows = ["Player <b>Quick-Start</b>", "The one-page <b>cheat sheet</b>", "<b>Character sheet</b>", "<b>Ability Bar</b> card", "<b>Races &amp; Lineages</b> book", "<b>Shop</b> sheets", "Creature and NPC <b>cards</b> (the pictures)", "Player <b>Battle Guide</b>"]
materials = f'''<table class="rt"><tr><th></th><th class="r">Helpful? 1 = not at all · 5 = very</th><th class="na">Didn’t use</th></tr>
{"".join(f'<tr><td>{r}</td><td class="r">{scale()}</td><td class="na">{box}</td></tr>' for r in materials_rows)}</table>
{q("Was anything hard to read (small text, colours, layout)? What?", lines(1))}'''

overall = f'''<div class="big"><div class="qt">How much fun did you have today?</div>{scale(10)}</div>
{q("Would you play again?", opts(["Definitely", "Probably", "Not sure", "Probably not"]))}
{q("How likely are you to bring a friend? (0 = never, 10 = already texting them)", '<span class="sc">' + ''.join(f'<span class="ci s">{i}</span>' for i in range(0, 11)) + '</span>')}
{q("The session length was…", opts(["Too short", "About right", "Too long"]))} {q("The pace was…", opts(["Too slow", "About right", "Too fast"]))}
{q("Your character keeps going between sessions and the world changes because of what players do. How appealing is that? <i>(1 = not at all, 5 = love it)</i>", scale())}
{q("Would you use the website to track your character, buy gear and read the Chronicle between sessions?", opts(["Yes", "Maybe", "No"]))}
{q("Did you feel comfortable at the table?", opts(["Comfortable", "Mostly", "Not really"]))}
{q("Did you know you could use the <b>X-card</b> at any time to skip something?", opts(["Yes", "No"]))}
<div class="two"><div>{q("The <b>best moment</b> of the session:", lines(2))}</div><div>{q("The <b>most confusing</b> moment:", lines(2))}</div>
<div>{q("<b>Change one thing</b> before next time:", lines(2))}</div><div>{q("<b>Never change</b> this:", lines(2))}</div></div>'''

other = f'''<p class="hint">Anything else: ideas, complaints, rules you’d add, things you’d love to see, the name of your next character. Everything is read.</p>{lines(8)}'''

SECTIONS = [
 section('', 'About you', 'Takes 30 seconds', about, 'about'),
 section('1', 'While you play: quick log', 'Fill this in during the session', log),
 section('2', 'Building your character', 'Character creation and the backstory round', build, 'pb'),
 section('3', 'The core roll', 'd20 + attribute + Training', rules),
 section('4', 'Combat', 'Rate each part you saw', combat, 'pb'),
 section('5', 'Your class, race and lineage', '', roles, 'pb'),
 section('6', 'The adventure and the world', 'Quests, NPCs, shops and loot', world),
 section('7', 'The printed materials', '', materials),
 section('8', 'Overall', 'Fill in at the end of the session', overall, 'pb'),
 section('9', 'Other feedback', 'Anything we didn’t ask about', other),
]

CSS = r"""
@page { size: Letter; margin: 0.5in 0.55in 0.55in; @bottom-center { content: "Everbound playtest · player feedback · page " counter(page) " of " counter(pages); font: italic 8pt Cardo, serif; color: #7a6346; } }
* { box-sizing: border-box; }
body { margin: 0; font: 10pt/1.35 'Crimson Text', Cardo, Georgia, serif; color: #2b2118; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.hdr { display: flex; align-items: center; gap: 14px; border-bottom: 3px double #6d2e46; padding-bottom: 5px; margin-bottom: 4px; }
.hdr svg { width: 46px; height: 46px; flex: none; }
.hdr h1 { font: 700 21pt Cardo, serif; color: #6d2e46; margin: 0; line-height: 1.05; }
.hdr p { margin: 2px 0 0; font-style: italic; color: #5a4632; font-size: 10pt; }
section { margin: 0 0 8pt; break-inside: auto; }
h2 { font: 700 13pt Cardo, serif; color: #fff; background: #6d2e46; border-radius: 6px; padding: 3pt 9pt; margin: 10pt 0 6pt; display: flex; align-items: baseline; gap: 8px; break-after: avoid; }
h2 .n { background: #f3d98a; color: #6d2e46; border-radius: 50%; width: 18pt; height: 18pt; display: inline-grid; place-items: center; font-size: 11pt; flex: none; align-self: center; }
h2 .n:empty { display: none; }
h2 small { font: italic 9.5pt 'Crimson Text', serif; color: #f6e3c0; margin-left: auto; }
h3 { font: 700 11pt Cardo, serif; color: #6d2e46; margin: 8pt 0 3pt; border-bottom: 1px solid #d9c49c; break-after: avoid; }
.q { margin: 4pt 0 6pt; break-inside: avoid; }
.qt { font-weight: 600; margin-bottom: 2pt; }
.ln { border-bottom: 1px solid #b9a688; height: 17pt; }
.ln.inl { display: inline-block; width: 2.1in; height: 12pt; vertical-align: bottom; }
.hint { font-style: italic; color: #5a4632; margin: 2pt 0 5pt; font-size: 9.5pt; }
.bx { display: inline-block; width: 10pt; height: 10pt; border: 1.3px solid #4a3a2a; border-radius: 2px; vertical-align: -1.5pt; margin-right: 4pt; background: #fff; }
.opts { display: inline-flex; flex-wrap: wrap; gap: 3pt 12pt; }
.op { white-space: nowrap; }
.sc { display: inline-flex; gap: 4pt; }
.ci { display: inline-grid; place-items: center; width: 16pt; height: 16pt; border: 1.2px solid #6d2e46; border-radius: 50%; font: 600 8.5pt Cardo, serif; color: #6d2e46; }
.ci.s { width: 15pt; height: 15pt; font-size: 8pt; }
.ci.w { width: auto; min-width: 30pt; border-radius: 9pt; padding: 0 5pt; }
table { width: 100%; border-collapse: collapse; margin: 3pt 0 6pt; }
th { font: 700 8.5pt Cardo, serif; text-transform: uppercase; letter-spacing: .4px; color: #6d2e46; text-align: left; border-bottom: 1.5px solid #6d2e46; padding: 3pt 5pt; }
td { border-bottom: 1px solid #e0d2b6; padding: 3.5pt 5pt; vertical-align: middle; }
tr { break-inside: avoid; }
.rt td:first-child { width: 58%; } .rt .r { white-space: nowrap; } .rt .na { text-align: center; width: 13%; font-size: 8pt; }
.rt th.r, .rt th.na { font-size: 7.5pt; text-transform: none; letter-spacing: 0; font-style: italic; font-weight: 600; }
.tally td { height: 18.5pt; } .tally td:first-child { width: 48%; } .tally td:last-child { border-left: 1px dashed #d9c49c; }
.moments td { height: 23pt; } .moments .t { width: 14%; } .moments .f { width: 27%; white-space: nowrap; font-size: 9pt; } .moments .opts { gap: 2pt 8pt; }
.face { font-size: 13pt; margin-right: 7pt; color: #6d2e46; }
.fights td { height: 26pt; font-size: 8.5pt; } .fights .c { text-align: center; white-space: nowrap; } .fights td:nth-child(2) { width: 22%; } .fights td.o { white-space: nowrap; } .fights .ci { width: 13pt; height: 13pt; font-size: 7.5pt; } .fights .sc { gap: 2pt; }
.fights .opts { gap: 2pt 6pt; } .fights .bx { width: 9pt; height: 9pt; margin-right: 2pt; }
.grid4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4pt 12pt; margin-bottom: 4pt; }
.grid4 label { font-size: 8.5pt; font-weight: 600; color: #5a4632; }
.mix { margin: 6pt 0; break-inside: avoid; } .mixrow { display: flex; align-items: center; gap: 6pt; font-style: italic; }
.big { margin: 4pt 0 8pt; } .big .ci { width: 20pt; height: 20pt; font-size: 10pt; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16pt; }
.about { margin-top: 0; } section.pb { break-before: page; } section.pb h2 { margin-top: 0; } table.fights, table.tally, table.moments { break-inside: avoid; }
"""

LOGO = ('<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#6d2e46"/><circle cx="50" cy="50" r="40" fill="none" stroke="#f3d98a" stroke-width="2"/>'
        '<path d="M50 22c-12 0-18 10-18 22v12l-7 9h50l-7-9V44c0-12-6-22-18-22z" fill="#f3d98a"/><circle cx="50" cy="71" r="5" fill="#f3d98a"/>'
        '<path d="M42 46l6 6 12-14" stroke="#6d2e46" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>')

def build(pdf=True):
    page = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><title>Everbound Player Feedback</title><style>{CSS}</style></head><body>'
            f'<div class="hdr">{LOGO}<div><h1>Player Feedback Sheet</h1><p>Everbound playtest. Fill this in <b>as you play</b> with short notes; '
            f'finish sections 8 and 9 at the end. There are no wrong answers. If something confused you, that’s the rules’ fault, not yours.</p></div></div>'
            + ''.join(SECTIONS) + '</body></html>')
    os.makedirs(os.path.dirname(OUT_HTML), exist_ok=True)
    open(OUT_HTML, 'w', encoding='utf-8').write(page)
    print('wrote', OUT_HTML)
    if pdf:
        chrome = next((c for c in ('google-chrome', 'chromium', 'chromium-browser', 'chrome') if shutil.which(c)), None)
        if not chrome:
            sys.exit('No Chrome/Chromium found: HTML written, PDF skipped.')
        subprocess.run([chrome, '--headless', '--no-sandbox', '--disable-gpu', '--no-pdf-header-footer', f'--print-to-pdf={OUT_PDF}', 'file://' + OUT_HTML], check=True, capture_output=True)
        print('wrote', OUT_PDF)

if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == '--out':     # --out DIR: write somewhere else (used for previews)
        OUT_HTML = os.path.join(sys.argv[2], os.path.basename(OUT_HTML)); OUT_PDF = os.path.join(sys.argv[2], os.path.basename(OUT_PDF))
    build()
