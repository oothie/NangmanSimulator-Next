'use strict';
// Synthetic-only test of the fast 73324 transition model against native WASM.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const graph=require('../engine/pure-relay-graph.js');
const c={WebAssembly,TextEncoder,TextDecoder,Uint8Array,atob,btoa,Promise,Date,console:{log(){},warn(){},error(){}},Math,performance,setTimeout,clearTimeout,URL};c.self=c;c.window=c;vm.createContext(c);
for(const f of ['vendor/yysim/wasm_data.js','vendor/yysim/core_glue.js','vendor/yysim/data.js','engine/yysim-native-search-guard.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),c);
const ev=s=>vm.runInContext(s,c);
(async()=>{assert.ok(await ev('initWasm()'));assert.ok(ev('wasmInitEngine(TALENT_DATA,ZZ_DATA)'));const get=ev('wasmGetState'),set=ev('wasmSetState'),batch=ev('wasmWashMulti'),ex=ev('wasmExchangeTalent'),available=ev('wasmGetAvailableTalents'),data=ev('TALENT_DATA'),guard=c.YYWashNativeSearchGuard;
const base={...get(),mode:'seed',rng_variant:'73324',role_id:1001,salt:1200,sex:1,vip:1,seed:12345,born_rc:7,luck_seed:0,luck_seed_inited:false,has_born_talent:true,zizhi:153,talents:[171,181,183].map(id=>({id,locked:false})),tal_lucky:845,total_pills:13,total_wash:2,exchange_count:0,bag_pills:100000,has_bag_pills:true,global_vars:{}};
let draws=0,exchanges=0;for(const role of [1,1001])for(const lucky of [0,849,900])for(const fixed of [false,true]){
 assert.ok(set({...base,role_id:role,tal_lucky:lucky,luck_seed_inited:fixed,luck_seed:fixed?37:0}));const initial=get(),pools={};for(const z of [3,4]){assert.ok(set({...initial,zizhi:z+150}));pools[z]=new Set(available());}assert.ok(set(initial));const model=graph.createModel(data,initial,pools);assert.ok(model);let p=model.normalize(initial);
 for(let j=0;j<120;j++){
  const s=get(),positions=model.positions(p);
  if(positions.length&&j%3===0){const i=positions[j%positions.length],pred=model.exchange(p,i);assert.ok(pred);const r=ex(i);assert.ok(r&&!r.error);assert.ok(model.same(pred,model.normalize(get())),`exchange parity role=${role} case=${j}`);p=pred;exchanges++;continue;}
  const z=j>=20?4:3;let mask=(j*7+3)%(1<<p.ids.length);if(mask===(1<<z)-1)mask=0;
  const d=z+150-s.zizhi;assert.ok(set({...s,zizhi:z+150,str_gift:Number(s.str_gift||0)+d*100,con_gift:Number(s.con_gift||0)+d*100,talents:s.talents.map((t,i)=>({...t,locked:!!(mask&(1<<i))}))}));const pred=model.wash(p,mask,z);assert.ok(pred);assert.equal(batch(1).length,1);assert.ok(model.same(pred,model.normalize(get())),`wash parity role=${role} case=${j}`);p=pred;draws++;
 }
}
// Deliberately constructed conflicting purple slots; verify all allowed positions and lock masks.
for(const ids of [[268,171,170,173],[171,268,170,173],[249,250,248,271],[262,181,183,172],[181,262,183,172]])for(let mask=0;mask<16;mask++){
 assert.ok(set({...base,zizhi:154,luck_seed:37,luck_seed_inited:true,talents:ids.map((id,i)=>({id,locked:!!(mask&(1<<i))}))}));const s=get(),model=graph.createModel(data,s,{4:new Set(available())}),p=model.normalize(s);for(let i=0;i<ids.length;i++){assert.ok(set(s));const pred=model.exchange(p,i),r=ex(i);assert.equal(!!pred,!!(r&&!r.error));if(pred){assert.ok(model.same(pred,model.normalize(get())),`synthetic exchange parity mask=${mask}`);exchanges++;}}}
console.log(`PASS fast graph/native parity: ${draws} washes, ${exchanges} exchanges`);
assert.ok(set({...base,zizhi:154,luck_seed:1,luck_seed_inited:true,talents:[249,250,248,271].map(id=>({id,locked:false}))}));const start=get();let witness=null;for(let seed=1;seed<=100&&!witness;seed++){assert.ok(set({...start,luck_seed:seed}));const s=get(),r=ex(0);if(!r||r.error)continue;const goals=get().talents.map(t=>t.id);if(goals.includes(249)||new Set(goals).size!==4)continue;witness={s,goals};}assert.ok(witness);assert.ok(set(witness.s));const r=await graph.run({desiredIds:witness.goals,talents:data,getState:get,setState:set,washMulti:batch,exchangeTalent:ex,getAvailableTalents:available,guard,initialBest:0,horizon:10,timeBudgetMs:1000});assert.ok(r.routes[0]?.native_verified);assert.equal(r.routes[0].pills,0);assert.ok(guard.statesEqual(get(),witness.s));console.log('PASS fast graph discovers native-verified zero-pill route and restores state');
// Paid wash route, generated without a prefix: three kept purples, fresh pity.
assert.ok(set({...base,zizhi:154,tal_lucky:900,luck_seed_inited:false,luck_seed:0,talents:[271,272,268,171].map(id=>({id,locked:false}))}));const paidStart=get();assert.ok(set({...paidStart,talents:paidStart.talents.map((t,i)=>({...t,locked:i<3}))}));assert.equal(batch(1).length,1);const paidEnd=get(),paidGoals=paidEnd.talents.map(t=>t.id);assert.ok(paidGoals.every(id=>data[id]?.pinzhi===4));const price=paidEnd.total_pills-paidStart.total_pills;
assert.ok(set(paidStart));const params={desiredIds:paidGoals,talents:data,getState:get,setState:set,washMulti:batch,exchangeTalent:ex,getAvailableTalents:available,guard,initialBest:price,horizon:10,timeBudgetMs:1000};const paid=await graph.run(params);assert.ok(paid.routes[0]?.native_verified);assert.ok(paid.routes[0].pills<=price);assert.ok(guard.statesEqual(get(),paidStart));console.log('PASS graph finds a paid four-purple route from original state, no prefix supplied');
// A verified in-run prefix, and a corrupted cost, are handled independently.
const prefix={native_verified:true,pills:price,washes:1,exchanges:0,actions:[...paidStart.talents.slice(0,3).map(t=>({kind:'lock',talent_id:t.id,wash_no:0,pills_after:0})),{kind:'wash_to',wash_no:1,pills_after:price}],final_slots:paidEnd.talents};const imported=await graph.run({...params,prefixCandidates:[{...prefix,pills:price+1},prefix]});assert.equal(imported.diagnostics.graphPrefixesRejected,1);assert.equal(imported.diagnostics.graphPrefixesAccepted,1);assert.ok(imported.routes[0]?.native_verified);assert.ok(guard.statesEqual(get(),paidStart));console.log('PASS in-run prefix import independently validates native counters and replays full completed route');
// Four-slot opening is an actual graph edge, not an assumed starting state.
assert.ok(set({...paidStart,zizhi:153,talents:paidStart.talents.slice(0,3)}));const three=get();assert.ok(set({...three,zizhi:154,str_gift:Number(three.str_gift||0)+100,con_gift:Number(three.con_gift||0)+100,talents:three.talents.map(t=>({...t,locked:true}))}));assert.equal(batch(1).length,1);const four=get(),openGoals=four.talents.map(t=>t.id);assert.ok(set(three));const opened=await graph.run({...params,desiredIds:openGoals,policy:'relay'});assert.ok(opened.routes[0]?.native_verified);assert.ok(opened.routes[0].actions.some(a=>a.kind==='open_slot'));assert.ok(guard.statesEqual(get(),three));console.log('PASS graph automatically opens fourth slot and replays the paid route');
// Build an independent synthetic paid collision then exchange witness.
// No user route/seed is involved; the bridge must discover its own actions.
let collision=null;
for(let seed=1;seed<=1000&&!collision;seed++){
 assert.ok(set({...base,zizhi:154,luck_seed_inited:true,luck_seed:seed,tal_lucky:900,talents:[271,272,249,171].map(id=>({id,locked:false}))}));
 const before=get();assert.ok(set({...before,talents:before.talents.map((t,i)=>({...t,locked:i<3}))}));
 if(batch(1).length!==1)continue;const after=get();if(![248,250].includes(after.talents.at(-1)?.id))continue;
 const result=ex(3);if(!result||result.error)continue;const end=get(),targets=end.talents.map(t=>t.id);
 if(targets.every(id=>data[id]?.pinzhi===4)&&new Set(targets).size===4&&!targets.includes(after.talents.at(-1).id))collision={before,targets,cost:end.total_pills-before.total_pills};
}
assert.ok(collision);assert.ok(set(collision.before));const bridged=await graph.run({...params,desiredIds:collision.targets,initialBest:collision.cost,horizon:5,timeBudgetMs:1500,policy:'bridge'});
assert.ok(bridged.routes[0]?.native_verified);assert.ok(bridged.routes[0].pills<=collision.cost);assert.ok(bridged.diagnostics.graphBridgeExpanded>0);assert.ok(guard.statesEqual(get(),collision.before));console.log('PASS exchange-epoch bridge discovers a native-verified paid collision route without supplied actions');
// The new macro must retain the same actual collision semantics and must
// produce an independently verified route, not merely a predicted draw.
assert.ok(set(collision.before));const macro=await graph.run({...params,desiredIds:collision.targets,initialBest:collision.cost,horizon:5,timeBudgetMs:1500,policy:'bridge-collision-macro'});
assert.ok(macro.routes[0]?.native_verified);assert.ok(macro.routes[0].pills<=collision.cost);assert.ok(guard.statesEqual(get(),collision.before));console.log('PASS collision macro policy finds the paid synthetic four-purple route and restores native state');
// Construct a natural (not pity) final purple and exact free closure from
// synthetic input. The plan-directed queue must actually scan a paid edge.
assert.ok(set({...base,zizhi:154,luck_seed_inited:true,luck_seed:37,tal_lucky:0,talents:[249,250,268,170].map(id=>({id,locked:false}))}));const synthetic=get(),m=graph.createModel(data,synthetic,{4:new Set(available())});let plannedWitness=null;
for(let seed=1;seed<=30000&&!plannedWitness;seed++){const n={...m.normalize(synthetic),seed,rc:0};const t=m.wash(n,7,4);if(!t||t.ids.some(id=>data[id]?.pinzhi!==4)||t.luck!==n.luck)continue;for(const i of m.positions(t)){const y=m.exchange(t,i);if(y&&y.ids.every(id=>data[id]?.pinzhi===4)&&!y.ids.includes(t.ids[i])){plannedWitness={seed,goals:y.ids,cost:y.c};break;}}}
assert.ok(plannedWitness);assert.ok(set({...synthetic,seed:plannedWitness.seed,born_rc:0}));const planStart=get();const planResult=await graph.run({...params,desiredIds:plannedWitness.goals,initialBest:plannedWitness.cost,horizon:2,timeBudgetMs:2000,policy:'bridge-collision-macro'});assert.ok(planResult.routes[0]?.native_verified);assert.ok(planResult.routes[0].pills<=plannedWitness.cost);assert.ok(planResult.diagnostics.graphPlanWashes>0,'the actual plan-directed paid scan must run');assert.ok(guard.statesEqual(get(),planStart));console.log('PASS actual terminal-plan paid scan plus exact free closure replays in WASM');





})().catch(e=>{console.error(e.stack);process.exitCode=1});
