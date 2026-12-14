/* Bounded, native pure-purple relay portfolio. Every published path is
 * replayed in full original WASM state. No private fixtures or fixed route. */
(function(root){'use strict';
// Generate distinct lock configurations without requiring the protected
// relay set to remain locked forever. A lower-family carrier may be more
// useful than a retained divine or goal for the next native wash stream.
function relayMasks(slots,protectedIds,heldIds,grade){
 const out=[],seen=new Set(),all=slots.map(t=>Number(t.id)),p=[...new Set(protectedIds)],h=[...new Set(heldIds)];
 const add=a=>{const v=[...new Set(a.map(Number))].filter(id=>all.includes(id)).sort((a,b)=>a-b),k=v.join(',');if(v.length<=3&&!seen.has(k)){seen.add(k);out.push(v);}};
 add(p);add(h);add(slots.filter(t=>t.locked).map(t=>t.id));
 // Keep each one-release branch available before trying extra fillers.
 const release=p.map(id=>p.filter(x=>x!==id));for(const m of release)add(m);
 // Compare each surviving lock set with each currently observed filler.
 // No predicted future talent is used as a lock.
 for(const t of slots){const id=Number(t.id);if(!p.includes(id))add(p.concat(id));}
 for(const m of release)for(const t of slots){const id=Number(t.id);if(!m.includes(id)&&!p.includes(id))add(m.concat(id));}
 for(const t of slots){const id=Number(t.id);if(grade(id)===4&&!p.includes(id))for(const u of slots){const v=Number(u.id);if(v!==id&&!p.includes(v)&&grade(v)<4)add(p.concat(id,v));}}
 // All four slots are known: enumerate every remaining legal subset as a
 // final fallback. At most 15 paid configurations, so no combinatorial blowup.
 for(let mask=0;mask<(1<<all.length);mask++)add(all.filter((_,i)=>mask&(1<<i)));
 return out;
}

// Bounded FIFO within each group and round-robin between groups.
// Capacity counts *pending* jobs, not all jobs ever generated.
function makeFairJobs(limit=2400,perGroup=24){
 const groups=new Map();let size=0,accepted=0,rejected=0;
 return {push(group,job){const a=groups.get(group)||[];if(size>=limit||a.length>=perGroup){rejected++;return false;}a.push(job);groups.set(group,a);size++;accepted++;return true;},
  take(){const first=groups.entries().next();if(first.done)return null;const [g,a]=first.value,item=a.shift();groups.delete(g);if(a.length)groups.set(g,a);size--;return item;},
  get size(){return size;},get accepted(){return accepted;},get rejected(){return rejected;}};
}

// Round-robin across actual observed wash bands, not a fixture-specific
// milestone. Each band receives one candidate before any receives a second.
function stratify(nodes,wash,startW,width=80){
 const groups=new Map();for(const n of nodes){const k=Math.floor((wash(n.s)-startW)/width);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(n);}
 const bins=[...groups.entries()].sort((a,b)=>a[0]-b[0]).map(x=>x[1]),out=[];
 for(let i=0;bins.some(b=>i<b.length);i++)for(const b of bins)if(i<b.length)out.push(b[i]);return out;
}
// Round-robin natural purple-event neighborhoods, then ordinary time bands.
// A nearby gold event is a hint only: locking can shift the actual RNG
// stream, so the selected state must still be simulated by native WASM.
function prioritizeCarrierOrigins(nodes,wash,startW,goldWashes,width=80,window=20){
 const events=[...new Set(goldWashes)].sort((a,b)=>a-b),bins=new Map(),rest=[];
 for(const n of nodes){const w=wash(n.s),next=events.find(g=>g>=w&&g-w<=window);
  if(next==null){rest.push(n);continue;}if(!bins.has(next))bins.set(next,[]);bins.get(next).push(n);}
 const groups=[...bins.values()].map(a=>a.sort((x,y)=>wash(y.s)-wash(x.s))),out=[];
 for(let i=0;groups.some(g=>i<g.length);i++)for(const g of groups)if(i<g.length)out.push(g[i]);
 return out.concat(stratify(rest,wash,startW,width));
}
// Different lock sets and ordered lower-carrier families can lead to
// different RNG branches even when the displayed goal count is identical.
// Bucket only for scheduling; exact full-state identity remains the dedup key.
function relayProfile(state,held,protectedIds,grade,family,wash,startW,exchanges,bandWidth=40){
 const slots=state.talents.map(t=>[Number(t.id),family(t.id),grade(t.id),!!t.locked]);
 return JSON.stringify([held,protectedIds,state.zizhi,Math.floor((wash(state)-startW)/bandWidth),
  Math.min(12,Math.floor(exchanges/2)),slots]);
}
// Limit memory while retaining separate time/lock/goal bands. Dropped
// states may reenter if independently observed later.
function trimBuckets(buckets,limit,onDrop,rank){
 for(const [k,rows] of buckets)if(!rows.length)buckets.delete(k);
 if(buckets.size<=limit)return;
 const excess=buckets.size-limit;
 const ordered=[...buckets.entries()].sort((a,b)=>rank(b[1][0])-rank(a[1][0]));
 for(const [k,rows] of ordered.slice(0,excess)){buckets.delete(k);for(const row of rows)onDrop(row);}
}
// Interleave subset sizes and actual native pad settings. A smaller
// prefix is not always a cheaper final path, and equal talent sets at
// different pad values can lead to distinct continuation RNG states.
function prefixSchedule(sets,enabled){
 if(!enabled)return sets.map(targets=>({targets,pad:0}));
 const bins=new Map();for(const targets of sets){const k=targets.length;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(targets);}
 const sizes=[...bins.keys()].sort((a,b)=>a-b),ordered=[];
 for(let i=0;sizes.some(k=>i<bins.get(k).length);i++)for(const k of sizes)if(i<bins.get(k).length)ordered.push(bins.get(k)[i]);
 const out=[],seen=new Set();const add=(targets,pad)=>{const k=targets.join(',')+':'+pad;if(!seen.has(k)){seen.add(k);out.push({targets,pad});}};
 // Try the first member of each size with both offsets before spending
 // the whole native budget on one subset size or one offset.
 for(let i=0;i<ordered.length;i++){add(ordered[i],0);if(i<sizes.length)add(ordered[i],5);}
 for(const pad of [5,10,20])for(const targets of ordered)add(targets,pad);
 return out;
}
// Natural purple carriers are valid even before their first exchange.
function previewQuality(items,missing){
 const wanted=new Set(missing.map(Number)),first=new Map();
 for(const [i,item] of (items||[]).entries()){const id=Number(item?.id??item);if(wanted.has(id)&&!first.has(id))first.set(id,i);}
 return {coverage:first.size,arrival:[...first.values()].reduce((sum,i)=>sum+i+1,0)};
}
// Score the actual visible exchange window, not merely the first arrival
// of each individual goal. A short window is a ranking hint, never a proof
// that the required conflicts can be created or that the draws survive locks.
function previewWindowQuality(items,missing,width=12){
 const wanted=new Set(missing.map(Number)),seq=(items||[]).map(t=>Number(t?.id??t));
 let coverage=0,span=Infinity,start=Infinity;
 for(let i=0;i<seq.length;i++){
  const found=new Set();for(let j=i;j<Math.min(seq.length,i+width);j++){
   if(wanted.has(seq[j]))found.add(seq[j]);
   const length=j-i+1;
   if(found.size>coverage||found.size===coverage&&(length<span||length===span&&i<start)){
    coverage=found.size;span=length;start=i;
   }
  }
 }
 return {coverage,span:Number.isFinite(span)?span:0,start:Number.isFinite(start)?start:0};
}
// Diverse initialized streams for scheduling only. Identical luck seeds
// can produce different eligible previews under different actual slots;
// never merge their states or treat their outcomes as equivalent.
function stratifySeeds(nodes,limit=64){
 const groups=new Map();for(const n of nodes){const k=String(n.s.luck_seed)+':'+String(n.s.zizhi);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(n);}
 const buckets=[...groups.values()],out=[];
 for(let i=0;out.length<limit&&buckets.some(b=>i<b.length);i++)for(const b of buckets){if(i<b.length)out.push(b[i]);if(out.length>=limit)break;}
 return out;
}
// Future carrier families are ranking hints only. Every actual wash and
// exchange still executes the original native transition function.
function upcomingFamilies(items,family,grade,max=6){
 const out=new Map();for(const [i,t] of (items||[]).slice(0,max).entries()){const id=Number(t?.id??t);if(grade(id)!==4)continue;const f=family(id);if(!out.has(f))out.set(f,max-i);}return out;
}
function carrierEvent(row,before,grade){
 const added=row.talents.filter(t=>grade(t.id)===4&&!before.has(Number(t.id))).map(t=>Number(t.id));
 return added.length?'c:'+added.join(','):'';
}
// Per-run exact-state observation cache. It never predicts RNG: all rows
// and checkpoints originate in a native batch and each checkpoint is
// independently compared with its observed slot order and counters.
// Store only complete batches. LRU bound includes checkpoint snapshots.
function makeNativeWashScanner({getState,setState,washMulti,key,alive,stats,maxBytes=4*1024*1024,retainBatchEnd=false,checkpointStride=0}){
 const cp=x=>JSON.parse(JSON.stringify(x)),entries=new Map();let used=0;
 const budget=Math.max(0,Number(maxBytes)||0);
 const bytes=x=>JSON.stringify(x).length*2;
 const drop=(sig)=>{const e=entries.get(sig);if(!e)return;used-=e.bytes;entries.delete(sig);stats.scanCacheEvictions++;};
 const trim=()=>{while(used>budget&&entries.size)drop(entries.keys().next().value);stats.scanCacheBytes=used;};
 const touch=(sig,e)=>{entries.delete(sig);entries.set(sig,e);};
 const apply=(s,expected=key(s))=>{if(!setState(cp(s)))return null;const actual=getState();return key(actual)===expected?actual:null;};
 const matches=(s,row)=>Number(s.total_wash)===Number(row.wash_no)&&Number(s.total_pills)===Number(row.total_pills)&&key(s.talents)===key(row.talents);
 const saveCheckpoint=(sig,e,i,s)=>{
  if(entries.get(sig)!==e||e.points.has(i))return;
  const snapshot=cp(s),size=bytes(snapshot)+32;
  if(e.bytes+size>budget)return;
  e.points.set(i,snapshot);e.bytes+=size;used+=size;touch(sig,e);trim();
 };
 function observe(start,count,predicate){
  observe.lastComplete=false;
  if(!alive()||!Number.isSafeInteger(count)||count<1)return [];
  const sig=key(start);if(!apply(start,sig))return [];
  const prior=entries.get(sig);let e=null,rows,endSnapshot=null;const observedPoints=new Map();
  if(prior&&prior.rows.length>=count){
   e=prior;touch(sig,e);rows=e.rows.slice(0,count);stats.scanCacheHits++;stats.scanCachedWashes+=count;
  }else{
   stats.scans++;let prefixRows=[],extra=count;
   // Reuse a fully observed shorter prefix only if its exact end state
   // was recorded from the same native batch and restores byte-for-byte.
   if(retainBatchEnd&&prior&&prior.rows.length<count&&prior.points.has(prior.rows.length-1)){
    const end=prior.points.get(prior.rows.length-1);
    const actual=apply(end);if(!actual||!matches(actual,prior.rows[prior.rows.length-1]))throw Error('자맥 캐시 상태 복원 실패');
    prefixRows=prior.rows;extra=count-prefixRows.length;stats.scanCacheHits++;stats.scanCachedWashes+=prefixRows.length;
   }
   let fresh=[];
   const stride=Number(checkpointStride)>0?Math.max(16,Math.floor(Number(checkpointStride))):0;
   // Native snapshots at sparse boundaries avoid replaying long empty
   // prefixes. Do not infer unreported counters from a wash-result row.
   if(stride&&extra>=stride*2){
    for(let i=0;i<extra;){if(!alive())break;const n=Math.min(stride,extra-i),chunk=washMulti(n);
     if(!Array.isArray(chunk))throw Error('자맥 일괄 세수 결과 형식 불일치');fresh.push(...chunk);i+=chunk.length;
     if(chunk.length!==n)break;const point=cp(getState());if(!matches(point,chunk[chunk.length-1]))throw Error('자맥 일괄 세수 종료 상태 불일치');
     observedPoints.set(prefixRows.length+i-1,point);
    }
   }else{fresh=washMulti(extra);if(!Array.isArray(fresh))throw Error('자맥 일괄 세수 결과 형식 불일치');}
   stats.washes+=fresh.length;
   rows=prefixRows.concat(fresh);
   if(retainBatchEnd&&rows.length===count){endSnapshot=cp(getState());if(!matches(endSnapshot,rows[count-1]))throw Error('자맥 일괄 세수 종료 상태 불일치');}
   if(rows.length===count&&budget>0){
    const observed=cp(rows),size=bytes(observed)+sig.length*2+128;
    if(size<=budget){const oldPoints=prefixRows.length?[...prior.points]:[];if(prior)drop(sig);e={rows:observed,points:new Map(),bytes:size};entries.set(sig,e);used+=size;trim();rows=e.rows;
     if(endSnapshot)saveCheckpoint(sig,e,count-1,endSnapshot);
     for(const [i,point] of oldPoints)saveCheckpoint(sig,e,i,point);
     for(const [i,point] of observedPoints)saveCheckpoint(sig,e,i,point);
    }
   }
  }
  const hits=[];let inspected=0;for(let i=0;i<rows.length;i++){if(!alive())break;inspected++;if(predicate(rows[i],i,rows))hits.push(i);}
  const allObserved=rows.length===count&&inspected===rows.length;
  if(!hits.length){observe.lastComplete=allObserved;return [];}
  if(!apply(start,sig))throw Error('자맥 일괄 세수 시작 상태 복원 실패');
  let prev=0;const out=[];
  for(const i of hits){
   if(!alive())break;
   const cached=e?.points.get(i)||observedPoints.get(i)||(i===rows.length-1?endSnapshot:null);let s;
   if(cached){s=apply(cached);if(!s)throw Error('자맥 캐시 상태 복원 실패');stats.scanCheckpointHits++;}
   else{
    // Jump only to an actual native checkpoint between the last
    // reconstructed row and this hit. No counter or RNG synthesis.
    let nearest=-1,point=null;
    if(checkpointStride>0){for(const [j,state] of observedPoints)if(j>=prev&&j<i&&j>nearest){nearest=j;point=state;}
     if(e)for(const [j,state] of e.points)if(j>=prev&&j<i&&j>nearest){nearest=j;point=state;}}
    if(point){const actual=apply(point);if(!actual||!matches(actual,rows[nearest]))throw Error('자맥 캐시 상태 복원 실패');prev=nearest+1;stats.scanCheckpointHits++;}
    const delta=i+1-prev,rebuilt=washMulti(delta);if(!Array.isArray(rebuilt)||rebuilt.length!==delta)break;
    stats.reconstructed+=delta;s=getState();
   }
   if(!matches(s,rows[i]))throw Error('자맥 일괄 세수 재생 불일치');
   prev=i+1;if(e&&!cached)saveCheckpoint(sig,e,i,s);
   out.push(cp(s));
  }
  observe.lastComplete=allObserved&&out.length===hits.length;
  return out;
 }
 observe.lastComplete=false;return observe;
}
async function run({desiredIds,talents,aptitudes,getState,setState,washMulti,exchangeTalent,guard,nativeSearch=null,prefixBudgetMs=undefined,maxPrefixCalls=12,prefixPadPortfolio=false,maxTailCalls=8,tailBudgetMs=undefined,scanCacheBytes=4*1024*1024,prioritizeGold=true,relayFrontier=true,tailMissingFirst=false,relayMilestoneBudgetMs=0,deepTerminalRelay=false,diverseCarrierBeam=false,alternatePrecursor=false,terminalPortfolioBudgetMs=0,naturalCarrierEvents=false,retainBatchEnd=false,checkpointStride=0,luckPreview=null,seedQualityBudgetMs=0,seedBurst=false,seedGuided=false,seedDiversity=false,seedScreen=false,firstLadderShare=.35,stagedCarrierLadder=false,lazyCarrierLadder=false,fairCarrierLadder=false,focusShare=.15,onMilestoneCandidate=null,graphPrefixes=[],importTailLimit=8,importTailFraction=.45,horizon=4500,initialBest=Infinity,timeBudgetMs=30000,onVerifiedCandidate=null,progress=()=>{}}={}){
 const ids=(desiredIds||[]).map(Number),grades=Object.create(null),types=Object.create(null);
 for(const [id,t] of Object.entries(talents||{})){grades[id]=Number(t?.pinzhi);types[id]=Number(t?.type);}
 const grade=id=>grades[id]??NaN,family=id=>types[id]??NaN;
 if(!ids.length||ids.length>4||new Set(ids).size!==ids.length||!ids.every(id=>grade(id)===4))return {routes:[],diagnostics:{unsupportedShape:true}};
 const cp=x=>JSON.parse(JSON.stringify(x)),key=guard.canonicalJson,original=cp(getState()),base={...cp(original),bag_pills:Math.max(100000,Number(original.bag_pills)||0),has_bag_pills:true},startW=Number(base.total_wash),startC=Number(base.total_pills),endW=startW+horizon;
 const goal=new Set(ids),families=new Map();for(const [id,t] of Object.entries(talents))if(Number(t.pinzhi)===4){if(!families.has(Number(t.type)))families.set(Number(t.type),[]);families.get(Number(t.type)).push(Number(id));}
 const shared=new Set([...families].filter(([,v])=>v.length>1).map(([k])=>k));
 const relevant=new Set(Object.values(talents).flatMap(t=>Array.isArray(t.limits?.par_limit)?[String(t.limits.par_limit[0])]:[]));
 const project=s=>({...cp(s),global_vars:Object.fromEntries(Object.entries(s.global_vars||{}).filter(([k])=>relevant.has(k)))});
 const compact=project(base);
 const deadline=Date.now()+Math.max(1,timeBudgetMs);let phaseDeadline=Infinity;const alive=()=>Date.now()<Math.min(deadline,phaseDeadline);
 let cap=Number.isFinite(initialBest)?startC+Math.max(0,Number(initialBest)):startC+Math.min(24000,horizon*10),best=null;
 const stats={expanded:0,generated:0,scans:0,washes:0,reconstructed:0,exchangeCalls:0,exchangeHits:0,sameId:0,chains:0,fullLockChains:0,fullReplayRejected:0,terminalScans:0,carrierProbes:0,delayProbes:0,prefixCalls:0,prefixAnchors:0,prefixRejected:0,prefixErrors:0,prefixMs:0,prefixSets:[],prefixPads:[],nativeFinalSlotMismatch:0,nativeFinalSlotMismatchKinds:{},nativeLockMetadataCorrected:0,absoluteCostReplays:0,prefixRawRoutes:0,prefixAffordableRoutes:0,replayAttemptRejectReasons:{},tailCalls:0,tailAnchors:0,tailRejected:0,tailErrors:0,tailMs:0,tailMissingCalls:0,tailMissingAccepted:0,evictedStates:0,firstCarrierBands:[],goldNeighborhoods:0,relayExpansions:0,relayMilestoneExpanded:0,relayMilestoneScans:0,relayMilestoneGenerated:0,diverseBucketsTrimmed:0,alternatePrecursorHits:0,naturalCarrierHits:0,naturalCarrierQueued:0,seedPoolGenerated:0,seedPreviewed:0,seedPreviewCoverage:0,seedTailCalls:0,seedTailAccepted:0,seedBurstExpanded:0,seedBurstGenerated:0,seedBurstComplete:0,seedGuidedPreviews:0,seedGuidedLowerHits:0,seedUniquePreviewed:0,terminalPortfolioGenerated:0,terminalPortfolioExpanded:0,terminalPortfolioScans:0,terminalPortfolioGroups:0,terminalRelayProbes:0,terminalRelayStates:0,terminalRelayVerified:0,checkpointVerified:0,checkpointRejected:0,goalMilestoneCosts:{},relayMilestoneCosts:{},scanCacheHits:0,scanCachedWashes:0,scanCheckpointHits:0,scanCacheEvictions:0,scanCacheBytes:0};
 const restore=s=>{if(!setState(cp(s))||key(getState())!==key(s))throw Error('순수 자맥 원본 상태 복원 실패');};
 const held=s=>ids.filter(id=>s.talents.some(t=>Number(t.id)===id));
 const protect=s=>s.talents.filter(t=>goal.has(Number(t.id))||grade(t.id)===4&&shared.has(family(t.id))).map(t=>Number(t.id));
 const complete=s=>held(s).length===ids.length;
 const positions=s=>s.talents.map((t,i)=>grade(t.id)===4&&s.talents.some((u,j)=>j!==i&&family(u.id)===family(t.id)&&(grade(u.id)===4||j<i))?i:-1).filter(i=>i>=0);
 const cost=s=>Number(s.total_pills),wash=s=>Number(s.total_wash),name=id=>talents[id]?.name||String(id);
 const action=(s,kind,extra={})=>({kind,wash_no:wash(s)-startW,pills_after:cost(s)-startC,...extra});
 function configure(node,keep,z=node.s.zizhi){let s=cp(node.s),a=node.actions.slice();if(z>s.zizhi){const d=z-s.zizhi;s={...s,zizhi:z,str_gift:Number(s.str_gift||0)+100*d,con_gift:Number(s.con_gift||0)+100*d};a.push(action(s,'open_slot',{note:'자질 '+z}));}const want=new Set(keep);for(const t of s.talents)if(t.locked&&!want.has(Number(t.id)))a.push(action(s,'unlock',{talent_id:Number(t.id),talent:name(t.id)}));for(const t of s.talents)if(!t.locked&&want.has(Number(t.id)))a.push(action(s,'lock',{talent_id:Number(t.id),talent:name(t.id)}));s.talents=s.talents.map(t=>({...t,locked:want.has(Number(t.id))}));return {s,actions:a};}
 function replayState(node){const live=cp(getState());try{restore(base);for(const a of node.actions){let s=getState(),target=startW+a.wash_no,n=target-wash(s);if(n<0)return false;if(n){const rows=washMulti(n);if(rows.length!==n)return false;s=getState();}if(a.kind==='open_slot'){const z=Number(a.note.match(/15[1-4]/)?.[0]),d=z-s.zizhi;if(d<0||!setState({...s,zizhi:z,str_gift:Number(s.str_gift||0)+100*d,con_gift:Number(s.con_gift||0)+100*d}))return false;}else if(a.kind==='lock'||a.kind==='unlock'){if(!s.talents.some(t=>Number(t.id)===a.talent_id)||!setState({...s,talents:s.talents.map(t=>Number(t.id)===a.talent_id?{...t,locked:a.kind==='lock'}:t)}))return false;}else if(a.kind==='exchange'){if(Number(s.talents[a.from_index]?.id)!==a.from_id)return false;const ret=exchangeTalent(a.from_index),after=getState();if(!ret||ret.error||key(s)===key(after)||![name(a.to_id),String(a.to_id)].includes(String(ret.exchanged_to))||!after.talents.some(t=>Number(t.id)===a.to_id))return false;}else if(a.kind!=='wash_to')return false;if(wash(getState())!==target||cost(getState())-startC!==a.pills_after)return false;}
 const s=getState();if(cost(s)!==cost(node.s)||wash(s)!==wash(node.s)||key(project(s))!==key(project(node.s)))return false;
 return cp(s);
 }finally{restore(live);}}
 function replay(node){const s=replayState(node);if(!s||!complete(s))return false;return {order_ids:ids,actions:node.actions,final_slots:cp(s.talents),pills:cost(s)-startC,washes:wash(s)-startW,exchanges:node.actions.filter(a=>a.kind==='exchange').length,pad:0,native_verified:true,optimal:cost(s)===startC,strategy:'원본 WASM 자맥 연쇄 치환 보완'};}
 function finish(n){if(!complete(n.s)||cost(n.s)>cap||best&&(cost(n.s)>startC+best.pills||cost(n.s)===startC+best.pills&&wash(n.s)-startW>=best.washes))return;const route=replay(n);if(!route){stats.fullReplayRejected++;return;}best=route;cap=startC+route.pills;if(onVerifiedCandidate)onVerifiedCandidate([cp(route)]);progress({phase:'pure-relay-candidate',bestPills:route.pills,...stats});}
 const queues=new Map(),seen=new Set(),scanned=new Map(),closed=new Map(),relayPool=new Map(),relayExpanded=new Set(),naturalPool=new Map(),seedPool=new Map();let seedPoolActive=seedQualityBudgetMs>0;let serial=0,turn=0,relayTurn=0,relayPoolActive=relayMilestoneBudgetMs>0;const terminalRelaySeen=new Set();const emittedMilestones=new Map();const terminalPool=new Map(),terminalVisited=new Set();
 const screenedSeeds=new Map(),screenedKeys=new Set();let screeningMs=0;
 const screenRank=n=> -1800*n.screen.coverage+65*n.screen.span+12*n.screen.start+n.c*.15-100*n.h;
 function screenSeed(entry,sk){
  if(!seedScreen||!seedPoolActive||typeof luckPreview!=='function'||screenedKeys.size>=1024||screenedKeys.has(sk)||screeningMs>timeBudgetMs*.035||!alive())return;
  screenedKeys.add(sk);const started=Date.now(),live=cp(getState());
  try{restore(entry.s);const before=key(getState()),r=luckPreview(24);if(key(getState())!==before)throw Error('원본 치환열 미리보기 상태 복원 실패');
   if(r?.inited!==true||!Array.isArray(r.items))return;
   const screen=previewWindowQuality(r.items,ids.filter(id=>!held(entry.s).includes(id)));if(!screen.coverage)return;
   screenedSeeds.set(sk,{...entry,screen});
   if(screenedSeeds.size>128){const worst=[...screenedSeeds.entries()].reduce((a,b)=>screenRank(a[1])>screenRank(b[1])?a:b);screenedSeeds.delete(worst[0]);}
  }finally{restore(live);screeningMs+=Date.now()-started;stats.seedScreened=screenedKeys.size;stats.seedScreenRetained=screenedSeeds.size;stats.seedScreenMs=screeningMs;}
 }

 function add(n){if(cost(n.s)>cap||wash(n.s)>endW)return;if(complete(n.s)){finish(n);return;}const sig=key(n.s);if(seen.has(sig))return;seen.add(sig);const h=held(n.s),p=protect(n.s),ex=n.actions.filter(a=>a.kind==='exchange').length;
 const c=cost(n.s)-startC;
 const improvements=[];for(const [label,obj,count] of [['goal',stats.goalMilestoneCosts,h.length],['relay',stats.relayMilestoneCosts,p.length]]){
 if(count<=0)continue;const improved=c<(obj[count]??Infinity);if(improved)obj[count]=c;
 if(count<3)continue;
 const bucket=diverseCarrierBeam?JSON.stringify([label,count,h,p,Math.floor((wash(n.s)-startW)/80),n.s.talents.map(t=>[Number(t.id),!!t.locked])]):label+':'+count;
 if(improved||diverseCarrierBeam&&emittedMilestones.size<48&&c<(emittedMilestones.get(bucket)??Infinity)){
  emittedMilestones.set(bucket,c);improvements.push({label,count,bucket});
 }
 }
 // Action-only checkpoints are optional and never include the seed or save.
 // A checkpoint is emitted only after independent native replay of the full
 // prefix; the next run can reconstruct its state from the private save.
 if(typeof onMilestoneCandidate==='function'&&improvements.length&&alive()){
  const verified=replayState(n);if(verified){stats.checkpointVerified++;for(const m of improvements)onMilestoneCandidate({kind:m.label,count:m.count,band:Math.floor((wash(n.s)-startW)/80),pills:c,washes:wash(n.s)-startW,exchanges:ex,actions:cp(n.actions),final_slots:cp(verified.talents),native_verified:true});}else stats.checkpointRejected++;
 }
 if(terminalPortfolioBudgetMs>0&&h.length>=Math.max(2,ids.length-1)&&!terminalVisited.has(sig)){
  // Keep independently generated exact states in memory, not a historical
  // route file. Same goal set can have distinct RNG/collision continuations.
  const mk=JSON.stringify([h,p,n.s.zizhi,Math.floor((wash(n.s)-startW)/60),n.s.talents.map(t=>[Number(t.id),!!t.locked])]);
  const a=terminalPool.get(mk)||[];
  if(!a.some(x=>x.sig===sig)){a.push({...n,sig,c:cost(n.s),h:h.length,p:p.length,ex,serial:serial++});a.sort((x,y)=>x.c-y.c||x.serial-y.serial);if(a.length>2)a.pop();terminalPool.set(mk,a);stats.terminalPortfolioGenerated++;}
  if(terminalPool.size>192)trimBuckets(terminalPool,160,()=>{},x=>x.c-1800*x.h-600*x.p);
 }
 if(deepTerminalRelay&&p.length===4&&positions(n.s).length&&stats.terminalRelayProbes<32)terminalRelay(n);
 const carrierIds=n.s.talents.filter(t=>grade(t.id)===4&&!p.includes(Number(t.id))).map(t=>Number(t.id));
 const profile=diverseCarrierBeam&&(h.length>=2||p.length>=2)?relayProfile(n.s,h,p,grade,family,wash,startW,ex):[h.join(','),p.join(','),n.s.zizhi,Math.floor((wash(n.s)-startW)/80),Math.min(12,Math.floor(ex/2)),carrierIds.join(',')].join(':');
 const q=queues.get(profile)||[],entry={...n,sig,c:cost(n.s),h:h.length,p:p.length,ex,serial:serial++};q.push(entry);q.sort((a,b)=>a.c-b.c||a.serial-b.serial);if(q.length>5){const dropped=q.pop();seen.delete(dropped.sig);stats.evictedStates++;}queues.set(profile,q);stats.generated++;if(diverseCarrierBeam&&queues.size>2400)trimBuckets(queues,2200,row=>{seen.delete(row.sig);stats.evictedStates++;stats.diverseBucketsTrimmed++;},row=>row.c-1400*row.h-700*row.p-160*Math.min(12,row.ex));
 // An actual initialized luck stream is a separate useful milestone,
 // even before the first target appears. Keep a bounded, diverse set of
 // independently generated carrier/lock states for native continuation.
 if(seedPoolActive&&n.s.luck_seed_inited&&n.s.talents.some(t=>grade(t.id)===4)&&typeof nativeSearch==='function'){
  const sk=JSON.stringify([n.s.luck_seed,n.s.zizhi,h,n.s.talents.map(t=>[Number(t.id),!!t.locked])]);
  screenSeed(entry,sk);
  const old=seedPool.get(sk);
  if(!old||entry.c<old.c){seedPool.set(sk,entry);stats.seedPoolGenerated++;}
  if(seedPool.size>320){const rank=x=>x.c-450*x.h-200*x.p;const ordered=[...seedPool.entries()].sort((a,b)=>rank(a[1])-rank(b[1]));
   if(seedDiversity){const survivors=new Set(stratifySeeds(ordered.map(([,v])=>v),256));for(const [k,v] of ordered)if(!survivors.has(v))seedPool.delete(k);}
   else for(const [k] of ordered.slice(-64))seedPool.delete(k);
  }
 }
 // Keep non-goal purple carriers in an independent bounded milestone beam.
 // Do not discard them simply because they have not reached any target yet.
 if(relayPoolActive&&naturalCarrierEvents&&ex===0&&carrierIds.length&&!relayExpanded.has(sig)){
  // One inexpensive natural carrier per ordered carrier/goal/time group.
  // Separate reservoir keeps early zero-goal discoveries from drowning
  // the established exchange frontier. Time bands are scheduling only.
  const nk=JSON.stringify([h,carrierIds,n.s.zizhi,Math.floor((wash(n.s)-startW)/60)]);
  const old=naturalPool.get(nk);
  if(!old||entry.c<old.c){naturalPool.set(nk,entry);stats.naturalCarrierQueued++;}
  if(naturalPool.size>192){const worst=[...naturalPool.entries()].reduce((a,b)=>a[1].c>b[1].c?a:b);naturalPool.delete(worst[0]);}
 }
 if(relayPoolActive&&ex>0&&n.s.talents.some(t=>grade(t.id)===4)&&!relayExpanded.has(sig)){
  const rp=[profile,n.s.talents.filter(t=>t.locked).map(t=>Number(t.id)).join(',')].join(':');
  const bucket=relayPool.get(rp)||[];if(!bucket.some(x=>x.sig===sig)){bucket.push(entry);bucket.sort((a,b)=>a.c-b.c||a.serial-b.serial);if(bucket.length>3)bucket.pop();relayPool.set(rp,bucket);stats.relayMilestoneGenerated++;}
  if(relayPool.size>1500){const worst=[...relayPool.entries()].reduce((a,b)=>a[1][0].c>b[1][0].c?a:b);relayPool.delete(worst[0]);}
 }
 }

 function take(){for(const [k,v] of queues)if(!v.length)queues.delete(k);const q=[...queues.values()].filter(x=>x.length);if(!q.length)return null;const phase=turn++%(relayFrontier?5:4);const rank=(n)=>phase===0?n.c:phase===1?n.c-1800*n.h-450*n.p:phase===2?n.c-900*n.h-650*n.p-180*Math.min(n.ex,20):phase===3?n.c-1200*n.h-300*n.p-240*Math.min(n.ex,20):n.c-250*n.h-350*n.p-500*Math.min(n.ex,12);if(phase===4){const relay=q.filter(a=>a[0].ex>0&&a[0].s.talents.some(t=>grade(t.id)===4&&!goal.has(Number(t.id))));if(relay.length){relay.sort((a,b)=>rank(a[0])-rank(b[0])||a[0].serial-b[0].serial);stats.relayExpansions++;return relay[0].shift();}}q.sort((a,b)=>rank(a[0])-rank(b[0])||a[0].serial-b[0].serial);return q[0].shift();}
 function exchangeOnce(n){const out=[];for(const i of positions(n.s)){if(!alive())break;if(!setState(n.s))continue;stats.exchangeCalls++;const from=Number(n.s.talents[i].id),r=exchangeTalent(i),s=getState();if(!r||r.error||key(s)===key(n.s)||cost(s)!==cost(n.s)||wash(s)!==wash(n.s))continue;const to=s.talents.find(t=>[name(t.id),String(t.id)].includes(String(r.exchanged_to)))?.id;if(to==null)continue;stats.exchangeHits++;if(from===Number(to))stats.sameId++;out.push({s,actions:n.actions.concat(action(s,'exchange',{from_id:from,to_id:Number(to),from_index:i,from:name(from),to:name(to)}))});}return out;}
 function closure(n,depth=0,visited=new Map()){if(!alive()||depth>5)return;const sig=key(n.s);if((visited.get(sig)??Infinity)<=depth||(closed.get(sig)??Infinity)<=depth)return;visited.set(sig,depth);closed.set(sig,depth);if(complete(n.s)){finish(n);return;}for(const x of exchangeOnce(n)){if(depth>0)stats.chains++;add(x);closure(x,depth+1,visited);}if(depth===0&&n.s.talents.length===4&&protect(n.s).length>=3&&positions(n.s).length){const full=configure(n,n.s.talents.map(t=>Number(t.id)));stats.fullLockChains++;closure(full,1,visited);}}
 // Four protected talents can include a same-family substitute instead
 // of a final goal. Compare bounded, zero-pill native exchanges before
 // discarding such a state or spending more pills. Lock variants are
 // explicitly recorded; every complete result still uses full replay.
 function terminalRelay(n){
  const sig=key(n.s);if(terminalRelaySeen.has(sig)||!alive()||cost(n.s)>cap)return;
  terminalRelaySeen.add(sig);stats.terminalRelayProbes++;
  const local=new Set(),queue=[],addLocal=(node,depth)=>{const k=key(node.s);if(!local.has(k)&&local.size<256){local.add(k);queue.push({node,depth});}};
  addLocal(n,0);const all=n.s.talents.map(t=>Number(t.id));
  for(const m of [all,[],...relayMasks(n.s.talents,protect(n.s),held(n.s),grade)])addLocal(configure(n,m),0);
  const before=best;
  for(let i=0;i<queue.length&&i<256&&alive();i++){
   const {node,depth}=queue[i];stats.terminalRelayStates++;
   if(complete(node.s)){finish(node);if(best!==before){stats.terminalRelayVerified++;return;}continue;}
   if(depth>=18)continue;
   for(const x of exchangeOnce(node)){if(cost(x.s)!==cost(n.s)||wash(x.s)!==wash(n.s))continue;addLocal(x,depth+1);}
  }
 }
 const observe=makeNativeWashScanner({getState,setState,washMulti,key,alive,stats,maxBytes:scanCacheBytes,retainBatchEnd,checkpointStride});
 function scan(n,count,predicate){scan.lastComplete=false;if(!alive())return [];const k=n.s.talents.filter(t=>t.locked).length,unit=Number(aptitudes?.[n.s.zizhi]?.eat_xisui||({150:1,151:1,152:2,153:3,154:5})[n.s.zizhi])+(k?2*k-1:0);if(k>=n.s.zizhi-150||unit<=0)return [];count=Math.min(count,endW-wash(n.s),Math.floor((cap-cost(n.s))/unit));if(count<1){scan.lastComplete=true;return [];}const hits=observe(n.s,count,(row,i,rows)=>Number(row.total_pills)<=cap&&predicate(row,i,rows));scan.lastComplete=observe.lastComplete;return hits.map(s=>({s,actions:n.actions.concat(action(s,'wash_to'))}));}
 function inspect(n){add(n);if(positions(n.s).length)closure(n);}
 function stream(n,keep,z,length,mode){const cfg=configure(n,keep,z),sig=mode+":"+key(cfg.s);if((scanned.get(sig)||0)>=length)return [];const heldBefore=held(cfg.s),p=protect(cfg.s),beforePurple=new Set(cfg.s.talents.filter(t=>grade(t.id)===4).map(t=>Number(t.id))),samples=new Map();let done=false;
 const hits=scan(cfg,length,(row,i)=>{if(done)return false;if(complete(row)){done=true;return true;}const newGoals=held(row).filter(id=>!heldBefore.includes(id)),newRelay=protect(row).filter(id=>!p.includes(id)),conflict=positions(row);let kind=newGoals.length?'g:'+newGoals.join(','):newRelay.length?'r:'+newRelay.join(','):conflict.length?'x:'+conflict.map(j=>row.talents[j].id).join(','):'';
 if(!kind&&naturalCarrierEvents&&mode!=='terminal'){kind=carrierEvent(row,beforePurple,grade);if(kind)stats.naturalCarrierHits++;}
 if(!kind&&mode!=='terminal'){const relevant=row.talents.filter(t=>!t.locked&&grade(t.id)<4&&families.has(family(t.id)));if(relevant.length)kind='l:'+relevant[0].id;}
 if(!kind)return false;const band=Math.floor(i/(mode==='terminal'?40:mode==='carrier'?12:60)),k=band+':'+kind,used=samples.get(k)||0;if(used>=(kind.startsWith('g:')||kind.startsWith('x:')?2:1))return false;samples.set(k,used+1);return true;});if(scan.lastComplete&&alive())scanned.set(sig,length);else stats.interruptedScans=(stats.interruptedScans||0)+1;return hits;}
 // Terminal continuation prioritizes real goal/divine captures before the
 // general relay queue. This avoids reconstructing every filler event.
 const focusedSeen=new Set();let focusedCalls=0;
 function focused(node,depth=0){
  if(!alive()||depth>4||focusedCalls>=90||cost(node.s)>cap)return;
  const p=protect(node.s);if(!p.length)return;
  if(complete(node.s)){finish(node);return;}
  const cfg=configure(node,p,Math.max(node.s.zizhi,150+ids.length)),sig=key(cfg.s);
  if(focusedSeen.has(sig))return;focusedSeen.add(sig);focusedCalls++;
  if(p.length>=cfg.s.zizhi-150){closure(cfg);return;}
  const before=new Set(p),quota=new Map();
  const direct=scan(cfg,endW-wash(cfg.s),(row,i)=>{
   const added=protect(row).filter(id=>!before.has(id));
   if(!added.length&&!complete(row)&&!(p.length>=3&&positions(row).length))return false;
   const k=(added.length?added.join(','):positions(row).map(j=>row.talents[j].id).join(','))+':'+Math.floor(i/100);
   const used=quota.get(k)||0;if(used>=2)return false;quota.set(k,used+1);return true;
  });
  for(const hit of direct){if(!alive())break;inspect(hit);if(protect(hit.s).length>p.length)focused(hit,depth+1);}
  if(p.length!==2||cfg.s.zizhi!==154||!alive())return;
  // For a two-anchor state, a lower-family carrier can be locked in the
  // third slot. Include late sightings close to the verified cost limit.
  const eligible=new Map();
  const unit=Number(aptitudes?.[cfg.s.zizhi]?.eat_xisui||5)+2*p.length-1,affordable=Math.min(endW-wash(cfg.s),Math.floor((cap-cost(cfg.s))/unit));
  if(affordable<1)return;
  const candidates=scan(cfg,affordable,(row,i)=>{
   let accept=false;for(const t of row.talents){const id=Number(t.id);if(before.has(id)||grade(id)>=4||!families.has(family(id)))continue;
    const k=id+':'+Math.floor(i/20),used=eligible.get(k)||0;if(used<2){eligible.set(k,used+1);accept=true;}}
   return accept;
  });
  // Interleave late and early carrier events. Late sightings avoid paying
  // for a third lock hundreds of washes before its useful purple draw.
  const ordered=[];for(let l=0,r=candidates.length-1;l<=r;){ordered.push(candidates[r--]);if(l<=r)ordered.push(candidates[l++]);}
  let trials=0;for(const n of ordered){if(!alive()||trials>=360)break;for(const t of n.s.talents){const id=Number(t.id);if(before.has(id)||grade(id)>=4||!families.has(family(id)))continue;trials++;
   const c=configure(n,p.concat(id)),k=key(c.s);const length=Math.min(120,endW-wash(c.s)),scanKey="focused:"+k;if((scanned.get(scanKey)||0)>=length)continue;
   const hits=scan(c,length,row=>positions(row).length>0||protect(row).length>p.length),completed=scan.lastComplete;
   for(const hit of hits){
    if(!alive())break;inspect(hit);if(protect(hit.s).length>p.length)focused(hit,depth+1);
    for(const x of exchangeOnce(hit)){add(x);if(protect(x.s).length>p.length)focused(x,depth+1);}
   }
   if(completed&&alive())scanned.set(scanKey,length);else stats.interruptedScans=(stats.interruptedScans||0)+1;
  }}
 }

 // A short independent relay frontier evaluates temporary carrier locks
 // before the general queue spends hundreds of scans on filler-only states.
 function relayMilestones(){
  if(relayMilestoneBudgetMs<=0)return;
  const old=phaseDeadline;phaseDeadline=Math.min(old,Date.now()+relayMilestoneBudgetMs);
  const visitedMasks=new Set();
  try{while(alive()&&stats.relayMilestoneExpanded<240){
   const groups=[...relayPool.values()].filter(a=>a.length);if(!groups.length&&!naturalPool.size)break;
   const phase=relayTurn++%3,rank=n=>phase===0?n.c:phase===1?n.c-1600*n.p-900*n.h-140*Math.min(14,n.ex):n.c-200*n.p-550*Math.min(14,n.ex);
   let n;if(naturalPool.size&&(!groups.length||relayTurn%4===0)){
    const ranked=[...naturalPool.entries()].sort((a,b)=>rank(a[1])-rank(b[1])||a[1].serial-b[1].serial);const [nk,row]=ranked[0];naturalPool.delete(nk);n=row;
   }else{groups.sort((a,b)=>rank(a[0])-rank(b[0])||a[0].serial-b[0].serial);n=groups[0].shift();}
   for(const [k,v] of relayPool)if(!v.length)relayPool.delete(k);
   if(relayExpanded.has(n.sig)||cost(n.s)>cap)continue;relayExpanded.add(n.sig);stats.relayMilestoneExpanded++;
   closure(n);const s=n.s,p=protect(s),h=held(s),zs=[s.zizhi,...(s.zizhi<154?[154]:[])];
   const masks=relayMasks(s.talents,p,h,grade).filter(m=>m.some(id=>grade(id)===4));
   // Interleave lock counts. Favor keeping the current carriers rather
   // than inventing a future one, but preserve every observed mask.
   const current=new Set(s.talents.filter(t=>t.locked).map(t=>Number(t.id)));
   masks.sort((a,b)=>b.filter(x=>current.has(x)).length-a.filter(x=>current.has(x)).length||b.filter(x=>goal.has(x)).length-a.filter(x=>goal.has(x)).length);
   for(const zi of zs)for(const m of masks){if(!alive())break;if(m.length>=zi-150)continue;
    const cfg=configure(n,m,zi),sig=key(cfg.s);if(visitedMasks.has(sig))continue;visitedMasks.add(sig);stats.relayMilestoneScans++;
    const before=new Set(protect(cfg.s)),beforePurple=new Set(cfg.s.talents.filter(t=>grade(t.id)===4).map(t=>Number(t.id))),quota=new Map(),width=12;
    for(const hit of scan(cfg,48,(row,i,rows)=>{
     if(complete(row))return true;
     const added=protect(row).filter(id=>!before.has(id)),conflicts=positions(row);
     const lower=row.talents.filter(t=>!t.locked&&grade(t.id)<4&&families.has(family(t.id)));
     const nextGold=rows.slice(i+1,i+9).some(r=>r.got_gold||positions(r).length>0);
     // Keep at most one observed lower precursor per family in each
     // local time band. Conflicts and new goals always get priority.
     let kind=added.length?'g:'+added.join(','):conflicts.length?'x:'+conflicts.map(j=>row.talents[j].id).join(','):'';
     if(!kind&&naturalCarrierEvents){kind=carrierEvent(row,beforePurple,grade);if(kind)stats.naturalCarrierHits++;}
     if(!kind&&lower.length&&nextGold)kind='l:'+lower.map(t=>family(t.id)).join(',');
     if(!kind)return false;const k=kind+':'+Math.floor(i/width),used=quota.get(k)||0;if(used>=(kind[0]==='l'?1:2))return false;quota.set(k,used+1);return true;
    })){if(!alive())break;inspect(hit);}
   }
  }}finally{phaseDeadline=old;relayPoolActive=false;relayPool.clear();naturalPool.clear();}
 }

 // Native prefix routes are not trusted until replayed from the exact
 // original state. Absolute/relative native counters are normalized only
 // after an independently matching replay. The final state is read from WASM.
 const byName=new Map();for(const [id,t] of Object.entries(talents)){const n=String(t.name);const a=byName.get(n)||[];a.push(Number(id));byName.set(n,a);}
 function resolve(a,field){const raw=a[field+'_id']??a[field];if(raw==null||String(raw).trim()==='')return null;const id=Number(raw);if(Number.isSafeInteger(id)&&talents[id])return id;const matches=byName.get(String(raw))||[];return matches.length===1?matches[0]:null;}
 function nativeSlotsEqual(actual,reported){
  if(!Array.isArray(actual)||!Array.isArray(reported)||actual.length!==reported.length)return false;
  return actual.every((t,i)=>{const r=reported[i];return r&&Number.isSafeInteger(Number(r.id))&&Number(t.id)===Number(r.id)&&typeof r.locked==='boolean'&&!!t.locked===r.locked;});
 }
 function normalizePrefix(route,targets,offset,origin=base,prefixActions=[],pillOffset=0,capture=null){
  const reject=reason=>{stats.replayAttemptRejectReasons[reason]=(stats.replayAttemptRejectReasons[reason]||0)+1;return null;};
  const localW=wash(origin),localC=cost(origin);
  const rawCost=Number(route?.pills),rawWash=Number(route?.washes);
  if(route?.pills==null||route?.washes==null||!Number.isSafeInteger(rawCost)||!Number.isSafeInteger(rawWash)||rawCost<0||rawWash<0||localC+rawCost>cap||localW+rawWash>endW||!Array.isArray(route.actions))return reject("route-shape-or-bound");
  restore(origin);const actions=prefixActions.slice();
  for(const a of route.actions){
   if(!alive())return reject("deadline");
   if(!a)return reject("action-shape");
   // Native single-step exchanges may retain a one-entry chain. This is
   // not a compressed multi-step action: verify its destination, then
   // execute the ordinary original exchange and check the real result.
   if(a.chain!=null){
    if(a.kind!=='exchange'||!Array.isArray(a.chain)||a.chain.length!==1||resolve({to:a.chain[0]},'to')==null||resolve({to:a.chain[0]},'to')!==resolve(a,'to'))return reject("unexpanded-or-invalid-chain");
   }
   const at=Number(a.wash_no)+offset,expected=Number(a.pills_after)-pillOffset;let s=getState();
   if(a.wash_no==null||a.pills_after==null||!Number.isSafeInteger(at)||at<wash(s)||at>localW+rawWash||!Number.isSafeInteger(expected)||expected<0)return reject("action-counter-shape");
   const delta=at-wash(s);if(delta){const rows=washMulti(delta);if(!Array.isArray(rows)||rows.length!==delta)return reject("wash-batch-incomplete");s=getState();if(wash(s)!==at)return reject("wash-counter-mismatch");actions.push(action(s,'wash_to'));}
   if(cost(s)-localC!==expected)return reject("pre-action-cost-mismatch");
   if(a.kind==='lock'||a.kind==='unlock'||a.kind==='keep'){
    const id=resolve(a,'talent'),slot=s.talents.filter(t=>Number(t.id)===id);if(id==null||slot.length!==1)return reject("lock-slot-not-unique");
    const kind=a.kind==='unlock'?'unlock':'lock';if(!setState({...s,talents:s.talents.map(t=>Number(t.id)===id?{...t,locked:kind==='lock'}:t)}))return reject("lock-state-rejected");
    actions.push(action(getState(),kind,{talent_id:id,talent:name(id)}));
   }else if(a.kind==='open_slot'){
    const z=Number(String(a.note||'').match(/15[1-4]/)?.[0]),d=z-Number(s.zizhi);if(!Number.isInteger(z)||d<0||z>154)return reject("slot-opening-shape");
    if(!setState({...s,zizhi:z,str_gift:Number(s.str_gift||0)+100*d,con_gift:Number(s.con_gift||0)+100*d}))return reject("slot-opening-state-rejected");
    actions.push(action(getState(),'open_slot',{note:'자질 '+z}));
   }else if(a.kind==='exchange'){
    const from=resolve(a,'from'),to=resolve(a,'to');if(from==null||to==null)return reject("exchange-id-unknown");
    const matches=s.talents.map((t,i)=>Number(t.id)===from?i:-1).filter(i=>i>=0),i=a.from_index==null?(matches.length===1?matches[0]:-1):Number(a.from_index);
    if(!Number.isInteger(i)||Number(s.talents[i]?.id)!==from)return reject("exchange-source-mismatch");
    const ret=exchangeTalent(i),after=getState();if(!ret||ret.error||key(after)===key(s)||![name(to),String(to)].includes(String(ret.exchanged_to))||!after.talents.some(t=>Number(t.id)===to)||wash(after)!==at||cost(after)-localC!==expected)return reject("exchange-result-mismatch");
    actions.push(action(after,'exchange',{from_id:from,to_id:to,from_index:i,from:name(from),to:name(to)}));
   }else if(!['wash_to','wash_until','skip'].includes(a.kind))return reject("unsupported-action");
   if(wash(getState())!==at||cost(getState())-localC!==expected)return reject("post-action-counter-mismatch");
   if(capture&&['exchange','lock','unlock','keep'].includes(a.kind)){
    const current=getState(),h=held(current).length,p=current.talents.filter(t=>grade(t.id)===4).length;
    if(h<ids.length&&(h>0||positions(current).length)&&p>=1&&Number(current.exchange_count)>Number(base.exchange_count))capture.push({s:project(current),actions:actions.slice()});
   }
  }
  let end=getState();const tail=localW+rawWash-wash(end);if(tail<0)return reject("tail-negative");
  if(tail){const rows=washMulti(tail);if(!Array.isArray(rows)||rows.length!==tail)return reject("tail-batch-incomplete");end=getState();actions.push(action(end,'wash_to'));}
  if(cost(end)-localC!==rawCost||wash(end)-localW!==rawWash||!targets.every(id=>end.talents.some(t=>Number(t.id)===id)))return reject("final-goals-or-cost-mismatch");
  if(Array.isArray(route.final_slots)&&!nativeSlotsEqual(end.talents,route.final_slots)){stats.nativeFinalSlotMismatch++;
   const a=end.talents,r=route.final_slots,idsOf=v=>v.map(t=>Number(t?.id)).sort((x,y)=>x-y).join(',');
   const kind=a.length!==r.length?'length':idsOf(a)!==idsOf(r)?'ids':a.some((t,i)=>Number(t.id)!==Number(r[i]?.id))?'order':r.some(t=>typeof t?.locked!=='boolean')?'lock-type':'lock-value';
   stats.nativeFinalSlotMismatchKinds[kind]=(stats.nativeFinalSlotMismatchKinds[kind]||0)+1;
   // A native final summary can mark a goal implicitly locked. The
   // replayed action trace is authoritative: never invent a lock.
   // Keep ID/order strict and continue only with the actual state.
   if(kind!=="lock-value")return reject("final-slot-mismatch");
   stats.nativeLockMetadataCorrected++;}
  return {s:project(end),actions};
 }
 // Original WASM reports total route cost/washes as *additional* values,
 // but action counters may be absolute from an intermediate starting state.
 // Validate one consistent offset for the entire trace, never one per action.
 function normalizeNativeRoute(route,targets,origin,prefixActions,harvest=null){
  const w=wash(origin),c=cost(origin);
  for(const offset of [...new Set([0,w])])for(const pillOffset of [...new Set([c,0])]){
   if(!alive())return null;
   const captured=harvest?[]:null;const result=normalizePrefix(route,targets,offset,origin,prefixActions,pillOffset,captured);
   if(result){if(pillOffset!==0)stats.absoluteCostReplays++;if(harvest)harvest.push(...captured);return result;}
  }
  return null;
 }
 // Interleave ordinary target subsets with alternative same-family divine
 // targets; no specific character, talent ID, save seed or recorded path.
 function prefixRequests(){
  const sets=[],seen=new Set(),push=a=>{const v=[...new Set(a)].sort((a,b)=>a-b),k=v.join(',');if(v.length&&v.length<ids.length&&!seen.has(k)){seen.add(k);sets.push(v);}};
  const siblings=ids.flatMap(id=>(families.get(family(id))||[]).filter(x=>!goal.has(x)).map(x=>({id,x})));
  if(ids.length===1){return sets;}
  const pairs=[];for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++)pairs.push([ids[i],ids[j]]);
  // Native time grows rapidly with target count. Acquire cheap individual
  // and same-family milestone routes before running expensive triples.
  for(const id of ids)push([id]);
  for(const a of siblings)push([a.x]);
  if(pairs.length)push(pairs[0]);
  if(ids.length>2)for(let i=0;i<ids.length;i++)push(ids.filter((_,j)=>j!==i));
  for(const p of pairs.slice(1))push(p);
  for(const a of siblings){push([a.x,...ids.filter(id=>id!==a.id).slice(0,Math.max(0,ids.length-2))]);for(const p of pairs.filter(p=>p.includes(a.id)))push(p.map(id=>id===a.id?a.x:id));}
  for(const p of pairs)push(p);return sets;
 }
 function nativePrefixes(){
  if(typeof nativeSearch!=='function'||typeof guard.run!=='function'||maxPrefixCalls<=0)return [];
  const began=Date.now(),until=Math.min(deadline,began+Math.max(0,Number(prefixBudgetMs??Math.floor(timeBudgetMs*.22))));
  const found=[],seenPrefix=new Set();
  try{for(const {targets,pad} of prefixSchedule(prefixRequests(),prefixPadPortfolio)){
   if(!alive()||Date.now()>=until||stats.prefixCalls>=maxPrefixCalls)break;
   restore(base);stats.prefixCalls++;stats.prefixSets.push(targets.slice());stats.prefixPads.push(pad);let result;
   try{result=guard.run({getState,setState,search:nativeSearch},{desired_ids:targets,max_pad:pad,horizon:Math.min(horizon,1500),top_n:6});}
   catch(e){if(/복원|restore/i.test(String(e?.message||e)))throw e;stats.prefixErrors++;continue;}
   stats.prefixRawRoutes+=(result.routes||[]).length;
   for(const route of (result.routes||[]).slice(0,6)){
    if(!alive()||Date.now()>=until)break;
    if(Number(route.pills)<=cap-startC)stats.prefixAffordableRoutes++;
    const n=normalizeNativeRoute(route,targets,base,[]);
    if(!n){stats.prefixRejected++;continue;}const sig=key(n.s);if(seenPrefix.has(sig))continue;seenPrefix.add(sig);found.push(n);
   }
  }}finally{restore(compact);stats.prefixMs=Date.now()-began;}
  stats.prefixAnchors=found.length;return found;
 }

 // Reuse original search at an independently replayed intermediate state.
 // Search full goal set (not only missing IDs), so native search cannot
 // silently lose an earlier goal. Verify local counters, then full route.
 const tailSeen=new Set();
 function nativeTail(node,allowLowHeld=false,singleVariant=false,forceFull=false){
  if(typeof nativeSearch!=='function'||typeof guard.run!=='function'||stats.tailCalls>=maxTailCalls||maxTailCalls<=0||!alive()||!allowLowHeld&&held(node.s).length<Math.max(1,ids.length-2)||complete(node.s))return;
  const budget=Math.max(0,Number(tailBudgetMs??Math.floor(timeBudgetMs*.15)));if(stats.tailMs>=budget)return;
  const sig=key(node.s);if(tailSeen.has(sig))return;tailSeen.add(sig);
  const begin=Date.now(),live=cp(getState());
  try{
   const heldNow=held(node.s),missing=ids.filter(id=>!heldNow.includes(id));
   // Try a small missing-goal query with the already-observed goals locked.
   // The original full-goal search still runs independently. Neither a
   // missing-only hit nor a lower displayed cost is accepted without replay
   // against the full target set from the original unmodified state.
   const variants=tailMissingFirst&&missing.length&&heldNow.length>0&&heldNow.length<4?
    [{n:configure(node,heldNow,Math.max(node.s.zizhi,150+ids.length)),targets:missing,missing:true},{n:node,targets:ids,missing:false}]:[{n:node,targets:ids,missing:false}];
   const ordered=forceFull?[{n:node,targets:ids,missing:false}]:singleVariant?(heldNow.length<2?variants.slice(-1):variants.slice(0,1)):variants;
   for(const v of ordered){
    if(!alive()||stats.tailCalls>=maxTailCalls||stats.tailMs+Date.now()-begin>=budget)break;
    const origin=replayState(v.n);if(!origin){stats.tailRejected++;continue;}
    if(!alive()||wash(origin)>=endW||cost(origin)>cap)continue;
    restore(origin);stats.tailCalls++;if(v.missing)stats.tailMissingCalls++;
    let result;try{result=guard.run({getState,setState,search:nativeSearch},{desired_ids:v.targets,max_pad:0,horizon:Math.min(1500,endW-wash(origin),Math.max(1,Math.floor(cap-cost(origin)))),top_n:6});}
    catch(e){if(/복원|restore/i.test(String(e?.message||e)))throw e;stats.tailErrors++;continue;}
    for(const route of (result.routes||[]).slice(0,6)){
     if(!alive())break;
     const n=normalizeNativeRoute(route,ids,origin,v.n.actions);
     if(!n){stats.tailRejected++;continue;}
     stats.tailAnchors++;if(v.missing)stats.tailMissingAccepted++;finish(n);
    }
   }
  }finally{restore(live);stats.tailMs+=Date.now()-begin;}
 }

 // Small, local conflict-hop beam. It follows an observed carrier through
 // successive paid/zero-cost transitions rather than putting every lower
 // filler into the global frontier. Each generated hop is native-backed.
 function carrierBurst(rootNode,until){
  const old=phaseDeadline;phaseDeadline=Math.min(old,until);const visited=new Set();let front=[rootNode];
  const rank=n=>cost(n.s)-1200*held(n.s).length-350*protect(n.s).length-160*Math.min(12,n.actions.filter(a=>a.kind==='exchange').length)-100*positions(n.s).length;
  try{for(let level=0;level<(seedGuided?16:7)&&front.length&&alive();level++){
   const generated=new Map();
   const push=n=>{if(cost(n.s)>cap||wash(n.s)>endW)return;if(complete(n.s)){const oldBest=best;finish(n);if(best!==oldBest)stats.seedBurstComplete++;return;}const sig=key(n.s);if(visited.has(sig)||generated.has(sig))return;generated.set(sig,n);stats.seedBurstGenerated++;};
   for(const node of front){if(!alive())break;const sig=key(node.s);if(visited.has(sig))continue;visited.add(sig);stats.seedBurstExpanded++;
    for(const x of exchangeOnce(node))push(x);
    const s=node.s,h=held(s),p=protect(s),z=Math.max(s.zizhi,150+ids.length),purple=new Set(s.talents.filter(t=>grade(t.id)===4).map(t=>Number(t.id))),pf=new Set([...purple].map(family));
    const prior=new Set(s.talents.filter(t=>t.locked).map(t=>Number(t.id)));
    let next=new Map();
    if(seedGuided&&s.luck_seed_inited&&typeof luckPreview==='function'){
     restore(s);const before=key(getState()),preview=luckPreview(8);if(key(getState())!==before)throw Error('원본 치환열 미리보기 상태 복원 실패');
     if(preview?.inited===true)next=upcomingFamilies(preview.items,family,grade,6);stats.seedGuidedPreviews++;
    }
    const maskRank=m=>5*m.filter(id=>h.includes(id)).length+3*m.filter(id=>purple.has(id)).length+4*m.filter(id=>grade(id)<4&&pf.has(family(id))).length+2*m.filter(id=>prior.has(id)).length+(seedGuided?m.reduce((v,id)=>v+(grade(id)<4?(next.get(family(id))||0):0),0):0);
    const masks=relayMasks(s.talents,p,h,grade).filter(m=>m.length<z-150&&m.some(id=>purple.has(id))).sort((a,b)=>maskRank(b)-maskRank(a));
    // Keep one lower-lock variation even if the highest ranks are all
    // goal-preserving. This allows temporary goal replacement.
    const selected=masks.slice(0,5),alternative=masks.find(m=>!selected.includes(m)&&m.some(id=>grade(id)<4));if(alternative)selected.push(alternative);
    if(seedGuided){const futureMask=masks.find(m=>!selected.includes(m)&&m.some(id=>grade(id)<4&&next.has(family(id))));if(futureMask)selected.push(futureMask);}

    for(const mask of selected){if(!alive())break;const cfg=configure(node,mask,z),quota=new Map(),before=new Set(held(cfg.s));
     for(const hit of scan(cfg,Math.min(48,endW-wash(cfg.s)),(row,i)=>{
      if(complete(row))return true;const added=held(row).filter(id=>!before.has(id)),pos=positions(row),newPurple=carrierEvent(row,purple,grade),lower=row.talents.filter(t=>!t.locked&&grade(t.id)<4&&(pf.has(family(t.id))||seedGuided&&next.has(family(t.id))));
      const k=(added.length?'g:'+added.join(','):pos.length?'x:'+pos.map(j=>row.talents[j].id).join(','):newPurple|| (lower.length?'l:'+lower.map(t=>family(t.id)).join(',') : ''));
      if(!k)return false;if(seedGuided&&lower.some(t=>next.has(family(t.id))&&!pf.has(family(t.id))))stats.seedGuidedLowerHits++;const tag=k+':'+Math.floor(i/16);if((quota.get(tag)||0)>=1)return false;quota.set(tag,1);return true;
     })){if(!alive())break;push(hit);for(const x of exchangeOnce(hit))push(x);}
    }
   }
   if(best?.pills===0)return;
   const candidates=[...generated.values()].sort((a,b)=>rank(a)-rank(b));const byProfile=new Map();
   for(const n of candidates){const k=JSON.stringify([held(n.s),n.s.talents.map(t=>[Number(t.id),!!t.locked]),Math.floor((wash(n.s)-startW)/30)]);if(!byProfile.has(k))byProfile.set(k,n);}
   front=[...byProfile.values()].slice(0,12);for(const n of front)add(n);
  }}finally{phaseDeadline=old;}
 }

 // Rank real initialized streams by the original preview (a hint, not a
 // prediction of the achievable route) and try full native continuations
 // from those states, including non-goal carriers. No fixture is consulted.
 function seedQualityPortfolio(){
  seedPoolActive=false;
  if(seedQualityBudgetMs<=0||!seedPool.size||typeof nativeSearch!=='function'||typeof guard.run!=='function'||!alive())return;
  const old=phaseDeadline,until=Math.min(old,deadline,Date.now()+seedQualityBudgetMs),live=cp(getState());
  phaseDeadline=until;
  try{
   const ordered=stratify([...seedPool.values()].sort((a,b)=>a.c-b.c||a.serial-b.serial),wash,startW,60);
   let candidates=seedDiversity?stratifySeeds(ordered,64):ordered.slice(0,64);
   if(seedScreen&&screenedSeeds.size){const screened=[...screenedSeeds.values()].sort((a,b)=>screenRank(a)-screenRank(b)),chosen=stratifySeeds(screened,32),used=new Set(chosen.map(n=>n.sig));candidates=chosen.concat(candidates.filter(n=>!used.has(n.sig))).slice(0,64);}
   const ranked=[];
   for(const n of candidates){if(!alive())break;let q={coverage:0,arrival:0};
    if(typeof luckPreview==='function'){restore(n.s);const before=key(getState()),result=luckPreview(24);if(key(getState())!==before)throw Error('원본 치환열 미리보기 상태 복원 실패');
     if(result?.inited===true&&Array.isArray(result.items))q=previewQuality(result.items,ids.filter(id=>!held(n.s).includes(id)));stats.seedPreviewed++;stats.seedPreviewCoverage=Math.max(stats.seedPreviewCoverage,q.coverage);}
    ranked.push({...n,q});
   }
   stats.seedUniquePreviewed=new Set(ranked.map(n=>String(n.s.luck_seed)+':'+n.s.zizhi)).size;
   const quality=ranked.slice().sort((a,b)=>b.q.coverage-a.q.coverage||(seedScreen?(b.screen?.coverage||0)-(a.screen?.coverage||0):0)||(seedScreen?(a.screen?.span??24)-(b.screen?.span??24):0)||a.q.arrival-b.q.arrival||a.c-b.c||a.serial-b.serial),cheap=ranked.slice().sort((a,b)=>a.c-b.c||a.serial-b.serial),used=new Set();
   if(seedBurst&&quality.length){const burstEnd=Math.min(until,Date.now()+Math.floor(Math.max(0,until-Date.now())*.55));const roots=(seedDiversity?stratifySeeds([quality[0],cheap[0],...quality.slice(1)].filter((n,i,a)=>n&&a.indexOf(n)===i),3):[quality[0],cheap[0],quality[1]].filter((n,i,a)=>n&&a.indexOf(n)===i));for(let i=0;i<roots.length&&Date.now()<burstEnd;i++)carrierBurst(roots[i],Date.now()+Math.max(1,Math.floor((burstEnd-Date.now())/(roots.length-i))));}
   for(let i=0;i<6&&alive();i++){
    const order=i%3===2?cheap:quality,n=order.find(x=>!used.has(x.sig));if(!n)break;used.add(n.sig);
    const origin=replayState(n);if(!origin||!alive()||cost(origin)>cap||wash(origin)>=endW)continue;
    restore(origin);stats.seedTailCalls++;
    let result;try{result=guard.run({getState,setState,search:nativeSearch},{desired_ids:ids,max_pad:i%3===1?5:0,horizon:Math.min(1500,endW-wash(origin),Math.max(1,Math.floor(cap-cost(origin)))),top_n:6});}
    catch(error){if(/복원|restore/i.test(String(error?.message||error)))throw error;continue;}
    for(const route of (result.routes||[]).slice(0,6)){if(!alive())break;const full=normalizeNativeRoute(route,ids,origin,n.actions);if(full){stats.seedTailAccepted++;finish(full);}}
    if(best?.pills===0)break;
   }
  }finally{phaseDeadline=old;seedPool.clear();restore(live);}
 }

 // An in-run continuation portfolio. No user-supplied checkpoint or
 // target-specific route is read. Give each distinct generated 3-goal
 // (or 2-goal for smaller requests) state its own bounded tail search.
 function terminalPortfolio(){
  if(terminalPortfolioBudgetMs<=0||!terminalPool.size||!alive())return;
  const old=phaseDeadline,until=Math.min(old,deadline,Date.now()+terminalPortfolioBudgetMs);
  const groups=new Set();let turn=0;
  try{while(Date.now()<until&&terminalPool.size){
   const bins=[...terminalPool.entries()].filter(([,v])=>v.length);
   if(!bins.length)break;
   const rank=n=>turn%3===0?n.c-1200*n.h:turn%3===1?n.c-1200*n.h-300*n.p-80*Math.min(12,n.ex):n.c-1500*n.h-150*Math.floor((wash(n.s)-startW)/60);
   bins.sort((a,b)=>rank(a[1][0])-rank(b[1][0])||a[1][0].serial-b[1][0].serial);
   // Round-robin previously unvisited goal/time groups first.
   const label=n=>held(n.s).join(',')+':'+Math.floor((wash(n.s)-startW)/120);
   const chosen=bins.find(([,a])=>!groups.has(label(a[0])))||bins[0];
   const [k,bucket]=chosen,n=bucket.shift();if(!bucket.length)terminalPool.delete(k);turn++;
   if(terminalVisited.has(n.sig)||cost(n.s)>cap)continue;terminalVisited.add(n.sig);groups.add(label(n));stats.terminalPortfolioGroups=groups.size;stats.terminalPortfolioExpanded++;
   phaseDeadline=Math.min(until,Date.now()+Math.max(100,Math.min(1600,Math.floor(terminalPortfolioBudgetMs/12))));
   if(protect(n.s).length>=4&&positions(n.s).length)terminalRelay(n);
   const h=held(n.s),p=protect(n.s),z=Math.max(n.s.zizhi,150+ids.length),seenMasks=new Set();
   const masks=relayMasks(n.s.talents,p,h,grade).filter(m=>m.length<=z-151&&m.length>=Math.max(1,ids.length-2));
   masks.sort((a,b)=>b.filter(id=>h.includes(id)).length-a.filter(id=>h.includes(id)).length||b.length-a.length||b.filter(id=>p.includes(id)).length-a.filter(id=>p.includes(id)).length);
   for(const mask of masks){if(!alive())break;const cfg=configure(n,mask,z),sk=key(cfg.s);if(seenMasks.has(sk))continue;seenMasks.add(sk);stats.terminalPortfolioScans++;
    const previous=new Set(held(cfg.s)),relay=new Set(protect(cfg.s)),quota=new Map();
    const hits=scan(cfg,endW-wash(cfg.s),(row,i)=>{
     if(complete(row))return true;
     const added=held(row).filter(id=>!previous.has(id)),sibling=protect(row).filter(id=>!relay.has(id)),conflict=positions(row);
     if(!added.length&&!sibling.length&&!conflict.length)return false;
     const label=(added.length?'g'+added.join(','):sibling.length?'r'+sibling.join(','):'x'+conflict.map(j=>row.talents[j].id).join(','))+':'+Math.floor(i/20);
     const count=quota.get(label)||0;if(count>=3)return false;quota.set(label,count+1);return true;
    });
    for(const hit of hits){if(!alive())break;inspect(hit);if(protect(hit.s).length>=4&&positions(hit.s).length)terminalRelay(hit);}
    if(best?.pills===0)return;
   }
   if(alive()&&h.length>=2)nativeTail(n);
   if(best?.pills===0)return;
  }}finally{phaseDeadline=old;}
 }

 // Alternate first-conflict scheduler: alternate shallow and deep jobs.
 // Native wash and full replay, rather than a predicted draw, are authoritative.
 function stagedLadder(start){
  const jobs=[[],[],[]],fair=[makeFairJobs(2400,24),makeFairJobs(2400,12),makeFairJobs(1200,12)],seenJobs=new Set(),heads=[0,0,0],maxJobs=2400;
  const pendingCount=d=>fairCarrierLadder?fair[d].size:jobs[d].length-heads[d];
  const enqueue=(depth,node,mask,z,source=node)=>{
   const cfg=configure(node,mask,z),sig=key(cfg.s);
   if(seenJobs.has(sig)||cost(cfg.s)>cap||mask.length>=z-150)return;
   if(fairCarrierLadder){const group=JSON.stringify([Math.floor((wash(source.s)-startW)/16),source.s.zizhi,z,mask.map(family)]);if(!fair[depth].push(group,{cfg,mask}))return;}
   else{if(jobs[depth].length>=maxJobs)return;jobs[depth].push({cfg,mask});}
   seenJobs.add(sig);
  };
  const lower=t=>grade(t.id)<4&&families.has(family(t.id));
  const starts=[];
  for(const z of [start.s.zizhi,...(start.s.zizhi<154?[154]:[])]){
   if(!alive())break;
   const root=configure(start,[],z),gold=[],quota=new Map();
   const roots=scan(root,Math.min(1000,endW-wash(root.s)),(row,i,rows)=>{
    const hasGold=r=>r.got_gold||r.talents.some(t=>!t.locked&&grade(t.id)===4);
    if(hasGold(row))gold.push(Number(row.wash_no));
    if(positions(row).length||protect(row).length)return true;
    const near=rows.slice(i+1,i+13).some(hasGold);
    let hit=false;for(const t of row.talents.filter(lower)){
     const k=t.id+':'+Math.floor(i/16),n=quota.get(k)||0;
     if(n<(near?3:1)){quota.set(k,n+1);hit=true;}
    }return hit;
   });
   stats.goldNeighborhoods+=gold.length;starts.push(prioritizeCarrierOrigins([root,...roots],wash,startW,gold));
  }
  let originCursor=0,originDone=false;
  function feedOrigins(limit){
   let fed=0;
   while(alive()&&fed<limit&&!originDone){
    if(!starts.some(a=>originCursor<a.length)){originDone=true;break;}
    for(const a of starts){if(originCursor>=a.length||!alive())continue;const n=a[originCursor];
     if(positions(n.s).length||protect(n.s).length)inspect(n);
     for(const t of n.s.talents.filter(lower)){
      const id=Number(t.id);for(const z of [n.s.zizhi,...(n.s.zizhi<154?[154]:[])])if(z>151)enqueue(0,n,[id],z);
     }
    }originCursor++;fed++;
   }
  }
  if(!lazyCarrierLadder)feedOrigins(Infinity);else feedOrigins(4);
  const schedule=[0,1,0,2,1],counts=[0,0,0];let turn=0;
  while(alive()){
   if(lazyCarrierLadder&&pendingCount(0)<12&&!originDone)feedOrigins(4);
   const pending=[0,1,2].filter(d=>pendingCount(d)>0);if(!pending.length){if(!originDone&&lazyCarrierLadder)continue;break;}
   const wanted=schedule[turn++%schedule.length],depth=pending.includes(wanted)?wanted:pending[0];
   const {cfg,mask}=fairCarrierLadder?fair[depth].take():jobs[depth][heads[depth]++];counts[depth]++;
   if(cost(cfg.s)>cap||mask.length>=cfg.s.zizhi-150)continue;
   const pairs=new Map(),quota=new Map(),oldHeld=new Set(held(cfg.s)),oldPurple=new Set(cfg.s.talents.filter(t=>grade(t.id)===4).map(t=>Number(t.id)));
   const hits=scan(cfg,depth===2?64:48,(row,i,rows)=>{
    const useful=complete(row)||positions(row).length||held(row).some(id=>!oldHeld.has(id))||carrierEvent(row,oldPurple,grade);
    if(depth!==0)return !!useful;
    const future=new Set(rows.slice(i+1,i+17).flatMap(r=>r.talents.filter(t=>!t.locked&&grade(t.id)===4).map(t=>family(t.id))));
    const options=row.talents.filter(t=>lower(t)&&!mask.includes(Number(t.id))).sort((a,b)=>Number(future.has(family(b.id)))-Number(future.has(family(a.id))));
    for(const t of options){const k=family(t.id)+':'+Math.floor(i/12),n=quota.get(k)||0;if(n>=(future.has(family(t.id))?2:1))continue;
     quota.set(k,n+1);const a=pairs.get(Number(row.wash_no))||[];a.push(Number(t.id));pairs.set(Number(row.wash_no),a);}
    return !!useful||pairs.has(Number(row.wash_no));
   });
   for(const hit of hits){if(!alive())break;
    if(positions(hit.s).length||protect(hit.s).length||carrierEvent(hit.s,oldPurple,grade))inspect(hit);
    if(depth===0)for(const id of pairs.get(wash(hit.s))||[])for(const z of [hit.s.zizhi,...(hit.s.zizhi<154?[154]:[])])if(z>152)enqueue(1,hit,[...mask,id],z,cfg);
    if(depth===1)for(const i of positions(hit.s)){const id=Number(hit.s.talents[i].id);if(!mask.includes(id))enqueue(2,hit,[...mask,id],154,cfg);}
   }
  }
  stats.stagedCarrierProbes=counts;stats.stagedCarrierQueued=fairCarrierLadder?fair.map(a=>a.accepted):jobs.map(a=>a.length);if(fairCarrierLadder)stats.stagedCarrierDropped=fair.map(a=>a.rejected);stats.stagedCarrierOrigins=originCursor;stats.firstCarrierProbes=counts[0];stats.secondCarrierProbes=counts[1];stats.delayProbes+=counts[2];
 }

 // First-conflict ladder: a lower-family carrier can be followed by a
 // second lower carrier, then a locked purple whose exchange is delayed.
 // Unlike the ordinary frontier, this phase does not wait for cheap
 // unrelated white states to reach the top of the queue.
 function firstCarrierLadder(start){
  const firstDeadline=Date.now()+Math.max(1,Math.floor(timeBudgetMs*.40));
  const limit=()=>alive()&&Date.now()<firstDeadline;
  const seenMasks=new Set(),first=new Map();let probes=0,second=0;
  for(const zi of [start.s.zizhi,...(start.s.zizhi<154?[154]:[])]){
   if(!limit())break;const base=configure(start,[],zi),sample=new Map(),goldWashes=[];
   const origins=scan(base,Math.min(1000,endW-wash(base.s)),(row,i,rows)=>{
    if(row.got_gold||row.talents.some(t=>!t.locked&&grade(t.id)===4))goldWashes.push(Number(row.wash_no));
    const nearby=prioritizeGold&&rows.slice(i+1,i+21).some(r=>r.got_gold||r.talents.some(t=>!t.locked&&grade(t.id)===4));
    let accept=positions(row).length>0||protect(row).length>0||(naturalCarrierEvents&&row.talents.some(t=>!t.locked&&grade(t.id)===4));
    for(const t of row.talents){const id=Number(t.id);if(grade(id)>=4||!families.has(family(id)))continue;const k=id+':'+Math.floor(i/20),used=sample.get(k)||0;if(nearby||used<4){sample.set(k,used+1);accept=true;}}
    return accept;
   });
   stats.goldNeighborhoods+=goldWashes.length;
   for(const n of (prioritizeGold?prioritizeCarrierOrigins(origins,wash,startW,goldWashes):stratify(origins,wash,startW))){if(!limit())break;const band=Math.floor((wash(n.s)-startW)/80);if(!stats.firstCarrierBands.includes(band))stats.firstCarrierBands.push(band);inspect(n);const candidates=n.s.talents.filter(t=>grade(t.id)<4&&families.has(family(t.id)));
    for(const t of candidates){if(!limit())break;const id=Number(t.id),cfg=configure(n,[id],154),sig=key(cfg.s);if(seenMasks.has(sig))continue;seenMasks.add(sig);probes++;
     const secondIds=new Map(),precursorQuota=new Map();for(const next of scan(cfg,40,(row,i,rows)=>{
      // Use only *observed* upcoming purple families to prioritize the
      // second precursor. The paired lock stream is then simulated anew.
      const future=new Set(rows.slice(i+1,i+(prioritizeGold?21:13)).flatMap(r=>r.talents.filter(t=>!t.locked&&grade(t.id)===4).map(t=>family(t.id))));
      const newIds=row.talents.filter(u=>u.id!==id&&grade(u.id)<4&&future.has(family(u.id))).map(u=>Number(u.id));
      // Adding a second lock changes the draw stream. Do not forbid a
      // family just because it is absent in the current unlocked future.
      if(alternatePrecursor&&!newIds.length&&(future.size||i<8))for(const u of row.talents){const v=Number(u.id),f=family(v);if(v===id||grade(v)>=4||!families.has(f)||newIds.includes(v))continue;
       const k=f+':'+Math.floor(i/8);if((precursorQuota.get(k)||0)>=1)continue;precursorQuota.set(k,1);newIds.push(v);stats.alternatePrecursorHits++;break;
      }
      if(newIds.length)secondIds.set(Number(row.wash_no),newIds);
      return newIds.length>0||positions(row).length>0||protect(row).length>0;
     })){
      if(!limit())break;inspect(next);
      for(const u of next.s.talents){if(!limit())break;const other=Number(u.id);if(!(secondIds.get(wash(next.s))||[]).includes(other))continue;const pair=configure(next,[id,other],154),k=key(pair.s);if(seenMasks.has(k))continue;seenMasks.add(k);second++;
       for(const hit of scan(pair,24,row=>positions(row).length>0||protect(row).length>0)){
        if(!limit())break;inspect(hit);
        for(const i of positions(hit.s)){const purple=Number(hit.s.talents[i].id),delay=configure(hit,[id,other,purple]),dk=key(delay.s);if(seenMasks.has(dk))continue;seenMasks.add(dk);stats.delayProbes++;
         for(const later of scan(delay,24,row=>positions(row).length>0)){if(!limit())break;inspect(later);}
        }
       }
      }
     }
    }
   }
  }stats.firstCarrierProbes=probes;stats.secondCarrierProbes=second;
 }
 try{restore(compact);const start={s:compact,actions:[]};add(start);const imported=[],harvested=[];stats.graphImportsAccepted=0;stats.graphImportsRejected=0;stats.graphImportTailCalls=0;
 // Input is a same-run graph prefix. Independently normalize all actions,
 // replay the complete prefix and use the actual native end state only.
 for(const r of (Array.isArray(graphPrefixes)?graphPrefixes:[]).slice(0,12)){if(!alive())break;if(r?.partial!==true||r.native_verified!==true||!Array.isArray(r.final_slots)||!Array.isArray(r.actions)||!Number.isSafeInteger(Number(r.exchanges))||Number(r.exchanges)!==r.actions.filter(a=>a?.kind==='exchange').length){stats.graphImportsRejected++;continue;}const captured=[];const n=normalizeNativeRoute(r,[],base,[],captured);if(!n||!replayState(n)){stats.graphImportsRejected++;continue;}const hint=Array.isArray(r.relay_plan_keep)?[...new Set(r.relay_plan_keep.map(Number))]:[];let tail=n;if(hint.length>=1&&hint.length<=3&&hint.every(id=>grade(id)===4&&n.s.talents.some(t=>Number(t.id)===id))){const configured=configure(n,hint,Math.max(154,n.s.zizhi));if(replayState(configured)){tail=configured;stats.graphImportPlanLocks=(stats.graphImportPlanLocks||0)+1;}}imported.push({original:n,planned:tail});harvested.push(...captured);stats.graphImportsAccepted++;inspect(n);}
 restore(compact);
 // Allocate a bounded native continuation phase before generating new
 // unrelated prefixes. Preserve the original search as a fallback.
 if(imported.length){const old=phaseDeadline;phaseDeadline=Math.min(old,Date.now()+Math.max(1,Math.floor(timeBudgetMs*importTailFraction)));try{const before=stats.tailCalls;
 const sorted=imported.slice().sort((a,b)=>cost(a.original.s)-cost(b.original.s));
 const buckets=new Map(),unique=new Map(),freeSeen=new Set(),closureRows=[];
 // Start from actually replayed action boundaries, including zero-goal
 // collisions. Do not force a paid wash before a further legal exchange.
 const closureUntil=Math.min(phaseDeadline,Date.now()+Math.max(1,Math.floor(timeBudgetMs*.08)));
 for(const n of harvested.slice().sort((a,b)=>cost(a.s)-cost(b.s))){if(Date.now()>=closureUntil||!alive())break;
  const queue=[{n,depth:0}];for(let i=0;i<queue.length&&i<32&&Date.now()<closureUntil&&alive();i++){
   const {n:x,depth}=queue[i],sig=key(x.s);if(freeSeen.has(sig))continue;freeSeen.add(sig);
   if(held(x.s).length>0){closureRows.push(x);if(complete(x.s)){finish(x);continue;}}
   if(depth<10)for(const y of exchangeOnce(x))queue.push({n:y,depth:depth+1});
  }
 }
 stats.graphHarvestClosureStates=freeSeen.size;stats.graphHarvestClosureGoals=closureRows.length;
 for(const n of [...harvested,...closureRows]){const k=key(n.s),prior=unique.get(k);if(!prior||n.actions.length<prior.actions.length)unique.set(k,n);}
 const ex=n=>Number(n.s.exchange_count)-Number(base.exchange_count),gold=n=>n.s.talents.filter(t=>grade(t.id)===4).length;
 for(const n of unique.values()){const k=[held(n.s).slice().sort((a,b)=>a-b).join(','),gold(n),ex(n),n.s.talents.filter(t=>t.locked).map(t=>t.id).join(',')].join('|');const old=buckets.get(k);if(!old||cost(n.s)<cost(old.s))buckets.set(k,n);}
 const ranked=[...buckets.values()].sort((a,b)=>cost(a.s)-cost(b.s)||ex(b)-ex(a));
 const carrierDepth=new Map();for(const n of ranked){const k=held(n.s).length+':'+ex(n);if(!carrierDepth.has(k))carrierDepth.set(k,n);}
 const diverse=[...carrierDepth.values()].sort((a,b)=>held(b.s).length-held(a.s).length||cost(a.s)-cost(b.s));
 const chain=diverse.filter(n=>held(n.s).length===1&&gold(n)>=2).sort((a,b)=>ex(b)/(1+cost(b.s)-startC)-ex(a)/(1+cost(a.s)-startC));
 const lowHeld=[...unique.values()].filter(n=>held(n.s).length>0).sort((a,b)=>cost(a.s)-cost(b.s)||ex(b)-ex(a));
 const distinctGoals=new Map();for(const n of lowHeld){const k=[held(n.s).slice().sort((a,b)=>a-b).join(','),ex(n),gold(n)].join('|');if(!distinctGoals.has(k))distinctGoals.set(k,n);}
 const selected=[],chosen=new Set();for(const n of [ranked[0],...[...distinctGoals.values()].slice(0,8),...chain.slice(0,4),...diverse,...ranked])if(n&&!chosen.has(n)){chosen.add(n);selected.push(n);if(selected.length>=16)break;}
 stats.graphHarvested=harvested.length;stats.graphHarvestUnique=unique.size;stats.graphHarvestSelected=selected.length;
 const queue=[];for(let i=0;i<Math.max(sorted.length,selected.length);i++){
 if(selected[i]){const n=selected[i],h=held(n.s);queue.push({n,full:true});if(h.length>0&&h.length<4){const cfg=configure(n,h,Math.max(n.s.zizhi,154));if(key(cfg.s)!==key(n.s))queue.push({n:cfg,full:true});}}
 if(sorted[i]){queue.push({n:sorted[i].original,full:true});if(sorted[i].planned!==sorted[i].original)queue.push({n:sorted[i].planned,full:true});}}
 for(const {n,full} of queue){if(!alive()||stats.tailCalls-before>=importTailLimit)break;const prev=stats.tailCalls;nativeTail(n,true,true,full);if(stats.tailCalls>prev)(stats.graphImportTailOrder||=[]).push({pills:cost(n.s)-startC,goals:held(n.s).length,exchanges:n.actions.filter(a=>a.kind==='exchange').length});}stats.graphImportTailCalls=stats.tailCalls-before;}finally{phaseDeadline=old;restore(compact);}}
 const prefixes=nativePrefixes();for(const n of prefixes)inspect(n);
 // Spend a bounded share on diverse validated milestones before the old ladder.
 const focusUntil=Date.now()+Math.max(0,Math.floor(timeBudgetMs*focusShare));
 phaseDeadline=focusUntil;
 try{for(const n of prefixes.sort((a,b)=>protect(b.s).length-protect(a.s).length||cost(a.s)-cost(b.s))){if(!alive())break;nativeTail(n);focused(n);}}
 finally{phaseDeadline=Infinity;}
 if(protect(compact).length){phaseDeadline=Date.now()+Math.max(1,Math.floor(timeBudgetMs*focusShare));try{focused(start);}finally{phaseDeadline=Infinity;}}
 else{phaseDeadline=Date.now()+Math.max(1,Math.floor(timeBudgetMs*firstLadderShare));try{if(stagedCarrierLadder)stagedLadder(start);else firstCarrierLadder(start);}finally{phaseDeadline=Infinity;}}
 relayMilestones();
 seedQualityPortfolio();
 terminalPortfolio();
 for(let z=compact.zizhi+1;z<=154;z++)add(configure(start,[],z));
 // Preserve the current lock streams and try free closure before paid work.
 while(alive()&&stats.expanded<10000){const n=take();if(!n)break;if(cost(n.s)>cap)continue;stats.expanded++;closure(n);if(held(n.s).length>=Math.max(1,ids.length-2)&&(stats.expanded%8===0||held(n.s).length===ids.length-1))nativeTail(n);if(protect(n.s).length>=2&&stats.expanded%8===0){phaseDeadline=Date.now()+Math.max(10,Math.floor(timeBudgetMs*.025));try{focused(n);}finally{phaseDeadline=Infinity;}}const s=n.s,p=protect(s),h=held(s),z=s.zizhi,all=s.talents.map(t=>Number(t.id));const masks=relayMasks(s.talents,p,h,grade);
 // The paid search never washes four locked slots. The closure above
 // still explores them for free, including alternative shenmai order.
 const zs=[z];if(z<154)zs.push(154);
 for(const zi of zs){for(const m of masks){if(!alive())break;if(m.length>=zi-150)continue;const terminal=p.length>=3&&m.length===3,carrier=m.some(id=>grade(id)<4)&&m.some(id=>grade(id)===4);const length=terminal?endW-wash(s):p.length>=2&&m.length===p.length?Math.min(650,endW-wash(s)):carrier?96:m.length===0?960:180;
 if(terminal)stats.terminalScans++;else if(carrier)stats.carrierProbes++;
 for(const x of stream(n,m,zi,length,terminal?'terminal':carrier?'carrier':'normal')){if(!alive())break;inspect(x);}
 }}if(stats.expanded%20===0){progress({phase:'pure-relay-search',...stats,bestPills:best?.pills??null});await Promise.resolve();}}
 return {routes:best?[best]:[],scanned:stats.washes,diagnostics:{method:'pure-relay-search',...stats,focusedCalls,limited:Date.now()>=deadline||stats.expanded>=10000,globalMinimumProven:best?.pills===0}};
 }finally{restore(original);}
}
root.YYPureRelaySearch={run,relayMasks,stratify,makeFairJobs,makeNativeWashScanner,prioritizeCarrierOrigins,relayProfile,trimBuckets,prefixSchedule,carrierEvent,previewQuality,previewWindowQuality,upcomingFamilies,stratifySeeds};})(typeof self!=='undefined'?self:globalThis);
