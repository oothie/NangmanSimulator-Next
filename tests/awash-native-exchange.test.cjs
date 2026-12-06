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
let explored=0,converted=0,divergent=0,identical=0;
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
   }
  }
 }
}
assert.ok(explored>0,'synthetic upstream source should produce at least one real exchange');
assert.equal(converted,explored);
console.log('PASS native AWASH exchange samples:',explored,'converted; divergent carrier/removed:',divergent,'same-id outputs:',identical);
