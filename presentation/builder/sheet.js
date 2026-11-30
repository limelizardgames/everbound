/* Everbound character sheet: the Guild Record. Renders the same four pages on screen and for print (page 3: crafts, gathering and masters; page 4: recipe book; pass opts.crafting to fill them).
   render(d, play, opts) -> HTML string. d = rules-engine derive() result; play = the player's at-the-table marks. */
(function (root) {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sg = (n) => (n == null ? '' : (n >= 0 ? '+' : '−') + Math.abs(n));
  const corners = '<div class="folio-corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>';
  // Where the art/ folder lives. '' = next to the page (the builder); the site sets '/builder/' via setBase().
  let BASE = '';
  const crest = () => `<div class="crest"><img class="logo" src="${BASE}art/everbound-logo.svg" alt="Everbound: The Living Adventurers Guild"></div>`;

  // Attribute row: wax seal (symbol only) at the outer edge, the score in a box beside it, then the name and Resist.
  function seal(attr, val, res, trained, side) {
    return `<div class="seal seal-${attr.toLowerCase()} ${side}"><span class="wax" aria-hidden="true"></span>
      <div class="sbox">${esc(sg(val))}</div>
      <div class="stx"><div class="sn">${attr}</div><div class="rs"><span class="pip ${trained ? 'on' : ''}" title="${trained ? 'Trained Resist' : 'Untrained Resist'}"></span>Resist ${esc(sg(res))}</div></div></div>`;
  }

  function emblem(kind, label, value, sub) {
    return `<div class="emb e-${kind}"><span class="stat-icon" aria-hidden="true"></span><div class="ev">${esc(value)}</div><div class="el">${label}</div>${sub ? `<div class="es">${sub}</div>` : ''}</div>`;
  }

  function archPortrait(src, alt) {
    return `<div class="arch"><div class="arch-window">
      ${src ? `<img src="${esc(src)}" alt="${esc(alt)}">` : '<span class="archnote">Portrait</span>'}
    </div><div class="archframe" aria-hidden="true"></div></div>`;
  }

  function render(d, play, opts) {
    play = play || {}; opts = opts || {};
    const b = d.build, A = d.A, T = d.training;
    const res = Object.fromEntries(d.resists.map((r) => [r.attr, r]));
    const ident = [d.lineage && d.lineage.key, d.race && d.race.key].filter(Boolean).join(' ') || 'Race and lineage';
    const left = ['Might', 'Grace', 'Vigor'], right = ['Wits', 'Insight', 'Presence'];
    const sealsL = left.map((a) => seal(a, A[a], res[a].total, res[a].trained, 'l')).join('');
    const sealsR = right.map((a) => seal(a, A[a], res[a].total, res[a].trained, 'r')).join('');
    const hpNow = play.hp == null ? d.hp : play.hp;
    const skillRows = ['Might', 'Grace', 'Vigor', 'Wits', 'Insight', 'Presence'].map((a) => {
      const list = d.skills.filter((s) => s.attr === a);
      return `<div class="sg"><div class="sga">${a}</div>${list.map((s) => `<div class="sk ${s.trained ? 'tr' : ''}"><span class="pip ${s.trained ? 'on' : ''}"></span><span class="skn">${s.key}</span><span class="skv">${sg(s.total)}</span></div>`).join('')}</div>`;
    }).join('');
    const tokens = play.tokens || {};
    const barRows = d.bar.map((x, i) => {
      const tok = x.token || /once per fight|per session/i.test(x.freq || '') || /once per fight/i.test(x.slot || '');
      return `<tr><td><b>${esc(x.name)}</b><div class="bs">${esc(x.slot)}</div></td><td class="bf">${esc(x.freq || '')}</td><td>${esc(x.text)}</td><td class="tk">${tok ? `<button class="token ${tokens[i] ? 'used' : ''}" data-token="${i}" aria-label="Mark ${esc(x.name)} used"></button>` : ''}</td></tr>`;
    }).join('') + (d.lineage ? `<tr class="trait"><td><b>${esc(d.lineage.trait.name)}</b><div class="bs">Free trait · ${esc(d.lineage.key)}</div></td><td class="bf">Always on</td><td>${esc(d.lineage.trait.effect)}</td><td></td></tr>` : '')
      + d.racialBought.map((s) => `<tr class="trait"><td><b>${esc(s.name)}</b><div class="bs">${s.tier === 'Capstone' ? 'Capstone' : 'Racial · ' + esc(s.branch) + ' ' + ['', 'I', 'II', 'III'][s.tier]}</div></td><td class="bf">${s.tier === 1 ? 'As needed' : ''}</td><td>${esc(s.rule || s.effect)}</td><td></td></tr>`).join('');
    const conds = ['Exposed', 'Staggered', 'Pinned', 'Prone', 'Frightened', 'Hidden', 'Poisoned', 'Shielded', 'Downed'];
    const cset = new Set(play.conditions || []);
    const lb = play.lastBreath || { s: 0, f: 0 };
    const bells = (n, on, kind) => Array.from({ length: n }, (_, i) => `<button class="bellmark ${kind} ${i < on ? 'on' : ''}" data-lb="${kind}:${i}" aria-label="${kind === 's' ? 'Success' : 'Failure'} ${i + 1}"></button>`).join('');
    const rec = d.recovery || { n: 1, die: '—' };
    const usedRec = play.recovery || 0, usedBr = play.breathers || 0;
    const pips = (n, used, key) => Array.from({ length: n }, (_, i) => `<button class="pipbtn ${i < used ? 'used' : ''}" data-pip="${key}:${i}"></button>`).join('');

    const name = b.name || 'Unnamed adventurer';
    const nameSize = name.length > 55 ? ' name-extra-long' : name.length > 28 ? ' name-long' : '';
    const abilityCount = d.bar.length + d.racialBought.length + (d.lineage ? 1 : 0);
    const printLayout = abilityCount > 8 ? ' print-dense' : abilityCount === 8 ? ' print-compact' : '';
    const page1 = `<section class="page p1${printLayout}">${corners}
  <header class="rh">${crest()}<div class="rt">Record of Membership</div><div class="gcard">Guild card <span class="ln">${esc(play.card || '')}</span></div></header>
  <div class="ribbon"><div class="nm${nameSize}">${esc(name)}</div><div class="id">${esc(ident)} · ${esc(d.cls ? d.cls.key : 'Class')} · Level ${d.level}</div></div>
  <div class="facts">${[['Player', b.player], ['XP', play.xp ?? 0], ['Next level', d.lvl && d.level < 10 ? (d.level === 1 ? 300 : '') : ''], ['Guild rank', play.rank || 'F · Initiate'], ['Renown', play.renown ?? 0], ['Allegiance', play.allegiance || '']].map(([k, v]) => `<div><span>${k}</span><b>${esc(v)}</b></div>`).join('')}</div>
  <div class="hall"><div class="col">${sealsL}</div>${archPortrait(opts.portrait, d.lineage ? d.lineage.key + ' portrait' : 'Portrait')}<div class="col">${sealsR}</div></div>
  <div class="core">
    ${emblem('guard', 'Guard', d.guard ?? '—', 'to hit you')}
    <div class="emb e-hp"><span class="stat-icon" aria-hidden="true"><span class="hp-liquid" style="--hp-empty:${100 - Math.round(100 * Math.min(1, Math.max(0, hpNow / (d.hp || 1))))}%"></span></span><div class="ev hpv"><span class="hpnow">${esc(hpNow)}</span><small>/ ${esc(d.hp)}</small></div><div class="el">Health</div>${opts.interactive ? '<div class="hpbtns"><button data-hp="-1" aria-label="Lose 1 HP">−</button><button data-hp="1" aria-label="Heal 1 HP">+</button></div>' : '<div class="es">current / max</div>'}</div>
    ${emblem('move', 'Move', d.move ?? '—', 'squares')}
    ${emblem('init', 'Initiative', sg(d.init), 'd20 + Grace')}
    ${emblem('dc', 'Ability DC', d.dc ?? '—', d.power ? `8 + ${T} + ${d.power}` : '')}
    ${emblem('train', 'Training', sg(T), 'when trained')}
    ${emblem('eye', 'Passive Perception', d.passive, 'noticed anyway')}
  </div>
  <div class="two">
    <div class="box skills"><h3>Skills <small>● trained: add Training</small></h3><div class="sgrid">${skillRows}</div></div>
    <div class="box"><h3>Ability Bar <small>○ mark when used · back after the fight</small></h3><table class="bar"><thead><tr><th>Ability</th><th>Use</th><th>What it does</th><th></th></tr></thead><tbody>${barRows || '<tr><td colspan="4" class="empty">Choose a class to fill your Ability Bar.</td></tr>'}</tbody></table></div>
  </div>
  <div class="strip">
    <div class="box lb"><h3>Last Breath <small>at 0 HP · d20 each turn, 10+ succeeds</small></h3><div class="lbr"><div class="lb-group"><span>Successes</span>${bells(3, lb.s, 's')}</div><div class="lb-group"><span>Failures</span>${bells(3, lb.f, 'f')}</div></div></div>
    <div class="box"><h3>Conditions</h3><div class="conds">${conds.map((c) => `<button class="cond ${cset.has(c) ? 'on' : ''}" data-cond="${c}">${c}</button>`).join('')}</div></div>
    <div class="box rec"><h3>Recovery</h3><div><span>Dice ${rec.n}${esc(rec.die)}</span>${pips(rec.n, usedRec, 'recovery')}</div><div><span>Breathers</span>${pips(2, usedBr, 'breathers')}</div><div class="lw"><span>Lingering Wound</span><b>${esc(play.wound || '')}</b></div></div>
  </div>
  <footer class="rf">Your turn: <b>Move</b> · <b>Action</b> · <b>Quick action</b> · <b>Reaction</b> once per round. Roll <b>d20 + attribute + Training</b> and meet the number. Edge: roll two, keep the higher. Strain: keep the lower.</footer>
</section>`;

    const g = d.gear;
    const dur = (rar) => '<span class="dur">' + '□'.repeat({ Common: 3, Uncommon: 4, Rare: 5, Epic: 6, Legendary: 8 }[rar] || 3) + '</span>';
    const slots = [['Main hand', g.weapons[0]], ['Off hand', g.shield || g.weapons[1] || (g.focus && g.focus.label !== (g.weapons[0] || {}).label ? g.focus : null)], ['Armour', g.armor]]
      .map(([s, it]) => `<tr><td class="sl">${s}</td><td><b>${esc(it ? (it.label || it.name) : '')}</b></td><td>${it ? '<span class="rar">Common</span>' : ''}</td><td>${it ? esc(it.tags || it.extra || (it.guard ? '+' + it.guard + ' Guard' : '') || it.type || '') : ''}</td><td>${it ? dur('Common') : ''}</td></tr>`).join('')
      + [1, 2, 3, 4].map((i) => `<tr><td class="sl">Trinket ${i}</td><td></td><td></td><td></td><td></td></tr>`).join('');
    const extraW = g.weapons.slice(2).concat(g.shield && g.weapons[1] ? [g.weapons[1]] : []);
    const atk = d.attacks.map((a) => `<tr><td><b>${esc(a.name)}</b></td><td class="num">${sg(a.bonus)}</td><td class="num">${esc(a.damage)}</td><td>${esc(a.range)}</td><td class="mut">${esc(a.attr)} (${esc(a.why)})</td></tr>`).join('')
      + (d.spell ? `<tr class="spell"><td><b>${esc(d.spell.name)}</b></td><td class="num">${d.spell.bonus != null ? sg(d.spell.bonus) + (d.spell.strain ? ' (Strain)' : '') : 'DC ' + d.spell.dc}</td><td class="num">${esc(d.spell.damage)}</td><td>${esc(d.spell.range)}</td><td class="mut">${esc(d.spell.note)}</td></tr>` : '');
    const belt = Array.from({ length: 6 }, (_, i) => `<div class="beltslot ${i >= 3 ? 'off' : ''}">${esc(i < 3 ? g.belt[i] || '' : '')}</div>`).join('');
    const lin = d.lineage;
    const tree = lin ? `<div class="rtree">
      <div class="rtt"><b>${esc(lin.trait.name)}</b><span>Free trait</span></div>
      <div class="rtb">${[0, 1].map((bi) => `<div class="rtc"><div class="rtn">${esc(lin.branches[bi])}</div>${[1, 2, 3].map((t) => { const s = lin.skills.find((x) => x.b === bi && x.tier === t); const on = d.tree.rpPicked.includes(s.id); return `<div class="rts ${on ? 'on' : ''}"><i>${['', 'I', 'II', 'III'][t]}</i>${esc(s.name)}</div>`; }).join('')}</div>`).join('')}</div>
      <div class="rts cap ${d.tree.rpPicked.includes(lin.capstone.id) ? 'on' : ''}"><i>★</i>${esc(lin.capstone.name)}</div></div>` : '<p class="empty">Choose a lineage to see its tree.</p>';
    const ctree = d.tree.classTree.length ? `<div class="ctree">${['I', 'II'].map((tier) => `<div class="ctr"><i>${tier}</i>${d.tree.classTree.filter((t) => t.tier === tier).map((t) => `<span class="${d.tree.spPicked.includes(t.id) ? 'on' : ''}">${esc(t.name)}<small>${esc(t.path)}</small></span>`).join('')}</div>`).join('')}<div class="ctr dim"><i>III</i><span>${esc(d.cls.tree_tier3)}<small>level 5+</small></span></div></div>` : '';
    const st = b.story || {};
    const qs = opts.questions || [];
    const page2 = `<section class="page p2">${corners}
  <header class="rh">${crest()}<div class="rt">${esc(b.name || 'Adventurer')} · Gear, growth and story</div><div class="gcard">Gold <b class="gold">${esc(play.gold ?? g.gold)}</b></div></header>
  <div class="box"><h3>Attacks</h3><table class="atk"><thead><tr><th>Weapon or spell</th><th>To hit</th><th>Damage</th><th>Range</th><th>Uses</th></tr></thead><tbody>${atk || '<tr><td colspan="5" class="empty">Choose a weapon package.</td></tr>'}</tbody></table></div>
  <div class="box"><h3>Equipment <small>durability: cross a box when it loses a point</small></h3><table class="gear"><thead><tr><th>Slot</th><th>Item</th><th>Rarity</th><th>Stats</th><th>Durability</th></tr></thead><tbody>${slots}</tbody></table>
    ${extraW.length ? `<div class="mut small">Also carried: ${extraW.map((w) => esc(w.label || w.name)).join(', ')}</div>` : ''}</div>
  <div class="two">
    <div><div class="box"><h3>Belt <small>quick action to use · Plain Belt, 3 slots</small></h3><div class="belt">${belt}</div></div>
      <div class="box pack-panel"><h3>Pack</h3><ul class="pack">${g.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
    <div><div class="box"><h3>Class tree <small>Skill Points ${d.sp.spent} / ${d.sp.total}</small></h3>${ctree}</div>
      <div class="box"><h3>Lineage tree <small>Racial Points ${d.rp.spent} / ${d.rp.total}</small></h3>${tree}</div></div>
  </div>
  <div class="box story"><h3>Who they are</h3><div class="qa">${qs.map((q, i) => `<div><span>${esc(q)}</span><p>${esc((st.answers || [])[i] || '')}</p></div>`).join('')}
    <div><span>Bond with another adventurer</span><p>${esc(st.bond || '')}</p></div><div><span>Keepsake</span><p>${esc(st.keepsake || '')}</p></div></div>
    <div class="notes"><span>Notes, allies, rivals and quests</span><p>${esc(st.notes || '')}</p></div></div>
  <footer class="rf">Between sessions: your GM raises your level as you earn XP. Level up to spend new Skill and Racial Points; attributes rise at levels 4 and 8. HP, Recovery Dice and once-per-fight uses reset at check-in.</footer>
</section>`;
    const page3 = craftPage(b, opts.crafting || {});
    const page4 = recipePage(b, opts.crafting || {});
    return `<div class="record">${page1}${page2}${page3}${page4}</div>`;
  }

  const CRAFTS = [
    ['blacksmithing', 'Blacksmithing', 'Metal weapons, medium and heavy armor, shields'],
    ['leatherworking', 'Leatherworking', 'Light armor, packs, snare and climbing kits'],
    ['tailoring', 'Tailoring', 'Cloth armor, robes, cloaks, pouches'],
    ['alchemy', 'Alchemy', 'Draughts, antidotes, bombs, salves, elixirs'],
    ['cooking', 'Cooking', 'Well Fed meals, party meals'],
    ['artificing', 'Artificing', 'Spell foci, trinkets, charms, wards'],
    ['runescribing', 'Runescribing', 'Scrolls, maps, runes for your gear'],
  ];
  const GATHER = [
    ['mining', 'Mining', 'Ore, stone, crystal, gems', ['blacksmithing', 'artificing']],
    ['herbalism', 'Herbalism', 'Herbs, roots, moss, fungus', ['tailoring', 'alchemy', 'cooking']],
    ['skinning', 'Skinning', 'Hide, bone, scale, silk', ['leatherworking', 'tailoring']],
    ['fishing', 'Fishing', 'Fish, ink, shells, pearls', ['alchemy', 'cooking']],
    ['salvaging', 'Salvaging', 'Old iron, relics, runestones', ['blacksmithing', 'artificing', 'runescribing']],
  ];
  const CRAFT_NAME = Object.fromEntries(CRAFTS.map(([k, n]) => [k, n]));

  // Ten skill boxes; a seal before 4 and 7 marks where a master's mark is needed.
  function track(skill, locked) {
    let out = '<span class="trk">';
    for (let i = 1; i <= 10; i++) {
      if (i === 4 || i === 7) out += `<i class="gate" title="Master's mark needed">${i === 4 ? 'J' : 'M'}</i>`;
      out += `<b class="${i <= skill ? 'on' : ''}${locked && i > 3 ? ' lock' : ''}"></b>`;
    }
    return out + '</span>';
  }
  const blankRows = (list, n, cols) => list.concat(Array.from({ length: Math.max(0, n - list.length) }, () => null))
    .map((r) => `<tr>${cols.map((f) => `<td>${r ? esc(f(r) ?? '') : ''}</td>`).join('')}</tr>`).join('');

  function craftPage(b, c) {
    const known = !!(c.professions || c.gathering);
    const prof = {};
    for (const p of c.professions || []) prof[p.key] = p;
    const specs = CRAFTS.filter(([k]) => prof[k] && prof[k].specialized).map(([k]) => k);
    const rows = CRAFTS.map(([k, n, makes]) => {
      const p = prof[k] || {};
      const spec = !!p.specialized;
      return `<tr class="${spec ? 'spec' : ''}"><td class="ck"><span class="chk ${spec ? 'on' : ''}"></span></td><td><b>${n}</b></td><td class="mut mk">${makes}</td><td>${track(p.skill || 0, known && !spec)}</td><td class="mut gt">${GATHER.filter((g) => g[3].includes(k)).map((g) => g[1]).join(', ')}</td></tr>`;
    }).join('');
    const gath = GATHER.map(([k, n, what, ties]) => {
      const skill = (c.gathering && c.gathering[k]) || 1;
      const tied = ties.filter((t) => specs.includes(t));
      return `<tr><td><b>${n}</b></td><td class="mut wh">${what}</td><td>${track(skill, false)}</td><td class="tie"><span class="chk ${tied.length ? 'on' : ''}"></span>${tied.length ? esc(tied.map((t) => CRAFT_NAME[t]).join(', ')) : ''}</td></tr>`;
    }).join('');
    const marks = blankRows(c.marks || [], 6, [(m) => CRAFT_NAME[m.craft] || m.craft, (m) => m.tier, (m) => m.master, (m) => m.signature]);
    return `<section class="page p3">${corners}
  <header class="rh">${crest()}<div class="rt">${esc(b.name || 'Adventurer')} · Crafts, gathering and masters</div><div class="gcard">Specializations <b class="gold">${known ? specs.length : '__'} / 2</b></div></header>
  <div class="box"><h3>Professions <small>tick your two specializations · everyone can reach skill 3 in every craft</small></h3>
    <table class="crafts"><thead><tr><th class="ck">Spec</th><th>Profession</th><th class="mk">Makes</th><th>Skill <span class="lg"><i class="gate">J</i> Journeyman mark · <i class="gate">M</i> Master mark</span></th><th class="gt">Gathering tie</th></tr></thead><tbody>${rows}</tbody></table></div>
  <div class="box"><h3>Gathering <small>everyone starts at 1 · skill 1–3 takes Common materials, 4–6 Uncommon, 7–10 Rare</small></h3>
    <table class="gath"><thead><tr><th>Role</th><th class="wh">Gathers</th><th>Skill</th><th>Tied to a specialization <span class="lg">+2 on checks, +1 of every haul</span></th></tr></thead><tbody>${gath}</tbody></table></div>
  <div class="box"><h3>Masters' marks <small>and the signature recipe each one taught you · write signatures in your recipe book too</small></h3>
    <table class="wr"><thead><tr><th>Craft</th><th>Mark</th><th>Master, place</th><th>Signature recipe</th></tr></thead><tbody>${marks}</tbody></table></div>
  <div class="box mats"><h3>Materials and notes <small>what's in your pack to craft with</small></h3><p>${esc(c.notes || '')}</p></div>
  <footer class="rf">Quick craft: during a Breather, make one small thing from your pack (specialists +2); the GM marks the materials used. Bigger work is timed and done on the website. Swap a specialization through a master, at most once per act; the old one sleeps at skill 3.</footer>
</section>`;
  }

  // Page 4: the recipe book. Novice Guild recipes are open to everyone; this is for everything else you learn.
  function recipePage(b, c) {
    const known = (c.recipes || []).concat((c.licences || []).map((l) => ({ name: l.name, craft: l.craft, source: 'Licence: ' + (l.inventor || '') })));
    const rec = blankRows(known, 26, [(r) => r.name, (r) => CRAFT_NAME[r.craft] || r.craft, (r) => r.skill, (r) => r.source, (r) => r.materials, (r) => r.effect]);
    const inv = blankRows(c.inventions || [], 4, [(r) => r.name, (r) => CRAFT_NAME[r.craft] || r.craft, (r) => r.sharing, (r) => r.price, (r) => r.sold]);
    return `<section class="page p4">${corners}
  <header class="rh">${crest()}<div class="rt">${esc(b.name || 'Adventurer')} · Recipe book</div><div class="gcard">Recipes <b class="gold">${c.recipes || c.licences ? known.length : '__'}</b></div></header>
  <div class="box book"><h3>Recipes I know <small>Novice Guild recipes are open to everyone, so list the rest here</small></h3>
    <div class="mut sm src">Source: <b>Guild</b> (learned at a skill) · <b>Scroll</b> · <b>Signature</b> (name the master) · <b>Invented</b> · <b>Licence</b> (name the inventor) · <b>Rediscovered</b> (name the inventor)</div>
    <table class="wr rb"><thead><tr><th class="rn">Recipe</th><th>Craft</th><th class="lv">Skill</th><th>Source</th><th class="ma">Materials</th><th class="ef">What it makes or does</th></tr></thead><tbody>${rec}</tbody></table></div>
  <div class="box"><h3>My inventions <small>the recipe stays secret; the item shows "Recipe by" you</small></h3>
    <table class="wr"><thead><tr><th>Recipe</th><th>Craft</th><th>Shared as <span class="lg">private · free · licence</span></th><th>Licence price</th><th>Licences sold</th></tr></thead><tbody>${inv}</tbody></table></div>
  <footer class="rf">Invent from skill 4 in the Recipe Workshop, and make your inventions only while you specialize in that craft. Licences can't be resold. Signature and invented recipes can't be put on a recipe scroll.</footer>
</section>`;
  }

  const CSS = `
.record{--pp:#f8efdd;--ink:#221a26;--gold:#9f7845;--plum:#4e293e;--midnight:#27293c;--line:#c5aa83;font:9.5pt/1.3 "Crimson Pro",Georgia,serif;color:var(--ink);display:grid;gap:24px;justify-items:center;min-width:0}
.record,.record *{box-sizing:border-box}
.record label,.record th{text-transform:none}
.record .page{width:min(100%,8.5in);min-height:11in;padding:.36in .43in .36in;background:#f8efdd url('art/parchment.jpg') center / 100% 100% no-repeat;box-shadow:0 18px 40px -18px #000a;position:relative;display:flex;flex-direction:column;gap:7px;isolation:isolate;overflow-wrap:anywhere}
.record .page::before{content:"";position:absolute;inset:.17in;border:1px solid #9a784e;outline:1px solid #b49664;outline-offset:3px;pointer-events:none;z-index:-1}
.record .folio-corners{position:absolute;inset:.12in;pointer-events:none;z-index:-1}
.record .folio-corners i{position:absolute;width:.7in;height:.7in;background:url('art/corner.webp') center / contain no-repeat}
.record .folio-corners i:nth-child(1){top:0;left:0}
.record .folio-corners i:nth-child(2){top:0;right:0;transform:scaleX(-1)}
.record .folio-corners i:nth-child(3){bottom:0;left:0;transform:scaleY(-1)}
.record .folio-corners i:nth-child(4){bottom:0;right:0;transform:scale(-1)}
.record h3{text-transform:none;font:700 9pt "Cinzel",Georgia,serif;letter-spacing:.04em;color:var(--plum);margin:0 0 4px;display:flex;flex-wrap:wrap;column-gap:8px;align-items:baseline;background:url('art/section-rule.webp') left bottom/100% 8px no-repeat;padding-bottom:5px}
.record h3 small{font:italic 400 8pt "Crimson Pro",Georgia,serif;letter-spacing:0;color:#5f4937;margin-left:auto}
.record .rh{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;border-bottom:1px solid var(--gold);padding:0 0 5px;position:relative}
.record .crest{display:flex;align-items:center}
.record .crest .logo{height:.5in;width:auto;display:block}
.record .rt{font:italic 10pt "Crimson Pro",Georgia,serif;color:#5a4632;text-align:center}
.record .gcard{font:8.5pt "Cinzel",Georgia,serif;color:var(--plum)} .record .gcard .ln{display:inline-block;min-width:.55in;border-bottom:1px solid var(--line)} .record .gold{font-size:12pt;color:#725124}
.record .ribbon{text-align:center;padding:7px 13% 8px;min-height:49px;flex:none;background:url('art/ribbon.webp') center/100% 100% no-repeat;color:#fff2dc;display:grid;align-content:center}
.record .ribbon .nm{font:700 21pt/1.03 "Cinzel",Georgia,serif;letter-spacing:.03em} .record .ribbon .id{font:italic 10.5pt/1.12 "Crimson Pro",Georgia,serif;color:#f9dfaa;margin-top:2px}
.record .ribbon .nm.name-long{font-size:16pt}
.record .ribbon .nm.name-extra-long{font-size:13pt}
.record .facts{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;font-size:9pt}
.record .facts div{border-bottom:1px solid var(--line);display:flex;flex-direction:column} .record .facts span{font:8pt "Cinzel",Georgia,serif;color:#68503b} .record .facts b{min-height:12pt;font-weight:600}
.record .hall{display:grid;grid-template-columns:1fr minmax(0,3.3in) 1fr;gap:8px;align-items:center;min-width:0;padding:2px 0}
.record .col{display:flex;flex-direction:column;gap:9px;justify-content:center;min-width:0}
.record .seal{display:grid;grid-template-columns:.64in .52in minmax(0,1fr);grid-template-areas:"w b t";align-items:center;gap:7px}
.record .seal.r{grid-template-columns:minmax(0,1fr) .52in .64in;grid-template-areas:"t b w"}
.record .seal .wax{grid-area:w;width:100%;aspect-ratio:1;background:var(--seal) center/contain no-repeat;filter:drop-shadow(0 2px 1px #2a18294a)}
.record .seal-might{--seal:url('art/seal-might.webp')} .record .seal-grace{--seal:url('art/seal-grace.webp')} .record .seal-vigor{--seal:url('art/seal-vigor.webp')}
.record .seal-wits{--seal:url('art/seal-wits.webp')} .record .seal-insight{--seal:url('art/seal-insight.webp')} .record .seal-presence{--seal:url('art/seal-presence.webp')}
.record .seal .sbox{grid-area:b;position:relative;height:.5in;display:grid;place-items:center;border:1.5px solid #9b784e;border-radius:6px;background:#fff7e6;box-shadow:inset 0 0 0 2px #fff7e6,inset 0 0 0 3px #dcc49c,0 1px 2px #4e293e22;font:700 17pt/1 "Cinzel",Georgia,serif;color:var(--ink)}
.record .seal .sbox::before{content:"";position:absolute;top:50%;width:7px;border-top:1.5px solid #9b784e}
.record .seal.l .sbox::before{left:-8px} .record .seal.r .sbox::before{right:-8px}
.record .seal .stx{grid-area:t;display:grid;gap:3px;justify-items:start;min-width:0}
.record .seal.r .stx{justify-items:end;text-align:right}
.record .seal .sn{font:700 9pt "Cinzel",Georgia,serif;letter-spacing:.07em;color:var(--plum);border-bottom:1px solid var(--line);padding:0 2px 1px}
.record .seal .rs{font-size:8.5pt;color:#4a342a;display:flex;align-items:center;gap:4px;white-space:nowrap}
.record .seal.r .rs{flex-direction:row-reverse}
.record .pip{display:inline-block;width:7px;height:7px;border-radius:50%;border:1.2px solid var(--plum);flex:none} .record .pip.on{background:var(--plum)}
.record .arch{position:relative;width:100%;max-width:2.52in;aspect-ratio:898/1125;justify-self:center}
.record .archframe{position:absolute;inset:0;background:url('art/portrait-arch.png') center/100% 100% no-repeat;pointer-events:none}
.record .arch-window{position:absolute;inset:0;clip-path:polygon(13% 96%,11% 70%,11% 44%,13% 30%,18% 21%,25% 14%,35% 7%,45% 4%,55% 4%,65% 7%,75% 14%,82% 21%,87% 30%,89% 44%,89% 70%,87% 96%);background:radial-gradient(ellipse at 48% 25%,#c5ba9e,#776c74 85%);overflow:hidden}
.record .arch-window:has(img){background:#f4ebdb}
/* The whole figure always shows: it is fitted (never cropped) into the clear part of the window, below the bell and above the sill. */
.record .arch-window img{position:absolute;top:20%;bottom:5%;left:14%;right:14%;width:72%;height:75%;object-fit:contain;object-position:center bottom;display:block}
.record .archnote{position:absolute;inset:0;display:grid;place-items:center;color:#fff2dd;font:italic 11pt "Crimson Pro",Georgia,serif}
.record .core{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}
.record .emb{position:relative;display:grid;justify-items:center;align-content:start;text-align:center;min-height:.8in;border:1px solid #c8ad84;background:#fff8e9a6;border-radius:6px;padding:1px 2px 3px}
.record .stat-icon{position:absolute;top:1px;width:58px;height:52px;left:50%;transform:translateX(-50%);background:var(--stat) center/100% 100% no-repeat}
.record .e-guard{--stat:url('art/stat-guard.webp')} .record .e-hp{--stat:url('art/stat-hp.webp')} .record .e-move{--stat:url('art/stat-move.webp')}
.record .e-init{--stat:url('art/stat-init.webp')} .record .e-dc{--stat:url('art/stat-dc.webp')} .record .e-train{--stat:url('art/stat-train.webp')} .record .e-eye{--stat:url('art/stat-eye.webp')}
.record .hp-liquid{position:absolute;inset:0;background:url('art/hp-liquid.webp') center/100% 100% no-repeat;clip-path:inset(calc(30% + var(--hp-empty) * .56) 0 0)}
.record .emb .ev{position:relative;display:grid;place-items:center;min-width:24px;min-height:23px;padding:0 3px;margin:16px 0 12px;border:1px solid #9b784e;border-radius:5px;background:#fff6e3;font:700 13pt/1 "Cinzel",Georgia,serif;color:var(--ink)}
.record .emb .hpv{display:block;margin-top:19px;margin-bottom:9px;line-height:21px;white-space:nowrap}
.record .emb .hpv small{font-size:8pt}
.record .emb .el{font:700 8pt/1.05 "Cinzel",Georgia,serif;color:var(--plum)}
.record .emb .es{font:italic 8pt "Crimson Pro",Georgia,serif;color:#614833}
.record .hpbtns{display:flex;gap:4px;margin-top:3px} .record .hpbtns button{width:24px;height:18px;border:1px solid var(--plum);background:#fff8ea;color:var(--plum);border-radius:4px;font:700 10pt/1 sans-serif;cursor:pointer;padding:0}
.record .two{display:grid;grid-template-columns:minmax(0,2.55in) minmax(0,1fr);gap:8px;align-items:start}
.record .p2 .two{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.record .p2 .two>div{display:grid;gap:7px}
.record .p2 .two>div:first-child{height:100%;grid-template-rows:auto 1fr}
.record .pack-panel{position:relative;isolation:isolate}
.record .pack-panel::after{content:"";position:absolute;inset:5px 10px;z-index:-1;pointer-events:none;background:url('art/everbound-sigil.svg') 96% 95%/70px no-repeat;opacity:.08}
.record .box{background:#fffaf0b3;border:1px solid var(--line);border-radius:5px;padding:6px 8px;min-width:0}
.record .sgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 9px}
.record .sga{font:700 8pt "Cinzel",serif;color:#6b503c;letter-spacing:.06em;margin-top:2px}
.record .sk{display:grid;grid-template-columns:7px minmax(0,1fr) auto;gap:3px;align-items:center;font-size:9pt;line-height:1.25} .record .sk.tr .skn{font-weight:700}
.record .skv{font:700 9pt "Cinzel",serif;min-width:17px;text-align:right}
.record table{width:100%;border-collapse:collapse} .record th{font:700 8pt "Cinzel",serif;color:var(--plum);text-align:left;border-bottom:1px solid var(--plum);padding:2px 3px;letter-spacing:.04em}
.record td{border-bottom:1px solid #dccaa6;padding:3px;vertical-align:top;font-size:8.5pt}
.record .bar td:first-child{width:24%} .record .bar .bf{width:13%;font-style:italic;color:#5a4632} .record .bar .bs{font-size:8pt;color:#6b503c} .record .bar .tk{width:18px}
.record .bar tr.trait td{background:#efe3c955}
.record .token{width:13px;height:13px;border-radius:50%;border:1.5px solid var(--plum);background:#fff;cursor:pointer;padding:0} .record .token.used{background:var(--plum)}
.record .strip{display:grid;grid-template-columns:1.25fr 1.5fr 1fr;gap:8px}
.record .lbr{display:grid;grid-template-columns:1fr 1fr;gap:4px;font-size:8pt}
.record .lb-group{display:flex;flex-wrap:wrap;align-items:center;gap:2px}
.record .lbr span{width:100%;color:#5a4632}
.record .bellmark{width:18px;height:18px;padding:0;border:0;background:url('art/breath-empty.webp') center/contain no-repeat;cursor:pointer}
.record .bellmark.s.on{background-image:url('art/breath-success.webp')} .record .bellmark.f.on{background-image:url('art/breath-failure.webp')}
.record .conds{display:flex;flex-wrap:wrap;gap:3px} .record .cond{font:8pt "Crimson Pro",serif;border:1px solid var(--line);background:#fff8ea;border-radius:10px;padding:1px 7px;cursor:pointer;color:var(--ink)} .record .cond.on{background:var(--plum);color:#fff;border-color:var(--plum)}
.record .rec div{display:flex;align-items:center;gap:4px;font-size:8.5pt;margin:2px 0} .record .rec span{min-width:62px;color:#5a4632}
.record .pipbtn{width:12px;height:12px;border-radius:2px;border:1.4px solid var(--plum);background:#fff;padding:0;cursor:pointer} .record .pipbtn.used{background:var(--plum)}
.record .lw b{flex:1;border-bottom:1px solid var(--line);min-height:12px;font-weight:400}
.record .rf{margin-top:auto;text-align:center;font:italic 8pt "Crimson Pro",serif;color:#6b5a44;border-top:1px solid var(--line);padding-top:4px}
.record .num{text-align:right;white-space:nowrap;font-weight:700} .record .mut{color:#6b5a44} .record .small{font-size:8pt}
.record .gear .sl{color:#6b5a44;width:12%} .record .rar{font:700 8pt "Cinzel",serif;border:1px solid #999;border-radius:3px;padding:0 4px;background:#fff;color:#555}
.record .dur{letter-spacing:2px;color:var(--plum)}
.record .belt{display:grid;grid-template-columns:repeat(6,1fr);gap:4px} .record .beltslot{height:.42in;border:1.5px solid var(--plum);border-radius:6px;background:#fff8ea;font-size:8pt;display:grid;place-items:center;text-align:center;padding:2px} .record .beltslot.off{border-style:dashed;opacity:.45}
.record .pack{margin:0;padding-left:14px;columns:1} .record .pack li{font-size:8.5pt}
.record .rtree{display:grid;gap:4px} .record .rtt{text-align:center;border:1px solid var(--gold);border-radius:6px;background:#fff8ea;padding:2px} .record .rtt span{display:block;font:italic 8pt "Crimson Pro",serif;color:#6b5a44}
.record .rtb{display:grid;grid-template-columns:1fr 1fr;gap:6px} .record .rtn{font:700 8pt "Cinzel",serif;color:var(--plum);text-align:center}
.record .rts{border:1px solid var(--line);border-radius:5px;padding:2px 4px;margin-top:3px;font-size:8.5pt;display:flex;gap:4px;align-items:center;background:#fffaf0} .record .rts i{font:700 8pt "Cinzel",serif;font-style:normal;color:#6b503c;min-width:14px}
.record .rts.on{background:var(--plum);color:#fff;border-color:var(--plum)} .record .rts.on i{color:#f0d79a} .record .rts.cap{justify-content:center}
.record .ctree{display:grid;gap:4px} .record .ctr{display:grid;grid-template-columns:18px repeat(3,1fr);gap:4px;align-items:stretch} .record .ctr i{font:700 8pt "Cinzel",serif;font-style:normal;color:#6b503c;align-self:center}
.record .ctr span{border:1px solid var(--line);border-radius:5px;padding:2px 4px;font-size:8.5pt;background:#fffaf0} .record .ctr span small{display:block;font-size:8pt;color:#6b503c} .record .ctr span.on{background:var(--plum);color:#fff;border-color:var(--plum)} .record .ctr span.on small{color:#f0d79a}
.record .ctr.dim span{grid-column:2/-1;opacity:.6}
.record .story .qa{display:grid;grid-template-columns:1fr 1fr;gap:4px 12px} .record .story span{font:700 8pt "Cinzel",serif;color:var(--plum)} .record .story p{margin:0 0 2px;min-height:26px;border-bottom:1px solid var(--line);font-size:9pt;white-space:pre-wrap}
.record .story .notes p{min-height:57px}
.record .p2>.story{margin-top:5px}
.record .p3 .two{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.record .p4 .book{flex:1;display:flex;flex-direction:column;gap:3px}
.record .p4 .src{margin-bottom:2px}
.record .p4 th{white-space:nowrap;overflow-wrap:normal}
.record .p4 .rb td:nth-child(3){text-align:center}
.record .p4 .wr td{height:23px;border-bottom:1px solid var(--line);font-size:9pt;overflow-wrap:normal}
.record .p4 .rb td+td{border-left:1px solid #e3d2b2}
.record .p4 .rb .rn{width:23%} .record .p4 .rb .lv{width:7%} .record .p4 .rb .ma{width:21%} .record .p4 .rb .ef{width:26%}
.record .p4 th .lg{font:italic 400 7.5pt "Crimson Pro",Georgia,serif;color:#5f4937;letter-spacing:0;margin-left:4px}
.record .p3 td{vertical-align:middle}
.record .p3 .mut.sm,.record .p3 .sm{font-size:8pt;line-height:1.15}
.record .p3 .crafts td{padding-top:4px;padding-bottom:4px}
.record .p3 .crafts tr.spec td{background:#e9d3a733}
.record .p3 .crafts .ck{width:.32in;text-align:center}
.record .p3 .crafts .mk{font-size:8.5pt;max-width:2in}
.record .p3 .crafts .gt,.record .p3 .wh{font-size:8.5pt}
.record .p3 th{white-space:nowrap}
.record .p3 .wr td{overflow-wrap:normal}
.record .p3 .chk{display:inline-block;width:11px;height:11px;border:1.3px solid #9b784e;border-radius:2px;background:#fff7e6;vertical-align:-1px;margin-right:4px;position:relative}
.record .p3 .chk.on::after{content:"✓";position:absolute;left:0;right:0;top:-3px;text-align:center;font:700 11px/1 Georgia,serif;color:var(--plum)}
.record .p3 .trk{display:inline-flex;align-items:center;gap:2px;white-space:nowrap}
.record .p3 .trk b{width:11px;height:11px;border:1.2px solid #9b784e;border-radius:2px;background:#fff7e6;display:inline-block}
.record .p3 .trk b.on{background:var(--plum);border-color:var(--plum)}
.record .p3 .trk b.lock{background:repeating-linear-gradient(135deg,#fff7e6 0 2px,#dcc49c 2px 3px)}
.record .p3 .gate{display:inline-grid;place-items:center;width:12px;height:12px;border-radius:50%;background:#8c2f2a;color:#f9dfaa;font:700 7pt/1 "Cinzel",Georgia,serif;font-style:normal;margin:0 1px}
.record .p3 th .lg{font:italic 400 7.5pt "Crimson Pro",Georgia,serif;color:#5f4937;letter-spacing:0;margin-left:6px}
.record .p3 th .lg .gate{width:10px;height:10px;font-size:6pt;vertical-align:1px}
.record .p3 .gath td{padding-top:3px;padding-bottom:3px}
.record .p3 .gath .tie{font-size:8.5pt}
.record .p3 .wr td{height:22px;border-bottom:1px solid var(--line);font-size:9pt}
.record .p3 .two>.box{display:flex;flex-direction:column;gap:3px}
.record .p3 .mats{flex:1;display:flex;flex-direction:column;min-height:1.2in}
.record .p3 .mats p{flex:1;margin:0;white-space:pre-wrap;font-size:9pt;background:repeating-linear-gradient(to bottom,transparent 0 21px,var(--line) 21px 22px)}
.record .empty{color:#6b503c;font-style:italic;text-align:center}
@media screen and (max-width:700px){
  .record .page{min-height:0;padding:18px 16px;gap:10px}
  .record .page::before{inset:6px}.record .folio-corners{display:none}
  .record .two,.record .p2 .two,.record .p3 .two{grid-template-columns:1fr}
  .record .p3 .crafts .mk,.record .p3 .crafts .gt,.record .p3 .wh,.record .p3 th .lg{display:none}
  .record .p3 th,.record .p4 th{white-space:normal}
  .record .p4 .rb .ma,.record .p4 .rb td:nth-child(5),.record .p4 th .lg{display:none}
  .record .p4 .wr td{font-size:8.5pt}
  .record .p4 th.lv{white-space:nowrap;width:auto}
  .record .p3 th.ck,.record .p3 td b{white-space:nowrap;overflow-wrap:normal}
  .record .p3 .trk{gap:1px}
  .record .p3 .trk b{width:9px;height:9px}
  .record .p3 .gate{width:10px;height:10px;font-size:6pt}
  .record .p3 td{padding-left:2px;padding-right:2px}
  .record .hall{grid-template-columns:1fr 1fr;gap:10px 8px}
  .record .hall .arch{grid-column:1/-1;grid-row:1;max-width:2.3in}
  .record .hall .col{grid-row:2;gap:6px}
  .record .seal{grid-template-columns:40px 38px minmax(0,1fr);gap:5px}
  .record .seal.r{grid-template-columns:minmax(0,1fr) 38px 40px}
  .record .seal .sbox{height:36px;font-size:14pt}
  .record .seal .sn{letter-spacing:.02em}
  .record .crest .logo{height:34px}
  .record .core{grid-template-columns:repeat(4,minmax(0,1fr))}
  .record .facts{grid-template-columns:repeat(3,minmax(0,1fr))}
  .record .strip{grid-template-columns:1fr 1fr}
  .record .rh{grid-template-columns:1fr auto}.record .rt{grid-row:2;grid-column:1/-1;text-align:left}
}
@media screen and (max-width:440px){
  .record .strip,.record .story .qa{grid-template-columns:1fr}
  .record .ribbon .nm{font-size:16pt}
  .record .ribbon .nm.name-long{font-size:13pt}
}
@media print{
  @page{size:letter;margin:0}
  body{margin:0;padding:0;background:#fff!important}
  .record{display:block;print-color-adjust:exact;-webkit-print-color-adjust:exact}
  .record .page{width:8.5in;min-height:10.99in;height:10.99in;box-shadow:none;margin:0;break-inside:avoid-page;padding-top:.31in;padding-bottom:.28in;gap:6px}
  .record .p1,.record .p2,.record .p3{break-after:page}
  .record button{cursor:default}
  .record .hpbtns{display:none}
  .record .box{padding-top:4px;padding-bottom:4px}
  .record .page{gap:5px}
  .record .p1{gap:4px}
  .record .ribbon{padding-top:5px;padding-bottom:6px;min-height:45px}
  .record .p1 .arch{max-width:2.38in}
  .record .p1.print-compact .arch{max-width:1.98in}
  .record .print-compact .col{gap:5px}
  .record .print-compact .seal{grid-template-columns:.56in .46in minmax(0,1fr)}
  .record .print-compact .seal.r{grid-template-columns:minmax(0,1fr) .46in .56in}
  .record .print-compact .seal .sbox{height:.44in;font-size:15pt}
  .record .core .emb{min-height:.75in}
  .record .lbr{line-height:1.12}
  .record .rec div{margin:1px 0}
  .record .p2 .story p{min-height:21px;font-size:8.5pt;line-height:1.16}
  .record .p2 .qa{row-gap:3px}
  .record .p2 .ctree,.record .p2 .rtree{line-height:1.15}
  .record .p2 .story .notes p{min-height:37px}
  .record td{padding:2px 3px;line-height:1.16}
  .record .rf{font-size:8pt;line-height:1.12}
  .record .story p,.record .ribbon .nm,.record .facts b{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
  .record .story .notes p{-webkit-line-clamp:3}
  .record .page.print-dense{gap:3px}
  .record .print-dense .hall{grid-template-columns:1fr 1.28in 1fr}
  .record .p1.print-dense .arch{max-width:1.07in}
  .record .print-dense .col{gap:2px}
  .record .print-dense .seal{grid-template-columns:.4in .36in minmax(0,1fr);gap:5px}
  .record .print-dense .seal.r{grid-template-columns:minmax(0,1fr) .36in .4in}
  .record .print-dense .seal .sbox{height:.34in;font-size:12pt}
  .record .print-dense .seal .stx{gap:1px}
  .record .print-dense>.two{grid-template-columns:1fr;gap:5px}
  .record .print-dense .sgrid{grid-template-columns:repeat(6,minmax(0,1fr))}
  .record .print-dense .sk{font-size:8pt;line-height:1.1}
  .record .print-dense .skv{font-size:8pt}
  .record .print-dense .box h3{margin-bottom:2px}
  .record .print-dense .bar,.record .print-dense .bar tbody{display:block}
  .record .print-dense .bar thead{display:none}
  .record .print-dense .bar tbody{columns:2;column-gap:10px}
  .record .print-dense .bar tr{display:block;position:relative;border-bottom:1px solid #dccaa6;padding:2px 17px 1px 2px;font-size:8.5pt;line-height:1.1;break-inside:avoid}
  .record .print-dense .bar td{width:auto;border:0;padding:0;line-height:inherit;display:inline}
  .record .print-dense .bar .bs{display:inline;margin-left:5px}
  .record .print-dense .bar .bf{margin-left:5px;font-size:8pt}
  .record .print-dense .bar td:nth-child(3){display:block}
  .record .print-dense .bar td:last-child{position:absolute;top:3px;right:1px}
}
`;
  root.EverboundSheet = {
    render, esc,
    /** Point art/ URLs at another folder, e.g. setBase('/builder/') on site pages outside the builder. */
    setBase(b) { BASE = b || ''; },
    get CSS() { return BASE ? CSS.replace(/url\('art\//g, "url('" + BASE + 'art/') : CSS; },
  };
})(typeof self !== 'undefined' ? self : this);
