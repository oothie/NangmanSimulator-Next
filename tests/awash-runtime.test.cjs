const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {convert}=require('../engine/awash-adapter.js');
const shared=path.resolve(__dirname,'../vendor/awash/web/shared');
const sandbox={console,TextEncoder,TextDecoder,URL,setTimeout,clearTimeout,atob,btoa,WebAssembly,performance,navigator:{hardwareConcurrency:2},location:{href:'http://localhost/shared/awash-browser-worker.js'}};
 sandbox.Worker=class {constructor(url){const file=path.basename(new URL(url).pathname);const child={...sandbox,location:{href:String(url)}};child.self=child;child.window=child;const c=vm.createContext(child);child.importScripts=(...names)=>names.forEach(name=>vm.runInContext(fs.readFileSync(path.resolve(shared,name),'utf8'),c,{filename:name}));child.postMessage=data=>queueMicrotask(()=>this.onmessage?.({data}));vm.runInContext(fs.readFileSync(path.join(shared,file),'utf8'),c);this.child=child;}postMessage(data){queueMicrotask(()=>this.child.onmessage({data}));}terminate(){this.onmessage=null;}};
sandbox.self=sandbox;sandbox.window=sandbox;
const context=vm.createContext(sandbox);
sandbox.importScripts=(...files)=>files.forEach(name=>vm.runInContext(fs.readFileSync(path.resolve(shared,name),'utf8'),context,{filename:name}));
vm.runInContext(fs.readFileSync(path.join(shared,'awash-browser-worker.js'),'utf8'),context);
(async()=>{
 const messages=[];sandbox.postMessage=m=>messages.push(m);
 const raw={seed:12345,born_talent_rc:0,luck_seed:12345,luck_seed_inited:true,tal_lucky:0,zizhi:151,role_id:10044,sex:1,vip:1,role_level:100,talents:[{id:271,locked:false}]};
 await sandbox.onmessage({data:{type:'search',id:1,request:{raw,targets:[271],options:{budget:1000000,limits:{maxRuntimeMs:30000}}}}});
 const reply=messages.find(m=>m.type==='result'||m.type==='error');
 assert.equal(reply?.type,'result',reply?.error);
 assert.equal(reply.result.ok,true);
 assert.equal(reply.result.route.pills,0);
 const route=convert(JSON.parse(JSON.stringify(reply.result.route)),raw,[271]);
 assert.equal(route.pills,0);
 assert.ok(route.final_slots.some(t=>t.id===271));
 // Run the actual original Korean-site WASM and replay the converted route.
 const local=path.resolve(__dirname,'../vendor/yysim');
 const native={console,TextEncoder,TextDecoder,URL,setTimeout,clearTimeout,atob,btoa,WebAssembly,performance};
 native.self=native;native.window=native;
 const nc=vm.createContext(native);
 for(const f of ['wasm_data.js','core_glue.js','data.js'])vm.runInContext(fs.readFileSync(path.join(local,f),'utf8'),nc,{filename:f});
 assert.equal(await vm.runInContext('initWasm()',nc),true);
 assert.equal(vm.runInContext('wasmInitEngine(TALENT_DATA,ZZ_DATA)',nc),true);
 native.start={mode:'seed',seed:raw.seed,luck_seed:raw.luck_seed,luck_seed_inited:true,role_id:raw.role_id,salt:0,born_rc:0,has_born_talent:true,rng_variant:'73324',zizhi:raw.zizhi,sex:1,vip:1,talents:raw.talents,tal_lucky:0,total_wash:0,total_talent_bars:0,total_pills:0,bag_pills:100000,has_bag_pills:true,gold_count:0,pity_count:0,quality_counts:{1:0,2:0,3:0,4:0},exchange_count:0,str_gift:0,con_gift:0,dex_gift:0,int_gift:0,role_level:100,role_stats:{str_val:50,con:50,dex:50,int_val:50},global_vars:{}};
 assert.equal(vm.runInContext('wasmSetState(start)',nc),true);
 for(const a of route.actions){
  if(a.kind!=='open_slot')throw Error('Unexpected synthetic route action '+a.kind);
  native.nextZi=Number(a.note.match(/15[1-4]/)[0]);
  assert.equal(vm.runInContext('(()=>{const s=wasmGetState();return wasmSetState({...s,zizhi:nextZi,str_gift:s.str_gift+100,con_gift:s.con_gift+100})})()',nc),true);
 }
 const actual=JSON.parse(vm.runInContext('JSON.stringify(wasmGetState())',nc));
 assert.equal(actual.total_pills,route.pills);
 assert.equal(actual.total_wash,route.washes);
 assert.deepEqual(actual.talents.map(t=>({id:t.id,locked:!!t.locked})),route.final_slots);
 // A nontrivial synthetic wash route must carry actual RNG state, not only an upgrade.
 const second={...raw,seed:184736291,luck_seed:0,luck_seed_inited:false,talents:[]};
 const oldCount=messages.length;
 await sandbox.onmessage({data:{type:'search',id:2,request:{raw:second,targets:[271],options:{
  budget:1000000,concurrency:1,horizon:500,earlyReturnOnRoute:true,pityQuality:true,seedQuality:true,
  stopOnFirstRoute:true,infiniteOptions:{nMax:20,count:5},
  limits:{maxRuntimeMs:45000,maxExpandedNodes:100000,maxWashSteps:200000,maxUniqueStates:100000},
  runtime:{beamWidth:50,maxDepth:60}}}}});
 const found=messages.slice(oldCount).find(m=>m.id===2&&(m.type==='result'||m.type==='error'));
 assert.equal(found?.type,'result',found?.error);
 assert.ok(found.result.route?.pills>0,'nontrivial synthetic wash route expected');
 assert.ok(found.result.route.steps?.some(step=>step.op==='wash'));
 const conversion=convert(JSON.parse(JSON.stringify(found.result.route)),second,[271]);
 assert.equal(conversion.pills,found.result.route.pills);
 assert.equal(conversion.washes,found.result.route.washes);
 // Replay a nonzero route against the same production WASM; never trust the upstream "verified" flag.
 native.start={...native.start,seed:second.seed,luck_seed:second.luck_seed,
  luck_seed_inited:false,zizhi:second.zizhi,talents:[],born_rc:second.born_talent_rc};
 assert.equal(vm.runInContext('wasmSetState(start)',nc),true);
 const startState=JSON.parse(vm.runInContext('JSON.stringify(wasmGetState())',nc));
 const washStart=startState.total_wash,pillStart=startState.total_pills;
 for(const action of conversion.actions){
  native.step=action;
  let state=JSON.parse(vm.runInContext('JSON.stringify(wasmGetState())',nc));
  while(state.total_wash-washStart<action.wash_no){
   const result=vm.runInContext('wasmDoWash()',nc);
   assert.ok(result&&!result.error,'production WASM wash');
   state=JSON.parse(vm.runInContext('JSON.stringify(wasmGetState())',nc));
  }
  if(action.kind==='open_slot'){
   native.nextZi=Number(action.note.match(/15[1-4]/)[0]);
   assert.equal(vm.runInContext('(()=>{const s=wasmGetState();return wasmSetState({...s,zizhi:nextZi,str_gift:(s.str_gift||0)+100,con_gift:(s.con_gift||0)+100})})()',nc),true);
  }else if(action.kind==='lock'||action.kind==='unlock'){
   const id=action.talent_id,locked=action.kind==='lock';
   const state=JSON.parse(vm.runInContext('JSON.stringify(wasmGetState())',nc));
   assert.ok(state.talents.some(t=>t.id===id),'lock target exists');
   native.updated={...state,talents:state.talents.map(t=>t.id===id?{...t,locked}:t)};
   assert.equal(vm.runInContext('wasmSetState(updated)',nc),true);
  }else if(action.kind==='exchange'){
   const state=JSON.parse(vm.runInContext('JSON.stringify(wasmGetState())',nc));
   const index=state.talents.findIndex(t=>t.id===action.from_id);
   assert.ok(index>=0,'exchange source exists');
   native.exchangeIndex=index;
   const result=vm.runInContext('wasmExchangeTalent(exchangeIndex)',nc);
   assert.ok(result&&!result.error);
   assert.ok(JSON.parse(vm.runInContext('JSON.stringify(wasmGetState())',nc)).talents.some(t=>t.id===action.to_id));
  }else assert.equal(action.kind,'wash_to');
 }
 const actualNonzero=JSON.parse(vm.runInContext('JSON.stringify(wasmGetState())',nc));
 assert.equal(actualNonzero.total_pills-pillStart,conversion.pills,'native pill cost');
 assert.equal(actualNonzero.total_wash-washStart,conversion.washes,'native wash count');
 assert.deepEqual(actualNonzero.talents.map(t=>({id:t.id,locked:!!t.locked})),conversion.final_slots);
 console.log('Original AWASH: zero/nonzero paths replayed against production Korean WASM');
})().catch(e=>{console.error(e);process.exitCode=1});
