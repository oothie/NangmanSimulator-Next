/* Source-derived Korean four-gate success-only consumer regression.
 * Artificial RNG inputs only. No player save, account, identity, measured
 * item outcome, or personal RNG seed is stored in this repository.
 */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const transform=source=>source
 .replace(/^import .*?;\s*$/gm,'')
 .replace(/^export /gm,'');
const draw=new Function(transform(read('engine/dungeon.js'))+';return draw;')();
const engine=transform(read('engine/dungeon-special.js'));
const special=new Function(engine+';return {forecastInterleavedSpecials,specialScenario,evaluateSpecialAwards,prepareGateSave};')();
const names=['replayLiuManor','replayYanwangfu','replayChangok','replayByeokyu'];
const paths=['engine/dungeon-replay-liu.js','engine/dungeon-replay-yan.js',
 'engine/dungeon-replay-dcy.js','engine/dungeon-replay-byj.js'];
const replay={};
for(let i=0;i<names.length;i++)
 replay[names[i]]=new Function('draw',transform(read(paths[i]))+
  ';return '+names[i]+';')(draw);
const ui=transform(read('engine/dungeon-test.js'));
const {predictGate:predict,predictDailyGates,forecastGateEquipment}=new Function(...names,'forecastInterleavedSpecials','prepareGateSave',ui+
 ';return {predictGate,predictDailyGates,forecastGateEquipment};')(...names.map(x=>replay[x]),special.forecastInterleavedSpecials,special.prepareGateSave);
const sample={Rnds:{Sds:{seed_lsby:1101,seed_byj:1102,
 seed_33654:1103,seed_33653:1104,seed_33652:1105,seed_33650:1106,
 seed_dcy_40372:1107,seed_dcy_40373:1108,seed_dcy_40374:1109}},
 globalVariable:{win_lsby:30,win_byj:30,win_dcy:30,win_ywf:30,
 roll_35268:0,roll_2924_40372:0,roll_2925_40374:0,
 roll_2926_40373:0},Branch:{byj_bz:{step:-1}},Items:[]};
const untouched=JSON.stringify(sample);
const counts={'연왕부':4,'창옥':3,'벽유교':3,'유씨별원':3};
for(const gate of Object.keys(counts))
 for(const mode of ['current','never_claimed']){
  const data=predict(sample,gate,3,'auto',mode);
  assert.equal(data.output.length,3);
  assert.deepEqual(data.output.map(x=>x.results.length),[counts[gate],counts[gate],counts[gate]]);
  for(const clear of data.output)for(const row of clear.results){
   assert(Array.isArray(row.special));
   assert(Array.isArray(row.unresolved));
   assert(row.special.every(x=>x.name&&x.kind==='지급 조건 충족'));
  }
  assert.equal(JSON.stringify(sample),untouched);
 }
const history={...sample,globalVariable:{...sample.globalVariable,
 get_8295_40374:1,drop_8295_40374:2}};
const current=special.specialScenario(history,'current');
const whatif=special.specialScenario(history,'never_claimed');
assert.equal(current.globalVariable.drop_8295_40374,2);
assert.equal(whatif.globalVariable.get_8295_40374,0);
assert.equal(whatif.globalVariable.drop_8295_40374,undefined);
assert.equal(whatif.Rnds.Sds.seed_dcy_40374,history.Rnds.Sds.seed_dcy_40374);
assert.equal(history.globalVariable.get_8295_40374,1);
assert(!read('engine/dungeon-special.js').includes('applyOriginalBattleLoss'),
 'the deployed success-only engine must not run battle loss/exit restoration');
// Korean 60014 original 35227_1 (record 2123): all three bosses use
// SeedRandom('seed_byj',1,4). Successful 3970 roll subtracts 70.
// Cross-check the separate purple forecast against the regular producer.
const purple=new Function(transform(read('engine/purple-forecast-native.js'))+
 ';return createPurpleForecast({equipment:{}});')();
const gateProducer={'연왕부':replay.replayYanwangfu,'창옥':replay.replayChangok,
 '벽유교':replay.replayByeokyu,'유씨별원':replay.replayLiuManor};
