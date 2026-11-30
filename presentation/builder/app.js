/* Everbound character builder: the page. Uses rules-engine.js for every number and check, sheet.js for the record. */
{
'use strict';
const R = window.EverboundRules, SH = window.EverboundSheet, PP = window.EverboundPortrait, esc = SH.esc, sg = R.sgn;
/* On the Everbound site, the page sets window.EverboundHost (account, drafts, submit, portraits, review).
   Without it (the standalone preview) everything runs locally. */
const HOST = (() => {
  if (window.EverboundHost) return window.EverboundHost;
  try { return window.parent !== window ? window.parent.EverboundHost || null : null; } catch (e) { return null; } // cross-origin parent (preview)
})();
const BASE = (HOST && HOST.assetBase) || '';
const MODE = (HOST && HOST.mode) || 'new'; // new | rebuild | change | level_up | backstory | portrait
if (BASE) SH.setBase(BASE);
const $ = (s, el = document) => el.querySelector(s);
const ATTRS = R.ATTRS;
const STEPS = [['who', 'Who you are'], ['attrs', 'Attributes'], ['skills', 'Skills'], ['growth', 'Growth'], ['gear', 'Gear'], ['portrait', 'Portrait'], ['story', 'Story'], ['sheet', 'Your sheet']];
const SUGGEST = { Vanguard: { Might: 3, Vigor: 2, Grace: 1 }, Wildstrider: { Grace: 2, Insight: 2, Vigor: 1, Wits: 1 }, Shadowblade: { Grace: 3, Wits: 1, Vigor: 1, Insight: 1 }, Luminary: { Insight: 3, Vigor: 1, Grace: 1, Presence: 1 }, Arcanist: { Wits: 3, Grace: 2, Vigor: 1 }, Resonant: { Presence: 3, Grace: 1, Vigor: 1, Insight: 1 } };
const EDGES = [4, 318, 618, 918, 1218, 1532];
const HELP = {
  training: ['Training', 'Your Training bonus is +2 at levels 1–4 (+3 from level 5, +4 from level 9). Add it to every attack, to your Ability DC, and to any skill or Resist you are trained in. Never to damage.'],
  hp: ['Health (HP)', '10 + your race’s HP bonus + your class’s starting HP + Vigor. At 0 you are Downed and make Last Breath rolls. You can’t die unless you choose a heroic sacrifice.'],
  guard: ['Guard', 'How hard you are to hit: an attack must meet or beat it. Your class’s armour base + Grace (a Vanguard adds at most +1, a Luminary at most +2) + a shield.'],
  move: ['Move', 'Squares you can move on your turn. One square is about 5 feet. Set by your race.'],
  init: ['Initiative', 'When a fight starts, roll d20 + Grace. Highest goes first; ties go to the players.'],
  dc: ['Ability DC', 'The number an enemy rolls against when it Resists one of your abilities: 8 + Training + your class’s main attribute. A caster without a focus takes −2.'],
  passive: ['Passive Perception', '10 + your Perception total. The GM uses it for things you’d notice without trying.'],
  resist: ['Resists', 'Your defence against poison, fear, blasts and the like: d20 + the attribute. Your class is trained in two Resists, which add Training.'],
  skills: ['Trained skills', 'You are trained in a skill or not. A trained skill adds Training (+2). Your class, your lineage and (for Humans) Adaptable give you trained skills.'],
  points: ['Attribute points', 'All six start at 0. Spend 6 points, +1 each, up to +3 before bonuses. You may lower one attribute to −1 for an extra point.'],
  bonus: ['Race and class bonuses', 'Your race adds +1 to one attribute (Humans choose which) and your class adds +1 to its main attribute. Nothing can go above +4 at level 1: if a bonus would, it goes on another attribute you choose.'],
  trait: ['Free trait', 'Your lineage’s free trait is always on. In its situation it gives you a clue, never an automatic success.'],
  lskill: ['Lineage skill', 'Your lineage trains one skill. If your class already trains it, you pick any other skill instead.'],
  classskills: ['Class skills', 'Pick your class’s trained skills from its list.'],
  human: ['Adaptable', 'Humans pick one extra trained skill, any they like, and choose which attribute gets their +1.'],
  sp: ['Skill Points (SP)', 'Buy skills from your class tree, 1 each. You have 2 at level 1 and one more each level. Tier II opens once 2 SP are spent in the tree (level 2+), Tier III at 5 (level 5+).'],
  rp: ['Racial Points (RP)', 'Buy skills from your lineage’s two branches, 1 each. You have 1 at level 1, and one more at levels 3, 5, 7 and 9. Tier II needs that branch’s Tier I; the capstone needs a Tier III and four other racial skills.'],
  bar: ['Ability Bar', 'Everything you can use, in one place. Core Technique: every turn. Once per fight: mark it when used; it comes back when the fight ends. Always on: it just applies.'],
  package: ['Weapon package', 'Pick one package for your class. It sets your starting weapons, and a shield or spell focus.'],
  bundles: ['Gear bundles', 'Pick two bundles of tools: for exploring, healing, scouting, camping and more.'],
  belt: ['Belt', 'Things on your belt are a quick action to use. The Plain Belt holds 3. Anything in your pack takes a full action to dig out.'],
  gold: ['Gold', 'Everyone starts with 50 gold to spend in the Highmere shops before their first quest.'],
  custom: ['Custom request', 'Ask for a personal detail: a scar, a streak of hair, a keepsake. It’s checked against your lineage before painting, so your character stays recognisable as their lineage.'],
  portrait: ['Your portrait', 'Painted from your choices and your lineage’s handbook model. It never changes your stats.'],
  lb: ['Last Breath', 'At 0 HP, roll d20 at the start of each turn: 10+ is a success, 9 or less a failure. Three successes: stable. Three failures: Fallen until the fight ends, then 1 HP and a Lingering Wound.'],
  recovery: ['Recovery Dice', 'One per level. During a Breather (twice per session) roll them and add Vigor to heal.'],
  lock: ['Locked', 'Set by the rules. It changes only when you level up or your GM adjusts it.'],
  level: ['Level', 'Your GM raises your level as you earn XP from quests. Level 2 comes at 300 XP.'],
};
const q = (k) => HELP[k] ? `<button class="q" type="button" data-help="${k}" aria-label="What is ${esc(HELP[k][0])}?">?</button>` : '';

let D, AP, E, S;
const KEY = 'everbound-builder-v1';
function blankState() { return { b: R.blankBuild(), play: {}, look: {}, step: 'who', saved: false, review: null, portrait: null, stand: true, gender: 'Female', mode: 'new' }; }
let draftTimer = null;
function save() {
  if (S.mode && S.mode !== 'new' && S.mode !== 'rebuild') return; // editing an official sheet: nothing to keep locally
  try { localStorage.setItem(KEY, JSON.stringify({ ...S, portrait: null })); } catch (e) { /* storage unavailable */ }
  if (HOST && HOST.signedIn && HOST.saveDraft) { clearTimeout(draftTimer); draftTimer = setTimeout(() => HOST.saveDraft(serverBuild()).catch(() => {}), 1500); }
}
/** The build as the server receives it: choices only (looks included). The server derives every number itself. */
function serverBuild() { return { ...S.b, look: look() }; }
async function startState() {
  const ch = HOST && HOST.character;
  if (ch && ch.build && ['change', 'level_up', 'backstory', 'portrait'].includes(MODE)) {
    const st = blankState(); st.b = JSON.parse(JSON.stringify(ch.build)); st.mode = MODE;
    st.b.story = st.b.story || { answers: ['', '', '', '', ''] }; st.b.custom = st.b.custom || '';
    st.look = st.b.look || {}; st.gender = st.look.gender || 'Female';
    st.portrait = ch.portraitUrl || null; st.stand = false; st.official = JSON.stringify(ch.build);
    if (MODE === 'level_up') st.b.level = Math.max(st.b.level || 1, ch.xpLevel || 1);
    st.step = { level_up: 'growth', backstory: 'story', portrait: 'portrait' }[MODE] || 'who';
    return st;
  }
  let st = load(); st.mode = MODE;
  if (HOST && HOST.signedIn && HOST.loadDraft) {
    try { const b = await HOST.loadDraft(); if (b && b.v) { st.b = b; st.look = b.look || st.look; } } catch (e) { /* keep local */ }
  }
  if (HOST) { st.saved = false; st.stand = !st.b.portrait; }
  return st;
}
function load() { try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.b) return { ...blankState(), ...v }; } catch (e) { /* ignore */ } return blankState(); }

