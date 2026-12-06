/* Native-WASM color-only wash route search.
 * Uses actual WASM wash/lock/slot operations; all candidates end with every
 * requested goal simultaneously present. Non-exhaustive node budgets are
 * disclosed; do not label a bounded result globally optimal.
 */
(function(root){
'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
const num=x=>Number(x||0);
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

const present=(s,ids)=>ids.every(id=>(s.talents||[]).some(t=>Number(t.id)===id));
const washNo=s=>num(s.total_wash);
const pills=s=>num(s.total_pills);
const name=(data,id)=>data[String(id)]?.name||String(id);
function shape(ids,data){
 if(!Array.isArray(ids)||ids.length<1||ids.length>4||new Set(ids).size!==ids.length)return false;
 return ids.every(id=>[2,3].includes(Number(data[String(id)]?.pinzhi)));
}
// A supplemental cost-first search may also retain purple goals.
// The original purple WASM solver remains the primary search; this native
// state search independently explores color-first locking as a bounded
// alternative, without inventing wash RNG or a synthetic finished route.
function mixedShape(ids,data){
 if(!Array.isArray(ids)||ids.length<2||ids.length>4||
    new Set(ids).size!==ids.length)return false;
 const grades=ids.map(id=>Number(data[String(id)]?.pinzhi));
 const purples=grades.filter(g=>g===4).length;
 if(purples<1||purples>=grades.length||purples>3||
    !grades.every(g=>[2,3,4].includes(g)))return false;
 const families=ids.map(id=>Number(data[String(id)]?.type));
 return families.every(x=>Number.isInteger(x)&&x>0)&&
  new Set(families).size===ids.length;
}
// Original source exchange eligibility, derived from talent families and
// ordered slots. Destination talents are NEVER predicted by this function:
// each eligible exchange still executes the original native engine.
function exchangeCandidates(state,data){
 const slots=state?.talents||[];
 const type=id=>Number(data[String(id)]?.type);
 const quality=id=>Number(data[String(id)]?.pinzhi);
 if(slots.some(t=>!Number.isInteger(type(t.id))||type(t.id)<=0||
    ![1,2,3,4].includes(quality(t.id))))
  return slots.map((_,i)=>i); // Unknown metadata: do not prune.
 const purpleCounts=new Map();
 for(const slot of slots)if(quality(slot.id)===4){
  const family=type(slot.id);
  purpleCounts.set(family,(purpleCounts.get(family)||0)+1);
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
 constructor(){this.a=[];}
 get length(){return this.a.length}
 better(a,b){
  if(a.stagePriority!=null&&b.stagePriority!=null)
   return a.stagePriority<b.stagePriority||
    (a.stagePriority===b.stagePriority&&a.cost<b.cost);
  return a.cost<b.cost||(a.cost===b.cost&&
   (a.held>b.held||(a.held===b.held&&a.washes<b.washes)));
 }
 push(v){
  const a=this.a;let i=a.length;a.push(v);
  while(i>0){const p=(i-1)>>1;if(!this.better(v,a[p]))break;a[i]=a[p];i=p;}
  a[i]=v;
 }
 pop(){
  const a=this.a,out=a[0],last=a.pop();
  if(!a.length)return out;
  let i=0;while(true){
   let c=i*2+1;if(c>=a.length)break;
   if(c+1<a.length&&this.better(a[c+1],a[c]))c++;
   if(!this.better(a[c],last))break;
   a[i]=a[c];i=c;
  }a[i]=last;return out;
 }
}
async function run({desiredIds,horizon=2500,topN=8,talents,getState,setState,
 doWash,exchangeTalent=null,guard,progress=()=>{},nodeLimit=18000,allowMixed=false,
 initialBest=Infinity,onVerifiedCandidate=null,deepSearch=false,
 timeBudgetMs=0,expandedPolicies=false}={}){
 const supplemental=allowMixed&&mixedShape(desiredIds,talents);
 if(!(supplemental||shape(desiredIds,talents)))
  throw Error('원본 WASM 비용순 탐색에서 지원하지 않는 목표 조합입니다');
 if([getState,setState,doWash].some(f=>typeof f!=='function')||!guard?.canonicalJson)
  throw Error('세수 WASM 상태 및 세수 함수가 준비되지 않았습니다');
 const deadline=Number(timeBudgetMs)>0?Date.now()+Number(timeBudgetMs):Infinity;
 const timeExpired=()=>Date.now()>=deadline;
 const source=clone(getState());
 const before=guard.canonicalJson(source);
 // Ordinary purple exchange can require WHITE conflict talent locked
 // before purple is generated. Search only known ordinary purple families;
 // no talent ID, RNG stream or observed wash number is hard-coded.
 const ordinaryPurpleFamilies=new Set(Object.entries(talents||{}).
  filter(([id,t])=>Number(t?.pinzhi)===4&&
   ![248,249,250].includes(Number(id))).
  map(([,t])=>Number(t.type)).filter(Number.isFinite));
 const whiteConflict=id=>Number(talents[String(id)]?.pinzhi)===1&&
  ordinaryPurpleFamilies.has(Number(talents[String(id)]?.type));
 const base=clone(source);
 base.has_bag_pills=true;
 base.bag_pills=Math.max(100000,num(base.bag_pills));
 const startWash=washNo(base),startPills=pills(base);
 const maxWashes=Math.max(20,Math.min(5000,Number(horizon)||2500));
 const maxNodes=Math.max(supplemental?600:2000,
  Math.min(50000,Number(nodeLimit)||18000));
 // The quick-search frontier remains unchanged. Only expanded colored
 // searches receive a second progress-diverse frontier, so cheap early
 // washes cannot monopolize the entire bounded node budget.
 const queue=new Heap(),stageQueue=new Heap(),seen=new Set(),
  expandedNodeIds=new Set(),routes=[];
 let queueId=0,costFrontierExpanded=0,stageFrontierExpanded=0;
 let generated=0,explored=0,pruned=0,failures=0,restored=0,nativeWashes=0,
 best=Number.isFinite(initialBest)?Math.max(0,Number(initialBest)):Infinity;
 // Supplemental mixed searches spend a small fixed budget jumping through
 // real WASM washes to the next observable missing goal. These are ADDITIONAL
 // branches, not replacements for the cost-first one-wash transitions.
 let lookaheadNodes=0,lookaheadHits=0;
 // Rare purple events may be hundreds of washes apart. Concentrate the
 // additional scan budget on a handful of low-cost frontier states rather
 // than spreading short scans across many equivalent branches.
 // Colored expanded search reserves probes for routes that have already
 // retained one or more goals/intermediate talents. Probing only the first
 // low-pill empty-lock states misses late replacement chains.
 const lookaheadNodeLimit=expandedPolicies&&deepSearch?48:
  deepSearch?36:(supplemental?10:0);
 const lookaheadWashLimit=deepSearch?Math.min(950,maxWashes):
  (supplemental?Math.min(360,maxWashes):0);
 const lookaheadSeen=new Map(),lookaheadStageUses=new Map();
 const lookaheadSightings=new Map();
 let lookaheadSkippedByStage=0,whiteConflictSightings=0;
 let whiteMacroScans=0,whiteMacroHits=0,goalMacroScans=0,goalMacroHits=0;
 const whiteMacroKeys=new Map(),goalMacroKeys=new Map();
 const diagnostics={method:supplemental?'mixed-color-first-wasm-cost':'color-only-wasm-cost-first',
  isMixed:true,desiredCount:desiredIds.length,
  incumbentUpperBound:Number.isFinite(best)?best:null,
  expandedStates:0,generatedStates:0,prunedStates:0,failedTransitions:0,
  nodeBudget:maxNodes,horizon:maxWashes,costOptimalityUnproven:true,
  deepSearch:deepSearch===true,temporaryLockBranches:0,
  nativeExchangeBranches:0,exchangeSkippedByEligibility:0};
 const restore=s=>{
  if(!setState(clone(s))||guard.canonicalJson(getState())!==guard.canonicalJson(s))
   throw Error('세수 WASM 분기 상태를 복원하지 못했습니다');
  restored++;
 };
 function add(state,actions,skipMacro=false){
  const cost=pills(state)-startPills,washes=washNo(state)-startWash;
  if(cost<0||washes<0||washes>maxWashes||cost>best){pruned++;return}
  // Exact-state dedup does not merge merely similar RNG streams.
  const key=guard.canonicalJson(state);
  if(seen.has(key)){pruned++;return}
  seen.add(key);generated++;
  // In colored expanded searches a finished candidate may otherwise wait
  // behind thousands of cheaper filler states. Replay it NOW and tighten
  // the incumbent only if every original WASM action reproduces exactly.
  // Quick mode still uses its original enqueue-and-pop logic.
  if(expandedPolicies&&present(state,desiredIds)){
   acceptComplete(state,actions,cost,washes);
   return;
  }
  const held=desiredIds.filter(id=>(state.talents||[]).some(t=>Number(t.id)===id&&t.locked)).length;
  const node={state,actions,cost,washes,held,nodeId:++queueId};
  queue.push(node);
  if(expandedPolicies){
   // An alternate queue explores intermediate locks and completed partial
   // goals. It never discards nodes from the real pill-cost ordered queue.
   const tempLocks=(state.talents||[]).filter(t=>t.locked&&
    !desiredIds.includes(Number(t.id))).length;
   const hasCarrier=(state.talents||[]).some(t=>!t.locked&&
    !desiredIds.includes(Number(t.id))&&
    [2,3,4].includes(Number(talents[String(t.id)]?.pinzhi)));
   const observedGoals=desiredIds.filter(id=>
    (state.talents||[]).some(t=>Number(t.id)===id)).length;
   // This queue is for milestones, not an alternate pill-cost queue.
   // The main queue still gets two-thirds of expansions in cost order.
   // Prioritize states with an ACTUAL exchangeable native carrier in the
   // secondary frontier. Cost ordering and full route verification remain
   // unaffected. Original purple-only solver does not enter this branch.
   const opportunities=exchangeCandidates(state,talents).length;
   const stagePriority=cost*3-held*42000-observedGoals*30000-
    tempLocks*14000-(hasCarrier?3000:0)-Math.min(washes,2500)-
    Math.min(2,opportunities)*60000;
   stageQueue.push({...node,stagePriority});
   // Extended-only verified continuation macros: an observed enabling white
   // conflict and a newly observed target can vanish before their queued
   // state is ever expanded. Bounded native-only probes advance the real
   // RNG state and keep all actions replayable. Quick mode is untouched.
   const currentNative=clone(getState()),remaining=Math.max(0,maxWashes-washes);
   const lockCount=(state.talents||[]).filter(t=>t.locked).length;
   const capacity=Math.min(4,Math.max(0,Number(state.zizhi)-150));
   if(!skipMacro&&lockCount<capacity&&remaining>0&&!timeExpired()){
    const firstWhite=(state.talents||[]).filter(t=>!t.locked&&
     whiteConflict(t.id));
    for(const candidate of firstWhite.slice(0,2)){
     if(whiteMacroScans>=64||timeExpired())break;
     const id=Number(candidate.id),band=Math.floor(washes/160),
      token=id+':'+band;
     if((whiteMacroKeys.get(token)||0)>=2)continue;
     whiteMacroKeys.set(token,(whiteMacroKeys.get(token)||0)+1);
     whiteMacroScans++;
     const lockedState=clone(state);
     lockedState.talents=lockedState.talents.map(t=>Number(t.id)===id?
      {...t,locked:true}:t);
     try{
      restore(lockedState);
      const sourceWhite=clone(getState()),lockActions=actions.concat({
       kind:'lock',talent_id:id,talent:name(talents,id),
       wash_no:washes,pills_after:cost
      });
      add(sourceWhite,lockActions,true);
      restore(sourceWhite);
      for(let step=1;step<=Math.min(128,remaining);step++){
       if(timeExpired())break;
       const was=washNo(getState()),out=doWash();
       const observed=clone(getState());nativeWashes++;
       if(!out||out.error||washNo(observed)!==was+1||
          pills(observed)-startPills>best)break;
       const sourceType=Number(talents[String(id)]?.type);
       for(const index of exchangeCandidates(observed,talents)){
        const purple=observed.talents[index],purpleId=Number(purple.id);
        if(Number(talents[String(purpleId)]?.pinzhi)!==4||
           Number(talents[String(purpleId)]?.type)!==sourceType)continue;
        restore(observed);
        let exchange;
        try{exchange=exchangeTalent(index)}catch(_){continue}
        const after=clone(getState()),
         to=exchangeDestination(observed,after,purpleId);
        if(!exchange||exchange.error||!Number.isInteger(to)||
           guard.canonicalJson(observed)===guard.canonicalJson(after))continue;
        whiteMacroHits++;
        const actionsThrough=lockActions.concat({
         kind:'wash_to',wash_no:washes+step,
         pills_after:pills(observed)-startPills
        },{
         kind:'exchange',from_id:purpleId,to_id:to,from_index:index,
         from:name(talents,purpleId),to:name(talents,to),
         wash_no:washes+step,pills_after:pills(after)-startPills
        });
        add(after,actionsThrough,false);
       }
       restore(observed);
      }
     }finally{restore(currentNative)}
    }
    // Newly acquired goal is not a durable milestone until it is locked.
    // Immediately test a bounded continuation to the NEXT goal while
    // retaining its verified lock and (if needed) four-slot opening.
    const freshGoals=(state.talents||[]).filter(t=>
     !t.locked&&desiredIds.includes(Number(t.id)));
    for(const candidate of freshGoals){
     if(goalMacroScans>=96||timeExpired())break;
     const id=Number(candidate.id),token=
      desiredIds.filter(goal=>state.talents.some(t=>
       Number(t.id)===goal&&t.locked)).join('/')+
       ':'+id+':'+Math.floor(washes/160);
     if((goalMacroKeys.get(token)||0)>=3)continue;
     goalMacroKeys.set(token,(goalMacroKeys.get(token)||0)+1);
     goalMacroScans++;
     let lockedState=clone(state),goalActions=actions.concat({
      kind:'lock',talent_id:id,talent:name(talents,id),
      wash_no:washes,pills_after:cost
     });
     lockedState.talents=lockedState.talents.map(t=>Number(t.id)===id?
      {...t,locked:true}:t);
     try{
      restore(lockedState);
      add(clone(getState()),goalActions,true);
      const lockedGoals=lockedState.talents.filter(t=>t.locked&&
       desiredIds.includes(Number(t.id))).length;
      if(lockedGoals>=2&&Number(lockedState.zizhi)<154){
       const opened=clone(lockedState);
       opened.zizhi=Number(opened.zizhi)+1;
       opened.str_gift=num(opened.str_gift)+100;
       opened.con_gift=num(opened.con_gift)+100;
       restore(opened);
       lockedState=clone(getState());
       goalActions=goalActions.concat({
        kind:'open_slot',note:'자질 '+opened.zizhi,
        wash_no:washes,pills_after:cost
       });
       add(lockedState,goalActions,true);
      }
      restore(lockedState);
      for(let step=1;step<=Math.min(256,remaining);step++){
       if(timeExpired())break;
       const was=washNo(getState()),out=doWash(),after=clone(getState());
       nativeWashes++;
       if(!out||out.error||washNo(after)!==was+1||
          pills(after)-startPills>best)break;
       const missing=desiredIds.filter(goal=>
        after.talents.some(t=>Number(t.id)===goal&&!t.locked));
       if(missing.length){
        goalMacroHits++;
        add(after,goalActions.concat({
         kind:'wash_to',wash_no:washes+step,
         pills_after:pills(after)-startPills
        }),false);
       }
       restore(after);
      }
     }finally{restore(currentNative)}
    }
   }
  }
 }
 // Verify completed paths by replaying their displayed operations from the
 // starting WASM state. A correct final slot snapshot alone is not enough:
 // the lock/open-slot sequence must reproduce the same pills and wash count.
 const talentIdsByName=new Map(Object.keys(talents).map(id=>
  [name(talents,id),Number(id)]));
 function verifyRoute(route){
  restore(base);
  const start=washNo(getState());
  const washUntil=target=>{
   if(!Number.isInteger(target)||target<0||target>maxWashes)return false;
   while(washNo(getState())<start+target){
    const at=washNo(getState()),ret=doWash();
    if(!ret||ret.error||washNo(getState())!==at+1)return false;
   }
   return washNo(getState())===start+target;
  };
  for(const action of route.actions||[]){
   if(!washUntil(Number(action.wash_no||0)))return false;
   if(action.kind==='wash_to')continue;
   if(action.kind==='open_slot'){
    const match=String(action.note||'').match(/15[1-4]/);
    const target=match?Number(match[0]):NaN;
    const current=clone(getState());
    if(!Number.isInteger(target)||target!==Number(current.zizhi)+1)return false;
    const next={...current,zizhi:target,
     str_gift:num(current.str_gift)+100,con_gift:num(current.con_gift)+100};
    if(!setState(next)||Number(getState().zizhi)!==target)return false;
   }else if(action.kind==='lock'||action.kind==='unlock'){
    // Numeric identity is recorded internally so duplicate display names
    // cannot replay-lock the wrong talent. The UI still shows Korean names.
    let id=Number.isInteger(Number(action.talent_id))&&
     action.talent_id!=null?Number(action.talent_id):
     talentIdsByName.get(String(action.talent));
    if(id==null&&Number.isInteger(Number(action.talent)))
     id=Number(action.talent);
    const current=clone(getState());
    if(!current.talents.some(t=>Number(t.id)===id))return false;
    const next={...current,talents:current.talents.map(t=>
     Number(t.id)===id?{...t,locked:action.kind==='lock'}:t)};
    if(!setState(next))return false;
   }else if(action.kind==='exchange'){
    if(typeof exchangeTalent!=='function')return false;
    const current=clone(getState());
    const from=Number(action.from_id),to=Number(action.to_id);
    const selected=Number(action.from_index);
    const index=Number.isInteger(selected)&&selected>=0&&
     selected<current.talents.length&&
     Number(current.talents[selected].id)===from?selected:
     current.talents.findIndex(t=>Number(t.id)===from);
    if(index<0)return false;
    const exchange=exchangeTalent(index),after=getState();
    if(!exchange||exchange.error||
       guard.canonicalJson(current)===guard.canonicalJson(after)||
       exchangeDestination(current,after,from)!==to)return false;
   }else return false;
  }
  const final=getState();
  return washNo(final)-start===route.washes&&
   pills(final)-startPills===route.pills&&
   present(final,desiredIds)&&
   guard.canonicalJson(final.talents)===guard.canonicalJson(route.final_slots);
 }
 let completedEarly=0,completedReplayRejected=0;
 const verifiedInstances=new WeakSet();
 let avoidedReplays=0;
 function acceptComplete(state,actions,cost,washes){
  const recorded=actions.map(a=>({...a}));
  if(washes>Number(recorded.at(-1)?.wash_no??0))
   recorded.push({kind:'wash_to',wash_no:washes,pills_after:cost});
  const route={order_ids:[...desiredIds],final_slots:clone(state.talents),
   actions:recorded,pills:cost,washes,
   exchanges:recorded.filter(a=>a.kind==='exchange').length,
   pad:0,optimal:cost===0,native_verified:false,
   strategy:supplemental?'원본 WASM 자맥·녹파맥 통합 비용순 경로':
    '원본 WASM 비용순 녹·파맥 탐색'};
  const live=clone(getState());
  let verified=false;
  try{verified=verifyRoute(route)}catch(_){}
  finally{restore(live)}
  if(!verified){completedReplayRejected++;return}
  completedEarly++;
  route.native_verified=true;
  verifiedInstances.add(route);
  if(cost<best){best=cost;routes.length=0}
  if(cost===best&&routes.length<topN){
   const signature=JSON.stringify([route.actions,route.final_slots]);
   if(!routes.some(r=>JSON.stringify([r.actions,r.final_slots])===signature))
    routes.push(route);
   notifyCandidate();
  }
 }
 let lastBroadcast='';
 function notifyCandidate(){
  if(!routes.length)return;
  if(!deepSearch&&typeof onVerifiedCandidate!=='function')return;
  // A candidate is not published until its exact native WASM wash/lock
  // actions have been independently replayed from the initial state.
  const current=clone(getState());
  try{
   const verified=[];
   for(const route of routes){
    if(verifiedInstances.has(route)){
     avoidedReplays++;verified.push(route);continue;
    }
    try{
     if(verifyRoute(route)){
      verifiedInstances.add(route);verified.push(route);
     }
    }catch(_){}
   }
   if(deepSearch||expandedPolicies){
    // No unverified result may lower the incumbent, including candidates
    // from short expanded prepasses with deepSearch disabled.
    routes.splice(0,routes.length,...verified);
    const verifiedBest=verified.length?
     Math.min(...verified.map(r=>Number(r.pills))):Infinity;
    best=Math.min(Number.isFinite(initialBest)?Number(initialBest):Infinity,
     verifiedBest);
   }
   if(!verified.length||typeof onVerifiedCandidate!=='function')return;
   const signature=JSON.stringify(verified.map(r=>[r.pills,r.washes,r.actions]));
   if(signature===lastBroadcast)return;
   lastBroadcast=signature;
   try{onVerifiedCandidate(clone(verified))}catch(_){}
  }finally{restore(current)}
 }
 // Reserve the main search budget for the multi-branch frontier. Expanded
 // greedy policies only establish an incumbent, never prove optimality.
 const greedyDeadline=expandedPolicies&&Number(timeBudgetMs)>0?
  Date.now()+Math.min(8500,Math.floor(Number(timeBudgetMs)*0.20)):Infinity;
 const greedyMaxWashes=expandedPolicies?Math.min(maxWashes,1800):maxWashes;
 function greedy(mode,deferredTarget=null,delayLocks=0){
  // Obtain a completed native-WASM upper bound before spending the
  // cost-ordered search budget. Each mode uses a distinct real slot timing.
  restore(base);
  let current=clone(getState()),actions=[];
  const atStart=washNo(current);
  // Unrelated old locks may leave no replaceable slots; release them in
  // this trial only. The cost search also tests retaining those locks.
  const unlocked=current.talents.map(t=>({...t,locked:
   desiredIds.includes(Number(t.id))&&!!t.locked}));
  if(unlocked.some((t,i)=>t.locked!==current.talents[i].locked)){
   const old=current;
   if(setState({...old,talents:unlocked})){
    current=clone(getState());
    for(const t of old.talents.filter(t=>t.locked&&!desiredIds.includes(Number(t.id))))
     actions.push({kind:'unlock',talent_id:Number(t.id),talent:name(talents,Number(t.id)),
      wash_no:0,pills_after:0});
   }
  }
  for(let offset=0;offset<=greedyMaxWashes;offset++){
   if(timeExpired()||Date.now()>=greedyDeadline)break;
   current=clone(getState());
   const at=washNo(current);
   const othersLocked=desiredIds.some(id=>id!==deferredTarget&&
    current.talents.some(t=>Number(t.id)===id&&t.locked));
   for(const id of desiredIds){
    if(offset<delayLocks||(id===deferredTarget&&!othersLocked))continue;
    const entry=current.talents.find(t=>Number(t.id)===id);
    if(!entry||entry.locked)continue;
    const next={...current,talents:current.talents.map(t=>
     Number(t.id)===id?{...t,locked:true}:t)};
    if(!setState(next))continue;
    current=clone(getState());
    if(at-startWash>Number(actions.at(-1)?.wash_no??0))
     actions.push({kind:'wash_to',wash_no:at-startWash,
      pills_after:pills(current)-startPills});
    actions.push({kind:'lock',talent_id:id,talent:name(talents,id),wash_no:at-startWash,
     pills_after:pills(current)-startPills});
   }
   if(present(current,desiredIds)){
    const cost=pills(current)-startPills;
    if(cost<best){best=cost;routes.length=0}
    if(cost===best&&routes.length<topN)routes.push({
     order_ids:[...desiredIds],final_slots:clone(current.talents),
     actions:clone(actions),pills:cost,washes:at-startWash,
     exchanges:0,pad:0,optimal:false,native_verified:true,
     strategy:supplemental?'원본 WASM 자맥·녹파맥 통합 비용순 예비 탐색':'원본 WASM 녹·파맥 선행 완성 경로'
    });
    notifyCandidate();
    return true;
   }
   if(offset===greedyMaxWashes||pills(current)-startPills>=best)break;
   const needed=mode==='upfront'?desiredIds.length:
    Math.min(desiredIds.length,desiredIds.filter(id=>
     current.talents.some(t=>Number(t.id)===id&&t.locked)).length+1);
   const required=Math.max(151,150+needed);
   while(Number(current.zizhi)<required&&Number(current.zizhi)<154){
    const next={...current,zizhi:Number(current.zizhi)+1,
     str_gift:num(current.str_gift)+100,con_gift:num(current.con_gift)+100};
    if(!setState(next))return false;
    current=clone(getState());
    actions.push({kind:'open_slot',note:'자질 '+next.zizhi,
     wash_no:at-startWash,pills_after:pills(current)-startPills});
   }
   nativeWashes++;
   const washed=doWash(),after=getState();
   if(!washed||washed.error||washNo(after)!==at+1)break;
  }
  return false;
 }
 try{
  const policies=[['progressive',null,0],['upfront',null,0]];
  if(expandedPolicies){
   // These are different REAL native wash/lock streams. Some cheap mixed
   // routes first retain a blue/green talent and postpone a purple lock.
   for(const deferred of desiredIds)policies.push(['progressive',deferred,0]);
   for(const delay of [8,32,96])policies.push(['progressive',null,delay]);
  }
  diagnostics.greedyPoliciesTried=0;
  for(const [mode,deferred,delay] of policies){
   if(timeExpired()||Date.now()>=greedyDeadline)break;
   diagnostics.greedyPoliciesTried++;
   try{greedy(mode,deferred,delay)}catch(error){
    diagnostics.greedyErrors=(diagnostics.greedyErrors||0)+1;
   }
   if(best===0)break;
  }
  diagnostics.greedyBest=Number.isFinite(best)?best:null;
  diagnostics.greedyBudgetMs=Number.isFinite(greedyDeadline)?
   Math.min(8500,Math.floor(Number(timeBudgetMs)*0.20)):null;
  diagnostics.greedyWashCap=greedyMaxWashes;
  restore(base);
  add(clone(getState()),[]);
  while((queue.length||(expandedPolicies&&stageQueue.length))&&
      explored<maxNodes){
   if(timeExpired())break;
   // Two cost-first expansions for each progress-stage expansion. Popping
   // from one queue marks the shared node consumed in both.
   const preferStage=expandedPolicies&&explored%3===2;
   let node=null,fromStage=false;
   for(const stage of [preferStage,!preferStage]){
    const frontier=stage?stageQueue:queue;
    while(frontier.length){
     const candidate=frontier.pop();
     if(!expandedNodeIds.has(candidate.nodeId)){
      node=candidate;fromStage=stage;break;
     }
    }
    if(node)break;
   }
   if(!node)break;
   expandedNodeIds.add(node.nodeId);explored++;
   if(fromStage)stageFrontierExpanded++;else costFrontierExpanded++;
   if(node.cost>best)continue;
   restore(node.state);
   if(present(node.state,desiredIds)){
    if(node.cost<best){best=node.cost;routes.length=0;}
    if(node.cost===best&&routes.length<topN){
     const actions=node.actions.map(a=>({...a}));
     const finalWash=washNo(node.state);
     // The last color may appear in an unlocked slot during a wash. The
     // final wash is essential even if no explicit lock follows it.
     if(finalWash-startWash>Number(actions[actions.length-1]?.wash_no??0))
      actions.push({kind:'wash_to',wash_no:finalWash-startWash,pills_after:node.cost});
     routes.push({
      order_ids:[...desiredIds],final_slots:clone(node.state.talents),
      actions,pills:node.cost,washes:node.washes,
      exchanges:actions.filter(a=>a.kind==='exchange').length,
      pad:0,optimal:false,native_verified:true,
      strategy:supplemental?'원본 WASM 자맥·녹파맥 통합 비용순 경로':'원본 WASM 비용순 녹·파맥 탐색'
     });
     notifyCandidate();
    }
    // At this cost, no further wash/lock action is needed.
    continue;
   }
   // Equal-cost expanded states can still complete through zero-pill
   // open-slot, lock, unlock, or native exchange operations. Quick mode
   // retains its existing pruning rule.
   if(node.cost>best||(!expandedPolicies&&node.cost>=best)){
    pruned++;continue;
   }
   const state=node.state,at=washNo(state);
   // Opening a slot is zero-pill and may change future wash costs/stream.
   if(Number(state.zizhi)<154){
    restore(state);
    const next={...state,zizhi:Number(state.zizhi)+1,
     str_gift:num(state.str_gift)+100,con_gift:num(state.con_gift)+100};
    if(setState(clone(next))&&Number(getState().zizhi)===next.zizhi)
     add(clone(getState()),node.actions.concat({
      kind:'open_slot',note:'자질 '+next.zizhi,wash_no:at-startWash,
      pills_after:pills(getState())-startPills
     }));
    else failures++;
   }
   // Lock an observed goal at its actual WASM position, or defer locking
   // and search the next native event at the lower current wash cost.
   for(const talent of state.talents||[]){
    const id=Number(talent.id);
    if(!desiredIds.includes(id)||talent.locked)continue;
    restore(state);
    const next={...state,talents:state.talents.map(t=>Number(t.id)===id?{...t,locked:true}:t)};
    if(setState(clone(next))){
     const current=clone(getState());
     if(current.talents.some(t=>Number(t.id)===id&&t.locked))
      add(current,node.actions.concat({
       kind:'wash_to',wash_no:at-startWash,pills_after:pills(current)-startPills
      },{
       kind:'lock',talent_id:id,talent:name(talents,id),wash_no:at-startWash,
       pills_after:pills(current)-startPills
      }));
     else failures++;
    }else failures++;
   }
   // Expanded colored searches also explore retaining temporary non-goal
   // talents. These choices alter the native wash stream and may expose
   // cheaper final routes after a later unlock or exchange. Quick mode
   // never enters this branch.
   if(expandedPolicies){
    const lockCount=state.talents.filter(t=>t.locked).length;
    const whiteLocked=state.talents.some(t=>t.locked&&
     Number(talents[String(t.id)]?.pinzhi)===1);
    const tempCount=state.talents.filter(t=>t.locked&&
     !desiredIds.includes(Number(t.id))).length;
    if(lockCount<3&&tempCount<2){
     for(const talent of state.talents){
      const id=Number(talent.id),quality=Number(talents[String(id)]?.pinzhi);
      // A single white carrier can change the native wash stream and
      // unlock a cheaper colored completion; avoid multiple filler locks.
      if(talent.locked||desiredIds.includes(id)||
         ![1,2,3,4].includes(quality)||(quality===1&&whiteLocked))continue;
      restore(state);
      const next={...state,talents:state.talents.map(t=>
       Number(t.id)===id?{...t,locked:true}:t)};
      if(setState(clone(next))){
       const current=clone(getState());
       if(current.talents.some(t=>Number(t.id)===id&&t.locked)){
        diagnostics.temporaryLockBranches++;
        add(current,node.actions.concat({
         kind:'wash_to',wash_no:at-startWash,pills_after:pills(current)-startPills
        },{
         kind:'lock',talent_id:id,talent:name(talents,id),
         wash_no:at-startWash,pills_after:pills(current)-startPills
        }));
       }
      }else failures++;
     }
    }
   }
   // Expanded-only: native exchange results are dynamically observed.
   // Never predict a replacement talent from a fixed table or seed shortcut.
   if(expandedPolicies&&typeof exchangeTalent==='function'){
    const positions=exchangeCandidates(state,talents);
    diagnostics.exchangeSkippedByEligibility+=
     Math.max(0,state.talents.length-positions.length);
    for(const index of positions){
     restore(state);
     const before=clone(getState()),from=Number(before.talents[index].id);
     let exchange;
     try{exchange=exchangeTalent(index)}catch(error){failures++;continue}
     const next=clone(getState());
     const to=exchangeDestination(before,next,from);
     if(!exchange||exchange.error||!Number.isSafeInteger(to)||
        guard.canonicalJson(before)===guard.canonicalJson(next))continue;
     diagnostics.nativeExchangeBranches++;
     add(next,node.actions.concat({
      kind:'wash_to',wash_no:at-startWash,pills_after:pills(before)-startPills
     },{
      kind:'exchange',from_id:from,to_id:to,from_index:index,
      from:name(talents,from),to:name(talents,to),wash_no:at-startWash,
      pills_after:pills(next)-startPills
     }));
    }
   }
   // Existing unrelated locked talents can be released when more free
   // slots are needed; retaining them remains a separately explored path.
   for(const talent of state.talents||[]){
    // Expanded colored search may temporarily release even a completed
    // goal if keeping it forces a more expensive future RNG stream.
    // Quick search retains its original goal-preserving behavior.
    if(!talent.locked||(!expandedPolicies&&
       desiredIds.includes(Number(talent.id))))continue;
    restore(state);
    const id=Number(talent.id);
    const next={...state,talents:state.talents.map(t=>Number(t.id)===id?{...t,locked:false}:t)};
    if(setState(clone(next)))add(clone(getState()),node.actions.concat({
     kind:'unlock',talent_id:id,talent:name(talents,id),wash_no:at-startWash,
     pills_after:pills(getState())-startPills
    }));
    else failures++;
   }
   // Seed the heap with several nearby real WASM goal sightings.
   // A rare purple sighting can otherwise be buried under thousands of
   // cheaper intermediate one-wash nodes in a bounded mixed search.
   // Slot-opening and every ordinary wash step still remain in the heap.
   if(node.cost<best&&deepSearch&&lookaheadNodes<lookaheadNodeLimit&&node.washes<maxWashes){
    const missing=desiredIds.filter(id=>
     !(state.talents||[]).some(t=>Number(t.id)===id&&t.locked));
    if(missing.length){
     // Diversify native lookahead by real locked-goal mask, open slots and
     // wash-time band. Exhausting all samples on the first free-slot state
     // misses rare talents after a different earlier lock.
     const locked=(state.talents||[]).filter(t=>t.locked)
      .map(t=>Number(t.id)).sort((a,b)=>a-b);
     const band=Math.floor(node.washes/160);
     const lockedGoals=locked.filter(id=>desiredIds.includes(id)).length;
     const retainedCarrier=locked.some(id=>!desiredIds.includes(id));
     const stage=Math.min(4,lockedGoals+(retainedCarrier?1:0));
     const stageUsed=lookaheadStageUses.get(stage)||0;
     const stageCap=expandedPolicies?
      Math.max(5,Math.ceil(lookaheadNodeLimit/3)):lookaheadNodeLimit;
     // The canonical initial-state stream still receives multiple probes
     // but cannot monopolize all deeper scans across the search.
     const allowedStage=!expandedPolicies||stageUsed<stageCap||
      explored>maxNodes*0.60;
     const key=[state.zizhi,locked.join(','),band].join(':');
     const sampled=lookaheadSeen.get(key)||0;
     // Two genuinely different native frontier states may reach the same
     // slot/locked mask through different RNG histories. Never collapse
     // their deeper scans merely because their visible talents match.
     if(allowedStage&&sampled<(expandedPolicies?3:2)){
      lookaheadSeen.set(key,sampled+1);
      lookaheadStageUses.set(stage,stageUsed+1);
      lookaheadNodes++;
      restore(state);
      const perGoal=new Map(),observedHere=new Set(),
       seenCarrierBands=new Set();
      let hits=0,carrierHits=0,goalHits=0;
      for(let step=0;step<lookaheadWashLimit&&
          node.washes+step<maxWashes;step++){
       if(timeExpired())break;
       if(timeExpired())break;
       const beforeWash=washNo(getState());
       nativeWashes++;
       const washed=doWash(),scanState=getState();
       if(!washed||washed.error||washNo(scanState)!==beforeWash+1){
        failures++;break;
       }
       const spent=pills(scanState)-startPills;
       if(expandedPolicies?spent>best:spent>=best)break;
       const presentMissing=missing.filter(id=>(scanState.talents||[])
        .some(t=>Number(t.id)===id&&!t.locked));
       const extra=expandedPolicies?(scanState.talents||[])
        .filter(t=>!t.locked&&!desiredIds.includes(Number(t.id))&&
         ([2,3,4].includes(Number(talents[String(t.id)]?.pinzhi))||
          whiteConflict(t.id)))
        .map(t=>Number(t.id)):[];
       const observed=[...new Set([...presentMissing,...extra])];
       // Per-ID time bands retain rare late white/blue precursors even
       // when common early carriers consume the initial scan quota.
       const scanBand=Math.floor((washNo(scanState)-startWash)/
        Math.max(20,Math.ceil(lookaheadWashLimit/12)));
       const novel=observed.filter(id=>{
        if(observedHere.has(id))return false;
        if(desiredIds.includes(id))return (perGoal.get(id)||0)<3;
        return carrierHits<24&&!seenCarrierBands.has(scanBand+':'+id);
       });
       if(novel.length){
        // Jumped states must carry their actual wash position into route replay.
        // Without this marker a later lock replays before the target talent
        // is present, so the native verification rejects valid candidates.
        add(clone(scanState),node.actions.concat({
         kind:'wash_to',wash_no:washNo(scanState)-startWash,
         pills_after:spent
        }));
        hits++;lookaheadHits++;
        if(novel.some(id=>desiredIds.includes(id)))goalHits++;
        else carrierHits++;
        for(const id of novel){
         if(desiredIds.includes(id))
          perGoal.set(id,(perGoal.get(id)||0)+1);
         else{
          seenCarrierBands.add(scanBand+':'+id);
          if(whiteConflict(id))whiteConflictSightings++;
         }
         lookaheadSightings.set(id,(lookaheadSightings.get(id)||0)+1);
        }
       }
       observedHere.clear();
       for(const id of observed)observedHere.add(id);
       if((goalHits>=12&&hits>=12)||
          missing.every(id=>(perGoal.get(id)||0)>=3))break;
      }
     }else if(!allowedStage)lookaheadSkippedByStage++;
    }
   }else if(node.cost<best&&lookaheadNodes<lookaheadNodeLimit&&node.washes<maxWashes&&
      !state.talents.some(t=>desiredIds.includes(Number(t.id))&&!t.locked)){
    lookaheadNodes++;
    restore(state);
    let hits=0;
    for(let step=0;step<lookaheadWashLimit&&
        node.washes+step<maxWashes;step++){
     const beforeWash=washNo(getState());
     nativeWashes++;
     const washed=doWash(),scanState=getState();
     if(!washed||washed.error||washNo(scanState)!==beforeWash+1){
      failures++;break;
     }
     const spent=pills(scanState)-startPills;
     if(expandedPolicies?spent>best:spent>=best)break;
     const found=(scanState.talents||[]).some(t=>
      desiredIds.includes(Number(t.id))&&!t.locked);
     if(found){
      // Jumped states must carry their actual wash position into route replay.
        // Without this marker a later lock replays before the target talent
        // is present, so the native verification rejects valid candidates.
        add(clone(scanState),node.actions.concat({
         kind:'wash_to',wash_no:washNo(scanState)-startWash,
         pills_after:spent
        }));
      lookaheadHits++;
      if(++hits>=3)break;
     }
    }
   }
   if(node.cost<best&&node.washes<maxWashes){
    restore(state);
    nativeWashes++;
    const washed=doWash(),next=getState();
    if(washed&&!washed.error&&washNo(next)===at+1)
     add(clone(next),node.actions);
    else failures++;
   }
   if(explored%250===0){
    progress({phase:'color-native-cost',stage:supplemental?'자맥·녹파맥 통합 비용순 후보 비교 중':'녹·파맥 실제 세수 비용순 탐색 중',
     scannedWashes:nativeWashes,candidateRoutes:routes.length,bestPills:Number.isFinite(best)?best:null,
     expandedStates:explored,nodeBudget:maxNodes});
    await new Promise(resolve=>setTimeout(resolve,0));
   }
  }
  // A result is surfaced only if its claimed wash/lock route can be
  // reproduced independently on the unchanged native WASM state.
  const verified=[];
  let replayRejected=0;
  for(const route of routes){
   let ok=verifiedInstances.has(route);
   if(ok)avoidedReplays++;
   else try{ok=verifyRoute(route)}catch(_){ok=false}
   if(ok)verified.push(route);
   else replayRejected++;
  }
  routes.splice(0,routes.length,...verified);
  diagnostics.replayValidated=verified.length;
  diagnostics.replayRejected=replayRejected;
 }finally{
  if(!setState(clone(source))||guard.canonicalJson(getState())!==before)
   throw Error('녹·파맥 탐색 종료 후 원본 WASM 상태 복원 검증 실패');
 }
 routes.sort((a,b)=>a.pills-b.pills||a.washes-b.washes);
 Object.assign(diagnostics,{expandedStates:explored,generatedStates:generated,
  prunedStates:pruned,failedTransitions:failures,restoreChecks:restored,
  nodeLimitReached:explored>=maxNodes,
  remainingCandidates:queue.length+(expandedPolicies?stageQueue.length:0),
  costFrontierExpanded,stageFrontierExpanded,
  simulatedWashes:nativeWashes,lookaheadNodes,lookaheadHits,
  lookaheadGoalSightings:Object.fromEntries(lookaheadSightings),
  lookaheadProfiles:lookaheadSeen.size,
  lookaheadStageUses:Object.fromEntries(lookaheadStageUses),
  lookaheadSkippedByStage,whiteConflictSightings,
  whiteMacroScans,whiteMacroHits,goalMacroScans,goalMacroHits,
  completedEarly,completedReplayRejected,
  avoidedReplays,timeBudgetReached:timeExpired(),
  lowestObservedPills:Number.isFinite(best)?best:null});
 return {routes,scanned:nativeWashes,diagnostics,
  error:routes.length?null:'원본 WASM 비용순 탐색 범위에서 목표 재능을 모두 보유하는 경로를 찾지 못했습니다. 최솟값은 확정되지 않았습니다.'};
}
root.YYWashColorOnly={shape,mixedShape,run};
})(self);
