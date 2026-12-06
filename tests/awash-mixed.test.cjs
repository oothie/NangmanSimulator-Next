/* Mixed-grade AWASH integration against the unmodified original worker
 * and source WASM engine. All test states are synthetic; never use saves. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.resolve(__dirname,'../vendor/awash/web/shared');
const sandbox={console,TextEncoder,TextDecoder,URL,WebAssembly,atob,btoa,
 performance,setTimeout,clearTimeout,navigator:{hardwareConcurrency:2}};
sandbox.self=sandbox;sandbox.window=sandbox;
const context=vm.createContext(sandbox);
sandbox.importScripts=(...names)=>names.forEach(name=>{
 const file=path.resolve(dir,name);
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
 // Generate a missing low-grade target using the real original wash source
 // so the mixed planner must actually WASH to acquire it, not just echo
 // a pre-filled save state.
 const probeRaw={seed:12345,born_talent_rc:0,luck_seed:12345,
  luck_seed_inited:true,tal_lucky:0,zizhi:154,role_id:10044,
  sex:1,vip:1,role_level:100,talents:[]};
 const adapter=sandbox.WashSearchV2.createRuleAdapter(probeRaw);
 let state=adapter.start.state, firstLow=null;
 for(let i=0;i<30&&!firstLow;i++){
  const draw=adapter.wash(state,[]);
  state=draw.state;
  firstLow=(draw.generatedEvents||[]).map(e=>Number(e.id))
   .find(id=>[2,3].includes(adapter.quality(id)))||null;
 }
 assert.ok(firstLow,'expected at least one green or blue talent in 30 synthetic washes');
 const {reply:acquired}=await run(50,[],[firstLow],{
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
 const dualRaw={...probeRaw,talents:[{id:184,locked:false}]};
 const dualAdapter=sandbox.WashSearchV2.createRuleAdapter(dualRaw);
 let dualState=dualAdapter.start.state,missingLow=null;
 for(let i=0;i<35&&!missingLow;i++){
  const draw=dualAdapter.wash(dualState,[184]);
  dualState=draw.state;
  missingLow=(draw.generatedEvents||[]).map(e=>Number(e.id))
   .find(id=>id!==184&&[2,3].includes(dualAdapter.quality(id)))||null;
 }
 assert.ok(missingLow,'need a second green/blue target in source sequence');
 const {reply:dual}=await run(51,[184],[184,missingLow],{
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
 console.log('Mixed-grade held-target routes and all-unlocked baseline passed');
})().catch(e=>{console.error(e);process.exitCode=1});