/* ---------- reference figures ---------- */
const sheets = {}, crops = {};
const sheetImg = (race) => sheets[race] || (sheets[race] = new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = BASE + 'refs/' + race + '.webp'; }));
const linCol = (lin) => Object.entries(AP.lineages).filter(([, v]) => v.race === AP.lineages[lin].race).map(([k]) => k).indexOf(lin);
async function crop(race, col, gender) {
  const k = race + col + gender; if (crops[k]) return crops[k];
  const im = await sheetImg(race); const [y0, y1] = AP.refBounds[race][gender]; const x = EDGES[col], w = EDGES[col + 1] - x, y = y0, h = y1 - y0; // stops above the handbook caption
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, x, y, w, h, 0, 0, w, h);
  return (crops[k] = c.toDataURL('image/webp', 0.92));
}
/* Stand-in portrait: lift the figure off the handbook's paper (flood-fill from the edges), drop stray divider
   lines, and trim to the figure so the sheet can fit the whole character in the arch. Real portraits will come
   from the image API with a transparent background already. */
async function cutout(url) {
  const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
  const w = im.naturalWidth, h = im.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.drawImage(im, 0, 0); const id = g.getImageData(0, 0, w, h), px = id.data;
  const border = []; for (let x = 0; x < w; x += 3) border.push(x, (h - 1) * w + x); for (let y = 0; y < h; y += 3) border.push(y * w, y * w + w - 1);
  const ch = (k) => border.map((p) => px[p * 4 + k]).sort((a, b) => a - b)[border.length >> 1];
  const ref = [ch(0), ch(1), ch(2)], T = 34 * 34 * 3;
  const near = (p) => {
    const o = p * 4, r = px[o], gg = px[o + 1], bb = px[o + 2], a = r - ref[0], b = gg - ref[1], e = bb - ref[2];
    if (a * a + b * b + e * e < T) return true;
    const lo = Math.min(r, gg, bb), hi = Math.max(r, gg, bb); return lo > 188 && hi - lo < 42; // pale, unsaturated paper
  };
  const bg = new Uint8Array(w * h), q = new Int32Array(w * h); let qh = 0, qt = 0;
  for (const p of border) if (!bg[p] && near(p)) { bg[p] = 1; q[qt++] = p; }
  for (let x = 0; x < w; x++) for (const p of [x, (h - 1) * w + x]) if (!bg[p] && near(p)) { bg[p] = 1; q[qt++] = p; }
  while (qh < qt) {
    const p = q[qh++], x = p % w;
    for (const n of [p - w, p + w, x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1]) if (n >= 0 && n < w * h && !bg[n] && near(n)) { bg[n] = 1; q[qt++] = n; }
  }
  const ey = Math.round(h * 0.06), ex = Math.round(w * 0.08); // handbook divider lines near the edges: long runs of ink
  for (let y = 0; y < h; y++) {
    if (y > ey && y < h - ey) continue;
    let ink = 0; for (let x = 0; x < w; x++) ink += !bg[y * w + x];
    if (ink > w * 0.55) for (let x = 0; x < w; x++) bg[y * w + x] = 1;
  }
  for (let x = 0; x < w; x++) {
    if (x > ex && x < w - ex) continue;
    let ink = 0; for (let y = 0; y < h; y++) ink += !bg[y * w + x];
    if (ink > h * 0.4) for (let y = 0; y < h; y++) bg[y * w + x] = 1;
  }
  // drop specks (ground shadows, stray marks): keep only the biggest connected figure, plus pieces near it
  const lab = new Int32Array(w * h), sizes = [0]; let L = 0;
  for (let s0 = 0; s0 < w * h; s0++) {
    if (bg[s0] || lab[s0]) continue;
    L++; let n = 0; qh = qt = 0; q[qt++] = s0; lab[s0] = L;
    while (qh < qt) { const p = q[qh++], x = p % w; n++; for (const m of [p - w, p + w, x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1]) if (m >= 0 && m < w * h && !bg[m] && !lab[m]) { lab[m] = L; q[qt++] = m; } }
    sizes.push(n);
  }
  const big = sizes.indexOf(Math.max(...sizes.slice(1)));
  for (let p = 0; p < w * h; p++) if (!bg[p] && lab[p] !== big && sizes[lab[p]] < sizes[big] * 0.02) bg[p] = 1;
  let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = y * w + x;
    if (bg[p]) { px[p * 4 + 3] = 0; continue; }
    const soft = (x > 0 && bg[p - 1]) || (x < w - 1 && bg[p + 1]) || (y > 0 && bg[p - w]) || (y < h - 1 && bg[p + w]);
    if (soft) px[p * 4 + 3] = 150;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  if (x1 <= x0 || y1 <= y0) return url;
  g.putImageData(id, 0, 0);
  const pad = 6; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
  const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1;
  o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
  return o.toDataURL('image/webp', 0.92);
}
function hydrate(root = document) {
  root.querySelectorAll('[data-crop]').forEach((el) => {
    const [race, col, g] = el.dataset.crop.split('|');
    crop(race, +col, g).then((u) => { el.style.backgroundImage = `url(${u})`; }).catch(() => {});
    el.removeAttribute('data-crop');
  });
}

/* ---------- derived state ---------- */
let d;
function derive() { d = E.derive(S.b); if (d.hp && S.play.hp != null && S.play.hp > d.hp) S.play.hp = d.hp; return d; }
const issuesFor = (step) => d.issues.filter((i) => i.step === step);
function stepStatus(id) {
  if (id === 'portrait') return S.portrait ? 'done' : '';
  if (id === 'story') return (S.b.story.answers || []).some((a) => a.trim()) ? 'done' : '';
  if (id === 'sheet') return '';
  const is = issuesFor(id);
  return is.some((i) => i.sev === 'error') ? 'err' : is.length ? 'warn' : 'done';
}

/* ---------- shell ---------- */
function renderSteps() {
  $('#steps').innerHTML = STEPS.map(([id, t], i) => `<button type="button" data-go="${id}" class="${stepStatus(id)}" ${S.step === id ? 'aria-current="step"' : ''}><span class="n">${stepStatus(id) === 'done' ? '✓' : i + 1}</span>${t}</button>`).join('');
}
function renderSide() {
  const lin = d.lineage, todo = d.issues;
  const fig = S.portrait ? `style="background-image:url(${S.portrait})"` : lin ? `data-crop="${lin.race}|${linCol(lin.key)}|${S.gender}"` : '';
  const ident = lin ? `${lin.key} ${d.cls ? '· ' + d.cls.key : ''}` : 'Choose a race, lineage and class';
  const nums = [['HP', d.hp, 'hp'], ['Guard', d.guard, 'guard'], ['DC', d.dc, 'dc'], ['Move', d.move, 'move'], ['Init', d.cls || d.race ? sg(d.init) : null, 'init']];
  $('#side').innerHTML = `<div class="mini"><div class="head"><div class="por" ${fig}></div><div><div class="nm">${esc(S.b.name || 'Unnamed adventurer')}</div><div class="id">${esc(ident)}</div><div class="id">Level ${d.level}${S.saved ? ' · <b>Saved</b>' : ''}</div></div></div>
    <div class="nums">${nums.map(([k, v]) => `<div><b>${v == null ? '–' : esc(v)}</b><span>${k}</span></div>`).join('')}</div>
    <div class="seals">${ATTRS.map((a) => `<div title="${a}">${sg(d.A[a])}<small style="position:absolute;bottom:-17px;left:0;right:0">${a.slice(0, 3)}</small></div>`).join('')}</div><div style="height:16px"></div></div>
    <div class="todo"><h2>${todo.length ? 'Still to do' : 'Ready'}<span class="badge ${d.errors.length ? 'err' : todo.length ? '' : 'ok'}">${d.errors.length ? d.errors.length + ' to fix' : todo.length ? todo.length + ' left' : 'All checks pass'}</span></h2>
    ${todo.length ? todo.slice(0, 7).map((i) => `<div class="issue ${i.sev}">${esc(i.msg)}<button class="btn sm" data-go="${i.step}">Go</button></div>`).join('') + (todo.length > 7 ? `<div class="small">and ${todo.length - 7} more</div>` : '') : '<p class="small">Every rule checks out. Open <b>Your sheet</b> to save or print it.</p>'}</div>`;
  $('#mbar').innerHTML = `<span>HP<b>${d.hp ?? '–'}</b></span><span>Guard<b>${d.guard ?? '–'}</b></span><span>DC<b>${d.dc ?? '–'}</b></span><button class="badge ${d.errors.length ? 'err' : todo.length ? '' : 'ok'}" data-go="${todo[0] ? todo[0].step : 'sheet'}">${todo.length ? todo.length + ' to do' : 'Ready'}</button>`;
  hydrate($('#side'));
}
function render() {
  derive(); renderSteps(); renderSide();
  $('#main').classList.toggle('wide', S.step === 'sheet');
  const fn = { who: vWho, attrs: vAttrs, skills: vSkills, growth: vGrowth, gear: vGear, portrait: vPortrait, story: vStory, sheet: vSheet }[S.step];
  $('#stage').innerHTML = (S.mode && S.mode !== 'new' && S.mode !== 'rebuild' ? modeBanner() : '') + fn();
  $('#stage').classList.toggle('mode-locked', modeLocked(S.step) && !['who', 'attrs', 'skills', 'gear'].includes(S.step));
  hydrate($('#stage'));
  if (S.step === 'sheet') fitSheet();
  save();
}
function modeBanner() {
  const t = { change: 'You’re changing your official sheet. Your GM approves the changes before they count.',
    level_up: 'Level up: spend your new points, then send it to your GM for approval.',
    backstory: 'Backstory amendment: edit your story, then send it to your GM for approval. Everything else stays as approved.',
    portrait: 'Repaint: you have a portrait repaint from your GM. Paint, then choose the one to keep.' }[S.mode];
  return t ? `<div class="lockbar">${q('lock')}<span>${t}</span></div>` : '';
}
const refresh = () => { derive(); renderSteps(); renderSide(); save(); };
const nav = (prev, next, label) => `<div class="navrow">${prev ? `<button class="btn" data-go="${prev}">← Back</button>` : '<span></span>'}${next ? `<button class="btn gold" data-go="${next}">${label || 'Next'} →</button>` : ''}</div>`;
const lockbar = (what) => S.saved ? `<div class="lockbar">${q('lock')}<span><b>Locked.</b> ${what} is fixed once your adventurer is saved. Your GM can unlock it if something needs fixing.</span></div>` : '';
/* What each mode may change. Anything else is shown but locked; the GM sees a full diff before approving. */
function modeLocked(step) {
  if (S.saved) return ['who', 'attrs', 'skills', 'gear'].includes(step);
  if (S.mode === 'backstory') return step !== 'story' && step !== 'sheet';
  if (S.mode === 'portrait') return step !== 'portrait' && step !== 'sheet';
  if (S.mode === 'level_up') return step === 'who';
  return false;
}
const locked = () => (modeLocked(S.step) ? ' locked-step' : '');

