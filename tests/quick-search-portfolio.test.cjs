'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {eligible,valid,run}=require('../engine/quick-search-portfolio.js');
const talents={1:{pinzhi:4,name:'a'},2:{pinzhi:4,name:'b'},3:{pinzhi:3,name:'c'},4:{pinzhi:2,name:'d'},5:{pinzhi:4,name:'e'},6:{pinzhi:4,name:'f'}};
const ids=[1,2,3,4],state={zizhi:154,luck_seed_inited:true,talents:[]};
const r=(p,extra={})=>({pills:p,washes:10,pad:0,exchanges:1,native_verified:true,actions:[{kind:'wash_to'}],final_slots:ids.map(id=>({id})),...extra});
const data=routes=>({nativeFunction:'wasmSearchWashRoutes',result:{routes},nativeDiagnostics:{method:'baseline'},nameIds:{}});
function exercise({base,extra,baseDelay=5,extraDelay=2,maxWait=80,extraWait=50,baselineGrace=50}){
 const stopped=[],posted=[];
 class FakeWorker{
  constructor(url){this.extra=url.includes('quick-supplement');this.timers=[];}
  postMessage(msg){posted.push(msg);const p=this.extra?extra:base;if(p===null)return;
   this.timers.push(setTimeout(()=>{if(this.extra){
    for(const route of p)this.onmessage({data:{kind:'nangman-quick-candidate',requestId:7,route}});
    this.onmessage({data:{kind:'nangman-quick-supplement-result',requestId:7,ok:true,route:p.at(-1)}});
   }else this.onmessage({data:{kind:'nangman-native-auto-result',requestId:7,ok:true,data:data(p)}});},this.extra?extraDelay:baseDelay));}
  terminate(){stopped.push(this.extra);this.timers.forEach(clearTimeout);}
 }
 return run({WorkerClass:FakeWorker,requestId:7,state,request:{desired_ids:ids,horizon:2500,max_pad:0,top_n:8,search_mode:'quick'},talents,maxWait,extraWait,baselineGrace})
  .then(result=>({result,stopped,posted}));
}
test('eligible mixed four including green/blue; no change to smaller sets or initialized pure',()=>{
 assert(eligible(ids,state,talents));assert(eligible([1,2,5,6],{zizhi:153,luck_seed_inited:false},talents));
 assert(!eligible([1,2,5,6],state,talents));assert(!eligible([1,3,4],state,talents));
});
test('supplement gate rejects partial, unverified, out-of-range and nonnumeric',()=>{
 for(const route of [r(10,{native_verified:false}),r(10,{pills:null}),r(10,{washes:2501}),r(10,{final_slots:[{id:1}]})])assert(!valid(route,ids,2500));
 assert(valid(r(10),ids,2500));
});
test('lower verified result retained, baseline kept as fallback',async()=>{
 const {result,stopped,posted}=await exercise({base:[r(80)],extra:[r(100),r(60)]});
 assert.deepEqual(result.result.routes.map(x=>x.pills),[60,80]);
 assert.equal(result.nativeDiagnostics.quickSupplement.improved,true);
 assert.equal(posted.length,2);assert.deepEqual(posted[0].state,posted[1].state);assert(stopped.includes(true)&&stopped.includes(false));
});
test('higher/unverified supplemental route cannot worsen existing route',async()=>{
 const {result}=await exercise({base:[r(80)],extra:[r(10,{native_verified:false}),r(90)]});
 assert.equal(result.result.routes[0].pills,80);
});
test('hard cutoff keeps independently replayed route',async()=>{
 const {result}=await exercise({base:null,extra:[r(60)],maxWait:30});
 assert.equal(result.result.routes[0].pills,60);assert.equal(result.nativeDiagnostics.workerTimedOut,true);
});
test('supplemental timeout cannot prevent existing baseline return',async()=>{
 const {result}=await exercise({base:[r(80)],extra:null,baselineGrace:3});
 assert.equal(result.result.routes[0].pills,80);
});
