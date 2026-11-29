/* Everbound rules engine: derives every number on the character sheet and checks every choice.
   Pure JavaScript, no DOM. The builder runs it in the browser for instant feedback; the site's server
   function runs the same file before saving, so a sheet can never hold numbers the rules don't allow.
   Data comes from rules-data.json (generated from the rules documents by extract_rules_data.py). */
(function (root) {
  'use strict';
  const ATTRS = ['Might', 'Grace', 'Vigor', 'Wits', 'Insight', 'Presence'];
  const ITEM_ALIASES = { 'Throwing Knives': 'Throwing Knives (set of 3)', 'Daggers': 'Dagger', 'Staff': 'Quarterstaff' };
  const FOCUS_ALIASES = { 'Lute': 'Lute, Flute or Drum', 'Drum': 'Lute, Flute or Drum', 'Flute': 'Lute, Flute or Drum' };
  const SPELLS = {
    Arcanist: { name: 'Weavebolt', kind: 'attack', die: '1d8', range: 12, note: 'Pick fire, frost, lightning or force on a hit' },
    Luminary: { name: 'Radiant Hand', kind: 'attack', die: '1d8', range: 6, note: 'Or give an ally Shielded (+2 Guard)' },
    Resonant: { name: 'Harmonic Cue', kind: 'resist', die: '1d6', range: 6, note: 'Target Resists (Presence) vs your DC; sonic, dice only' },
  };

  function blankBuild() {
    return {
      v: 1, name: '', player: '', race: null, lineage: null, cls: null, level: 1,
      humanBonus: null, points: Object.fromEntries(ATTRS.map((a) => [a, 0])), redirect: { race: null, cls: null },
      classSkills: [], lineageReplace: null, humanSkill: null,
      kit: { pkg: null, alt: null, bundles: [] }, sp: [], rp: [],
      look: {}, custom: '', story: { answers: ['', '', '', '', ''], bond: '', why: '', keepsake: '', notes: '' }, portrait: null,
    };
  }

  const sgn = (n) => (n >= 0 ? '+' : '−') + Math.abs(n);

  function create(data) {
    const byKey = (arr) => Object.fromEntries(arr.map((x) => [x.key, x]));
    const RACES = byKey(data.races), LINEAGES = byKey(data.lineages), CLASSES = byKey(data.classes), SKILLS = byKey(data.skills);
    const LEVEL = (n) => data.levels.find((l) => l.level === n) || data.levels[0];

    /* ---------- attributes ---------- */
    function attributeBlock(b) {
      const race = RACES[b.race], cls = CLASSES[b.cls], issues = [];
      const base = Object.fromEntries(ATTRS.map((a) => [a, Number(b.points?.[a] || 0)]));
      const lowered = ATTRS.filter((a) => base[a] < 0);
      ATTRS.forEach((a) => {
        if (!Number.isInteger(base[a]) || base[a] < -1 || base[a] > data.core.max_before)
          issues.push({ step: 'attrs', field: a, sev: 'error', msg: `${a} must be between −1 and +${data.core.max_before} before bonuses.` });
      });
      if (lowered.length > 1) issues.push({ step: 'attrs', field: lowered[1], sev: 'error', msg: 'Only one attribute can be lowered to −1.' });
      const spent = ATTRS.reduce((s, a) => s + base[a], 0);
      const left = data.core.points - spent;
      if (left > 0) issues.push({ step: 'attrs', field: 'points', sev: 'todo', msg: `${left} attribute point${left === 1 ? '' : 's'} left to spend.` });
      if (left < 0) issues.push({ step: 'attrs', field: 'points', sev: 'error', msg: `You spent ${-left} point${left === -1 ? '' : 's'} too many.` });

      const final = { ...base }, src = Object.fromEntries(ATTRS.map((a) => [a, []]));
      const give = (who, attr, redirectKey) => {
        if (!attr) return;
        let target = attr;
        if (final[attr] + 1 > data.core.max_after) {
          const r = b.redirect?.[redirectKey];
          if (!r || r === attr || !ATTRS.includes(r) || final[r] + 1 > data.core.max_after) {
            issues.push({ step: 'attrs', field: 'redirect-' + redirectKey, sev: r ? 'error' : 'todo',
              msg: `Your ${who} bonus would push ${attr} past +${data.core.max_after}. Choose another attribute for it.`, attr });
            return;
          }
          target = r;
        }
        final[target] += 1; src[target].push(who);
      };
      if (race) {
        const rAttr = race.attr === 'any' ? b.humanBonus : race.attr;
        if (race.attr === 'any' && !ATTRS.includes(b.humanBonus))
          issues.push({ step: 'attrs', field: 'humanBonus', sev: 'todo', msg: 'Humans choose which attribute gets their +1.' });
        give(race.key, ATTRS.includes(rAttr) ? rAttr : null, 'race');
      }
      if (cls) give(cls.key, cls.primary, 'cls');
      // levels 4 and 8: +1 to one attribute (max +5); the GM-approved level-up records them in b.asi
      (b.asi || []).forEach((a, i) => { if (ATTRS.includes(a) && final[a] < 5) { final[a] += 1; src[a].push('Level ' + (i ? 8 : 4)); } });
      return { base, final, src, spent, left, issues };
    }

    /* ---------- skills and resists ---------- */
    function skillBlock(b, A, T) {
      const issues = [], race = RACES[b.race], lin = LINEAGES[b.lineage], cls = CLASSES[b.cls];
      const sources = Object.fromEntries(data.skills.map((s) => [s.key, []]));
      const picks = (b.classSkills || []).filter((s) => cls && cls.skill_options.includes(s));
      if (cls) {
        if (new Set(b.classSkills || []).size !== (b.classSkills || []).length) issues.push({ step: 'skills', field: 'classSkills', sev: 'error', msg: 'Each class skill can be picked once.' });
        if ((b.classSkills || []).some((s) => !cls.skill_options.includes(s))) issues.push({ step: 'skills', field: 'classSkills', sev: 'error', msg: `${cls.key}s pick from: ${cls.skill_options.join(', ')}.` });
        if (picks.length < cls.skill_picks) issues.push({ step: 'skills', field: 'classSkills', sev: 'todo', msg: `Pick ${cls.skill_picks - picks.length} more class skill${cls.skill_picks - picks.length === 1 ? '' : 's'} (${cls.skill_picks} in all).` });
        if (picks.length > cls.skill_picks) issues.push({ step: 'skills', field: 'classSkills', sev: 'error', msg: `${cls.key}s pick exactly ${cls.skill_picks} class skills.` });
        picks.slice(0, cls.skill_picks).forEach((s) => sources[s].push(cls.key));
      }
      if (lin) {
        if (sources[lin.trained].length) {
          // EB-01 §5: if the lineage skill is one you already have from your class, pick any other skill instead
          const r = b.lineageReplace;
          if (!r) issues.push({ step: 'skills', field: 'lineageReplace', sev: 'todo', msg: `Your class already trains ${lin.trained}, so ${lin.key} lets you pick any other skill instead.` });
          else if (!SKILLS[r] || sources[r].length) issues.push({ step: 'skills', field: 'lineageReplace', sev: 'error', msg: 'Pick a skill you are not already trained in.' });
          else sources[r].push(lin.key + ' (in place of ' + lin.trained + ')');
        } else sources[lin.trained].push(lin.key);
      }
      if (race && race.key === 'Human') {
        const h = b.humanSkill;
        if (!h) issues.push({ step: 'skills', field: 'humanSkill', sev: 'todo', msg: 'Humans are Adaptable: pick one extra trained skill.' });
        else if (!SKILLS[h] || sources[h].length) issues.push({ step: 'skills', field: 'humanSkill', sev: 'error', msg: 'Pick a skill you are not already trained in.' });
        else sources[h].push('Human (Adaptable)');
      }
      const skills = data.skills.map((s) => {
        const trained = sources[s.key].length > 0;
        return { key: s.key, attr: s.attr, use: s.use, trained, from: sources[s.key], total: A[s.attr] + (trained ? T : 0) };
      });
      const resists = ATTRS.map((a) => {
        const trained = !!cls && cls.resists.includes(a);
        return { attr: a, trained, total: A[a] + (trained ? T : 0) };
      });
      return { skills, resists, issues };
    }

    /* ---------- gear ---------- */
    function gearBlock(b) {
      const cls = CLASSES[b.cls], issues = [];
      const out = { armor: null, weapons: [], shield: null, focus: null, items: [], belt: [], gold: data.core.starting_gold, pkgText: '' };
      if (!cls) return { ...out, issues };
      const pk = data.kits.packages[cls.key];
      out.armor = data.armor[pk.armor] ? { ...data.armor[pk.armor], rarity: 'Common' } : { name: pk.armor, type: cls.armor, rarity: 'Common' };
      const opt = pk.options.find((o) => o.id === b.kit?.pkg);
      if (!opt) issues.push({ step: 'gear', field: 'pkg', sev: 'todo', msg: 'Choose a weapon package.' });
      else {
        out.pkgText = opt.text;
        opt.text.split(' + ').forEach((raw) => {
          let name = raw.trim(), qty = 1;
          const m = name.match(/^(\d+) (.+)$/); if (m) { qty = +m[1]; name = m[2]; }
          if (/ or /.test(name)) {
            const choices = name.split(' or ').map((x) => x.trim());
            if (!choices.includes(b.kit.alt)) { issues.push({ step: 'gear', field: 'alt', sev: 'todo', msg: `Choose ${choices.join(' or ')}.`, choices }); return; }
            name = b.kit.alt;
          }
          const focusName = FOCUS_ALIASES[name] || name;
          if (data.foci[focusName]) out.focus = { ...data.foci[focusName], label: name, rarity: 'Common' };
          if (data.shields[name]) { out.shield = { ...data.shields[name], rarity: 'Common' }; return; }
          const wName = ITEM_ALIASES[name] || name;
          if (data.weapons[wName]) out.weapons.push({ ...data.weapons[wName], label: qty > 1 ? `${qty} ${name}` : name, qty, rarity: 'Common' });
        });
      }
      const bundles = b.kit?.bundles || [];
      const known = data.kits.bundles.map((x) => x.name);
      if (new Set(bundles).size !== bundles.length || bundles.some((x) => !known.includes(x))) issues.push({ step: 'gear', field: 'bundles', sev: 'error', msg: 'Pick two different gear bundles.' });
      if (bundles.length < 2) issues.push({ step: 'gear', field: 'bundles', sev: 'todo', msg: `Pick ${2 - bundles.length} more gear bundle${bundles.length === 1 ? '' : 's'}.` });
      if (bundles.length > 2) issues.push({ step: 'gear', field: 'bundles', sev: 'error', msg: 'Pick exactly two gear bundles.' });
      out.belt.push('Healing Draught');
      bundles.slice(0, 2).forEach((bn) => {
        const bd = data.kits.bundles.find((x) => x.name === bn); if (!bd) return;
        bd.contents.split(',').map((x) => x.trim()).forEach((it) => {
          if (/Healing Draught/.test(it)) out.belt.push('Healing Draught'); else out.items.push(it);
        });
      });
      out.items.unshift('Adventurer’s pack (rope, tinderbox, torches, waterskin, rations)');
      return { ...out, issues };
    }

    /* ---------- progression picks: class tree (SP) and racial tree (RP) ---------- */
    function treeBlock(b, lvl) {
      const issues = [], cls = CLASSES[b.cls], lin = LINEAGES[b.lineage];
      const classTree = cls ? cls.tree.map((t) => ({ ...t, id: `${cls.key}:${t.name}` })) : [];
      const spPicked = (b.sp || []).filter((id) => classTree.some((t) => t.id === id));
      if ((b.sp || []).length !== spPicked.length) issues.push({ step: 'growth', field: 'sp', sev: 'error', msg: 'A class skill you picked belongs to a different class.' });
      // EB-01 / Ability Bar cards: buy a path's tiers in order; Tier II needs 2 SP already spent in the class tree
      spPicked.forEach((id) => {
        const t = classTree.find((x) => x.id === id);
        if (t.tier === 'II') {
          const before = spPicked.length - 1;
          const hasI = spPicked.some((o) => { const x = classTree.find((y) => y.id === o); return x.tier === 'I' && x.path === t.path; });
          if (before < 2 || !hasI) issues.push({ step: 'growth', field: 'sp', sev: 'error', msg: `${t.name} (Tier II) needs ${t.path} Tier I and 2 SP already spent in your class tree.` });
        }
      });
      if (spPicked.length > lvl.sp) issues.push({ step: 'growth', field: 'sp', sev: 'error', msg: `You have ${lvl.sp} Skill Points at level ${lvl.level}.` });
      if (spPicked.length < lvl.sp) issues.push({ step: 'growth', field: 'sp', sev: 'todo', msg: `${lvl.sp - spPicked.length} Skill Point${lvl.sp - spPicked.length === 1 ? '' : 's'} to spend on your class tree.` });

      const racial = lin ? lin.skills : [];
      const rpPicked = (b.rp || []).filter((id) => racial.some((s) => s.id === id) || (lin && id === lin.capstone.id));
      if ((b.rp || []).length !== rpPicked.length) issues.push({ step: 'growth', field: 'rp', sev: 'error', msg: 'A racial skill you picked belongs to a different lineage.' });
      const has = (bi, tier) => rpPicked.includes(`${b.lineage}:${bi}:${tier}`);
      rpPicked.forEach((id) => {
        if (lin && id === lin.capstone.id) {
          const t3 = has(0, 3) || has(1, 3);
          if (!t3 || rpPicked.length < 5) issues.push({ step: 'growth', field: 'rp', sev: 'error', msg: `${lin.capstone.name} needs a Tier III and four other racial skills first.` });
          return;
        }
        const s = racial.find((x) => x.id === id);
        if (s.tier > 1 && !has(s.b, s.tier - 1)) issues.push({ step: 'growth', field: 'rp', sev: 'error', msg: `${s.name} needs ${s.branch} Tier ${s.tier === 2 ? 'I' : 'II'} first.` });
      });
      if (rpPicked.length > lvl.rp) issues.push({ step: 'growth', field: 'rp', sev: 'error', msg: `You have ${lvl.rp} Racial Point${lvl.rp === 1 ? '' : 's'} at level ${lvl.level}.` });
      if (lin && rpPicked.length < lvl.rp) issues.push({ step: 'growth', field: 'rp', sev: 'todo', msg: `${lvl.rp - rpPicked.length} Racial Point${lvl.rp - rpPicked.length === 1 ? '' : 's'} to spend on your lineage tree.` });
      return { classTree, spPicked, rpPicked, issues };
    }

    /* ---------- everything ---------- */
    function derive(b) {
      b = b || blankBuild();
      const race = RACES[b.race] || null, lin = LINEAGES[b.lineage] || null, cls = CLASSES[b.cls] || null;
      const issues = [];
      const name = String(b.name || '').trim();
      if (name.length < 2) issues.push({ step: 'who', field: 'name', sev: 'todo', msg: 'Give your adventurer a name (2–40 letters).' });
      if (name.length > 40) issues.push({ step: 'who', field: 'name', sev: 'error', msg: 'Names are 40 letters at most.' });
      if (!race) issues.push({ step: 'who', field: 'race', sev: 'todo', msg: 'Choose a race.' });
      if (!lin) issues.push({ step: 'who', field: 'lineage', sev: 'todo', msg: 'Choose a lineage.' });
      else if (race && lin.race !== race.key) issues.push({ step: 'who', field: 'lineage', sev: 'error', msg: `${lin.key} is a ${lin.race} lineage.` });
      if (!cls) issues.push({ step: 'who', field: 'cls', sev: 'todo', msg: 'Choose a class.' });
      const level = Math.max(1, Math.min(10, Number(b.level) || 1)), lvl = LEVEL(level), T = lvl.training;

      const ab = attributeBlock(b); issues.push(...ab.issues);
      const A = ab.final;
      const sk = skillBlock(b, A, T); issues.push(...sk.issues);
      const gear = gearBlock(b); issues.push(...gear.issues);
      const tree = treeBlock(b, lvl); issues.push(...tree.issues);

      // HP (EB-01 §6): 10 + race + class + Vigor; each level after adds class HP per level + Vigor (min +1)
      const hpParts = [['Base', data.core.base_hp], [race ? race.key : 'Race', race ? race.hp : 0], [cls ? cls.key : 'Class', cls ? cls.hp : 0], ['Vigor', A.Vigor]];
      let hp = hpParts.reduce((s, p) => s + p[1], 0);
      if (cls && level > 1) { const per = Math.max(1, cls.hp_per_level + A.Vigor); hp += per * (level - 1); hpParts.push([`Levels 2–${level}`, per * (level - 1)]); }
      // Guard: class base + Grace (some classes cap it) + shield
      let graceG = A.Grace; if (cls && cls.guard_grace_max != null) graceG = Math.min(graceG, cls.guard_grace_max);
      const shieldG = gear.shield ? gear.shield.guard : 0;
      const guard = cls ? cls.guard_base + graceG + shieldG : null;
      const guardParts = cls ? [[`${cls.key} ${cls.armor.toLowerCase()} armour`, cls.guard_base], ['Grace' + (cls.guard_grace_max != null && A.Grace > cls.guard_grace_max ? ` (max +${cls.guard_grace_max})` : ''), graceG]].concat(shieldG ? [[gear.shield.name, shieldG]] : []) : [];
      const move = race ? race.move - (gear.shield && gear.shield.name === 'Tower Shield' ? 1 : 0) : null;
      // Ability DC = 8 + Training + power attribute; a caster without a focus takes −2
      const power = cls ? cls.power : null;
      const caster = !!(cls && SPELLS[cls.key]);
      const noFocus = caster && !gear.focus;
      const dc = cls ? data.core.dc_base + T + A[power] - (noFocus ? 2 : 0) : null;
      const dcParts = cls ? [['Base', data.core.dc_base], ['Training', T], [power, A[power]]].concat(noFocus ? [['No focus', -2]] : []) : [];
      const perception = sk.skills.find((s) => s.key === 'Perception');
      const attacks = gear.weapons.map((w) => {
        let attr = 'Might', why = 'melee';
        if (w.ranged) { attr = 'Grace'; why = 'ranged weapons always use Grace'; }
        if (w.easy_aim) { attr = A.Wits > A.Grace ? 'Wits' : 'Grace'; why = 'easy aim: Grace or Wits'; }
        else if (!w.ranged && w.light) { attr = A.Grace > A.Might ? 'Grace' : 'Might'; why = 'light: Might or Grace'; }
        const bonus = A[attr] + T;
        return { name: w.label || w.name, attr, why, bonus, damage: `${w.die}${sgn(A[attr])}`, range: w.range ? `range ${w.range}` : w.thrown ? `thrown ${w.thrown}` : 'reach 1', tags: w.tags };
      });
      let spell = null;
      if (cls && SPELLS[cls.key]) {
        const sp = SPELLS[cls.key];
        spell = sp.kind === 'attack'
          ? { name: sp.name, bonus: A[power] + T - 0, strain: noFocus, damage: `${sp.die}${sgn(A[power])}`, range: `range ${sp.range}`, note: sp.note }
          : { name: sp.name, dc, damage: sp.die, range: `range ${sp.range}`, note: sp.note };
      }
      // Ability Bar: four class abilities + bought class-tree skills + lineage trait + bought racial skills
      const bar = cls ? cls.bar.map((x) => ({ ...x, source: cls.key })) : [];
      tree.spPicked.forEach((id) => { const t = tree.classTree.find((x) => x.id === id); bar.push({ slot: `Tier ${t.tier} · ${t.path}`, freq: t.use, name: t.name, text: t.text, source: 'Class tree' }); });
      const racialBought = lin ? tree.rpPicked.map((id) => (id === lin.capstone.id ? { ...lin.capstone, tier: 'Capstone' } : lin.skills.find((s) => s.id === id))) : [];
      return {
        build: b, race, lineage: lin, cls, level, lvl, training: T,
        attrs: ab, A, skills: sk.skills, resists: sk.resists,
        hp, hpParts, guard, guardParts, move, init: A.Grace, dc, dcParts, power, caster, noFocus,
        passive: perception ? 10 + perception.total : 10,
        recovery: cls ? { n: level, die: cls.recovery_die } : null,
        gear, attacks, spell, bar, tree, racialBought,
        sp: { total: lvl.sp, spent: tree.spPicked.length }, rp: { total: lvl.rp, spent: tree.rpPicked.length },
        issues, errors: issues.filter((i) => i.sev === 'error'), todos: issues.filter((i) => i.sev === 'todo'),
        complete: issues.length === 0,
      };
    }

    /* The server calls this before saving. It never trusts numbers sent by the browser: it re-derives them. */
    function check(b) {
      const d = derive(b);
      return { ok: d.errors.length === 0, complete: d.complete, errors: d.errors, todos: d.todos,
        sheet: d.errors.length ? null : { hp: d.hp, guard: d.guard, move: d.move, init: d.init, dc: d.dc, training: d.training, attributes: d.A } };
    }

    return { ATTRS, SPELLS, derive, check, blankBuild, sgn, races: data.races, lineages: data.lineages, classes: data.classes, data };
  }

  const api = { create, blankBuild, ATTRS, sgn };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.EverboundRules = api;
})(typeof self !== 'undefined' ? self : this);
