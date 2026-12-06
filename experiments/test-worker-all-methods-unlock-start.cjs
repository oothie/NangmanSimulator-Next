/* Synthetic worker integration: expanded mixed searches must all start from
 * a fully released copy of a locked saved state. No actual save or seed. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'../vendor/yysim/native-auto-search-worker.js'),'utf8');
const cp=x=>JSON.parse(JSON.stringify(x));
const catalog={271:{name:'purple-a',pinzhi:4,type:271},
 272:{name:'purple-b',pinzhi:4,type:272},
 250:{name:'purple-c',pinzhi:4,type:248},
 204:{name:'blue-goal',pinzhi:3,type:204},
 170:{name:'filler-a',pinzhi:1,type:170},
 171:{name:'filler-b',pinzhi:1,type:171}};
const desired=[271,272,250,204];
const initial={zizhi:153,total_wash:0,total_pills:0,
 talents:[{id:170,locked:true},{id:171,locked:true}]};
async function check(mode){
 let state=cp(initial);
 const stages=[],messages=[];
 const sample=()=>({
  pills:30,washes:5,exchanges:0,
  actions:[{kind:'wash_to',wash_no:5,pills_after:30}],
  final_slots:desired.map(id=>({id,locked:false})),native_verified:true});
 const root={console,setTimeout,clearTimeout,
  TALENT_DATA:catalog,ZZ_DATA:{},importScripts:()=>{},
  initWasm:async()=>true,wasmInitEngine:()=>true,
  wasmSetState:x=>(state=cp(x),true),
  wasmGetState:()=>cp(state),
  wasmDoWash:()=>({success:true}),
  wasmExchangeTalent:()=>({error:'not eligible'}),
  wasmGetConflicts:()=>[],
  wasmSearchWashRoutes:()=>({routes:[],scanned:0}),
  YYWashNativeSearchGuard:{
   canonicalJson:JSON.stringify,
   run:()=>({routes:[],scanned:0})
  },
  YYWashPurpleAnchorMixed:{
   requestShape:()=>({purple:[271,272,250],colors:[204]}),
   run:async()=>{stages.push({type:'anchor',locks:state.talents.filter(t=>t.locked).length});return {routes:[sample()],scanned:0}}
  },
  YYWashColorOnly:{
   shape:()=>false,mixedShape:()=>true,
   run:async()=>{stages.push({type:'color',locks:state.talents.filter(t=>t.locked).length});return {routes:[sample()],scanned:0}}
  },
  YYWashExpandedChain:{
   run:async()=>{stages.push({type:'chain',locks:state.talents.filter(t=>t.locked).length});return {routes:[sample()],scanned:0}}
  },
  postMessage:x=>messages.push(cp(x)),
  addEventListener:(name,fn)=>{if(name==='message')root.onmessage=fn}
 };
 root.self=root;root.window=root;
 vm.runInNewContext(code,root,{filename:'native-auto-search-worker.js'});
 await root.onmessage({data:{kind:'nangman-native-auto-search',requestId:9,
  state:cp(initial),request:{desired_ids:desired,max_pad:0,horizon:900,top_n:8,
    ...(mode==='expanded'?{search_mode:'expanded',initial_best:3500}:{})}}});
 const final=messages.findLast(x=>x.kind==='nangman-native-auto-result');
 assert.equal(final?.ok,true,final?.error);
 assert.deepEqual(cp(state),initial,'worker must restore original saved locks');
 if(mode==='expanded'){
  assert.ok(stages.length>=3);
  assert.ok(stages.every(x=>x.locks===0),
   'every search method must begin with ALL saved locks released: '+JSON.stringify(stages));
  const prefixes=final.data.result.routes[0].actions.slice(0,2);
  assert.deepEqual(prefixes.map(a=>[a.kind,a.talent_id,a.wash_no]),
   [['unlock',170,0],['unlock',171,0]]);
  for(const m of messages.filter(x=>x.kind==='nangman-native-auto-progress'&&
    x.data?.partialResult?.result?.routes?.length)){
   const acts=m.data.partialResult.result.routes[0].actions;
   assert.deepEqual(acts.slice(0,2).map(a=>a.kind),['unlock','unlock']);
  }
 }else{
  assert.ok(stages.length>=1&&stages.every(x=>x.locks===2),
   'quick search must keep its original starting behavior');
  assert.equal(final.data.result.routes[0].actions[0].kind,'wash_to');
 }
 return stages;
}
(async()=>{
 const expanded=await check('expanded');
 const quick=await check('quick');
 console.log('PASS worker unlock-all mixed expanded across methods, complete route prefixes, original restoration, quick isolation',expanded.length,quick.length);
})().catch(e=>{console.error(e);process.exitCode=1});
