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
  if(quality(slot.id)===4&&
     ((purpleCounts.get(family)||0)>=2||
      (early?.locked&&quality(early.id)<4)))positions.push(i);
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
 const heap=new Heap(),stageHeap=new Heap(),milestoneHeap=new Heap(),recoveryHeap=new Heap(),timeHeaps=new Map(),seen=new Set(),
  openedNodes=new Set(),routeKeys=new Set(),routes=[],
  pendingNodes=new Map(),recoveryQueued=new Set();
 let expanded=0,generated=0,pruned=0,nativeWashes=0,exchangeAttempts=0,
  replayRejected=0,exchangeRejected=0,exchangeCallsAvoided=0,sampledGoals=0,
  sampledCarriers=0,maxSampleWash=0,
  stageExpanded=0,costExpanded=0,timeExpanded=0,milestoneExpanded=0,recoveryExpanded=0,maxExpandedWash=0,earlyCompleted=0,
  initialReleaseBranches=0,bulkGoalLockBranches=0,bulkReleaseBranches=0,
  timedProbeScans=0,timedProbeHits=0,lateMilestoneScans=0,lateRecoveryScans=0,
  sampledGoalSwapTransitions=0,goalSwapNativeProbes=0,goalSwapNativeHits=0,lateExchangeScans=0,
  fallbackExchangeAttempts=0,fallbackExchangeTransitions=0,
  recoveryPromotions=0,recoveryEnqueued=0;
 const lateMilestoneBands=new Map(),lateRecoveryBands=new Map(),goalSwapProbeBands=new Map();
 const timedProbeBands=new Map(),visitedTimeBands=new Set();
 let timeCursor=0;
 let proven=Infinity,ceiling=Number.isFinite(initialBest)?Number(initialBest):Infinity;
 function add(s,actions){
  const c=cost(s),w=elapsed(s);
  if(c<0||w<0||w>limit||c>ceiling){pruned++;return}
  const hash=key(s);
  const heldGoals=goals.filter(id=>ids(s).includes(id)).length;
  const wantsRecovery=colorSearch&&goals.length>=4&&
   heldGoals>=goals.length-2&&
   actions.some(a=>a._goalSwapRecovery===true);
  // A native swap recovery may reach an identical state already queued by
  // generic timed sampling. Promote its existing node rather than losing
  // the recovery's reserved queue. The shared nodeId expands only once.
  if(seen.has(hash)){
   const pending=pendingNodes.get(hash);
   if(wantsRecovery&&pending&&!openedNodes.has(pending.nodeId)&&
      !recoveryQueued.has(hash)){
    recoveryHeap.push({...pending,actions:actions.slice(),
     priority:c*10-heldGoals*10000-w/100});
    recoveryQueued.add(hash);recoveryPromotions++;
   }
   pruned++;return
  }
  seen.add(hash);generated++;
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
  pendingNodes.set(hash,node);
  heap.push({...node,priority});
  if(colorSearch){
   stageHeap.push({...node,priority:coloredStagePriority(s,c,w)});
   // Separate budget for states holding all but one goal. The stage heap
   // can be saturated by cheap early states before reaching the rare
   // late three-goal checkpoints. Preserve each distinct native state;
   // the shared openedNodes set still expands it at most once.
   if(goals.length>=3&&heldGoals>=goals.length-1)
    milestoneHeap.push({...node,priority:c*1000-w/1000});
   // A transient goal swap can leave only two goals. Reserve a small
   // fair queue for subsequent native lock/wash/exchange recovery, rather
   // than forcing it back behind low-cost initial states.
   if(wantsRecovery){
    recoveryHeap.push({...node,priority:c*10-heldGoals*10000-w/100});
    recoveryQueued.add(hash);recoveryEnqueued++;
   }
   // Preserve low-pill candidates across different real wash-time strata.
   const band=Math.floor(w/120);
   if(!timeHeaps.has(band))timeHeaps.set(band,new Heap());
   timeHeaps.get(band).push({...node,priority:c*1000+w/1000});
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
  // Recovery metadata is internal scheduling state, not a game action.
  // Keep route exports compatible with the existing consumer schema.
  const actions=flush(node.actions,node.s).map(action=>{
   const clean={...action};
   delete clean._goalSwapRecovery;
   return clean;
  });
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
  if(complete(base))accept({s:base,actions:[],c:0,w:0});
  // Start colored searches with every saved lock released, including
  // previously locked goals. Keep the native state as the replay root.
  if(colorSearch){
   const removed=(base.talents||[]).filter(t=>t.locked);
   if(removed.length){
    const next=cp(base);
    next.talents=next.talents.map(t=>({...t,locked:false}));
    restore(base);
    if(!checked(next))throw Error('초기 전체 잠금 해제 상태 복원 실패');
    add(cp(getState()),removed.map(t=>({
     kind:'unlock',talent_id:Number(t.id),talent:name(Number(t.id)),
     wash_no:0,pills_after:0
    })));
    initialReleaseBranches++;
   }else add(base,[]);
  }else add(base,[]);
  // Colored routes can complete at the incumbent pill cost through
  // zero-pill native exchange/lock actions, including an incumbent of 0.
  while((heap.length||stageHeap.length||milestoneHeap.length||recoveryHeap.length||(colorSearch&&[...timeHeaps.values()].some(q=>q.length)))&&expanded<maxNodes&&
        ceiling>=0){
   if(timeExpired())break;
   // A cost queue is still the majority. The other two queues find
   // intermediate milestones and delayed native carrier opportunities.
   const take=q=>{
    while(q?.length){
     const v=q.pop();if(!openedNodes.has(v.nodeId))return v;
    }
    return null;
   };
   // Round-robin by time band: advancing the cursor inside the
   // candidate loop skipped bands when a previously chosen band was empty.
   const takeTime=()=>{
    const bands=[...timeHeaps.keys()].sort((a,b)=>a-b);
    if(!bands.length)return null;
    const start=timeCursor++%bands.length;
    for(let j=0;j<bands.length;j++){
     const band=bands[(start+j)%bands.length];
     const v=take(timeHeaps.get(band));
     if(v){visitedTimeBands.add(band);return v}
    }
    return null;
   };
   const order=!colorSearch?['cost']:
    expanded%7===6?['recovery','milestone','cost','stage','time']:
    expanded%7===5?['milestone','recovery','cost','stage','time']:
    expanded%7===4?['time','cost','recovery','stage','milestone']:
    expanded%7===3?['stage','cost','recovery','milestone','time']:
    ['cost','recovery','milestone','stage','time'];
   let node=null,origin='cost';
   for(const which of order){
    const v=which==='time'?takeTime():
     take(which==='recovery'?recoveryHeap:which==='milestone'?milestoneHeap:which==='stage'?stageHeap:heap);
    if(v){node=v;origin=which;break}
   }
   if(!node)break;
   openedNodes.add(node.nodeId);
   expanded++;maxExpandedWash=Math.max(maxExpandedWash,node.w);
   if(origin==='time')timeExpanded++;
   else if(origin==='stage')stageExpanded++;
   else if(origin==='milestone')milestoneExpanded++;
   else if(origin==='recovery')recoveryExpanded++;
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
   // Enumerate independently replayable multi-goal lock subsets.
   // The full lock mask is not always best: a two-goal survivor mask may
   // preserve the original native stream needed to regain another goal.
   if(colorSearch&&locks<openSlots){
    const available=(s.talents||[]).filter(t=>!t.locked&&
     goalSet.has(Number(t.id)));
    const free=openSlots-locks,count=available.length;
    if(count>=2&&free>=2){
     for(let mask=1;mask<(1<<count);mask++){
      const chosen=available.filter((_,i)=>mask&(1<<i));
      if(chosen.length<2||chosen.length>free)continue;
      const chosenIds=new Set(chosen.map(t=>Number(t.id)));
      const next=cp(s);
      next.talents=next.talents.map(t=>chosenIds.has(Number(t.id))?
       {...t,locked:true}:t);
      restore(s);
      if(checked(next)){
       add(cp(getState()),flush(node.actions,s).concat(chosen.map(t=>({
        kind:'lock',talent_id:Number(t.id),talent:name(Number(t.id)),
        wash_no:w,pills_after:node.c
       }))));
       bulkGoalLockBranches++;
      }
     }
    }
   }
   // Restore an unlocked search baseline after a goal swap without
   // exhausting bounded frontier slots on individual unlock toggles.
   if(colorSearch&&locks>=2&&goals.some(id=>!ids(s).includes(id))){
    const chosen=(s.talents||[]).filter(t=>t.locked);
    if(chosen.length>=2){
     const next=cp(s);
     next.talents=next.talents.map(t=>({...t,locked:false}));
     restore(s);
     if(checked(next)){
      add(cp(getState()),flush(node.actions,s).concat(chosen.map(t=>({
       kind:'unlock',talent_id:Number(t.id),talent:name(Number(t.id)),
       wash_no:w,pills_after:node.c
      }))));
      bulkReleaseBranches++;
     }
    }
   }
   // The original source legality table avoids native calls on impossible
   // carriers in colored searches. Actual exchange destinations are always
   // computed by the native engine, never from this eligibility heuristic.
   // The grade/family shortcut is a ranking hint, never proof that the
   // original native engine forbids a single purple carrier exchange.
   // Probe all currently held purple sources in mixed-color chains once
   // at each distinct state, while the native exchange remains the judge.
   // This includes a solitary purple source with no duplicate family.
   const rankedPositions=colorSearch?exchangeCandidates(s,talents):
    (s.talents||[]).map((_,i)=>i);
   const nativeProbePositions=colorSearch?
    (s.talents||[]).flatMap((t,i)=>grade(t.id)===4?[i]:[]):
    [];
   const positions=[...new Set([...rankedPositions,...nativeProbePositions])];
   const rankedSet=new Set(rankedPositions);
   if(colorSearch)exchangeCallsAvoided+=
    Math.max(0,(s.talents||[]).length-positions.length);
   for(const i of positions){
    if(colorSearch&&!rankedSet.has(i))fallbackExchangeAttempts++;
    restore(s);
    const before=cp(getState()),from=Number(before.talents[i].id);
    let ret;
    try{ret=exchangeTalent(i)}catch(_){exchangeRejected++;continue}
    exchangeAttempts++;
    const after=cp(getState()),to=exchangeDestination(before,after,from);
    if(!ret||ret.error||!Number.isInteger(to)||
       key(before)===key(after)||cost(after)<node.c)continue;
    if(colorSearch&&!rankedSet.has(i))fallbackExchangeTransitions++;
    add(after,flush(node.actions,s).concat({
     kind:'exchange',from_id:from,to_id:to,from_index:i,
     from:name(from),to:name(to),wash_no:w,pills_after:cost(after)}));
   }
   // Expanded-only: inspect legitimate delayed native exchanges. The
   // same locked carrier can produce different outcomes after N washes,
   // even when no notable target is seen during the wait. Time-banded
   // quotas prevent one early carrier from exhausting every probe.
   if(colorSearch&&w<limit&&positions.length){
    const band=Math.floor(w/160),used=timedProbeBands.get(band)||0;
    const almostComplete=goals.length>=3&&
     goals.filter(id=>ids(s).includes(id)).length>=goals.length-1;
    // Reserve a small independent budget for a late, native-only exchange.
    // Such a carrier can remain unchanged for >96 washes, so event-only
    // sampling will never enqueue its decisive exchange checkpoint.
    const lateProbe=almostComplete&&lateExchangeScans<12;
    const canProbe=(used<8&&timedProbeScans<72)||
     (lateProbe&&used<10);
    if(canProbe){
     timedProbeScans++;timedProbeBands.set(band,used+1);
     if(lateProbe)lateExchangeScans++;
     restore(s);
     const waitCap=lateProbe?240:96;
     for(let wait=1;wait<=Math.min(waitCap,limit-w);wait++){
      if(timeExpired())break;
      const at=num(getState().total_wash),washed=doWash();nativeWashes++;
      const delayed=cp(getState());
      if(!washed||washed.error||num(delayed.total_wash)!==at+1||
         cost(delayed)>ceiling)break;
      const rankedLate=exchangeCandidates(delayed,talents);
      const rankedLateSet=new Set(rankedLate);
      const latePositions=[...new Set([
       ...rankedLate,
       ...(delayed.talents||[]).flatMap((t,i)=>grade(t.id)===4?[i]:[])
      ])];
      for(const index of latePositions){
       if(!rankedLateSet.has(index))fallbackExchangeAttempts++;
       restore(delayed);
       const before=cp(getState()),from=Number(before.talents[index].id);
       let outcome;
       try{outcome=exchangeTalent(index)}catch(_){exchangeRejected++;continue}
       exchangeAttempts++;
       const after=cp(getState()),to=exchangeDestination(before,after,from);
       if(!outcome||outcome.error||key(before)===key(after)||
          !Number.isInteger(to)||cost(after)>ceiling)continue;
       timedProbeHits++;
       if(!rankedLateSet.has(index))fallbackExchangeTransitions++;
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
   // Give genuinely late three-goal milestones their own bounded WASM
   // lookahead budget. Previously, all states past expansion 360 could
   // inspect only 60 washes, missing a fourth goal >60 washes later.
   // Bands stop one crowded milestone from consuming the entire budget.
   const heldGoals=goals.filter(id=>ids(s).includes(id)).length;
   const lateBand=Math.floor(w/120);
   const lateUsed=lateMilestoneBands.get(lateBand)||0;
   const lateEligible=colorSearch&&heldGoals>=goals.length-1&&
    goals.length>=3&&lateMilestoneScans<32&&lateUsed<4;
   // A goal-for-goal native exchange can temporarily leave only two of
   // four targets. Keep recovery lookahead available beyond node 1000.
   // Budgets are time-band fair and never contain character-specific IDs.
   const recoveryUsed=lateRecoveryBands.get(lateBand)||0;
   const recoveryEligible=colorSearch&&goals.length===4&&heldGoals>=2&&
    node.actions.some(a=>a._goalSwapRecovery===true)&&
    lateRecoveryScans<32&&recoveryUsed<4;
   if(expanded<=Math.min(maxNodes,1000)||lateEligible||recoveryEligible){
    if(lateEligible){
     lateMilestoneScans++;lateMilestoneBands.set(lateBand,lateUsed+1);
    }
    if(recoveryEligible){
     lateRecoveryScans++;lateRecoveryBands.set(lateBand,recoveryUsed+1);
    }
    restore(s);
    const quotas=new Map(),lastSighting=new Map(),carrierBands=new Map(),
     goalBands=new Map(),carrierIdBands=new Set(),swapBands=new Map();
    let previousMask=goals.reduce((mask,id,i)=>mask|(ids(s).includes(id)?1<<i:0),0);
    let swapSamples=0;
    const baseScan=colorSearch?(expanded<=12?1150:expanded<80?360:expanded<360?160:60):
     (expanded<100?1200:expanded<400?360:90);
    const maxScan=Math.min(limit-w,(lateEligible||recoveryEligible)?Math.max(360,baseScan):baseScan);
    // Color carrier choices are sampled across the ENTIRE lookahead window.
    // The old per-ID allowance could enqueue hundreds of common green
    // sightings in the first few washes and starve later blue/purple events.
    // Keep the original purple-only sampling untouched.
    const bandWidth=Math.max(1,Math.ceil(maxScan/12));
    let carrierSamples=0,goalSamples=0;
    for(let k=1;k<=maxScan;k++){
     if(timeExpired())break;
     const previous=num(getState().total_wash),out=doWash();nativeWashes++;
     // One WASM get_state per simulated wash instead of two. Its returned
     // snapshot is already parsed and owned by this JavaScript caller.
     const next=getState();
     if(!out||out.error||num(next?.total_wash)!==previous+1)break;
     if(cost(next)>ceiling)break;
     const targets=(next.talents||[]).filter(t=>!t.locked&&
      (goalSet.has(Number(t.id))||grade(t.id)>=4||
       // Retain observed intermediate lower-grade carrier events.
       // Some low-cost routes first retain non-goal lower-grade carriers.
       (colorSearch&&[2,3].includes(grade(t.id)))));
     // A swap can preserve the number of held goals while replacing one
     // of them. Target-ID quotas alone can discard its only recoverable
     // checkpoint late in a native timeline. Sample actual goal-mask
     // transitions independently of per-talent and grade quotas.
     const mask=goals.reduce((bits,id,i)=>bits|(
      (next.talents||[]).some(t=>Number(t.id)===id)?1<<i:0),0);
     const swapBand=Math.floor((k-1)/bandWidth);
     const changed=mask!==previousMask;
     previousMask=mask;
     const swapKey=String(swapBand),swapUsed=swapBands.get(swapKey)||0;
     const sampledSwap=colorSearch&&changed&&swapSamples<48&&swapUsed<6;
     if(sampledSwap){
      swapSamples++;swapBands.set(swapKey,swapUsed+1);
      sampledGoalSwapTransitions++;
      // Retain a native exchange exactly when one target appears or
      // another disappears. An immediate carrier may be absent on the
      // next wash and can otherwise be starved by the bounded queue.
      const checkpointTime=w+k;
      const checkpointBand=Math.floor(checkpointTime/120);
      const used=goalSwapProbeBands.get(checkpointBand)||0;
      // Grow the global exchange budget one 120-wash band at a time.
      // The worker may search to wash 2400 even when a valid route costs
      // only enough pills for ~850 washes. Horizon thirds would then
      // misclassify critical late goals as 'early' and exhaust the quota.
      const phaseCap=Math.min(48,(checkpointBand+1)*6);
      if(goalSwapNativeProbes<phaseCap&&used<6){
       goalSwapProbeBands.set(checkpointBand,used+1);
       const ranked=exchangeCandidates(next,talents);
       const candidates=[...new Set([...ranked,
        ...(next.talents||[]).flatMap((t,i)=>grade(t.id)===4?[i]:[])
       ])];
       for(const index of candidates){
        if(timeExpired()||goalSwapNativeProbes>=phaseCap)break;
        restore(next);
        const source=cp(getState()),from=Number(source.talents[index].id);
        let outcome;
        try{outcome=exchangeTalent(index)}catch(_){exchangeRejected++;continue}
        exchangeAttempts++;goalSwapNativeProbes++;
        const after=cp(getState()),to=exchangeDestination(source,after,from);
        if(!outcome||outcome.error||key(source)===key(after)||
           !Number.isInteger(to)||cost(after)>ceiling)continue;
        goalSwapNativeHits++;
        add(after,flush(node.actions,next).concat({
         kind:'exchange',from_id:from,to_id:to,from_index:index,
         from:name(from),to:name(to),wash_no:elapsed(next),
         pills_after:cost(after),_goalSwapRecovery:true
        }));
       }
       restore(next);
      }
     }
     let found=sampledSwap;
     for(const t of targets){
      const id=Number(t.id),count=quotas.get(id)||0;
      const target=goalSet.has(id);
      const band=Math.floor((k-1)/bandWidth);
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
       target?(count<24&&goalSamples<96&&targetBandUsed<2):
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
  recoveryPromotions,recoveryEnqueued,
  remainingCandidates:heap.length+stageHeap.length+milestoneHeap.length+recoveryHeap.length,
  costFrontierExpanded:costExpanded,stageFrontierExpanded:stageExpanded,
  timeFrontierExpanded:timeExpanded,milestoneFrontierExpanded:milestoneExpanded,
  recoveryFrontierExpanded:recoveryExpanded,
  visitedTimeBands:visitedTimeBands.size,maxExpandedWash,
  earlyCompletedCandidates:earlyCompleted,initialReleaseBranches,
  bulkGoalLockBranches,bulkReleaseBranches,
  timedProbeScans,timedProbeHits,lateMilestoneScans,lateRecoveryScans,lateExchangeScans,
  fallbackExchangeAttempts,fallbackExchangeTransitions,
  sampledGoalSwapTransitions,goalSwapNativeProbes,goalSwapNativeHits,
  sampledGoalEvents:sampledGoals,sampledCarrierEvents:sampledCarriers,
  latestSampledWash:maxSampleWash,
  coloredEventSampling:'time-banded-grade-balanced',
  verifiedBest:Number.isFinite(proven)?proven:null,
  limited:expanded>=maxNodes||heap.length>0||stageHeap.length>0||milestoneHeap.length>0||recoveryHeap.length>0,
  timeBudgetReached:timeExpired()});
 return {routes:routes.sort((a,b)=>a.pills-b.pills||a.washes-b.washes),
  scanned:nativeWashes,diagnostics:stats,error:routes.length?null:'확장 체인 탐색 한도 내 완성 경로 없음'};
}
root.YYWashExpandedChain={run};
})(self);
