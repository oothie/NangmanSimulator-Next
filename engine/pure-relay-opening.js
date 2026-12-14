/* Experimental current-run route splice. Exact transition keys, not historical lookup.
 * Caller must replay the incumbent and every improved complete candidate in native WASM. */
'use strict';
(function(root){
function optimize({model,start,route,goals,deadline=Date.now()+15000,maxSpan=80,convergenceDepth=12,boundaryFirst=true,readBeam=48,openingProbe=true,onCandidate=()=>false}){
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
 let convergenceChecks=0,lateConvergences=0;
 // A lower-cost state may have a different pity counter or disposable slots.
 // Only join after replaying actual suffix operations to full state equality.
 function check(n,i,alt){const js=byRead.get(n.rc);if(!js)return;for(const j of js){const target=states[j];if(j<=i||n.seed!==target.seed||n.luck!==target.luck||n.z>target.z||n.c+route.pills-target.c>=best)continue;let q=n,k=j;convergenceChecks++;
  while(signature(q)!==signature(states[k])&&k<ops.length&&k-j<convergenceDepth){q=apply(q,ops[k]);if(!q)break;k++;if(q.c+route.pills-states[k].c>=best){q=null;break;}}
  if(!q||signature(q)!==signature(states[k]))continue;
  if(k>j)lateConvergences++;matches++;const result=materialize([...ops.slice(0,i),...alt,...ops.slice(j)]);if(!result||result.pills>=best||!goals.every(id=>result.final_slots.some(t=>t.id===id)))continue;candidates++;if(onCandidate(result)){best=result.pills;if(best===0)return;}}}
 const boundary=new Set();for(let j=0;j<ops.length;j++)if(ops[j].kind!=='wash')for(let i=Math.max(0,j-6);i<=Math.min(j+6,ops.length-1);i++)boundary.add(i);
 const order=boundaryFirst?[...boundary,...Array.from({length:ops.length},(_,i)=>i).filter(i=>!boundary.has(i))]:Array.from({length:ops.length},(_,i)=>i);
 // Slot opening is irreversible. Try legal delayed-opening prefixes while
 // the original path is still using its first aptitude. Follow actual draws
 // until an exact suffix convergence is established, irrespective of pity.
 let openingTransitions=0;
 if(openingProbe&&start.z<4){
  const stop=Math.min(deadline,Date.now()+Math.min(2000,Math.floor(Math.max(0,deadline-Date.now())*.12)));
  const firstWash=ops.findIndex(o=>o.kind==='wash'),targetZ=ops[firstWash]?.z;
  if(targetZ>start.z&&firstWash>=0&&ops.slice(0,firstWash).every(o=>o.kind==='open')){
   for(let z=Math.max(1,start.z);z<targetZ&&Date.now()<stop;z++)for(let m=0;m<1<<start.ids.length;m++){
    if(pop(m)>=z)continue;const o={kind:'wash',z,keep:start.ids.filter((_,i)=>m&(1<<i))};let a=start,alt=[];
    for(let k=0;k<12&&Date.now()<stop;k++){
     a=apply(a,o);if(!a||a.c>=best)break;alt.push(o);openingTransitions++;check(a,0,alt);
     // Open the remaining slots after 1..12 washes; no assumed draw alignment.
     const oo={kind:'wash',z:targetZ,keep:[]};let n=a,tail=[];
     for(let l=0;l<Math.min(500,maxSpan*4)&&Date.now()<stop;l++){
      n=apply(n,oo);if(!n||n.c>=best)break;tail.push(oo);openingTransitions++;check(n,0,[...alt,...tail]);
     }
    }
   }
  }
 }
 // Generalize opening convergence to each later aptitude upgrade, not just
 // an opening before the first wash. Earlier and delayed openings are both
 // legal only with the exact retained slot order and independently replayed suffix.
 let laterOpeningTransitions=0,laterOpeningAnchors=0;
 if(openingProbe){
  for(let j=0;j<ops.length&&Date.now()<deadline;j++){
   if(ops[j].kind!=='open'||j===0||states[j].w===start.w||states[j].z>=ops[j].z)continue;
   const targetZ=ops[j].z;
   for(let back=1;back<=12&&j-back>=0&&ops[j-back].kind==='wash'&&Date.now()<deadline;back++){
    const i=j-back,base=states[i],keep=base.ids.filter((_,k)=>base.mask&(1<<k));
    if(base.z>=targetZ||keep.length>=targetZ)continue;laterOpeningAnchors++;
    let q=base,alt=[];const o={kind:'wash',z:targetZ,keep};
    for(let k=0;k<Math.min(80,maxSpan)&&Date.now()<deadline;k++){
     q=apply(q,o);if(!q||q.c>=best)break;alt.push(o);laterOpeningTransitions++;check(q,i,alt);
    }
   }
   // Delay the upgrade only as long as the old aptitude permits a wash.
   const base=states[j],keep=base.ids.filter((_,k)=>base.mask&(1<<k));
   if(keep.length>=base.z)continue;let q=base,alt=[];
   const before={kind:'wash',z:base.z,keep},after={kind:'wash',z:targetZ,keep};
   for(let delay=1;delay<=12&&Date.now()<deadline;delay++){
    q=apply(q,before);if(!q||q.c>=best)break;alt.push(before);laterOpeningTransitions++;check(q,j,alt);
    let n=q,tail=[];for(let k=0;k<Math.min(80,maxSpan)&&Date.now()<deadline;k++){
     n=apply(n,after);if(!n||n.c>=best)break;tail.push(after);laterOpeningTransitions++;check(n,j,[...alt,...tail]);
    }
   }
  }
 }
 // Opening and the first new lock can be coupled: an initially dearer
 // state may consume fewer washes after locking. Search two mask streams
 // together before spending time on the broad independent graph.
 let openingPairTransitions=0;
 if(openingProbe){
  for(let j=0;j<ops.length&&Date.now()<deadline;j++){
   if(ops[j].kind!=='open'||states[j].w===start.w||states[j].z>=ops[j].z)continue;
   const z=ops[j].z;
   for(let back=1;back<=12&&j-back>=0&&ops[j-back].kind==='wash'&&Date.now()<deadline;back++){
    const i=j-back,a=states[i];
    for(let m=0;m<1<<a.ids.length&&Date.now()<deadline;m++){
     if(pop(m)>=z)continue;const o={kind:'wash',z,keep:a.ids.filter((_,k)=>m&(1<<k))};let q=a,alt=[];
     for(let n=0;n<6&&Date.now()<deadline;n++){
      q=apply(q,o);if(!q||q.c>=best)break;alt.push(o);openingPairTransitions++;check(q,i,alt);
      for(let mm=0;mm<1<<q.ids.length&&Date.now()<deadline;mm++){
       if(pop(mm)>=z)continue;const oo={kind:'wash',z,keep:q.ids.filter((_,k)=>mm&(1<<k))};
       if(oo.keep.join(',')===o.keep.join(','))continue;let v=q,tail=[];
       for(let l=0;l<24&&Date.now()<deadline;l++){
        v=apply(v,oo);if(!v||v.c>=best)break;tail.push(oo);openingPairTransitions++;check(v,i,[...alt,...tail]);
       }
      }
     }
    }
   }
  }
 }
 return {best,anchors,transitions,matches,candidates,convergenceChecks,lateConvergences,openingTransitions,laterOpeningTransitions,laterOpeningAnchors,openingPairTransitions};
}
// Expanded worker integration: only current-run native routes are passed in.
// Revalidate and canonicalize before graph search, and revalidate every result.
function run({routes,desiredIds,talents,getState,setState,washMulti,exchangeTalent,getAvailableTalents,guard,timeBudgetMs=5000,maxRoutes=2,onVerifiedCandidate=()=>{},readBeam=0,maxSpan=90}){
 const original=JSON.parse(JSON.stringify(getState())),deadline=Date.now()+Math.max(0,timeBudgetMs),goals=desiredIds.map(Number),verified=[];
 const restore=()=>{if(!setState(JSON.parse(JSON.stringify(original)))||!guard.statesEqual(getState(),original))throw Error('확장 연결 원본 상태 복원 실패');};
 const stats={replayed:0,attempted:0,routes:[]};
 if(!root.YYExpandedIncumbentPrefix||!root.YYPureRelayGraph?.createModel||typeof getAvailableTalents!=='function'||goals.length!==4||goals.some(id=>Number(talents[id]?.pinzhi)!==4))return {routes:[],diagnostics:stats};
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
   try{const d=optimize({model,start:model.normalize(original),route:r,goals,deadline:Math.min(deadline,Date.now()+Math.max(1,Math.floor((deadline-Date.now())/(maxRoutes-stats.attempted+1)))),maxSpan,readBeam,onCandidate:c=>{
    if(c.pills>=best)return false;const ok=canonical(c);if(!ok)return false;best=ok.pills;verified.push(ok);onVerifiedCandidate([ok]);return true;
   }});stats.routes.push(d);}catch(e){if(/복원|restore/i.test(String(e?.message||e)))throw e;stats.rejectedModel=(stats.rejectedModel||0)+1;}
  }
  return {routes:verified.sort((a,b)=>a.pills-b.pills||a.washes-b.washes),diagnostics:stats};
 }finally{restore();}
}
root.YYPureRelaySplice={optimize,run};if(typeof module!=='undefined')module.exports=root.YYPureRelaySplice;
})(typeof self!=='undefined'?self:globalThis);
