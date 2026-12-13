/* Generic native mixed-goal continuation. No fixed route or seed. */
(function(root){'use strict';
async function run({goals,catalog,get,set,batch,exchange,canonical,anchors=null,cap,horizon=2500,maxRuntimeMs=90000,progress=()=>{},validateCandidate=()=>true}){
 let phaseDeadline=Infinity;
 const startedAt=Date.now(),deadline=startedAt+maxRuntimeMs,goalSet=new Set(goals),orig=get(),grade=id=>Number(catalog[id]?.pinzhi),family=id=>Number(catalog[id]?.type),held=s=>goals.filter(id=>s.talents.some(t=>t.id===id)),cost=s=>s.total_pills,w=s=>s.total_wash,alive=()=>Date.now()<Math.min(deadline,phaseDeadline);
 if(!goals.some(id=>[2,3].includes(grade(id))))return {routes:[],reason:'not-mixed'};
 const families=new Set(Object.values(catalog).filter(t=>t.pinzhi===4).map(t=>t.type));
 const stats={anchors:0,batches:0,washes:0,rebuilt:0,exchanges:0,sameIdAdvances:0,lowerGoalCaptures:0,temporaryProbes:0,terminalProbes:0,rejectedCandidates:0,duplicate:0,initialPrecursorProbes:0,firstCarrierDelayProbes:0,firstAnchors:0};let best=null;const seen=new Set(),repairMilestones=new Map();
 const positions=s=>s.talents.map((t,i)=>grade(t.id)===4&&s.talents.some((u,j)=>j!==i&&family(u.id)===family(t.id)&&(grade(u.id)===4||j<i))?i:-1).filter(i=>i>=0);
 function unique(node,tag){const k=tag+':'+canonical(node.s);if(seen.has(k)){stats.duplicate++;return false;}seen.add(k);return true;}
 function config(node,keep,zi=node.s.zizhi){let s=node.s,a=node.actions.slice();if(zi>s.zizhi){a.push({kind:'open_slot',z:zi,wash:w(s)});s={...s,zizhi:zi,str_gift:s.str_gift+100*(zi-s.zizhi),con_gift:s.con_gift+100*(zi-s.zizhi)};}const want=new Set(keep);for(const t of s.talents)if(t.locked&&!want.has(t.id))a.push({kind:'unlock',id:t.id,wash:w(s)});for(const t of s.talents)if(!t.locked&&want.has(t.id))a.push({kind:'lock',id:t.id,wash:w(s)});return {s:{...s,talents:s.talents.map(t=>({...t,locked:want.has(t.id)}))},actions:a};}
 function scan(node,n,filter){if(!alive())return [];const s=node.s,k=s.talents.filter(t=>t.locked).length;if(k>=s.zizhi-150)return [];const unit=({150:1,151:1,152:2,153:3,154:5})[s.zizhi]+(k?2*k-1:0);n=Math.min(n,Math.floor((cap-cost(s))/unit),horizon-w(s));if(n<=0||!set(s))return [];const rows=batch(n);stats.batches++;stats.washes+=rows.length;const selected=[];for(let i=0;i<rows.length;i++){if(rows[i].total_pills>cap)break;if(filter(rows[i],i))selected.push(i);}if(!selected.length)return [];const out=[];set(s);let previous=0;for(const i of selected){if(!alive())break;const delta=i+1-previous;if(batch(delta).length!==delta)throw Error('batch reconstruct');stats.rebuilt+=delta;previous=i+1;const next=get();if(w(next)!==rows[i].wash_no||cost(next)!==rows[i].total_pills||canonical(next.talents)!==canonical(rows[i].talents))throw Error('batch mismatch');out.push({s:next,actions:node.actions.concat({kind:'wash_to',wash:w(next)})});}return out;}
 function exchanges(node){const out=[];for(const i of positions(node.s)){if(!alive())break;set(node.s);const from=node.s.talents[i].id;stats.exchanges++;const r=exchange(i),after=get();if(!r||r.error||canonical(after)===canonical(node.s)||cost(after)>cap)continue;const dest=after.talents.find(t=>catalog[t.id]?.name===r.exchanged_to)?.id;if(!dest)continue;const same=from===dest;if(same)stats.sameIdAdvances++;out.push({s:after,actions:node.actions.concat({kind:'exchange',id:from,index:i,wash:w(node.s)}),same});}return out;}
 function finish(node){if(!alive())return;const h=held(node.s);if(h.length===goals.length){const candidate={pills:cost(node.s),washes:w(node.s),actions:node.actions};if((!best||candidate.pills<best.pills||candidate.pills===best.pills&&candidate.washes<best.washes)&&validateCandidate(candidate)){best=candidate;cap=Math.min(cap,best.pills);progress({...stats,found:best.pills,finalWashes:best.washes});}else stats.rejectedCandidates++;return;}if(h.length!==goals.length-1)return;const c=config(node,h,Math.max(node.s.zizhi,150+goals.length));if(!unique(c,'terminal'))return;const profile=h.join(',')+':'+Math.floor((w(node.s)-w(orig))/80);const bucket=repairMilestones.get(profile)||[];bucket.push(node);bucket.sort((a,b)=>cost(a.s)-cost(b.s)||w(a.s)-w(b.s));repairMilestones.set(profile,bucket.slice(0,4));stats.terminalProbes++;for(const p of scan(c,horizon-w(c.s),e=>held(e).length===goals.length||positions(e).length)){if(held(p.s).length===goals.length)finish(p);else for(const x of exchanges(p))if(held(x.s).length===goals.length)finish(x);}}
 function captureColor(node){const h=held(node.s),missing=goals.filter(id=>!h.includes(id)&&[2,3].includes(grade(id)));if(!missing.length)return [];const cfg=config(node,h,Math.max(node.s.zizhi,150+goals.length));if(!unique(cfg,'color'))return [];const result=scan(cfg,120,e=>missing.some(id=>e.talents.some(t=>t.id===id)));stats.lowerGoalCaptures+=result.length;return result;}
 function progressViaFiller(node){const h=held(node.s);if(h.length>=goals.length-1){finish(node);return;}const cfg=config(node,h,Math.max(node.s.zizhi,150+goals.length));if(!unique(cfg,'filler'))return;const start=scan(cfg,110,e=>e.talents.some(t=>!goalSet.has(t.id)&&grade(t.id)===1)||held(e).length>h.length);for(const p of start){if(!alive())return;if(held(p.s).length>h.length){finish(p);}for(const t of p.s.talents){if(goalSet.has(t.id)||grade(t.id)!==1)continue;stats.temporaryProbes++;const c=config(p,h.concat(t.id));for(const hit of scan(c,6,e=>positions(e).length||held(e).length>h.length)){if(held(hit.s).length>h.length)finish(hit);for(const x of exchanges(hit))if(held(x.s).length>h.length)finish(x);}}}}
 // If the first held goal is the lower grade, captureColor has no missing
 // color to find. Retain new purple goals and observed native conflicts
 // under that existing lock stream, then use the same filler continuation.
 function capturePurple(node){const h=held(node.s);if(h.length!==1||h.some(id=>grade(id)===4))return [];const cfg=config(node,h,Math.max(node.s.zizhi,150+goals.length));if(!unique(cfg,'purple-first-from-color'))return [];const out=[],seenEvents=new Set();stats.colorFirstPurpleProbes=(stats.colorFirstPurpleProbes||0)+1;for(const p of scan(cfg,360,(row,i)=>{const added=held(row).filter(id=>!h.includes(id)),conflicts=positions(row);if(!added.length&&!conflicts.length)return false;const profile=[added.join(','),conflicts.map(j=>row.talents[j].id).join(','),Math.floor(i/40)].join(':');if(seenEvents.has(profile))return false;seenEvents.add(profile);return true;})){if(!alive())break;if(held(p.s).length>h.length)out.push(p);for(const x of exchanges(p))if(held(x.s).length>h.length)out.push(x);}stats.colorFirstPurpleCaptures=(stats.colorFirstPurpleCaptures||0)+out.length;return out;}
 function seedAdvance(anchor){const h=held(anchor.s);if(h.length!==1)return [];const cfg=config(anchor,h,Math.max(anchor.s.zizhi,150+goals.length)),out=[];for(const p of scan(cfg,12,e=>e.talents.some(t=>!goalSet.has(t.id)&&grade(t.id)<4&&families.has(family(t.id))))){if(!alive())break;for(const t of p.s.talents){if(goalSet.has(t.id)||grade(t.id)===4||!families.has(family(t.id)))continue;stats.temporaryProbes++;const c=config(p,h.concat(t.id));for(const hit of scan(c,8,e=>positions(e).length)){for(const x of exchanges(hit)){if(held(x.s).length>=goals.length-1)finish(x);else if((x.same&&held(x.s).length===h.length)||held(x.s).length>h.length)out.push(x);}}}}return out;}
 function firstAnchors(){
  const out=[],dedup=new Set(),start={s:orig,actions:[]};
  const retain=node=>{if(!held(node.s).length||cost(node.s)>cap)return;const k=canonical(node.s);if(dedup.has(k))return;dedup.add(k);out.push(node);stats.firstAnchors++;};
  // Explore the cheaper initial aptitude first. Every native precursor
  // sighting is eligible, including later sightings of an identical ID.
  // No timestamp or character-specific ID is used to choose a precursor.
  for(let zi=orig.zizhi;zi<=154&&alive();zi++){
   const base=config(start,[],zi);
   if(held(base.s).length)retain(base);
   const observations=scan(base,horizon-w(base.s),e=>held(e).length||positions(e).length||e.talents.some(t=>grade(t.id)<4&&families.has(family(t.id))));
   for(const p of observations){if(!alive())break;if(held(p.s).length)retain(p);for(const x of exchanges(p))retain(x);
    for(const t of p.s.talents){if(!alive())break;if(grade(t.id)>=4||!families.has(family(t.id)))continue;
     const cfg=config(p,[t.id]);if(!unique(cfg,'first-precursor'))continue;stats.initialPrecursorProbes++;
     for(const hit of scan(cfg,32,e=>held(e).length||positions(e).length)){
      if(!alive())break;retain(hit);for(const x of exchanges(hit))retain(x);
      // A collision carrier can be locked while luck/pity advances. Its
      // replacement may change without any visible slot change.
      for(const i of positions(hit.s)){
       const carrier=hit.s.talents[i].id,delay=config(hit,[t.id,carrier]);if(!unique(delay,'first-delay'))continue;stats.firstCarrierDelayProbes++;
       for(const future of scan(delay,24,e=>positions(e).length)){
        if(!alive())break;for(const x of exchanges(future))retain(x);
       }
      }
     }
    }
   }
   // Leave budget for the continuation itself; further aptitude levels
   // can be explored by the normal chain solver, independently.
   if(out.length>=160)break;
  }progress({phase:'fresh-first-anchors',...stats});return out;
 }
 // Other mixed shapes need multiple successive lower-grade acquisitions;
 // the three-purple strategy intentionally remains unchanged.
 async function generalMilestones(){
  const queues=new Map(),seenNodes=new Set(),expanded=new Set(),generalTerminal=new Set();
  let serial=0,cursor=0,expansions=0;
  const byCost=(a,b)=>cost(a.s)-cost(b.s)||w(a.s)-w(b.s)||a.serial-b.serial;
  function push(q,v){let i=q.length;q.push(v);while(i){const p=(i-1)>>1;if(byCost(q[p],v)<=0)break;q[i]=q[p];i=p;}q[i]=v;}
  function pop(q){const first=q[0],v=q.pop();if(q.length){let i=0;while(i*2+1<q.length){let j=i*2+1;if(j+1<q.length&&byCost(q[j+1],q[j])<0)j++;if(byCost(v,q[j])<=0)break;q[i]=q[j];i=j;}q[i]=v;}return first;}
  const maskOf=s=>held(s).reduce((m,id)=>m|(1<<goals.indexOf(id)),0);
  function enqueue(node){
   const s=node.s,h=held(s),c=cost(s);if(c>cap||w(s)>horizon)return;
   if(h.length===goals.length){finish(node);return;}
   const key=canonical(s);if(seenNodes.has(key))return;seenNodes.add(key);
   const profile=[h.length,maskOf(s),s.zizhi,Math.floor((w(s)-w(orig))/160)].join(':');
   if(!queues.has(profile))queues.set(profile,[]);
   const q=queues.get(profile);push(q,{...node,serial:serial++,heldCount:h.length,heldPurple:h.filter(id=>grade(id)===4).length});
   stats.generalGenerated=(stats.generalGenerated||0)+1;
  }
  function take(){
   const groups=[...queues.values()].filter(q=>q.length);
   if(!groups.length)return null;
   // Each profile is already ordered by an exact cost heap.
   groups.sort((a,b)=>b[0].heldCount-a[0].heldCount||cost(a[0].s)-cost(b[0].s));
   // Alternate cheap states with progress profiles, preventing one common
   // lower-grade goal from consuming every available expansion.
   if(!goals.some(id=>grade(id)===4)){
    if(cursor++%3===0){groups.sort((a,b)=>cost(a[0].s)-cost(b[0].s)||w(a[0].s)-w(b[0].s));return pop(groups[0]);}
    if(cursor%3===0)return pop(groups[Math.floor(cursor/3)%groups.length]);
    return pop(groups[0]);
   }
   const phase=cursor++%4;
   if(phase===0){groups.sort((a,b)=>cost(a[0].s)-cost(b[0].s)||w(a[0].s)-w(b[0].s));return pop(groups[0]);}
   if(phase===2){groups.sort((a,b)=>b[0].heldPurple-a[0].heldPurple||b[0].heldCount-a[0].heldCount||cost(a[0].s)-cost(b[0].s));return pop(groups[0]);}
   if(phase===3)return pop(groups[Math.floor(cursor/4)%groups.length]);
   return pop(groups[0]);
  }
  // Native terminal stream needs at most its first complete sighting.
  // Do not reconstruct dozens of more expensive complete states.
  function terminal(n){
   const h=held(n.s),missing=goals.find(id=>!h.includes(id));
   const cfg=config(n,h,Math.max(n.s.zizhi,150+goals.length)),key=canonical(cfg.s);
   if(generalTerminal.has(key))return;generalTerminal.add(key);stats.terminalProbes++;
   // A lower-grade target cannot be generated by purple exchange. Scan
   // for the missing target only, not every unrelated conflict event.
   const sample=new Map();let completed=false;
   for(const p of scan(cfg,horizon-w(cfg.s),(row,i)=>{
    if(completed)return false;
    if(held(row).length===goals.length){completed=true;return true;}
    if(grade(missing)!==4||!positions(row).length)return false;
    const sig=Math.floor(i/80)+':'+positions(row).map(j=>row.talents[j].id).join(',');
    if((sample.get(sig)||0)>=2)return false;sample.set(sig,(sample.get(sig)||0)+1);return true;
   })){
    if(cost(p.s)>cap)break;if(held(p.s).length===goals.length){finish(p);break;}
    for(const x of exchanges(p))enqueue(x);
   }
  }
  const start={s:orig,actions:[]};enqueue(start);
  for(const anchor of anchors||[])enqueue(anchor);
  // Direct acquisition portfolio: start with verified native prefixes and
  // retain each goal independently, even when many unrelated carriers
  // populate the ordinary frontier. Use a separate bounded time share.
  const directSeen=new Set();let directNodes=0;
  function direct(node,depth=0){
   if(!alive()||directNodes>=100||cost(node.s)>cap)return;
   const h=held(node.s);if(h.length===goals.length){finish(node);return;}
   const cfg=config(node,h,Math.max(node.s.zizhi,150+goals.length)),sig=canonical(cfg.s);
   if(directSeen.has(sig))return;directSeen.add(sig);directNodes++;
   if(h.length===goals.length-1){terminal(node);return;}
   const missing=goals.filter(id=>!h.includes(id)),samples=new Map();
   const out=scan(cfg,horizon-w(cfg.s),(row,i)=>{
    const found=missing.filter(id=>row.talents.some(t=>t.id===id));if(!found.length)return false;
    const key=found.join(',')+':'+Math.floor(i/80),count=samples.get(key)||0;
    if(count>=2)return false;samples.set(key,count+1);return true;
   });
   for(const p of out)enqueue(p);
   // Explore the cheapest acquisitions first, alternating between newly
   // captured goal sets rather than exhaustively finishing one long branch.
   const groups=new Map();for(const p of out){const k=maskOf(p.s);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(p);}
   for(let i=0;i<4&&alive();i++)for(const q of groups.values()){if(q[i])direct(q[i],depth+1);}
  }
  const savedDeadline=phaseDeadline;phaseDeadline=Math.min(savedDeadline,startedAt+Math.max(1,Math.floor(maxRuntimeMs*.28)));
  try{for(const a of [...(anchors||[]),start].sort((a,b)=>held(b.s).length-held(a.s).length||cost(a.s)-cost(b.s))){if(!alive())break;direct(a);}}finally{phaseDeadline=savedDeadline;}
  stats.directMilestones=directNodes;
  // Opening is free but changes RNG and cost. Compare every legal initial
  // aptitude, and keep the original until a goal actually needs more slots.
  for(let z=orig.zizhi;z<=154;z++)enqueue(config(start,[],z));
  while(alive()&&expansions<1200){
   const n=take();if(!n)break;if(cost(n.s)>cap)continue;expansions++;
   const s=n.s,h=held(s),remaining=goals.filter(id=>!h.includes(id));
   if(h.length===goals.length-1)terminal(n);
   // Free exchanges can advance RNG even without a visible ID change.
   for(const x of exchanges(n))enqueue(x);
   const slotCounts=[s.zizhi];if(s.zizhi<150+goals.length)slotCounts.push(150+goals.length);
   for(const z of slotCounts){
    const masks=[],addMask=ids=>{if(ids.length<z-150&&!masks.some(m=>m.join(',')===ids.join(',')))masks.push(ids);};
    addMask(h);if(h.length>0){for(const id of h)addMask(h.filter(x=>x!==id));}
    // Include unrelated whites and lower-grade precursors, not only goals.
    for(const t of s.talents){if(!h.includes(t.id)&&grade(t.id)<4)addMask(h.concat(t.id));}
    for(const m of masks){
     if(!alive())break;const cfg=config(n,m,z),key=canonical(cfg.s);if(expanded.has(key))continue;expanded.add(key);
     const samples=new Map(),width=h.length===0?80:40;
     const window=Math.min(horizon-w(s),h.length===0?960:h.length===1?360:240);
     const out=scan(cfg,window,(row,i)=>{
      const missing=remaining.filter(id=>row.talents.some(t=>t.id===id));
      const conflicts=positions(row),band=Math.floor(i/width);
      // Sample distinct goal sets and conflict families, and preserve a
      // sparse non-goal carrier in each time band for temporary locking.
      const precursor=row.talents.find(t=>!t.locked&&!goalSet.has(t.id)&&grade(t.id)<4&&families.has(family(t.id)));
      const profile=missing.length?'goal:'+missing.join(','):conflicts.length?'conflict:'+conflicts.map(j=>family(row.talents[j].id)).join(','):precursor?'carrier:'+grade(precursor.id):'none';
      if(profile==='none'&&i!==window-1)return false;
      const k=band+':'+profile,used=samples.get(k)||0;if(used>=(missing.length?2:1))return false;samples.set(k,used+1);return true;
     });
     for(const p of out){if(!alive())break;enqueue(p);for(const x of exchanges(p))enqueue(x);}
    }
   }
   if(expansions%20===0){progress({phase:'mixed-milestones',expansions,...stats});await Promise.resolve();}
  }
  stats.generalExpanded=expansions;stats.generalProfiles=queues.size;stats.generalPending=[...queues.values()].reduce((n,q)=>n+q.length,0);
 }
 function refineTerminal(){
  if(!best||!alive())return;
  const visited=new Set(),exchangeSeen=new Set();let tries=0,extraExchange=0;
  const candidates=[...repairMilestones.values()].flat().sort((a,b)=>cost(a.s)-cost(b.s)||w(a.s)-w(b.s));
  function recover(node,depth=0){
   if(!alive()||cost(node.s)>cap||depth>2)return;
   const key=canonical(node.s);if(exchangeSeen.has(key))return;exchangeSeen.add(key);
   if(held(node.s).length>=goals.length-1)finish(node);
   if(depth===2||extraExchange>=256)return;
   for(const x of exchanges(node)){extraExchange++;recover(x,depth+1);}
  }
  for(const node of candidates){
   if(!alive()||tries>=120)break;
   const h=held(node.s),missing=goals.find(id=>!h.includes(id));
   // Compare releasing a goal alone versus keeping a non-goal carrier
   // in its place, using only observed, independently replayable states.
   const masks=[];for(const dropped of h){const keep=h.filter(id=>id!==dropped);masks.push(keep);for(const t of node.s.talents)if(!h.includes(t.id)&&grade(t.id)<4)masks.push(keep.concat(t.id));}
   for(const keep of masks){
    if(!alive()||tries>=120)break;
    const cfg=config(node,keep,Math.max(node.s.zizhi,150+goals.length));
    const key=canonical(cfg.s);if(visited.has(key))continue;visited.add(key);tries++;
    const sample=new Map();const samples=scan(cfg,Math.min(180,horizon-w(cfg.s)),(row,i)=>{
     const found=row.talents.some(t=>t.id===missing),conflict=grade(missing)===4&&positions(row).length>0;
     if(!found&&!conflict)return false;
     const k=found?'missing:'+Math.floor(i/30):'conflict:'+positions(row).map(j=>row.talents[j].id).join(',')+':'+Math.floor(i/60);
     if((sample.get(k)||0)>=2)return false;sample.set(k,(sample.get(k)||0)+1);return true;
    });
    for(const p of samples){if(!alive())break;recover(p);}
   }
  }
  stats.terminalRefinements=tries;stats.refinementExchanges=extraExchange;
 }
 try{
  if(goals.length!==4||goals.filter(id=>grade(id)===4).length!==3){await generalMilestones();return {routes:best?[best]:[],stats};}
  // Reserve at least 60% of the budget for continuation. Some four-slot
  // characters yield thousands of initial anchors in one aptitude stream.
  phaseDeadline=startedAt+Math.max(1,Math.floor(maxRuntimeMs*0.40));
  const sorted=(anchors||firstAnchors()).filter(a=>cost(a.s)<=cap).sort((a,b)=>cost(a.s)-cost(b.s)||w(a.s)-w(b.s));
  stats.firstStageLimited=Date.now()>=phaseDeadline;
  phaseDeadline=startedAt+Math.max(1,Math.floor(maxRuntimeMs*0.60));
  // Even if the same-ID probe allocation expires, keep every original
  // anchor eligible for the last stage rather than silently dropping it.
  const work=[];let advanced=0;
  for(const a of sorted){if(!alive())break;advanced++;stats.anchors++;if(held(a.s).length===1){work.push(...seedAdvance(a),a);}else if(held(a.s).length===2)work.push(a);else finish(a);}
  stats.seedStageLimited=advanced<sorted.length;
  for(const a of sorted.slice(advanced))work.push(a);
  phaseDeadline=Infinity;
  const limited=stats.firstStageLimited||stats.seedStageLimited;
  work.sort((a,b)=>(limited?held(b.s).length-held(a.s).length:0)||Number(!!b.same)-Number(!!a.same)||cost(a.s)-cost(b.s));
  stats.continuationsStarted=0;
  progress({phase:'seed-advance',continuations:work.length,...stats});
  for(const a of work){if(!alive()||(best&&Date.now()>=startedAt+maxRuntimeMs*.85))break;stats.continuationsStarted++;if(held(a.s).length===1){const acquired=held(a.s).some(id=>grade(id)===4)?captureColor(a):capturePurple(a);for(const p of acquired){if(!alive())break;progressViaFiller(p);}}else progressViaFiller(a);}
  refineTerminal();
 }
 finally{set(orig);}return {routes:best?[best]:[],stats};}
// Candidate-only compact state. The full state is never modified in the
// loaded save. Only an independently replayed full-state route may lower
// the verified bound or be published. Other search phases are unchanged.
async function runVerified({desiredIds,talents,aptitudes,getState,setState,washMulti,exchangeTalent,nativeSearch=null,guard,horizon=2500,initialBest=Infinity,timeBudgetMs=45000,onVerifiedCandidate=null,progress=()=>{}}){
 const goals=desiredIds.map(Number),grade=id=>Number(talents[id]?.pinzhi);
 if(!goals.length||goals.length>4||new Set(goals).size!==goals.length||!goals.every(id=>[2,3,4].includes(grade(id)))||!goals.some(id=>[2,3].includes(grade(id))))return {routes:[],diagnostics:{method:'mixed-conflict-portfolio',unsupportedShape:true}};
 const clone=x=>JSON.parse(JSON.stringify(x)),original=clone(getState()),base={...clone(original),bag_pills:Math.max(100000,Number(original.bag_pills)||0),has_bag_pills:true},canonical=guard.canonicalJson;
 const startW=Number(base.total_wash)||0,startC=Number(base.total_pills)||0;
 const keys=new Set(Object.values(talents).flatMap(t=>t.limits?.par_limit?[String(t.limits.par_limit[0])]:[]));
 const compact={...base,global_vars:Object.fromEntries(Object.entries(base.global_vars||{}).filter(([k])=>keys.has(k)))};
 const verified=[];let rejected=0;
 const restore=s=>{if(!setState(clone(s))||canonical(getState())!==canonical(s))throw Error('원본 WASM 상태 복원 실패');};
 function verify(candidate){const live=clone(getState()),actions=[];try{restore(base);
  for(const a of candidate.actions){let s=getState();if(a.wash<Number(s.total_wash))return false;
   if(a.wash>Number(s.total_wash)){const n=a.wash-Number(s.total_wash),rows=washMulti(n);if(!Array.isArray(rows)||rows.length!==n)return false;s=getState();if(Number(s.total_wash)!==a.wash)return false;}
   const step={kind:a.kind,wash_no:a.wash-startW,pills_after:Number(s.total_pills)-startC};
   if(a.kind==='lock'||a.kind==='unlock'){if(!s.talents.some(t=>Number(t.id)===a.id))return false;step.talent_id=a.id;step.talent=talents[a.id]?.name||String(a.id);if(!setState({...s,talents:s.talents.map(t=>Number(t.id)===a.id?{...t,locked:a.kind==='lock'}:t)}))return false;}
   else if(a.kind==='open_slot'){const d=a.z-Number(s.zizhi);if(d<0||!setState({...s,zizhi:a.z,str_gift:Number(s.str_gift||0)+100*d,con_gift:Number(s.con_gift||0)+100*d}))return false;step.note='자질 '+a.z;}
   else if(a.kind==='exchange'){const i=a.index??s.talents.findIndex(t=>Number(t.id)===a.id);if(Number(s.talents[i]?.id)!==a.id)return false;const result=exchangeTalent(i),after=getState();if(!result||result.error||canonical(after)===canonical(s))return false;const to=after.talents.find(t=>talents[t.id]?.name===result.exchanged_to)?.id;if(to==null)return false;step.from_id=a.id;step.from_index=i;step.to_id=Number(to);step.from=talents[a.id]?.name||String(a.id);step.to=talents[to]?.name||String(to);}
   else if(a.kind!=='wash_to')return false;
   step.pills_after=Number(getState().total_pills)-startC;actions.push(step);
  }
  const end=getState();if(Number(end.total_pills)!==candidate.pills||Number(end.total_wash)!==candidate.washes||!goals.every(id=>end.talents.some(t=>Number(t.id)===id)))return false;
  const route={order_ids:goals.slice(),actions,final_slots:clone(end.talents),pills:candidate.pills-startC,washes:candidate.washes-startW,exchanges:actions.filter(a=>a.kind==='exchange').length,pad:0,native_verified:true,optimal:candidate.pills===startC,strategy:'원본 WASM 임시 잠금·동일 치환 비용 비교'};
  verified.push(route);verified.sort((a,b)=>a.pills-b.pills||a.washes-b.washes);if(onVerifiedCandidate)onVerifiedCandidate(clone(verified.slice(0,8)));return true;
 }finally{restore(live);}}
 // Native pure-purple routes are useful independent starting milestones,
 // not evidence of a valid mixed route until every transition is replayed.
 // Run only on the new multi-color branch. Preserve the proven 3+1 strategy.
 function nativePrefixes(){
  const purple=goals.filter(id=>grade(id)===4),out=[],seen=new Set();
  if(typeof nativeSearch!=='function'||!purple.length||(goals.length===4&&purple.length===3)||typeof guard.run!=='function')return out;
  const names=new Map(Object.entries(talents).map(([id,t])=>[String(t.name),Number(id)]));
  const resolve=(a,field)=>{const v=a[field+'_id']??a[field];return Number.isInteger(Number(v))?Number(v):names.get(String(v));};
  const cap=Number.isFinite(initialBest)?initialBest:Infinity;
  for(const ids of [purple,...(purple.length>1?purple.map(id=>[id]):[])]){
   let result;try{restore(compact);result=guard.run({getState,setState,search:nativeSearch},{desired_ids:ids,max_pad:5,horizon:Math.min(1500,horizon),top_n:6});}catch(error){if(/복원|restore/i.test(String(error?.message||error)))throw error;continue;}
   for(const route of (result.routes||[]).slice(0,6)){
    if(!Number.isFinite(Number(route.pills))||Number(route.pills)>cap||!Array.isArray(route.actions))continue;
    restore(compact);const actions=[];let valid=true;
    for(const a of route.actions){let st=getState(),at=Number(a.wash_no),expected=Number(a.pills_after);
     if(!Number.isInteger(at)||at<Number(st.total_wash)||at>startW+horizon){valid=false;break;}
     const n=at-Number(st.total_wash);if(n){const rows=washMulti(n);if(!Array.isArray(rows)||rows.length!==n){valid=false;break;}actions.push({kind:'wash_to',wash:at});st=getState();}
     if(Number(st.total_wash)!==at||Number(st.total_pills)-startC!==expected){valid=false;break;}
     if(['lock','unlock','keep'].includes(a.kind)){const id=resolve(a,'talent');if(!st.talents.some(t=>Number(t.id)===id)||!setState({...st,talents:st.talents.map(t=>Number(t.id)===id?{...t,locked:a.kind!=='unlock'}:t)})){valid=false;break;}actions.push({kind:a.kind==='unlock'?'unlock':'lock',id,wash:at});}
     else if(a.kind==='open_slot'){const z=Number(String(a.note||'').match(/15[1-4]/)?.[0]),d=z-Number(st.zizhi);if(!Number.isInteger(z)||d<0||!setState({...st,zizhi:z,str_gift:Number(st.str_gift||0)+100*d,con_gift:Number(st.con_gift||0)+100*d})){valid=false;break;}actions.push({kind:'open_slot',z,wash:at});}
     else if(a.kind==='exchange'){const from=resolve(a,'from'),to=resolve(a,'to'),index=st.talents.findIndex(t=>Number(t.id)===from);if(index<0){valid=false;break;}const ret=exchangeTalent(index),after=getState();if(!ret||ret.error||canonical(after)===canonical(st)||String(ret.exchanged_to)!==String(talents[to]?.name)||!after.talents.some(t=>Number(t.id)===to)){valid=false;break;}actions.push({kind:'exchange',id:from,index,wash:at});}
     else if(!['wash_to','wash_until','skip'].includes(a.kind)){valid=false;break;}
    }
    const end=getState();if(!valid||Number(end.total_wash)-startW!==Number(route.washes)||Number(end.total_pills)-startC!==Number(route.pills)||!ids.every(id=>end.talents.some(t=>Number(t.id)===id)))continue;
    const signature=canonical(end);if(seen.has(signature))continue;seen.add(signature);out.push({s:clone(end),actions});
   }
  }
  return out;
 }
 try{restore(compact);const prefixStarted=Date.now(),anchors=nativePrefixes(),prefixMs=Date.now()-prefixStarted;restore(compact);const result=await run({goals,catalog:talents,get:getState,set:setState,batch:washMulti,exchange:exchangeTalent,canonical,anchors:anchors.length?anchors:null,cap:startC+(Number.isFinite(initialBest)?Math.max(0,initialBest):Math.min(12000,horizon*5)),horizon:startW+horizon,maxRuntimeMs:Math.max(1,timeBudgetMs-prefixMs),validateCandidate:c=>{const ok=verify(c);if(!ok)rejected++;return ok;},progress});return {routes:verified.slice(0,8),scanned:result.stats?.washes||0,diagnostics:{method:'mixed-conflict-portfolio',...result.stats,nativePrefixAnchors:anchors.length,nativePrefixMs:prefixMs,fullReplayRejected:rejected,costOptimalityUnproven:!verified.some(r=>r.pills===0)}};
 }finally{restore(original);}
}
root.YYMixedConflictPortfolio={run,runVerified};})(typeof self!=='undefined'?self:globalThis);
