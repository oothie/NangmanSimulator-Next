/* Expanded-only native WASM wash-chain search. Never embeds save examples.
 * All transitions are performed on isolated WASM state; candidate paths are
 * independently replayed before being made available to the UI.
 */
(function(root){
'use strict';
const cp=x=>JSON.parse(JSON.stringify(x)),num=x=>Number(x||0);
// Native exchanges can REMOVE a carrier slot and APPEND the resulting
// talent. Its new index is not necessarily the removed slot's index.
// Compare talent multisets, not positions, and retain same-ID RNG advances.
function exchangeDestination(before,after,removedId,result=null,catalog=null,sameIdOnly=false){
 // Pure-purple compatibility: correct only the independently reported
 // same-ID transition. An empty-slot refill must not masquerade as the
 // replacement. Keep the legacy destination rule for all other pure moves.
 if(sameIdOnly){
  const reported=String(result?.exchanged_to??''),id=Number(removedId);
  if(reported!==''&&(reported===String(id)||reported===String(catalog?.[id]?.name||''))&&
     (after?.talents||[]).some(t=>Number(t.id)===id))return id;
  result=null;catalog=null;
 }
 const counts=new Map();
 for(const t of before?.talents||[]){
  const id=Number(t.id);counts.set(id,(counts.get(id)||0)+1);
 }
 const added=[];
 for(const t of after?.talents||[]){
  const id=Number(t.id),remaining=counts.get(id)||0;
  if(remaining>0)counts.set(id,remaining-1);
  else added.push(id);
 }
 // Native exchange may also fill a previously empty slot. In that case
 // the final appended talent is not necessarily the replacement. Use the
 // source-reported replacement identity, restricted to actual output slots.
 // The legacy purple-only caller does not supply this metadata.
 if(result&&catalog&&result.exchanged_to!=null){
  const reported=String(result.exchanged_to);
  const matches=[...new Set((after?.talents||[]).map(t=>Number(t.id)))].filter(id=>
   String(id)===reported||String(catalog[String(id)]?.name||'')===reported);
  if(matches.length===1)return matches[0];
  const newlyMatched=matches.filter(id=>added.includes(id));
  if(newlyMatched.length===1)return newlyMatched[0];
 }
 if(added.length===1)return added[0];
 if(added.length===0)return Number(removedId);
 if(result&&catalog){
  const purple=[...new Set(added.filter(id=>Number(catalog[String(id)]?.pinzhi)===4))];
  if(purple.length===1)return purple[0];
  // Do not label an unrelated refill as the exchange destination.
  return NaN;
 }
 const last=after?.talents?.at(-1);
 return last?Number(last.id):NaN;
}

const ids=s=>(s.talents||[]).map(t=>Number(t.id));
// Source-validated exchange eligibility for colored routes. Never predicts
// replacement outcomes; every candidate still uses the original WASM.
// If metadata is incomplete, keep all slots rather than pruning a valid path.
function exchangeCandidates(state,data){
 const slots=state?.talents||[];
 const type=id=>Number(data[String(id)]?.type);
 const quality=id=>Number(data[String(id)]?.pinzhi);
 if(slots.some(t=>!Number.isInteger(type(t.id))||type(t.id)<=0||
    ![1,2,3,4].includes(quality(t.id))))
  return slots.map((_,i)=>i);
 const purpleCounts=new Map();
 for(const slot of slots)if(quality(slot.id)===4){
  const family=type(slot.id);purpleCounts.set(family,(purpleCounts.get(family)||0)+1);
 }
 // An earlier lower-grade family member causes a conflict even when
 // unlocked; requiring a lock silently drops legal native exchanges.
 const first=new Map(),positions=[];
 for(let i=0;i<slots.length;i++){
  const slot=slots[i],family=type(slot.id),early=first.get(family);
  if(quality(slot.id)===4&&
     ((purpleCounts.get(family)||0)>=2||
      (early&&quality(early.id)<4)))positions.push(i);
  if(!first.has(family))first.set(family,slot);
 }
 return positions;
}
class Heap{
 constructor(){this.a=[]}get length(){return this.a.length}
 push(v){const a=this.a;let i=a.length;a.push(v);while(i){const p=(i-1)>>1;if(a[p].priority<=v.priority)break;a[i]=a[p];i=p}a[i]=v}
 pop(){const a=this.a,v=a[0],x=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let c=i*2+1;if(c+1<a.length&&a[c+1].priority<a[c].priority)c++;if(a[c].priority>=x.priority)break;a[i]=a[c];i=c}a[i]=x}return v}
}
async function run({desiredIds,talents,getState,setState,doWash,washMulti,exchangeTalent,guard,
 horizon=4500,nodeLimit=3400,topN=8,initialBest=Infinity,timeBudgetMs=0,positiveWashCost=false,
 onVerifiedCandidate=null,progress=()=>{}}={}){
 if(!Array.isArray(desiredIds)||desiredIds.length<1||desiredIds.length>4||
  new Set(desiredIds.map(Number)).size!==desiredIds.length)throw Error('체인 탐색 목표 오류');
 if([getState,setState,doWash,exchangeTalent].some(f=>typeof f!=='function')||
  typeof guard?.canonicalJson!=='function')throw Error('원본 WASM 체인 탐색 연결 실패');
 const deadline=Number(timeBudgetMs)>0?Date.now()+Number(timeBudgetMs):Infinity;
 const timeExpired=()=>Date.now()>=deadline;
 const original=cp(getState()),canonical=guard.canonicalJson;
 const originalKey=canonical(original),base=cp(original);
 base.has_bag_pills=true;base.bag_pills=Math.max(num(base.bag_pills),100000);
 const washStart=num(base.total_wash),pillStart=num(base.total_pills);
 const limit=Math.min(6500,Math.max(100,Number(horizon)||4500));
 const maxNodes=Math.min(12000,Math.max(200,Number(nodeLimit)||3400));
 const goals=desiredIds.map(Number),goalSet=new Set(goals);
 const name=id=>String(talents[String(id)]?.name||id);
 const grade=id=>Number(talents[String(id)]?.pinzhi||0);
 // Colored goals are explored by native transitions, not special-case
 // schedules for one character, talent name, or previously observed route.
 // The native purple-only search remains on its existing separate branch.
 const hasLowGrade=goals.some(id=>grade(id)===2||grade(id)===3);
 const mixedGrades=hasLowGrade&&goals.some(id=>grade(id)===4);
 const colorSearch=hasLowGrade;
 const purpleFamilies=colorSearch?new Set(Object.values(talents).filter(t=>Number(t?.pinzhi)===4).map(t=>Number(t.type)).filter(t=>Number.isInteger(t)&&t>0)):null;
 const whitePrecursor=id=>colorSearch&&grade(id)===1&&purpleFamilies.has(Number(talents[String(id)]?.type));
 const coloredPriority=(s,c,w)=>{
  // Cost dominates every tiebreaker. Non-goal locked intermediates can
  // precede target talents on the cheapest valid route.
  const held=goals.filter(id=>ids(s).includes(id)).length;
  const kept=locked(s);
  const intermediate=(s.talents||[]).filter(t=>t.locked&&
   !goalSet.has(Number(t.id))).length;
  const carrier=(s.talents||[]).filter(t=>!goalSet.has(Number(t.id))&&
   grade(t.id)===4).length;
  const progress=Math.min(held,4)*80+Math.min(kept,3)*65+
   Math.min(intermediate,3)*45+Math.min(carrier,4)*20;
  return c*1000000+Math.max(0,500000-progress*500)+
   Math.min(999,Math.max(0,w)/10);
 };
 const coloredStagePriority=(s,c,w)=>{
  // A second frontier explores plausible later milestones without forcing
  // the cost-first frontier to exhaust every early low-pill branch.
  // Never use this heuristic to prove minimality or to prune a state.
  const held=goals.filter(id=>ids(s).includes(id)).length;
  const goalLocks=locked(s);
  const otherLocks=(s.talents||[]).filter(t=>t.locked&&
   !goalSet.has(Number(t.id))).length;
  const carriers=(s.talents||[]).filter(t=>grade(t.id)===4&&
   !goalSet.has(Number(t.id))).length;
  // Stage frontier is intentionally NOT cost-ordered: the separate cost
  // queue retains the low-pill guarantee of exploration order. High-cost
  // late milestones must get a few expansions instead of starving behind
  // thousands of zero-cost lock toggles.
  // Keep a modest penalty for premature low-grade locks, but never let it
  // overwhelm the reward for a new retained goal. The milestone queue must
  // explore blue/green-before-purple paths as well as purple-first paths.
  // The independent cost-first queue and purple-only search are unchanged.
  const heldPurple=goals.filter(id=>grade(id)===4&&ids(s).includes(id)).length;
  const missingPurple=goals.filter(id=>grade(id)===4).length-heldPurple;
  const lockedColor=(s.talents||[]).filter(t=>t.locked&&
   goalSet.has(Number(t.id))&&[2,3].includes(grade(t.id))).length;
  return c*100-held*80000-goalLocks*90000-
   Math.min(otherLocks,3)*14000-Math.min(carriers,3)*7000-
   Math.min(w,2500)-heldPurple*50000+
   lockedColor*missingPurple*5000-
   Math.min(2,exchangeCandidates(s,talents).length)*45000;
 };
 const key=s=>canonical(s);
 const restore=s=>{
  if(!setState(cp(s))||key(getState())!==key(s))
   throw Error('확장 체인 WASM 상태 복원 실패');
 };
 const checked=s=>setState(cp(s))&&key(getState())===key(s);
 const elapsed=s=>num(s.total_wash)-washStart;
 const cost=s=>num(s.total_pills)-pillStart;
 const complete=s=>goals.every(id=>ids(s).includes(id));
 const locked=s=>(s.talents||[]).filter(t=>t.locked&&goalSet.has(Number(t.id))).length;
 const flush=(actions,s)=>{
  const next=actions.slice(),w=elapsed(s);
  if(w>Number(next.at(-1)?.wash_no||0))
   next.push({kind:'wash_to',wash_no:w,pills_after:cost(s)});
  return next;
 };
 const heap=new Heap(),stageHeap=new Heap(),timeHeaps=new Map(),goalHeaps=new Map(),seen=new Set(),
  openedNodes=new Set(),routeKeys=new Set(),routes=[];
 let expanded=0,generated=0,pruned=0,nativeWashes=0,exchangeAttempts=0,
  replayRejected=0,exchangeRejected=0,exchangeCallsAvoided=0,sampledGoals=0,
  sampledCarriers=0,maxSampleWash=0,
  stageExpanded=0,costExpanded=0,timeExpanded=0,maxExpandedWash=0,earlyCompleted=0,
  initialReleaseBranches=0,
  timedProbeScans=0,timedProbeHits=0;
 const timedProbeBands=new Map(),visitedTimeBands=new Set();
 const longProbeKeys=new Set(),longProbeStageUses=new Map();
 let longProbeScans=0,longProbeWashes=0;
 const swapProfiles=new Map();
 let goalSwapScans=0,goalSwapEvents=0,goalSwapRecoveryScans=0;
 const exchangeProbeProfiles=new Map(),exchangeProbeSeen=new Set();
 let directExchangeScans=0,directExchangeHits=0,directExchangeCalls=0,whitePrecursorSamples=0;
 let timeCursor=0,goalCursor=0,goalFrontierExpanded=0;
 let boundDiscardedNodes=0,reusedFirstWashes=0,zeroCostWashSkips=0;
 const discardedNodes=new Set();
 const visitedGoalProfiles=new Set();
 // A three-goal milestone has its own continuation queue. Never wait for
 // thousands of cheaper filler-state heap pops to test the final target.
 const terminalQueues=new Map(),terminalVisited=new Set();
 let terminalCursor=0,terminalProbes=0,terminalBatchWashes=0,terminalRebuildWashes=0,terminalHits=0,terminalExchangeCalls=0,terminalRejected=0;
 const useTerminal=colorSearch&&goals.length>=3&&typeof washMulti==='function';
 let proven=Infinity,ceiling=Number.isFinite(initialBest)?Number(initialBest):Infinity;
 function add(s,actions,swapPriority=false){
  const c=cost(s),w=elapsed(s);
  if(c<0||w<0||w>limit||(colorSearch?c>ceiling:c>=ceiling)){pruned++;return}
  const hash=key(s);
  if(seen.has(hash)){pruned++;return}
  generated++;
  // Completed colored routes should not wait behind thousands of cheap
  // intermediate states in either frontier. Validate the actual replay
  // immediately, then tighten the verified incumbent for later branches.
  if(colorSearch&&complete(s)){
   earlyCompleted++;
   if(accept({s:cp(s),actions,c,w}))seen.add(hash);
   return;
  }
  seen.add(hash);
  const priority=colorSearch?coloredPriority(s,c,w):
   c*1000-locked(s)*30-goals.filter(id=>ids(s).includes(id)).length*10+w/1000;
  const node={s:cp(s),actions,c,w,nodeId:generated};
  heap.push({...node,priority});
  if(useTerminal){
   const held=goals.filter(id=>ids(s).includes(id));
   if(held.length===goals.length-1){
    const missing=goals.find(id=>!held.includes(id));
    const group=missing+':'+Math.floor(w/60);
    if(!terminalQueues.has(group))terminalQueues.set(group,new Heap());
    terminalQueues.get(group).push({...node,priority:c*1000+w/1000});
   }
  }
  if(colorSearch){
   stageHeap.push({...node,priority:coloredStagePriority(s,c,w)-(swapPriority?120000:0)});
   // Preserve low-pill candidates across different real wash-time strata.
   const band=Math.floor(w/120);
   if(!timeHeaps.has(band))timeHeaps.set(band,new Heap());
   timeHeaps.get(band).push({...node,priority:c*1000+w/1000});
   // Reserve a share of exploration for distinct goal/lock profiles.
   // Exact state identity remains the only deduplication criterion.
   const heldMask=goals.reduce((mask,id,i)=>mask|(ids(s).includes(id)?1<<i:0),0);
   const lockMask=goals.reduce((mask,id,i)=>mask|((s.talents||[]).some(t=>Number(t.id)===id&&t.locked)?1<<i:0),0);
   const profile=[heldMask,lockMask,num(s.zizhi)].join(':');
   if(!goalHeaps.has(profile))goalHeaps.set(profile,new Heap());
   goalHeaps.get(profile).push({...node,priority:c*1000+w/1000});
  }
 }
 // Execute a full affordable terminal lock stream in native batches.
 // Batch observations are only event indexes, NOT authoritative states:
 // reconstruct a chosen event from its exact pre-batch state and verify it.
 function probeTerminal(node){
  if(!useTerminal||terminalProbes>=96||terminalBatchWashes>=24000||timeExpired()||node.c>ceiling)return;
  const origin=node.s,held=goals.filter(id=>ids(origin).includes(id));
  if(held.length!==goals.length-1)return;
  const missing=goals.find(id=>!held.includes(id));
  const startZi=Math.max(num(origin.zizhi),150+goals.length);
  const previous=cp(getState());
  try{
   for(let zi=startZi;zi<=154;zi++){
    if(timeExpired()||terminalProbes>=96||terminalBatchWashes>=24000)break;
    let actions=flush(node.actions,origin),configured=cp(origin);
    // Record individual slot openings and lock changes for native replay.
    while(num(configured.zizhi)<zi){
     configured.zizhi=num(configured.zizhi)+1;
     configured.str_gift=num(configured.str_gift)+100;
     configured.con_gift=num(configured.con_gift)+100;
     actions=actions.concat({kind:'open_slot',note:'자질 '+configured.zizhi,wash_no:node.w,pills_after:node.c});
    }
    const slots=configured.talents||[];
    const wanted=new Set(held),changes=slots.filter(t=>t.locked&&!wanted.has(Number(t.id)))
     .concat(slots.filter(t=>!t.locked&&wanted.has(Number(t.id))));
    for(const t of changes){
     const id=Number(t.id),lock=wanted.has(id);
     actions=actions.concat({kind:lock?'lock':'unlock',talent_id:id,talent:name(id),wash_no:node.w,pills_after:node.c});
    }
    configured.talents=slots.map(t=>({...t,locked:wanted.has(Number(t.id))}));
    if(terminalVisited.has(key(configured)))continue;
    terminalVisited.add(key(configured));terminalProbes++;
    if(!checked(configured)){terminalRejected++;continue;}
    // Try the entire affordable remaining stream, including rare purple
    // conflicts and a final target appearing beyond the old 96-wash window.
    while(!timeExpired()&&terminalBatchWashes<24000){
     const before=cp(getState()),w=elapsed(before),c=cost(before);
     let count=Math.min(128,limit-w,24000-terminalBatchWashes);
     if(positiveWashCost&&Number.isFinite(ceiling))count=Math.min(count,Math.floor(ceiling-c));
     if(count<1||c>ceiling)break;
     const rows=washMulti(count);
     if(!Array.isArray(rows)||!rows.length)break;
     nativeWashes+=rows.length;terminalBatchWashes+=rows.length;
     const end=cp(getState());
     const candidates=[];
     let overBound=false;
     for(let i=0;i<rows.length;i++){
      const row=rows[i];
      if(!row||row.error||num(row.wash_no)!==num(before.total_wash)+i+1||!Array.isArray(row.talents)){terminalRejected++;overBound=true;break;}
      if(num(row.total_pills)-pillStart>ceiling){overBound=true;break;}
      if(complete(row)){candidates.push({i,complete:true});break;}
      // A purple missing goal can arrive via a zero-cost native exchange.
      // All eligible conflicts in this bounded terminal stream are inspected.
      if(grade(missing)===4&&exchangeCandidates(row,talents).length)candidates.push({i,complete:false});
     }
     let offset=0,current=before;
     for(const hit of candidates){
      if(timeExpired())break;
      restore(current);
      const n=hit.i+1-offset;
      const observed=washMulti(n);
      if(!Array.isArray(observed)||observed.length!==n){terminalRejected++;break;}
      nativeWashes+=n;terminalRebuildWashes+=n;
      current=cp(getState());offset=hit.i+1;
      const row=rows[hit.i];
      if(num(current.total_wash)!==num(row.wash_no)||num(current.total_pills)!==num(row.total_pills)||
         canonical(current.talents)!==canonical(row.talents)){terminalRejected++;break;}
      const path=flush(actions,current);
      if(complete(current)){terminalHits++;add(current,path,true);break;}
      if(cost(current)>ceiling)break;
      for(const index of exchangeCandidates(current,talents)){
       if(timeExpired()||terminalExchangeCalls>=512)break;
       restore(current);terminalExchangeCalls++;exchangeAttempts++;
       const from=Number(current.talents[index].id),ret=exchangeTalent(index),after=cp(getState());
       const to=exchangeDestination(current,after,from,ret,talents);
       if(!ret||ret.error||!Number.isInteger(to)||key(after)===key(current)||
          cost(after)<cost(current)||cost(after)>ceiling||elapsed(after)!==elapsed(current))continue;
       const next=path.concat({kind:'exchange',from_id:from,to_id:to,from_index:index,
        from:name(from),to:name(to),wash_no:elapsed(after),pills_after:cost(after)});
       if(complete(after)){terminalHits++;add(after,next,true);}
       else if(goals.filter(id=>ids(after).includes(id)).length>=held.length)add(after,next,true);
      }
     }
     restore(end);
     if(overBound||rows.length<count||cost(end)>=ceiling||elapsed(end)<=w||candidates.some(h=>h.complete))break;
    }
   }
  }finally{restore(previous)}
 }
 function takeTerminal(){
  const groups=[...terminalQueues.values()];
  for(let i=0;i<groups.length;i++){
   const queue=groups[(terminalCursor++)%groups.length];
   while(queue.length){
    const node=queue.pop();
    if(node.c>ceiling)continue;
    return node;
   }
  }
  return null;
 }
 // Bounded closure of actual native same-wash exchanges. Intermediate
 // carriers may reveal a second legal exchange before heap expansion.
 function probeExchangeChain(start,actions){
  if(!colorSearch||directExchangeScans>=48||directExchangeCalls>=192||timeExpired())return;
  const positions=exchangeCandidates(start,talents);
  if(!positions.length)return;
  const profile=[Math.floor(elapsed(start)/160),goals.filter(id=>ids(start).includes(id)).join(',')].join(':');
  const used=exchangeProbeProfiles.get(profile)||0;
  const signature=key(start);
  if(used>=6||exchangeProbeSeen.has(signature))return;
  exchangeProbeSeen.add(signature);exchangeProbeProfiles.set(profile,used+1);directExchangeScans++;
  const visited=new Set([signature]);
  function walk(state,path,depth){
   if(depth>2||timeExpired()||directExchangeCalls>=192)return;
   for(const index of exchangeCandidates(state,talents)){
    if(timeExpired()||directExchangeCalls>=192)break;
    restore(state);
    const from=Number(state.talents[index].id);
    let result;directExchangeCalls++;exchangeAttempts++;
    try{result=exchangeTalent(index)}catch(_){exchangeRejected++;continue}
    const after=cp(getState()),to=exchangeDestination(state,after,from,result,talents),hash=key(after);
    if(!result||result.error||!Number.isInteger(to)||visited.has(hash)||
       cost(after)<cost(state)||cost(after)>ceiling||elapsed(after)!==elapsed(state))continue;
    visited.add(hash);directExchangeHits++;
    const next=flush(path,state).concat({kind:'exchange',from_id:from,to_id:to,from_index:index,
     from:name(from),to:name(to),wash_no:elapsed(after),pills_after:cost(after)});
    add(after,next,true);
    if(!complete(after)&&depth<2)walk(after,next,depth+1);
   }
  }
  try{walk(start,actions,1)}finally{restore(start)}
 }
 // Inspect alternate lock masks once a colored route is near completion.
 // The missing target may appear only while an existing goal is released.
 // Preserve such an actual WASM state, then probe recovery under a new mask.
 function probeGoalSwap(node){
  if(!colorSearch||goals.length<3||goalSwapScans>=32||timeExpired())return;
  const origin=node.s,held=goals.filter(id=>ids(origin).includes(id));
  if(held.length!==goals.length-1||num(origin.zizhi)-150<goals.length)return;
  const missing=goals.find(id=>!held.includes(id));
  const profile=[held.join(','),Math.floor(node.w/180)].join(':');
  const used=swapProfiles.get(profile)||0;
  if(used>=2)return;
  swapProfiles.set(profile,used+1);
  const masks=[];
  for(let bits=(1<<held.length)-1;bits>=0;bits--){
   const mask=held.filter((_,i)=>bits&(1<<i));
   if(mask.length<goals.length)masks.push(mask);
  }
  // First try all held goals, then releasing one, then fewer locks.
  masks.sort((a,b)=>b.length-a.length);
  const applyMask=(start,actions,mask)=>{
   restore(start);
   let out=flush(actions,start);
   const wanted=new Set(mask);
   const ordered=(start.talents||[]).filter(t=>t.locked&&!wanted.has(Number(t.id)))
    .concat((start.talents||[]).filter(t=>!t.locked&&wanted.has(Number(t.id))));
   for(const t of ordered){
    const before=cp(getState()),id=Number(t.id),lock=wanted.has(id);
    before.talents=before.talents.map(x=>Number(x.id)===id?{...x,locked:lock}:x);
    if(!checked(before))return null;
    out=out.concat({kind:lock?'lock':'unlock',talent_id:id,talent:name(id),
     wash_no:elapsed(before),pills_after:cost(before)});
   }
   return out;
  };
  // Spread the bounded scans across near-complete states, rather than
  // letting four early states consume all 32 masks.
  const perProfile=Math.ceil(masks.length/2);
  for(const mask of masks.slice(used*perProfile,(used+1)*perProfile)){
   if(goalSwapScans>=32||timeExpired())break;
   const actions=applyMask(origin,node.actions,mask);
   if(!actions)continue;
   goalSwapScans++;
   let sightings=0;
   for(let n=0;n<Math.min(96,limit-node.w);n++){
    if(timeExpired())break;
    const at=num(getState().total_wash),ret=doWash();nativeWashes++;
    const next=cp(getState());
    if(!ret||ret.error||num(next.total_wash)!==at+1||cost(next)>ceiling)break;
    if(!ids(next).includes(missing))continue;
    goalSwapEvents++;sightings++;
    const nextActions=flush(actions,next);
    add(next,nextActions,true);
    if(complete(next))break;
    probeExchangeChain(next,nextActions);
    // Recover a displaced goal from a genuine alternate lock stream.
    const nowHeld=goals.filter(id=>ids(next).includes(id));
    if(goalSwapRecoveryScans<16&&nowHeld.length>=2&&nowHeld.length<goals.length){
     const recoveredActions=applyMask(next,nextActions,nowHeld);
     if(recoveredActions){
      goalSwapRecoveryScans++;
      for(let j=0;j<Math.min(96,limit-elapsed(next));j++){
       if(timeExpired())break;
       const before=num(getState().total_wash),out=doWash();nativeWashes++;
       const recovery=cp(getState());
       if(!out||out.error||num(recovery.total_wash)!==before+1||cost(recovery)>ceiling)break;
       if(goals.some(id=>!nowHeld.includes(id)&&ids(recovery).includes(id))){
        const recoveryPath=flush(recoveredActions,recovery);
        add(recovery,recoveryPath,true);
        if(complete(recovery))break;
        probeExchangeChain(recovery,recoveryPath);
       }
      }
     }
     restore(next);
    }
    // Keep at most two sightings per mask to avoid starving other states.
    if(sightings>=2)break;
   }
  }
  restore(origin);
 }
 function change(node,produce,action){
  const updated=produce(cp(node.s));
  if(!updated||!checked(updated)||key(updated)===key(node.s))return;
  add(cp(getState()),flush(node.actions,node.s).concat(action));
 }
 function replay(route){
  restore(base);let last=0;
  for(const a of route.actions){
   const target=Number(a.wash_no);
   if(!Number.isInteger(target)||target<last||target>limit)return false;
   while(elapsed(getState())<target){
    const before=num(getState().total_wash),ret=doWash();nativeWashes++;
    const after=getState();
    if(!ret||ret.error||num(after?.total_wash)!==before+1)return false;
   }
   if(elapsed(getState())!==target)return false;
   last=target;
   if(a.kind==='wash_to')continue;
   if(a.kind==='open_slot'){
    const old=cp(getState()),next=num(old.zizhi)+1;
    if(next!==Number(String(a.note||'').match(/15[1-4]/)?.[0]))return false;
    old.zizhi=next;old.str_gift=num(old.str_gift)+100;old.con_gift=num(old.con_gift)+100;
    if(!checked(old))return false;
   }else if(a.kind==='lock'||a.kind==='unlock'){
    const old=cp(getState()),id=Number(a.talent_id);
    if(!old.talents.some(t=>Number(t.id)===id))return false;
    old.talents=old.talents.map(t=>Number(t.id)===id?
     {...t,locked:a.kind==='lock'}:t);
    if(!checked(old))return false;
   }else if(a.kind==='exchange'){
    const old=cp(getState()),requestedIndex=Number(a.from_index);
    const i=Number.isInteger(requestedIndex)&&requestedIndex>=0&&
     requestedIndex<old.talents.length&&
     Number(old.talents[requestedIndex].id)===Number(a.from_id)?
     requestedIndex:old.talents.findIndex(t=>
      Number(t.id)===Number(a.from_id));
    if(i<0)return false;
    const ret=exchangeTalent(i),next=getState();exchangeAttempts++;
    if(!ret||ret.error||key(next)===key(old)||
      exchangeDestination(old,next,Number(a.from_id),ret,talents,!colorSearch)!==Number(a.to_id))
      return false;
   }else return false;
  }
  return complete(getState())&&elapsed(getState())===route.washes&&
   cost(getState())===route.pills&&
   key(getState().talents)===key(route.final_slots);
 }
 function accept(node){
  const actions=flush(node.actions,node.s);
  const route={order_ids:goals,final_slots:cp(node.s.talents),
   actions,pills:node.c,washes:node.w,
   exchanges:actions.filter(a=>a.kind==='exchange').length,
   pad:0,optimal:node.c===0,native_verified:false,
   strategy:'확장 WASM 임시 잠금·해제·연쇄 치환 비용순 탐색'};
  const previous=cp(getState());
  let valid=false;
  try{valid=replay(route)}catch(_){replayRejected++}
  finally{restore(previous)}
  if(!valid||route.pills>proven)return false;
  route.native_verified=true;
  if(route.pills<proven){proven=route.pills;routes.length=0;routeKeys.clear()}
  const signature=JSON.stringify([route.actions,route.final_slots]);
  if(routeKeys.has(signature))return true;
  routeKeys.add(signature);
  if(!colorSearch){if(routes.length<topN)routes.push(route)}
  else{
   // Equal-pill completions discovered later can require fewer washes.
   routes.push(route);routes.sort((a,b)=>a.pills-b.pills||a.washes-b.washes);
   if(routes.length>topN){const removed=routes.pop();routeKeys.delete(JSON.stringify([removed.actions,removed.final_slots]));}
  }
  ceiling=Math.min(ceiling,route.pills);
  if(typeof onVerifiedCandidate==='function')
   try{onVerifiedCandidate(cp(routes))}catch(_){}
  return true;
 }
 const stats={method:colorSearch?'expanded-colored-native-cost-first-chain':
   'expanded-native-event-chain',costOptimalityUnproven:true,
  coloredCostFirst:colorSearch,mixedGoalGuidance:mixedGrades,
  lateCarrierSampling:mixedGrades};
 try{
  restore(base);
  if(complete(base))accept({s:base,actions:[],c:0,w:0});
  add(base,[]);
  // Independent zero-pill release of existing non-goal locks. When a save
  // starts with several old locks, reaching the fully released state by
  // separate heap pops needlessly consumes the bounded search frontier.
  // Both the original locked state and the released state remain candidates.
  if(colorSearch){
   const removed=(base.talents||[]).filter(t=>t.locked&&
    !goalSet.has(Number(t.id)));
   if(removed.length){
    const next=cp(base),released=new Set(removed.map(t=>Number(t.id)));
    next.talents=next.talents.map(t=>
     released.has(Number(t.id))?{...t,locked:false}:t);
    restore(base);
    if(checked(next)){
     add(cp(getState()),removed.map(t=>({
      kind:'unlock',talent_id:Number(t.id),talent:name(Number(t.id)),
      wash_no:0,pills_after:0
     })));
     initialReleaseBranches++;
    }
   }
  }
  // Colored routes can complete at the incumbent pill cost through
  // zero-pill native exchange/lock actions, including an incumbent of 0.
  while((heap.length||stageHeap.length||(colorSearch&&[...timeHeaps.values()].some(q=>q.length)))&&expanded<maxNodes&&
        (colorSearch||ceiling>0)){
   if(timeExpired())break;
   if(useTerminal&&terminalProbes<96&&terminalBatchWashes<24000&&expanded%4===0){
    const terminal=takeTerminal();if(terminal)probeTerminal(terminal);
   }
   // A cost queue is still the majority. The other two queues find
   // intermediate milestones and delayed native carrier opportunities.
   const take=q=>{
    while(q?.length){
     const v=q.pop();
     if(openedNodes.has(v.nodeId)||discardedNodes.has(v.nodeId))continue;
     // Cost cannot decrease on a valid path. A stale expensive candidate
     // must not consume a scarce expansion after a cheaper route is found.
     if(colorSearch&&v.c>ceiling){discardedNodes.add(v.nodeId);boundDiscardedNodes++;continue;}
     return v;
    }
    return null;
   };
   const takeTime=()=>{
    const bands=[...timeHeaps.keys()].sort((a,b)=>a-b);
    for(let j=0;j<bands.length;j++){
     const band=bands[(timeCursor++)%bands.length];
     const v=take(timeHeaps.get(band));
     if(v){visitedTimeBands.add(band);return v}
    }
    return null;
   };
   const takeGoal=()=>{
    const profiles=[...goalHeaps.keys()];
    for(let j=0;j<profiles.length;j++){
     const profile=profiles[(goalCursor++)%profiles.length],v=take(goalHeaps.get(profile));
     if(v){visitedGoalProfiles.add(profile);return v}
    }
    return null;
   };
   const order=!colorSearch?['cost']:
    expanded%6===5?['goal','cost','stage','time']:
    expanded%6===4?['time','cost','stage','goal']:
    expanded%6===3?['stage','cost','time','goal']:['cost','stage','goal','time'];
   let node=null,origin='cost';
   for(const which of order){
    const v=which==='time'?takeTime():which==='goal'?takeGoal():
     take(which==='stage'?stageHeap:heap);
    if(v){node=v;origin=which;break}
   }
   if(!node)break;
   openedNodes.add(node.nodeId);
   expanded++;maxExpandedWash=Math.max(maxExpandedWash,node.w);
   if(origin==='time')timeExpanded++;
   else if(origin==='goal')goalFrontierExpanded++;
   else if(origin==='stage')stageExpanded++;
   else costExpanded++;
   if(colorSearch?node.c>ceiling:node.c>=ceiling)continue;
   restore(node.s);
   if(complete(node.s)){accept(node);continue}
   const s=node.s,w=node.w,locks=(s.talents||[]).filter(t=>t.locked).length;
   if(colorSearch&&(!positiveWashCost||node.c<ceiling))probeGoalSwap(node);
   if(num(s.zizhi)<154)
    change(node,old=>({...old,zizhi:num(old.zizhi)+1,
     str_gift:num(old.str_gift)+100,con_gift:num(old.con_gift)+100}),
     {kind:'open_slot',note:'자질 '+(num(s.zizhi)+1),wash_no:w,pills_after:node.c});
   const unique=new Set();
   const openSlots=Math.min(4,Math.max(0,num(s.zizhi)-150));
   for(const slot of s.talents||[]){
    const id=Number(slot.id);
    if(unique.has(id))continue;
    unique.add(id);
    // A temporary white lock can also change the native wash RNG stream.
    // Allow ONE white filler lock in colored expanded chains. Additional
    // white locks cause excessive zero-pill toggle states; the original
    // purple-only search is unaffected.
    if(!slot.locked&&colorSearch&&!goalSet.has(id)&&grade(id)===1&&
       (s.talents||[]).some(t=>t.locked&&grade(t.id)===1))continue;
    if(!slot.locked&&locks<openSlots)
     change(node,old=>({...old,talents:old.talents.map(t=>
      Number(t.id)===id?{...t,locked:true}:t)}),
      {kind:'lock',talent_id:id,talent:name(id),wash_no:w,pills_after:node.c});
    else if(slot.locked)
     change(node,old=>({...old,talents:old.talents.map(t=>
      Number(t.id)===id?{...t,locked:false}:t)}),
      {kind:'unlock',talent_id:id,talent:name(id),wash_no:w,pills_after:node.c});
   }
   // The original source legality table avoids native calls on impossible
   // carriers in colored searches. Actual exchange destinations are always
   // computed by the native engine, never from this eligibility heuristic.
   const positions=colorSearch?exchangeCandidates(s,talents):
    (s.talents||[]).map((_,i)=>i);
   if(colorSearch)exchangeCallsAvoided+=
    Math.max(0,(s.talents||[]).length-positions.length);
   for(const i of positions){
    restore(s);
    const before=cp(getState()),from=Number(before.talents[i].id);
    let ret;
    try{ret=exchangeTalent(i)}catch(_){exchangeRejected++;continue}
    exchangeAttempts++;
    const after=cp(getState()),to=exchangeDestination(before,after,from,ret,talents,!colorSearch);
    if(!ret||ret.error||!Number.isInteger(to)||
       key(before)===key(after)||cost(after)<node.c)continue;
    add(after,flush(node.actions,s).concat({
     kind:'exchange',from_id:from,to_id:to,from_index:i,
     from:name(from),to:name(to),wash_no:w,pills_after:cost(after)}));
   }
   // Expanded-only: inspect legitimate delayed native exchanges. The
   // same locked carrier can produce different outcomes after N washes,
   // even when no notable target is seen during the wait. Time-banded
   // quotas prevent one early carrier from exhausting every probe.
   if(colorSearch&&(!positiveWashCost||node.c<ceiling)&&w<limit&&exchangeCandidates(s,talents).length){
    const band=Math.floor(w/160),used=timedProbeBands.get(band)||0;
    if(used<8&&timedProbeScans<72){
     timedProbeScans++;timedProbeBands.set(band,used+1);
     restore(s);
     for(let wait=1;wait<=Math.min(96,limit-w);wait++){
      if(timeExpired())break;
      const at=num(getState().total_wash),washed=doWash();nativeWashes++;
      const delayed=cp(getState());
      if(!washed||washed.error||num(delayed.total_wash)!==at+1||
         cost(delayed)>ceiling)break;
      for(const index of exchangeCandidates(delayed,talents)){
       restore(delayed);
       const before=cp(getState()),from=Number(before.talents[index].id);
       let outcome;
       try{outcome=exchangeTalent(index)}catch(_){exchangeRejected++;continue}
       exchangeAttempts++;
       const after=cp(getState()),to=exchangeDestination(before,after,from,outcome,talents);
       if(!outcome||outcome.error||key(before)===key(after)||
          !Number.isInteger(to)||cost(after)>ceiling)continue;
       timedProbeHits++;
       add(after,flush(node.actions,delayed).concat({
        kind:'exchange',from_id:from,to_id:to,from_index:index,
        from:name(from),to:name(to),wash_no:elapsed(delayed),
        pills_after:cost(after)
       }));
      }
      restore(delayed);
     }
    }
   }
   if(w>=limit)continue;
   // In the real game every wash costs a positive number of pills. At
   // the incumbent, preserve all zero-pill slot/lock/exchange branches,
   // but skip additional washes only when the caller certifies that rule.
   if(colorSearch&&positiveWashCost&&node.c===ceiling){zeroCostWashSkips++;continue;}
   let firstWash=null;
   restore(s);
   let before=num(getState().total_wash),ret=doWash();nativeWashes++;
   if(ret&&!ret.error&&num(getState().total_wash)===before+1){
    firstWash=cp(getState());add(firstWash,node.actions);
   }
   // Jump only by replayable contiguous native washes; retain the one-step
   // successor so no speculative/partial RNG states enter the frontier.
   // Colored searches reserve long scans for newly reached lock configurations.
   // The original pure-purple path and its early scan quota are unchanged.
   let longProbe=false;
   if(colorSearch&&expanded>12&&w<limit&&longProbeScans<18&&node.c<ceiling){
    const mask=(s.talents||[]).filter(t=>t.locked).map(t=>Number(t.id)).sort((a,b)=>a-b);
    const goalLocks=mask.filter(id=>goalSet.has(id)).length;
    const stage=Math.min(4,goalLocks+(mask.some(id=>!goalSet.has(id))?1:0));
    const stageUsed=longProbeStageUses.get(stage)||0;
    const probeKey=[num(s.zizhi),mask.join(','),Math.floor(w/240)].join(':');
    if(stage>0&&stageUsed<6&&!longProbeKeys.has(probeKey)){
     longProbe=true;longProbeScans++;longProbeKeys.add(probeKey);
     longProbeStageUses.set(stage,stageUsed+1);
    }
   }
   if(longProbe||expanded<=Math.min(maxNodes,1000)){
    restore(s);
    const quotas=new Map(),lastSighting=new Map(),carrierBands=new Map(),
     goalBands=new Map(),carrierIdBands=new Set();
    const maxScan=Math.min(limit-w,
     colorSearch?(longProbe?950:expanded<=12?1150:expanded<80?360:expanded<360?160:60):
     expanded<100?1200:expanded<400?360:90);
    // Color carrier choices are sampled across the ENTIRE lookahead window.
    // The old per-ID allowance could enqueue hundreds of common green
    // sightings in the first few washes and starve later blue/purple events.
    // Keep the original purple-only sampling untouched.
    const bandWidth=Math.max(1,Math.ceil(maxScan/12));
    let carrierSamples=0,goalSamples=0,previousColoredWash=num(s.total_wash);
    for(let k=1;k<=maxScan;k++){
     if(timeExpired())break;
     const previous=colorSearch?previousColoredWash:num(getState().total_wash);
     let out,next;
     if(colorSearch&&k===1&&firstWash){
      // Exact same starting state and lock mask: reuse the observed
      // successor, never a predicted roll. Final replay remains independent.
      restore(firstWash);next=cp(firstWash);out=true;reusedFirstWashes++;
     }else{out=doWash();nativeWashes++;next=getState();}
     if(longProbe)longProbeWashes++;
     if(!out||out.error||num(next?.total_wash)!==previous+1)break;
     if(colorSearch)previousColoredWash=num(next.total_wash);
     if(colorSearch?cost(next)>ceiling:cost(next)>=ceiling)break;
     const targets=(next.talents||[]).filter(t=>!t.locked&&
      (goalSet.has(Number(t.id))||grade(t.id)>=4||
       // Retain observed intermediate lower-grade carrier events.
       // Some low-cost routes first retain non-goal lower-grade carriers.
       (colorSearch&&[2,3].includes(grade(t.id)))||whitePrecursor(t.id)));
     let found=false;
     for(const t of targets){
      const id=Number(t.id),count=quotas.get(id)||0;
      const target=goalSet.has(id);
      const band=Math.floor((k-1)/bandWidth);
      const bandKey=band+':'+(grade(id)===4?'purple':grade(id)===3?'blue':grade(id)===2?'green':'white');
      const bandUsed=carrierBands.get(bandKey)||0;
      const targetBandKey=band+':'+id;
      const targetBandUsed=goalBands.get(targetBandKey)||0;
      const precursorBandKey=band+':'+id;
      // Preserve all rare goal sightings, but distribute non-goal carrier
      // candidates by grade and by wash-time band. No talent IDs or role
      // timestamps are hard-coded into this selection.
      const acceptColor=colorSearch&&(
       // Every target gets chances in later segments, even if it is
       // frequent in the first segment. This is the native-event
       // equivalent of stratified sampling, not an ID-specific schedule.
       target?(count<24&&goalSamples<96&&targetBandUsed<2):
       // Temporary green/blue carriers may appear early AND again late.
       // A lifetime two-sighting limit incorrectly discards their later
       // occurrences. Keep one sighting of each carrier in every time
       // band, subject to a bounded per-grade band quota.
       (carrierSamples<72&&!carrierIdBands.has(precursorBandKey)&&
        bandUsed<(whitePrecursor(id)?1:2)));
      const acceptPurple=!colorSearch&&count<3;
      const spacing=colorSearch?Math.max(8,Math.floor(bandWidth/2)):0;
      if((acceptColor||acceptPurple)&&
         (!colorSearch||count===0||k-(lastSighting.get(id)||0)>=spacing)){
       quotas.set(id,count+1);lastSighting.set(id,k);found=true;
       if(colorSearch){
        maxSampleWash=Math.max(maxSampleWash,w+k);
        if(target){
         goalSamples++;sampledGoals++;
         goalBands.set(targetBandKey,targetBandUsed+1);
        }else{
         carrierSamples++;sampledCarriers++;
         if(whitePrecursor(id))whitePrecursorSamples++;
         carrierBands.set(bandKey,bandUsed+1);
         carrierIdBands.add(precursorBandKey);
        }
       }
      }
     }
     if(found||(!colorSearch&&(k===50||k===200||k===600))||
        (colorSearch&&k%bandWidth===0)){
      // A skipped wash interval must be represented explicitly, otherwise
      // subsequent lock/exchange replay starts at the wrong wash index.
      const sampledPath=flush(node.actions,next);
      add(next,sampledPath);
      if(colorSearch&&found&&exchangeCandidates(next,talents).length)probeExchangeChain(next,sampledPath);
     }
    }
   }
   if(expanded%60===0){
    progress({phase:'expanded-chain',stage:'확장 탐색 · 임시 잠금·치환 비용순 경로',
     expandedStates:expanded,nodeBudget:maxNodes,simulatedWashes:nativeWashes,
     candidateRoutes:routes.length,bestPills:Number.isFinite(proven)?proven:null});
    await new Promise(resolve=>setTimeout(resolve,0));
   }
  }
 }finally{
  restore(original);
  if(key(getState())!==originalKey)
   throw Error('확장 체인 종료 후 원본 WASM 세수 상태 불일치');
 }
 Object.assign(stats,{expandedStates:expanded,nodeBudget:maxNodes,
  generatedStates:generated,prunedStates:pruned,
  simulatedWashes:nativeWashes,exchangeAttempts,
  replayRejected,exchangeRejected,exchangeCallsAvoided,
  remainingCandidates:heap.length+stageHeap.length,
  costFrontierExpanded:costExpanded,stageFrontierExpanded:stageExpanded,
  timeFrontierExpanded:timeExpanded,visitedTimeBands:visitedTimeBands.size,maxExpandedWash,
  earlyCompletedCandidates:earlyCompleted,initialReleaseBranches,
  timedProbeScans,timedProbeHits,
  ...(colorSearch?{longProbeScans,longProbeWashes,longProbeStages:Object.fromEntries(longProbeStageUses),goalSwapScans,goalSwapEvents,goalSwapRecoveryScans,directExchangeScans,directExchangeHits,directExchangeCalls,whitePrecursorSamples,goalFrontierExpanded,visitedGoalProfiles:visitedGoalProfiles.size,boundDiscardedNodes,reusedFirstWashes,zeroCostWashSkips,...(useTerminal?{terminalProbes,terminalBatchWashes,terminalRebuildWashes,terminalHits,terminalExchangeCalls,terminalRejected}:{})}:{}),
  sampledGoalEvents:sampledGoals,sampledCarrierEvents:sampledCarriers,
  latestSampledWash:maxSampleWash,
  coloredEventSampling:'time-banded-grade-balanced',
  verifiedBest:Number.isFinite(proven)?proven:null,
  limited:expanded>=maxNodes||heap.length>0||stageHeap.length>0,
  timeBudgetReached:timeExpired()});
 return {routes:routes.sort((a,b)=>a.pills-b.pills||a.washes-b.washes),
  scanned:nativeWashes,diagnostics:stats,error:routes.length?null:'확장 체인 탐색 한도 내 완성 경로 없음'};
}
root.YYWashExpandedChain={run};
})(self);
