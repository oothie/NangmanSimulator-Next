/* Experimental current-run route splice. Exact transition keys, not historical lookup.
 * Caller must replay the incumbent and every improved complete candidate in native WASM. */
'use strict';
(function(root){
function buildPityIntervals(ops,states){
 const thresholds=[0,700,800,850,900],out=Array(states.length);
 out[ops.length]={lo:-Infinity,hi:Infinity,end:ops.length};
 for(let k=ops.length-1;k>=0;k--){
  const op=ops[k],a=states[k],b=states[k+1],reset=(op.kind==='wash'||op.kind==='exchange')&&b.lucky===0;
  let {lo,hi,end}=reset?{lo:-Infinity,hi:Infinity,end:k+1}:out[k+1];
  if(op.kind==='wash'){const threshold=thresholds[op.z];if(a.lucky>=threshold)lo=Math.max(lo,threshold-a.lucky);else hi=Math.min(hi,threshold-1-a.lucky);}
  out[k]={lo,hi,end};
 }
 return out;
}
function optimize({model,start,route,goals,deadline=Date.now()+15000,maxSpan=80,convergenceDepth=12,boundaryFirst=true,readBeam=48,openingProbe=true,exchangeNeighborhood=false,terminalNeighborhood=false,closureBeam=0,beamSlack=40,eventBeam=0,eventSlack=120,eventMasks=5,pityConvergence=false,layoutBeam=0,layoutSlack=160,layoutMasks=5,layoutSkip=0,layoutDiversify=false,onLayoutPrefix=null,onCandidate=()=>false}){
 const {wash,exchange,signature}=model,ops=[],states=[start];let s=start;
 const pop=m=>{let n=0;for(;m;m&=m-1)n++;return n};
 const apply=(s,o)=>{if(o.kind==='wash'){let m=0;for(const id of o.keep){const i=s.ids.indexOf(id);if(i<0)return null;m|=1<<i;}if(s.ids.filter((_,i)=>m&(1<<i)).join(',')!==o.keep.join(','))return null;return wash(s,m,o.z)}if(o.kind==='exchange'){const i=s.ids.indexOf(o.from);if(i<0)return null;const n=exchange(s,i);return n?.ids.at(-1)===o.to?n:null}if(o.kind==='open')return o.z>=s.z&&o.z<=4?{...s,z:o.z}:null;if(o.kind==='lock'){const i=s.ids.indexOf(o.id);return i<0?null:{...s,mask:o.locked?s.mask|(1<<i):s.mask&~(1<<i)}}return null};
 const add=o=>{const n=apply(s,o);if(!n)throw Error('invalid incumbent action');ops.push(o);states.push(n);s=n;};
 for(const a of route.actions){while(s.w<a.wash_no)add({kind:'wash',z:s.z,keep:s.ids.filter((_,i)=>s.mask&(1<<i))});if(s.w!==a.wash_no||s.c!==a.pills_after)throw Error('incumbent counters');if(a.kind==='open_slot')add({kind:'open',z:Number(String(a.note).match(/15[1-4]/)?.[0])-150});else if(a.kind==='lock'||a.kind==='unlock')add({kind:'lock',id:Number(a.talent_id),locked:a.kind==='lock'});else if(a.kind==='exchange')add({kind:'exchange',from:Number(a.from_id),to:Number(a.to_id)});else if(a.kind!=='wash_to')throw Error('incumbent kind');}
 if(s.c!==route.pills||s.w!==route.washes||s.ex!==route.exchanges||!goals.every(id=>s.ids.includes(id))||!route.final_slots.every((t,i)=>s.ids[i]===Number(t.id)&&!!(s.mask&(1<<i))===!!t.locked))throw Error('incumbent final');
 const byRead=new Map();
 const append=(m,k,j)=>{const a=m.get(k)||[];a.push(j);m.set(k,a)};
 for(let j=0;j<states.length;j++)append(byRead,states[j].rc,j);
 let best=route.pills,transitions=0,matches=0,candidates=0,anchors=0;
 function materialize(all){let q=start,actions=[];const record=(kind,extra={})=>{const a={kind,wash_no:q.w,pills_after:q.c,...extra};if(kind==='wash_to'&&actions.at(-1)?.kind==='wash_to')actions[actions.length-1]=a;else actions.push(a);};for(const o of all){if(o.kind==='wash'){if(q.z<o.z){q={...q,z:o.z};record('open_slot',{note:'자질 '+(o.z+150)})}for(let i=0;i<q.ids.length;i++){const b=!!(q.mask&(1<<i)),want=o.keep.includes(q.ids[i]);if(b!==want){q={...q,mask:want?q.mask|(1<<i):q.mask&~(1<<i)};record(want?'lock':'unlock',{talent_id:q.ids[i]});}}q=apply(q,o);if(!q)return null;record('wash_to');}else{const old=q;q=apply(q,o);if(!q)return null;if(o.kind==='open')record('open_slot',{note:'자질 '+(o.z+150)});else if(o.kind==='lock')record(o.locked?'lock':'unlock',{talent_id:o.id});else if(o.kind==='exchange')record('exchange',{from_id:o.from,to_id:o.to,from_index:old.ids.indexOf(o.from)});}}return {desiredIds:goals,actions,final_slots:q.ids.map((id,i)=>({id,locked:!!(q.mask&(1<<i))})),pills:q.c,washes:q.w,exchanges:q.ex};}
 let convergenceChecks=0,lateConvergences=0,pityProofChecks=0,pityProofMatches=0;
 // If only the pity counter differs, exact RNG evolution is unchanged until
 // either route crosses a pity threshold on a different wash. Precompute the
 // allowable counter-delta interval to the next reset. This removes an
 // arbitrary convergence-depth cutoff without treating unequal counters as
 // equivalent. The candidate's full remaining route must still be replayed.
 const pitySuffix=pityConvergence?buildPityIntervals(ops,states):[];
 const equalWithoutPity=(a,b)=>a.z===b.z&&a.seed===b.seed&&a.rc===b.rc&&a.luck===b.luck&&a.mask===b.mask&&a.ids.length===b.ids.length&&a.ids.every((id,i)=>id===b.ids[i]);
 function canConverge(q,k){if(!pityConvergence||!q||!equalWithoutPity(q,states[k]))return false;pityProofChecks++;const diff=q.lucky-states[k].lucky,p=pitySuffix[k];if(diff<p.lo||diff>p.hi)return false;pityProofMatches++;return true;}

 // A lower-cost state may have a different pity counter or disposable slots.
 // Only join after replaying actual suffix operations to full state equality.
 function check(n,i,alt){const js=byRead.get(n.rc);if(!js)return;for(const j of js){const target=states[j];if(j<=i||n.seed!==target.seed||n.luck!==target.luck||n.z>target.z||n.c+route.pills-target.c>=best)continue;let q=n,k=j;convergenceChecks++;
  while(signature(q)!==signature(states[k])&&!canConverge(q,k)&&k<ops.length&&k-j<convergenceDepth){q=apply(q,ops[k]);if(!q)break;k++;if(q.c+route.pills-states[k].c>=best){q=null;break;}}
  if(!q||(signature(q)!==signature(states[k])&&!canConverge(q,k)))continue;
  if(k>j)lateConvergences++;matches++;const result=materialize([...ops.slice(0,i),...alt,...ops.slice(j)]);if(!result||result.pills>=best||!goals.every(id=>result.final_slots.some(t=>t.id===id)))continue;candidates++;if(onCandidate(result)){best=result.pills;if(best===0)return;}}}
 const boundary=new Set();for(let j=0;j<ops.length;j++)if(ops[j].kind!=='wash')for(let i=Math.max(0,j-6);i<=Math.min(j+6,ops.length-1);i++)boundary.add(i);
 const order=boundaryFirst?[...boundary,...Array.from({length:ops.length},(_,i)=>i).filter(i=>!boundary.has(i))]:Array.from({length:ops.length},(_,i)=>i);
 // Unlike event rescheduling, intermediate exchange IDs and counts are
 // not prescribed. Only the next retained layout (or the final goal set)
 // must be present. Use actual free closure, ordered retention and exact
 // model transitions; every finish is independently replayed by caller.
 let layoutStages=0,layoutScans=0,layoutWashes=0,layoutFree=0,layoutHits=0,layoutKept=0,layoutFinishes=0,layoutSkippedRoots=0;
 if(layoutBeam>0){
  const stop=Date.now()+Math.floor(Math.max(0,deadline-Date.now())*.91),groups=[],goalSet=new Set(goals);
  const held=n=>n.ids.filter(id=>goalSet.has(id)).length;
  const keep=n=>n.ids.filter((_,i)=>n.mask&(1<<i));
  for(let from=0;from<ops.length;){let k=from;while(k<ops.length&&ops[k].kind==='wash')k++;let end=k;while(end<ops.length&&ops[end].kind!=='wash')end++;groups.push({from,k,end,span:k-from});from=end;}
  const flatten=x=>{const chunks=[];for(let p=x;p?.segment;p=p.parent)chunks.push(p.segment);return chunks.reverse().flat();};
  let frontier=[{n:start,origin:0,parent:null,segment:null}],history=[];
  for(let g=0;g<groups.length&&Date.now()<stop;g++){
   const group=groups[g],last=g===groups.length-1,reference=states[group.end],wanted=last?goals:keep(reference),targetZ=reference.z;
   const stageStop=stop,stageCap=Math.min(best-1,reference.c+layoutSlack),candidates=new Map(),closureSeen=new Map(),rootsSeen=new Map(),paidSeen=new Map();layoutStages++;
   function submit(n,row,segment){
    if(!n||n.c>stageCap||n.c>=best||n.w>5000||n.ex>route.exchanges+24)return;
    if(held(n)===goals.length){const r=materialize([...ops.slice(0,row.origin),...flatten(row),...segment]);if(r&&r.pills<best&&onCandidate(r)){best=r.pills;layoutFinishes++;}return;}
    if(last||n.z>targetZ||!wanted.every(id=>n.ids.includes(id)))return;
    let a=n,tail=segment;
    if(a.z<targetZ){const o={kind:'open',z:targetZ};a=apply(a,o);if(!a)return;tail=[...tail,o];}
    for(const id of a.ids){const i=a.ids.indexOf(id),was=!!(a.mask&(1<<i)),want=wanted.includes(id);if(was!==want){const o={kind:'lock',id,locked:want};a=apply(a,o);tail=[...tail,o];}}
    const key=signature(a),old=candidates.get(key);if(old&&old.n.c<=a.c&&old.n.w<=a.w)return;
    if(old&&old.n.c<a.c)return; // heuristic storage, not exact dominance
    candidates.set(key,{n:a,origin:row.origin,parent:row,segment:tail});layoutHits++;
   }
   function close(a,row,paid){
    const queue=[{n:a,tail:[],depth:0}];for(let q=0;q<queue.length&&q<48&&Date.now()<stageStop;q++){
     const x=queue[q],n=x.n;if(n.c>stageCap||n.c>=best)continue;
     const key=signature(n),old=closureSeen.get(key);if(old!=null&&old<=n.c)continue;closureSeen.set(key,n.c);
     if(held(n)===goals.length||wanted.every(id=>n.ids.includes(id)))submit(n,row,[...paid,...x.tail]);
     if(x.depth>=12)continue;
     for(const pos of model.positions(n)){const y=exchange(n,pos);layoutFree++;if(y)queue.push({n:y,tail:[...x.tail,{kind:'exchange',from:n.ids[pos],to:y.ids.at(-1)}],depth:x.depth+1});}
    }
   }
   const skipped=layoutSkip?history.slice(-layoutSkip).flatMap(rows=>rows.slice(0,Math.max(2,Math.floor(layoutBeam/4)))):[];
   const roots=[{n:states[group.from],origin:group.from,parent:null,segment:null},...frontier,...skipped];layoutSkippedRoots+=skipped.length;
   for(const row of roots){if(Date.now()>=stageStop)break;const a=row.n,k=signature(a),old=rootsSeen.get(k);if(old!=null&&old<=a.c||a.c>stageCap)continue;rootsSeen.set(k,a.c);close(a,row,[]);
    const masks=[];for(let m=0;m<1<<a.ids.length;m++)if(pop(m)<a.z)masks.push(m);
    const score=m=>a.ids.reduce((v,id,i)=>v+((m&(1<<i))?(wanted.includes(id)?18:goalSet.has(id)?8:model.grades[id]===4?3:0):0),0)-pop(m);
    masks.sort((m,k)=>score(k)-score(m));const goalMask=a.ids.reduce((m,id,i)=>m|(goalSet.has(id)?1<<i:0),0),wantedMask=a.ids.reduce((m,id,i)=>m|(wanted.includes(id)?1<<i:0),0);
    const selected=[...new Set(layoutDiversify?[a.mask,goalMask,wantedMask,0,...masks]:[a.mask,...masks,0])].filter(m=>pop(m)<a.z).slice(0,layoutMasks);
    // Compare early and delayed slot opening without presuming the exact
    // original wash count. Keep actual retained order in each stream.
    for(let z=a.z;z<=targetZ;z++){if(z<1)continue;for(const mask of selected){if(Date.now()>=stageStop)break;const pk=model.projectedWashKey(a,mask,z),prior=paidSeen.get(pk);if(prior!=null&&prior<=a.c)continue;paidSeen.set(pk,a.c);
     const o={kind:'wash',z,keep:a.ids.filter((_,i)=>mask&(1<<i))};let n=a,paid=[];layoutScans++;
     for(let i=0;i<Math.min(1200,Math.max(100,group.span+180,group.span*2))&&Date.now()<stageStop;i++){
      n=apply(n,o);layoutWashes++;if(!n||n.c>stageCap||n.c>=best)break;paid.push(o);
      if(wanted.every(id=>n.ids.includes(id))||held(n)===goals.length||model.positions(n).length)close(n,row,paid);
     }
    }}
   }
   const ranked=[...candidates.values()].sort((a,b)=>a.n.c-b.n.c||a.n.w-b.n.w||a.n.ex-b.n.ex),lanes=new Map();
   for(const r of ranked){const a=r.n,k=[a.luck??'-',Math.floor((a.rc-reference.rc)/32),a.ids.filter(id=>goalSet.has(id)).sort((a,b)=>a-b).join(',')].join('|');const q=lanes.get(k)||[];if(q.length<3)q.push(r);lanes.set(k,q);}
   if(layoutSkip){history.push(frontier);if(history.length>layoutSkip)history.shift();}frontier=[];const seen=new Set();const take=x=>{if(x&&!seen.has(x)&&frontier.length<layoutBeam){seen.add(x);frontier.push(x);}};
   for(const r of ranked.slice(0,Math.max(2,Math.floor(layoutBeam*.35))))take(r);
   for(let i=0;i<3&&frontier.length<layoutBeam;i++)for(const q of lanes.values())take(q[i]);
   layoutKept+=frontier.length;
   if(typeof onLayoutPrefix==='function'&&!last){
    const candidatesForTail=frontier.filter(x=>held(x.n)>0&&x.n.ex>0&&x.n.c<best);
    const exact=candidatesForTail.filter(x=>x.n.luck===reference.luck).sort((a,b)=>a.n.c-b.n.c),other=candidatesForTail.slice().sort((a,b)=>held(b.n)-held(a.n)||a.n.c-b.n.c);
    const picked=[...new Set([...exact.slice(0,3),...other.slice(0,3)])];
    for(const row of picked){const n=row.n,r=materialize([...ops.slice(0,row.origin),...flatten(row)]);if(!r)continue;onLayoutPrefix({...r,desiredIds:n.ids.filter(id=>goalSet.has(id)),partial:true}, {stage:g,referenceLuck:n.luck===reference.luck,delta:n.c-reference.c,goals:held(n)});}
   }
  }
 }
 for(const i of order){if(Date.now()>=deadline)break;const a=states[i];if(ops[i].kind!=='wash'&&ops[i].kind!=='lock'&&ops[i].kind!=='open')continue;anchors++;for(let z=Math.max(1,a.z);z<=4&&Date.now()<deadline;z++)for(let m=0;m<1<<a.ids.length;m++){if(pop(m)>=z)continue;const keep=a.ids.filter((_,j)=>m&(1<<j)),o={kind:'wash',z,keep};let n=a,alt=[];for(let k=0;k<maxSpan&&Date.now()<deadline;k++){n=apply(n,o);if(!n||n.c>=best)break;alt.push(o);transitions++;check(n,i,alt);}}}
 // Explore consecutive lock changes near incumbent action boundaries.

 for(const i of boundary){if(Date.now()>=deadline)break;const a=states[i];for(let z=Math.max(1,a.z);z<=4&&Date.now()<deadline;z++)for(let m=0;m<1<<a.ids.length;m++){if(pop(m)>=z)continue;const o={kind:'wash',z,keep:a.ids.filter((_,j)=>m&(1<<j))};let n=a,alt=[];for(let k=0;k<6&&Date.now()<deadline;k++){n=apply(n,o);if(!n||n.c>=best)break;alt.push(o);for(let zz=z;zz<=4;zz++)for(let mm=0;mm<1<<n.ids.length;mm++){if(pop(mm)>=zz)continue;const oo={kind:'wash',z:zz,keep:n.ids.filter((_,j)=>mm&(1<<j))};if(zz===z&&oo.keep.join(',')===o.keep.join(','))continue;let v=n,tail=[];for(let l=0;l<24&&Date.now()<deadline;l++){v=apply(v,oo);if(!v||v.c>=best)break;tail.push(oo);transitions++;check(v,i,[...alt,...tail]);}}}}}
 return {best,anchors,transitions,matches,candidates,convergenceChecks,lateConvergences,pityProofChecks,pityProofMatches,layoutStages,layoutScans,layoutWashes,layoutFree,layoutHits,layoutKept,layoutFinishes,layoutSkippedRoots};
}
// Expanded worker integration: only current-run native routes are passed in.
// Revalidate and canonicalize before graph search, and revalidate every result.
function run({routes,desiredIds,talents,getState,setState,washMulti,exchangeTalent,getAvailableTalents,guard,timeBudgetMs=5000,maxRoutes=2,onVerifiedCandidate=()=>{},readBeam=0,maxSpan=90,closureBeam=0,eventBeam=0,pityConvergence=false,beamSlack=40,eventSlack=120,eventMasks=5,layoutBeam=0,layoutSlack=160,layoutMasks=5,layoutSkip=0,layoutDiversify=false,openingProbe=true}){
 const original=JSON.parse(JSON.stringify(getState())),deadline=Date.now()+Math.max(0,timeBudgetMs),goals=desiredIds.map(Number),verified=[];
 const restore=()=>{if(!setState(JSON.parse(JSON.stringify(original)))||!guard.statesEqual(getState(),original))throw Error('확장 연결 원본 상태 복원 실패');};
 const stats={replayed:0,attempted:0,routes:[]};
 if(!root.YYExpandedIncumbentPrefix||!root.YYPureRelayGraph?.createModel||typeof getAvailableTalents!=='function'||goals.length!==4||goals.some(id=>![2,3,4].includes(Number(talents[id]?.pinzhi))))return {routes:[],diagnostics:stats};
 const nat=n=>Number.isSafeInteger(n)&&n>=0;
 function canonical(r){
  if(!r||!Array.isArray(r.actions)||r.actions.length>800||!nat(Number(r.pills))||!nat(Number(r.washes)))return null;
  // Original native routes use absolute or relative wash counters. Every
  // interpretation is replayed against the original state; no guessed costs.
  for(const offset of new Set([0,Number(original.total_wash)||0])){
   const actions=r.actions.map(a=>({...a,wash_no:Number(a.wash_no)-offset,pills_after:Number(a.pills_after)}));
   const candidate={...r,pills:Number(r.pills),washes:Number(r.washes),actions,native_verified:true};
   const p=root.YYExpandedIncumbentPrefix.collect({routes:[candidate],desiredIds:goals,talents,getState,setState,washMulti,exchangeTalent,guard,maxRoutes:1,maxPrefixes:0});
   if(p.routes.length)return p.routes[0];
  }return null;
 }
 try{
  const pools={};for(let z=Math.max(151,Number(original.zizhi));z<=154;z++){
   const d=z-Number(original.zizhi);if(!setState({...original,zizhi:z,str_gift:Number(original.str_gift||0)+100*d,con_gift:Number(original.con_gift||0)+100*d}))return {routes:[],diagnostics:stats};pools[z-150]=new Set(getAvailableTalents().map(Number));
  }
  restore();const model=root.YYPureRelayGraph.createModel(talents,original,pools);if(!model)return {routes:[],diagnostics:stats};
  const ordered=(routes||[]).filter(r=>r&&nat(Number(r.pills))).slice().sort((a,b)=>Number(a.pills)-Number(b.pills)||Number(a.washes)-Number(b.washes));
  let best=Infinity;const seen=new Set();
  for(const raw of ordered){if(stats.attempted>=maxRoutes||Date.now()>=deadline)break;const key=JSON.stringify([raw.pills,raw.washes,raw.actions]);if(seen.has(key))continue;seen.add(key);stats.attempted++;
   const r=canonical(raw);if(!r)continue;stats.replayed++;best=Math.min(best,r.pills);
   if(best===0)break;
   // The cheap opening probe is useful before broader optional local search.
   try{const d=optimize({model,start:model.normalize(original),route:r,goals,deadline:Math.min(deadline,Date.now()+Math.max(1,Math.floor((deadline-Date.now())/(maxRoutes-stats.attempted+1)))),maxSpan,readBeam,closureBeam,eventBeam,pityConvergence,beamSlack,eventSlack,eventMasks,layoutBeam,layoutSlack,layoutMasks,layoutSkip,layoutDiversify,openingProbe,onCandidate:c=>{
    if(c.pills>=best)return false;const ok=canonical(c);if(!ok)return false;best=ok.pills;verified.push(ok);onVerifiedCandidate([ok]);return true;
   }});stats.routes.push(d);}catch(e){if(/복원|restore/i.test(String(e?.message||e)))throw e;stats.rejectedModel=(stats.rejectedModel||0)+1;}
  }
  return {routes:verified.sort((a,b)=>a.pills-b.pills||a.washes-b.washes),diagnostics:stats};
 }finally{restore();}
}
root.YYExpandedLayoutRelay={optimize,run,buildPityIntervals};if(typeof module!=='undefined')module.exports=root.YYExpandedLayoutRelay;
})(typeof self!=='undefined'?self:globalThis);
