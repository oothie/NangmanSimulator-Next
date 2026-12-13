/* Mixed-grade AWASH integration against the unmodified original worker
 * and source WASM engine. All test states are synthetic; never use saves. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.resolve(__dirname,'../vendor/awash/web/shared');
const sandbox={console,TextEncoder,TextDecoder,URL,WebAssembly,atob,btoa,
 performance,setTimeout,clearTimeout,navigator:{hardwareConcurrency:2},
 location:{href:'http://localhost/shared/awash-mixed-bridge-worker.js'}};
sandbox.Worker=class {
 constructor(url){
  const file=path.basename(new URL(url).pathname);
  const child={...sandbox,location:{href:String(url)}};
  child.self=child;child.window=child;
  const context=vm.createContext(child);
  child.importScripts=(...files)=>files.forEach(name=>
   vm.runInContext(fs.readFileSync(path.resolve(dir,name.split(/[?#]/,1)[0]),'utf8'),context,{filename:name}));
  child.postMessage=data=>queueMicrotask(()=>this.onmessage?.({data}));
  vm.runInContext(fs.readFileSync(path.join(dir,file),'utf8'),context,{filename:file});
  this.child=child;
 }
 postMessage(data){queueMicrotask(()=>this.child.onmessage({data}));}
 terminate(){this.onmessage=null;}
};
sandbox.self=sandbox;sandbox.window=sandbox;
const context=vm.createContext(sandbox);
sandbox.importScripts=(...names)=>names.forEach(name=>{
 const file=path.resolve(dir,name.split(/[?#]/,1)[0]);
 vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
});
vm.runInContext(fs.readFileSync(path.join(dir,'awash-mixed-bridge-worker.js'),'utf8'),context);
const {convert,unlocked}=require('../engine/awash-adapter.js');
async function run(id,ids,targets,opts={}){
 const messages=[];
 sandbox.postMessage=m=>messages.push(m);
 const raw={seed:12345,born_talent_rc:0,luck_seed:12345,luck_seed_inited:true,
  tal_lucky:0,zizhi:154,role_id:10044,sex:1,vip:1,role_level:100,
  talents:ids.map(x=>({id:x,locked:true,Lock:true}))};
 await sandbox.onmessage({data:{type:'search',id,request:{raw,targets,
  options:{budget:100000,limits:{maxRuntimeMs:15000,maxExpandedNodes:5000,
   maxWashSteps:20000,maxUniqueStates:5000},
  runtime:{beamWidth:30,maxDepth:20,maxRunWashes:50,maxPolicyWashes:10000},...opts}}}});
 const reply=messages.find(m=>m.id===id&&(m.type==='result'||m.type==='error'));
 assert.equal(reply?.type,'result',reply?.error);
 return {reply,raw};
}
(async()=>{
 // One green, one blue, one purple: all grades work as final goals.
 for(const [index,ids] of [[184,191],[184,191,271],[184,191,271,272],
  [184,191,204],[184,191,266,271]].entries()){
  const {reply,raw}=await run(index+1,ids,ids);
  assert.equal(reply.result.ok,true,JSON.stringify(reply.result));
  assert.equal(reply.result.route?.pills,0);
  const converted=convert(JSON.parse(JSON.stringify(reply.result.route)),
   unlocked(raw),ids);
  assert.ok(converted);
  assert.equal(converted.native_verified,false);
  assert.deepEqual(converted.final_slots.map(x=>x.id),ids);
  assert.equal(converted.final_slots.some(x=>x.locked),false,
   'preexisting locks must never survive as forced initial locks');
 }
 // The original four-purple solver must also ignore saved locks. This
 // exercises the upstream branch, not just the mixed-grade branch.
 const purples=[271,272,250,266];
 const {reply:purpleResult}=await run(40,purples,purples,{
  limits:{maxRuntimeMs:10000,maxExpandedNodes:20000,maxWashSteps:50000,
   maxUniqueStates:20000},runtime:{beamWidth:50,maxDepth:40,
   maxRunWashes:60,maxPolicyWashes:50000}
 });
 assert.equal(purpleResult.result.ok,true,'original purple AWASH branch should still execute');
 assert.equal(purpleResult.result.route?.pills,0,'held four purple goals must cost zero');
 console.log('Original four-purple unlocked baseline passed');
 // Generate a missing low-grade target using the real original wash source
 // so the mixed planner must actually WASH to acquire it, not just echo
 // a pre-filled save state.
 const probeRaw={seed:12345,born_talent_rc:0,luck_seed:12345,
  luck_seed_inited:true,tal_lucky:0,zizhi:154,role_id:10044,
  sex:1,vip:1,role_level:100,talents:[170,171,172,173].map(id=>({id,locked:false}))};
 const adapter=sandbox.WashSearchV2.createRuleAdapter(probeRaw);
 let state=adapter.start.state, firstLow=null;
 for(let i=0;i<30&&!firstLow;i++){
  const draw=adapter.wash(state,[]);
  state=draw.state;
  firstLow=(draw.generatedEvents||[]).map(e=>Number(e.id))
   .find(id=>[2,3].includes(adapter.quality(id)))||null;
 }
 assert.ok(firstLow,'expected at least one green or blue talent in 30 synthetic washes');
 const {reply:acquired}=await run(50,[170,171,172,173],[firstLow],{
  limits:{maxRuntimeMs:10000,maxExpandedNodes:50000,maxWashSteps:80000,
   maxUniqueStates:50000},runtime:{beamWidth:80,maxDepth:80,
   maxRunWashes:90,maxPolicyWashes:80000}
 });
 console.log('Mixed-grade missing target probe',firstLow,{
  ok:acquired.result.ok,pills:acquired.result.route?.pills,
  stopReason:acquired.result.stopReason
 });
 assert.equal(acquired.result.ok,true,'mixed planner must acquire an unheld green/blue target');
 assert.ok(acquired.result.route.washes>0,'unheld low target requires washing');
 // A mixed objective must preserve an unlocked green currently held and
 // acquire a second, genuinely absent green/blue target by washing.
 const dualRaw={...probeRaw,talents:[184,170,171,172].map(id=>({id,locked:false}))};
 const dualAdapter=sandbox.WashSearchV2.createRuleAdapter(dualRaw);
 let dualState=dualAdapter.start.state,missingLow=null;
 for(let i=0;i<35&&!missingLow;i++){
  const draw=dualAdapter.wash(dualState,[184]);
  dualState=draw.state;
  missingLow=(draw.generatedEvents||[]).map(e=>Number(e.id))
   .find(id=>id!==184&&[2,3].includes(dualAdapter.quality(id)))||null;
 }
 assert.ok(missingLow,'need a second green/blue target in source sequence');
 const {reply:dual}=await run(51,[184,170,171,172],[184,missingLow],{
  limits:{maxRuntimeMs:15000,maxExpandedNodes:60000,
   maxWashSteps:100000,maxUniqueStates:60000},
  runtime:{beamWidth:100,maxDepth:100,maxRunWashes:100,maxPolicyWashes:100000}
 });
 console.log('Mixed-grade acquisition+retention',missingLow,{
  ok:dual.result.ok,pills:dual.result.route?.pills,
  stopReason:dual.result.stopReason
 });
 assert.equal(dual.result.ok,true,'mixed planner must retain a green and acquire a new low target');
 assert.ok(dual.result.route.pills>0);
 assert.ok(dual.result.route.finalTalents.includes(184));
 assert.ok(dual.result.route.finalTalents.includes(missingLow));
 // Independently replay a real nonzero-cost mixed result on the Korean
 // production WASM, including lock toggles and exact pill accounting.
 const native={console,TextEncoder,TextDecoder,URL,WebAssembly,atob,btoa,performance,
  setTimeout,clearTimeout};
 native.self=native;native.window=native;
 const nc=vm.createContext(native);
 for(const f of ['wasm_data.js','core_glue.js','data.js'])
  vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../vendor/yysim',f),'utf8'),nc,{filename:f});
 assert.equal(await vm.runInContext('initWasm()',nc),true);
 assert.equal(vm.runInContext('wasmInitEngine(TALENT_DATA,ZZ_DATA)',nc),true);
 async function replayNative(initialIds,awashResult,goals){
  const raw={seed:12345,born_talent_rc:0,luck_seed:12345,
   luck_seed_inited:true,tal_lucky:0,zizhi:154,role_id:10044,
   sex:1,vip:1,role_level:100,talents:initialIds.map(id=>({id,locked:false}))};
  const route=convert(JSON.parse(JSON.stringify(awashResult.route)),raw,goals);
  native.start={mode:'seed',seed:raw.seed,luck_seed:raw.luck_seed,
   luck_seed_inited:true,role_id:raw.role_id,salt:0,born_rc:0,
   has_born_talent:true,rng_variant:'73324',zizhi:154,sex:1,
   vip:1,talents:raw.talents,tal_lucky:0,total_wash:0,total_pills:0,total_talent_bars:0,
   bag_pills:100000,has_bag_pills:true,pity_count:0,gold_count:0,
   quality_counts:{1:0,2:0,3:0,4:0},exchange_count:0,
   str_gift:0,con_gift:0,dex_gift:0,int_gift:0,
   role_level:100,role_stats:{str_val:50,con:50,dex:50,int_val:50},global_vars:{}};
  assert.equal(vm.runInContext('wasmSetState(start)',nc),true);
  const state=()=>JSON.parse(vm.runInContext('JSON.stringify(wasmGetState())',nc));
  const initial=state(),startW=initial.total_wash,startP=initial.total_pills;
  for(const act of route.actions){
   while(state().total_wash-startW<act.wash_no){
    const result=vm.runInContext('wasmDoWash()',nc);
    assert.ok(result&&!result.error,'native mixed wash');
   }
   if(act.kind==='lock'||act.kind==='unlock'){
    const current=state();
    native.update={...current,talents:current.talents.map(t=>
     Number(t.id)===act.talent_id?{...t,locked:act.kind==='lock'}:t)};
    assert.equal(vm.runInContext('wasmSetState(update)',nc),true);
   }else if(act.kind==='exchange'){
    native.exchangeIndex=state().talents.findIndex(t=>t.id===act.from_id);
    assert.ok(native.exchangeIndex>=0);
    const result=vm.runInContext('wasmExchangeTalent(exchangeIndex)',nc);
    assert.ok(result&&!result.error,'native mixed exchange');
   }else if(act.kind==='open_slot'){
    native.nextZi=Number(act.note.match(/15[1-4]/)[0]);
    native.update={...state(),zizhi:native.nextZi};
    assert.equal(vm.runInContext('wasmSetState(update)',nc),true);
   }
  }
  const end=state();
  assert.equal(end.total_wash-startW,route.washes,'native wash count');
  assert.equal(end.total_pills-startP,route.pills,'native pill count');
  for(const id of goals)assert.ok(end.talents.some(t=>Number(t.id)===id),
   'native must end with every mixed target');
  console.log('Native mixed replay PASS',goals,route.pills,'pills');
 }
 // Force the grade-3 (blue) branch through a nontrivial native replay.
 let blueState=adapter.start.state,blueTarget=null;
 for(let i=0;i<90&&!blueTarget;i++){
  const draw=adapter.wash(blueState,[]);
  blueState=draw.state;
  blueTarget=(draw.generatedEvents||[]).map(e=>Number(e.id))
   .find(id=>adapter.quality(id)===3)||null;
 }
 assert.ok(blueTarget,'expected a blue talent in 90 draws');
 const {reply:blueResult}=await run(52,[170,171,172,173],[blueTarget],{
  limits:{maxRuntimeMs:15000,maxExpandedNodes:60000,maxWashSteps:100000,
   maxUniqueStates:60000},runtime:{beamWidth:100,maxDepth:100,
   maxRunWashes:100,maxPolicyWashes:100000}
 });
 console.log('Blue target source probe',blueTarget,{
  ok:blueResult.result.ok,pills:blueResult.result.route?.pills,
  stopReason:blueResult.result.stopReason
 });
 assert.equal(blueResult.result.ok,true,'blue target must be acquired by AWASH');
 assert.ok(blueResult.result.route.pills>0);
 await replayNative([170,171,172,173],blueResult.result,[blueTarget]);
 await replayNative([170,171,172,173],acquired.result,[firstLow]);
 await replayNative([184,170,171,172],dual.result,[184,missingLow]);
 // Real mixed blue+green route: preserve an initially held grade-2 talent
 // while acquiring a grade-3 target by washing, then native-replay both.
 let blueMixedState=dualAdapter.start.state,mixedBlue=null;
 for(let i=0;i<100&&!mixedBlue;i++){
  const draw=dualAdapter.wash(blueMixedState,[184]);
  blueMixedState=draw.state;
  mixedBlue=(draw.generatedEvents||[]).map(e=>Number(e.id))
   .find(id=>dualAdapter.quality(id)===3)||null;
 }
 assert.ok(mixedBlue,'blue target should appear within 100 source washes');
 const {reply:mixedBlueResult}=await run(53,[184,170,171,172],[184,mixedBlue],{
  limits:{maxRuntimeMs:15000,maxExpandedNodes:80000,
   maxWashSteps:150000,maxUniqueStates:80000},
  runtime:{beamWidth:100,maxDepth:100,maxRunWashes:120,maxPolicyWashes:150000}
 });
 console.log('Green+blue mixed acquisition',mixedBlue,{
  ok:mixedBlueResult.result.ok,pills:mixedBlueResult.result.route?.pills,
  stopReason:mixedBlueResult.result.stopReason
 });
 assert.equal(mixedBlueResult.result.ok,true,
  'green+blue combined search should acquire the missing blue goal');
 await replayNative([184,170,171,172],mixedBlueResult.result,[184,mixedBlue]);
 // Test the independent colored beam itself, not merely the combined
 // forward/legacy fallback. The original source supplied the witness.
 const beamOnly=sandbox.WashSearchV2.search(probeRaw,[firstLow],{
  budget:acquired.result.route.pills,coloredCostBeam:true,
  limits:{maxRuntimeMs:10000,maxExpandedNodes:10000,maxWashSteps:30000,maxUniqueStates:10000},
  runtime:{beamWidth:80,maxDepth:40,maxRunWashes:90}
 });
 assert.equal(beamOnly.metrics.coloredCostBeam,true,'opt-in cost beam must execute');
 assert.ok(beamOnly.route,'independent mixed cost beam must acquire the native witness');
 assert.ok(beamOnly.route.pills<=acquired.result.route.pills);
 await replayNative([170,171,172,173],beamOnly,[firstLow]);
 assert.ok(acquired.result.metrics.mixedBeamPasses?.some(p=>p.costBeam),
  'mixed worker must run the cost beam independently of legacy policies');
 assert.ok(acquired.result.metrics.mixedBeamPasses?.some(p=>!p.costBeam),
  'mixed worker must retain the independent legacy search');
 console.log('PASS independent mixed AWASH cost beam, source replay and Korean WASM replay');
 // Test the current mixed chain against an independently enumerated
 // feasible one-wash bound using the actual Korean WASM on synthetic data.
 // No personal save or game-account state is used.
 const engineDir=path.resolve(__dirname,'../engine');
 vm.runInContext(fs.readFileSync(path.join(engineDir,'yysim-native-search-guard.js'),'utf8'),nc);
 vm.runInContext(fs.readFileSync(path.join(engineDir,'yysim-expanded-chain-search.js'),'utf8'),nc);
 const catalog=JSON.parse(vm.runInContext('JSON.stringify(TALENT_DATA)',nc));
 const read=()=>JSON.parse(vm.runInContext('JSON.stringify(wasmGetState())',nc));
 const write=value=>{native.testState=value;return vm.runInContext('wasmSetState(testState)',nc)};
 const wash=()=>vm.runInContext('wasmDoWash()',nc);
 const exchange=index=>{native.testIndex=index;return vm.runInContext('wasmExchangeTalent(testIndex)',nc)};
 assert.ok(write({...native.start,talents:native.start.talents.map(t=>({...t,locked:Number(t.id)===184}))}));
 let witness=null;
 for(let i=0;i<150&&!witness;i++){
  const before=read(),ret=wash(),after=read();
  assert.ok(ret&&!ret.error,'synthetic native witness draw');
  const target=after.talents.map(t=>Number(t.id)).find(id=>
   Number(catalog[String(id)]?.pinzhi)===3&&
   Number(catalog[String(id)]?.type)!==Number(catalog['184']?.type)&&
   !before.talents.some(t=>Number(t.id)===id));
  if(target&&after.talents.some(t=>Number(t.id)===184))witness={before,goals:[184,target]};
 }
 assert.ok(witness,'actual WASM green+blue one-wash witness');
 const initial=witness.before,goals=witness.goals;
 let cap=Infinity;
 for(let bits=0;bits<(1<<initial.talents.length);bits++){
  const mask=initial.talents.map((t,i)=>({...t,locked:!!(bits&(1<<i))}));
  if(mask.every(t=>t.locked))continue;
  if(!write({...initial,talents:mask}))continue;
  const ret=wash(),after=read();
  if(ret&&!ret.error)assert.ok(after.total_pills>initial.total_pills,
   'original Korean WASM successful wash always charges positive pills for tested lock masks');
  if(ret&&!ret.error&&goals.every(id=>after.talents.some(t=>Number(t.id)===id)))
   cap=Math.min(cap,after.total_pills-initial.total_pills);
 }
 assert.ok(Number.isFinite(cap)&&cap>=0,'independent native one-wash cost bound');
 assert.ok(write(initial));
 const canonical=native.YYWashNativeSearchGuard.canonicalJson;
 const found=await native.YYWashExpandedChain.run({
  desiredIds:goals,talents:catalog,getState:read,setState:write,doWash:wash,
  exchangeTalent:exchange,guard:native.YYWashNativeSearchGuard,
  horizon:100,nodeLimit:200,topN:4,initialBest:cap,timeBudgetMs:15000,positiveWashCost:true});
 assert.ok(found.routes.length,'mixed chain must find the known native witness');
 assert.ok(found.routes[0].native_verified&&found.routes[0].pills<=cap,
  'verified mixed chain may not exceed the independent one-wash bound');
 assert.equal(canonical(read()),canonical(initial),'native mixed search restores exact state');
 console.log('PASS actual Korean WASM mixed one-wash cost bound and exact restoration');
 // Actual native conflict on an UNLOCKED earlier lower-grade slot.
 // A subsequent native exchange may also populate a previously empty slot.
 // The source-reported replacement is not necessarily the last appended ID.
 vm.runInContext(fs.readFileSync(path.join(engineDir,'yysim-color-only-search.js'),'utf8'),nc);
 const conflictStart={...native.start,zizhi:154,
  talents:[170,267,184].map(id=>({id,locked:false}))};
 assert.ok(write(conflictStart));
 const conflictInitial=read();
 const conflicts=vm.runInContext('wasmGetConflicts()',nc);
 assert.ok(conflicts.some(c=>c?.index===1&&c.can_exchange),
  'native lower-grade unlocked earlier slot must allow exchange');
 const actualExchange=exchange(1),afterExchange=read();
 assert.ok(actualExchange&&!actualExchange.error);
 assert.equal(afterExchange.talents.length,4,'native fills empty fourth slot');
 const expected=afterExchange.talents.find(t=>
  catalog[String(t.id)]?.name===actualExchange.exchanged_to)?.id;
 assert.ok(expected&&Number(catalog[String(expected)]?.pinzhi)===4);
 assert.notEqual(expected,afterExchange.talents.at(-1).id,
  'replacement is distinct from the appended refill');
 for(const solver of [native.YYWashExpandedChain,native.YYWashColorOnly]){
  assert.ok(write(conflictInitial));
  const answer=await solver.run({desiredIds:[184,expected],talents:catalog,
   getState:read,setState:write,doWash:wash,exchangeTalent:exchange,
   guard:native.YYWashNativeSearchGuard,horizon:100,nodeLimit:220,topN:4,
   initialBest:0,allowMixed:true,expandedPolicies:true,positiveWashCost:true,
   timeBudgetMs:10000});
  assert.ok(answer.routes[0]?.native_verified,'valid zero-pill mixed exchange path');
  assert.equal(answer.routes[0].pills,0);
  assert.ok(answer.routes.some(route=>route.actions.some(a=>a.kind==='exchange'&&
   Number(a.from_id)===267&&Number(a.to_id)===Number(expected))),
   'exchange action must identify the source replacement, not the refill');
  assert.equal(canonical(read()),canonical(conflictInitial));
 }
 console.log('PASS original Korean WASM unlocked conflict and exchange refill identity');
 console.log('Mixed-grade held-target routes and all-unlocked baseline passed');
})().catch(e=>{console.error(e);process.exitCode=1});
