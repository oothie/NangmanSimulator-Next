#!/usr/bin/env node
/* Public regression: entirely invented RNG seeds; no account data or save snapshots. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const sandbox={window:{}};
vm.createContext(sandbox);
for(const rel of ['vendor/sanbujin/drops/wild-core.js','vendor/sanbujin/drops/wild-data.js']){
  vm.runInContext(fs.readFileSync(path.join(root,rel),'utf8'),sandbox,{filename:rel});
}
const {SBJWildDrop:engine,SBJWildCatalog:targets}=sandbox.window;
const sds={};
const vars={};
for(const target of targets){
  if(target.kind==='tomb'||target.seedKey==='seed_41786'||target.seedKey==='seed_51180')continue;
  sds[target.seedKey]=100000+target.npcId;
  if(target.encounter){
    sds[target.encounter.seedKey]=200000+target.npcId;
    vars[target.encounter.counterKey]=0;
  }
  if(target.kind==='tigerbone')sds[target.tigerTypeSeedKey]=300000+target.npcId;
}
const save={MainRole:{Level:100},Rnds:{Sds:sds,Eds:{}},globalVariable:vars};
assert.equal(Object.hasOwn(vars,'eat_2659'),false);
let valid=0,blocked=0;
for(const target of targets){
  if(target.kind==='tomb')continue;
  const state=engine.open(save,target);
  const missing=!engine.usable(state.seed)||
    target.kind==='tigerbone'&&!engine.usable(state.tigerSeed)||
    target.encounter&&(!engine.usable(state.encounterSeed)||
      !Number.isFinite(state.encounterScore)||!Number.isFinite(state.encounterBoost));
  if(['seed_41786','seed_51180'].includes(target.seedKey)){
    assert.equal(Boolean(missing),true,target.name+' missing-seed guard');
    blocked++;
    continue;
  }
  assert.equal(Boolean(missing),false,target.name+' should be predictable');
  if(target.encounter)assert.equal(state.encounterBoost,0,target.name+' missing bonus defaults to zero');
  const rows=engine.predict(state,target,{pad:0,count:3,bait:'tiger',time:1800000000,interval:60},{});
  assert.equal(rows.length,3,target.name+' should calculate three steps');
  valid++;
}
const encounter=targets.find(t=>t.encounter);
const missingScore={Rnds:{Sds:sds},globalVariable:{}};
const invalid=engine.open(missingScore,encounter);
assert.equal(Number.isFinite(invalid.encounterScore),false,'unknown encounter score must not be invented');
const missingRng={Rnds:{Sds:{...sds}},globalVariable:vars};
delete missingRng.Rnds.Sds[encounter.encounter.seedKey];
assert.equal(engine.usable(engine.open(missingRng,encounter).encounterSeed),false,
  'unknown encounter RNG must not be invented');
const explicitBonus=engine.open({Rnds:{Sds:sds},globalVariable:{...vars,eat_2659:3}},encounter);
assert.equal(explicitBonus.encounterBoost,3,'present bonus value must be respected');
// Korean 60014 ARM64 source audit: sfj_enemy record 5914, sb_enemy record 333.
 // These are the derived pairs() traversal orders, NOT bytecode insertion order.
 // FightTo clones then cjson encodes/decodes the event before server execution.
 // Numeric weights become string keys; native pairs grade order is [500,10,3000,6490].
 for(const npcId of [32224,32299]){
  const target=targets.find(x=>x.npcId===npcId);
  assert.deepEqual(Array.from(target.branches,x=>x.weight),[60,8,32]);
  for(const branch of target.branches.filter(x=>x.equipIds.length)){
   assert.deepEqual(Array.from(branch.colors,x=>Array.from(x)),[[3,500],[4,10],[2,3000],[1,6490]]);
  }
 }
 const nativeSource=fs.readFileSync(path.join(root,'engine/purple-forecast-native.js'),'utf8');
 const native=new Function(nativeSource.replace('export function createPurpleForecast','function createPurpleForecast')+';return createPurpleForecast({equipment:{}});')();
 for(const [name,npcId] of [['십방집',32224],['새북',32299]]){
  const target=targets.find(x=>x.npcId===npcId);
  // Synthetic sequence independent of personal accounts.
  for(let seed=1;seed<=32;seed++){
   const sv={Rnds:{Sds:{[target.seedKey]:seed,[target.encounter.seedKey]:seed},Eds:{}},globalVariable:{[target.encounter.counterKey]:1000}};
   const wild=engine.predict(engine.open(sv,target),target,{pad:0,count:100},{}).filter(x=>x.color).map(x=>[x.serial,x.itemId,x.color]);
   native.setSave(sv);
   const actual=native.forecast({[name]:100},1).all.map(x=>[x.turn,x.id,x.grade]);
   assert.equal(JSON.stringify(actual),JSON.stringify(wild),name+' source-derived order parity');
  }
 }
 // The screenshot's older standalone forecast uses this same field producer.
 const legacy=fs.readFileSync(path.join(root,'engine/purple-drop-v36.html'),'utf8');
 const fieldBlock=source=>{const start=source.indexOf(" const catalog={\\n  '새북'".replace('\\n','\n')),end=source.indexOf('window.__purpleV23FieldSource=Object.freeze({forecast,catalog});',start);assert.ok(start>=0&&end>start);return source.slice(start,end);};
 assert.equal(fieldBlock(legacy),fieldBlock(nativeSource),'legacy and native field producers must not diverge');
 const view=fs.readFileSync(path.join(root,'engine/purple-view-native.js'),'utf8');
 const start=view.indexOf(' function renderCounts(){'),end=view.indexOf(' function selectGroup(',start);
 assert.ok(start>=0&&end>start);
 const renderCounts=new Function("model","$","engine","esc","colors",'let countRenderedModel=null;'+view.slice(start,end)+';renderCounts();');
 for(const grade of [1,2,3,4]){
  const table={innerHTML:''};
  renderCounts({all:[{id:5609,grade}]},id=>id==='countDetails'?{open:true}:table,{itemName:()=> '청운추'},String,['백색','녹색','청색','자색']);
  const row=table.innerHTML.match(/<tbody><tr><th>청운추<\/th>(.*?)<\/tr>/)[1];
  const cells=Array.from(row.matchAll(/<td(?: class="[^"]*")?>(.*?)<\/td>/g),x=>x[1]);
  assert.deepEqual(cells,[1,2,3,4].map(g=>g===grade?'1':'—').concat('1'));
 }
 // 60014 sfj_enemy: pre-Byeokyu quest replaces NPC 32224 with NPC 35206.
 // The encounter stream advances, but no ordinary gear draw is executed.
 const sfj=targets.find(t=>t.npcId===32224);
 const questSave={Rnds:{Sds:{seed_32224:1,rollenemy_sfj:1},Eds:{}},
  globalVariable:{rollenemy_sfj2:1000,get_reward_byj:0},Branch:{sfj_byjpre:{step:20}}};
 const questBefore=JSON.stringify(questSave);
 const questResult=engine.predictWithState(engine.open(questSave,sfj),sfj,{pad:0,count:1},{});
 assert.equal(questResult.rows[0].questSubstitution,true);
 assert.equal(questResult.rows[0].itemId,undefined);
 assert.equal(questResult.final.seed,1);
 assert.equal(questResult.final.encounterScore,250);
 native.setSave(questSave);
 assert.equal(native.forecast({'십방집':1},1).all.length,0);
 assert.throws(()=>native.forecast({'십방집':2},1),/임무 단계/);
 assert.throws(()=>engine.predict(engine.open(questSave,sfj),sfj,{pad:0,count:2},{}),/임무 단계/);
 const hawkSave={...questSave,globalVariable:{...questSave.globalVariable,hawk_out:5},Branch:{cl_dragonspear:{step:99}}};
 native.setSave(hawkSave);
 assert.throws(()=>native.forecast({'십방집':1},1),/특수 임무/);
 assert.throws(()=>engine.predict(engine.open(hawkSave,sfj),sfj,{pad:0,count:1},{}),/특수 임무/);
 assert.equal(JSON.stringify(questSave),questBefore);
 // The 60014 native setWhaleSeed/getWhaleRand functions initialize
 // a 48-bit state from (saved + bound) and use a 48-bit LCG.
 // Independent form derived from native word-level instructions, not the JS constants.
 const originalDraw=(seed,bound)=>{
  const raw=Number((((BigInt(seed+bound)<<16n|0x330en)*0x5deece66dn+11n)&((1n<<48n)-1n))>>17n);
  const next=raw%2047483645+1;
  return {seed:next,value:next%bound+1};
 };
 // Independently replay every story-field grade roll after the battle JSON round-trip.
 // Test only fabricated saves; no player seeds or account-specific calibration.
 const jsonGrade=value=>value<=500?3:value<=510?4:value<=3510?2:1;
 const gradeCounts=[0,0,0,0,0];
 for(let v=1;v<=10000;v++)gradeCounts[jsonGrade(v)]++;
 assert.deepEqual(gradeCounts,[0,6490,3000,500,10]);
 // Independently derived original constructor -> CloneTable -> cjson -> pairs branch orders.
 const sourceBranchOrders={
  30234:[50,40,10],30824:[50,40,10],30884:[9,55,36],30764:[60,8,32],
  34114:[60,8,32],32769:[60,8,32],32954:[60,8,32],32554:[60,8,32],
  41786:[60,8,32],51180:[60,8,32],32224:[60,8,32],32299:[60,8,32]
 };
 let fieldGradeHunts=0;
 for(const target of targets.filter(t=>t.kind==='story')){
  assert.deepEqual(Array.from(target.branches,b=>b.weight),sourceBranchOrders[target.npcId]);
  for(const branch of target.branches.filter(b=>b.equipIds.length))
   assert.deepEqual(Array.from(branch.colors,x=>Array.from(x)),[[3,500],[4,10],[2,3000],[1,6490]]);
  for(let k=1;k<=64;k++){
   let seed=k*98761+3,enc=k*123457+17,score=750;
   const save={MainRole:{Level:100},Rnds:{Sds:{[target.seedKey]:seed,[target.encounter.seedKey]:enc},Eds:{}},globalVariable:{[target.encounter.counterKey]:score}};
   const actual=engine.predictWithState(engine.open(save,target),target,{pad:0,count:100},{});
   const expected=[];
   for(let turn=1;turn<=100;turn++){
    let r=originalDraw(enc,1000);enc=r.seed;const spawn=r.value<=score;
    score+=spawn?(target.encounter.levelSplit!=null?-750:target.encounter.hit??-750):(target.encounter.levelSplit!=null?250:target.encounter.miss??250);
    if(!spawn)continue;
    r=originalDraw(seed,100);seed=r.seed;let v=r.value;
    const selectedWeight=sourceBranchOrders[target.npcId].find(weight=>(v-=weight)<=0);
    const branch=target.branches.find(b=>b.weight===selectedWeight);
    if(!branch.equipIds.length)continue;
    r=originalDraw(seed,10000);seed=r.seed;const color=jsonGrade(r.value);
    r=originalDraw(seed,branch.equipIds.length);seed=r.seed;
    expected.push([turn,branch.equipIds[r.value-1],color]);
   }
   assert.equal(JSON.stringify(actual.rows.filter(r=>r.color).map(r=>[r.serial,r.itemId,r.color])),JSON.stringify(expected));
   assert.equal(actual.final.seed,seed);
   assert.equal(actual.final.sds[target.encounter.seedKey],enc);
   fieldGradeHunts+=100;
  }
 }
 console.log('PASS: '+fieldGradeHunts+' regional post-JSON grade hunts and all 10000 grade boundaries');
 const bounds=[1,4,5,8,100,1000,10000,99999999];
 let checks=0;
 for(const seed of [1,2,65534,65535,65536,65537,2047483644,2047483645,2147483646,2147483647,...Array.from({length:1024},(_,i)=>(i*1989763+17)%2047483645+1)])
  for(const bound of bounds){assert.deepEqual({...engine.draw(seed,bound)},originalDraw(seed,bound));checks++;}
 // Spear-training uses the already-consumed encounter roll but skips the
 // normal special-NPC reward. With unchanged equipped skill and GongLi,
 // three successful training fights finish the branch.
 const trainEquipment={4609:{type:4},4009:{type:1}};
 const trainSave={Rnds:{Sds:{seed_32224:1,rollenemy_sfj:1},Eds:{}},
  MainRole:{GongLi:50,Taolus:[{ID:21680,Active:true}],Equips:[{ID:4609}]},
  globalVariable:{rollenemy_sfj2:1000,plq_sfj:0},Branch:{cl_plq:{step:3}}};
 const trainingBefore=JSON.stringify(trainSave);
 const train=engine.predictWithState(engine.open(trainSave,sfj),sfj,{pad:0,count:3},trainEquipment);
 assert.equal(train.rows.every(r=>r.questTraining&&!r.itemId),true);
 assert.equal(train.final.seed,1);
 assert.notEqual(train.final.sds.rollenemy_sfj,1);
 const trainPurple=new Function(nativeSource.replace('export function createPurpleForecast','function createPurpleForecast')+';return createPurpleForecast;')()({equipment:trainEquipment});
 trainPurple.setSave(trainSave);
 assert.equal(trainPurple.forecast({'십방집':3},1).all.length,0);
 const ten=engine.predictWithState(engine.open(trainSave,sfj),sfj,{pad:0,count:10},trainEquipment);
 assert.equal(ten.rows.filter(r=>r.questTraining).length,3);
 const expected=ten.rows.filter(r=>r.color).map(r=>[r.serial,r.itemId,r.color]);
 assert.equal(JSON.stringify(trainPurple.forecast({'십방집':10},1).all.map(e=>[e.turn,e.id,e.grade])),JSON.stringify(expected));
 for(const role of [{...trainSave.MainRole,GongLi:80},{...trainSave.MainRole,Taolus:[{ID:21680,Active:false}]},{...trainSave.MainRole,Equips:[{ID:4009}]}]){
  const sv={...trainSave,MainRole:role};assert.equal(engine.predict(engine.open(sv,sfj),sfj,{pad:0,count:1},trainEquipment)[0].questTraining,false);
  trainPurple.setSave(sv);assert.equal(trainPurple.forecast({'십방집':1},1).all.length,engine.predict(engine.open(sv,sfj),sfj,{pad:0,count:1},trainEquipment).filter(r=>r.color).length);
 }
 assert.equal(JSON.stringify(trainSave),trainingBefore);
 console.log('PASS: '+checks+' source-derived RNG checks and Shifang spear-training continuation');
 console.log('PASS: Shifang quest replacement, encounter-only advance and special bypass');
 // Changing a hunt count must invalidate the visible old forecast immediately,
 // not wait for the input to blur or allow the new form to show old colors.
 const inputStart=view.indexOf(' function invalidatePlan(){'),inputEnd=view.indexOf(' function clearResult(){',inputStart);
 assert.ok(inputStart>=0&&inputEnd>inputStart);
 new Function(`let days=1,saveRef={},clears=0;const gates=['연왕부'],fields=['십방집'],cfg={'연왕부':0,'십방집':1};const gate={dataset:{gate:'연왕부'},value:'0',options:[0,1,2,3].map(value=>({value:String(value)}))},field={dataset:{field:'십방집'},value:'1'},nodes={gateInputs:{},fieldInputs:{},gateTotal:{},days:{},status:{}};const $=id=>nodes[id],shadow={querySelectorAll:key=>key==='[data-gate]'?[gate]:[field]},gateTotal=()=>cfg['연왕부'];function clearResult(){clears++;}`+
 view.slice(inputStart,inputEnd)+
 `renderInputs();field.value='2';field.oninput();if(clears!==1||cfg['십방집']!==2||!nodes.status.textContent.includes('다시 실행'))throw Error('stale field result');field.onchange();if(clears!==1)throw Error('duplicate invalidation');gate.value='1';gate.onchange();if(clears!==2)throw Error('stale gate result');nodes.days.onchange({target:{value:'2'}});if(clears!==3)throw Error('stale day result');`)();
 console.log('PASS: purple forecast clears stale grades on all plan input changes');
  // Compare independent synthetic save formats, progression values, boosts, and
 // successive account switches. No actual player snapshot is included.
 const wrapMap=(m,mode)=>mode===0?m:mode===1?Object.fromEntries(Object.entries(m).map(([Key,Value])=>[Key,{Value:String(Value)}])):Object.entries(m).map(([Name,Value])=>({Name,Value}));
 let matrix=0;
 for(const [name,npc] of [['십방집',32224],['새북',32299]]){
  const target=targets.find(t=>t.npcId===npc);
  for(const score of [-750,0,250,1000])for(const boost of [0,1,5])for(let k=1;k<=12;k++){
   const seeds={[target.seedKey]:k*98761+3,[target.encounter.seedKey]:k*123457+17};
   const global={[target.encounter.counterKey]:score,eat_2659:boost};
   const canonical={Rnds:{Sds:seeds,Eds:{}},globalVariable:global};
   native.setSave(canonical);
   const expected=JSON.stringify(native.forecast({[name]:75},1).all);
   for(const mode of [0,1,2]){
    const sv={save:[{rnds:{seeds:wrapMap(seeds,mode)},GlobalVariables:wrapMap(global,mode)}]};
    const before=JSON.stringify(sv);
    native.setSave(sv);
    const actual=native.forecast({[name]:75},1).all;
    assert.equal(JSON.stringify(actual),expected,'save format parity');
    const regular=engine.predict(engine.open(sv,target),target,{pad:0,count:75},{}).filter(r=>r.color).map(r=>[r.serial,r.itemId,r.color]);
    assert.equal(JSON.stringify(regular),JSON.stringify(actual.map(e=>[e.turn,e.id,e.grade])));
    assert.equal(JSON.stringify(sv),before);
    matrix++;
   }
   native.setSave(null);assert.throws(()=>native.forecast({[name]:1},1),/최신 세이브/);
   native.setSave(canonical);assert.equal(JSON.stringify(native.forecast({[name]:75},1).all),expected,'account re-load');
  }
 }
 const invalidSave={Rnds:{Sds:{seed_32224:1,rollenemy_sfj:1}},globalVariable:{rollenemy_sfj2:null}};
 native.setSave(invalidSave);assert.throws(()=>native.forecast({'십방집':1},1),/누락/);
 assert.throws(()=>engine.predict(engine.open(invalidSave,sfj),sfj,{pad:0,count:1},{}),/없습니다/);
 console.log('PASS: '+matrix+' synthetic save-format and progression plans; account isolation and missing-state guards');
 console.log('PASS: legacy/native field parity and all four purple count-table grade columns');
 console.log('PASS: 60014 outdoor traversal orders and 6,400 synthetic hunt comparisons');
 console.log('PASS: synthetic field seed coverage; predictable='+valid+', missing='+blocked);

 // Diling 60014 record 6280: independent native-order regression. Each projected battle spends stamina, even when current stamina is low.
 vm.runInContext(fs.readFileSync(path.join(root,'vendor/sanbujin/drops/tomb-core.js'),'utf8'),sandbox);
 const tomb=sandbox.window.SBJTombDrop;
 function expectedTomb(seed,enc,score,boost,gate,count){
   const pool=[4009,4209,4409,4609,4809,5009,5409,5609],gear=[],rows=[];
   for(let turn=1;turn<=count;turn++){
     const e=originalDraw(enc,1000);enc=e.seed;const spawn=e.value-boost*10<=score;
     score+=spawn?-200:100;const row={spawn};rows.push(row);if(!spawn)continue;
     const r=originalDraw(seed,100);seed=r.seed;row.kind=r.value<=25?'other':r.value<=65?'equipment':'none';
     if(row.kind==='other'){
       const a=originalDraw(seed,10000);seed=a.seed;
       row.other=a.value<=6000?null:a.value<=6900?3026:a.value<=7800?3036:a.value<=9800?8802:8801;
     }else if(row.kind==='equipment'){
       const c=originalDraw(seed,10000);seed=c.seed;
       const color=c.value<=500?3:c.value<=510?4:c.value<=3510?2:1;
       const id=originalDraw(seed,8);seed=id.seed;gear.push([turn,pool[id.value-1],color]);
     }
   }
   return {gear,rows,seed,enc,score};
 }
 let tombPlans=0,tombGear=0;
 for(const score of [-200,0,250,1000])for(const boost of [0,1,5])for(const gate of [5,6])for(let k=1;k<=24;k++){
   const seed=k*98761+3,enc=k*123457+17,count=75;
   const seeds={seed_35256:seed,rollenemy_tomb:enc};
   const global={'3007':gate,rollenemy_tomb2:score,eat_2659:boost,get_history:6,get3026_fdepot:0,get3036_fdepot:0,xlrawtomb:0,get_8801_num:0,treasure_hunting_cbt:0};
   const expected=expectedTomb(seed,enc,score,boost,gate,count);tombGear+=expected.gear.length;
   for(const mode of [0,1,2]){
     const sv={save:[{rnds:{seeds:wrapMap(seeds,mode)},GlobalVariables:wrapMap(global,mode)}]};
     const before=JSON.stringify(sv),actual=tomb.predict(tomb.open(sv),{count});
     assert.equal(JSON.stringify(actual.filter(x=>x.color).map(x=>[x.serial,x.itemId,x.color])),JSON.stringify(expected.gear));
     assert.equal(actual.final.equipmentSeed,expected.seed);assert.equal(actual.final.encounterSeed,expected.enc);assert.equal(actual.final.flags.rollenemy_tomb2,expected.score);
     for(let i=0;i<count;i++){const a=actual[i],b=expected.rows[i];assert.equal(a.spawn,b.spawn);assert.equal(a.rewardKind,b.kind);if(b.kind==='other')assert.equal(a.itemId??null,b.other);}
     native.setSave(sv);assert.equal(JSON.stringify(native.forecast({'제릉':count},1).all.map(x=>[x.turn,x.id,x.grade])),JSON.stringify(expected.gear));
     assert.equal(JSON.stringify(sv),before);tombPlans++;
   }
 }
 assert.ok(tombGear>0);console.log('PASS: '+tombPlans+' Diling source-derived plans, three save representations, reward/grade/item and RNG parity');

 // Source event-specific score transitions and shared encounter lanes.
 const sourceRules=[
 [30234,'rollenemy_nyz','rollenemy_nyz2',-650,350,13,true],
 [30234,'rollenemy_nyz','rollenemy_nyz2',-750,250,14,false],
 [30824,'rollenemy_taz','rollenemy_taz2',-650,350,100,true],
 [30884,'rollenemy_gs','rollenemy_gs2',-650,350,100,true],
 [30764,'rollenemy_hua','rollenemy_hua2',-700,300,100,true],
 [34114,'rollenemy_nl','rollenemy_nl2',-725,275,100,true],
 [32769,'rollenemy_qc','rollenemy_qz2',-750,250,100,true],
 [32954,'rollenemy_qc','rollenemy_qc2',-750,250,100,true],
 [32554,'rollenemy_dxs','rollenemy_dxs2',-750,250,100,true],
 [41786,'rollenemy_mobei','rollenemy_mobei2',-750,250,100,true],
 [51180,'rollenemy_mobei','rollenemy_cmgd',-750,250,100,true],
 [32224,'rollenemy_sfj','rollenemy_sfj2',-750,250,100,true],
 [32299,'rollenemy_mobei','rollenemy_mobei2',-750,250,100,true]];
 let sourcePlans=0;
 for(const [npc,lane,counter,hit,miss,lv,boostApplies] of sourceRules){
   const target=targets.find(t=>t.npcId===npc);
   assert.equal(target.encounter.seedKey,lane);assert.equal(target.encounter.counterKey,counter);
   for(const stamina of [0,5,6,999])for(const boost of [0,5])for(let k=1;k<=16;k++){
    let seed=k*713+1,score=250;
    const save={MainRole:{Level:lv},Rnds:{Sds:{[lane]:seed,[target.seedKey]:k*139+1}},globalVariable:{[counter]:score,eat_2659:boost,'3007':stamina}};
    const actual=engine.predictWithState(engine.open(save,target),target,{pad:0,count:100},{});
    for(const row of actual.rows){const r=originalDraw(seed,1000);seed=r.seed;const spawn=r.value-(boostApplies?boost*10:0)<=score;assert.equal(row.spawn,spawn);score+=spawn?hit:miss;assert.equal(row.encounterScoreAfter,score);}
    assert.equal(actual.final.sds[lane],seed);assert.equal(actual.final.encounterScore,score);sourcePlans++;
   }
 }
 console.log('PASS: '+sourcePlans+' regional normal-hunt source plans, 100 hunts each, independent encounter RNG and low-stamina invariance');
 const noMedicine={Rnds:{Sds:{seed_35256:123,rollenemy_tomb:456}},globalVariable:{rollenemy_tomb2:250}};
 const zeroMedicine={...noMedicine,globalVariable:{...noMedicine.globalVariable,eat_2659:0}};
 assert.equal(JSON.stringify(tomb.predict(tomb.open(noMedicine),{count:100})),JSON.stringify(tomb.predict(tomb.open(zeroMedicine),{count:100})));
 native.setSave(noMedicine);const m=JSON.stringify(native.forecast({'제릉':100},1).all);native.setSave(zeroMedicine);assert.equal(JSON.stringify(native.forecast({'제릉':100},1).all),m);

 // Explicit grade, fixed base order, 2-stage option arithmetic, independent RNG.
 const creationCfg={type:1,lv:90,base:{gq_base:90,nj_base:50,hit:99,atk:103,def:0},exts:{mp_f:[1,40],atk_add:[120,100],def_add:[1.5,70],dmg_off:[.025,100],hit_add:[79,60]}};
 const creationEngine=new Function('cfg',nativeSource.replace('export function createPurpleForecast','function createPurpleForecast')+';return createPurpleForecast({equipment:{4009:cfg}});')(creationCfg);
 function originalCreation(cfg,color,seed){
  const take=b=>{const r=originalDraw(seed,b);seed=r.seed;return r.value;};
  const pick=a=>{let r=take(a.reduce((x,y)=>x+y,0));let i=0;while((r-=a[i])>0)i++;return i;};
  take(100);const base={};
  for(const [k,v] of [['atk',103],['hit',99],['neijin',50],['gangqi',90]]){take(1);base[k]=Math.floor(v*[0,100,102,105,108][color]/100);}
  const ks=['atk_add','hit_add','def_add','mp_f','dmg_off'],slots=[];
  for(let i=0;i<color-1;i++){
   const k=ks[pick([100,60,70,40,100])],v=cfg.exts[k][0],q=pick([70,25,4,1]),[a,b]=[[75,95],[95,110],[110,120],[120,125]][q];
   const pct=(a+take(b-a+1)-1)*[100,75,50][i]/100;
   let value=(v>1&&v<2||v===1&&k==='mp_f')?v:v>1?Math.max(1,v*pct/100):v*pct/100;
   if(value>1)value=Math.floor(value);
   slots.push([k,value,q+1]);
  }
  return {base,slots,seed};
 }
 let optionChecks=0;
 for(const color of [1,2,3,4])for(let k=1;k<=256;k++){
  const seed=k*713981%99999999+1,expected=originalCreation(creationCfg,color,seed);
  for(const actual of [engine.generateDropEquipment(creationCfg,color,seed),creationEngine.options(4009,seed,color)]){
   assert.equal(JSON.stringify(actual.base),JSON.stringify(expected.base));assert.equal(actual.seedAfter,expected.seed);assert.equal(actual.equipmentS,expected.seed);
   assert.equal(JSON.stringify(actual.slots.map(s=>[s.key,s.value,s.quality])),JSON.stringify(expected.slots));
   assert.equal(actual.slots.length,color-1);assert.ok(actual.slots.every(s=>s.S===null));
   assert.equal(actual.trace.length,1+4+3*(color-1));optionChecks++;
  }
 }
 const lowTarget={kind:'aidrop',npcId:1,seedKey:'aidrop1',drop:[{id:4009,weight:100,isEquip:true}]};
 const lowSave={Rnds:{Sds:{aidrop1:101,mdrop:202},Eds:{}}};
 const lowCfg={...creationCfg,lv:70};
 const lowResult=engine.predictWithState(engine.open(lowSave,lowTarget),lowTarget,{pad:0,count:2,time:123,interval:1},{4009:lowCfg});
 assert.equal(lowResult.final.sds.mdrop,originalDraw(originalDraw(202,99999999).seed,99999999).seed);
 assert.equal(JSON.stringify(lowResult.rows),JSON.stringify(engine.predict(engine.open(lowSave,lowTarget),lowTarget,{pad:0,count:2,time:999,interval:20},{4009:lowCfg})));
 console.log('PASS: '+optionChecks+' original creation checks, exact four-grade options, mdrop time invariance');

 // The equipment's S is the final parent state, NOT an option object's S.
 // Synthetic-only strengthening replay through the actual native function.
 const eqNative=fs.readFileSync(path.join(root,'engine/equipment-native.js'),'utf8');
 const clStart=eqNative.indexOf('function rkClSeq237('),clEnd=eqNative.indexOf('function rkClPlan237(',clStart);
 assert.ok(clStart>=0&&clEnd>clStart);
 const select=(seed,w)=>{let r=originalDraw(seed,w.reduce((a,b)=>a+b,0)),v=r.value,i=0;while((v-=w[i])>0)i++;return {seed:r.seed,index:i};};
 const cl=new Function('rkWsel228',eqNative.slice(clStart,clEnd)+';return rkClSeq237;')(select);
 const predStart=eqNative.indexOf('function predictedStrengthAvailable('),predEnd=eqNative.indexOf('function paintDetail(h,obj)',predStart);
 assert.ok(predStart>=0&&predEnd>predStart);
 const available=new Function(eqNative.slice(predStart,predEnd)+';return predictedStrengthAvailable;')();
 let strengthChecks=0;
 for(let k=1;k<=128;k++){
  const roll=k*18769+1,op=creationEngine.options(4009,roll,4),expected=originalCreation(creationCfg,4,roll);
  const eq={S:op.equipmentS,_edsConditional:true,_edsStrengthKnown:true};
  assert.ok(available(eq));assert.equal(available({...eq,S:0}),false);assert.equal(available({...eq,_edsStrengthKnown:false}),false);
  assert.equal(available({...eq,S:NaN}),false);assert.equal(available({...eq,S:2047483646}),false);
  let state=expected.seed;const grades=[];
  for(let i=0;i<100;i++){const d=originalDraw(state,100);state=d.seed;grades.push(d.value<=40?1:d.value<=90?2:d.value<=99?3:4);}
  assert.deepEqual(cl(eq.S,100),grades);strengthChecks+=grades.length;
 }
 assert.ok(view.includes('S:op.equipmentS'));assert.ok(!view.includes('S:0,MJSeed:seed.mj'));
 console.log('PASS: '+strengthChecks+' conditional strengthening rolls from reconstructed parent S; unknown child S remains unset');


 // Prepared save and lightweight field display must preserve the exact
 // ID, grade, round and every final RNG/counter across save encodings.
 const liteIds=[4009,4209,4409,4609,4809,5009,5209,5409,5609,4811,5015,5213,5420,5616];
 const liteCfg={type:1,lv:90,base:{atk:100},exts:{atk_add:[100,40],def_ign:[.04,50]}};
 const liteEquipment=Object.fromEntries(liteIds.map(id=>[id,liteCfg]));
 const liteNative=new Function('equipment',nativeSource.replace('export function createPurpleForecast','function createPurpleForecast')+';return createPurpleForecast({equipment});')(liteEquipment);
 let litePlans=0,liteGear=0;
 for(let k=1;k<=24;k++)for(const mode of [0,1,2]){
  const map=o=>mode===0?o:mode===1?Object.fromEntries(Object.entries(o).map(([Key,Value])=>[Key,{Value}])):Object.entries(o).map(([Key,Value])=>({Key,Value}));
  const sv={save:[{MainRole:{Level:100},rnds:{seeds:map({seed_32224:k*12345+1,seed_32299:k*11213+1,seed_35256:k*431+1,rollenemy_sfj:k*7891+1,rollenemy_mobei:k*31231+1,rollenemy_tomb:k*123111+1}),eds:map(Object.fromEntries(liteIds.map(id=>[id,id*k+1])))},GlobalVariables:map({rollenemy_sfj2:250,rollenemy_mobei2:250,rollenemy_tomb2:250,eat_2659:2})}]};
  const before=JSON.stringify(sv),prep=engine.prepare(sv);
  for(const [place,npc] of [['십방집',32224],['새북',32299],['제릉',35256]]){
   const target=targets.find(t=>t.npcId===npc),isTomb=npc===35256,options={pad:17,count:233,equipment:liteEquipment};
   const a=isTomb?tomb.trace(tomb.open(sv),options):engine.predictWithState(engine.open(sv,target),target,options,liteEquipment);
   const b=isTomb?tomb.trace(tomb.openPrepared(prep),{...options,includeAffixes:false}):engine.predictWithState(engine.openPrepared(prep,target),target,{...options,includeAffixes:false},liteEquipment);
   assert.equal(JSON.stringify(a.rows.map(({affixes,...x})=>x)),JSON.stringify(b.rows),place+' lightweight rows');
   assert.equal(JSON.stringify(a.final),JSON.stringify(b.final),place+' final state');
   liteNative.setSave(sv);const expected=a.rows.filter(r=>r.color).map(r=>[r.serial,r.itemId,r.color]);
   assert.equal(JSON.stringify(expected),JSON.stringify(liteNative.forecast({[place]:250},1).all.map(r=>[r.turn,r.id,r.grade])),place+' purple parity');
   liteGear+=expected.length;litePlans++;
  }
  assert.equal(JSON.stringify(sv),before);
 }
 console.log('PASS: '+litePlans+' prepared/lite field plans, '+liteGear+' equipment drops and '+litePlans*250+' hunts, full state and purple parity');
