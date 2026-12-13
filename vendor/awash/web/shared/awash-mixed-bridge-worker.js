/* Korean AWASH extensions. The original worker and RNG/transitions stay
 * unchanged. Mixed grade targets run through the original WashSearchV2
 * engine with the all-grade goal acceptance in wash_search_core.js.
 * All computation stays inside this same-origin Web Worker. */
'use strict';
importScripts('./awash-browser-worker.js?rev=20261213-expanded-v26','./awash-mixed-forward.js?rev=20261213-delayed-policy');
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
 if(!mixed){
  // The integrated four-purple comparison must use exactly the native
  // Korean start-state attributes, including user-specified conditions.
  // The upstream full-save attribute model otherwise silently recomputes
  // the protagonist stats on every talent change (e.g. con >= 60).
  const pureNative=request.options?.improvePure===true&&request.options?.nativeStatsAuthoritative===true&&targets.length===4&&new Set(targets).size===4&&
   targets.every(id=>Number(self.TALENT_DATA?.[String(id)]?.pinzhi)===4)&&
   ['str_val','con','dex','int_val'].every(k=>typeof raw.role_stats?.[k]==='number'&&Number.isFinite(raw.role_stats[k])&&raw.role_stats[k]>=0);
  if(pureNative)delete raw.role_raw;
  return upstreamHandler({data:{...message,request:{...request,raw}}});
 }
 try{
  if(!targets.length||targets.length>4||targets.some(id=>!self.TALENT_DATA?.[String(id)]))
   throw Error('혼합 재능 목표가 올바르지 않습니다');
  const o=request.options||{};
  // Try the original source RNG with progressive goal locks before the
  // specialized beam search. This preserves green/blue goals that are
  // otherwise pruned by purple-centric heuristics.
  const forward=self.NangmanMixedForward.forward(raw,targets,o);
  // Forward routes already passed source replay. Send candidates before
  // expensive independent beam passes so a later deadline cannot erase them.
  if(forward?.route)self.postMessage({type:'candidate',id:message.id,
   routes:[forward.route,...(forward.candidates||[])]});
  const originalBudget=Math.max(1,Number(o.budget)||1000000);
  // A forward path has only been verified by the source rules. It may
  // still fail Korean WASM replay, so it must not suppress an independent
  // beam candidate which could improve the verified Korean incumbent.
  const restrictedBudget=originalBudget;
  // Use a fresh mixed-only core asset; pure purple delegates above unchanged.
  importScripts('../awash/wash_search_core.js?rev=20261213-colored-cost-beam2');
  const totalMs=Math.min(600000,Number(o.limits?.maxRuntimeMs)||600000);
  const totalNodes=Math.min(500000,Number(o.limits?.maxExpandedNodes)||500000);
  const totalWashes=Math.min(2000000,Number(o.limits?.maxWashSteps)||2000000);
  const totalStates=Math.min(300000,Number(o.limits?.maxUniqueStates)||300000);
  const results=[];
  // Preserve the original mixed policy portfolio as an independent fallback.
  // Split the existing resource envelope, not the pure-purple runtime.
  for(const [coloredCostBeam,share] of [[true,0.45],[false,0.55]]){
   try{
    const pass=self.WashSearchV2.search(raw,targets,{
     budget:restrictedBudget,coloredCostBeam,
     limits:{maxRuntimeMs:Math.max(1,Math.floor(totalMs*share)),
      maxExpandedNodes:Math.max(1,Math.floor(totalNodes*share)),
      maxWashSteps:Math.max(1,Math.floor(totalWashes*share)),
      maxUniqueStates:Math.max(1,Math.floor(totalStates*share))},
     runtime:{beamWidth:Math.min(240,Number(o.runtime?.beamWidth)||150),
      chainBeamWidth:Math.min(48,Number(o.runtime?.chainBeamWidth)||24),
      maxDepth:Math.min(200,Number(o.runtime?.maxDepth)||150),
      maxRunWashes:Math.min(2400,Number(o.runtime?.maxRunWashes)||1000),
      maxPolicyWashes:Math.min(400000,Number(o.runtime?.maxPolicyWashes)||300000)}
    },{onProgress:()=>self.postMessage({type:'progress',id:message.id})});
    if(pass&&typeof pass==='object'){
     results.push(pass);
     // Core buildRoute already independently replays the complete path.
     // The browser will still require a separate Korean WASM verification.
     if(pass.route)self.postMessage({type:'candidate',id:message.id,routes:[pass.route]});
    }
   }catch(error){results.push({ok:false,status:'error',metrics:{beamExecutionRejected:true},stopReason:String(error?.message||error)})}
  }
  const result=results.find(r=>r.route)||results[0]||{ok:false,status:'error'};
  result.metrics={...(result.metrics||{}),mixedBeamPasses:results.map((r,i)=>({
   costBeam:i===0,found:!!r.route,pills:r.route?.pills??null,stopReason:r.stopReason,
   expandedNodes:r.metrics?.expandedNodes,simulatedWashes:r.metrics?.simulatedWashes}))};
  // Preserve independent source-replayed candidates. A source-valid winner
  // can still fail the Korean adapter, so do not discard other portfolios.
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
  const beam=result.route, candidates=[],seen=new Set();
  let beamVerified=false;
  for(const route of [beam,...results.map(r=>r.route),forward?.route,...(forward?.candidates||[])]){
   if(!route)continue;
   const key=JSON.stringify([route.pills,route.washes,route.steps]);
   if(seen.has(key))continue;seen.add(key);
   let verified=false;try{verified=verify(route)}catch(_){}
   if(route===beam)beamVerified=verified;
   if(verified)candidates.push(route);
  }
  candidates.sort((a,b)=>a.pills-b.pills||a.washes-b.washes);
  if(candidates.length){
   const winner=candidates[0];
   if(winner!==beam){
    result.ok=true;result.status='found';result.provenOptimal=false;
    result.searchMode=forward?.searchMode||'mixed-forward-alternative';
    result.stopReason=beam&&!beamVerified?'fallback-to-replayed-forward-route':forward?.stopReason;
    result.metrics={...(result.metrics||{}),...(forward?.metrics||{}),beamReplayRejected:!!beam&&!beamVerified};
   }
   result.route=winner;
   result.provenOptimal=winner.pills===0;
   if(winner.pills!==0&&result.status==='optimal')result.status='found';
   result.candidates=candidates.slice(0,6);
  }else if(beam||forward?.route)throw Error('혼합 탐색 경로의 원본 재현 불일치');
  self.postMessage({type:'result',id:message.id,result});
 }catch(error){
  self.postMessage({type:'error',id:message.id,error:String(error?.message||error)});
 }
};
