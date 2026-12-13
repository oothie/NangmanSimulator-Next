/* Synthetic worker routing regression: no save/seed examples. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const code=fs.readFileSync(path.resolve(__dirname,
 '../vendor/yysim/native-auto-search-worker.js'),'utf8');
const grades={271:4,272:4,250:4,266:4,204:3,205:2};
const mkRoute=(goals,cost,kind)=>({
 pills:cost,washes:1,exchanges:0,pad:0,native_verified:true,
 actions:[{kind:'wash_to',wash_no:1,pills_after:cost,note:kind}],
 final_slots:goals.map(id=>({id,locked:false}))
});
async function evaluate(goals,expanded,incumbent){
 const calls=[],messages=[];
 let state={role_id:101,zizhi:153,total_wash:0,total_pills:0,
  talents:[{id:170,locked:false},{id:171,locked:false}]};
 const sandbox={console,setTimeout,clearTimeout,
  TALENT_DATA:Object.fromEntries(Object.entries(grades).map(([id,pinzhi])=>
   [id,{name:'talent-'+id,pinzhi,type:Number(id)}])),
  ZZ_DATA:{},importScripts:()=>{},initWasm:async()=>true,
  wasmInitEngine:()=>true,wasmSetState:x=>{state=JSON.parse(JSON.stringify(x));return true},
  wasmGetState:()=>JSON.parse(JSON.stringify(state)),
  wasmDoWash:()=>({}),wasmExchangeTalent:()=>({}),wasmGetConflicts:()=>({}),
  wasmSearchWashRoutes:()=>({})};
 sandbox.self=sandbox;sandbox.window=sandbox;
 sandbox.postMessage=m=>messages.push(m);
 sandbox.addEventListener=(kind,cb)=>{if(kind==='message')sandbox.onmessage=cb};
 sandbox.YYWashNativeSearchGuard={
  canonicalJson:JSON.stringify,
  run:(_,request)=>{
   calls.push({kind:'native',request});
   return {routes:[mkRoute(request.desired_ids,10,'purple-native')],scanned:5};
  }
 };
 sandbox.YYWashExpandedChain={run:async args=>{
  calls.push({kind:'chain',limit:args.timeBudgetMs,best:args.initialBest});
  const routes=[mkRoute(args.desiredIds,12,'chain'),
   {...mkRoute(args.desiredIds,1,'unverified'),native_verified:false}];
  args.onVerifiedCandidate?.(routes);
  return {routes,diagnostics:{method:'chain'}};
 }};
 sandbox.YYWashPurpleAnchorMixed={
  requestShape:ids=>ids.some(id=>grades[id]===4)&&ids.some(id=>grades[id]!==4)?
   {purple:ids.filter(id=>grades[id]===4),colors:ids.filter(id=>grades[id]!==4)}:null,
  run:async args=>{
   calls.push({kind:'anchor',limit:args.timeBudgetMs,best:args.initialBest});
   const routes=[mkRoute(args.desiredIds,9,'anchor')];
   args.onVerifiedCandidate?.(routes);
   return {routes,diagnostics:{method:'anchor'}};
  }
 };
 sandbox.YYWashColorOnly={
  shape:ids=>ids.every(id=>grades[id]!==4),
  mixedShape:ids=>ids.some(id=>grades[id]===4)&&ids.some(id=>grades[id]!==4),
  run:async args=>{
   calls.push({kind:'color',limit:args.timeBudgetMs,best:args.initialBest,
    expandedPolicies:args.expandedPolicies});
   // Match the production worker's bounded prepass, all-color and mixed supplemental stages.
   const cost=!args.expandedPolicies?11:!args.deepSearch?15:
    args.desiredIds.every(id=>grades[id]!==4)?7:8;
   const routes=[mkRoute(args.desiredIds,cost,'color')];
   args.onVerifiedCandidate?.(routes);
   return {routes,diagnostics:{method:'cost-first'}};
  }
 };
 const context=vm.createContext(sandbox);
 vm.runInContext(code,context,{filename:'native-auto-search-worker.js'});
 await sandbox.onmessage({data:{kind:'nangman-native-auto-search',
  requestId:1,state,request:{desired_ids:goals,max_pad:5,
   horizon:2500,top_n:8,...(expanded?{search_mode:'expanded'}:{}),
   ...(incumbent!=null?{initial_best:incumbent}:{})}}});
 const final=messages.findLast(x=>x.kind==='nangman-native-auto-result');
 assert.equal(final?.ok,true,final?.error);
 assert.deepEqual(final.data.result.routes[0].final_slots.map(x=>x.id),
  goals);
 assert.deepEqual(sandbox.wasmGetState(),{role_id:101,zizhi:153,
  total_wash:0,total_pills:0,
  talents:[{id:170,locked:false},{id:171,locked:false}]});
 return {calls,messages,final:final.data};
}
(async()=>{
 const mixed=await evaluate([271,272,250,204],true,20);
 assert.equal(mixed.final.result.routes[0].pills,8,
  'native mixed expanded must find a cheaper route than the quick ceiling');
 assert.deepEqual(mixed.calls.map(x=>x.kind).slice(0,4),
  ['color','chain','anchor','color']);
 assert.deepEqual(mixed.calls.filter(x=>x.kind==='color').map(x=>x.limit),
  [12000,30000]);
 assert.equal(mixed.calls.filter(x=>x.kind==='color').at(-1).best,9,
  'supplement must receive the cheapest verified previous bound');
 assert.ok(mixed.final.result.routes.every(r=>r.native_verified),'unverified low cost must never be returned');
 assert.equal(mixed.calls.find(x=>x.kind==='anchor').best,12,
  'anchor must receive verified quick/prepass/chain upper bound');
 assert.ok(mixed.messages.some(x=>x.kind==='nangman-native-auto-progress'&&
  x.data?.phase==='expanded-candidate'));
 const color=await evaluate([204,205],true,25);
 assert.equal(color.final.result.routes[0].pills,7,
  'all lower-grade expanded must improve its first route');
 assert.deepEqual(color.calls.map(x=>x.kind),['color','chain','color']);
 assert.deepEqual(color.calls.filter(x=>x.kind==='color').map(x=>x.limit),[12000,55000]);
 assert.equal(color.calls.filter(x=>x.kind==='color').at(-1).best,12,
  'all-color cost-first phase must use the verified chain bound');
 assert.ok(color.final.result.routes.every(r=>r.native_verified));
 const purple=await evaluate([271,272,250,266],true);
 assert.equal(purple.final.result.routes[0].pills,10);
 assert.ok(purple.calls.length>0&&purple.calls.every(x=>x.kind==='native'),
  'four-purple expanded retains its native-only pad behavior');
 const quick=await evaluate([204,205],false);
 assert.deepEqual(quick.calls.map(x=>x.kind),['color'],
  'quick search skips all expanded-only branches');
 console.log('PASS color prepass, mixed improvements, time budget, purple-only and quick isolation');
})().catch(e=>{console.error(e);process.exitCode=1});
