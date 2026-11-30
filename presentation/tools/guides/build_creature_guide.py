"""Build the Everbound Creature Guide: a searchable web page of every creature and NPC card.

Usage:  python3 presentation/tools/guides/build_creature_guide.py
Reads:  approved cards, the world creature roster, and generated people cards
Writes: presentation/creature-guide/index.html
Only Claude publishes the guide. Rebuild after its source cards or artwork change.
"""
import json, os, sys

P = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(P, 'cards', 'cards.json')
OUT = os.path.join(P, 'creature-guide', 'index.html')
sys.path.insert(0, os.path.join(P, 'tools', 'cards'))
from build_cards import beta_sources

# Card art lives in presentation/cards/art/. The repo page reaches it at ../cards/art/;
# the published artifact carries the images itself, so Claude rewrites '../cards/art/' to 'art/' when publishing.
ART_BASE = '../cards/'
# EB-09 regions, matched by keywords in a card's "where"
REGIONS = [("The Heartlands", ["Highmere", "Emberfall", "Heartlands", "Ashen", "Woodland"]),
           ("The Glimmering Marsh", ["Silverfen", "Glimmering", "Sunken Abbey"]),
           ("The Greyridge", ["Whisperstone", "Greyridge"]),
           ("The Frostmarch", ["Frostmarch", "Old King", "Watchtower"]),
           ("The Northern Ruins", ["Northern Ruins", "Black Hollow", "Crimson Peaks"])]

def region(where):
    for name, keys in REGIONS:
        if any(k.lower() in (where or '').lower() for k in keys):
            return name
    return "Anywhere"

def main():
    data = json.load(open(SRC, encoding='utf-8'))
    regions, legacy, creatures, people = beta_sources(data['cards'])
    names = {r['id']: r['name'] for r in regions}
    memberships = {}
    for r in regions:
        for entry in r['creatures']:
            memberships.setdefault(entry['id'], []).append(r['name'])
    cards = []
    for c in legacy + creatures + people:
        c = dict(c)
        if c.get('region') in names:
            c['regions'] = [names[c['region']]]
        else:
            c['regions'] = memberships.get(c['id'], [region(c['player'].get('where', ''))])
        art = c.get('player', {}).get('art')
        if art and os.path.isfile(os.path.join(P, 'cards', art)):
            c['img'] = ART_BASE + art
        cards.append(c)
    blob = json.dumps(cards, ensure_ascii=False).replace('</', '<\\/')
    html = TEMPLATE.replace('__DATA__', blob).replace('__COUNT__', str(len(cards)))
    with open(os.path.join(P, 'tools', 'balance', 'proposal_v0.3.json'), encoding='utf-8') as f:
        html = html.replace('__DRAFT_SCALING__', json.dumps(json.load(f)['_scaling']))
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    open(OUT, 'w', encoding='utf-8').write(html)
    print('wrote', OUT, '-', len(cards), 'cards')

TEMPLATE = r"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Everbound Creature Guide</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Spectral:wght@600;700&family=Source+Sans+3:wght@400;600;700&display=swap" rel="stylesheet">
<style>
/* VOICE  everyday work tool, used at the table mid-session
   IDEA   the Guild's field index: a ledger of beasts with tier seals, open to the page you need
   PICTURE the live roster and the open stat block, side by side
   COLOUR Everbound parchment and plum (the project's own palette), gold rule, tier hues from the printed cards
   TYPE   Spectral 700 for names + Source Sans 3 for everything read at a glance
   LAYOUT laptop: search and party bar across the top, roster left, sticky stat block right; phone: search, roster, block opens as a sheet */
