/* Synthetic route inspector regression. No save, account, or game RNG. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),
 path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../vendor/yysim/engine-host.html'),'utf8');
const code=html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(code,'inline host handler missing');
const cp=x=>JSON.parse(JSON.stringify(x));
function setup(original){
 let live=cp(original),messages=[],handler=null,mode='normal';
 const parent={postMessage:x=>messages.push(cp(x))};
 const root={
  console,setTimeout,clearTimeout,Promise,location:{origin:'http://localhost'},
  parent,TALENT_DATA:{11:{name:'saved-lock'},20:{name:'target'},30:{name:'locked-filler'}},
  ZZ_DATA:{},EMBEDDED_WASM_B64:'fake',
  initWasm:async()=>true,wasmInitEngine:()=>true,
  wasmSetState:x=>(live=cp(x),true),wasmGetState:()=>cp(live),
  wasmDoWash:()=>{
   const locked=live.talents.filter(t=>t.locked);
   const next=live.total_wash+1;
   live.total_wash=next;live.total_pills+=3;
   live.talents=locked.length?
    [...locked,{id:30,locked:false}]:
    [{id:20,locked:false},{id:11,locked:false}];
   return {success:true};
  },
  wasmExchangeTalent:()=>({error:'synthetic no exchange'}),
  addEventListener:(event,fn)=>{handler=fn},
  YYWashNativeSearchGuard:{canonicalJson:x=>JSON.stringify(x)}
 };
 root.window=root;vm.runInNewContext(code,root,{filename:'engine-host.html'});
 async function call(op,payload,id){
  const requestId=id??messages.length+1;
  await handler({origin:root.location.origin,source:parent,
   data:{kind:'nangman-engine-command',requestId,op,payload}});
  const match=messages.findLast(m=>m.requestId===requestId);
  assert.ok(match,op+' did not reply');assert.equal(match.ok,true,JSON.stringify(match.data));
  return match.data;
 }
 return {call,get:()=>cp(live),initial:cp(original)};
}
(async()=>{
 const absolute=setup({role_id:101,zizhi:152,total_wash:20,total_pills:60,
  talents:[{id:11,locked:false}]});
 await absolute.call('init');
 const actions=[{kind:'wash_to',wash_no:21,pills_after:3},
   {kind:'lock',talent_id:20,wash_no:22,pills_after:6}];
 const result=await absolute.call('inspect-route',{actions,washes:2,pills:6,
  finalSlots:[{id:20,locked:true},{id:11,locked:false}]});
 assert.equal(result.verified,true,JSON.stringify(result));
 assert.equal(result.washNumbering,'absolute');
 assert.equal(result.stepSlots.length,2);
 assert.deepEqual(result.stepCounters.map(x=>x.wash),[1,2]);
 assert.deepEqual(absolute.get(),absolute.initial);
 const locked=setup({role_id:102,zizhi:152,total_wash:0,total_pills:0,
  talents:[{id:11,locked:true}]});
 await locked.call('init');
 const output=await locked.call('inspect-route',{
  actions:[{kind:'wash_to',wash_no:1,pills_after:3},
   {kind:'lock',talent_id:20,wash_no:1,pills_after:3}],
  washes:1,pills:3,
  finalSlots:[{id:20,locked:true},{id:11,locked:false}]});
 assert.equal(output.verified,true,JSON.stringify(output));
 assert.deepEqual(output.initialUnlockIds,[11]);
 assert.equal(output.washNumbering,'relative');
 assert.deepEqual(locked.get(),locked.initial);
 const bad=await locked.call('inspect-route',{
  actions:[{kind:'lock',talent_id:999,wash_no:0,pills_after:0}],
  washes:0,pills:0,finalSlots:[{id:999,locked:true}]});
 assert.equal(bad.verified,false,'invalid route must never be accepted');
 assert.equal(bad.failedStep,1);
 assert.ok(/대상 재능/.test(bad.error));
 assert.deepEqual(locked.get(),locked.initial);
 console.log('PASS inspector absolute wash offsets, unlocked save fallback, exact final replay, invalid route rejection and state restoration');
})().catch(e=>{console.error(e);process.exitCode=1});
