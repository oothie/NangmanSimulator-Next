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
function exchangeDestination(before,after,removedId){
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
 if(added.length===1)return added[0];
 if(added.length===0)return Number(removedId);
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
 const first=new Map(),positions=[];
 for(let i=0;i<slots.length;i++){
  const slot=slots[i],family=type(slot.id),early=first.get(family);
  // Never prune a purple carrier merely because metadata does not
  // show a same-family conflict. Native exchange remains the authority.
  // A future valid exchange may become possible after changing locks.
  if(quality(slot.id)===4)positions.push(i);
  if(!first.has(family))first.set(family,slot);
 }
 return positions;
}
class Heap{
 constructor(){this.a=[]}get length(){return this.a.length}
 push(v){const a=this.a;let i=a.length;a.push(v);while(i){const p=(i-1)>>1;if(a[p].priority<=v.priority)break;a[i]=a[p];i=p}a[i]=v}
 pop(){const a=this.a,v=a[0],x=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let c=i*2+1;if(c+1<a.length&&a[c+1].priority<a[c].priority)c++;if(a[c].priority>=x.priority)break;a[i]=a[c];i=c}a[i]=x}return v}
}
async function run({desiredIds,talents,getState,setState,doWash,exchangeTalent,guard,
 horizon=4500,nodeLimit=3400,topN=8,initialBest=Infinity,timeBudgetMs=0,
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
 // A WHITE talent can be a necessary locked conflict for a later
 // ordinary purple carrier. Grade >=2 sampling alone loses rare white
 // precursors that do not coincide with a periodic wash-time checkpoint.
 const purpleFamilies=new Set(Object.entries(talents).filter(([id,t])=>
  Number(t?.pinzhi)===4&&![248,249,250].includes(Number(id)))
  .map(([,t])=>Number(t.type)).filter(Number.isFinite));
 const eligiblePrecursor=id=>grade(id)>=1&&grade(id)<=3&&purpleFamilies.has(
  Number(talents[String(id)]?.type));
 const eligibleWhite=id=>grade(id)===1&&eligiblePrecursor(id);
 // Colored goals are explored by native transitions, not special-case
 // schedules for one character, talent name, or previously observed route.
 // The native purple-only search remains on its existing separate branch.
 const hasLowGrade=goals.some(id=>grade(id)===2||grade(id)===3);
 const mixedGrades=hasLowGrade&&goals.some(id=>grade(id)===4);
 const colorSearch=hasLowGrade;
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
  // A low-grade target locked too early can consume the wash budget
  // before the remaining purple goals become reachable. Reserve the
  // milestone frontier for held purple goals, while the independent
  // cost-first queue still explores early low-grade locks.
  const heldPurple=goals.filter(id=>grade(id)===4&&ids(s).includes(id)).length;
  const missingPurple=goals.filter(id=>grade(id)===4).length-heldPurple;
  const lockedColor=(s.talents||[]).filter(t=>t.locked&&
   goalSet.has(Number(t.id))&&[2,3].includes(grade(t.id))).length;
  return c*2-held*45000-goalLocks*40000-
   Math.min(otherLocks,3)*14000-Math.min(carriers,3)*7000-
   Math.min(w,2500)-heldPurple*50000+
   lockedColor*missingPurple*30000-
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
 const heap=new Heap(),stageHeap=new Heap(),timeHeaps=new Map(),seen=new Set(),
  openedNodes=new Set(),routeKeys=new Set(),routes=[];
 let expanded=0,generated=0,pruned=0,nativeWashes=0,exchangeAttempts=0,
  replayRejected=0,exchangeRejected=0,exchangeCallsAvoided=0,sampledGoals=0,
  sampledCarriers=0,maxSampleWash=0,
  stageExpanded=0,costExpanded=0,timeExpanded=0,maxExpandedWash=0,earlyCompleted=0,
  initialReleaseBranches=0,
  timedProbeScans=0,timedProbeHits=0,
  lateGoalReserves=0,lateCarrierReserves=0,lateReserveAccepted=0,
  maxGoalCoexistence=0,nativeGoalExchangeHits=0,sampledWhitePrecursors=0,
  whiteClosureAttempts=0,whiteClosureExchangeHits=0,
  coloredClosureAttempts=0,delayedPurpleLockProbes=0;
 const timedProbeBands=new Map(),visitedTimeBands=new Set(),goalMaskCounters=new Map(),lockedGoalMasks=new Map(),
  carrierClosureBands=new Map(),carrierClosureIdBands=new Map(),
  novelCarrierBands=new Map(),everClosedCarrierIds=new Set();
 let timeCursor=0;
 let proven=Infinity,ceiling=Number.isFinite(initialBest)?Number(initialBest):Infinity;
 function add(s,actions,skipTerminalClosure=false){
  const c=cost(s),w=elapsed(s);
  if(c<0||w<0||w>limit||c>ceiling){pruned++;return}
  const hash=key(s);
  if(seen.has(hash)){pruned++;return}
  seen.add(hash);generated++;
  maxGoalCoexistence=Math.max(maxGoalCoexistence,
   goals.filter(id=>ids(s).includes(id)).length);
  const goalMask=goals.filter(id=>ids(s).includes(id)).join('/');
  goalMaskCounters.set(goalMask,(goalMaskCounters.get(goalMask)||0)+1);
  const lockedMask=(s.talents||[]).filter(t=>t.locked&&goalSet.has(Number(t.id))).map(t=>Number(t.id)).sort().join('/');
  lockedGoalMasks.set(lockedMask,(lockedGoalMasks.get(lockedMask)||0)+1);
  // Completed colored routes should not wait behind thousands of cheap
  // intermediate states in either frontier. Validate the actual replay
  // immediately, then tighten the verified incumbent for later branches.
  if(colorSearch&&complete(s)){
   earlyCompleted++;
   accept({s:cp(s),actions,c,w});
   return;
  }
  const priority=colorSearch?coloredPriority(s,c,w):
   c*1000-locked(s)*30-goals.filter(id=>ids(s).includes(id)).length*10+w/1000;
  const node={s:cp(s),actions,c,w,nodeId:generated};
  heap.push({...node,priority});
  if(colorSearch){
   stageHeap.push({...node,priority:coloredStagePriority(s,c,w)});
   // Preserve low-pill candidates across different real wash-time strata.
   const band=Math.floor(w/Math.max(10,Math.ceil(limit/16)));
   if(!timeHeaps.has(band))timeHeaps.set(band,new Heap());
   timeHeaps.get(band).push({...node,priority:c*1000+w/1000});
   // Goal-lock closure: preserve the unlocked observation AND enqueue its
   // immediately locked successor without consuming a search expansion.
   // Each step is a reversible native state operation and independently
   // replayed if it eventually completes all goals.
   const capacity=Math.min(4,Math.max(0,num(s.zizhi)-150));
   const lockCount=(s.talents||[]).filter(t=>t.locked).length;
   if(lockCount<capacity){
    const pending=(s.talents||[]).filter(t=>!t.locked&&
     goalSet.has(Number(t.id)));
    if(pending.length){
     const prior=cp(getState());
     try{
      for(const target of pending){
       const tid=Number(target.id),next=cp(s);
       next.talents=next.talents.map(t=>Number(t.id)===tid?
        {...t,locked:true}:t);
       if(checked(next))
        add(cp(getState()),flush(actions,s).concat({
         kind:'lock',talent_id:tid,talent:name(tid),
         wash_no:w,pills_after:c
        }));
      }
     }finally{restore(prior)}
    }
   }
   // When two final goals are locked, free obsolete non-goal carrier
   // locks as one reversible zero-pill macro. Retain the carrier-locked
   // source as a separate candidate; it may still lead to a better route.
   const lockedGoals=(s.talents||[]).filter(t=>t.locked&&
    goalSet.has(Number(t.id)));
   const obsolete=(s.talents||[]).filter(t=>t.locked&&
    !goalSet.has(Number(t.id)));
   if(lockedGoals.length>=2&&num(s.zizhi)<154){
    // Unlock the final talent slot without waiting for a potentially
    // starving early-cost queue to revisit this milestone node.
    const prior=cp(getState()),next=cp(s);
    next.zizhi=num(s.zizhi)+1;
    next.str_gift=num(s.str_gift)+100;
    next.con_gift=num(s.con_gift)+100;
    try{
     if(checked(next))
      add(cp(getState()),flush(actions,s).concat({
       kind:'open_slot',note:'자질 '+next.zizhi,
       wash_no:w,pills_after:c
      }));
    }finally{restore(prior)}
   }
   if(lockedGoals.length>=2&&obsolete.length){
    const prior=cp(getState()),next=cp(s);
    const released=new Set(obsolete.map(t=>Number(t.id)));
    next.talents=next.talents.map(t=>released.has(Number(t.id))?
     {...t,locked:false}:t);
    try{
     if(checked(next)){
      const acts=flush(actions,s).concat(obsolete.map(t=>({
       kind:'unlock',talent_id:Number(t.id),talent:name(Number(t.id)),
       wash_no:w,pills_after:c
      })));
      add(cp(getState()),acts);
     }
    }finally{restore(prior)}
   }
   // Replaying a rare lower-grade conflict event only as a heap candidate is
   // insufficient: large low-cost frontiers can starve the next necessary
   // purple exchange. Verify a small native lock->wash->exchange microchain
   // immediately, retaining all its intermediate states as normal nodes.
   // No role/seed/appearance wash number is encoded in this rule.
   if(!skipTerminalClosure&&w<limit&&whiteClosureAttempts<360){
    const locksNow=(s.talents||[]).filter(t=>t.locked).length;
    const open=Math.min(4,Math.max(0,num(s.zizhi)-150));
    const whiteCandidates=(s.talents||[]).filter(t=>
     !t.locked&&eligiblePrecursor(t.id));
    if(locksNow<open&&whiteCandidates.length){
     const originalNative=cp(getState());
     for(const white of whiteCandidates.slice(0,2)){
      if(whiteClosureAttempts>=360||timeExpired())break;
      const band=Math.floor(w/100),idBand=band+':'+Number(white.id);
      // Spread bounded carrier microchains across the ENTIRE wash horizon;
      // otherwise common early carriers consume the lifetime allowance
      // before a rare mid/late precursor ever appears.
      const firstSeen=!everClosedCarrierIds.has(Number(white.id));
      const ordinaryBandFull=(carrierClosureBands.get(band)||0)>=12;
      const reserveNovel=firstSeen&&
       (novelCarrierBands.get(band)||0)<4;
      if((ordinaryBandFull&&!reserveNovel)||
         (carrierClosureIdBands.get(idBand)||0)>=2)continue;
      if(reserveNovel&&ordinaryBandFull)
       novelCarrierBands.set(band,(novelCarrierBands.get(band)||0)+1);
      else carrierClosureBands.set(band,(carrierClosureBands.get(band)||0)+1);
      everClosedCarrierIds.add(Number(white.id));
      carrierClosureIdBands.set(idBand,(carrierClosureIdBands.get(idBand)||0)+1);
      whiteClosureAttempts++;
      if(grade(white.id)>1)coloredClosureAttempts++;
      const wid=Number(white.id),candidate=cp(s);
      candidate.talents=candidate.talents.map(t=>Number(t.id)===wid?
       {...t,locked:true}:t);
      try{
       if(!checked(candidate))continue;
       const source=cp(getState()),acts=flush(actions,s).concat({
        kind:'lock',talent_id:wid,talent:name(wid),
        wash_no:w,pills_after:c
       });
       add(source,acts,true);
       restore(source);
       for(let probe=1;probe<=Math.min(32,limit-w);probe++){
        if(timeExpired())break;
        const prior=num(getState().total_wash),ret=doWash();
        const washed=cp(getState());nativeWashes++;
        if(!ret||ret.error||num(washed.total_wash)!==prior+1||
            cost(washed)>ceiling)break;
        add(washed,acts,true);
        const processedPurple=new Set();
        for(const index of exchangeCandidates(washed,talents)){
         const t=washed.talents[index];
         if(grade(t.id)!==4||
          Number(talents[String(t.id)]?.type)!==
          Number(talents[String(wid)]?.type))continue;
         if(processedPurple.has(Number(t.id)))continue;
         processedPurple.add(Number(t.id));
         // Preserve the purple carrier itself before waiting for its native
         // exchange outcome. This is essential when a lower-grade conflict
         // is held first and the purple is held for several more washes.
         if((washed.talents||[]).filter(x=>x.locked).length<
            Math.min(4,Math.max(0,num(washed.zizhi)-150))){
          const purpleLocked=cp(washed);
          purpleLocked.talents[index].locked=true;
          if(checked(purpleLocked)){
           const sourcePurple=cp(getState()),purpleActs=
            flush(acts,washed).concat({
             kind:'lock',talent_id:Number(t.id),talent:name(t.id),
             wash_no:elapsed(washed),pills_after:cost(washed)
            });
           add(sourcePurple,purpleActs,true);
           restore(sourcePurple);
           for(let wait=1;wait<=Math.min(32,limit-elapsed(washed));wait++){
            if(timeExpired())break;
            const priorWash=num(getState().total_wash),rr=doWash();
            const waiting=cp(getState());nativeWashes++;
            if(!rr||rr.error||num(waiting.total_wash)!==priorWash+1||
               cost(waiting)>ceiling)break;
            const pos=waiting.talents.findIndex(z=>
             Number(z.id)===Number(t.id));
            if(pos<0)break;
            restore(waiting);
            let secondExchange;
            try{secondExchange=exchangeTalent(pos)}catch(_){continue}
            exchangeAttempts++;
            const afterSecond=cp(getState()),
             outcome=exchangeDestination(waiting,afterSecond,Number(t.id));
            delayedPurpleLockProbes++;
            if(secondExchange&&!secondExchange.error&&
               Number.isInteger(outcome)&&key(afterSecond)!==key(waiting)){
             add(afterSecond,flush(purpleActs,waiting).concat({
              kind:'exchange',from_id:Number(t.id),to_id:outcome,
              from_index:pos,from:name(t.id),to:name(outcome),
              wash_no:elapsed(waiting),pills_after:cost(afterSecond)
             }),true);
            }
            restore(waiting);
           }
          }
         }
         restore(washed);
         let exchange;
         try{exchange=exchangeTalent(index)}catch(_){continue}
         exchangeAttempts++;
         const after=cp(getState()),
          target=exchangeDestination(washed,after,Number(t.id));
         if(!exchange||exchange.error||!Number.isInteger(target)||
           key(after)===key(washed))continue;
         whiteClosureExchangeHits++;
         add(after,flush(acts,washed).concat({
          kind:'exchange',from_id:Number(t.id),to_id:target,
          from_index:index,from:name(t.id),to:name(target),
          wash_no:elapsed(washed),pills_after:cost(after)
         }),true);
        }
        restore(washed);
       }
      }finally{restore(originalNative)}
     }
    }
   }
   // Native terminal closure: three locked final goals often require a
   // zero-pill exchange of a shenmai carrier followed by ONE further wash.
   // Explore these concrete transitions immediately instead of starving
   // them behind thousands of earlier low-cost nodes. No guessed outcomes.
   if(!skipTerminalClosure&&goals.length===4&&lockedGoals.length>=3){
    const prior=cp(getState());
    try{
     const missing=goals.filter(id=>!ids(s).includes(id));
     if(missing.length){
      for(const i of exchangeCandidates(s,talents)){
       restore(s);
       const before=cp(getState()),from=Number(before.talents[i]?.id);
       let ret;
       try{ret=exchangeTalent(i)}catch(_){continue}
       const after=cp(getState()),to=exchangeDestination(before,after,from);
       if(!ret||ret.error||!missing.includes(to)||key(before)===key(after))continue;
       add(after,flush(actions,s).concat({
        kind:'exchange',from_id:from,to_id:to,from_index:i,
        from:name(from),to:name(to),wash_no:w,pills_after:cost(after)
       }),true);
      }
     }
     if(w<limit){
      restore(s);
      const before=num(getState().total_wash),ret=doWash();
      const after=cp(getState());
      if(ret&&!ret.error&&num(after.total_wash)===before+1)
       add(after,flush(actions,s),true);
     }
    }finally{restore(prior)}
   }
  }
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
      exchangeDestination(old,next,Number(a.from_id))!==Number(a.to_id))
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
  if(!valid||route.pills>proven)return;
  route.native_verified=true;
  if(route.pills<proven){proven=route.pills;routes.length=0;routeKeys.clear()}
  const signature=JSON.stringify([route.actions,route.final_slots]);
  if(routeKeys.has(signature))return;
  routeKeys.add(signature);
  if(routes.length<topN)routes.push(route);
  ceiling=Math.min(ceiling,route.pills);
  if(typeof onVerifiedCandidate==='function')
   try{onVerifiedCandidate(cp(routes))}catch(_){}
 }
 const stats={method:colorSearch?'expanded-colored-native-cost-first-chain':
   'expanded-native-event-chain',costOptimalityUnproven:true,
  coloredCostFirst:colorSearch,mixedGoalGuidance:mixedGrades,
  lateCarrierSampling:mixedGrades};
 try{
  restore(base);
  // Automatic mixed-grade search begins after releasing ALL saved locks,
  // including saved locks on target talents. Keeping them is a later
  // explicit search decision, never the default starting branch.
  // Replay starts from the ORIGINAL save and verifies each zero-cost unlock.
  const savedLocks=(base.talents||[]).filter(t=>t.locked);
  const initialActions=savedLocks.map(t=>({
   kind:'unlock',talent_id:Number(t.id),talent:name(Number(t.id)),
   wash_no:0,pills_after:0
  }));
  const unlocked=cp(base);
  unlocked.talents=unlocked.talents.map(t=>({...t,locked:false}));
  if(!checked(unlocked))throw Error('확장 탐색 초기 전체 잠금 해제 상태 적용 실패');
  const startState=cp(getState());
  initialReleaseBranches=savedLocks.length?1:0;
  add(startState,initialActions);
  // Colored routes can complete at the incumbent pill cost through
  // zero-pill native exchange/lock actions, including an incumbent of 0.
  while((heap.length||stageHeap.length||(colorSearch&&[...timeHeaps.values()].some(q=>q.length)))&&expanded<maxNodes&&
        true){
   if(timeExpired())break;
   // A cost queue is still the majority. The other two queues find
   // intermediate milestones and delayed native carrier opportunities.
   const take=q=>{
    while(q?.length){
     const v=q.pop();if(!openedNodes.has(v.nodeId))return v;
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
   const order=!colorSearch?['cost']:
    expanded%3===2?['time','stage','cost']:
    expanded%3===1?['stage','time','cost']:['cost','time','stage'];
   let node=null,origin='cost';
   for(const which of order){
    const v=which==='time'?takeTime():
     take(which==='stage'?stageHeap:heap);
    if(v){node=v;origin=which;break}
   }
   if(!node)break;
   openedNodes.add(node.nodeId);
   expanded++;maxExpandedWash=Math.max(maxExpandedWash,node.w);
   if(origin==='time')timeExpanded++;
   else if(origin==='stage')stageExpanded++;
   else costExpanded++;
   if(node.c>ceiling)continue;
   restore(node.s);
   if(complete(node.s)){accept(node);continue}
   const s=node.s,w=node.w,locks=(s.talents||[]).filter(t=>t.locked).length;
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
    const after=cp(getState()),to=exchangeDestination(before,after,from);
    if(!ret?.error&&goalSet.has(to)&&key(before)!==key(after))nativeGoalExchangeHits++;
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
   if(colorSearch&&w<limit&&exchangeCandidates(s,talents).length){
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
       const after=cp(getState()),to=exchangeDestination(before,after,from);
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
   restore(s);
   let before=num(getState().total_wash),ret=doWash();nativeWashes++;
   if(ret&&!ret.error&&num(getState().total_wash)===before+1)
    add(cp(getState()),node.actions);
   // Jump only by replayable contiguous native washes; retain the one-step
   // successor so no speculative/partial RNG states enter the frontier.
   if(expanded<=Math.min(maxNodes,1000)){
    restore(s);
    const quotas=new Map(),lastSighting=new Map(),carrierBands=new Map(),
     goalBands=new Map(),carrierIdBands=new Set();
    const maxScan=Math.min(limit-w,
     colorSearch?(expanded<=12?1150:expanded<80?360:expanded<360?160:60):
     expanded<100?1200:expanded<400?360:90);
    // Color carrier choices are sampled across the ENTIRE lookahead window.
    // The old per-ID allowance could enqueue hundreds of common green
    // sightings in the first few washes and starve later blue/purple events.
    // Keep the original purple-only sampling untouched.
    const bandWidth=Math.max(1,Math.ceil(maxScan/12));
    let carrierSamples=0,goalSamples=0;
    // Preserve the LAST actual native sighting in each time band.
    // Purple-only routes continue to use their pre-existing branch.
    const lateGoalReserve=new Map(),lateCarrierReserve=new Map();
    for(let k=1;k<=maxScan;k++){
     if(timeExpired())break;
     const previous=num(getState().total_wash),out=doWash();nativeWashes++;
     // One WASM get_state per simulated wash instead of two. Its returned
     // snapshot is already parsed and owned by this JavaScript caller.
     const next=getState();
     if(!out||out.error||num(next?.total_wash)!==previous+1)break;
     if(colorSearch?cost(next)>ceiling:cost(next)>=ceiling)break;
     const targets=(next.talents||[]).filter(t=>!t.locked&&
      (goalSet.has(Number(t.id))||grade(t.id)>=4||
       // Retain observed intermediate lower-grade carrier events.
       // Some low-cost routes first retain non-goal lower-grade carriers.
       (colorSearch&&([2,3].includes(grade(t.id))||eligibleWhite(t.id)))));
     let found=false;
     for(const t of targets){
      const id=Number(t.id),count=quotas.get(id)||0;
      const target=goalSet.has(id);
      const band=Math.floor((k-1)/bandWidth);
      if(eligibleWhite(id))sampledWhitePrecursors++;
      if(colorSearch){
       const bucket=band+':'+grade(id)+':'+id;
       const reserve=target?lateGoalReserve:lateCarrierReserve;
       const old=reserve.get(bucket);
       reserve.set(bucket,{state:cp(next),wash:w+k,id,target,band,
        sightings:(old?.sightings||0)+1});
      }
      const bandKey=band+':'+(grade(id)===4?'purple':grade(id)===3?'blue':'green');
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
       target?(count<12&&goalSamples<48&&targetBandUsed<1):
       // Temporary green/blue carriers may appear early AND again late.
       // A lifetime two-sighting limit incorrectly discards their later
       // occurrences. Keep one sighting of each carrier in every time
       // band, subject to a bounded per-grade band quota.
       (carrierSamples<72&&!carrierIdBands.has(precursorBandKey)&&
        bandUsed<2));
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
      add(next,flush(node.actions,next));
     }
    }
    if(colorSearch){
     // Add after scanning: an early frequent goal cannot consume a
     // lifetime sampling quota and hide its final late occurrence.
     lateGoalReserves+=lateGoalReserve.size;
     lateCarrierReserves+=lateCarrierReserve.size;
     // Grade-only reservoirs silently overwrite a rare precursor when a
     // common same-grade filler occurs later in that time band. Reserve
     // distinct talent IDs, then keep rare candidates from EVERY band.
     const grouped=new Map();
     for(const event of lateCarrierReserve.values()){
      if(!grouped.has(event.band))grouped.set(event.band,[]);
      grouped.get(event.band).push(event);
     }
     const carrierTail=[];
     for(const band of [...grouped.keys()].sort((a,b)=>a-b)){
      const peers=grouped.get(band).sort((a,b)=>
       a.sightings-b.sightings||b.wash-a.wash||a.id-b.id);
      carrierTail.push(...peers.slice(0,8));
     }
     const reserved=[...lateGoalReserve.values(),...carrierTail.slice(0,96)];
     reserved.sort((a,b)=>Number(b.target)-Number(a.target)||
      b.wash-a.wash||a.id-b.id);
     for(const event of reserved){
      if(timeExpired())break;
      const before=generated;
      add(event.state,flush(node.actions,event.state));
      if(generated>before)lateReserveAccepted++;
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
  lateGoalReserves,lateCarrierReserves,lateReserveAccepted,
  sampledWhitePrecursors,whiteClosureAttempts,whiteClosureExchangeHits,
  coloredClosureAttempts,delayedPurpleLockProbes,
  carrierClosureBandsVisited:carrierClosureBands.size,
  maxGoalCoexistence,nativeGoalExchangeHits,
  goalMasks:Object.fromEntries(goalMaskCounters),
  lockedGoalMasks:Object.fromEntries(lockedGoalMasks),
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
