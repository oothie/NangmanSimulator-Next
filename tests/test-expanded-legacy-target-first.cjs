/* Regression: phase-5 pure four-purple expanded mode uses native WASM pad
 * passes without the later cost-graph chain; quick mode stays unchanged.
 * Synthetic WASM fixture only; no real user save or seed is embedded.
 */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const script=fs.readFileSync(path.join(__dirname,
 '../vendor/yysim/native-auto-search-worker.js'),'utf8');
const clone=x=>JSON.parse(JSON.stringify(x));
const desired=[271,272,250,266];
const catalog=Object.fromEntries([248,249,250,266,271,272].map(id=>
 [id,{name:'T'+id,pinzhi:4,type:id>=248&&id<=250?248:id}]));
const initial={zizhi:154,total_wash:0,total_pills:0,bag_pills:50,
 has_bag_pills:true,talents:[271,272,249,250].map(id=>({id,locked:false}))};
const nativeRoute={pills:27,washes:920,exchanges:1,pad:0,
 final_slots:desired.map(id=>({id,locked:false})),
 actions:[{kind:'wash_to',wash_no:920}]};
async function run(mode){
 const stages=[],messages=[];
 let state=clone(initial),onmessage=null,initialBest=null;
 const self={
  window:null,
  addEventListener:(_event,fn)=>{onmessage=fn},
  postMessage:packet=>messages.push(packet),
  YYWashNativeSearchGuard:{
   canonicalJson:value=>JSON.stringify(value),
   run:({search},request)=>search(request),
  },
  YYWashPurpleAnchorMixed:{requestShape:()=>null},
  YYWashColorOnly:{shape:()=>false,mixedShape:()=>false},
  YYWashExpandedChain:{
   run:async options=>{
    stages.push('chain');
    initialBest=options.initialBest;
    return {routes:[],scanned:0,diagnostics:{initialBest}};
   }
  },
 };
 self.window=self;
 const importScripts=(...names)=>{
  if(names.some(name=>name.includes('expanded-shenmai-branches.js'))){
   self.YYWashExpandedShenmaiBranches={
    create:()=>({run:async()=>({routes:[],attempted:0,verified:0,limited:false})})
   };
  }
 };
 const search=request=>{
  stages.push('native:'+request.desired_ids.join(','));
  return {routes:request.desired_ids.join(',')===desired.join(',')?
   [nativeRoute]:[],scanned:1,error:null};
 };
 const context={self,importScripts,
  initWasm:async()=>true,wasmInitEngine:()=>true,
  wasmSetState:next=>(state=clone(next),true),
  wasmGetState:()=>clone(state),wasmSearchWashRoutes:search,
  wasmDoWash:()=>null,wasmExchangeTalent:()=>({success:false}),
  wasmGetConflicts:()=>[],TALENT_DATA:catalog,ZZ_DATA:{},
  setTimeout,clearTimeout,console,Promise,Number,Math,Error,JSON,Object,Array,Set,
 };
 vm.runInNewContext(script,context,{filename:'native-auto-search-worker.js'});
 await onmessage({data:{kind:'nangman-native-auto-search',requestId:11,
  state:initial,request:{
   desired_ids:desired,max_pad:0,horizon:2500,top_n:8,
   search_mode:mode,
  }}});
 const final=messages.find(p=>p.kind==='nangman-native-auto-result');
 const early=messages.find(p=>p.kind==='nangman-native-auto-progress'&&
  p.data?.partialResult?.result?.routes?.length);
 return {stages,final,early,initialBest,restored:
  JSON.stringify(initial)===JSON.stringify(state)};
}
(async()=>{
 const expanded=await run('expanded');
 assert.equal(expanded.final?.ok,true);
 assert.equal(expanded.stages[0],'native:'+desired.join(','));
 assert.ok(!expanded.stages.includes('chain'),'pure four-purple mode must bypass expanded chain');
 assert.ok(expanded.stages.some(stage=>stage==='native:'+desired.join(',')),
  'expanded native pad passes must still search the original targets');
 assert.equal(expanded.early?.data?.bestPills,27);
 assert.equal(expanded.initialBest,null);
 assert.equal(expanded.final.data.result.routes[0].pills,27);
 assert.equal(expanded.restored,true);
 const quick=await run('quick');
 assert.equal(quick.final?.ok,true);
 assert.deepEqual(quick.stages,['native:'+desired.join(',')]);
 assert.equal(quick.initialBest,null);
 assert.equal(quick.early,undefined);
 assert.equal(quick.restored,true);
 console.log('expanded native-only 4-purple rollback and unchanged quick search passed');
})().catch(e=>{console.error(e);process.exitCode=1});