const keySample={...sample,globalVariable:{...sample.globalVariable,roll_3970_35221:1000}};
const keyResult=replay.replayByeokyu(keySample,1);
assert.equal(keyResult.output[0].keyHit,true);
assert.equal(keyResult.nextState.globalVariable.roll_3970_35221,930);
let comparisons=0;
for(const gate of Object.keys(gateProducer))
 for(let k=1;k<=40;k++)for(const win of [0,10,30])for(const days of [1,7]){
  const sv={...sample,Rnds:{Sds:Object.fromEntries(Object.keys(sample.Rnds.Sds).map((key,j)=>[key,k*12345+j*37+1])),Eds:{}},
   globalVariable:{...sample.globalVariable,win_lsby:win,win_byj:win,win_dcy:win,win_ywf:win}};
  const before=JSON.stringify(sv);
  purple.setSave(sv);
  const actual=purple.forecast({[gate]:3},days).all.map(e=>[e.turn,e.boss,e.id,e.grade]);
  let state=sv,expected=[];
  for(let d=0;d<days;d++){
   const result=special.forecastInterleavedSpecials(state,gate,gateProducer[gate],3,{mode:'current',keyMode:'auto',tempLifetime:'unknown',numericAfterGrant:'unknown'});
   state=result.nextState;
   expected.push(...result.rows.flatMap(x=>x.producer.results.filter(y=>y.itemId!=null).map(y=>[d*3+x.clear,y.boss,y.itemId,y.gradeCode])));
  }
  assert.deepEqual(actual,expected,gate+' cross-engine grade and ID parity');
  assert.equal(JSON.stringify(sv),before);
  comparisons++;
 }
// Supported wrapped and key/value save encodings must preserve boss rolls,
// inventory key ownership and grade codes, including an absent Eds map.
const variantSample={...sample,Items:[{ID:8915,Num:1}],globalVariable:{...sample.globalVariable,win_byj:10}};
const encoded={data:[{rnds:{seeds:Object.entries(variantSample.Rnds.Sds).map(([Name,Value])=>({Name,Value:String(Value)}))},GlobalVariables:Object.entries(variantSample.globalVariable).map(([Key,Value])=>({Key,Value:String(Value)})),Branch:{byj_bz:{Step:'-1'}},Items:{one:variantSample.Items[0]}}]};
for(const gate of Object.keys(gateProducer)){
 const before=JSON.stringify(encoded);
 const plain=predict(variantSample,gate,3,'auto','current');
 const alternate=predict(encoded,gate,3,'auto','current');
 assert.deepEqual(alternate,plain,gate+' normalized save');
 purple.setSave(variantSample);const a=purple.forecast({[gate]:3},1).all;
 purple.setSave(encoded);const b=purple.forecast({[gate]:3},1).all;
 assert.deepEqual(b,a,gate+' purple normalized save');
 assert.equal(JSON.stringify(encoded),before);
}
assert.equal(comparisons,960);
console.log('PASS: 960 synthetic gate plans; purple and regular equipment IDs/grades agree');
console.log('PASS: four released gates, 2 ownership scenarios, no personal data or save mutation');

 // 35271_1: conditions are short-circuit ANDs with unconditional failure branches.
 // Before eligibility, counters advance without consuming the seeded draw.
 for(const win of [0,6,8,10,12,20]){
  const sv={...sample,globalVariable:{win_lsby:win,roll_35268:0,roll_8913_35264:1000,roll_8914_35268:1000,roll_8917_35268:1000,drop_8913_35264:1,drop_8914_35268:1,drop_8917_35268:1,drop_5020_35260:1,drop_5628_35264:1}};
  const before=JSON.stringify(sv),out=replay.replayLiuManor(sv,1),g=out.nextState.globalVariable;
  for(const [id,npc,threshold,hit,miss] of [[8913,35264,12,-60,40],[8914,35268,20,-55,45],[8917,35268,12,-70,30]]){
   assert.equal(g['roll_'+id+'_'+npc],1000+(win>threshold?hit:miss));
   assert.equal(g['drop_'+id+'_'+npc],win>threshold?1:undefined);
  }
  if(win<=6)assert.equal(g.drop_5020_35260,undefined);
  if(win<=8)assert.equal(g.drop_5628_35264,undefined);
  assert.equal(JSON.stringify(sv),before);
 }
 const lowYan=replay.replayYanwangfu({...sample,globalVariable:{win_ywf:0,drop_2364_33654:1}},1);
 assert.equal(lowYan.nextState.globalVariable.drop_2364_33654,undefined);
 const lowByj=replay.replayByeokyu({...sample,globalVariable:{win_byj:0,drop_7264_35219:1}},1);
 assert.equal(lowByj.nextState.globalVariable.drop_7264_35219,undefined);
 console.log('PASS: 60014 gated failure branches, early Liu counters, rare flags and no input mutation');