/* ---------- step: who ---------- */
function vWho() {
  const b = S.b, race = d.race;
  const races = D.races.map((r, i) => {
    const first = D.lineages.find((l) => l.race === r.key);
    return `<button class="card small" data-act="race" data-v="${r.key}" aria-pressed="${b.race === r.key}"><div class="fig" data-crop="${r.key}|0|${i % 2 ? 'Female' : 'Male'}"></div><span class="t">${r.key}</span><span class="s">+1 ${r.attr === 'any' ? 'any' : r.attr} · +${r.hp} HP · Move ${r.move}</span><span class="d">${esc(first ? r.lineage_lines[first.key] ? r.note : r.note : r.note)}</span></button>`;
  }).join('');
  const lins = race ? D.lineages.filter((l) => l.race === race.key).map((l, i) => `<button class="card" data-act="lineage" data-v="${l.key}" aria-pressed="${b.lineage === l.key}"><div class="fig" data-crop="${race.key}|${i}|${S.gender}"></div><span class="t">${l.key}</span><span class="s">${esc(l.good_at)}</span><span class="d">${esc(race.lineage_lines[l.key] || '')}</span><div class="chips"><span class="chip c">Trained: ${l.trained}</span><span class="chip">${esc(l.trait.name)}</span></div></button>`).join('') : '';
  const lin = d.lineage;
  const classes = D.classes.map((c) => `<button class="card" data-act="cls" data-v="${c.key}" aria-pressed="${b.cls === c.key}"><span class="t">${c.key}</span><span class="s">${esc(c.tagline)}</span><span class="d">${esc(c.role)}</span><div class="chips"><span class="chip g">${c.hp} HP</span><span class="chip g">Guard ${c.guard_base} + Grace</span><span class="chip c">Main: ${c.power}</span><span class="chip">${c.armor} armour</span></div></button>`).join('');
  return `<h1>Who will you be?</h1><p class="lede">Choose a race, one of its five lineages, and a class. Every class is open to every lineage. Appearance never changes your numbers.</p>${lockbar('Your race, lineage and class')}
  <div class="${locked()}">
  <div class="panel"><div class="row"><div class="field"><label for="f-name">Adventurer name</label><input id="f-name" data-bind="name" maxlength="40" placeholder="Mara Tallowbrook" value="${esc(b.name)}" autocomplete="off"></div>
  <div class="field"><label for="f-player">Player <span class="small" style="text-transform:none;letter-spacing:0">(your name)</span></label><input id="f-player" data-bind="player" maxlength="40" value="${esc(b.player)}" autocomplete="off"></div>
  <button class="btn arc" data-act="random" type="button">Roll a random adventurer</button></div></div>
  <div class="panel"><h2>Race ${q('bonus')}</h2><div class="grid">${races}</div>
  ${race ? `<div class="info" style="margin-top:14px"><div class="t">${race.key}</div><p>${esc(race.overview)}</p><p class="small">+1 ${race.attr === 'any' ? 'to any attribute' : race.attr} · +${race.hp} HP · Move ${race.move} squares · ${esc(race.note)}</p></div>` : ''}</div>
  ${race ? `<div class="panel"><h2>Lineage ${q('trait')}<span class="badge" style="margin-left:auto">Show <button class="btn sm" data-act="gender" style="margin-left:6px">${S.gender}</button></span></h2><div class="grid c3">${lins}</div>
  ${lin && lin.race === race.key ? `<div class="info" style="margin-top:14px"><div class="t">${lin.key}</div><p>${esc(lin.bio)}</p><p><b>Free trait: ${esc(lin.trait.name)}.</b> ${esc(lin.trait.effect)} ${q('trait')}</p><p><b>Trained skill:</b> ${lin.trained} ${q('lskill')}</p></div>` : ''}</div>` : ''}
  <div class="panel"><h2>Class</h2><div class="grid c3">${classes}</div>
  ${d.cls ? `<div class="info" style="margin-top:14px"><div class="t">${d.cls.key}: ${esc(d.cls.tagline)}</div><p>${esc(d.cls.role)}</p><p class="small">HP ${d.cls.hp} (+${d.cls.hp_per_level} per level) · Guard ${d.cls.guard_base} + Grace${d.cls.guard_grace_max != null ? ` (max +${d.cls.guard_grace_max})` : ''} · ${d.cls.armor} armour · Main attribute ${d.cls.power} · Trained Resists ${d.cls.resists.join(', ')} · Recovery die ${d.cls.recovery_die}</p>
  <p><b>Starting abilities:</b> ${d.cls.bar.map((x) => `${esc(x.name)} <span class="small">(${esc(x.slot)})</span>`).join(' · ')}</p></div>` : ''}</div>
  </div>${nav(null, 'attrs')}`;
}

/* ---------- step: attributes ---------- */
function vAttrs() {
  const b = S.b, ab = d.attrs;
  if (!d.race || !d.cls) return `<h1>Attributes</h1><div class="panel"><p>Choose a race and class first, so the builder can add their bonuses.</p><button class="btn gold" data-go="who">Choose them</button></div>`;
  const lowered = ATTRS.filter((a) => b.points[a] < 0);
  const meter = Array.from({ length: 6 + (lowered.length ? 1 : 0) }, (_, i) => `<i class="${i < ab.spent ? 'on' : ''}"></i>`).join('');
  const rows = ATTRS.map((a) => {
    const v = b.points[a], meta = D.attributes.find((x) => x.key === a);
    const canUp = v < D.core.max_before && ab.left > 0, canDown = v > 0 || (v === 0 && !lowered.length);
    const res = d.resists.find((r) => r.attr === a);
    return `<div class="attr"><div><div class="an">${a} <button class="q" type="button" data-helptext="${esc(a)}|${esc(meta.measures + '. Skills: ' + meta.skills.join(', ') + '.')}">?</button></div><div class="am">Resist ${sg(res.total)}${res.trained ? ' · trained' : ''}</div></div>
      <div class="step"><button data-act="pt" data-a="${a}" data-d="-1" ${canDown ? '' : 'disabled'} aria-label="Lower ${a}">−</button><span class="v">${sg(v)}</span><button data-act="pt" data-a="${a}" data-d="1" ${canUp ? '' : 'disabled'} aria-label="Raise ${a}">+</button></div>
      <div class="bon">${ab.src[a].map((s) => `<span class="chip g">+1 ${esc(s)}</span>`).join('')}</div><div class="fin">${sg(d.A[a])}</div></div>`;
  }).join('');
  const red = d.issues.filter((i) => i.field && i.field.startsWith('redirect-'));
  const human = d.race.attr === 'any';
  return `<h1>Attributes</h1><p class="lede">Six numbers that you add to rolls. Spend 6 points; your race and class each add +1. ${q('points')}</p>${lockbar('Your attributes')}
  <div class="${locked()}"><div class="panel">
  <div class="row" style="justify-content:space-between"><div><div class="lbl">Points left ${q('points')}</div><div class="meter">${meter}<b style="font:700 20px Cinzel,serif;color:var(--gold2);margin-left:6px">${ab.left}</b></div></div>
  <div class="row"><button class="btn sm arc" data-act="suggest">Use the suggested ${d.cls.key} spread</button><button class="btn sm" data-act="clearpts">Reset points</button></div></div>
  ${human ? `<div class="field" style="max-width:320px;margin-top:10px"><label for="f-hb">Human +1 goes to ${q('human')}</label><select id="f-hb" data-act="humanbonus"><option value="">Choose…</option>${ATTRS.map((a) => `<option ${b.humanBonus === a ? 'selected' : ''}>${a}</option>`).join('')}</select></div>` : ''}
  ${red.map((i) => { const key = i.field.slice(9); return `<div class="field" style="max-width:420px;margin-top:10px"><label for="f-rd-${key}">${esc(i.msg)}</label><select id="f-rd-${key}" data-act="redirect" data-k="${key}"><option value="">Choose…</option>${ATTRS.filter((a) => a !== i.attr && d.A[a] < D.core.max_after).map((a) => `<option ${b.redirect[key] === a ? 'selected' : ''}>${a}</option>`).join('')}</select></div>`; }).join('')}
  <div style="margin-top:8px">${rows}</div>
  <p class="small" style="margin-top:10px">Each starts at 0, up to +3 from points. You may lower one to −1 for an extra point. After bonuses nothing goes above +4 at level 1. ${q('bonus')}</p></div></div>${nav('who', 'skills')}`;
}