:root{color-scheme:light dark;--bg:light-dark(#f6f1e7,#17111a);--panel:light-dark(#fffdf8,#221a26);--ink:light-dark(#241a26,#efe7ee);--mut:light-dark(#6d6370,#b3a8b4);--line:light-dark(#ddd3c4,#3b2f3f);--plum:light-dark(#4a1d3f,#d9a7cc);--gold:light-dark(#9a7420,#d8b25a);--sel:light-dark(#efe2ea,#33223a);
--t0:#8d8478;--t1:#4f7a4f;--t2:#3d6a8f;--t3:#6b3f8f;--t4:#a3631d;--t5:#8a2b2b;--tn:light-dark(#4a1d3f,#9c5b8b)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body.player-view .top,body.player-view .list,body.player-view .tray,body.player-view [data-act="close"]{display:none}
body.player-view .main,body.player-view .detail{display:block}
html,body{height:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 "Source Sans 3",system-ui,sans-serif;overflow-x:clip}
h1,h2,h3{font-family:Spectral,Georgia,serif;margin:0;line-height:1.05;letter-spacing:-.01em;text-wrap:balance}
button,input,select{font:inherit;color:inherit}
button{cursor:pointer}
:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.top{background:var(--plum);color:#fff;padding:14px max(4vw,16px) 12px;display:grid;gap:10px}
.top h1{font-size:clamp(26px,3.4vw,36px);color:#fff}
.top h1 small{font:600 14px "Source Sans 3",sans-serif;opacity:.8;margin-left:10px}
.bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.search{flex:1 1 320px;display:flex;align-items:center;background:#fff;color:#241a26;border-radius:10px;padding:0 12px;min-height:46px}
.search input{border:0;outline:0;background:transparent;font-size:17px;width:100%;padding:10px 6px;color:#241a26}
.search kbd{font:600 12px "Source Sans 3",sans-serif;border:1px solid #c9bfb2;border-radius:4px;padding:1px 6px;color:#6d6370}
.party{display:flex;gap:6px;align-items:center;background:rgba(255,255,255,.12);border-radius:10px;padding:4px 10px;min-height:46px;font-size:14px;white-space:nowrap}
.party select{background:#fff;color:#241a26;border:0;border-radius:6px;min-height:34px;padding:0 6px;font-size:16px}
.chips{display:flex;flex-wrap:wrap;gap:6px}
.chip{border:1.5px solid rgba(255,255,255,.45);background:transparent;color:#fff;border-radius:999px;padding:5px 12px;font-size:14px;font-weight:600;min-height:36px}
.chip[aria-pressed=true]{background:#fff;color:var(--c,#4a1d3f);border-color:#fff}
.chip .d{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--c);margin-right:6px;vertical-align:1px;box-shadow:0 0 0 1.5px rgba(255,255,255,.7)}
.subbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:14px}
.subbar select{background:rgba(255,255,255,.95);color:#241a26;border:0;border-radius:8px;min-height:36px;padding:0 8px;font-size:15px}
.main{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:16px;padding:16px max(4vw,16px) 24px;max-width:1400px;margin:0 auto}
.list{background:var(--panel);border:1px solid var(--line);border-radius:12px;overflow:hidden;align-self:start}
.lh{display:flex;justify-content:space-between;padding:8px 14px;font-size:13px;color:var(--mut);border-bottom:1px solid var(--line)}
.row{display:grid;grid-template-columns:12px minmax(0,1fr) auto;gap:10px;align-items:center;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid var(--line);padding:9px 14px;min-height:52px}
.row:hover{background:var(--sel)}.row[aria-current=true]{background:var(--sel);box-shadow:inset 4px 0 0 var(--plum)}
.dot{width:12px;height:12px;border-radius:50%;background:var(--c)}
.rn{font-weight:700;font-size:16px;line-height:1.2}.rs{font-size:13px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rv{font-size:13px;color:var(--mut);text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.empty{padding:28px 16px;color:var(--mut);text-align:center}
.detail{position:sticky;top:12px;align-self:start;display:grid;gap:12px}
.block{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:16px 18px}
.bh{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;border-bottom:2px solid var(--plum);padding-bottom:8px;margin-bottom:10px}
.bh h2{font-size:clamp(28px,3vw,38px);color:var(--plum)}
.sub{color:var(--mut);font-size:15px;margin-top:4px}
.tier{display:inline-block;color:#fff;background:var(--c);border-radius:6px;padding:3px 9px;font-weight:700;font-size:13px;white-space:nowrap}
.stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin:6px 0 10px}
.stat{border:1px solid var(--line);border-radius:8px;padding:6px 8px;text-align:center}
.stat b{display:block;font:700 clamp(20px,2.4vw,26px) Spectral,Georgia,serif;color:var(--plum);white-space:nowrap}
.stat span{font-size:12px;color:var(--mut)}
.res{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));text-align:center;font-size:12px;color:var(--mut);margin-bottom:10px;border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:5px 0}
.res b{display:block;font-size:17px;color:var(--ink);font-variant-numeric:tabular-nums}
.sec{margin:8px 0}.sec h3{font:700 14px "Source Sans 3",sans-serif;color:var(--plum);margin-bottom:2px}
.sec ul{margin:0;padding-left:18px}.sec li{margin:2px 0}
.tags{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.tag{border:1px solid var(--line);border-radius:6px;padding:2px 8px;font-size:13px}
.tag.w{border-color:#c0562e;color:light-dark(#9a3d1c,#f0a07c)}.tag.r{border-color:#3d6a8f;color:light-dark(#2d5a7f,#9cc4e8)}
.note{background:light-dark(#fbf5e8,#2a2030);border-left:3px solid var(--gold);padding:7px 10px;font-style:italic;border-radius:0 6px 6px 0;margin-top:8px}
.scale{font-size:13px;color:var(--mut);margin-top:-4px;margin-bottom:8px}
.acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.btn{border:1.5px solid var(--plum);background:var(--plum);color:#fff;border-radius:8px;padding:8px 14px;font-weight:700;min-height:44px}
.btn.alt{background:transparent;color:var(--plum)}
.pv{text-align:center;padding:26px 18px;background:linear-gradient(light-dark(#fbf8f2,#241b28),light-dark(#f1e9dc,#1b141f))}
.seal{width:120px;height:120px;border-radius:50%;border:3px solid var(--gold);margin:4px auto 14px;display:grid;place-items:center;font:700 54px Spectral,Georgia,serif;color:var(--plum);background:radial-gradient(light-dark(#fff9ee,#3a2b3e),light-dark(#e8dcc8,#241b28))}
.pvart{display:block;width:100%;max-width:520px;aspect-ratio:718/537;object-fit:cover;margin:0 auto 16px;border-radius:12px;border:3px solid var(--gold);box-shadow:0 6px 22px rgba(0,0,0,.18);background:var(--line)}
.thumb{width:76px;height:57px;object-fit:cover;border-radius:8px;border:2px solid var(--gold);flex:none;cursor:zoom-in;background:var(--line)}
.pv h2{font-size:clamp(30px,4vw,44px);color:var(--plum)}
.pips{color:#8a2b2b;letter-spacing:3px;font-size:20px;margin:8px 0}.pips i{color:var(--line);font-style:normal}
.pv p{font:500 19px/1.45 Spectral,Georgia,serif;max-width:34em;margin:10px auto}
.pv .tell{font:italic 16px "Source Sans 3",sans-serif;color:var(--mut)}
.tray h3{font:700 16px "Source Sans 3",sans-serif;color:var(--plum)}
.ti{display:flex;justify-content:space-between;gap:8px;align-items:center;border-bottom:1px solid var(--line);padding:5px 0;font-size:15px}
.ti button{border:1px solid var(--line);background:none;border-radius:6px;min-width:34px;min-height:34px}
.meter{height:12px;border-radius:6px;background:var(--line);overflow:hidden;margin:10px 0 4px;position:relative}
.meter i{position:absolute;inset:0 auto 0 0;background:var(--c,#4f7a4f);transition:width .3s}
.budget{display:flex;justify-content:space-between;font-size:13px;color:var(--mut);font-variant-numeric:tabular-nums}
.back{display:none}
@media (prefers-reduced-motion:reduce){.meter i{transition:none}}
@media(max-width:820px){.main{grid-template-columns:minmax(0,1fr)}.detail{position:fixed;inset:0;top:auto;max-height:88%;overflow:auto;z-index:5;background:var(--bg);padding:12px;border-radius:16px 16px 0 0;box-shadow:0 -8px 30px rgba(0,0,0,.25);display:none}.detail.open{display:grid}.back{display:inline-flex}}
@media(max-width:600px){.stats{grid-template-columns:repeat(2,minmax(0,1fr))}.party{flex:1 1 100%}}
</style></head><body>
<header class="top">
  <h1>Creature Guide <small>Everbound · __COUNT__ cards · GM only</small></h1>
  <div class="bar">
    <label class="search" for="q"><input id="q" type="search" placeholder="Search names, places, attacks, loot…" autocomplete="off" aria-label="Search creatures and NPCs"><kbd>/</kbd></label>
    <div class="party"><label for="ps">Party</label><select id="ps"><option>3</option><option selected>4</option><option>5</option><option>6</option></select>
      <label for="pl">Level</label><select id="pl"><option selected>1</option><option>2</option><option>3</option><option>4</option></select></div>
  </div>
  <div class="chips" id="tiers"></div>
  <div class="subbar"><label for="rg">Region</label><select id="rg"></select>
    <label for="el">Element</label><select id="el"><option value="">Any</option><option value="w:fire">Weak to fire</option><option value="w:frost">Weak to frost</option><option value="w:lightning">Weak to lightning</option><option value="r:any">Has a resistance</option></select>
    <label for="so">Sort</label><select id="so"><option value="tier">Tier</option><option value="name">Name</option><option value="hp">HP</option></select></div>
</header>
<main class="main">
  <section class="list" aria-label="Results"><div class="lh"><span id="cnt"></span><span>HP · Guard</span></div><div id="rows"></div></section>
  <aside class="detail" id="detail" aria-live="polite"></aside>
</main>
<script>
{
const CARDS = __DATA__;
const DRAFT_SCALING = __DRAFT_SCALING__;
const TIERS = ['Critter','Minion','Standard','Elite','Boss','Legendary'];
const COLOR = {Critter:'var(--t0)',Minion:'var(--t1)',Standard:'var(--t2)',Elite:'var(--t3)',Boss:'var(--t4)',Legendary:'var(--t5)',NPC:'var(--tn)'};
const COST = {Critter:1,Minion:1,Standard:2,Elite:4};
const LOOT = {Critter:'One Common material per pack',Minion:'Pooled: 1 roll per 3 · Common 90%, Uncommon 10%',Standard:'1 roll · Common 75%, Uncommon 25%',Elite:'1 roll · Uncommon 80%, Rare 20%',Boss:'2 rolls · Uncommon 65%, Rare 30%, Epic 5%',Legendary:'1 per raider · Rare 75%, Epic 20%, Legendary 5% · Wyrm Scale 15%'};
const RES = ['MIG','GRA','VIG','WIT','INS','PRE'];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tierOf = c => c.kind === 'npc' ? 'NPC' : (c.gm.tier || 'Critter');
const $ = id => document.getElementById(id);
let st = {q:'', tiers:new Set(), region:'', el:'', sort:'tier', sel:null, pv:false, n:4, lvl:1, tray:[]};
try { const s = JSON.parse(localStorage.getItem('eb-guide') || '{}'); if (s.n) st.n = s.n; if (s.lvl) st.lvl = s.lvl; if (Array.isArray(s.tray)) st.tray = s.tray; } catch (e) {}
const save = () => { try { localStorage.setItem('eb-guide', JSON.stringify({n:st.n, lvl:st.lvl, tray:st.tray})); } catch (e) {} };

const hpMultiplier = c => /x|×|per/i.test(String(c.gm.hp || '')) ? st.n : 1;
const cardHp = c => parseInt(c.gm.hp, 10) || 0;
const baseHp = c => cardHp(c) * hpMultiplier(c);
function hp(c) {
  const t = tierOf(c), up = Math.max(0, st.lvl - 1);
  if (t === 'Critter' || t === 'Legendary' || t === 'NPC') return baseHp(c);
  if (c.draft) return Math.round(cardHp(c) * (1 + DRAFT_SCALING[t].hp_pct * up)) * hpMultiplier(c);
  const add = {Minion:1, Standard:3, Elite:5}[t];
  return baseHp(c) + (t === 'Boss' ? 2 * st.n * up : add * up);
}
function guard(c) {
  const scale = c.draft && DRAFT_SCALING[tierOf(c)];
  return scale ? Number(c.gm.guard) + Math.floor(scale.guard * (st.lvl - 1)) : c.gm.guard;
}
function cost(c) { const t = tierOf(c); return t === 'Boss' ? 2 * st.n : (COST[t] || 0); }
function text(c) { const p = c.player || {}, g = c.gm || {}; return [c.name, p.subtitle, p.description, p.tell, p.where, ...c.regions, g.tier, ...(g.actions||[]), ...(g.traits||[]), ...(g.loot||[]), g.notes, g.role, g.wants, g.teaching, ...(g.knows||[]), ...(g.quests||[]), g.weak, g.resistant].join(' ').toLowerCase(); }
CARDS.forEach(c => c._t = text(c));

function filtered() {
  const words = st.q.toLowerCase().split(/\s+/).filter(Boolean);
  let out = CARDS.filter(c => words.every(w => c._t.includes(w)) && (!st.tiers.size || st.tiers.has(tierOf(c))) && (!st.region || c.regions.includes(st.region) || c.id.startsWith('tpl-')));
  if (st.el) { const [k, v] = st.el.split(':'); out = out.filter(c => k === 'w' ? (c.gm.weak || '').toLowerCase().includes(v) : !!c.gm.resistant); }
  const order = t => t === 'NPC' ? 99 : TIERS.indexOf(t);
  out.sort(st.sort === 'name' ? (a, b) => a.name.localeCompare(b.name) : st.sort === 'hp' ? (a, b) => hp(b) - hp(a) : (a, b) => order(tierOf(a)) - order(tierOf(b)) || a.name.localeCompare(b.name));
  return out;
}

function renderList() {
  const list = filtered();
  $('cnt').textContent = list.length + (list.length === 1 ? ' result' : ' results');
  $('rows').innerHTML = list.length ? list.map(c => {
    const t = tierOf(c), v = c.kind === 'npc' ? 'NPC' : `${hp(c)} · ${esc(guard(c))}`;
    return `<button class="row" data-id="${esc(c.id)}" aria-current="${st.sel === c.id}" style="--c:${COLOR[t]}"><span class="dot"></span><span><span class="rn">${esc(c.name)}</span><span class="rs" style="display:block">${esc(t)}${c.player.subtitle ? ' · ' + esc(c.player.subtitle) : ''}</span></span><span class="rv">${v}</span></button>`;
  }).join('') : `<div class="empty">Nothing matches “${esc(st.q)}”. Try fewer words or clear a filter.</div>`;
}

function statText(c) {
  const g = c.gm; if (c.kind === 'npc') return `${c.name} (NPC): ${g.role}\nWants: ${g.wants}\nKnows: ${(g.knows||[]).join('; ')}${(g.quests||[]).length ? `\nAppears in: ${g.quests.join(', ')}` : ''}${g.attitude ? `\nAttitude: ${g.attitude}` : ''}`;
  return `${c.name} (${g.tier}, level ${g.level || 1})\nHP ${hp(c)} · Guard ${guard(c)} · Move ${g.move} · Init ${g.init}\nResists ${RES.map((r, i) => r + ' ' + (g.resists||[])[i]).join(', ')}\nActions: ${(g.actions||[]).join(' ')}\nTraits: ${(g.traits||[]).join(' ')}\nMorale: ${g.morale}${g.weak ? ' · Weak: ' + g.weak : ''}${g.resistant ? ' · Resistant: ' + g.resistant : ''}\nLoot: ${(g.loot||[]).join(', ')}`;
}

function thumb(c) { return c.img ? `<img class="thumb" src="${esc(c.img)}" alt="" data-act="pv" title="Show players" onerror="this.remove()">` : ''; }

function renderDetail() {
  document.body.classList.toggle('player-view', st.pv);
  const c = CARDS.find(x => x.id === st.sel) || filtered()[0];
  const d = $('detail');
  if (!c) { d.innerHTML = ''; renderTray(); return; }
  const t = tierOf(c), g = c.gm, p = c.player;
  let body;
  if (st.pv) {
    const pips = p.danger ? `<div class="pips">${'◆'.repeat(p.danger)}<i>${'◇'.repeat(6 - p.danger)}</i></div>` : '';
    body = `<div class="block pv">${c.img ? `<img class="pvart" src="${esc(c.img)}" alt="${esc(p.description)}" onerror="this.outerHTML='<div class=seal>${esc(c.name[0])}</div>'">` : `<div class="seal">${esc(c.name[0])}</div>`}<h2>${esc(c.name)}</h2><div class="sub">${esc(p.subtitle)}</div>${pips}<p>${esc(p.description)}</p>${p.tell ? `<p class="tell">${esc(p.tell)}</p>` : ''}<div class="sub">${esc(p.where)}</div>
      <div class="acts" style="justify-content:center"><button class="btn" data-act="pv">Back to GM view</button></div></div>`;
  } else if (c.kind === 'npc') {
    body = `<div class="block"><div class="bh">${thumb(c)}<div style="flex:1"><h2>${esc(c.name)}</h2><div class="sub">${[p.subtitle, p.where].filter(Boolean).map(esc).join(' · ')}</div></div><span class="tier" style="--c:${COLOR.NPC}">NPC</span></div>
      <div class="sec"><h3>Who</h3>${esc(g.role)}</div><div class="sec"><h3>Wants</h3>${esc(g.wants)}</div>
      <div class="sec"><h3>Knows</h3><ul>${(g.knows||[]).map(k => `<li>${esc(k)}</li>`).join('')}</ul></div>
      ${(g.quests||[]).length ? `<div class="sec"><h3>Appears in</h3>${esc(g.quests.join(', '))}</div>` : ''}${g.attitude ? `<div class="sec"><h3>Attitude</h3>${esc(g.attitude)}</div>` : ''}${g.stats ? `<div class="sec"><h3>Stats</h3>${esc(g.stats)}</div>` : ''}${g.teaching ? `<div class="sec">${esc(g.teaching)}</div>` : ''}${g.reward ? `<div class="sec"><h3>Reward</h3>${esc(g.reward)}</div>` : ''}
      ${g.notes ? `<div class="note">${esc(g.notes)}</div>` : ''}${actions(c)}</div>`;
  } else {
    const scaled = hp(c) !== baseHp(c) || /x|×|per/i.test(String(g.hp));
    const bump = !c.draft && st.lvl >= 3 && !['Critter','Legendary'].includes(t);
    const scale = c.draft && DRAFT_SCALING[t], up = st.lvl - 1;
    const adjustment = scale && up ? ` · attacks and DCs +${Math.floor(scale.atk * up)}, damage +${Math.floor(scale.dmg * up)}, extra damage +${Math.floor(scale.extra_dmg * up)}` : '';
    body = `<div class="block"><div class="bh">${thumb(c)}<div style="flex:1"><h2>${esc(c.name)}</h2><div class="sub">${[p.subtitle, p.where].filter(Boolean).map(esc).join(' · ')}</div></div><span class="tier" style="--c:${COLOR[t]}">${esc(t)} · L${esc(g.level || 1)}</span></div>
      <div class="stats"><div class="stat"><b>${hp(c)}</b><span>HP</span></div><div class="stat"><b>${esc(guard(c))}</b><span>Guard</span></div><div class="stat"><b>${esc(g.move)}</b><span>Move</span></div><div class="stat"><b>${esc(g.init)}</b><span>Initiative</span></div></div>
      ${c.draft ? '<div class="scale">Draft v0.3</div>' : ''}
      ${scaled || bump || adjustment ? `<div class="scale">Scaled for ${st.n} adventurers at level ${st.lvl} (printed HP: ${esc(g.hp)})${bump ? ' · add +1 to its attacks, damage and DCs' : adjustment}.</div>` : ''}
      <div class="res">${RES.map((r, i) => `<div>${r}<b>${esc((g.resists||[])[i])}</b></div>`).join('')}</div>
      <div class="sec"><h3>Actions</h3><ul>${(g.actions||[]).map(a => `<li>${esc(a)}</li>`).join('')}</ul></div>
      ${(g.traits||[]).length ? `<div class="sec"><h3>Traits</h3><ul>${g.traits.map(a => `<li>${esc(a)}</li>`).join('')}</ul></div>` : ''}
      <div class="tags"><span class="tag">Morale: ${esc(g.morale)}</span>${g.weak ? `<span class="tag w">Weak: ${esc(g.weak)} (+2)</span>` : ''}${g.resistant ? `<span class="tag r">Resistant: ${esc(g.resistant)} (−2)</span>` : ''}<span class="tag">Encounter cost: ${t === 'Legendary' ? 'raid only' : cost(c)}</span></div>
      <div class="sec"><h3>Loot</h3>${esc((g.loot||[]).join(', '))}<div class="sub">${esc(LOOT[t] || '')}</div></div>
      ${g.notes ? `<div class="note">${esc(g.notes)}</div>` : ''}${actions(c)}</div>`;
  }
  d.innerHTML = `<button class="btn alt back" data-act="close">← Back to list</button>${body}<div class="block tray" id="tray"></div>`;
  renderTray();
}
function actions(c) {
  const add = c.kind === 'creature' && tierOf(c) !== 'Legendary' ? `<button class="btn" data-act="add">Add to encounter</button>` : '';
  return `<div class="acts">${add}<button class="btn alt" data-act="pv">Show players</button><button class="btn alt" data-act="copy" id="copyb">Copy stat block</button></div>`;
}

function renderTray() {
  const el = $('tray'); if (!el || st.pv) return;
  const items = st.tray.map(x => ({...x, c: CARDS.find(c => c.id === x.id)})).filter(x => x.c);
  const total = items.reduce((s, x) => s + cost(x.c) * x.n, 0), b = [1, 2, 3].map(k => k * st.n);
  const label = !total ? 'Empty' : total <= b[0] ? 'Gentle' : total <= b[1] ? 'Routine' : total <= b[2] ? 'Hard finale' : 'Over budget';
  const col = {Empty:'var(--t0)', Gentle:'var(--t1)', Routine:'var(--t2)', 'Hard finale':'var(--t4)', 'Over budget':'var(--t5)'}[label];
  el.innerHTML = `<h3>Encounter · ${total} points · ${label}</h3>
    ${items.length ? items.map(x => `<div class="ti"><span>${esc(x.c.name)} <span class="sub">× ${x.n} · ${cost(x.c) * x.n} ${cost(x.c) * x.n === 1 ? 'pt' : 'pts'}</span></span><span><button data-tray="-" data-id="${esc(x.id)}" aria-label="One fewer">−</button> <button data-tray="+" data-id="${esc(x.id)}" aria-label="One more">+</button></span></div>`).join('') : '<div class="sub">Add creatures to see how hard the fight is for your party.</div>'}
    <div class="meter" style="--c:${col}"><i style="width:${Math.min(100, total / b[2] * 100)}%"></i></div>
    <div class="budget"><span>Gentle ${b[0]}</span><span>Routine ${b[1]}</span><span>Hard ${b[2]}</span></div>
    ${items.length ? `<div class="acts"><button class="btn alt" data-act="clear">Clear encounter</button></div>` : ''}`;
}

function renderChips() {
  $('tiers').innerHTML = [...TIERS, 'NPC'].map(t => `<button class="chip" data-tier="${t}" aria-pressed="${st.tiers.has(t)}" style="--c:${COLOR[t]}"><span class="d"></span>${t === 'NPC' ? 'NPCs' : t}</button>`).join('');
}
const regions = [...new Set(CARDS.flatMap(c => c.regions))].sort();
$('rg').innerHTML = '<option value="">All regions</option>' + regions.map(r => `<option>${esc(r)}</option>`).join('');
$('ps').value = st.n; $('pl').value = st.lvl;

function select(id, open) {
  st.sel = id; st.pv = false;
  if (location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id);
  renderList(); renderDetail();
  if (open) $('detail').classList.add('open');
}
const all = () => { renderChips(); renderList(); renderDetail(); };

$('q').addEventListener('input', e => { st.q = e.target.value; renderList(); });
$('q').addEventListener('keydown', e => { if (e.key === 'Enter') { const f = filtered()[0]; if (f) select(f.id, true); } });
$('rg').addEventListener('change', e => { st.region = e.target.value; renderList(); });
$('el').addEventListener('change', e => { st.el = e.target.value; renderList(); });
$('so').addEventListener('change', e => { st.sort = e.target.value; renderList(); });
$('ps').addEventListener('change', e => { st.n = +e.target.value; save(); renderList(); renderDetail(); });
$('pl').addEventListener('change', e => { st.lvl = +e.target.value; save(); renderList(); renderDetail(); });
$('tiers').addEventListener('click', e => { const b = e.target.closest('[data-tier]'); if (!b) return; const t = b.dataset.tier; st.tiers.has(t) ? st.tiers.delete(t) : st.tiers.add(t); renderChips(); renderList(); });
$('rows').addEventListener('click', e => { const b = e.target.closest('.row'); if (b) select(b.dataset.id, true); });
$('detail').addEventListener('click', e => {
  const a = e.target.closest('[data-act]'), tb = e.target.closest('[data-tray]');
  const c = CARDS.find(x => x.id === st.sel) || filtered()[0];
  if (tb) { const it = st.tray.find(x => x.id === tb.dataset.id); if (it) { it.n += tb.dataset.tray === '+' ? 1 : -1; if (it.n <= 0) st.tray = st.tray.filter(x => x !== it); } save(); renderTray(); return; }
  if (!a || !c) return;
  const act = a.dataset.act;
  if (act === 'pv') { st.pv = !st.pv; renderDetail(); }
  else if (act === 'add') { const it = st.tray.find(x => x.id === c.id); it ? it.n++ : st.tray.push({id: c.id, n: 1}); save(); renderTray(); }
  else if (act === 'clear') { st.tray = []; save(); renderTray(); }
  else if (act === 'close') { $('detail').classList.remove('open'); }
  else if (act === 'copy') { navigator.clipboard.writeText(statText(c)).then(() => { a.textContent = 'Copied'; setTimeout(() => { a.textContent = 'Copy stat block'; }, 1500); }).catch(() => { a.textContent = 'Copy not allowed here'; }); }
});
document.addEventListener('keydown', e => { if (e.key === '/' && document.activeElement !== $('q')) { e.preventDefault(); $('q').focus(); } if (e.key === 'Escape') $('detail').classList.remove('open'); });
window.addEventListener('hashchange', () => { const id = location.hash.slice(1); if (CARDS.some(c => c.id === id)) select(id, true); });

const start = location.hash.slice(1);
st.sel = CARDS.some(c => c.id === start) ? start : 'rusk';
if (!st.tray.length) st.tray = [{id:'rusk', n:1}, {id:'bandit', n:2}, {id:'bandit-archer', n:1}];
all();
}
</script>
</body></html>
"""

if __name__ == '__main__':
    main()