// Independent field and gate lanes must not change item order or grade
// when used together. No real save is stored in this test.
let mixedChecks=0;
for(let k=1;k<=12;k++)for(const days of [1,3,7]){
 const sv={...sample,Rnds:{Sds:{...sample.Rnds.Sds,seed_32224:k*347+1,seed_32299:k*571+1,seed_35256:k*773+1,rollenemy_sfj:k*913+1,rollenemy_mobei:k*127+1,rollenemy_tomb:k*211+1},Eds:{}},globalVariable:{...sample.globalVariable,rollenemy_sfj2:1000,rollenemy_mobei2:1000,rollenemy_tomb2:1000,get_reward_byj:1}};
 const before=JSON.stringify(sv),input={'연왕부':2,'창옥':1,'벽유교':1,'유씨별원':2,'십방집':50,'새북':50,'제릉':50};
 purple.setSave(sv);
 const mixed=purple.forecast(input,days);
 for(const [place,n] of Object.entries(input)){
  purple.setSave(sv);
  const single=purple.forecast({[place]:n},days);
  const project=rows=>rows.map(e=>[e.place,e.kind,e.turn,e.day,e.dayTurn,e.boss,e.id,e.grade]);
  assert.deepEqual(project(mixed.all.filter(e=>e.place===place)),project(single.all),place+' mixed lane parity');
  mixedChecks++;
 }
 assert.deepEqual(mixed.purple,mixed.all.filter(e=>e.grade===4));
 for(const [id,rows] of mixed.allById)assert.deepEqual(rows,mixed.all.filter(e=>e.id===id));
 assert.equal(JSON.stringify(sv),before);
}
console.log('PASS: '+mixedChecks+' mixed field/gate lane comparisons, purple and identical-ID grouping, input immutability');

 // Production purple view injects the daily engine; retain the independent
 // model above as a separate reference rather than a production fallback.
 const sharedPurple=new Function('shared',transform(read('engine/purple-forecast-native.js'))+
  ';return createPurpleForecast({equipment:{}},shared);')(forecastGateEquipment);
 const gates=Object.keys(gateProducer);
 let sharedPlans=0,sharedGear=0;
 for(let k=1;k<=24;k++){
  const sv={Rnds:{Sds:Object.fromEntries(Object.keys(sample.Rnds.Sds).map((id,i)=>[id,k*31337+i*7919+1])),Eds:{}},
   globalVariable:{win_ywf:k,win_dcy:k,win_byj:k,win_lsby:k,roll_35268:[0,40,80,120][k%4]},
   Branch:{byj_bz:{step:k%2?-1:1}},Items:k%2?[{ID:8915,Num:1}]:[],
   unrelated:{rows:Array.from({length:100},(_,i)=>({i,text:'not used by gate'}))}};
  const before=JSON.stringify(sv);
  const reduced=special.prepareGateSave(sv);
  assert.equal(Object.hasOwn(reduced,'unrelated'),false);
  assert.equal(Object.hasOwn(reduced.Rnds,'Eds'),false);
  for(const gate of gates){
   const full=special.forecastInterleavedSpecials(sv,gate,gateProducer[gate],3,{mode:'current',keyMode:'auto',tempLifetime:'unknown',numericAfterGrant:'unknown'});
   const lite=special.forecastInterleavedSpecials(reduced,gate,gateProducer[gate],3,{mode:'current',keyMode:'auto',tempLifetime:'unknown',numericAfterGrant:'unknown'});
   assert.deepEqual(lite.rows,full.rows,gate+' reduced gate state parity');
  }
  for(const days of [1,3,7]){
   const plan=Object.fromEntries(gates.map((g,i)=>[g,i===k%4?3:i===(k+1)%4?2:i===(k+2)%4?1:0]));
   const daily=predictDailyGates(sv,plan,days);assert.ok(daily.complete);
   const expected=daily.results.flatMap(({day,rows})=>rows.flatMap(row=>row.results.filter(b=>b.itemId!=null).map(b=>[row.gate,day,row.clear,b.boss,b.itemId,b.gradeCode])));
   sharedPurple.setSave(sv);const actual=sharedPurple.forecast(plan,days).all.map(x=>[x.place,x.day,x.dayTurn,x.boss,x.id,x.grade]);
   assert.deepEqual(actual,expected,'production purple uses daily gate results');
   purple.setSave(sv);assert.deepEqual(purple.forecast(plan,days).all.map(x=>[x.place,x.day,x.dayTurn,x.boss,x.id,x.grade]),actual,'independent gate producer parity');
   sharedGear+=actual.length;sharedPlans++;
  }
  assert.equal(JSON.stringify(sv),before);
 }
 assert.equal(sharedPlans,72);
 assert.deepEqual(forecastGateEquipment(sample,{},1),{events:[],warnings:[]});
 console.log('PASS: '+sharedPlans+' shared daily/purple plans, '+sharedGear+' equipment drops, 96 reduced/full state comparisons');

 // The route list needs summary operations, not the complete preceding
 // equipment array for each ordinal. Preserve the full diagnostic API.
 const routeItems=[];
 for(const [place,kind] of [['연왕부','gate'],['창옥','gate'],['새북','field'],['십방집','field']])
  for(let i=1;i<=30;i++)routeItems.push({place,kind,turn:i,day:kind==='gate'?Math.ceil(i/5):undefined,dayTurn:i,boss:'합성 보스',id:4009,grade:4,_seq:routeItems.length});
 let compactChecks=0;
 for(const target of [routeItems[12],routeItems[44],routeItems[85]]){
  const full=sharedPurple.planPage(target,1,routeItems.length,routeItems);
  const lite=sharedPurple.planPage(target,1,routeItems.length,routeItems,true);
  for(const [ordinal,result] of full){
   const {before,...summary}=result;
   assert.deepEqual(lite.get(ordinal),summary,'compact route summary');
   if(result.ok)assert.equal(before.length,ordinal-1);
   compactChecks++;
  }
 }
 assert.equal(compactChecks,360);
 console.log('PASS: '+compactChecks+' compact/full purple route ordinal comparisons');

 // Equivalent save envelopes must retain all mixed-lane drop positions and
 // grades. Switching to a different save must invalidate prior Eds chains.
 let envelopeChecks=0;
 const allLanes={'연왕부':2,'창옥':1,'벽유교':1,'유씨별원':2,'십방집':50,'새북':50,'제릉':50};
 for(let k=1;k<=12;k++){
  const sv={...sample,Rnds:{Sds:{...sample.Rnds.Sds,seed_32224:k*347+1,seed_32299:k*571+1,seed_35256:k*773+1,rollenemy_sfj:k*913+1,rollenemy_mobei:k*127+1,rollenemy_tomb:k*211+1},Eds:{4009:k*113+1}},globalVariable:{...sample.globalVariable,rollenemy_sfj2:1000,rollenemy_mobei2:1000,rollenemy_tomb2:1000,get_reward_byj:1},Items:[{ID:8915,Num:1}]};
  const wrapped={data:[{rnds:{seeds:Object.entries(sv.Rnds.Sds).map(([Name,Value])=>({Name,Value:String(Value)})),eds:[{Key:'4009',Value:String(sv.Rnds.Eds[4009])}]},GlobalVariables:Object.entries(sv.globalVariable).map(([Key,Value])=>({Key,Value:String(Value)})),Branch:{byj_bz:{Step:'-1'}},Items:{one:sv.Items[0]}}]};
  const before=JSON.stringify(wrapped);
  for(const days of [1,3,7]){
   sharedPurple.setSave(sv);
   const plain=sharedPurple.forecast(allLanes,days).all;
   const expected=sharedPurple.eds(4009,5);
   sharedPurple.setSave({...sv,Rnds:{...sv.Rnds,Eds:{4009:sv.Rnds.Eds[4009]+10}}});
   assert.notDeepEqual(sharedPurple.eds(4009,5),expected,'changed save resets Eds chain');
   sharedPurple.setSave(wrapped);
   assert.deepEqual(sharedPurple.forecast(allLanes,days).all,plain,'mixed drop order/grade across envelopes');
   assert.deepEqual(sharedPurple.eds(4009,5),expected,'wrapped Eds sequence');
   envelopeChecks++;
  }
  assert.equal(JSON.stringify(wrapped),before);
 }
 assert.equal(envelopeChecks,36);
 console.log('PASS: 36 mixed-lane envelope and Eds cache-switch comparisons');