/* ---------- step: skills ---------- */
function vSkills() {
  const b = S.b, cls = d.cls, lin = d.lineage;
  if (!cls || !lin) return `<h1>Skills</h1><div class="panel"><p>Choose a lineage and class first.</p><button class="btn gold" data-go="who">Choose them</button></div>`;
  const picks = b.classSkills || [];
  const opts = cls.skill_options.map((s) => { const on = picks.includes(s); const full = !on && picks.length >= cls.skill_picks; const sk = D.skills.find((x) => x.key === s);
    return `<button class="card small" data-act="cskill" data-v="${s}" aria-pressed="${on}" ${full ? 'disabled' : ''}><span class="t" style="font-size:15px">${s}</span><span class="s">${sk.attr}</span><span class="d">${esc(sk.use)}${s === lin.trained ? ' · <b>also your lineage skill</b>' : ''}</span></button>`; }).join('');
  const overlap = picks.includes(lin.trained);
  const trainedNow = new Set(d.skills.filter((s) => s.trained).map((s) => s.key));
  const anyOpts = (cur) => D.skills.filter((s) => s.key === cur || !trainedNow.has(s.key)).map((s) => `<option ${cur === s.key ? 'selected' : ''}>${s.key}</option>`).join('');
  const table = d.skills.map((s) => `<tr><td><span class="dot ${s.trained ? 'on' : ''}"></span><span class="${s.trained ? 'trn' : ''}">${s.key}</span></td><td>${s.attr}</td><td class="small">${esc(s.from.join(', '))}</td><td class="n">${sg(s.total)}</td></tr>`).join('');
  return `<h1>Skills</h1><p class="lede">Trained skills add your Training (+${d.training}). Your class gives some, your lineage one more. ${q('skills')}</p>${lockbar('Your trained skills')}
  <div class="${locked()}"><div class="panel"><h2>${cls.key} skills: pick ${cls.skill_picks} ${q('classskills')}<span class="badge" style="margin-left:auto">${picks.length} / ${cls.skill_picks}</span></h2><div class="grid">${opts}</div></div>
  <div class="panel"><h2>From your lineage ${q('lskill')}</h2><p><b>${lin.key}</b> trains <b>${lin.trained}</b>.${overlap ? ' Your class already gives you that skill, so pick any other skill in its place:' : ''}</p>
  ${overlap ? `<div class="field" style="max-width:320px"><label for="f-lr">Replacement skill</label><select id="f-lr" data-act="lrep"><option value="">Choose…</option>${anyOpts(b.lineageReplace)}</select></div>` : ''}
  ${d.race.key === 'Human' ? `<div class="field" style="max-width:320px;margin-top:10px"><label for="f-hs">Adaptable: one extra skill ${q('human')}</label><select id="f-hs" data-act="hskill"><option value="">Choose…</option>${anyOpts(b.humanSkill)}</select></div>` : ''}</div></div>
  <div class="split"><div class="panel"><h2>All skills</h2><div class="scroll"><table class="t"><thead><tr><th>Skill</th><th>Uses</th><th>Trained by</th><th style="text-align:right">Total</th></tr></thead><tbody>${table}</tbody></table></div></div>
  <div class="panel"><h2>Resists ${q('resist')}</h2><table class="t"><tbody>${d.resists.map((r) => `<tr><td><span class="dot ${r.trained ? 'on' : ''}"></span><span class="${r.trained ? 'trn' : ''}">${r.attr}</span></td><td class="small">${r.trained ? 'trained by ' + cls.key : ''}</td><td class="n">${sg(r.total)}</td></tr>`).join('')}</tbody></table>
  <p class="small">Passive Perception ${d.passive} ${q('passive')}</p></div></div>${nav('attrs', 'growth')}`;
}

/* ---------- step: growth (class tree SP, lineage tree RP) ---------- */
function vGrowth() {
  const b = S.b, cls = d.cls, lin = d.lineage;
  if (!cls || !lin) return `<h1>Growth</h1><div class="panel"><p>Choose a lineage and class first.</p><button class="btn gold" data-go="who">Choose them</button></div>`;
  const sp = d.tree.spPicked, spLeft = d.sp.total - d.sp.spent;
  const ct = d.tree.classTree.map((t) => {
    const on = sp.includes(t.id);
    let lock = '';
    if (!on) {
      if (spLeft <= 0) lock = 'No Skill Points left';
      else if (t.tier === 'II') { const hasI = sp.some((id) => { const x = d.tree.classTree.find((y) => y.id === id); return x.tier === 'I' && x.path === t.path; }); if (sp.length < 2 || !hasI) lock = `Needs ${t.path} Tier I and 2 SP already spent (level 2+)`; }
    }
    return `<button class="node ${lock ? 'locked' : ''}" data-act="sp" data-v="${esc(t.id)}" aria-pressed="${on}" ${lock ? 'aria-disabled="true"' : ''}><span class="nt"><i>${t.tier}</i>${esc(t.name)}</span><span class="small">${esc(t.path)} · ${esc(t.use)}</span><span class="nd">${esc(t.text)}</span>${lock ? `<span class="why">${esc(lock)}</span>` : ''}</button>`;
  });
  const paths = [...new Set(d.tree.classTree.map((t) => t.path))];
  const rp = d.tree.rpPicked, rpLeft = d.rp.total - d.rp.spent;
  const has = (bi, t) => rp.includes(`${lin.key}:${bi}:${t}`);
  const node = (s) => {
    const on = rp.includes(s.id); let lock = '';
    if (!on) { if (rpLeft <= 0) lock = 'No Racial Points left'; else if (s.tier > 1 && !has(s.b, s.tier - 1)) lock = `Needs ${s.branch} Tier ${s.tier === 2 ? 'I' : 'II'} first`; }
    return `<button class="node ${lock ? 'locked' : ''}" data-act="rp" data-v="${esc(s.id)}" aria-pressed="${on}" ${lock ? 'aria-disabled="true"' : ''}><span class="nt"><i>${['', 'I', 'II', 'III'][s.tier]}</i>${esc(s.name)}</span><span class="nd">${esc(s.effect)}</span>${s.rule ? `<details><summary class="small">How it works</summary><span class="nd">${esc(s.rule)}</span></details>` : '<span class="small">Exact rule comes with the Tier III pass.</span>'}${lock ? `<span class="why">${esc(lock)}</span>` : ''}</button>`;
  };
  const capOn = rp.includes(lin.capstone.id);
  const capLock = !capOn && (rpLeft <= 0 || !(has(0, 3) || has(1, 3)) || rp.length < 4);
  return `<h1>Growth</h1><p class="lede">Spend your points on your class tree and your lineage tree. More points come as you level up.</p>
  ${S.saved ? `<div class="lockbar">${q('level')}<span>Your picks are kept. New points arrive when your GM raises your level. <button class="btn sm arc" data-act="levelup" ${d.level >= 4 ? 'disabled' : ''}>Preview a level-up</button></span></div>` : ''}
  <div class="panel"><h2>${cls.key} class tree ${q('sp')}<span class="badge" style="margin-left:auto">Skill Points ${d.sp.spent} / ${d.sp.total}</span></h2>
  <div class="grid c3">${paths.map((p) => `<div><div class="bname" style="font:700 15px Cinzel,serif;color:var(--gold2);text-align:center;margin-bottom:6px">${esc(p)}</div>${ct.filter((_, i) => d.tree.classTree[i].path === p).join('')}</div>`).join('')}</div>
  <p class="small" style="margin-top:10px">Tier III (${esc(cls.tree_tier3)}) opens at level 5.</p></div>
  <div class="panel"><h2>${lin.key} lineage tree ${q('rp')}<span class="badge" style="margin-left:auto">Racial Points ${d.rp.spent} / ${d.rp.total}</span></h2>
  <div class="tree"><div class="ltrait"><b>${esc(lin.trait.name)}</b><div class="small">Free trait, always on. ${esc(lin.trait.effect)}</div></div>
  <div class="branches">${[0, 1].map((bi) => `<div><div class="bname">${esc(lin.branches[bi])}</div>${[1, 2, 3].map((t) => node(lin.skills.find((s) => s.b === bi && s.tier === t))).join('')}</div>`).join('')}</div>
  <button class="node ${capLock ? 'locked' : ''}" data-act="rp" data-v="${esc(lin.capstone.id)}" aria-pressed="${capOn}" style="text-align:center"><span class="nt" style="justify-content:center"><i>★</i>${esc(lin.capstone.name)}</span><span class="nd">${esc(lin.capstone.effect)}</span>${capLock ? '<span class="why">Capstone: needs a Tier III and four other racial skills (level 9)</span>' : ''}</button></div></div>
  ${nav('skills', 'gear')}`;
}

