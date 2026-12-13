'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const ctx={WebAssembly,TextEncoder,TextDecoder,Uint8Array,atob,btoa,Promise,Date,console,Math,performance,setTimeout,clearTimeout,URL};ctx.window=ctx;ctx.self=ctx;vm.createContext(ctx);
for(const f of ['vendor/yysim/wasm_data.js','vendor/yysim/core_glue.js','vendor/yysim/data.js','engine/yysim-native-search-guard.js','engine/pure-same-id-closure.js','engine/yysim-expanded-chain-search.js','vendor/awash/web/shared/sequence_rules.js','vendor/awash/web/shared/wash_route_engine.js','vendor/awash/web/awash/wash_search_core.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx);
const ev=s=>vm.runInContext(s,ctx);
(async()=>{assert.ok(await ev('initWasm()'));assert.ok(ev('wasmInitEngine(TALENT_DATA,ZZ_DATA)'));const get=ev('wasmGetState'),set=ev('wasmSetState'),ex=ev('wasmExchangeTalent'),search=ev('wasmSearchWashRoutes'),cat=ev('TALENT_DATA'),guard=ctx.YYWashNativeSearchGuard;
 const base={mode:'seed',seed:12345,luck_seed:1,luck_seed_inited:true,role_id:1001,salt:1001,born_rc:0,has_born_talent:false,rng_variant:'73324',zizhi:154,sex:1,vip:1,talents:[{id:182,locked:true},{id:263,locked:false},{id:272,locked:true},{id:198,locked:false}],tal_lucky:0,total_wash:0,total_talent_bars:0,total_pills:0,bag_pills:100000,has_bag_pills:true,gold_count:0,pity_count:0,quality_counts:{1:0,2:0,3:0,4:0},last_purple_total_pills:null,exchange_count:0,str_gift:0,con_gift:0,dex_gift:0,int_gift:0,role_level:90,role_stats:{str_val:70,con:60,dex:65,int_val:60},global_vars:{}};
 // Discover a witness from synthetic inputs, not a personal save.
 let witness=null;for(let luck=1;luck<=2000&&!witness;luck++){assert.ok(set({...base,luck_seed:luck}));const initial=get(),a=ex(1),middle=get();if(!a||a.error||a.exchanged_to!==cat[263].name||guard.statesEqual(initial,middle))continue;const pos=middle.talents.findIndex(t=>t.id===263);if(pos<0)continue;const b=ex(pos),final=get();if(!b||b.error||b.exchanged_to===a.exchanged_to)continue;const target=final.talents.find(t=>cat[t.id]?.name===b.exchanged_to)?.id;if(!target||cat[target]?.pinzhi!==4||cat[target]?.type===cat[272]?.type||initial.talents.some(t=>t.id===target))continue;witness={initial,middle,final,target};}
 assert.ok(witness,'synthetic native same-ID witness');const {initial,middle,target}=witness;assert.notEqual(initial.luck_seed,middle.luck_seed);assert.equal(initial.total_pills,middle.total_pills);const goals=[272,target];
 const unlocked={...initial,talents:initial.talents.map(t=>({...t,locked:false}))};assert.ok(set(unlocked));const baseline=get();const first=ex(baseline.talents.findIndex(t=>t.id===263)),mid=get();assert.equal(first.exchanged_to,cat[263].name);assert.ok(ex(mid.talents.findIndex(t=>t.id===263)));assert.ok(get().talents.some(t=>t.id===target));assert.ok(set(baseline));
 let missed=0;for(const maxPad of [0,5,20]){const result=guard.run({getState:get,setState:set,search},{desired_ids:goals,max_pad:maxPad,horizon:100,top_n:20});if(!result.routes.some(r=>r.pills===0))missed++;assert.ok(guard.statesEqual(get(),baseline));}
 const supplement=ctx.YYPureSameIdClosure.run({desiredIds:goals,talents:cat,getState:get,setState:set,exchangeTalent:ex,guard});assert.ok(supplement.routes[0]?.native_verified);assert.equal(supplement.routes[0].pills,0);assert.ok(supplement.routes[0].actions.some(a=>a.from_id===a.to_id));assert.equal(supplement.routes[0].exchanges,2);assert.ok(guard.statesEqual(get(),baseline));console.log('PASS native pure same-ID supplement; original missed '+missed+' of 3 pad settings');
 // Original native same-ID exchange can also fill an empty fourth slot.
 // The appended refill must not be recorded as the exchange destination.
 let refill=null;
 for(let luck=1;luck<=2000&&!refill;luck++){
  assert.ok(set({...base,luck_seed:luck,talents:base.talents.slice(0,3).map(t=>({...t,locked:false}))}));
  const source=get(),a=ex(1),mid=get();
  if(!a||a.error||a.exchanged_to!==cat[263].name||mid.talents.length<=source.talents.length)continue;
  const i=mid.talents.findIndex(t=>t.id===263),b=ex(i),final=get();
  const to=final.talents.find(t=>cat[t.id]?.name===b?.exchanged_to)?.id;
  if(!b||b.error||to==null||cat[to]?.pinzhi!==4||cat[to]?.type===cat[272]?.type||source.talents.some(t=>t.id===to))continue;
  refill={source,to};
 }
 assert.ok(refill,'native same-ID refill witness');
 assert.ok(set(refill.source));const refillStart=get();
 const chain=await ctx.YYWashExpandedChain.run({desiredIds:[272,refill.to],talents:cat,
  getState:get,setState:set,doWash:ev('wasmDoWash'),exchangeTalent:ex,guard,
  horizon:100,nodeLimit:200,topN:4,timeBudgetMs:10000});
 assert.ok(chain.routes[0]?.native_verified);assert.equal(chain.routes[0].pills,0);
 assert.ok(chain.routes[0].actions.some(a=>a.kind==='exchange'&&a.from_id===263&&a.to_id===263));
 assert.ok(guard.statesEqual(get(),refillStart));
 console.log('PASS actual native pure same-ID refill identity and expanded chain');
 // Independent AWASH source: source state and replay retain identical-ID transitions.
 const raw={...base,seed:12345,born_talent_rc:0,luck_seed_inited:true};const src=ctx.WashSourceEngine,core=ctx.WashSearchV2;let aw=null;
 for(let luck=1;luck<=2000&&!aw;luck++){const value={...raw,luck_seed:luck};const adapter=core.createRuleAdapter(value);const s=adapter.start.state;let a,b;try{a=adapter.replace(s,s.talents.indexOf(263),[182,272]);if(a.addedId!==263)continue;b=adapter.replace(a.state,a.state.talents.indexOf(263),[182,272]);}catch(_){continue;}if(b.addedId===263||cat[b.addedId]?.pinzhi!==4||cat[b.addedId]?.type===cat[272]?.type||s.talents.includes(b.addedId))continue;aw={value,adapter,s,a,b};}
 assert.ok(aw,'synthetic AWASH same-ID witness');assert.notEqual(src.stateKey(aw.s),src.stateKey(aw.a.state));const at=[272,aw.b.addedId];const steps=[{op:'locks',lockIds:[182,272]},{op:'exchange',carrierId:263,removedId:263,addedId:263,lockIds:[182,272]},{op:'exchange',carrierId:263,removedId:263,addedId:aw.b.addedId,lockIds:[182,272]}];const replay=core.replay(aw.value,at,steps,true);assert.ok(replay.ok);assert.equal(replay.pills,0);assert.equal(replay.exchanges,2);console.log('PASS pure AWASH same-ID source state and replay');
 const ans=core.search(aw.value,at,{budget:1,limits:{maxRuntimeMs:5000,maxExpandedNodes:3000,maxWashSteps:3000,maxUniqueStates:10000},runtime:{beamWidth:80,maxDepth:20,maxRunWashes:10,maxPolicyWashes:1000}});assert.ok(ans.route?.pills===0,'AWASH pure zero-pill witness');assert.ok(ans.route.steps.some(s=>s.op==='exchange'&&s.removedId===s.addedId));console.log('PASS pure AWASH same-ID search');
})().catch(e=>{console.error(e.stack);process.exitCode=1});
