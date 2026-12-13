/* Mixed-grade independent forward policies using the unmodified original
 * WashSearchV2 source engine. No real saves, generated routes or guessed RNG.
 * These are supplemental, source-replayed candidates and never touch the
 * original four-purple search branch.
 */
(function(root){
'use strict';
function forwardOne(raw,ids,options,excluded,prefix=null,checkpoints=null,policy=null){
 const core=root.WashSearchV2,adapter=core.createRuleAdapter(raw);
 let state=prefix?{...prefix.state,talents:prefix.state.talents.slice()}:adapter.start.state,washes=prefix?.washes||0,pills=prefix?.pills||0,steps=prefix?prefix.steps.slice():[];
 const budget=Number(options?.budget)||1000000;
 const horizon=Math.max(1,Math.min(7000,Number(options?.mixedHorizon||options?.horizon)||2000));
 const held=()=>ids.filter(id=>state.talents.includes(id));
 const selected=()=>held().filter(id=>id!==excluded&&
  (!policy||washes>=policy.delay||!policy.defer.includes(id)));
 let locks=selected(),count=0,cost=0,segmentLocks=locks.slice();
 // Preserve grouping when deferring a newly held goal leaves locks unchanged.
 const previous=steps.at(-1);
 if(previous&&previous.keepIds.length===locks.length&&previous.keepIds.every(id=>locks.includes(id))){steps.pop();count=previous.count;cost=previous.cost;segmentLocks=previous.keepIds.slice();}
 const flush=()=>{
  if(!count)return;
  steps.push({op:'wash',keepIds:segmentLocks.slice(),count,cost});
  count=0;cost=0;
 };
 for(let i=washes;i<horizon;i++){
  if(ids.every(id=>state.talents.includes(id)))break;
  if(pills>=budget||Date.now()>=(policy?.deadline??Infinity))break;
  // Defer-one policies share the exact source history until the first
  // excluded goal would be locked. Snapshot only those divergence points.
  if(checkpoints)for(const id of locks)if(!checkpoints.has(id)){
   const prior=count?steps.concat({op:'wash',keepIds:segmentLocks.slice(),count,cost}):steps.slice();
   checkpoints.set(id,{state:{...state,talents:state.talents.slice()},washes,pills,steps:prior});
  }
  let r;
  try{r=adapter.wash(state,locks)}catch{return null}
  if(!r?.state||!Number.isFinite(Number(r.cost))||Number(r.cost)<0)return null;
  if(pills+Number(r.cost)>budget)break;
  state=r.state;
  count++;cost+=Number(r.cost);washes++;pills+=Number(r.cost);
  const next=selected();
  if(next.length!==locks.length||next.some(id=>!locks.includes(id))){
   flush();locks=next;segmentLocks=locks.slice();
  }
 }
 flush();
 if(pills>budget||!ids.every(id=>state.talents.includes(id)))return null;
 let replay;
 try{replay=core.replay(raw,ids,steps,true)}catch{return null}
 if(!replay.ok||replay.pills!==pills||replay.washes!==washes||
    replay.trace?.length!==steps.length||
    !ids.every(id=>replay.finalTalents?.includes(id)))return null;
 return {
  ok:true,status:'found',provenOptimal:false,
  searchMode:policy?'mixed-forward-delay':excluded==null?'mixed-forward-lock':'mixed-forward-defer-one',
  stopReason:'original-engine-forward-lock-verified',
  route:{steps:steps.map((step,i)=>({...step,after:replay.trace[i]})),
   pills,washes,exchanges:0,finalTalents:replay.finalTalents},
  metrics:{forwardWashes:washes,forwardPills:pills,
   deferredTarget:excluded??null,...(policy?{deferredGoals:policy.defer,delayWashes:policy.delay}:{})}
 };
}
function forward(raw,targets,options){
 const ids=[...new Set((targets||[]).map(Number))];
 if(!ids.length||ids.length>4||!root.WashSearchV2)return null;
 // A successful baseline is retained; each deferred-goal run tests a
 // different genuine source stream because target locks change future rolls.
 // Strict final coexistence and the original replay reject transient matches.
 const checkpoints=new Map();
 const candidates=[];
 const retain=result=>{if(!result)return;const key=JSON.stringify(result.route.steps);if(candidates.some(x=>JSON.stringify(x.steps)===key))return;
  candidates.push(result.route);candidates.sort((a,b)=>a.pills-b.pills||a.washes-b.washes);if(candidates.length>6)candidates.pop();};
 let best=forwardOne(raw,ids,options,null,null,checkpoints),attempts=1,reused=0;
 retain(best);
 for(const excluded of ids){
  if(best?.route.pills===0)break;
  const prefix=checkpoints.get(excluded);
  // If the baseline never locks this goal, deferring it cannot alter a roll.
  if(!prefix)continue;
  const cap=best?Math.min(Number(options?.budget)||1000000,best.route.pills):options?.budget;
  if(cap!=null&&prefix.pills>cap)continue;
  const result=forwardOne(raw,ids,{...options,budget:cap},excluded,prefix);
  attempts++;reused+=prefix.washes;
  if(!result)continue;
  retain(result);
  if(!best||result.route.pills<best.route.pills||
     (result.route.pills===best.route.pills&&result.route.washes<best.route.washes))
   best=result;
  if(best.route.pills===0)break;
 }
 // Delay selected locks rather than permanently excluding them. Different
 // early lock counts change the native RNG and may reduce the final total.
 // Keep this additional portfolio bounded, and compare only replayed routes.
 const deadline=Date.now()+8000;
 const groups=[ids,ids.filter(id=>Number(root.TALENT_DATA?.[String(id)]?.pinzhi)===4),
  ids.filter(id=>[2,3].includes(Number(root.TALENT_DATA?.[String(id)]?.pinzhi)))].filter(g=>g.length);
 const seen=new Set();let delayedAttempts=0;
 for(const delay of [8,32,96,192])for(const defer of groups){
  if(best?.route.pills===0||Date.now()>=deadline)break;
  const key=defer.join(',')+':'+delay;if(seen.has(key))continue;seen.add(key);
  const prefix=defer.map(id=>checkpoints.get(id)).filter(p=>p&&p.washes<delay).sort((a,b)=>a.washes-b.washes)[0];
  if(!prefix)continue; // No lock decision changes before the delay.
  const cap=best?Math.min(Number(options?.budget)||1000000,best.route.pills):options?.budget;
  if(cap!=null&&prefix.pills>cap)continue;
  const result=forwardOne(raw,ids,{...options,budget:cap},null,prefix,null,{defer,delay,deadline});
  attempts++;delayedAttempts++;retain(result);
  if(result&&(!best||result.route.pills<best.route.pills||
   (result.route.pills===best.route.pills&&result.route.washes<best.route.washes)))best=result;
 }
 if(best){best.metrics={...best.metrics,forwardPoliciesTried:attempts,forwardPrefixWashesReused:reused,delayedPoliciesTried:delayedAttempts};best.candidates=candidates;}
 return best;
}
root.NangmanMixedForward={forward};
if(typeof module!=='undefined')module.exports=root.NangmanMixedForward;
})(self);
