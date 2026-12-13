'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx={console,Date,Math,JSON,Promise,WebAssembly,TextEncoder,TextDecoder,Uint8Array,atob,performance};ctx.self=ctx;ctx.window=ctx;vm.createContext(ctx);
for(const rel of ['vendor/yysim/wasm_data.js','vendor/yysim/core_glue.js','vendor/yysim/data.js','engine/yysim-native-search-guard.js','engine/mixed-conflict-portfolio.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',rel),'utf8'),ctx);
const ev=s=>vm.runInContext(s,ctx),cp=x=>JSON.parse(JSON.stringify(x));
(async()=>{
 assert.ok(await ev('initWasm()'));assert.ok(ev('wasmInitEngine(TALENT_DATA,ZZ_DATA)'));
 const cat=ev('TALENT_DATA'),get=ev('wasmGetState'),set=ev('wasmSetState'),batch=ev('wasmWashMulti'),exchange=ev('wasmExchangeTalent'),guard=ctx.YYWashNativeSearchGuard;
 const base={mode:'seed',seed:12345,luck_seed:4567,luck_seed_inited:true,role_id:1001,salt:1001,born_rc:0,has_born_talent:false,rng_variant:'73324',zizhi:154,sex:1,vip:1,talents:[],tal_lucky:0,total_wash:0,total_talent_bars:0,total_pills:0,bag_pills:100000,has_bag_pills:true,gold_count:0,pity_count:0,quality_counts:{1:0,2:0,3:0,4:0},last_purple_total_pills:null,exchange_count:0,str_gift:0,con_gift:0,dex_gift:0,int_gift:0,role_level:90,role_stats:{str_val:70,con:60,dex:65,int_val:60},global_vars:{}};
 // Independently generate a real one-wash witness for every requested
 // grade mix. Existing three goals are synthetic, not a saved character.
 for(const anchors of [[271,272,184],[272,184,199],[184,199,189]]){
  assert.ok(set({...base,talents:anchors.map(id=>({id,locked:true})).concat({id:173,locked:false})}));
  let witness=null;for(let i=0;i<120&&!witness;i++){
   const before=get(),events=batch(1),after=get();if(events.length!==1)break;
   const families=new Set(anchors.map(id=>cat[id].type));const target=after.talents.find(t=>!anchors.includes(t.id)&&[2,3].includes(cat[t.id]?.pinzhi)&&!families.has(cat[t.id]?.type));
   if(target)witness={before,goals:[...anchors,target.id],cap:after.total_pills-before.total_pills};
  }
  assert.ok(witness,'real one-wash lower-grade witness');assert.ok(set(witness.before));const initial=get();
  const ans=await ctx.YYMixedConflictPortfolio.runVerified({desiredIds:witness.goals,talents:cat,getState:get,setState:set,washMulti:batch,exchangeTalent:exchange,guard,horizon:40,initialBest:witness.cap,timeBudgetMs:1500});
  assert.ok(ans.routes[0]?.native_verified,'native generalized milestone path');assert.ok(ans.routes[0].pills<=witness.cap);assert.ok(guard.statesEqual(initial,get()));
  console.log('PASS actual native generalized grade mix '+anchors.filter(id=>cat[id].pinzhi===4).length+' purple, cost '+ans.routes[0].pills);
 }
 // Independent synthetic two-step acquisition: first hold the lower
 // target, then lock it and find the purple, then a second lower goal.
 const catalog={11:{name:'white',pinzhi:1,type:11},12:{name:'purple',pinzhi:4,type:12},13:{name:'blue',pinzhi:3,type:13},14:{name:'green',pinzhi:2,type:14},15:{name:'blue2',pinzhi:3,type:15},16:{name:'filler',pinzhi:1,type:16}};
 const start={zizhi:154,total_wash:0,total_pills:0,bag_pills:100000,has_bag_pills:true,str_gift:0,con_gift:0,global_vars:{unused:1},talents:[{id:11,locked:false}]};let live=cp(start);
 function wash(n){const rows=[];for(let i=0;i<n;i++){const locks=live.talents.filter(t=>t.locked),has=id=>locks.some(t=>t.id===id);live.total_wash++;live.total_pills+=5+(locks.length?2*locks.length-1:0);let id=16;if(live.total_wash===1)id=13;else if(live.total_wash===2&&has(13))id=12;else if(live.total_wash===3&&has(13)&&has(12))id=14;else if(live.total_wash===4&&has(13)&&has(12)&&has(14))id=15;live.talents=locks.concat({id,locked:false});rows.push({wash_no:live.total_wash,total_pills:live.total_pills,talents:cp(live.talents)});}return rows;}
 // The source solver provides an independently checkable purple prefix.
 // A cheaper reported prefix with incorrect counters must be rejected.
 const prefix={pills:11,washes:2,actions:[{kind:'wash_to',wash_no:1,pills_after:5},{kind:'lock',talent_id:13,wash_no:1,pills_after:5},{kind:'keep',talent_id:12,wash_no:2,pills_after:11}]};
 const result=await ctx.YYMixedConflictPortfolio.runVerified({desiredIds:[12,13,14,15],talents:catalog,getState:()=>cp(live),setState:s=>{live=cp(s);return true},washMulti:wash,exchangeTalent:()=>({error:true}),nativeSearch:()=>null,guard:{canonicalJson:JSON.stringify,run:()=>({routes:[{...prefix,pills:1},prefix]})},horizon:12,initialBest:29,timeBudgetMs:1000});
 assert.equal(result.diagnostics.nativePrefixAnchors,1,'only the valid prefix enters the mixed frontier');
 assert.equal(result.routes[0]?.pills,29);assert.equal(result.routes[0]?.washes,4);assert.ok(result.routes[0].native_verified);assert.deepEqual(live,start);console.log('PASS synthetic color-first multi-goal exact 29-pill witness');
})().catch(e=>{console.error(e.stack);process.exitCode=1});