/* ---------- step: gear ---------- */
function vGear() {
  const b = S.b, cls = d.cls;
  if (!cls) return `<h1>Gear</h1><div class="panel"><p>Choose a class first.</p><button class="btn gold" data-go="who">Choose one</button></div>`;
  const pk = D.kits.packages[cls.key];
  const altIssue = d.issues.find((i) => i.field === 'alt');
  const pkgs = pk.options.map((o) => `<button class="card" data-act="pkg" data-v="${o.id}" aria-pressed="${b.kit.pkg === o.id}"><span class="s">Package ${o.id}</span><span class="t" style="font-size:15px">${esc(o.text)}</span></button>`).join('');
  const bundles = D.kits.bundles.map((x) => { const on = b.kit.bundles.includes(x.name); const full = !on && b.kit.bundles.length >= 2;
    return `<button class="card small" data-act="bundle" data-v="${esc(x.name)}" aria-pressed="${on}" ${full ? 'disabled' : ''}><span class="t" style="font-size:15px">${esc(x.name)}</span><span class="d">${esc(x.contents)}</span></button>`; }).join('');
  const g = d.gear;
  return `<h1>Gear</h1><p class="lede">Your class armour comes with you. Pick one weapon package and two gear bundles. Everyone also gets an adventurer’s pack, a Plain Belt with a Healing Draught, and 50 gold.</p>${lockbar('Your starting gear')}
  <div class="${locked()}"><div class="panel"><h2>Weapon package ${q('package')}<span class="chip" style="margin-left:auto">Armour: ${esc(pk.armor)}</span></h2><div class="grid c3">${pkgs}</div>
  ${altIssue || (b.kit.alt && / or /.test(d.gear.pkgText)) ? `<div class="row" style="margin-top:10px">${(altIssue ? altIssue.choices : d.gear.pkgText.split(' + ').find((x) => / or /.test(x)).replace(/\*/g, '').split(' or ')).map((c) => `<button class="card small" style="flex:0 1 160px" data-act="alt" data-v="${esc(c.trim())}" aria-pressed="${b.kit.alt === c.trim()}"><span class="t" style="font-size:15px">${esc(c.trim())}</span></button>`).join('')}</div>` : ''}</div>
  <div class="panel"><h2>Gear bundles: pick 2 ${q('bundles')}<span class="badge" style="margin-left:auto">${b.kit.bundles.length} / 2</span></h2><div class="grid">${bundles}</div></div></div>
  <div class="split"><div class="panel"><h2>Attacks</h2>${d.attacks.length || d.spell ? `<table class="t"><thead><tr><th>Weapon</th><th style="text-align:right">To hit</th><th>Damage</th><th>Range</th></tr></thead><tbody>${d.attacks.map((a) => `<tr><td><b>${esc(a.name)}</b><div class="small">${esc(a.attr)}: ${esc(a.why)}</div></td><td class="n">${sg(a.bonus)}</td><td>${esc(a.damage)}</td><td>${esc(a.range)}</td></tr>`).join('')}${d.spell ? `<tr><td><b>${esc(d.spell.name)}</b><div class="small">${esc(d.spell.note)}</div></td><td class="n">${d.spell.bonus != null ? sg(d.spell.bonus) : 'DC ' + d.spell.dc}</td><td>${esc(d.spell.damage)}</td><td>${esc(d.spell.range)}</td></tr>` : ''}</tbody></table>` : '<p class="small">Pick a package to see your attacks.</p>'}
  <p class="small">Guard ${d.guard} ${q('guard')} · Ability DC ${d.dc} ${q('dc')}${d.noFocus ? ' · <b style="color:var(--ember)">no spell focus: −2 DC and Strain on spell attacks</b>' : ''}</p></div>
  <div class="panel"><h2>Belt and pack ${q('belt')}</h2><div class="chips" style="margin-bottom:8px">${[0, 1, 2].map((i) => `<span class="chip ${g.belt[i] ? 'ok' : ''}">${esc(g.belt[i] || 'empty slot')}</span>`).join('')}</div><ul class="small" style="margin:0;padding-left:18px">${g.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><p class="small">Gold: <b style="color:var(--gold2)">${g.gold}</b> ${q('gold')} · spend it in the Highmere shops.</p></div></div>
  ${nav('growth', 'portrait')}`;
}

