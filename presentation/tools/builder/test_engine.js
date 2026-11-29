const R=require('/home/claude/cb/pub/rules-engine.js'); const data=require('/home/claude/cb/pub/rules-data.json');
const E=R.create(data); let fails=0;
const eq=(label,got,exp)=>{const ok=JSON.stringify(got)===JSON.stringify(exp); if(!ok)fails++; console.log((ok?'ok  ':'FAIL')+' '+label+': '+JSON.stringify(got)+(ok?'':' expected '+JSON.stringify(exp)));};
// 1. Mara: Riverfoot Halfling Wildstrider, Grace 2, Insight 2, Vigor 1, Wits 1; package A (Hunting Bow + Short Sword)
let b=R.blankBuild(); Object.assign(b,{name:'Mara',race:'Halfling',lineage:'Riverfoot',cls:'Wildstrider'});
b.points={Might:0,Grace:2,Vigor:1,Wits:1,Insight:2,Presence:0}; b.classSkills=['Survival','Perception','Stealth'];
b.kit={pkg:'A',alt:null,bundles:['Explorer','Scout']}; b.sp=['Wildstrider:'+data.classes[1].tree[0].name,'Wildstrider:'+data.classes[1].tree[1].name]; b.rp=['Riverfoot:0:1'];
let d=E.derive(b);
eq('Mara Grace',d.A.Grace,4); eq('Mara HP',d.hp,22); eq('Mara Guard',d.guard,16); eq('Mara move',d.move,5); eq('Mara DC',d.dc,14);
eq('Mara bow',[d.attacks[0].name,d.attacks[0].bonus,d.attacks[0].damage],['Hunting Bow',6,'d8+4']);
eq('Mara Acrobatics (lineage)',d.skills.find(s=>s.key==='Acrobatics').total,6);
eq('Mara Grace resist',d.resists.find(r=>r.attr==='Grace').total,6); eq('Mara Vigor resist',d.resists.find(r=>r.attr==='Vigor').total,1);
eq('Mara issues',d.issues.map(i=>i.msg),[]);
// 2. Dwarf Vanguard example from EB-01: Vigor +2 → 10+4+12+2 = 28
b=R.blankBuild(); Object.assign(b,{name:'Brakka',race:'Dwarf',lineage:'Mountain Dwarf',cls:'Vanguard'}); b.points={Might:3,Grace:1,Vigor:1,Wits:0,Insight:1,Presence:0};
d=E.derive(b); eq('Dwarf Vigor',d.A.Vigor,2); eq('Dwarf Vanguard HP',d.hp,28); eq('Vanguard Might',d.A.Might,4);
b.kit={pkg:'A',bundles:['Healer','Camp']}; d=E.derive(b); eq('Vanguard guard w/ shield (14+1+1)',d.guard,16); eq('belt',d.gear.belt,['Healing Draught','Healing Draught']);
b.points.Grace=3; b.points.Might=1; d=E.derive(b); eq('Vanguard Grace cap',d.guard,14+1+1);
// 3. Sylph Arcanist with Vigor 0: 10+0+6+0 = 16; Pip Wits +4 -> spell +6, DC 14
b=R.blankBuild(); Object.assign(b,{name:'Pip',race:'Sylph',lineage:'Moth Sylph',cls:'Arcanist'}); b.points={Might:0,Grace:2,Vigor:0,Wits:3,Insight:0,Presence:1}; b.kit={pkg:'A',bundles:['Scholar','Explorer']};
d=E.derive(b); eq('Sylph Arcanist HP',d.hp,16); eq('Pip Wits',d.A.Wits,4); eq('Pip spell',d.spell.bonus,6); eq('Pip DC',d.dc,14); eq('Pip focus',d.gear.focus&&d.gear.focus.name,'Wand');
// 4. overflow: Elf (Grace) Shadowblade (Grace) with Grace 3 -> race +1 = 4, class +1 overflows -> needs redirect
b=R.blankBuild(); Object.assign(b,{name:'Sil',race:'Elf',lineage:'Wood Elf',cls:'Shadowblade'}); b.points={Might:0,Grace:3,Vigor:1,Wits:1,Insight:1,Presence:0};
d=E.derive(b); eq('overflow flagged',d.issues.some(i=>i.field==='redirect-cls'),true); b.redirect.cls='Wits'; d=E.derive(b); eq('redirected Wits',[d.A.Grace,d.A.Wits],[4,2]);
// 5. points: two −1 and too many
b.points={Might:-1,Grace:3,Vigor:-1,Wits:3,Insight:2,Presence:0}; d=E.derive(b); eq('two lowered',d.errors.some(e=>/Only one/.test(e.msg)),true);
b.points={Might:-1,Grace:3,Vigor:3,Wits:1,Insight:0,Presence:0}; d=E.derive(b); eq('lowered gives 7 to spend -> 6 total ok',d.attrs.left,0);
// 6. lineage skill overlap: Wood Elf (Survival) Wildstrider picking Survival -> replacement needed
b=R.blankBuild(); Object.assign(b,{name:'Wren',race:'Elf',lineage:'Wood Elf',cls:'Wildstrider'}); b.points={Might:0,Grace:3,Vigor:1,Wits:0,Insight:2,Presence:0}; b.classSkills=['Survival','Perception','Stealth'];
d=E.derive(b); eq('overlap needs replacement',d.issues.some(i=>i.field==='lineageReplace'),true); b.lineageReplace='Lore'; d=E.derive(b); eq('Lore trained via lineage',d.skills.find(s=>s.key==='Lore').trained,true);
// 7. Human Adaptable + any bonus
b=R.blankBuild(); Object.assign(b,{name:'Hal',race:'Human',lineage:'Highlander',cls:'Resonant'}); b.points={Might:0,Grace:1,Vigor:1,Wits:0,Insight:1,Presence:3};
d=E.derive(b); eq('human needs bonus + skill',['humanBonus','humanSkill'].every(f=>d.issues.some(i=>i.field===f)),true); b.humanBonus='Grace'; b.humanSkill='Lore'; b.kit={pkg:'A',bundles:['Scout','Camp']}; d=E.derive(b); eq('human Grace',d.A.Grace,2);
eq('Resonant DC 8+2+4',d.dc,14); eq('Resonant spell resist',d.spell.dc,14);
// 8. RP prereqs
b.rp=['Highlander:0:2']; d=E.derive(b); eq('tier II without I',d.errors.some(e=>/needs/.test(e.msg)),true);
b.rp=['Highlander:0:1','Highlander:1:1']; d=E.derive(b); eq('2 RP at level 1',d.errors.some(e=>/Racial Point/.test(e.msg)),true);
// 9. SP tier II at level 1 not allowed
const vt=data.classes[0].tree; b=R.blankBuild(); Object.assign(b,{name:'Bo',race:'Orcborn',lineage:'Steppe Orc',cls:'Vanguard'}); b.sp=['Vanguard:'+vt[0].name,'Vanguard:'+vt[3].name];
d=E.derive(b); eq('tier II at level 1 refused',d.errors.some(e=>/Tier II/.test(e.msg)),true);
// 10. Vanguard B package needs alt
b.kit={pkg:'B',bundles:['Camp','Scout']}; d=E.derive(b); eq('alt needed',d.issues.some(i=>i.field==='alt'),true); b.kit.alt='Maul'; d=E.derive(b); eq('maul',d.attacks[0].name,'Maul');
// 11. server check rejects tampered numbers (none accepted from client)
eq('check ok shape',Object.keys(E.check(b)).sort(),['complete','errors','ok','sheet','todos']);
console.log(fails? fails+' FAILED':'ALL PASS');
