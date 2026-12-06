/* Korean AWASH mixed-grade fallback. No new RNG: every operation is
 * performed by the original WashSearchV2/WashSourceEngine, and replayed
 * with the same original engine before returning a candidate.
 * Lock held goals as they arrive, keeping future slots free to wash. */
(function(root){
'use strict';
function forward(raw,targets,options){
 const ids=[...new Set((targets||[]).map(Number))];
 if(!ids.length||ids.length>4)return null;
 const core=root.WashSearchV2;
 if(!core)return null;
 const adapter=core.createRuleAdapter(raw);
 let state=adapter.start.state;
 let locks=ids.filter(id=>state.talents.includes(id));
 let washes=0,pills=0,steps=[];
 const budget=Number(options?.budget)||1000000;
 const horizon=Math.max(1,Math.min(7000,Number(options?.mixedHorizon||options?.horizon)||2000));
 let count=0,cost=0,segmentLocks=locks.slice();
 const flush=()=>{
  if(!count)return;
  steps.push({op:'wash',keepIds:segmentLocks.slice(),count,cost});
  count=0;cost=0;
 };
 for(let i=0;i<horizon;i++){
  if(ids.every(id=>state.talents.includes(id)))break;
  if(pills>=budget)break;
  // The original engine simulates the same lock/replacement rules as the
  // source, including rare shenmai branches and character restrictions.
  let r;
  try{r=adapter.wash(state,locks)}catch{return null}
  if(!r?.state||!Number.isFinite(Number(r.cost)))return null;
  state=r.state;
  count++;cost+=Number(r.cost);washes++;pills+=Number(r.cost);
  const held=ids.filter(id=>state.talents.includes(id));
  if(held.length!==locks.length||held.some(id=>!locks.includes(id))){
   flush();
   locks=held;
   segmentLocks=locks.slice();
  }
 }
 flush();
 if(!ids.every(id=>state.talents.includes(id)))return null;
 let replay;
 try{replay=core.replay(raw,ids,steps,true)}catch{return null}
 if(!replay.ok||replay.pills!==pills||replay.washes!==washes||
    replay.trace?.length!==steps.length)return null;
 return {
  ok:true,status:'found',provenOptimal:false,searchMode:'mixed-forward-lock',
  stopReason:'original-engine-forward-lock-verified',
  route:{steps:steps.map((step,i)=>({...step,after:replay.trace[i]})),
   pills,washes,exchanges:0,finalTalents:replay.finalTalents},
  metrics:{forwardWashes:washes,forwardPills:pills}
 };
}
root.NangmanMixedForward={forward};
})(self);
