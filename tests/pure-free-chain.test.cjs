'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx={WebAssembly,TextEncoder,TextDecoder,Uint8Array,atob,btoa,Promise,Date,console,Math,performance,setTimeout,clearTimeout,URL};ctx.window=ctx;ctx.self=ctx;vm.createContext(ctx);
for(const f of ['vendor/yysim/wasm_data.js','vendor/yysim/core_glue.js','vendor/yysim/data.js','engine/yysim-native-search-guard.js','engine/pure-same-id-closure.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx);
const ev=s=>vm.runInContext(s,ctx);
(async()=>{assert.ok(await ev('initWasm()'));assert.ok(ev('wasmInitEngine(TALENT_DATA,ZZ_DATA)'));
 const get=ev('wasmGetState'),set=ev('wasmSetState'),ex=ev('wasmExchangeTalent'),cat=ev('TALENT_DATA'),guard=ctx.YYWashNativeSearchGuard;
 const family=Object.values(cat).filter(t=>t.pinzhi===4&&t.type===248).map(t=>t.id);
 assert.ok(family.length>=3);
 const base={mode:'seed',seed:12345,luck_seed:1,luck_seed_inited:true,role_id:1001,salt:1001,born_rc:0,has_born_talent:false,rng_variant:'73324',zizhi:154,sex:1,vip:1,talents:[...family.slice(0,3),261].map(id=>({id,locked:true})),tal_lucky:0,total_wash:0,total_talent_bars:0,total_pills:0,bag_pills:100000,has_bag_pills:true,gold_count:0,pity_count:0,quality_counts:{1:0,2:0,3:0,4:0},last_purple_total_pills:null,exchange_count:0,str_gift:0,con_gift:0,dex_gift:0,int_gift:0,role_level:90,role_stats:{str_val:70,con:60,dex:65,int_val:60},global_vars:{}};
 let witness=null;
 for(let luck=1;luck<=100&&!witness;luck++){
  assert.ok(set({...base,luck_seed:luck}));const initial=get();
  const r=ex(0),mid=get();if(!r||r.error||mid.talents.filter(t=>family.includes(t.id)).length!==2)continue;
  const j=mid.talents.findIndex(t=>family.includes(t.id));if(j<0)continue;
  const s=ex(j),end=get();if(!s||s.error||end.talents.filter(t=>family.includes(t.id)).length!==1)continue;
  const goals=end.talents.map(t=>t.id);if(goals.length!==4||new Set(goals).size!==4||goals.some(id=>cat[id]?.pinzhi!==4))continue;
  witness={initial,goals};
 }
 assert.ok(witness,'synthetic native two-distinct-exchange witness');
 for(const lock of [true,false]){
  assert.ok(set({...witness.initial,talents:witness.initial.talents.map(t=>({...t,locked:lock}))}));const before=get();
  const result=ctx.YYPureSameIdClosure.run({desiredIds:witness.goals,talents:cat,getState:get,setState:set,exchangeTalent:ex,guard});
  const route=result.routes[0];assert.ok(route?.native_verified);assert.equal(route.pills,0);assert.equal(route.washes,0);assert.equal(route.exchanges,2);assert.ok(route.actions.every(a=>a.from_id!==a.to_id));assert.ok(guard.statesEqual(get(),before));
 }
 console.log('PASS native pure two distinct free exchanges, locked/unlocked, exact restore');
})().catch(e=>{console.error(e.stack);process.exitCode=1});
