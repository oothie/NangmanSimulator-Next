/* Mixed-only native subgoal portfolio. Candidates are generated in this run;
 * all actions, costs, slot order and requested subgoals are replayed before use. */
(function(root){'use strict';
const clone=x=>JSON.parse(JSON.stringify(x));
function generate({desiredIds,talents,getState,setState,washMulti,exchangeTalent,guard,nativeSearch,initialBest=Infinity,horizon=4500,timeBudgetMs=20000,maxCalls=8,segmentEvents=true,carrierEvents=true,permutationMode=false,dedupVerifiedReplay=true,mixedPrefixLimit=32}){
 const goals=desiredIds.map(Number),purple=goals.filter(id=>Number(talents[id]?.pinzhi)===4),original=clone(getState()),base={...clone(original),bag_pills:Math.max(100000,Number(original.bag_pills)||0),has_bag_pills:true},started=Date.now();
 const stats={calls:0,raw:0,verified:0,rejected:0,partialCount:0,segmentEvents:0,carrierEvents:0,replayed:0,duplicateReplaySkipped:0,sets:[]};const candidates=[],seen=new Set(),names=new Map(),verifiedRaw=new Set();
 for(const [id,t] of Object.entries(talents)){const a=names.get(t.name)||[];a.push(Number(id));names.set(t.name,a);}
 const restore=s=>{if(!setState(clone(s))||!guard.statesEqual(getState(),s))throw Error('혼합 선행 원본 상태 복원 실패');};
 const idFor=(a,k)=>{const v=a[k+'_id']??a[k];if(v==null)return null;if(Number.isSafeInteger(Number(v))&&talents[Number(v)])return Number(v);const n=names.get(v);return n?.length===1?n[0]:null;};
 const conflict=ts=>ts.some((t,i)=>Number(talents[t.id]?.pinzhi)===4&&ts.some((u,j)=>j!==i&&Number(talents[u.id]?.type)===Number(talents[t.id]?.type)&&(j<i||Number(talents[u.id]?.pinzhi)===4)));
 const affordable=s=>Number(s.total_pills)-base.total_pills<=initialBest&&Number(s.total_wash)-base.total_wash<=horizon;
 function replay(raw,targets){restore(base);let s=getState(),actions=[],milestones=[];const startW=Number(s.total_wash),startC=Number(s.total_pills),startX=Number(s.exchange_count);
  function step(kind,extra={}){actions.push({kind,wash_no:Number(s.total_wash)-startW,pills_after:Number(s.total_pills)-startC,...extra});}
  function capture(){const ids=s.talents.map(t=>Number(t.id)),h=goals.filter(id=>ids.includes(id)).length;if((h<1&&!(carrierEvents&&(conflict(s.talents)||s.talents.some(t=>t.locked))))||!affordable(s))return;milestones.push({actions:clone(actions),final_slots:clone(s.talents),pills:Number(s.total_pills)-startC,washes:Number(s.total_wash)-startW,exchanges:Number(s.exchange_count)-startX,native_verified:true,partial:h<goals.length});}
  // Enumerate actual color appearances inside a native wash interval.
  // Take chronological samples in distinct cost bands, then reconstruct
  // the selected events from the pre-wash state. No guessed RNG or route.
  function washSegment(delta){
   const before=clone(s),rows=washMulti(delta);if(rows.length!==delta)return false;
   const end=clone(getState()),events=[];
   if(segmentEvents){const seen=new Set();for(let j=0;j<rows.length-1;j++){
    const ids=(rows[j].talents||[]).map(t=>Number(t.id)),colors=goals.filter(id=>Number(talents[id]?.pinzhi)<4&&ids.includes(id));const hasConflict=carrierEvents&&conflict(rows[j].talents||[]);if(!colors.length&&!hasConflict)continue;
    const h=goals.filter(id=>ids.includes(id)).length;if((h<1&&!hasConflict)||Number(rows[j].total_pills)-startC>initialBest)continue;
    const key=[goals.filter(id=>ids.includes(id)).join(','),hasConflict?(rows[j].talents||[]).filter(t=>Number(talents[t.id]?.pinzhi)===4).map(t=>t.id).join(','):'color',Math.floor(j/24)].join(':');if(seen.has(key))continue;seen.add(key);events.push(j+1);if(hasConflict)stats.carrierEvents++;
   }}
   if(events.length){restore(before);let previous=0;for(const at of events){if(washMulti(at-previous).length!==at-previous)return false;s=getState();if(Number(s.total_wash)!==Number(rows[at-1].wash_no)||Number(s.total_pills)!==Number(rows[at-1].total_pills)||!guard.statesEqual(s.talents,rows[at-1].talents))return false;step('wash_to');capture();actions.pop();previous=at;stats.segmentEvents++;}if(washMulti(delta-previous).length!==delta-previous||!guard.statesEqual(getState(),end))return false;}
   s=getState();step('wash_to');capture();return true;
  }
  for(const a of raw.actions||[]){const delta=Number(a.wash_no)-Number(s.total_wash);if(!Number.isSafeInteger(delta)||delta<0)return null;if(delta&&!washSegment(delta))return null;
   if(a.kind==='open_slot'){const z=Number(String(a.note||'').match(/15[1-4]/)?.[0]),d=z-Number(s.zizhi);if(!Number.isInteger(z)||d<0||z>154||!setState({...s,zizhi:z,str_gift:Number(s.str_gift||0)+100*d,con_gift:Number(s.con_gift||0)+100*d}))return null;s=getState();step('open_slot',{note:'자질 '+z});}
   else if(['lock','unlock','keep'].includes(a.kind)){const id=idFor(a,'talent');if(s.talents.filter(t=>Number(t.id)===id).length!==1)return null;const locked=a.kind!=='unlock';if(!setState({...s,talents:s.talents.map(t=>Number(t.id)===id?{...t,locked}:t)}))return null;s=getState();step(locked?'lock':'unlock',{talent_id:id});}
   else if(a.kind==='exchange'){const from=idFor(a,'from'),to=idFor(a,'to'),matches=s.talents.map((t,i)=>Number(t.id)===from?i:-1).filter(i=>i>=0),i=a.from_index??(matches.length===1?matches[0]:-1);if(Number(s.talents[i]?.id)!==from||to==null)return null;const ret=exchangeTalent(i);if(!ret||ret.error||![String(to),talents[to]?.name].includes(String(ret.exchanged_to)))return null;s=getState();step('exchange',{from_id:from,to_id:to,from_index:i});}
   else if(!['wash_to','wash_until','skip'].includes(a.kind))return null;
   if(Number(s.total_wash)!==Number(a.wash_no)||Number(s.total_pills)-startC!==Number(a.pills_after))return null;capture();
  }
  const tail=startW+Number(raw.washes)-Number(s.total_wash);if(!Number.isSafeInteger(tail)||tail<0)return null;if(tail&&!washSegment(tail))return null;
  if(Number(s.total_pills)-startC!==Number(raw.pills)||Number(s.total_wash)-startW!==Number(raw.washes)||!targets.every(id=>s.talents.some(t=>Number(t.id)===id))||!Array.isArray(raw.final_slots)||raw.final_slots.length!==s.talents.length||raw.final_slots.some((t,i)=>Number(t.id)!==Number(s.talents[i].id)))return null;
  // Native lock display metadata may differ from replay; only replayed slots are exported.
  capture();return milestones;
 }
 if(goals.length!==4||purple.length<1||purple.length===4||typeof nativeSearch!=='function')return {prefixes:[],diagnostics:{skipped:'not-mixed'}};
 const sets=[];const permutations=ids=>ids.length<2?[ids]:ids.flatMap((id,i)=>permutations(ids.filter((_,j)=>i!==j)).map(rest=>[id,...rest]));if(purple.length>1)sets.push(...(permutationMode?permutations(purple):[purple]));for(let i=0;i<purple.length;i++)for(let j=i+1;j<purple.length;j++)if(purple.length!==2)sets.push([purple[i],purple[j]]);for(const id of purple)sets.push([id]);
 try{outer:for(const pad of [0,5,10])for(const targets of sets){if(stats.calls>=maxCalls||Date.now()-started>=timeBudgetMs)break outer;restore(base);stats.calls++;const attempt={size:targets.length,pad,order:targets.slice()};stats.sets.push(attempt);let result;try{result=guard.run({getState,setState,search:nativeSearch},{desired_ids:targets,max_pad:pad,horizon,top_n:8});}catch(e){if(/복원|restore/i.test(String(e.message)))throw e;continue;}
  attempt.rawBest=(result.routes||[]).reduce((v,r)=>Math.min(v,Number(r.pills)),Infinity);if(!Number.isFinite(attempt.rawBest))attempt.rawBest=null;for(const raw of result.routes||[]){stats.raw++;
  // All calls share the same original state. Reuse only an identical
  // successful route replay for the same requested goal set. Failed or
  // incomplete replays are never entered in this cache.
  const replayKey=dedupVerifiedReplay?JSON.stringify([targets,raw.actions,raw.washes,raw.pills,raw.final_slots]):null;
  if(replayKey!==null&&verifiedRaw.has(replayKey)){stats.duplicateReplaySkipped++;stats.verified++;attempt.verifiedBest=Math.min(attempt.verifiedBest??Infinity,Number(raw.pills));continue;}
  let ms;stats.replayed++;try{ms=replay(raw,targets);}catch(e){if(/복원|restore/i.test(String(e.message)))throw e;ms=null;}if(!ms){stats.rejected++;continue;}if(replayKey!==null)verifiedRaw.add(replayKey);stats.verified++;attempt.verifiedBest=Math.min(attempt.verifiedBest??Infinity,Number(raw.pills));for(const r of ms){const key=JSON.stringify([r.actions,r.final_slots]);if(seen.has(key))continue;seen.add(key);candidates.push(r);}}
 }
 const grade=id=>Number(talents[id]?.pinzhi),score=r=>r.pills-1400*goals.filter(id=>r.final_slots.some(t=>Number(t.id)===id)).length-400*purple.filter(id=>r.final_slots.some(t=>Number(t.id)===id)).length;
 // Keep different held-goal sets and costs, not merely the cheapest terminal anchor.
 const groups=new Map();for(const r of candidates){const k=goals.filter(id=>r.final_slots.some(t=>Number(t.id)===id)).join(',')+':'+Math.floor(r.washes/32);const a=groups.get(k)||[];a.push(r);a.sort((a,b)=>score(a)-score(b));groups.set(k,a.slice(0,3));}
 const buckets=[...groups.values()].sort((a,b)=>score(a[0])-score(b[0])),out=[],chosen=new Set();const add=r=>{if(r&&!chosen.has(r)&&out.length<mixedPrefixLimit){out.push(r);chosen.add(r);}};if(segmentEvents){const color=buckets.filter(b=>b[0].final_slots.some(t=>goals.includes(Number(t.id))&&grade(t.id)<4));for(const b of color.slice(0,10))add(b[0]);}if(carrierEvents){const carrier=buckets.filter(b=>!b[0].final_slots.some(t=>goals.includes(Number(t.id))));carrier.sort((a,b)=>Number(conflict(b[0].final_slots))-Number(conflict(a[0].final_slots))||score(a[0])-score(b[0]));for(const b of carrier.slice(0,6))add(b[0]);}for(let i=0;i<3&&out.length<mixedPrefixLimit;i++)for(const b of buckets){add(b[i]);if(out.length===mixedPrefixLimit)break;}
 stats.partialCount=out.length;stats.elapsedMs=Date.now()-started;return {prefixes:out,diagnostics:stats};
 }finally{restore(original);}
}
// Replan a native purple suffix from a color-bearing in-run state. Native
// actions are suggestions only: retaining a color changes the wash stream.
// Recompute every action/counter on the original WASM and replay the whole
// joined route before exporting it. No historical anchors are accepted.
function replan({desiredIds,talents,getState,setState,washMulti,exchangeTalent,guard,nativeSearch,applyPrefix,prefixes=[],initialBest=Infinity,horizon=4500,timeBudgetMs=15000,maxCalls=8}){
 const original=clone(getState()),base={...clone(original),bag_pills:Math.max(100000,Number(original.bag_pills)||0),has_bag_pills:true},goals=desiredIds.map(Number),goal=new Set(goals),purple=goals.filter(id=>Number(talents[id]?.pinzhi)===4),colors=goals.filter(id=>!purple.includes(id)),started=Date.now();
 const diagnostics={calls:0,raw:0,verified:0,partial:0,failed:0,intervalHits:0,attempts:[]},out=[],seen=new Set(),names=new Map();let cap=initialBest;
 for(const [id,t] of Object.entries(talents)){const a=names.get(t.name)||[];a.push(Number(id));names.set(t.name,a);}
 const restore=s=>{if(!setState(clone(s))||!guard.statesEqual(getState(),s))throw Error('혼합 재계획 원본 상태 복원 실패');};
 const idFor=(a,k)=>{const v=a[k+'_id']??a[k];if(v==null)return null;if(Number.isSafeInteger(Number(v))&&talents[Number(v)])return Number(v);const n=names.get(v);return n?.length===1?n[0]:null;};
 const alive=()=>Date.now()-started<timeBudgetMs;
 if(goals.length!==4||!colors.length||!purple.length||typeof applyPrefix!=='function')return {prefixes:[],routes:[],diagnostics:{skipped:'not-mixed'}};
 const eligible=prefixes.filter(r=>r.native_verified===true&&r.pills<=cap&&colors.some(id=>r.final_slots.some(t=>Number(t.id)===id))&&purple.some(id=>r.final_slots.some(t=>Number(t.id)===id))&&!goals.every(id=>r.final_slots.some(t=>Number(t.id)===id)));
 const buckets=new Map();for(const r of eligible){const ids=goals.filter(id=>r.final_slots.some(t=>Number(t.id)===id)),key=ids.join(',');const a=buckets.get(key)||[];a.push(r);buckets.set(key,a);}
 const lists=[...buckets.values()].map(a=>a.sort((x,y)=>x.pills-y.pills)).sort((a,b)=>goals.filter(id=>b[0].final_slots.some(t=>Number(t.id)===id)).length-goals.filter(id=>a[0].final_slots.some(t=>Number(t.id)===id)).length);const ordered=[];for(let i=0;lists.some(a=>i<a.length);i++)for(const a of lists)if(a[i])ordered.push(a[i]);
 function attempt(prefix,pad,all){
  if(!applyPrefix({prefix,base,talents,getState,setState,washMulti,exchangeTalent}))return;
  let s=getState(),actions=clone(prefix.actions),keep=new Set(s.talents.filter(t=>goal.has(Number(t.id))).map(t=>Number(t.id)));
  const w=()=>Number(s.total_wash)-Number(base.total_wash),cost=()=>Number(s.total_pills)-Number(base.total_pills);
  const step=(kind,extra={})=>actions.push({kind,wash_no:w(),pills_after:cost(),...extra});
  const lock=(id,value)=>{const t=s.talents.find(t=>Number(t.id)===id);if(!t)return false;if(!!t.locked===value)return true;if(!setState({...s,talents:s.talents.map(t=>Number(t.id)===id?{...t,locked:value}:t)}))return false;s=getState();step(value?'lock':'unlock',{talent_id:id});return true;};
  const open=z=>{const d=z-Number(s.zizhi);if(!Number.isInteger(d)||d<0||z>154)return false;if(!d)return true;if(!setState({...s,zizhi:z,str_gift:Number(s.str_gift||0)+100*d,con_gift:Number(s.con_gift||0)+100*d}))return false;s=getState();step('open_slot',{note:'자질 '+z});return true;};
  if(keep.size>=s.zizhi-150&&!open(154))return;
  for(const t of s.talents.slice())if(!lock(Number(t.id),keep.has(Number(t.id))))return;
  const branch=clone(s),prelude=clone(actions),missing=purple.filter(id=>!keep.has(id)),requested=all?purple:missing;
  if(!requested.length)return;const minUnit=({150:1,151:1,152:2,153:3,154:5})[s.zizhi]+(keep.size?2*keep.size-1:0),remaining=Math.min(horizon-w(),Math.floor((cap-cost())/minUnit));if(remaining<=0)return;
  const diag={goals:keep.size,pad,all,horizon:remaining};diagnostics.attempts.push(diag);diagnostics.calls++;let result;
  try{result=guard.run({getState,setState,search:nativeSearch},{desired_ids:requested,max_pad:pad,horizon:remaining,top_n:4});}catch(e){if(/복원|restore/i.test(String(e.message)))throw e;diagnostics.failed++;return;}
  diag.raw=(result.routes||[]).length;
  function record(){const ids=s.talents.map(t=>Number(t.id)),h=goals.filter(id=>ids.includes(id)).length;if(h<=keep.size||!Array.from(keep).every(id=>ids.includes(id))||cost()>cap||w()>horizon)return;const r={actions:clone(actions),pills:cost(),washes:w(),exchanges:Number(s.exchange_count)-Number(base.exchange_count),final_slots:clone(s.talents),native_verified:true,partial:h<goals.length};const key=JSON.stringify([r.actions,r.final_slots]);if(seen.has(key))return;const saved=clone(s);if(!applyPrefix({prefix:r,base,talents,getState,setState,washMulti,exchangeTalent})||!guard.statesEqual(getState(),saved)){restore(saved);s=getState();return;}s=getState();seen.add(key);out.push(r);if(h===goals.length){cap=Math.min(cap,r.pills);diagnostics.verified++;}else diagnostics.partial++;}
  for(const raw of result.routes||[]){if(!alive())break;diagnostics.raw++;restore(branch);s=getState();actions=clone(prelude);let good=true;
   for(const a of raw.actions||[]){if(!alive()){good=false;break;}const delta=Number(a.wash_no)-Number(s.total_wash);if(!Number.isSafeInteger(delta)||delta<0){good=false;break;}
    if(delta){const locks=s.talents.filter(t=>t.locked);if(locks.length>=s.zizhi-150){for(const t of locks)if(!goal.has(Number(t.id))&&!lock(Number(t.id),false)){good=false;break;}if(s.talents.filter(t=>t.locked).length>=s.zizhi-150&&!open(154)){good=false;break;}}
     const unit=({150:1,151:1,152:2,153:3,154:5})[s.zizhi]+(s.talents.filter(t=>t.locked).length?2*s.talents.filter(t=>t.locked).length-1:0);if(!good||cost()+delta*unit>cap||w()+delta>horizon){good=false;break;}
     const before=clone(s),savedActions=clone(actions),rows=washMulti(delta);if(rows.length!==delta){good=false;break;}const end=clone(getState()),events=[],groups=new Set();
     for(let j=0;j<rows.length-1;j++){const ids=(rows[j].talents||[]).map(t=>Number(t.id));if(![...keep].every(id=>ids.includes(id)))continue;const acquired=goals.filter(id=>ids.includes(id));if(acquired.length<=keep.size)continue;const key=acquired.join(',')+':'+Math.floor(j/24);if(groups.has(key))continue;groups.add(key);events.push(j+1);if(acquired.length===goals.length||events.length>=6)break;}
     for(const at of events){if(!alive())break;restore(before);s=getState();actions=clone(savedActions);if(washMulti(at).length!==at)continue;s=getState();if(Number(s.total_wash)!==Number(rows[at-1].wash_no)||Number(s.total_pills)!==Number(rows[at-1].total_pills)||!guard.statesEqual(s.talents,rows[at-1].talents))continue;step('wash_to');record();diagnostics.intervalHits++;}
     restore(end);s=getState();actions=clone(savedActions);step('wash_to');}
    if(a.kind==='open_slot'){const z=Number(String(a.note||'').match(/15[1-4]/)?.[0]);if(!open(Math.max(s.zizhi,z))){good=false;break;}}
    else if(['lock','keep','unlock'].includes(a.kind)){const id=idFor(a,'talent');if(a.kind==='unlock'&&keep.has(id))continue;if(a.kind==='unlock'&&!s.talents.some(t=>Number(t.id)===id))continue;if(!lock(id,a.kind!=='unlock')){good=false;break;}}
    else if(a.kind==='exchange'){const from=idFor(a,'from'),to=idFor(a,'to'),i=s.talents.findIndex(t=>Number(t.id)===from);if(i<0||to==null){good=false;break;}const ret=exchangeTalent(i);if(!ret||ret.error||![String(to),talents[to]?.name].includes(String(ret.exchanged_to))){good=false;break;}s=getState();step('exchange',{from_id:from,to_id:to,from_index:i});}
    else if(!['wash_to','wash_until','skip'].includes(a.kind)){good=false;break;}
    if(cost()>cap||w()>horizon){good=false;break;}
    if(goals.every(id=>s.talents.some(t=>Number(t.id)===id))){record();break;}if(goals.filter(id=>s.talents.some(t=>Number(t.id)===id)).length>keep.size)record();
   }
   if(good){const end=Number(branch.total_wash)+Number(raw.washes),delta=end-Number(s.total_wash),unit=({150:1,151:1,152:2,153:3,154:5})[s.zizhi]+(s.talents.filter(t=>t.locked).length?2*s.talents.filter(t=>t.locked).length-1:0);if(Number.isSafeInteger(delta)&&delta>0&&cost()+delta*unit<=cap&&w()+delta<=horizon&&s.talents.filter(t=>t.locked).length<s.zizhi-150&&washMulti(delta).length===delta){s=getState();step('wash_to');}record();}else diagnostics.failed++;
  }
 }
 try{outer:for(const pad of [0,5])for(const p of ordered)for(const all of [true,false]){if(diagnostics.calls>=maxCalls||!alive())break outer;attempt(p,pad,all);}
  const routes=out.filter(r=>!r.partial).sort((a,b)=>a.pills-b.pills||a.washes-b.washes);const partials=out.filter(r=>r.partial).sort((a,b)=>goals.filter(id=>b.final_slots.some(t=>Number(t.id)===id)).length-goals.filter(id=>a.final_slots.some(t=>Number(t.id)===id)).length||a.pills-b.pills);return {routes,prefixes:partials.slice(0,8),diagnostics:{...diagnostics,elapsedMs:Date.now()-started}};
 }finally{restore(original);}
}
root.YYMixedNativePrefix={generate,replan};if(typeof module!=='undefined')module.exports=root.YYMixedNativePrefix;
})(typeof self!=='undefined'?self:globalThis);
