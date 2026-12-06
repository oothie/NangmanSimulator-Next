/* Mixed-grade independent forward policies using the unmodified original
 * WashSearchV2 source engine. No real saves, generated routes or guessed RNG.
 * These are supplemental, source-replayed candidates and never touch the
 * original four-purple search branch.
 */
(function(root){
'use strict';
function forwardOne(raw,ids,options,excluded){
 const core=root.WashSearchV2,adapter=core.createRuleAdapter(raw);
 let state=adapter.start.state,washes=0,pills=0,steps=[];
 const budget=Number(options?.budget)||1000000;
 const horizon=Math.max(1,Math.min(7000,Number(options?.mixedHorizon||options?.horizon)||2000));
 const held=()=>ids.filter(id=>state.talents.includes(id));
 const selected=()=>held().filter(id=>id!==excluded);
 let locks=selected(),count=0,cost=0,segmentLocks=locks.slice();
 const flush=()=>{
  if(!count)return;
  steps.push({op:'wash',keepIds:segmentLocks.slice(),count,cost});
  count=0;cost=0;
 };
 for(let i=0;i<horizon;i++){
  if(ids.every(id=>state.talents.includes(id)))break;
  if(pills>=budget)break;
  let r;
  try{r=adapter.wash(state,locks)}catch{return null}
  if(!r?.state||!Number.isFinite(Number(r.cost))||Number(r.cost)<0)return null;
  state=r.state;
  count++;cost+=Number(r.cost);washes++;pills+=Number(r.cost);
  const next=selected();
  if(next.length!==locks.length||next.some(id=>!locks.includes(id))){
   flush();locks=next;segmentLocks=locks.slice();
  }
 }
 flush();
 if(!ids.every(id=>state.talents.includes(id)))return null;
 let replay;
 try{replay=core.replay(raw,ids,steps,true)}catch{return null}
 if(!replay.ok||replay.pills!==pills||replay.washes!==washes||
    replay.trace?.length!==steps.length||
    !ids.every(id=>replay.finalTalents?.includes(id)))return null;
 return {
  ok:true,status:'found',provenOptimal:false,
  searchMode:excluded==null?'mixed-forward-lock':'mixed-forward-defer-one',
  stopReason:'original-engine-forward-lock-verified',
  route:{steps:steps.map((step,i)=>({...step,after:replay.trace[i]})),
   pills,washes,exchanges:0,finalTalents:replay.finalTalents},
  metrics:{forwardWashes:washes,forwardPills:pills,
   deferredTarget:excluded??null}
 };
}
function forward(raw,targets,options){
 const ids=[...new Set((targets||[]).map(Number))];
 if(!ids.length||ids.length>4||!root.WashSearchV2)return null;
 // A successful baseline is retained; each deferred-goal run tests a
 // different genuine source stream because target locks change future rolls.
 // Strict final coexistence and the original replay reject transient matches.
 let best=null,attempts=0;
 const priorities=[null,...ids];
 for(const excluded of priorities){
  const result=forwardOne(raw,ids,
   {...options,budget:best?Math.min(Number(options?.budget)||1000000,
      best.route.pills+1):options?.budget},excluded);
  attempts++;
  if(!result)continue;
  if(!best||result.route.pills<best.route.pills||
     (result.route.pills===best.route.pills&&result.route.washes<best.route.washes))
   best=result;
  if(best.route.pills===0)break;
 }
 if(best)best.metrics={...best.metrics,forwardPoliciesTried:attempts};
 return best;
}
root.NangmanMixedForward={forward};
if(typeof module!=='undefined')module.exports=root.NangmanMixedForward;
})(self);