/* ---------- step: portrait ---------- */
function lookOptions() { return d.lineage ? PP.lookOptions(AP, d.lineage) : null; }
function look() {
  const o = lookOptions(); if (!o) return {};
  o.forEach(([k, , vals]) => { if (!vals.includes(S.look[k])) S.look[k] = k === 'gender' ? S.gender : vals[0]; });
  S.gender = S.look.gender; return S.look;
}
function artBrief() {
  const accepted = S.review && S.review.features ? S.review.features.filter((f) => f.verdict === 'accepted').map((f) => f.feature) : [];
  return PP.brief(AP, { lin: d.lineage, cls: d.cls ? d.cls.key : null, name: S.b.name, look: look(), accepted });
}
function vPortrait() {
  const lin = d.lineage;
  if (!lin) return `<h1>Portrait</h1><div class="panel"><p>Choose a lineage first: your portrait follows its handbook model.</p><button class="btn gold" data-go="who">Choose one</button></div>`;
  const L = look(), opts = lookOptions(), col = linCol(lin.key);
  const fields = opts.map(([k, label, vals]) => `<div class="field" style="flex:1 1 180px"><label for="lk-${k}">${esc(label)}</label><select id="lk-${k}" data-look="${k}">${vals.map((v) => `<option ${L[k] === v ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select></div>`).join('');
  const rv = S.review;
  const pending = S.b.custom.trim() && (!rv || rv.text !== S.b.custom.trim());
  const blocked = rv && rv.text === S.b.custom.trim() && rv.features && rv.features.some((f) => f.verdict !== 'accepted');
  return `<h1>Portrait</h1><p class="lede">Shape how your adventurer looks, then have the Guild’s painter bring them to life. Looks never change your numbers. ${q('portrait')}</p>
  <div class="split"><div><div class="panel"><h2>Appearance</h2><div class="row">${fields}</div><div class="row" style="margin-top:12px"><button class="btn sm" data-act="randlook">Randomise looks</button></div>
  <div class="info" style="margin-top:12px"><p><b>Always kept for ${esc(lin.key)}:</b> ${esc(AP.traits[lin.race].standard)} ${esc(AP.lineages[lin.key].signature)}</p></div></div>
  <div class="panel"><h2>Custom request ${q('custom')}<span class="badge" style="margin-left:auto">${!S.b.custom.trim() ? 'Optional' : pending ? 'Not checked yet' : blocked ? 'Needs a change' : 'Approved'}</span></h2>
  <label for="f-custom" class="sr">What would you like to add or change?</label><textarea id="f-custom" data-bind="custom" maxlength="600" placeholder="A small notch in one ear, a white streak in the hair, an old cheek scar, a sentimental pendant…">${esc(S.b.custom)}</textarea>
  <div class="row" style="margin-top:8px"><button class="btn arc" data-act="review" ${S.b.custom.trim() ? '' : 'disabled'}>Check my request</button><span class="small" id="reviewmsg">Checked against the ${esc(lin.key)} model: species anatomy, wings, tails, faces and starter outfit stay protected.</span></div>
  <div id="verdicts">${rv && rv.text === S.b.custom.trim() ? renderVerdicts(rv) : ''}</div></div></div>
  <div><div class="panel"><h2>Your portrait</h2><div class="portrait" id="portrait">${S.portrait ? `<div class="img" style="background-image:url(${S.portrait})"></div>${S.stand ? '<div class="stand">Preview stand-in: on the site, a new painting of your adventurer appears here.</div>' : ''}` : `<div class="ph">Your portrait will appear here.<br>Pick your looks, then press <b>Paint my portrait</b>.</div>`}</div>
  <div class="row" style="margin-top:12px"><button class="btn gold" data-act="paint" ${pending || blocked ? 'disabled' : ''}>${S.portrait ? 'Paint again' : 'Paint my portrait'}</button>${pending ? '<span class="small">Check your custom request first.</span>' : blocked ? '<span class="small">Change or remove the parts that need adjusting.</span>' : '<span class="small">Takes about 20 seconds on the site.</span>'}</div>
  <details style="margin-top:12px"><summary>What the painter is told</summary><pre class="brief">${esc(artBrief())}</pre></details></div>
  <div class="panel"><h2>Handbook model</h2><div class="refs">${['Male', 'Female'].map((g) => `<figure class="${L.gender === g ? 'sel' : ''}"><div class="fig" data-crop="${lin.race}|${col}|${g}"></div><figcaption>${g}${L.gender === g ? ' · selected' : ''}</figcaption></figure>`).join('')}</div></div></div></div>
  ${nav('gear', 'story')}`;
}
function renderVerdicts(rv) {
  if (rv.error) return `<div class="verdict clarify"><b>Couldn’t check</b><div>${esc(rv.error)}</div></div>`;
  return (rv.summary ? `<p class="small" style="margin:8px 0 0">${esc(rv.summary)}</p>` : '') + rv.features.map((f) => `<div class="verdict ${esc(f.verdict)}"><b>${f.verdict === 'accepted' ? 'Approved' : f.verdict === 'adjust' ? 'Needs adjusting' : 'Needs a detail'}</b> · ${esc(f.feature)}<div class="small">${esc(f.reason)}</div>${f.suggestion ? `<div><i>Try:</i> ${esc(f.suggestion)}</div>` : ''}</div>`).join('');
}
async function runReview() {
  const text = S.b.custom.trim(); if (!text) return;
  const lin = d.lineage, msg = $('#reviewmsg'), box = $('#verdicts');
  msg.textContent = 'Checking against the ' + lin.key + ' model…';
  if (HOST) {
    if (!HOST.signedIn) { S.review = { text, error: 'Sign in with your guild account to check a custom request.' }; box.innerHTML = renderVerdicts(S.review); msg.textContent = ''; return; }
    try { S.review = { text, ...(await HOST.review({ lineage: lin.key, cls: d.cls ? d.cls.key : null, look: look(), custom: text })) }; }
    catch (e) { S.review = { text, error: e.message || 'The check didn’t come back. Try again.' }; }
    save(); render(); return;
  }
  let sample = null;
  try { sample = window.claude && window.claude.use ? await window.claude.use('sample') : null; } catch (e) { sample = null; }
  if (!sample) { S.review = { text, error: 'The live check isn’t available in this view. On the site it runs automatically when you press Check.' }; box.innerHTML = renderVerdicts(S.review); msg.textContent = ''; save(); return; }
  const prompt = PP.reviewPrompt(AP, { lin, cls: d.cls ? d.cls.key : null, text });
  try {
    let out;
    if (typeof sample.json === 'function') out = await sample.json(prompt, { modelTier: 'quick' });
    else { const r = await sample(prompt, { modelTier: 'quick' }); out = JSON.parse((r.text.match(/\{[\s\S]*\}/) || ['{}'])[0]); }
    S.review = { text, ...PP.cleanReview(out) };
  } catch (e) {
    S.review = { text, error: e && e.code === 'rate_limited' ? 'Too many checks just now. Try again in a minute.' : 'The check didn’t come back. Try again.' };
  }
  save(); render();
}
async function paint() {
  const lin = d.lineage, L = look();
  const box = $('#portrait'); box.insertAdjacentHTML('beforeend', '<div class="paint"><div><i></i>PAINTING…</div></div>');
  if (HOST) {
    if (!HOST.signedIn) { render(); dialog(`<h2>Sign in to paint</h2><p>Portraits are painted for guild members. Sign in, and your choices so far are kept.</p><a class="btn gold" target="_top" href="${esc(HOST.signInUrl || '/login/')}">Sign in</a>`); return; }
    try {
      const r = await HOST.paint(serverBuild());
      S.portrait = r.url; S.b.portrait = r.job_id; S.stand = false;
      toast(r.left_today != null ? `Painted! ${r.left_today} left today.` : 'Painted!');
    } catch (e) { toast(e.message || 'The painter couldn’t finish. Try again.'); }
    render(); return;
  }
  await new Promise((r) => setTimeout(r, 1400));
  try { S.portrait = await cutout(await crop(lin.race, linCol(lin.key), L.gender)); S.stand = true; } catch (e) { toast('The painter couldn’t finish. Try again.'); }
  render();
}

/* ---------- step: story ---------- */
function vStory() {
  const st = S.b.story, bs = D.backstory;
  const pick = (key, list, label) => `<div class="field"><label for="st-${key}">${label}</label><div class="row" style="flex-wrap:nowrap"><select id="st-${key}" data-story="${key}"><option value="">Choose or roll…</option>${list.map((x) => `<option ${st[key] === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select><button class="btn sm" data-act="roll" data-k="${key}" aria-label="Roll a d6">d6</button></div></div>`;
  return `<h1>Who are they?</h1><p class="lede">A few answers give your GM hooks to bring your story into play. Short is fine; you can change these any time.</p>
  <div class="panel"><h2>Five questions</h2>${bs.questions.map((qq, i) => `<div class="field" style="margin-bottom:12px"><label for="st-a${i}" style="text-transform:none;letter-spacing:.02em;font-size:15px">${esc(qq)}</label><textarea id="st-a${i}" data-answer="${i}" maxlength="600" rows="2">${esc(st.answers[i] || '')}</textarea></div>`).join('')}</div>
  <div class="panel"><h2>Ties and keepsakes</h2><div class="row">${pick('why', bs.why, 'Why you joined the Guild')}${pick('keepsake', bs.keepsake, 'A keepsake')}</div>
  <div class="row" style="margin-top:10px">${pick('bondt', bs.bond, 'A bond idea')}<div class="field"><label for="st-bond">Your bond with another adventurer</label><input id="st-bond" data-story="bond" maxlength="160" value="${esc(st.bond || '')}" placeholder="Owes Pip a debt she hasn’t paid back"></div></div>
  <div class="field" style="margin-top:12px"><label for="st-notes">Notes, allies, rivals and quests</label><textarea id="st-notes" data-story="notes" maxlength="1200">${esc(st.notes || '')}</textarea></div></div>
  ${nav('portrait', 'sheet', 'See my sheet')}`;
}

/* ---------- step: sheet ---------- */
function saveLabel() {
  if (S.saved) return HOST ? 'Sent to your GM' : 'Saved to your account';
  if (!HOST) return 'Save to my guild account';
  return { portrait: 'Use this portrait', level_up: 'Send level-up for approval', backstory: 'Send amendment for approval', change: 'Send changes for approval' }[S.mode] || 'Submit for GM approval';
}
function vSheet() {
  const ok = d.errors.length === 0, done = d.complete;
  return `<h1>${esc(S.b.name || 'Your adventurer')}</h1>
  <div class="toolbar"><button class="btn gold" data-act="save" ${S.saved ? 'disabled' : ''}>${saveLabel()}</button>
  <button class="btn" data-act="download">Printable sheet</button><button class="btn" data-act="clearplay">Clear table marks</button>
  ${S.saved && !HOST ? '<button class="btn sm" data-act="unsave">Undo save (preview only)</button>' : ''}
  <span class="badge ${!ok ? 'err' : done ? 'ok' : ''}">${!ok ? d.errors.length + ' rule problem' + (d.errors.length === 1 ? '' : 's') : done ? 'All checks pass' : d.todos.length + ' still to do'}</span></div>
  <p class="small">At the table, tap the sheet to track play: Health −/+, once-per-fight tokens, conditions, Last Breath bells and Recovery Dice. Stats with ${q('lock')} are set by the rules.</p>
  <div class="sheetwrap" id="sheetwrap">${SH.render(d, S.play, { portrait: S.portrait, questions: D.backstory.questions, interactive: true })}</div>`;
}
function fitSheet() {
  const wrap = $('#sheetwrap'), rec = wrap && $('.record', wrap); if (!rec) return;
  rec.style.transform = ''; rec.style.width = ''; rec.style.marginLeft = '';
  const pg = $('.page', rec), w = pg.offsetWidth + 2, avail = wrap.clientWidth - 16, s = Math.min(1, avail / w);
  rec.style.width = w + 'px'; rec.style.transform = `scale(${s})`; rec.style.marginLeft = Math.max(0, (avail - w * s) / 2) + 8 + 'px';
  wrap.style.height = rec.offsetHeight * s + 24 + 'px';
}
/* The sheet's art lives in art/; a downloaded sheet has to carry it, so inline each file as a data URL. */
const ART_CACHE = {};
async function inlineArt(html) {
  const re = /(?:[\w\/.-]*\/)?art\/[\w.-]+\.(?:webp|png|jpg|svg)/g;
  for (const n of new Set(html.match(re) || [])) {
    if (ART_CACHE[n]) continue;
    try {
      const blob = await (await fetch(n)).blob();
      ART_CACHE[n] = await new Promise((ok, no) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = no; fr.readAsDataURL(blob); });
    } catch (e) { /* leave the relative path */ }
  }
  return html.replace(re, (m) => ART_CACHE[m] || m);
}
function printableHTML() {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(S.b.name || 'Adventurer')} · Everbound sheet</title><link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Crimson+Pro:ital,wght@0,400;0,600;0,700;1,400&display=swap" rel="stylesheet"><style>body{margin:0;background:#3a3f4a;padding:20px}.hint{max-width:8.5in;margin:0 auto 12px;color:#eee;font:14px system-ui,sans-serif}@media print{.hint{display:none}body{padding:0;background:#fff}}${SH.CSS}</style></head><body><p class="hint">Print this page (Ctrl+P or ⌘P): three Letter pages, “Background graphics” on.</p>${SH.render(d, {}, { portrait: S.portrait, questions: D.backstory.questions })}</body></html>`;
}
async function download() {
  if (HOST) {
    const html = (await inlineArt(printableHTML())).replace('</body>', '<script>window.onload=function(){setTimeout(function(){window.print()},500)}<\/script></body>');
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    const w = window.open(url, '_blank');
    if (!w) { const a = document.createElement('a'); a.href = url; a.download = (S.b.name || 'Adventurer').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_') + '_Everbound_Sheet.html'; a.click(); }
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    return;
  }
  let dl = null;
  try { dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch (e) { dl = null; }
  const name = (S.b.name || 'Adventurer').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_') + '_Everbound_Sheet.html';
  if (!dl) { dialog(`<h2>Printable sheet</h2><p>Downloads aren’t available in this view. On the site, this button opens the print dialog with the three-page sheet ready.</p><button class="btn" data-close>Close</button>`); return; }
  try { await dl.save({ filename: name, data: new Blob([await inlineArt(printableHTML())], { type: 'text/html' }) }); toast('Saved ' + name + '. Open it and print: two Letter pages.'); }
  catch (e) { toast('The download was cancelled.'); }
}
function saveToAccount() {
  const res = E.check(S.b);
  if (!res.ok) { dialog(`<h2>Not saved</h2><p>The Guild’s checks found a problem:</p>${res.errors.map((x) => `<div class="issue error">${esc(x.msg)}</div>`).join('')}<button class="btn" data-close>Fix it</button>`); return; }
  if (!res.complete) { dialog(`<h2>Almost there</h2><p>Finish these first:</p>${res.todos.map((x) => `<div class="issue">${esc(x.msg)}<button class="btn sm" data-go="${x.step}" data-close>Go</button></div>`).join('')}<button class="btn" data-close>Close</button>`); return; }
  if (HOST) { submitToGM(); return; }
  S.saved = true; render();
  dialog(`<h2>Saved (preview)</h2><p>On the site, the server runs these same checks again before saving, so a sheet can only hold numbers the rules allow.</p><p class="small">From now on your race, class, attributes, skills and starting gear are locked; your story, looks and table marks stay editable, and new Skill and Racial Points arrive when your GM raises your level.</p><button class="btn gold" data-close>Done</button>`);
}

async function submitToGM() {
  if (!HOST.signedIn) { dialog(`<h2>Sign in to submit</h2><p>Anyone can build and print. To make this your official adventurer, sign in with your guild account; your choices so far are kept.</p><a class="btn gold" target="_top" href="${esc(HOST.signInUrl || '/login/')}">Sign in</a>`); return; }
  if (S.mode === 'portrait') {
    if (!S.b.portrait || S.stand) { toast('Paint a portrait first.'); return; }
    try { await HOST.choose(S.b.portrait); dialog(`<h2>Portrait updated</h2><p>Your new portrait is on your official sheet.</p><a class="btn gold" target="_top" href="${esc(HOST.doneUrl || '/portal/character/')}">Back to my character</a>`); }
    catch (e) { toast(e.message); }
    return;
  }
  if (S.official && JSON.stringify(serverBuild()) === S.official) { toast('Nothing has changed yet.'); return; }
  const kind = { new: HOST.character ? 'rebuild' : 'new', rebuild: 'rebuild', change: 'change', level_up: 'level_up', backstory: 'backstory' }[S.mode] || 'new';
  try {
    await HOST.submit(serverBuild(), kind);
    S.saved = true; render();
    dialog(`<h2>Sent to your GM</h2><p>The Guild’s server checked every rule. A Game Master will look it over and approve it; you’ll get a notification when it’s official.</p><p class="small">Until then your sheet can still be printed. To change something, withdraw the request from your character page and submit again.</p><a class="btn gold" target="_top" href="${esc(HOST.doneUrl || '/portal/character/')}">Go to my character</a>`);
  } catch (e) { dialog(`<h2>Not sent</h2><div class="issue error">${esc(e.message)}</div><button class="btn" data-close>Close</button>`); }
}

/* ---------- random adventurer (for trying the builder) ---------- */
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
function randomAdventurer() {
  const b = R.blankBuild(); const race = pickOne(D.races), lin = pickOne(D.lineages.filter((l) => l.race === race.key)), cls = pickOne(D.classes);
  const first = pickOne(['Ash', 'Bryn', 'Cael', 'Dara', 'Ember', 'Fen', 'Garrick', 'Hesper', 'Iri', 'Jory', 'Kesh', 'Lio', 'Maren', 'Nyx', 'Oren', 'Pell', 'Quill', 'Rook', 'Sabe', 'Tamsin', 'Vale', 'Wren']);
  const last = pickOne(['Ashby', 'Brightwater', 'Coldridge', 'Dunmore', 'Emberfall', 'Fairwind', 'Greystone', 'Hollowell', 'Ironbark', 'Marsh', 'Oakhart', 'Riverstone', 'Thorne', 'Underhill']);
  Object.assign(b, { name: first + ' ' + last, player: S.b.player, race: race.key, lineage: lin.key, cls: cls.key });
  b.points = Object.fromEntries(ATTRS.map((a) => [a, SUGGEST[cls.key][a] || 0]));
  if (race.attr === 'any') b.humanBonus = pickOne(ATTRS.filter((a) => a !== cls.primary));
  let t = E.derive(b);
  ['race', 'cls'].forEach((k) => { const i = t.issues.find((x) => x.field === 'redirect-' + k); if (i) { b.redirect[k] = ATTRS.filter((a) => a !== i.attr).sort((x, y) => t.A[x] - t.A[y])[0]; t = E.derive(b); } });
  b.classSkills = [...cls.skill_options].sort(() => Math.random() - 0.5).slice(0, cls.skill_picks);
  t = E.derive(b);
  if (t.issues.some((x) => x.field === 'lineageReplace')) b.lineageReplace = D.skills.find((s) => !t.skills.find((y) => y.key === s.key).trained).key;
  t = E.derive(b);
  if (race.key === 'Human') b.humanSkill = pickOne(D.skills.filter((s) => !t.skills.find((y) => y.key === s.key).trained)).key;
  const pk = pickOne(D.kits.packages[cls.key].options); b.kit = { pkg: pk.id, alt: / or /.test(pk.text) ? pk.text.split(' + ').find((x) => / or /.test(x)).replace(/\*/g, '').split(' or ')[0].trim() : null, bundles: [...D.kits.bundles].sort(() => Math.random() - 0.5).slice(0, 2).map((x) => x.name) };
  const tierI = cls.tree.filter((x) => x.tier === 'I'); b.sp = [...tierI].sort(() => Math.random() - 0.5).slice(0, 2).map((x) => cls.key + ':' + x.name);
  b.rp = [lin.key + ':' + pickOne([0, 1]) + ':1'];
  b.story = { answers: ['', '', '', '', ''], why: pickOne(D.backstory.why), keepsake: pickOne(D.backstory.keepsake), bond: '', notes: '' };
  S.b = b; S.look = {}; S.review = null; S.portrait = null; S.saved = false; S.play = {};
  S.gender = pickOne(['Male', 'Female']);
  render();
}

/* ---------- small UI helpers ---------- */
let popEl = null;
function closePop() { if (popEl) { popEl.remove(); popEl = null; } }
function showPop(btn, title, text) {
  closePop(); popEl = document.createElement('div'); popEl.className = 'pop'; popEl.setAttribute('role', 'tooltip');
  const bt = document.createElement('b'); bt.textContent = title; const p = document.createElement('div'); p.textContent = text; popEl.append(bt, p);
  document.body.appendChild(popEl);
  const r = btn.getBoundingClientRect(), pw = popEl.offsetWidth, ph = popEl.offsetHeight;
  let x = Math.min(window.innerWidth - pw - 10, Math.max(10, r.left - pw / 2 + 10)), y = r.bottom + 8; if (y + ph > window.innerHeight - 10) y = r.top - ph - 8;
  popEl.style.left = x + 'px'; popEl.style.top = y + 'px';
}
function toast(msg) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 3800); }
function dialog(html) { const dl = $('#dlg'); dl.innerHTML = html; try { dl.showModal(); } catch (e) { dl.setAttribute('open', ''); } }

/* ---------- events ---------- */
function toggle(list, v, max) { const i = list.indexOf(v); if (i >= 0) list.splice(i, 1); else if (list.length < max) list.push(v); }
document.addEventListener('click', (ev) => {
  const t = ev.target;
  const help = t.closest('.q');
  if (help) { ev.preventDefault(); ev.stopPropagation(); if (help.dataset.help) showPop(help, ...HELP[help.dataset.help]); else { const [a, b] = help.dataset.helptext.split('|'); showPop(help, a, b); } return; }
  closePop();
  if (t.closest('[data-close]')) $('#dlg').close();
  const go = t.closest('[data-go]');
  if (go) { S.step = go.dataset.go; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  const a = t.closest('[data-act]'); if (!a || a.disabled || a.getAttribute('aria-disabled') === 'true' || a.tagName === 'SELECT') {
    const rec = t.closest('.record'); if (rec) sheetClick(t); return;
  }
  const b = S.b, v = a.dataset.v;
  switch (a.dataset.act) {
    case 'race': if (b.race !== v) { b.race = v; b.lineage = null; b.rp = []; b.humanBonus = null; b.humanSkill = null; b.lineageReplace = null; b.redirect = { race: null, cls: null }; S.look = {}; S.portrait = null; S.review = null; } break;
    case 'lineage': if (b.lineage !== v) { b.lineage = v; b.rp = []; b.lineageReplace = null; S.look = {}; S.portrait = null; S.review = null; } break;
    case 'cls': if (b.cls !== v) { b.cls = v; b.classSkills = []; b.sp = []; b.kit = { pkg: null, alt: null, bundles: b.kit.bundles }; b.redirect = { race: null, cls: null }; b.lineageReplace = null; } break;
    case 'gender': S.gender = S.gender === 'Male' ? 'Female' : 'Male'; S.look.gender = S.gender; break;
    case 'pt': { const at = a.dataset.a, dd = +a.dataset.d; b.points[at] = Math.max(-1, Math.min(D.core.max_before, b.points[at] + dd)); b.redirect = { race: null, cls: null }; break; }
    case 'suggest': b.points = Object.fromEntries(ATTRS.map((x) => [x, SUGGEST[b.cls][x] || 0])); b.redirect = { race: null, cls: null }; break;
    case 'clearpts': b.points = Object.fromEntries(ATTRS.map((x) => [x, 0])); b.redirect = { race: null, cls: null }; break;
    case 'cskill': toggle(b.classSkills, v, d.cls.skill_picks); b.lineageReplace = null; break;
    case 'sp': toggle(b.sp, v, 99); break;
    case 'rp': toggle(b.rp, v, 99); break;
    case 'pkg': b.kit.pkg = v; b.kit.alt = null; break;
    case 'alt': b.kit.alt = v; break;
    case 'bundle': toggle(b.kit.bundles, v, 2); break;
    case 'randlook': lookOptions().forEach(([k, , vals]) => { S.look[k] = pickOne(vals); }); S.gender = S.look.gender; break;
    case 'review': runReview(); return;
    case 'paint': paint(); return;
    case 'roll': { const key = a.dataset.k, list = key === 'bondt' ? D.backstory.bond : D.backstory[key]; const r = Math.floor(Math.random() * 6); if (key === 'bondt') { b.story.bond = list[r]; } else b.story[key] = list[r]; toast('You rolled ' + (r + 1) + '.'); break; }
    case 'random': randomAdventurer(); return;
    case 'save': saveToAccount(); return;
    case 'unsave': S.saved = false; S.b.level = 1; S.b.sp = S.b.sp.slice(0, 2); break;
    case 'levelup': b.level = Math.min(4, (b.level || 1) + 1); S.play.xp = [0, 0, 300, 900, 1800][b.level]; toast('Preview: your GM raised you to level ' + b.level + '. New points are ready to spend.'); break;
    case 'download': download(); return;
    case 'clearplay': S.play = {}; break;
    default: return;
  }
  render();
});
function sheetClick(t) {
  const P = S.play; const btn = t.closest('button'); if (!btn) return;
  if (btn.dataset.token != null) { P.tokens = P.tokens || {}; P.tokens[btn.dataset.token] = !P.tokens[btn.dataset.token]; }
  else if (btn.dataset.cond) { const s = new Set(P.conditions || []); s.has(btn.dataset.cond) ? s.delete(btn.dataset.cond) : s.add(btn.dataset.cond); P.conditions = [...s]; }
  else if (btn.dataset.lb) { const [k, i] = btn.dataset.lb.split(':'); P.lastBreath = P.lastBreath || { s: 0, f: 0 }; P.lastBreath[k] = P.lastBreath[k] === +i + 1 ? +i : +i + 1; }
  else if (btn.dataset.pip) { const [k, i] = btn.dataset.pip.split(':'); P[k] = (P[k] || 0) === +i + 1 ? +i : +i + 1; }
  else if (btn.dataset.hp) { const cur = P.hp == null ? d.hp : P.hp; P.hp = Math.max(0, Math.min(d.hp, cur + +btn.dataset.hp)); }
  else return;
  render();
}
document.addEventListener('change', (ev) => {
  const t = ev.target, b = S.b;
  if (t.dataset.look) { S.look[t.dataset.look] = t.value; if (t.dataset.look === 'gender') S.gender = t.value; render(); return; }
  if (t.dataset.story) { if (t.dataset.story === 'bondt') b.story.bond = t.value; else b.story[t.dataset.story] = t.value; render(); return; }
  switch (t.dataset.act) {
    case 'humanbonus': b.humanBonus = t.value || null; b.redirect = { race: null, cls: null }; break;
    case 'redirect': b.redirect[t.dataset.k] = t.value || null; break;
    case 'lrep': b.lineageReplace = t.value || null; break;
    case 'hskill': b.humanSkill = t.value || null; break;
    default: return;
  }
  render();
});
document.addEventListener('input', (ev) => {
  const t = ev.target, b = S.b;
  if (t.dataset.bind) { b[t.dataset.bind] = t.value; if (t.dataset.bind === 'custom') { const btn = $('[data-act=review]'); if (btn) btn.disabled = !t.value.trim(); } refresh(); }
  else if (t.dataset.answer != null) { b.story.answers[+t.dataset.answer] = t.value; save(); renderSteps(); }
  else if (t.dataset.story && t.tagName !== 'SELECT') { b.story[t.dataset.story] = t.value; save(); }
});
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') closePop(); });
window.addEventListener('resize', () => { if (S && S.step === 'sheet') fitSheet(); });

/* ---------- boot ---------- */
{ const st = document.createElement('style'); st.textContent = SH.CSS; document.head.appendChild(st); }
if (HOST && HOST.homeUrl) {
  const brand = document.querySelector('.brand');
  if (brand) brand.insertAdjacentHTML('afterend', `<a class="homelink" target="_top" href="${esc(HOST.homeUrl)}">← Guild site</a>`);
}
Promise.all([fetch(BASE + 'rules-data.json').then((r) => r.json()), fetch(BASE + 'appearance-data.json').then((r) => r.json())]).then(async ([data, ap]) => {
  D = data; AP = ap; E = R.create(D); S = await startState(); render();
}).catch(() => { $('#stage').innerHTML = '<div class="panel"><h2>Couldn’t load the Guild’s records</h2><p>Reload the page to try again.</p></div>'; });
}
