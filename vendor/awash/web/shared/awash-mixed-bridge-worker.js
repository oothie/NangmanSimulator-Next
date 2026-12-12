/* Korean AWASH extensions. The original worker and RNG/transitions stay
 * unchanged. Mixed grade targets run through the original WashSearchV2
 * engine with the all-grade goal acceptance in wash_search_core.js.
 * All computation stays inside this same-origin Web Worker. */
'use strict';
importScripts('./awash-browser-worker.js','./awash-mixed-forward.js?rev=20261212-prefix-reuse');
const upstreamHandler=self.onmessage;
self.onmessage=async event=>{
 const message=event.data||{};
 if(message.type!=='search')return upstreamHandler(event);
 const request=message.request||{};
 // Normalize on the worker boundary for ALL goals, including the original
 // purple-only search. Saved locks never constrain an improved search.
 const raw={...(request.raw||{}),talents:(request.raw?.talents||[]).map(t=>
  t&&typeof t==='object'?{...t,locked:false,Lock:false}:t)};
 const targets=Array.isArray(request.targets)?request.targets.map(Number):[];
 const mixed=targets.some(id=>{
  const talent=self.TALENT_DATA?.[String(id)];
  return talent&&Number(talent.pinzhi)!==4;
 });
 if(!mixed)return upstreamHandler({data:{...message,request:{...request,raw}}});
 try{
  if(!targets.length||targets.length>4||targets.some(id=>!self.TALENT_DATA?.[String(id)]))
   throw Error('혼합 재능 목표가 올바르지 않습니다');
  const o=request.options||{};
  // Try the original source RNG with progressive goal locks before the
  // specialized beam search. This preserves green/blue goals that are
  // otherwise pruned by purple-centric heuristics.
  const forward=self.NangmanMixedForward.forward(raw,targets,o);
  const originalBudget=Math.max(1,Number(o.budget)||1000000);
  // Equal-pill routes may still use fewer washes. Keep the incumbent inclusive.
  const restrictedBudget=forward?.route&&Number.isFinite(forward.route.pills)
   ?Math.min(originalBudget,Math.max(1,forward.route.pills)):originalBudget;
  let result;
  try{result=self.WashSearchV2.search(raw,targets,{
   budget:restrictedBudget,
   limits:{maxRuntimeMs:Math.min(600000,Number(o.limits?.maxRuntimeMs)||600000),
    maxExpandedNodes:Math.min(500000,Number(o.limits?.maxExpandedNodes)||500000),
    maxWashSteps:Math.min(2000000,Number(o.limits?.maxWashSteps)||2000000),
    maxUniqueStates:Math.min(300000,Number(o.limits?.maxUniqueStates)||300000)},
   // Forward the colored extended-search limits instead of silently
   // reducing them to the legacy 1000-wash / 24-chain-width envelope.
   // Purple-only calls still pass directly to the untouched upstream worker.
   runtime:{beamWidth:Math.min(240,Number(o.runtime?.beamWidth)||150),
    chainBeamWidth:Math.min(48,Number(o.runtime?.chainBeamWidth)||24),
    maxDepth:Math.min(200,Number(o.runtime?.maxDepth)||150),
    maxRunWashes:Math.min(2400,Number(o.runtime?.maxRunWashes)||1000),
    maxPolicyWashes:Math.min(400000,Number(o.runtime?.maxPolicyWashes)||300000)}
  },{
   onProgress:()=>self.postMessage({type:'progress',id:message.id})
  });}catch(error){
   if(!forward?.route)throw error;
   result={ok:false,status:'error',metrics:{beamExecutionRejected:true},stopReason:'beam-execution-failed'};
  }
  if(!result||typeof result!=='object'){
   if(!forward?.route)throw Error('혼합 탐색 계산 결과 없음');
   result={ok:false,status:'error',metrics:{beamExecutionRejected:true}};
  }
  // An original-replayed forward candidate always remains eligible if
  // the beam cannot find a cheaper verified alternative.
  if(forward?.route&&(!result.route||
   forward.route.pills<result.route.pills||
   (forward.route.pills===result.route.pills&&
    forward.route.washes<result.route.washes))){
   result.ok=true;
   result.status='found';
   result.provenOptimal=false;
   result.route=forward.route;
   result.searchMode=forward.searchMode;
   result.stopReason=forward.stopReason;
   result.metrics={...(result.metrics||{}),...forward.metrics};
  }
  if(result.route){
   // The beam winner and the independent forward route are separate
   // candidates. Reject an invalid beam trace without discarding an already
   // replay-verified forward route.
   const verify=route=>{
    if(!route||!Array.isArray(route.steps))return false;
    const replay=self.WashSearchV2.replay(raw,targets,route.steps,true);
    if(!replay?.ok||replay.pills!==route.pills||
       replay.washes!==route.washes||
       replay.trace?.length!==route.steps.length)return false;
    if(!targets.every(id=>(replay.finalTalents||[]).includes(id)))return false;
    route.steps=route.steps.map((step,i)=>({...step,after:replay.trace[i]}));
    route.finalTalents=replay.finalTalents;
    return true;
   };
   let beamVerified=false;
   try{beamVerified=verify(result.route)}catch(_){}
   if(!beamVerified){
    let forwardVerified=false;
    try{forwardVerified=verify(forward?.route)}catch(_){}
    if(!forwardVerified)throw Error('혼합 탐색 경로의 원본 재현 불일치');
    result.ok=true;
    result.status='found';
    result.provenOptimal=false;
    result.route=forward.route;
    result.searchMode=forward.searchMode;
    result.stopReason='fallback-to-replayed-forward-route';
    result.metrics={...(result.metrics||{}),
     ...forward.metrics,beamReplayRejected:true};
   }
  }
  self.postMessage({type:'result',id:message.id,result});
 }catch(error){
  self.postMessage({type:'error',id:message.id,error:String(error?.message||error)});
 }
};
