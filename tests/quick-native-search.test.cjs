'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const code=read('vendor/yysim/quick-native-search-worker.js');
test('quick runtime is exact upstream binary and does not import expanded modules',()=>{
 const c=vm.createContext({});
 for(let i=0;i<8;i++)vm.runInContext(read('vendor/yysim/quick-latest/wasm-part-'+i+'.js'),c);
 vm.runInContext(read('vendor/yysim/quick-latest/wasm_data.js'),c);
 assert.equal(crypto.createHash('sha256').update(Buffer.from(c.EMBEDDED_WASM_B64,'base64')).digest('hex'),'40218a1ef9816dec7d76060ec211334e536694d6c44fdac609ecb1cd99d9f6d2');
 assert.doesNotMatch(code,/importScripts\([^;]*(expanded-|pure-relay-)/);
 for(const name of ['engine-worker.js','engine-host.html']){
  const host=read('vendor/yysim/'+name);assert.match(host,/new Worker\(searchMode==='quick'\?'\.\/quick-native-search-worker\.js[^']*':'\.\/native-auto-search-worker\.js/);
 }
 assert.doesNotMatch(read('vendor/yysim/native-auto-search-worker.js'),/quick-latest/);
});
async function run(ids,mode='quick'){
 const calls=[],messages=[],state={talents:[],total_pills:0,total_wash:0};
 const grades={1:4,2:4,3:4,4:4,5:3,6:2,7:3,8:2};
 const route=(ids,pills)=>({pills,washes:1,final_slots:ids.map(id=>({id,locked:false})),actions:[],native_verified:true});
 const box={TALENT_DATA:Object.fromEntries(Object.entries(grades).map(([id,pinzhi])=>[id,{name:String(id),pinzhi,type:+id}])),ZZ_DATA:{},
  initWasm:async()=>true,wasmInitEngine:()=>true,wasmSetState:()=>true,wasmGetState:()=>state,wasmSearchWashRoutes:()=>{},wasmDoWash:()=>{},wasmExchangeTalent:()=>{},
  importScripts:(...files)=>calls.push(...files),postMessage:m=>messages.push(m),addEventListener:(_,cb)=>box.handler=cb,
  YYWashNativeSearchGuard:{statesEqual:(a,b)=>JSON.stringify(a)===JSON.stringify(b),run:(_,r)=>{calls.push('native');return {routes:[route(r.desired_ids,10)]}}},
  YYWashPurpleAnchorMixed:{requestShape:ids=>ids.some(i=>grades[i]===4)&&ids.some(i=>grades[i]!==4)?{purple:ids.filter(i=>grades[i]===4)}:null,run:async a=>{assert.equal(a.expanded,false);calls.push('anchor');return {routes:[route(a.desiredIds,20)]}}},
  YYWashColorOnly:{shape:ids=>ids.every(i=>grades[i]!==4),mixedShape:()=>true,run:async a=>{assert.equal(a.expandedPolicies,false);assert.equal(a.deepSearch,false);calls.push('color');return {routes:[route(a.desiredIds,15)]}}},
  YYPureSameIdClosure:{run:()=>({routes:[]})}};
 box.self=box;vm.runInNewContext(code,box);
 await box.handler({data:{kind:'nangman-native-auto-search',requestId:1,state,request:{desired_ids:ids,search_mode:mode}}});
 return {calls,final:messages.at(-1)};
}
for(const ids of [[1],[1,2],[1,2,3],[1,2,3,4],[5],[5,6,7,8],[1,5],[1,5,6,7],[1,2,5,6],[1,2,3,5]]){
 test('quick route '+ids.join(','),async()=>{
  const {calls,final}=await run(ids);assert.equal(final.ok,true,final.error);
  assert.deepEqual(Array.from(final.data.result.routes[0].final_slots,x=>x.id),ids);
  assert.equal(calls.includes('native'),ids.every(i=>i<=4));assert.equal(calls.includes('anchor'),ids.some(i=>i<=4)&&ids.some(i=>i>4));
  if(ids.some(i=>i>4)&&ids.filter(i=>i<=4).length<=2)assert(calls.includes('color'));
 });
}
test('expanded request rejected by quick worker',async()=>assert.equal((await run([1,2,3,4],'expanded')).final.ok,false));
