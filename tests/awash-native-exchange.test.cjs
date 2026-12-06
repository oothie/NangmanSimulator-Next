/* Exercise real upstream AWASH replacement steps, including divergent
 * carrierId/removedId, against our adapter without any personal save. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {convert}=require('../engine/awash-adapter.js');
const shared=path.resolve(__dirname,'../vendor/awash/web/shared'),root=path.resolve(__dirname,'../vendor/awash/web');
const sandbox={console,TextEncoder,TextDecoder,URL,setTimeout,clearTimeout,atob,btoa,WebAssembly,performance,
 navigator:{hardwareConcurrency:2}};
sandbox.self=sandbox;sandbox.window=sandbox;
const context=vm.createContext(sandbox);
sandbox.importScripts=(...files)=>files.forEach(name=>{
 const file=name.startsWith('../awash/')?path.resolve(root,name.slice(3)):path.resolve(shared,name);
 vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:name});
});
vm.runInContext(fs.readFileSync(path.join(shared,'awash-browser-worker.js'),'utf8'),context);
const chooseMasks=(ids)=>Array.from({length:1<<ids.length},(_,m)=>ids.filter((_,i)=>m&(1<<i)));
const nativeSandbox={console,TextEncoder,TextDecoder,URL,setTimeout,clearTimeout,atob,btoa,WebAssembly,performance};
nativeSandbox.self=nativeSandbox;nativeSandbox.window=nativeSandbox;
const nativeContext=vm.createContext(nativeSandbox);
const nativeDir=path.resolve(__dirname,'../vendor/yysim');
const nativeReady=(async()=>{
 for(const file of ['wasm_data.js','core_glue.js','data.js'])
  vm.runInContext(fs.readFileSync(path.join(nativeDir,file),'utf8'),nativeContext,{filename:file});
 assert.equal(await vm.runInContext('initWasm()',nativeContext),true);
 assert.equal(vm.runInContext('wasmInitEngine(TALENT_DATA,ZZ_DATA)',nativeContext),true);
})();
let explored=0,converted=0,divergent=0,identical=0,nativeCompared=0,nativeMatched=0;
(async()=>{
for(const seed of [12345,184736291,443122,51232,91189]){
 for(const ids of [[271,272,249,250],[248,249,250,271],[271,250,266,249],[271,272,248,250]]){
  const raw={seed,born_talent_rc:0,luck_seed:seed,luck_seed_inited:true,tal_lucky:0,
   zizhi:154,role_id:10044,sex:1,vip:1,role_level:100,
   talents:ids.map(id=>({id,locked:false}))};
  let adapter;
  try{adapter=sandbox.WashSearchV2.createRuleAdapter(raw)}catch{continue}
  const state=adapter.start.state;
  const candidates=chooseMasks(state.talents).filter(x=>x.length<=3);
  for(const mask of candidates){
   let positions=[];
   try{positions=adapter.replaceablePositions(state,mask)}catch{continue}
   for(const pos of positions){
    let result;
    try{result=adapter.replace(state,pos,mask)}catch{continue}
    if(!result?.addedId||!result?.state?.talents)continue;
    explored++;
    const carrierId=Number(state.talents[pos]),removedId=Number(result.removedId),
      addedId=Number(result.addedId);
    const from=ids.map(id=>({id,locked:mask.includes(id)}));
    const to=result.state.talents.map(id=>({id:Number(id),locked:mask.includes(Number(id))}));
    const route={washes:0,pills:0,steps:[{op:'exchange',carrierId,removedId,addedId,
      lockIds:mask,after:{talents:to}}]};
    let convertedRoute;
    try{convertedRoute=convert(route,{zizhi:154,talents:from},[addedId])}
    catch(e){throw Error('Native upstream exchange step rejected by bridge: '+String(e.message))}
    assert.ok(convertedRoute.actions.some(a=>a.kind==='exchange'));
    converted++;
    if(removedId!==carrierId)divergent++;
    if(removedId===addedId)identical++;
    if(nativeCompared<20){
      await nativeReady;
      nativeCompared++;
      const nativeStart={mode:'seed',seed,luck_seed:seed,luck_seed_inited:true,
       role_id:10044,salt:0,born_rc:0,has_born_talent:true,rng_variant:'73324',
       zizhi:154,sex:1,vip:1,talents:from,tal_lucky:0,total_wash:0,
       total_talent_bars:0,total_pills:0,bag_pills:100000,has_bag_pills:true,
       gold_count:0,pity_count:0,quality_counts:{1:0,2:0,3:0,4:0},
       exchange_count:0,str_gift:0,con_gift:0,dex_gift:0,int_gift:0,
       role_level:100,role_stats:{str_val:50,con:50,dex:50,int_val:50},global_vars:{}};
      nativeSandbox.testState=nativeStart;
      const applied=vm.runInContext('wasmSetState(testState)',nativeContext);
      if(applied){
        nativeSandbox.testIndex=pos;
        const action=vm.runInContext('wasmExchangeTalent(testIndex)',nativeContext);
        const nativeResult=JSON.parse(vm.runInContext('JSON.stringify(wasmGetState())',nativeContext));
        if(action&&!action.error&&nativeResult.talents.some(t=>Number(t.id)===addedId))nativeMatched++;
      }
    }
   }
  }
 }
}
assert.ok(explored>0,'synthetic upstream source should produce at least one real exchange');
assert.equal(converted,explored);
assert.ok(nativeCompared>0,'synthetic Korean WASM exchanges should execute');
assert.equal(nativeMatched,nativeCompared,'upstream exchange steps must reproduce under Korean native WASM');
console.log('PASS native AWASH exchange samples:',explored,'converted; divergent carrier/removed:',divergent,'same-id outputs:',identical,'native-replay:',nativeMatched+'/'+nativeCompared);
})().catch(e=>{console.error(e);process.exitCode=1});
