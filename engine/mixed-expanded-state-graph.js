/* Internal mixed-grade expanded event graph. Isolated from public pure search.
 * Source-derived transition accelerator (73324).
 * All accepted complete paths must independently replay in original Korean WASM.
 * No saved routes, account data, target-specific checkpoints or seeds. */
(function(root){'use strict';
const ORDER=[401,418,408,264,192,245,400,267,193,207,407,244,189,190,406,243,188,206,191,278,178,268,405,242,196,404,260,179,241,258,263,197,240,412,259,230,262,413,256,195,274,231,209,257,210,410,183,419,275,208,211,182,254,176,276,174,416,255,232,201,234,277,177,198,417,280,199,270,170,248,269,414,236,253,185,204,181,171,415,271,249,411,186,250,200,194,237,180,252,272,203,403,279,172,266,251,175,202,238,205,187,273,173,233,402,247,235,184,261,420,265,409,246,239];
const COST=[1,1,2,3,5],PITY=[0,700,800,850,900],WEIGHT=[0,560,374,64,2];
const LCG_ADD=Math.floor(0x330e*0x5deece66d/65536); // exact product below 2^53
const random=(seed)=>((((Math.imul(seed|0,0xdeece66d)+LCG_ADD)>>>0)>>>1)%2047483645)+1;
const POP=[0,1,1,2,1,2,2,3,1,2,2,3,2,3,3,4];
const pop=n=>POP[n]??0;
const copy=s=>JSON.parse(JSON.stringify(s));
function createModel(talents,initial,available){
 if(initial.mode!=='seed'||initial.rng_variant!=='73324'||ORDER.length!==Object.keys(talents).length||ORDER.some(id=>!talents[id]||!WEIGHT[talents[id].weight]))return null;
 const grades=[],families=[],pool=[],purple=[];for(const id of ORDER){const t=talents[id];grades[id]=Number(t.pinzhi);families[id]=Number(t.type);for(let i=0;i<WEIGHT[t.weight];i++)pool.push(id);if(t.pinzhi===4)purple.push(id,id);}
 const allowByZ=[];for(const z of Object.keys(available)){const flags=new Uint8Array(Math.max(...ORDER)+1);for(const id of available[z])flags[id]=1;allowByZ[z]=flags;}
 const role=Number(initial.role_id)+Number(initial.salt),startW=Number(initial.total_wash),startC=Number(initial.total_pills);
 const normalize=s=>({z:Number(s.zizhi)-150,seed:Number(s.seed),rc:Number(s.born_rc),luck:s.luck_seed_inited?Number(s.luck_seed):null,lucky:Number(s.tal_lucky),ids:s.talents.map(t=>Number(t.id)),mask:s.talents.reduce((m,t,i)=>m|(t.locked?1<<i:0),0),c:Number(s.total_pills)-startC,w:Number(s.total_wash)-startW,ex:Number(s.exchange_count)-Number(initial.exchange_count),parent:null,op:null});
 const signature=s=>[s.z,s.seed,s.rc,s.luck??'-',s.lucky,s.mask,s.ids.join(',')].join('|');
 const same=(a,b)=>signature(a)===signature(b)&&a.c===b.c&&a.w===b.w&&a.ex===b.ex;
 function projectedWashKey(s,mask=s.mask,z=s.z){return [z,s.seed,s.rc,s.luck??"-",s.lucky,s.ids.filter((_,i)=>mask&(1<<i)).join(",")].join("|");}
 function wash(s,mask=s.mask,z=s.z){const n=pop(mask),need=z-n;if(need<=0||z<s.z||z>4||mask>>s.ids.length)return null;const ids=[];for(let i=0;i<s.ids.length;i++)if(mask&(1<<i))ids.push(s.ids[i]);let seed=s.seed,rc=s.rc,luck=s.luck,pity=s.lucky>=PITY[z],gold=false;const allow=allowByZ[z];if(!allow)return null;for(let draws=0;ids.length<z&&draws<10000;draws++){
  let id;if(pity){luck=random((luck??seed)+purple.length+role);id=purple[luck%purple.length];}else{seed=random(seed+pool.length+role+rc);rc++;id=pool[seed%pool.length];}
  if(!allow[id]||ids.includes(id)||gold&&grades[id]===4)continue;ids.push(id);if(grades[id]===4){gold=true;pity=false;}
 }if(ids.length!==z)return null;
 return {z,seed,rc,luck,lucky:gold?0:s.lucky+need,ids,mask:(1<<n)-1,c:s.c+COST[z]+(n?2*n-1:0),w:s.w+1,ex:s.ex};}
 function canExchange(a,i){if(grades[a[i]]!==4)return false;const f=families[a[i]];for(let j=0;j<a.length;j++)if(j!==i&&families[a[j]]===f&&(j<i||grades[a[j]]===4))return true;return false;}
 function positions(s){const out=[],a=s.ids;for(let i=0;i<a.length;i++)if(canExchange(a,i))out.push(i);return out;}
 function exchange(s,i){if(!canExchange(s.ids,i))return null;const ids=s.ids.filter((_,j)=>j!==i);let luck=s.luck??s.seed,mask=0;for(let j=0,k=0;j<s.ids.length;j++)if(j!==i){if(s.mask&(1<<j))mask|=1<<k;k++;}for(let n=0;n<10000;n++){luck=random(luck+purple.length+role);const id=purple[luck%purple.length];if(!allowByZ[s.z]?.[id]||ids.includes(id))continue;return {...s,ids:ids.concat(id),mask,luck,lucky:0,ex:s.ex+1};}return null;}
 // A retained layout can support a same-family purple collision only if
 // the lower carrier precedes it, or a distinct purple shares its family.
 // This is a ranking hint for a future wash, never an eligibility cutoff.
 function maskReadiness(s,mask,z){
  const ids=s.ids.filter((_,i)=>mask&(1<<i)),lowerFamilies=new Set(),purpleFamilies=new Set(),ready=new Set();
  for(const id of ids){const f=families[id];if(grades[id]===4){if(lowerFamilies.has(f)||purpleFamilies.has(f))ready.add(f);purpleFamilies.add(f);}else lowerFamilies.add(f);}
  const future=preview(s,8).filter(id=>!ids.includes(id));const next=future[0],nextFamily=families[next];
  const futureCarrier=next!=null&&lowerFamilies.has(nextFamily),futurePurple=next!=null&&purpleFamilies.has(nextFamily);
  const possible=ids.length<z&&[...lowerFamilies].some(f=>purple.some(id=>families[id]===f&&available[z]?.has(id)&&!ids.includes(id)));
  return {ready:ready.size,possible,futureCarrier,futurePurple,lowerCount:lowerFamilies.size};
 }
 function preview(s,n=32){let luck=s.luck??s.seed;const ids=[];for(let i=0;i<10000&&ids.length<n;i++){luck=random(luck+purple.length+role);const id=purple[luck%purple.length];if(allowByZ[s.z]?.[id])ids.push(id);}return ids;}
 function drawSteps(s,n=12){let luck=s.luck??s.seed;const out=[];for(let i=0;i<10000&&out.length<n;i++){luck=random(luck+purple.length+role);const id=purple[luck%purple.length];if(allowByZ[s.z]?.[id])out.push({id,luck});}return out;}
 return {normalize,signature,same,wash,exchange,positions,preview,drawSteps,projectedWashKey,maskReadiness,grades,families};
}
// Replay an internally generated action prefix on native WASM. This is not a
// historical route lookup: callers may only supply candidates from the same run.
function applyPrefix({prefix,base,talents,getState,setState,washMulti,exchangeTalent}){
 if(!prefix||prefix.native_verified!==true||!Array.isArray(prefix.actions)||!Array.isArray(prefix.final_slots))return null;
 const startW=Number(base.total_wash),startC=Number(base.total_pills),startX=Number(base.exchange_count);
 const name=id=>talents[id]?.name||String(id);if(!setState(copy(base)))return null;
 for(const a of prefix.actions){let s=getState();const w=Number(a.wash_no),c=Number(a.pills_after),delta=startW+w-Number(s.total_wash);
  if(!Number.isSafeInteger(w)||!Number.isSafeInteger(c)||delta<0)return null;
  if(delta){const rows=washMulti(delta);if(!Array.isArray(rows)||rows.length!==delta)return null;s=getState();}
  if(a.kind==='open_slot'){const z=Number(String(a.note).match(/15[1-4]/)?.[0]),d=z-Number(s.zizhi);if(!Number.isInteger(d)||d<0||z>154||!setState({...s,zizhi:z,str_gift:Number(s.str_gift||0)+100*d,con_gift:Number(s.con_gift||0)+100*d}))return null;}
  else if(a.kind==='lock'||a.kind==='unlock'){const id=Number(a.talent_id);if(!s.talents.some(t=>Number(t.id)===id)||!setState({...s,talents:s.talents.map(t=>Number(t.id)===id?{...t,locked:a.kind==='lock'}:t)}))return null;}
  else if(a.kind==='exchange'){const i=Number(a.from_index),id=Number(a.from_id),to=Number(a.to_id);if(!Number.isInteger(i)||Number(s.talents[i]?.id)!==id)return null;const r=exchangeTalent(i);if(!r||r.error||![String(to),name(to)].includes(String(r.exchanged_to)))return null;}
  else if(a.kind!=='wash_to')return null;
  s=getState();if(Number(s.total_wash)-startW!==w||Number(s.total_pills)-startC!==c)return null;
 }
 const s=getState(),slots=ts=>JSON.stringify(ts.map(t=>[Number(t.id),!!t.locked]));
 if(Number(s.total_wash)-startW!==Number(prefix.washes)||Number(s.total_pills)-startC!==Number(prefix.pills)||Number(s.exchange_count)-startX!==Number(prefix.exchanges)||slots(s.talents)!==slots(prefix.final_slots))return null;
 return s;
}
// Replay native-generated, already validated action prefixes on the compact
// model. Full native replay is still required before publishing a completed
// route. Invalid cost, action, slot order, lock or exchange is rejected here.
function projectPrefix(model,start,prefix){
 if(prefix?.native_verified!==true||!Array.isArray(prefix.actions)||!Array.isArray(prefix.final_slots))return null;
 let s={...start};for(const a of prefix.actions){const w=Number(a.wash_no),c=Number(a.pills_after),delta=w-s.w;if(!Number.isSafeInteger(w)||!Number.isSafeInteger(c)||delta<0)return null;
  for(let k=0;k<delta;k++){s=model.wash(s,s.mask,s.z);if(!s)return null;}
  if(a.kind==='open_slot'){const z=Number(String(a.note).match(/15[1-4]/)?.[0])-150;if(!Number.isInteger(z)||z<s.z||z>4)return null;s={...s,z};}
  else if(a.kind==='lock'||a.kind==='unlock'){const i=s.ids.indexOf(Number(a.talent_id));if(i<0)return null;s={...s,mask:a.kind==='lock'?s.mask|(1<<i):s.mask&~(1<<i)};}
  else if(a.kind==='exchange'){const i=Number(a.from_index);if(!Number.isInteger(i)||s.ids[i]!==Number(a.from_id))return null;const n=model.exchange(s,i);if(!n||n.ids.at(-1)!==Number(a.to_id))return null;s=n;}
  else if(a.kind!=='wash_to')return null;
  if(s.w!==w||s.c!==c)return null;
 }
 if(s.w!==Number(prefix.washes)||s.c!==Number(prefix.pills)||s.ex!==Number(prefix.exchanges)||s.ids.length!==prefix.final_slots.length||prefix.final_slots.some((t,i)=>Number(t.id)!==s.ids[i]||!!t.locked!==!!(s.mask&(1<<i))))return null;
 return {...s,parent:null,op:null,prefix:copy(prefix)};
}
function replay({node,model,initial,talents,getState,setState,washMulti,exchangeTalent,guard,goals,partial=false}){
 const saved=copy(getState()),base=copy(initial),actions=[],startW=Number(base.total_wash),startC=Number(base.total_pills),name=id=>talents[id]?.name||String(id),chain=[];
 let first=node;while(first?.parent){chain.push(first);first=first.parent;}chain.reverse();
 const action=(s,kind,extra={})=>actions.push({kind,wash_no:Number(s.total_wash)-startW,pills_after:Number(s.total_pills)-startC,...extra});
 const restore=s=>{if(!setState(s)||guard.canonicalJson(getState())!==guard.canonicalJson(s))throw Error('자맥 그래프 원본 상태 복원 실패');};
 try{restore(base);if(first.prefix){const state=applyPrefix({prefix:first.prefix,base,talents,getState,setState,washMulti,exchangeTalent});if(!state||!model.same(model.normalize(state),first))return null;actions.push(...copy(first.prefix.actions));}for(const child of chain){const {op}=child;let s=getState();if(op.kind==='wash'){
  if(op.z+150>s.zizhi){const d=op.z+150-s.zizhi;s={...s,zizhi:op.z+150,str_gift:Number(s.str_gift||0)+100*d,con_gift:Number(s.con_gift||0)+100*d};action(s,'open_slot',{note:'자질 '+s.zizhi});}
  for(let i=0;i<s.talents.length;i++)if(s.talents[i].locked&&!(op.mask&(1<<i)))action(s,'unlock',{talent_id:s.talents[i].id,talent:name(s.talents[i].id)});
  for(let i=0;i<s.talents.length;i++)if(!s.talents[i].locked&&(op.mask&(1<<i)))action(s,'lock',{talent_id:s.talents[i].id,talent:name(s.talents[i].id)});
  s={...s,talents:s.talents.map((t,i)=>({...t,locked:!!(op.mask&(1<<i))}))};if(!setState(s)||washMulti(op.count).length!==op.count)return null;s=getState();action(s,'wash_to');
 }else{const from=s.talents[op.index]?.id;if(from!==op.from)return null;const r=exchangeTalent(op.index);s=getState();if(!r||r.error||![String(op.to),name(op.to)].includes(String(r.exchanged_to)))return null;action(s,'exchange',{from_id:from,to_id:op.to,from_index:op.index,from:name(from),to:name(op.to)});}
 if(!model.same(model.normalize(s),child))return null;
 }const s=getState();if(!partial&&!goals.every(id=>s.talents.some(t=>t.id===id)))return null;return {order_ids:goals,actions,final_slots:copy(s.talents),pills:node.c,washes:node.w,exchanges:node.ex,pad:0,native_verified:true,optimal:node.c===0,strategy:'원본 검증 자맥 상태전이 그래프'};
 }finally{restore(saved);}
}
class Heap{constructor(){this.a=[]}push(v){let i=this.a.length;this.a.push(v);while(i){const p=(i-1)>>1;if(this.a[p].rank<=v.rank)break;this.a[i]=this.a[p];i=p;}this.a[i]=v;}take(){const a=this.a;if(!a.length)return null;const top=a[0],last=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let j=i*2+1;if(j+1<a.length&&a[j+1].rank<a[j].rank)j++;if(a[j].rank>=last.rank)break;a[i]=a[j];i=j;}a[i]=last;}return top;}get size(){return this.a.length;}}
// Diversity is a scheduling policy, not state equivalence. The queue retains
// exact states within each slot/lock layout, and visits distinct streams in turn.
// Blend cost priority with round-robin stream service. A candidate may
// appear in two heaps but is consumed only once (active/identity guard).
function createEpochQueue(){const all=new Heap(),streams=new Map(),order=[];let turn=0,takes=0;
 function push(e){all.push(e);let q=streams.get(e.origin);if(!q){q=new Heap();streams.set(e.origin,q);order.push(q);}q.push(e);}
 function from(q,valid){while(q.size){const e=q.take();if(valid(e))return e;}return null;}
 function take(valid){if(takes++%3===0){for(let i=0;i<order.length;i++){const e=from(order[turn++%order.length],valid);if(e)return e;}}return from(all,valid);}
 return {push,take};}
// Per-goal-pair lanes: a cheap stream of one pair must not starve another.
// Each pair retains its own cost-ordered heap and is serviced in rotation.
function createMixedPairQueue(){const lanes=new Map(),keys=[];let size=0,turn=0;
 return {push(job){let lane=lanes.get(job.group);if(!lane){lane=new Heap();lanes.set(job.group,lane);keys.push(job.group);}lane.push(job);size++;},take(){for(let i=0;i<keys.length;i++){const h=lanes.get(keys[turn++%keys.length]);if(h.size){size--;return h.take();}}return null;},get size(){return size;}};
}
function createRootPool(signature){
 const streams=new Map(),seen=new Map();let queues=[],turn=0,priorityHeap=new Heap();
 function add(s,rank){const sig=signature(s),front=seen.get(sig)||[];if(front.some(x=>x.c<=s.c&&x.w<=s.w))return;seen.set(sig,[...front.filter(x=>!(s.c<=x.c&&s.w<=x.w)),{c:s.c,w:s.w}]);const key=s.z+':'+s.luck,layout=[s.ids.join(','),s.mask,Math.floor(s.w/24)].join('|'),variants=streams.get(key)||new Map(),rows=(variants.get(layout)||[]).filter(e=>(seen.get(e.sig)||[]).some(v=>v.c===e.s.c&&v.w===e.s.w));rows.push({s,rank,sig,d:0,active:true});rows.sort((a,b)=>a.rank-b.rank);if(rows.length>2)rows.pop();variants.set(layout,rows);streams.set(key,variants);}
 function seal(){queues=[];turn=0;priorityHeap=new Heap();let count=0;for(const variants of streams.values()){const rows=[...variants.values()].flat().filter(e=>(seen.get(e.sig)||[]).some(x=>x.c===e.s.c&&x.w===e.s.w)).sort((a,b)=>a.rank-b.rank),q=new Heap();for(const row of rows){q.push(row);priorityHeap.push(row);}if(q.size){queues.push({q,rank:rows[0].rank});count+=q.size;}}queues.sort((a,b)=>a.rank-b.rank);return {streams:queues.length,variants:count};}
 function take(valid=()=>true,prefer=false){if(prefer){while(priorityHeap.size){const e=priorityHeap.take();if(e.active&&valid(e.s)){e.active=false;return e;}}}for(let i=0;i<queues.length;i++){const entry=queues[turn++%queues.length];while(entry.q.size){const e=entry.q.take();if(e.active&&valid(e.s)){e.active=false;return e;}}}return null;}
 return {add,seal,take};
}
// Exact bounded all-purple terminal closure. A unique-family non-target
// cannot be removed in an all-purple layout. Enumerate feasible layouts and
// verify actual exchange transitions, including duplicate-draw skipping.
// Future offsets are ranking hints only; never proof of an achievable prefix.
function createTerminalOracle(model,goals,available){
 const goal=new Set(goals),{grades,families,positions,exchange,drawSteps}=model;
 const purple=[...available].filter(id=>grades[id]===4),counts=new Map();for(const id of purple)counts.set(families[id],(counts.get(families[id])||0)+1);
 const eligible=purple.filter(id=>goal.has(id)||counts.get(families[id])>1),layouts=[];
 function combinations(from,ids){if(ids.length===goals.length){if(ids.some(id=>!goal.has(id)&&!ids.some(j=>j!==id&&families[j]===families[id])))return;layouts.push(ids);return;}for(let i=from;i<=eligible.length-(goals.length-ids.length);i++)combinations(i+1,ids.concat(eligible[i]));}combinations(0,[]);
 const key=ids=>ids.slice().sort((a,b)=>a-b).join(','),targetKey=key(goals),cache=new Map(),lookCache=new Map();
 function exact(luck){if(luck==null)return [];if(cache.has(luck))return cache.get(luck);const out=[];
  for(const ids of layouts){const k=key(ids);if(k===targetKey){out.push({ids,steps:0});continue;}const initial={z:4,ids,mask:0,luck,seed:0,rc:0,lucky:0,c:0,w:0,ex:0},queue=[initial],seen=new Set([luck+':'+k]);let found=false;
   for(let at=0;at<queue.length&&at<128&&!found;at++){const node=queue[at];if(node.ex>=12)continue;for(const i of positions(node)){const x=exchange(node,i);if(!x)continue;const k=key(x.ids);if(k===targetKey){out.push({ids,steps:x.ex});found=true;break;}const sig=x.luck+':'+k;if(!seen.has(sig)){seen.add(sig);queue.push(x);}}}
  }if(cache.size>=16000)cache.clear();cache.set(luck,out);return out;
 }
 function look(s){if(s.z!==4||s.luck==null)return [];if(lookCache.has(s.luck))return lookCache.get(s.luck);const out=[],drawn=new Set(),draws=drawSteps(s,32);for(let distance=0;distance<=draws.length;distance++){if(distance)drawn.add(draws[distance-1].id);const luck=distance?draws[distance-1].luck:s.luck;for(const t of exact(luck)){if(!t.steps)continue;const prefix=t.ids.filter(id=>drawn.has(id));out.push({...t,distance,prefix,luck});}}if(lookCache.size>=10000)lookCache.clear();lookCache.set(s.luck,out);return out;}
 function priority(s){let best=0;for(const t of look(s)){const overlap=t.ids.filter(id=>s.ids.includes(id)).length;const potential=t.ids.filter(id=>s.ids.includes(id)||t.prefix.includes(id)).length;const nonGoal=t.ids.filter(id=>!goal.has(id)&&s.ids.includes(id)).length;best=Math.max(best,overlap*360+potential*340+nonGoal*180-Math.round(t.distance*38));}return best;}
 return {exact,look,priority,layouts,layoutCount:layouts.length};
}
async function run({desiredIds,talents,getState,setState,washMulti,exchangeTalent,getAvailableTalents,guard,initialBest=Infinity,horizon=4500,timeBudgetMs=30000,policy="continuation",prefixCandidates=[],projectPrefixes=true,mixedPairDiversity=true,retainInitial=true,mixedRootWithPrefixes=true,mixedImmediateTail=true,mixedCarrierMacro=true,mixedCarrierRefinement=false,mixedPairPurplePriority=0,mixedPrefixLimit=32,mixedRootBudgetFraction=null,mixedMacroBudgetFraction=.38,mixedTerminalDedup=true,mixedExportPrefixes=false,exportPrefixes=false,onVerifiedCandidate=()=>{},progress=()=>{}}){
 const mixedPolicy=policy==="mixed-continuation"&&desiredIds.length===4&&desiredIds.some(id=>Number(talents[id]?.pinzhi)!==4);if(policy==="mixed-continuation")policy="continuation";
 const macroPolicy=policy==="bridge-collision-macro",costHopPolicy=policy==="bridge-cost-hop"||macroPolicy,oneLockPolicy=policy==="bridge-one-lock"||costHopPolicy,exactTailPolicy=policy==="bridge-exact-tail"||oneLockPolicy,portfolioPolicy=policy==="bridge-layout-plan",carrierPolicy=policy==="bridge-carrier-layout"||portfolioPolicy,terminalPolicy=policy==="bridge-terminal-plan"||portfolioPolicy,preparedPolicy=policy==="bridge-prepared"||terminalPolicy||carrierPolicy||exactTailPolicy,oraclePolicy=policy==="bridge-oracle"||terminalPolicy,planned=policy==="bridge-plan"||policy==="bridge-suffix",suffix=policy==="bridge-suffix";if(planned||oraclePolicy||preparedPolicy)policy="bridge";
 const goals=desiredIds.map(Number),goal=new Set(goals),original=copy(getState()),base={...copy(original),bag_pills:Math.max(100000,Number(original.bag_pills)||0),has_bag_pills:true};const started=Date.now(),exportBudget=mixedExportPrefixes?Math.min(4000,Math.floor(timeBudgetMs*.12)):exportPrefixes?Math.min(1200,Math.floor(timeBudgetMs*.04)):0,deadline=started+timeBudgetMs-exportBudget;let cap=Number.isFinite(initialBest)?initialBest:Math.min(24000,horizon*10),best=null;
 const stats={graphWash:0,graphExchange:0,graphExpanded:0,graphSeeds:0,graphRootScans:0,graphDominated:0,graphRejected:0,graphVerified:0,graphMilestones:{},graphMaxQueue:0,graphLaneExpanded:[0,0,0,0],graphLongScans:0,graphContinuationJobs:0,graphContinuationScans:0,graphContinuationWashes:0,graphPrefixesAccepted:0,graphPrefixesRejected:0,graphFreeClosureStates:0,graphSeedUnique:0,graphBridgeExpanded:0,graphBridgeGenerated:0,graphBridgeEpochs:0,graphBridgeScans:0,graphBridgeFree:0};
 const restore=s=>{if(!setState(s)||guard.canonicalJson(getState())!==guard.canonicalJson(s))throw Error('자맥 그래프 원본 상태 복원 실패');};
 if(typeof getAvailableTalents!=='function')return {routes:[],diagnostics:{skipped:'no-native-pool'}};
 try{const pools={};for(let z=Math.max(151,base.zizhi);z<=154;z++){const d=z-base.zizhi;restore({...base,zizhi:z,str_gift:Number(base.str_gift||0)+100*d,con_gift:Number(base.con_gift||0)+100*d});pools[z-150]=new Set(getAvailableTalents().map(Number));}
 const model=createModel(talents,base,pools);if(!model)return {routes:[],diagnostics:{skipped:'unsupported-source-model'}};
 const {wash,exchange,positions,preview,grades,families,signature}=model,start=model.normalize(base);const alive=()=>Date.now()<deadline&&best?.pills!==0;
 const oracle=oraclePolicy?createTerminalOracle(model,goals,pools[4]):null;if(preparedPolicy)Object.assign(stats,{graphPreparedJobs:0,graphPreparedWashes:0,graphPreparedHits:0,graphPreparedChains:0,graphPreparedSecondScans:0});if(oracle)Object.assign(stats,{graphOracleLayouts:oracle.layoutCount,graphOracleJobs:0,graphOracleScans:0,graphOracleWashes:0});
 const goalFamilies=new Set(goals.map(id=>families[id]));const mixedGoalKey=s=>goals.filter(id=>s.ids.includes(id)).join(","),mixedPurpleHeld=s=>s.ids.filter(id=>goal.has(id)&&grades[id]===4).length;const valid=s=>s&&s.c<=cap&&s.w<=horizon;const held=s=>s.ids.filter(id=>goal.has(id)).length,protect=s=>s.ids.filter(id=>goal.has(id)||grades[id]===4&&(policy==="baseline"?families[id]===248:goalFamilies.has(families[id]))).length;
 const link=(s,parent,op)=>({...s,parent,op});
 // Export a bounded, diverse in-run portfolio, not the reference path.
 // Candidate selection uses only the current model state and requested goals.
 const transfer=new Map();
 function offerPrefix(s,plannedKeep=null,plannedRank=null){if(!exportPrefixes||!valid(s)||!s.ex||s.luck==null||!protect(s))return;const h=held(s),p=protect(s);if(h===goals.length||s.c>=cap)return;
  const lane=plannedKeep?'planned':h>=2?'goals':p>=2?'carriers':'relay';const key=[lane,s.z,s.luck,s.ids.join(','),s.mask,Math.floor(s.ex/3),Math.floor(s.w/32)].join('|');
  const rank=plannedKeep?plannedRank:s.c-1050*h-450*p-170*Math.min(20,s.ex),old=transfer.get(key);if(old&&old.rank<=rank)return;transfer.set(key,{s,rank,lane,plannedKeep});
  if(transfer.size>384){const worst=[...transfer.entries()].filter(([,v])=>v.lane===lane).sort((a,b)=>b[1].rank-a[1].rank)[0];if(worst)transfer.delete(worst[0]);}
 }
 function exported(){if(!exportPrefixes||best?.pills===0)return [];const end=started+timeBudgetMs,out=[],seen=new Set(),streams=new Set(),bins=['goals','carriers','relay',...(macroPolicy?['planned']:[])].map(l=>[...transfer.values()].filter(x=>x.lane===l).sort((a,b)=>a.rank-b.rank).slice(0,48));
  // Estimate remaining acquisitions against real all-purple closure layouts.
  // Future raw draws are only optimistic ranking hints; all transfers and
  // eventual completions still require native replay. Give separate luck
  // streams a turn before trying a second layout on a stream.
  for(const b of bins){for(const row of b){if(Date.now()>=end-300)break;const n=row.s,draws=[{luck:n.luck,id:null},...model.drawSteps(n,2)];let estimate=n.c+650*(goals.length-held(n));for(let d=0;d<draws.length;d++){const future=new Set(draws.slice(1,d+1).map(x=>x.id));for(const p of directOracle.exact(draws[d].luck)){const have=p.ids.filter(id=>n.ids.includes(id)).length,via=p.ids.filter(id=>!n.ids.includes(id)&&future.has(id)).length;if(!have)continue;estimate=Math.min(estimate,n.c+650*(goals.length-have-via)+180*d+60*p.steps);}}row.estimate=row.plannedKeep?Math.min(estimate,row.rank):estimate;}b.sort((a,b)=>(a.estimate??Infinity)-(b.estimate??Infinity)||a.rank-b.rank);}
  const global=bins.flat().sort((a,b)=>(a.estimate??Infinity)-(b.estimate??Infinity)||a.rank-b.rank),order=[];for(let i=0;i<12;i++){if(global[i])order.push(global[i]);for(const b of bins)if(b[i])order.push(b[i]);}const plannedFirst=[];if(macroPolicy){const used=new Set();for(const row of (bins[3]||[])){if(used.has(row.s.luck))continue;used.add(row.s.luck);plannedFirst.push(row);if(plannedFirst.length>=3)break;}}const unique=[...new Set([...plannedFirst,...order])];
  for(const distinct of [true,false])for(const row of unique){if(out.length>=8||Date.now()>=end)break;const n=row.s,k=n.luck+':'+n.ids.join(',')+':'+n.mask;if(seen.has(k)||distinct&&streams.has(n.luck))continue;seen.add(k);const r=replay({node:n,model,initial:base,talents,getState,setState,washMulti,exchangeTalent,guard,goals,partial:true});if(r){out.push({...r,partial:true,...(row.plannedKeep?{relay_plan_keep:row.plannedKeep}: {})});streams.add(n.luck);}else stats.graphPrefixExportRejected=(stats.graphPrefixExportRejected||0)+1;}
  stats.graphPrefixExported=out.length;stats.graphPrefixStreams=streams.size;stats.graphPrefixSummary=out.map(r=>({pills:r.pills,washes:r.washes,exchanges:r.exchanges,goals:goals.filter(id=>r.final_slots.some(t=>Number(t.id)===id)).length}));return out;
 }
 
 const exLink=(s,i)=>{const t=exchange(s,i);stats.graphExchange++;return valid(t)?link(t,s,{kind:'exchange',index:i,from:s.ids[i],to:t.ids.at(-1)}):null;};
 const finish=s=>{if(held(s)!==goals.length||!valid(s)||best&&(s.c>best.pills||s.c===best.pills&&s.w>=best.washes))return;const r=replay({node:s,model,initial:base,talents,getState,setState,washMulti,exchangeTalent,guard,goals});if(!r){stats.graphRejected++;return;}best=r;cap=r.pills;stats.graphVerified++;onVerifiedCandidate([copy(r)]);progress({...stats,bestPills:r.pills});};
 // Exact two/three-lock terminal solver. In contrast to short heuristic
 // scans, each selected mask is followed through the entire remaining budget
 // in resumable chunks. Every acquired third purple is independently evaluated
 // with three locks; relevant temporary lower carriers get a collision scan.
 const directOracle=exactTailPolicy?createTerminalOracle(model,goals,pools[4]):null,directPlans=directOracle?.layouts||[],directSubsets=new Set(),directRelevant=new Set();
 const directKey=ids=>ids.slice().sort((a,b)=>a-b).join(',');for(const ids of directPlans){for(const id of ids)directRelevant.add(id);for(let m=0;m<(1<<ids.length);m++)if(pop(m)>=(oneLockPolicy?1:2))directSubsets.add(directKey(ids.filter((_,i)=>m&(1<<i))));}
 const directHeap=new Heap(),directWorst=new Heap(),directActive=new Map(),directDone=new Map();let directPending=0;
 const singleHeap=new Heap(),singleWorst=new Heap(),singleActive=new Map(),singleDone=new Map();let singlePending=0;
 const planCache=new Map();
 function planHint(s,ids){if(s.luck==null)return null;const key=s.luck+":"+directKey(ids);if(planCache.has(key))return planCache.get(key);let bestHint=null;const draws=[{luck:s.luck,id:null},...model.drawSteps(s,3)];for(let d=0;d<draws.length;d++){for(const plan of directOracle.exact(draws[d].luck)){if(!ids.every(id=>plan.ids.includes(id)))continue;const bridge=draws.slice(1,d+1).filter(x=>plan.ids.includes(x.id)&&!ids.includes(x.id)).length;const score=bridge*700-d*120+plan.steps*70;if(!bestHint||score>bestHint.score)bestHint={score,distance:d,bridge};}}if(planCache.size>20000)planCache.clear();planCache.set(key,bestHint);return bestHint;}
 function removeSingle(j){if(!j.active)return;j.active=false;singlePending--;const a=singleActive.get(j.key);if(a){a.delete(j);if(!a.size)singleActive.delete(j.key);}}
 function admitSingle(j){while(singleWorst.size&&!singleWorst.a[0].job.active)singleWorst.take();if(singlePending>=512){const worst=singleWorst.a[0]?.job;if(!worst||worst.rank<=j.rank)return false;singleWorst.take();removeSingle(worst);}j.active=true;singlePending++;const a=singleActive.get(j.key)||new Set();a.add(j);singleActive.set(j.key,a);singleHeap.push(j);singleWorst.push({rank:-j.rank,job:j});return true;}
 function singleSchedule(s){if(!oneLockPolicy||!valid(s)||s.c>=cap||s.luck==null)return;for(let i=0;i<s.ids.length;i++){const id=s.ids[i];if(!directRelevant.has(id))continue;const hint=planHint(s,[id]);if(!hint||hint.distance>0&&!hint.bridge)continue;const mask=1<<i,key=model.projectedWashKey(s,mask,4)+':single',old=singleDone.get(key)||[],active=[...(singleActive.get(key)||[])];if(old.some(v=>v.c<=s.c&&v.w<=s.w)||active.some(v=>v.s.c<=s.c&&v.s.w<=s.w))continue;for(const v of active)if(s.c<=v.s.c&&s.w<=v.s.w)removeSingle(v);if(admitSingle({s,cur:s,mask,kind:'single',kept:[id],key,offset:0,rank:s.c-hint.score-200*Number(goal.has(id)),quota:new Set()}))stats.graphDirectSingleJobs++;}}
 
 if(exactTailPolicy)Object.assign(stats,{graphDirectJobs:0,graphDirectTwoScans:0,graphDirectThreeScans:0,graphDirectCarrierScans:0,graphDirectWashes:0,graphDirectThird:0,graphDirectCollision:0,graphDirectCompletions:0,graphDirectSingleJobs:0,graphDirectSingleScans:0,graphDirectSingleWashes:0});
 function directRemove(job){if(!job.active)return;job.active=false;directPending--;const a=directActive.get(job.key);if(a){a.delete(job);if(!a.size)directActive.delete(job.key);}}
 function directAdmit(job){while(directWorst.size&&!directWorst.a[0].job.active)directWorst.take();if(directPending>=2048){const worst=directWorst.a[0]?.job;if(!worst||worst.rank<=job.rank)return false;directWorst.take();directRemove(worst);}
  job.active=true;directPending++;const a=directActive.get(job.key)||new Set();a.add(job);directActive.set(job.key,a);directHeap.push(job);directWorst.push({rank:-job.rank,job});return true;}
 function directRank(s,kept,kind){const hint=oneLockPolicy?planHint(s,kept):null;return s.c-2100*kept.length-150*kept.filter(id=>goal.has(id)).length-(kind==='carrier'?80:0)-(hint?.score||0);}
 function directEnqueue(s,mask,kind){if(!exactTailPolicy||!valid(s)||s.c>=cap||pop(mask)>=4)return;const kept=s.ids.filter((id,i)=>(mask&(1<<i))&&grades[id]===4);if(kept.length<2||!directSubsets.has(directKey(kept)))return;const key=model.projectedWashKey(s,mask,4)+':'+kind,old=directDone.get(key)||[];if(old.some(x=>x.c<=s.c&&x.w<=s.w)||[...(directActive.get(key)||[])].some(x=>x.s.c<=s.c&&x.s.w<=s.w))return;
  if(directAdmit({s,cur:s,mask,kind,kept,key,offset:0,rank:directRank(s,kept,kind),quota:new Set()}))stats.graphDirectJobs++;}
 function directSchedule(s){if(!exactTailPolicy||!valid(s)||s.ids.filter(id=>directRelevant.has(id)).length<2)return;for(let m=0;m<(1<<s.ids.length);m++){const n=pop(m);if(n!==2&&n!==3)continue;const ids=s.ids.filter((_,i)=>m&(1<<i));if(ids.every(id=>directRelevant.has(id)))directEnqueue(s,m,n===3?'three':'two');}}
 // Plan-directed terminal search. Only real, already generated prefixes
 // enter this queue. A plan is an exact free closure at the current luck
 // or after one genuine paid-prepared exchange (duplicate draws allowed).
 const planHeap=new Heap(),planGroups=new Map(),planSeen=new Map(),planOffered=new Map();let planPending=0;
 function planSchedule(s){if(!macroPolicy||!valid(s)||s.z!==4||s.luck==null||s.c>=cap||!protect(s))return;
  const sig=signature(s),offered=planOffered.get(sig);if(offered&&offered.c<=s.c&&offered.w<=s.w)return;planOffered.set(sig,{c:s.c,w:s.w});if(planOffered.size>50000)planOffered.delete(planOffered.keys().next().value);
  const draws=[{luck:s.luck,id:null},...model.drawSteps(s,1)];for(let d=0;d<draws.length;d++)for(const plan of directOracle.exact(draws[d].luck)){
   if(!plan.steps)continue;const pending=draws[d].id,keep=s.ids.filter(id=>plan.ids.includes(id)&&id!==pending);if(!keep.length||!d&&keep.length<2||d&&(!plan.ids.includes(pending)||draws.slice(1,d).some(x=>!plan.ids.includes(x.id))))continue;
   const mask=s.ids.reduce((m,id,i)=>m|(keep.includes(id)?1<<i:0),0);if(pop(mask)>=4)continue;
   const key=[model.projectedWashKey(s,mask,4),directKey(plan.ids),draws[d].luck].join('|'),old=planSeen.get(key);if(old&&old.c<=s.c&&old.w<=s.w)continue;
   const group=[s.luck,directKey(plan.ids),pending??'-',keep.slice().sort((a,b)=>a-b).join(',')].join('|'),rows=(planGroups.get(group)||[]).filter(x=>x.active),rank=s.c+1100*(4-keep.length-Number(d>0))-240*plan.steps-70*Math.min(12,s.ex)+30*d;
   if(rows.length>=3&&rows.at(-1).rank<=rank||planPending>=2500)continue;
   const job={s,mask,plan,pending,finishLuck:draws[d].luck,key,group,rank,active:true};rows.push(job);rows.sort((a,b)=>a.rank-b.rank);if(rows.length>3){rows.pop().active=false;planPending--;}planGroups.set(group,rows);planHeap.push(job);planPending++;stats.graphPlanJobs=(stats.graphPlanJobs||0)+1;if(pending!=null&&plan.steps>=2)offerPrefix(s,keep,rank);
  }
 }
 function planService(){let job;while(planHeap.size){const j=planHeap.take();if(j.active){job=j;break;}}if(!job)return;job.active=false;planPending--;const old=planSeen.get(job.key);if(old&&old.c<=job.s.c&&old.w<=job.s.w||!valid(job.s))return;stats.graphPlanScans=(stats.graphPlanScans||0)+1;
  const {plan,pending,finishLuck}=job,wanted=new Set(plan.ids),end=Math.min(deadline,Date.now()+150),maxOps=80000;let ops=0,interrupted=false;const work=new Heap(),seen=new Map();
  function active(){const ok=alive()&&Date.now()<end&&ops<maxOps;if(!ok)interrupted=true;return ok;}
  function add(n,mask){if(!valid(n))return;const ids=n.ids.filter((_,i)=>mask&(1<<i)),key=model.projectedWashKey(n,mask,4),v=seen.get(key);if(v&&v.c<=n.c&&v.w<=n.w)return;seen.set(key,{c:n.c,w:n.w});work.push({n,mask,rank:n.c-1800*ids.filter(id=>wanted.has(id)).length-80*ids.filter(id=>lower(id)).length});}
  function maybeComplete(n){if(held(n)===goals.length){finish(n);return true;}if(n.luck===finishLuck&&plan.ids.every(id=>n.ids.includes(id))){directFree(n);return true;}return false;}
  function next(n){if(maybeComplete(n))return;const m=n.ids.reduce((v,id,i)=>v|(wanted.has(id)&&!(n.luck!==finishLuck&&id===pending)?1<<i:0),0);if(pop(m)>0&&pop(m)<4){add(n,m);if(pop(m)>=2){const keep=n.ids.filter((_,i)=>m&(1<<i));offerPrefix(n,keep,n.c+1100*(4-keep.length)-240*plan.steps);}}}
  add(job.s,job.mask);
  while(work.size&&active()){
   const {n,mask}=work.take(),keep=n.ids.filter((_,i)=>mask&(1<<i)),kp=keep.filter(id=>wanted.has(id)),keepSet=new Set(keep),key=model.projectedWashKey(n,mask,4),sv=seen.get(key);if(sv.c<n.c&&sv.w<=n.w)continue;
   const canPayExchange=pending!=null&&n.luck===job.s.luck,quota=new Set();let cur=n;const cost=COST[4]+2*pop(mask)-1,limit=Math.min(horizon-n.w,Math.floor((cap-n.c)/cost));
   for(let j=1;j<=limit&&active();j++){cur=wash(cur,j===1?mask:cur.mask,4);stats.graphWash++;stats.graphPlanWashes=(stats.graphPlanWashes||0)+1;ops++;if(!valid(cur))break;
    // Pity may move the exchange stream; this particular plan no longer
    // applies, but ordinary graph search independently retains such states.
    if(cur.luck!==n.luck)break;let node=null;const linked=()=>node||(node=link(cur,n,{kind:'wash',mask,z:4,count:j}));
    if((held(cur)===goals.length||cur.luck===finishLuck&&plan.ids.every(id=>cur.ids.includes(id)))&&maybeComplete(linked()))continue;
    if(canPayExchange)for(const i of positions(cur)){const x=exLink(linked(),i);if(!x||x.luck!==finishLuck||x.ids.at(-1)!==pending||!kp.every(id=>x.ids.includes(id)))continue;stats.graphPlanExchanges=(stats.graphPlanExchanges||0)+1;next(x);}
    for(let i=0;i<cur.ids.length;i++){const id=cur.ids[i];if(keepSet.has(id)||grades[id]!==4||!wanted.has(id)||canPayExchange&&id===pending||pop(mask)>=3)continue;const tag='p:'+id+':'+Math.floor(j/64);if(quota.has(tag))continue;quota.add(tag);const m=cur.ids.reduce((v,t,k)=>v|(wanted.has(t)&&!(canPayExchange&&t===pending)?1<<k:0),0);if(pop(m)<4){add(linked(),m);if(pop(m)>=2){const keep=cur.ids.filter((_,k)=>m&(1<<k));offerPrefix(linked(),keep,cur.c+1100*(4-keep.length-Number(canPayExchange))-240*plan.steps);}}}
    // Two planned purples + a source-family lower can create the third
    // planned purple through the exact pending exchange. Keep separate
    // occurrence bands because retaining a lower changes the natural RNG.
    if(canPayExchange&&kp.length===2&&pop(mask)===2)for(let i=0;i<cur.ids.length;i++){const id=cur.ids[i];if(keepSet.has(id)||!lower(id))continue;const tag='l:'+id+':'+Math.floor(j/12);if(quota.has(tag))continue;quota.add(tag);add(linked(),cur.mask|(1<<i));}
   }
  }
  if(!interrupted)planSeen.set(job.key,{c:job.s.c,w:job.s.w});else stats.graphPlanInterrupted=(stats.graphPlanInterrupted||0)+1;
 }
 function directFree(n){if(n.ids.length!==4||n.ids.some(id=>grades[id]!==4))return;const todo=[n],seen=new Set([signature(n)]);for(let k=0;k<todo.length&&k<128&&alive();k++){const x=todo[k];if(held(x)===goals.length){const was=best;finish(x);if(best!==was)stats.graphDirectCompletions++;return;}if(x.ex-n.ex>=12)continue;for(const i of positions(x)){const y=exLink(x,i);if(y&&!seen.has(signature(y))){seen.add(signature(y));todo.push(y);}}}}
 function directService(single=false){if(!exactTailPolicy)return;let job;if(single){while(singleHeap.size){const j=singleHeap.take();if(j.active){job=j;break;}}if(!job)return;removeSingle(job);}else{while(directHeap.size){const j=directHeap.take();if(j.active){job=j;break;}}if(!job)return;directRemove(job);}let {s,cur,mask,kind,kept,offset}=job;if(single)stats.graphDirectSingleScans++;else if(kind==='three')stats.graphDirectThreeScans++;else if(kind==='two')stats.graphDirectTwoScans++;else stats.graphDirectCarrierScans++;
  const done=()=>{if(single){const a=singleDone.get(job.key)||[];singleDone.set(job.key,[...a.filter(v=>!(s.c<=v.c&&s.w<=v.w)),{c:s.c,w:s.w}]);return;}const a=directDone.get(job.key)||[];directDone.set(job.key,[...a.filter(x=>!(s.c<=x.c&&s.w<=x.w)),{c:s.c,w:s.w}]);};const keptSet=new Set(kept);let nextKey=null,nextUseful=false;
  for(let j=0;j<(kind==='three'?384:192)&&alive();j++){cur=wash(cur,offset===0?mask:cur.mask,4);stats.graphWash++;stats.graphDirectWashes++;if(single)stats.graphDirectSingleWashes++;if(!valid(cur)){done();return;}offset++;
   let node=null;const linked=()=>node||(node=link(cur,s,{kind:'wash',mask,z:4,count:offset}));
   const newP=cur.ids.find(id=>grades[id]===4&&!keptSet.has(id));if(newP!=null&&directRelevant.has(newP)){
    const n=linked();offerPrefix(n);if(cur.ids.every(id=>grades[id]===4))directFree(n);if((kept.length===2||single)&&directSubsets.has(directKey(kept.concat(newP)))){stats.graphDirectThird++;if(!single||planHint(cur,kept.concat(newP)))directSchedule(n);}}
   if(kind!=='three'&&positions(cur).length){for(const i of positions(cur)){const x=exLink(linked(),i);if(!x)continue;if(held(x)===goals.length){finish(x);continue;}if(x.ids.filter(id=>directRelevant.has(id)).length>=3){stats.graphDirectCollision++;directSchedule(x);directFree(x);}}}
   if(kind==='two'&&cur.luck!=null){if(nextKey!==cur.luck){nextKey=cur.luck;const first=preview(cur,8).find(id=>!keptSet.has(id));nextUseful=first!=null&&directRelevant.has(first)&&directSubsets.has(directKey(kept.concat(first)));}
    if(nextUseful)for(let i=0;i<cur.ids.length;i++){const id=cur.ids[i];if(keptSet.has(id)||!lower(id))continue;const key=families[id]+':'+Math.floor(offset/40);if(job.quota.has(key))continue;job.quota.add(key);directEnqueue(linked(),cur.mask|(1<<i),'carrier');}}
  }if(valid(cur)&&cur.c<cap&&cur.w<horizon){if(single)admitSingle({...job,cur,offset,rank:job.rank+192});else directAdmit({...job,cur,offset,rank:directRank(cur,kept,kind)});}else done();
 }
 // Verify the model against native transitions before using it for candidate generation.
 // Test every legal opening and mask, including free conflicts from the current state.
 let parity=0;for(let z=Math.max(1,start.z);z<=4;z++)for(let mask=0;mask<(1<<start.ids.length);mask++){if(pop(mask)>=z)continue;const d=z-start.z,configured={...base,zizhi:z+150,str_gift:Number(base.str_gift||0)+100*d,con_gift:Number(base.con_gift||0)+100*d,talents:base.talents.map((t,i)=>({...t,locked:!!(mask&(1<<i))}))};restore(configured);let pred=start;for(let j=0;j<4;j++){pred=wash(pred,j===0?mask:pred.mask,z);if(!pred||washMulti(1).length!==1||!model.same(model.normalize(getState()),pred))return {routes:[],diagnostics:{skipped:'source-parity-failed',parity}};parity++;}}
 stats.graphParity=parity;restore(base);
 const futureCache=new Map();function quality(s){if(s.luck==null)return {cover:0,span:60,first:60};const k=s.z+':'+s.luck+':'+s.ids.filter(id=>goal.has(id)).sort((a,b)=>a-b).join(',');let p=futureCache.get(k);if(p)return p;const wanted=goals.filter(id=>!s.ids.includes(id)),seq=preview(s,40),hits=new Map();for(let i=0;i<seq.length;i++)if(wanted.includes(seq[i])&&!hits.has(seq[i]))hits.set(seq[i],i+1);p={cover:hits.size,span:hits.size?Math.max(...hits.values()):60,first:hits.size?Math.min(...hits.values()):60};if(futureCache.size>50000)futureCache.clear();futureCache.set(k,p);return p;}
 const rank=s=>{const q=quality(s),h=held(s),p=protect(s),pos=positions(s);if(mixedPolicy)return s.c-1050*h-650*mixedPurpleHeld(s)-240*p-300*q.cover+22*q.span-70*pos.length;if(policy!=="relay")return s.c-1500*h-280*p-100*Math.min(16,s.ex)-340*q.cover+30*q.span+9*q.first-75*pos.length;
  let ready=0;for(const i of pos){const x=exchange(s,i);if(x){ready=Math.max(ready,180+180*positions(x).length+250*Math.max(0,held(x)-h));}}
  return s.c-1250*h-200*p-145*Math.min(20,s.ex)-260*q.cover+24*q.span+9*q.first-ready;
 };
 // Preserve actual distinct goal-bearing states for a separate native suffix
 // search, rather than consuming the entire deadline in the generic queue.
 const mixedTransfers=new Map();
 function retainMixedPrefix(s){
  if(!mixedExportPrefixes||!valid(s)||held(s)<2||held(s)>=goals.length||!s.ids.some(id=>goal.has(id)&&grades[id]<4)||!mixedPurpleHeld(s))return;
  const k=mixedGoalKey(s),rows=mixedTransfers.get(k)||[],sig=signature(s);if(rows.some(x=>x.sig===sig&&x.s.c<=s.c&&x.s.w<=s.w))return;
  const rank=s.c-1200*mixedPurpleHeld(s)+12*quality(s).span-100*positions(s).length,stream=[s.luck??'-',Math.floor(s.w/24),s.z].join(':');
  const same=rows.findIndex(x=>x.stream===stream);if(same>=0){if(rows[same].rank<=rank)return;rows.splice(same,1);}
  rows.push({s,sig,rank,stream});rows.sort((a,b)=>a.rank-b.rank);if(rows.length>4)rows.pop();mixedTransfers.set(k,rows);
 }
 function exportMixed(){const end=started+timeBudgetMs,out=[],lists=[...mixedTransfers.values()].sort((a,b)=>held(b[0].s)-held(a[0].s)||a[0].rank-b[0].rank);for(let i=0;i<4;i++)for(const rows of lists){if(out.length>=12||Date.now()>=end)return out;const row=rows[i];if(!row||!valid(row.s))continue;const r=replay({node:row.s,model,initial:base,talents,getState,setState,washMulti,exchangeTalent,guard,goals,partial:true});if(r)out.push({...r,partial:true});else stats.mixedPrefixExportRejected=(stats.mixedPrefixExportRejected||0)+1;}return out;}
 const mixedTail=new Heap(),mixedPair=mixedPairDiversity?createMixedPairQueue():new Heap(),mixedTailSeen=new Map(),mixedPairSeen=new Map(),mixedTailDone=new Map();
 // Mixed suffix macro: explicitly follow temporary carrier -> collision ->
 // terminal scans from states discovered during this run, never historical paths.
 const macroJobs=createMixedPairQueue(),macroSeen=new Map(),macroCarrierSeen=new Map();
 const carrierFamilies=new Map();for(const z of [1,2,3,4]){const f=new Map();for(const id of pools[z]||[])if(grades[id]===4){const k=families[id];if(!f.has(k))f.set(k,[]);f.get(k).push(id);}carrierFamilies.set(z,f);}
 function macroSchedule(s){
  if(!mixedPolicy||!mixedCarrierMacro||!valid(s)||s.c>=cap||!mixedPurpleHeld(s))return;
  const h=held(s);if(h!==1&&h!==2)return;
  for(let m=1;m<(1<<s.ids.length);m++){
   const keep=s.ids.filter((_,i)=>m&(1<<i));if(keep.length!==h||!keep.every(id=>goal.has(id)))continue;
   for(const z of [...new Set([Math.max(s.z,h+1),4])]){if(z>4)continue;
    const key=model.projectedWashKey(s,m,z),old=macroSeen.get(key)||[];if(old.some(x=>x.c<=s.c&&x.w<=s.w))continue;
    if(macroJobs.size>=18000)continue;
    macroSeen.set(key,[...old.filter(x=>!(s.c<=x.c&&s.w<=x.w)),{c:s.c,w:s.w}]);
    const q=quality(s),group=keep.slice().sort((a,b)=>a-b).join(',')+':'+z;
    macroJobs.push({s,m,z,group,rank:s.c-350*h+8*q.span-mixedPairPurplePriority*keep.filter(id=>grades[id]===4).length});stats.mixedMacroJobs=(stats.mixedMacroJobs||0)+1;
   }
  }
 }
 function macroClosure(n,localAlive){
  const todo=[n],seen=new Set([signature(n)]);for(let i=0;i<todo.length&&i<16&&localAlive();i++){
   const x=todo[i];if(held(x)===goals.length){finish(x);continue;}
   if(i&&held(x)>=3){mixedFinishSchedule(x);const mask=x.ids.reduce((m,id,i)=>m|(goal.has(id)?1<<i:0),0);if(pop(mask)===3)mixedFinishProbe({s:x,mask});}
   if(i&&held(x)===2)macroSchedule(x);
   if(x.ex-n.ex>=6)continue;for(const p of positions(x)){const y=exLink(x,p);if(y&&!seen.has(signature(y))){seen.add(signature(y));todo.push(y);stats.mixedMacroExchanges=(stats.mixedMacroExchanges||0)+1;}}
  }
 }
 function macroService(localAlive){
  const j=macroJobs.take();if(!j||!valid(j.s)||!localAlive())return;const {s,m,z}=j,keep=s.ids.filter((_,i)=>m&(1<<i)),h=keep.length;let cur=s;
  const step=COST[z]+2*h-1;stats.mixedMacroScans=(stats.mixedMacroScans||0)+1;
  for(let k=1;k<=Math.min(horizon-s.w,Math.floor((cap-s.c)/step))&&localAlive();k++){
   cur=wash(cur,k===1?m:cur.mask,z);stats.graphWash++;stats.mixedMacroWashes=(stats.mixedMacroWashes||0)+1;if(!valid(cur))break;
   let n=null;const node=()=>n||(n=link(cur,s,{kind:'wash',mask:m,z,count:k}));const nHeld=held(cur);
   if(nHeld===goals.length){finish(node());continue;}
   if(nHeld>h){if(nHeld===2)macroSchedule(node());else mixedFinishSchedule(node());}
   if(positions(cur).length)macroClosure(node(),localAlive);
   if(h!==2||z!==4)continue;
   // Prioritize collision-capable temporary carriers; other layouts
   // retain a short scan and the general graph remains available.
   const indices=Array.from({length:cur.ids.length},(_,i)=>i);
   const possible=i=>(carrierFamilies.get(4).get(families[cur.ids[i]])||[]).some(id=>!keep.includes(id));
   if(mixedCarrierRefinement)indices.sort((a,b)=>Number(possible(b))-Number(possible(a)));
   for(const i of indices){if(!localAlive())break;
    const id=cur.ids[i];if(cur.mask&(1<<i)||goal.has(id)||!lower(id))continue;
    const mask=cur.mask|(1<<i),key=model.projectedWashKey(cur,mask,4),old=macroCarrierSeen.get(key)||[];
    if(old.some(x=>x.c<=cur.c&&x.w<=cur.w))continue;
    let v=cur;const parent=node(),limit=Math.min(mixedCarrierRefinement&&!possible(i)?8:48,horizon-cur.w,Math.floor((cap-cur.c)/10));if(mixedCarrierRefinement&&!possible(i))stats.mixedMacroShortCarrierJobs=(stats.mixedMacroShortCarrierJobs||0)+1;stats.mixedMacroCarrierJobs=(stats.mixedMacroCarrierJobs||0)+1;
    let a=1;for(;a<=limit&&localAlive();a++){
     v=wash(v,a===1?mask:v.mask,4);stats.graphWash++;stats.mixedMacroCarrierWashes=(stats.mixedMacroCarrierWashes||0)+1;if(!valid(v))break;
     if(held(v)<3&&!positions(v).length)continue;const x=link(v,parent,{kind:'wash',mask,z:4,count:a});
     if(held(v)>=3)mixedFinishSchedule(x);if(positions(v).length)macroClosure(x,localAlive);
    }
    if(a>limit||!valid(v))macroCarrierSeen.set(key,[...old.filter(x=>!(cur.c<=x.c&&cur.w<=x.w)),{c:cur.c,w:cur.w}]);
   }
  }
 }

 function mixedFinishSchedule(s){
  if(!mixedPolicy||held(s)<2||s.c>=cap)return;retainMixedPrefix(s);macroSchedule(s);
  const h=held(s);const mk=mixedGoalKey(s),mc=stats.mixedGoalCosts||(stats.mixedGoalCosts={});mc[mk]=Math.min(mc[mk]??Infinity,s.c);for(let mask=1;mask<1<<s.ids.length;mask++){
   const ids=s.ids.filter((_,i)=>mask&(1<<i));if(!ids.every(id=>goal.has(id)))continue;
   if(ids.length===3&&h===3){const key=model.projectedWashKey(s,mask,4),old=mixedTailSeen.get(key)||[];if(old.some(v=>v.c<=s.c&&v.w<=s.w))continue;mixedTailSeen.set(key,[...old.filter(v=>!(s.c<=v.c&&s.w<=v.w)),{c:s.c,w:s.w}]);const missing=goals.find(id=>!ids.includes(id));const job={s,mask,z:4,rank:s.c-(grades[missing]<4?850:0)};stats.mixedTerminalJobs=(stats.mixedTerminalJobs||0)+1;if(mixedImmediateTail&&grades[missing]<4){stats.mixedImmediateTailScans=(stats.mixedImmediateTailScans||0)+1;mixedFinishProbe(job);}else mixedTail.push(job);}
   if(ids.length===2&&(mixedPairDiversity||ids.every(id=>grades[id]===4)))for(const z of [...new Set([Math.max(3,s.z),4])]){const key=model.projectedWashKey(s,mask,z),old=mixedPairSeen.get(key)||[];if(old.some(v=>v.c<=s.c&&v.w<=s.w))continue;mixedPairSeen.set(key,[...old.filter(v=>!(s.c<=v.c&&s.w<=v.w)),{c:s.c,w:s.w}]);mixedPair.push({s,mask,z,group:ids.slice().sort((a,b)=>a-b).join(','),rank:s.c+(z===4?100:0)-mixedPairPurplePriority*ids.filter(id=>grades[id]===4).length});stats.mixedPairJobs=(stats.mixedPairJobs||0)+1;}
  }
 }
 function mixedFinishService(){const j=mixedTail.take();if(j)mixedFinishProbe(j);}
 function mixedFinishProbe(j){
  if(!j||!valid(j.s))return;const {s,mask}=j,key=model.projectedWashKey(s,mask,4),old=mixedTailDone.get(key)||[];
  if(mixedTerminalDedup&&old.some(x=>x.c<=s.c&&x.w<=s.w)){stats.mixedTerminalCacheHits=(stats.mixedTerminalCacheHits||0)+1;return;}
  let cur=s,complete=false;const rejected=stats.graphRejected;stats.mixedTerminalScans=(stats.mixedTerminalScans||0)+1;
  const remember=()=>{if(mixedTerminalDedup&&stats.graphRejected===rejected){mixedTailDone.set(key,[...old.filter(x=>!(s.c<=x.c&&s.w<=x.w)),{c:s.c,w:s.w}]);if(mixedTailDone.size>40000)mixedTailDone.delete(mixedTailDone.keys().next().value);}};
  let k=1;for(;alive()&&k<=Math.min(horizon-s.w,Math.floor((cap-s.c)/10));k++){
   cur=wash(cur,k===1?mask:cur.mask,4);stats.graphWash++;if(!valid(cur)){complete=true;break;}
   const node=()=>link(cur,s,{kind:"wash",mask,z:4,count:k});if(held(cur)===4){finish(node());complete=true;break;}
   if(positions(cur).length){const x=node(),todo=[x],seen=new Set([signature(x)]);for(let i=0;i<todo.length&&i<24&&alive();i++)for(const p of positions(todo[i])){const t=exLink(todo[i],p);if(!t||seen.has(signature(t)))continue;seen.add(signature(t));if(held(t)===4){finish(t);remember();return;}if(t.ex-x.ex<8)todo.push(t);}}
  }
  if(complete||k>Math.min(horizon-s.w,Math.floor((cap-s.c)/10)))remember();
 }
 // Two retained purple targets may be cheaper than two purple + a lower
 // target. Explore both late opening and four-slot streams. A fresh third
 // purple gets a full one-slot finishing scan, not a generic queue race.
 function mixedPairService(){const j=mixedPair.take();if(!j||!valid(j.s))return;const {s,mask,z}=j;let cur=s;stats.mixedPairScans=(stats.mixedPairScans||0)+1;const stepCost=COST[z]+3;
  for(let k=1;alive()&&k<=Math.min(horizon-s.w,Math.floor((cap-s.c)/stepCost));k++){cur=wash(cur,k===1?mask:cur.mask,z);stats.graphWash++;stats.mixedPairWashes=(stats.mixedPairWashes||0)+1;if(!valid(cur))break;let n=null;const node=()=>n||(n=link(cur,s,{kind:"wash",mask,z,count:k}));if(held(cur)===4){finish(node());continue;}if(held(cur)>=3){mixedFinishSchedule(node());if(mixedPurpleHeld(cur)>=3){stats.mixedPairThirdPurple=(stats.mixedPairThirdPurple||0)+1;if(!mixedImmediateTail)mixedFinishService();}}
   if(positions(cur).length){const x=node(),todo=[x],seen=new Set([signature(x)]);for(let i=0;i<todo.length&&i<16&&alive();i++)for(const p of positions(todo[i])){const t=exLink(todo[i],p);if(!t||seen.has(signature(t)))continue;seen.add(signature(t));if(held(t)===4){finish(t);continue;}if(held(t)>=3){mixedFinishSchedule(t);if(mixedPurpleHeld(t)>=3){stats.mixedPairThirdPurple=(stats.mixedPairThirdPurple||0)+1;if(!mixedImmediateTail)mixedFinishService();}}if(t.ex-x.ex<5)todo.push(t);}}
  }
 }
 const heap=new Heap(),lanes=Array.from({length:4},()=>new Heap()),dom=new Map(),buckets=new Map();let turn=0;const schedule=[3,2,3,1,2,0,3,2,1,0];
 function take(){if(policy==="baseline")return heap.take();for(let n=0;n<schedule.length;n++){const lane=lanes[schedule[turn++%schedule.length]];while(lane.size){const e=lane.take();if(e.active&&dom.get(e.sig)===e.s)return e;}}return null;}
 const pending=()=>policy==="baseline"?heap.size:lanes.reduce((a,b)=>a+b.size,0);
 function push(s){if(!valid(s))return;macroSchedule(s);const h=held(s);if(h){stats.graphMilestones[h]=Math.min(stats.graphMilestones[h]??Infinity,s.c);if(mixedPolicy){const key=mixedGoalKey(s);const m=stats.mixedGoalCosts||(stats.mixedGoalCosts={});m[key]=Math.min(m[key]??Infinity,s.c);}}if(h===goals.length){finish(s);return;}directSchedule(s);if(mixedPolicy)mixedFinishSchedule(s);
  const sig=signature(s),old=dom.get(sig);if(old&&old.c<=s.c&&old.w<=s.w){stats.graphDominated++;return;}
  // Scheduling quota, not state equivalence: retain distinct RNG and slot/lock order.
  const bkey=[s.z,h,protect(s),Math.min(18,s.ex),Math.floor(s.w/48),s.ids.filter(id=>grades[id]===4).join(','),...(mixedPolicy?[mixedGoalKey(s),s.ids.filter(id=>grades[id]<4&&goal.has(id)).join(',')]:[])].join('|');const r=rank(s),b=buckets.get(bkey)||[];
  // A score is not state equivalence. Keep distinct initialized streams even
  // when they share a purple set and wash band; evict redundant streams first.
  if(policy==="relay"&&b.length>=5&&s.luck!=null&&!b.some(e=>e.s.luck===s.luck)){
   const counts=new Map();for(const e of b)counts.set(e.s.luck,(counts.get(e.s.luck)||0)+1);const j=b.findLastIndex(e=>counts.get(e.s.luck)>1);
   if(j>=0){const [drop]=b.splice(j,1);drop.active=false;if(dom.get(drop.sig)===drop.s)dom.delete(drop.sig);}
  }
  if(b.length>=5&&r>=b.at(-1).rank)return;
  const entry={s,rank:r,sig,active:true,bkey};b.push(entry);b.sort((a,b)=>a.rank-b.rank);if(b.length>5){const drop=b.pop();drop.active=false;if(dom.get(drop.sig)===drop.s)dom.delete(drop.sig);}buckets.set(bkey,b);dom.set(sig,s);if(policy==="baseline")heap.push(entry);else lanes[h].push(entry);stats.graphMaxQueue=Math.max(stats.graphMaxQueue,pending());
 }
 // One macro transition retains an exact native lock configuration and scans
 // its events. A different lock changes RNG, so every mask is simulated anew.
 function stream(parent,mask,z,length,visit){let s=parent;for(let i=1;i<=length;i++){s=wash(s,i===1?mask:s.mask,z);stats.graphWash++;if(!valid(s))break;const op={kind:'wash',mask,z,count:i};visit(s,()=>link(s,parent,op),i);if((i&63)===0&&!alive())break;}}
 // Initial seed search: enumerate natural low-family origins, two locked
 // precursors and delayed first collision. The chosen seed is scored by the
 // actual resulting exchange stream, not by a particular wash index.
 const seedHeap=[];const seedBuckets=new Map(),seedSeen=new Map(),seedStreams=new Map(),bridgeRoots=createRootPool(signature);
 function seedCandidate(n){if(!valid(n))return;for(const i of positions(n)){const x=exLink(n,i);if(!x)continue;if(held(x)===goals.length){finish(x);continue;}const k=signature(x),old=seedSeen.get(k)||[];if(old.some(v=>v.c<=x.c&&v.w<=x.w))continue;seedSeen.set(k,[...old.filter(v=>!(x.c<=v.c&&x.w<=v.w)),{c:x.c,w:x.w}]);stats.graphSeeds++;
  const q=quality(x),r=x.c-350*held(x)-180*protect(x)-400*q.cover+30*q.span+10*q.first-(policy==="relay"?200*positions(x).length:0);if(["relay","bridge"].includes(policy)){const k=x.z+":"+x.luck,old=seedStreams.get(k);if(!old||r<old.rank)seedStreams.set(k,{s:x,rank:r});}// Different lower slots/locks are different relay opportunities even
  // when the initialized luck sequence is identical. Reserve distinct roots.
  if(policy==="bridge"){const next=new Set(preview(x,5).map(id=>families[id])),readiness=x.ids.filter(id=>grades[id]<4&&next.has(families[id])).length;bridgeRoots.add(x,r-(preparedPolicy?250:110)*readiness-(preparedPolicy?230:100)*positions(x).length-(oracle&&(!terminalPolicy||protect(x)>0)?oracle.priority(x):0));}
  if(mixedPolicy){bridgeRoots.add(x,r-250*mixedPurpleHeld(x)-120*positions(x).length);macroSchedule(x);}
  const group=[x.z,Math.floor(x.w/40),x.ids.filter(id=>grades[id]===4).join(','),Math.floor(q.span/6),...(mixedPolicy?[mixedGoalKey(x),x.ids.filter(id=>grades[id]<4).map(id=>families[id]).join(',')]:[])].join('|');const a=seedBuckets.get(group)||[];if(a.length>=3&&a.at(-1).rank<=r)continue;a.push({s:x,rank:r});a.sort((a,b)=>a.rank-b.rank);if(a.length>3)a.pop();seedBuckets.set(group,a);
 }}
 const familyPurple=new Set(ORDER.filter(id=>grades[id]===4).map(id=>families[id]));const lower=id=>grades[id]<4&&familyPurple.has(families[id]);
 if(!prefixCandidates.length||retainInitial)push(start);
 // Transfer only independently replayed in-run prefixes into the graph;
 // replay the entire chain again from the original state before acceptance.
 if(Array.isArray(prefixCandidates)){for(const prefix of prefixCandidates.slice(0,mixedPrefixLimit)){
  if(!alive())break;let n;if(mixedPolicy&&projectPrefixes){n=projectPrefix(model,start,prefix);if(n)stats.graphProjectedPrefixes=(stats.graphProjectedPrefixes||0)+1;}else{const s=applyPrefix({prefix,base,talents,getState,setState,washMulti,exchangeTalent});if(s)n={...model.normalize(s),prefix:copy(prefix)};}
  if(n&&valid(n)){stats.graphPrefixesAccepted++;push(n);}else stats.graphPrefixesRejected++;
 }restore(base);}
 if(!stats.graphPrefixesAccepted)push(start);
 const seedUntil=Date.now()+Math.floor(timeBudgetMs*(mixedRootBudgetFraction??(stats.graphPrefixesAccepted?(mixedPolicy&&mixedRootWithPrefixes?.22:0):.35)));const originGroups=[];
 if(start.luck==null&&(!stats.graphPrefixesAccepted||(mixedPolicy&&mixedRootWithPrefixes))){for(let z=Math.max(1,start.z);z<=4&&alive();z++){const rows=[];stream(start,0,z,Math.min(horizon,Math.floor(cap/COST[z])),(s,make)=>{if(s.ids.some(id=>grades[id]===4)||s.ids.some(lower))rows.push(make());});originGroups.push(rows);}
 // Process chronological rounds across aptitude branches. Early and late
 // roots both participate, with gold-adjacent rows first within each band.
 const bands=new Map();for(const rows of originGroups)for(const n of rows){const k=Math.floor(n.w/40)+':'+n.z;if(!bands.has(k))bands.set(k,[]);bands.get(k).push(n);}
 const ordered=[...bands.values()];for(const b of ordered)b.sort((a,b)=>a.c-b.c);
 outer:for(let j=0;ordered.some(b=>j<b.length);j++)for(const b of ordered){if(Date.now()>=seedUntil||!alive())break outer;const n=b[j];if(!n)continue;stats.graphRootScans++;if(held(n)||positions(n).length)push(n);if(positions(n).length)seedCandidate(n);
  for(let i=0;i<n.ids.length;i++){if(!lower(n.ids[i])&&!(mixedPolicy&&goal.has(n.ids[i])))continue;const delaySeen=new Set();for(const z of mixedPolicy?[...new Set([n.z,4])]:[4])stream(n,1<<i,z,mixedPolicy?24:12,(s,make,k)=>{
   if(positions(s).length){const hit=make();seedCandidate(hit);
    if(mixedPolicy)for(const p of positions(s))for(let h=0;h<s.ids.length;h++){if(h===p||families[s.ids[h]]!==families[s.ids[p]]||h>p&&grades[s.ids[h]]!==4)continue;
     const mask=(1<<p)|(1<<h),key=s.ids[h]+":"+s.ids[p]+":"+z+":"+Math.floor(k/8);if(delaySeen.has(key))continue;delaySeen.add(key);
     for(const dz of [...new Set([z,4])]){if(dz<=2)continue;stream(hit,mask,dz,Math.min(48,Math.floor((cap-hit.c)/(COST[dz]+3))),(t,mk)=>{if(positions(t).length){stats.mixedDelayedCollisionSeeds=(stats.mixedDelayedCollisionSeeds||0)+1;seedCandidate(mk());}});if(Date.now()>=seedUntil)return;}
    }
   }if(held(s))push(make());
   for(let h=1;h<s.ids.length;h++){if(!lower(s.ids[h]))continue;const pair=make();if(z<3)return;stream(pair,1|(1<<h),z,18,(t,mk)=>{
    if(!positions(t).length)return;const hit=mk();seedCandidate(hit);
    for(const p of positions(t)){if(p<2||z<4)continue;stream(hit,3|(1<<p),z,28,(v,mv)=>{if(positions(v).length)seedCandidate(mv());});}
    if(mixedPolicy&&z===3){for(const p of positions(t))for(let h=0;h<t.ids.length;h++)if(h!==p&&families[t.ids[h]]===families[t.ids[p]]&&(h<p||grades[t.ids[h]]===4)){const pair=(1<<h)|(1<<p);stream(hit,pair,z,24,(v,mv)=>{if(positions(v).length)seedCandidate(mv());});}}
   });if(Date.now()>=seedUntil)return;}
  });if(Date.now()>=seedUntil)break;}
 }
 }
 for(const rows of seedBuckets.values())seedHeap.push(...rows);if(["relay","bridge"].includes(policy))seedHeap.push(...seedStreams.values());stats.graphSeedUnique=seedStreams.size;seedHeap.sort((a,b)=>a.rank-b.rank);
 // Include different seed windows rather than selecting only cheapest first exchange.
 const seenStream=new Set();for(const {s} of seedHeap){if(seenStream.size>=(policy==="baseline"?256:768))break;const k=s.luck+':'+s.ids.filter(id=>grades[id]===4).join(',');if(seenStream.has(k))continue;seenStream.add(k);push(s);}
 if(mixedPolicy){const counts=bridgeRoots.seal();stats.mixedRootStreams=counts.streams;stats.mixedRootVariants=counts.variants;for(let i=0;i<640&&alive();i++){const e=bridgeRoots.take(valid,i%3===0);if(!e)break;push(e.s);stats.mixedRootAdmitted=(stats.mixedRootAdmitted||0)+1;}}
 stats.graphSeedRetained=seenStream.size;stats.graphSeedMs=Date.now()-started;
 if(mixedPolicy&&mixedCarrierMacro&&macroJobs.size){const until=Date.now()+Math.floor((deadline-Date.now())*mixedMacroBudgetFraction),localAlive=()=>alive()&&Date.now()<until;while(macroJobs.size&&localAlive())macroService(localAlive);}

 // Exchange-epoch beam: every global edge consumes a genuine exchange.
 // Local setup edges prepare lower-family conflicts without assuming RNG.
 if(policy==="bridge"&&alive()){
  const end=Date.now()+Math.floor((deadline-Date.now())*(oracle||preparedPolicy ? .85 : .68)),localAlive=()=>alive()&&Date.now()<end;
  const queues=Array.from({length:33},()=>createEpochQueue()),seen=new Map(),groups=new Map(),globalQueue=new Heap();let turn=0,priorityTurn=0,rootTurn=0;
  const tailQueue=createEpochQueue(),tailSeen=new Map();let tailPending=0;
  let rootBudgetTurn=0;
  const futureFamilies=new Map();function future(s){const k=s.z+':'+(s.luck??s.seed);let f=futureFamilies.get(k);if(f)return f;f=new Set(preview(s,4).map(id=>families[id]));if(futureFamilies.size>=10000)futureFamilies.clear();futureFamilies.set(k,f);return f;}
  function score(s){const q=quality(s),f=future(s);return s.c-1150*held(s)-220*protect(s)-160*q.cover+12*q.span-(preparedPolicy?260:125)*s.ids.filter(id=>grades[id]<4&&f.has(families[id])).length-(preparedPolicy?250:110)*positions(s).length-(oracle&&(!terminalPolicy||protect(s)>0)?oracle.priority(s):0)-(carrierPolicy?115*Math.min(s.ex,22):0);}
  // Terminal acquisition lane: retain even non-goal purples that are part
  // of a proven free-exchange layout. Scan real natural RNG in resumable jobs.
  const oracleQueue=new Heap(),oracleWorst=new Heap(),oracleSeen=new Map(),oracleActive=new Map(),oracleGroups=new Map();let oraclePending=0;
  function oracleRemove(job){if(!job.active)return;job.active=false;oraclePending--;const active=oracleActive.get(job.scanKey);if(active){active.delete(job);if(!active.size)oracleActive.delete(job.scanKey);}const rows=oracleGroups.get(job.group);if(rows){const j=rows.indexOf(job);if(j>=0)rows.splice(j,1);if(!rows.length)oracleGroups.delete(job.group);}}
  function oracleAdmit(job){const limit=terminalPolicy?384:1024;let rows=oracleGroups.get(job.group)||[];if(rows.length>=2){if(rows.at(-1).rank<=job.rank)return false;oracleRemove(rows.at(-1));}
   while(oracleWorst.size&&!oracleWorst.a[0].job.active)oracleWorst.take();if(oraclePending>=limit){const worst=oracleWorst.a[0]?.job;if(!worst||worst.rank<=job.rank)return false;oracleWorst.take();oracleRemove(worst);}
   rows=oracleGroups.get(job.group)||[];job.active=true;rows.push(job);rows.sort((a,b)=>a.rank-b.rank);oracleGroups.set(job.group,rows);oraclePending++;const active=oracleActive.get(job.scanKey)||new Set();active.add(job);oracleActive.set(job.scanKey,active);oracleQueue.push(job);oracleWorst.push({rank:-job.rank,job});return true;
  }
  function oracleRank(s,t,n,mask){return s.c-1850*n-320*Number(t.steps>0)+95*t.distance-(pop(mask)>n?160:0);}
  function oracleEnqueue(s,mask,t,n){if(!valid(s)||s.c>=cap||pop(mask)>=4||pop(mask)<(terminalPolicy?1:2))return;const kept=s.ids.filter((_,i)=>mask&(1<<i)),target=t.ids.join(','),sig=[model.projectedWashKey(s,mask,4),target,t.luck??'-'].join('|'),old=oracleSeen.get(sig)||[];if(old.some(x=>x.c<=s.c&&x.w<=s.w)||[...(oracleActive.get(sig)||[])].some(x=>x.s.c<=s.c&&x.s.w<=s.w))return;
   const group=[s.luck,target,kept.join(','),Math.floor(s.w/48)].join('|'),job={s,cur:s,mask,t,n,offset:0,rank:oracleRank(s,t,n,mask),group,scanKey:sig,active:true};if(!oracleAdmit(job))return;stats.graphOracleJobs++;
  }
  function oracleSchedule(s){if(!oracle||s.z!==4||s.luck==null||!valid(s)||s.c>=cap)return;const plans=[...oracle.exact(s.luck).map(t=>({...t,distance:0,prefix:[],luck:s.luck})),...oracle.look(s).filter(t=>t.distance>0&&t.distance<=(terminalPolicy?3:5)&&t.prefix.some(id=>!s.ids.includes(id)))];
   for(const t of plans){let mask=0;for(let i=0;i<s.ids.length;i++)if(t.ids.includes(s.ids[i]))mask|=1<<i;const n=pop(mask);if(n===0||n>=4||!t.steps&&n<3)continue;
    const special=terminalPolicy&&t.steps>0&&t.distance<=2&&s.ids.some(id=>t.ids.includes(id)&&!goal.has(id));if(n>=2||special)oracleEnqueue(s,mask,t,n);
    if(t.distance>0&&n<3)for(let i=0;i<s.ids.length;i++)if(!(mask&(1<<i))&&grades[s.ids[i]]===4)oracleEnqueue(s,mask|(1<<i),t,n);
   }
  }
  function oracleService(){let job;while(oracleQueue.size){const x=oracleQueue.take();if(x.active){job=x;break;}}if(!job)return;oracleRemove(job);let {s,cur,mask,t,n,offset}=job;stats.graphOracleScans++;const completed=()=>{const old=oracleSeen.get(job.scanKey)||[];oracleSeen.set(job.scanKey,[...old.filter(x=>!(s.c<=x.c&&s.w<=x.w)),{c:s.c,w:s.w}]);};const kept=s.ids.filter((_,i)=>mask&(1<<i)),lowerQuota=new Set();
   for(let j=0;j<(pop(mask)===3?256:96)&&localAlive();j++){cur=wash(cur,offset===0?mask:cur.mask,4);stats.graphWash++;stats.graphBridgeScans++;if(!valid(cur)){completed();return;}offset++;stats.graphOracleWashes++;const nextN=cur.ids.filter(id=>t.ids.includes(id)).length;let node=null;const linked=()=>node||(node=link(cur,s,{kind:'wash',mask,z:4,count:offset}));
    if(nextN>n||held(cur)===goals.length){if(nextN===4){const start=linked(),todo=[start],seen=new Set([signature(start)]);for(let k=0;k<todo.length&&k<128&&localAlive();k++){const x=todo[k];if(held(x)===goals.length){finish(x);break;}if(x.ex-start.ex>=12)continue;for(const i of positions(x)){const y=exLink(x,i);if(y&&!seen.has(signature(y))){seen.add(signature(y));todo.push(y);}}}}else{const next=linked();put(next,s.ex);oracleSchedule(next);}}
    if(t.distance>0)for(const i of positions(cur)){const x=exLink(linked(),i);if(x&&x.ids.filter(id=>t.ids.includes(id)).length>nextN){stats.graphOracleCarrierHits=(stats.graphOracleCarrierHits||0)+1;put(x,s.ex+1);oracleSchedule(x);}}
    // Two retained layout purples and one rolled lower allow a genuine
    // one-slot collision scan. Do not require the temporary source family to
    // be a requested talent family: the exact exchange output is checked.
    if(terminalPolicy&&t.distance>0&&n===2&&pop(mask)===2&&cur.luck===s.luck){for(let i=0;i<cur.ids.length;i++){const id=cur.ids[i];if(kept.includes(id)||!lower(id))continue;const tag=families[id]+':'+Math.floor(offset/48);if(lowerQuota.has(tag))continue;lowerQuota.add(tag);oracleEnqueue(linked(),cur.mask|(1<<i),t,n);stats.graphOracleLowerJobs=(stats.graphOracleLowerJobs||0)+1;}}
   }if(valid(cur)&&cur.c<cap&&cur.w<horizon){oracleAdmit({...job,cur,offset,rank:oracleRank(cur,t,n,mask)});}else completed();
  }
  function put(s,d,origin=s.z+':'+s.luck){if(!valid(s))return;if(held(s)===goals.length){finish(s);return;}if(!terminalPolicy)oracleSchedule(s);directSchedule(s);const sig=signature(s),old=seen.get(sig);if(old&&old.c<=s.c&&old.w<=s.w)return;if(macroPolicy)planSchedule(s);const r=score(s),k=[d,s.z,s.luck,s.ids.filter(id=>goal.has(id)).sort((a,b)=>a-b).join(','),positions(s).map(i=>families[s.ids[i]]).sort((a,b)=>a-b).join(','),s.ids.filter(id=>grades[id]===4&&!goal.has(id)).map(id=>families[id]).sort((a,b)=>a-b).join(','),...(planned?[Math.floor(s.w/48)]:[]),...(carrierPolicy?[s.ids.map(id=>grades[id]<4&&future(s).has(families[id])?"l"+families[id]:grades[id]===4?"p"+id:"_" ).join(","),s.mask,Math.floor(s.w/48)]:[])].join('|'),b=groups.get(k)||[];
   const limit=carrierPolicy?2:planned?5:3;if(planned){const layout=s.ids.join(',')+':'+s.mask;const same=b.filter(e=>e.s.ids.join(',')+':'+e.s.mask===layout);if(same.length>=2){const worst=same.at(-1);if(worst.rank<=r)return;worst.active=false;b.splice(b.indexOf(worst),1);if(seen.get(worst.sig)===worst.s)seen.delete(worst.sig);}}
   if(b.length>=limit&&r>=b.at(-1).rank)return;const e={s,d,rank:r,sig,k,active:true,origin};b.push(e);b.sort((a,b)=>a.rank-b.rank);if(b.length>limit){const x=b.pop();x.active=false;if(seen.get(x.sig)===x.s)seen.delete(x.sig);}groups.set(k,b);seen.set(sig,s);queues[Math.min(32,d)].push(e);if(oracle||carrierPolicy)globalQueue.push(e);stats.graphBridgeGenerated++;}
  // Round-robin the exact root variants across streams; never let one
  // low-cost purple summary erase a useful lower/lock layout.
  // Cost-first short collision hops are independent of the goal-count beam.
  // They spend at most two paid preparation segments before the next actual
  // exchange. All legal lock masks are considered; scoring cannot make an
  // invalid collision legal. A deep inexpensive relay can survive with no
  // direct target yet. Longer waits remain in the regular terminal lanes.
  const hopHeap=new Heap(),hopWorst=new Heap(),hopSeen=new Map(),hopGroups=new Map(),hopActive=new Map();let hopPending=0,hopTurn=0;
  if(costHopPolicy)Object.assign(stats,{graphHopExpanded:0,graphHopGenerated:0,graphHopWashes:0,graphHopSetups:0,graphHopMaxExchange:0,graphHopDuplicateRejected:0});
  function removeHop(e){if(!e.active)return;e.active=false;hopPending--;const pending=hopActive.get(e.sig);if(pending){pending.delete(e);if(!pending.size)hopActive.delete(e.sig);}const a=hopGroups.get(e.group);if(a){const i=a.indexOf(e);if(i>=0)a.splice(i,1);if(!a.length)hopGroups.delete(e.group);}}
  function hopPush(s,origin){if(!costHopPolicy||!valid(s)||s.luck==null||s.ex>48||!s.ids.some(id=>grades[id]===4))return;const sig=signature(s),old=hopSeen.get(sig)||[],active=[...(hopActive.get(sig)||[])];if(old.some(v=>v.c<=s.c&&v.w<=s.w)||active.some(v=>v.s.c<=s.c&&v.s.w<=s.w)){stats.graphHopDuplicateRejected++;return;}for(const v of active)if(s.c<=v.s.c&&s.w<=v.s.w)removeHop(v);const group=[origin,s.ex,s.ids.filter(id=>grades[id]===4).join(','),s.ids.filter(id=>lower(id)).map(id=>families[id]).join(',')].join('|'),rank=s.c-280*s.ex-220*protect(s)-100*held(s)-70*positions(s).length;const a=hopGroups.get(group)||[];if(a.length>=3&&a.at(-1).rank<=rank)return;
   while(hopWorst.size&&!hopWorst.a[0].e.active)hopWorst.take();if(hopPending>=1200){const worst=hopWorst.a[0]?.e;if(!worst||worst.rank<=rank)return;hopWorst.take();removeHop(worst);}const e={s,origin,sig,group,rank,active:true};const rows=hopGroups.get(group)||[];rows.push(e);rows.sort((x,y)=>x.rank-y.rank);hopGroups.set(group,rows);hopPending++;const pend=hopActive.get(sig)||new Set();pend.add(e);hopActive.set(sig,pend);hopHeap.push(e);hopWorst.push({rank:-rank,e});if(rows.length>3)removeHop(rows.at(-1));stats.graphHopGenerated++;}
  // Expand the entire local free-exchange component before selecting paid
  // preparation edges. A free exchange must not compete with unrelated roots
  // simply to get its next legal lock/wash action considered.
  const macroDone=new Map(),microDone=new Map();
  function microFollow(x,origin){
   if(!macroPolicy||!positions(x).length||!localAlive())return;
   const queue=[x],seenLocal=new Set([signature(x)]);for(let at=0;at<queue.length&&at<12&&localAlive();at++){
    const s=queue[at];if(s.ex-x.ex>=6)continue;for(const i of positions(s)){const y=exLink(s,i);if(!y||seenLocal.has(signature(y)))continue;seenLocal.add(signature(y));queue.push(y);terminal(y,y.ex,origin);hopPush(y,origin);stats.graphMicroFree=(stats.graphMicroFree||0)+1;}
   }
   for(const s of queue){if(!localAlive())break;const masks=new Set();for(const i of positions(s))for(let j=0;j<s.ids.length;j++)if(i!==j&&families[s.ids[i]]===families[s.ids[j]]&&(j<i||grades[s.ids[j]]===4)){const pair=(1<<i)|(1<<j);masks.add(pair);for(let k=0;k<s.ids.length;k++)if(!(pair&(1<<k))&&(grades[s.ids[k]]===4||lower(s.ids[k])))masks.add(pair|(1<<k));}
    for(const m of masks){if(!localAlive())break;const key=model.projectedWashKey(s,m,4),old=microDone.get(key)||[];if(old.some(v=>v.c<=s.c&&v.w<=s.w))continue;let cur=s,complete=true;for(let j=1;j<=4;j++){if(!localAlive()){complete=false;break;}cur=wash(cur,j===1?m:cur.mask,4);stats.graphWash++;stats.graphMicroWashes=(stats.graphMicroWashes||0)+1;if(!valid(cur))break;const node=link(cur,s,{kind:'wash',mask:m,z:4,count:j});if(held(cur)===goals.length){finish(node);continue;}for(const i of positions(cur)){const y=exLink(node,i);if(y){terminal(y,y.ex,origin);hopPush(y,origin);stats.graphMicroPaid=(stats.graphMicroPaid||0)+1;}}}if(complete){microDone.set(key,[...old.filter(v=>!(s.c<=v.c&&s.w<=v.w)),{c:s.c,w:s.w}]);if(microDone.size>18000)microDone.delete(microDone.keys().next().value);}}
   }
  }
  // A fixed exchange stream may need two lower carriers at once: one for
  // the natural source purple, the other for its replacement. Search this
  // lock ladder explicitly from a retained anchor, even with no collision yet.
  const ladderDone=new Map();
  function anchorLadder(s,origin){
   if(!macroPolicy||s.z!==4||s.luck==null||!valid(s)||!localAlive())return;
   const anchors=s.ids.map((id,i)=>({id,i})).filter(x=>grades[x.id]===4&&(directRelevant.has(x.id)||goal.has(x.id)));
   for(const {id,i} of anchors){if(!localAlive())break;const mask=1<<i,key=model.projectedWashKey(s,mask,4),old=ladderDone.get(key)||[];if(old.some(v=>v.c<=s.c&&v.w<=s.w))continue;
    const target=preview(s,12).find(x=>x!==id),tf=families[target];if(target==null||!familyPurple.has(tf))continue;
    // The destination family need not itself have a lower carrier if it
    // completes a natural goal; that case is handled by the direct solver.
    const hasCarrier=ORDER.some(x=>grades[x]<4&&families[x]===tf&&pools[4].has(x));if(!hasCarrier)continue;
    const rows=new Map();let cur=s,complete=true;
    for(let j=1;j<=64;j++){if(!localAlive()){complete=false;break;}cur=wash(cur,j===1?mask:cur.mask,4);stats.graphWash++;stats.graphLadderWashes=(stats.graphLadderWashes||0)+1;if(!valid(cur))break;
     const node=()=>link(cur,s,{kind:'wash',mask,z:4,count:j});for(let k=1;k<cur.ids.length;k++){const low=cur.ids[k];if(!lower(low))continue;const tag=low+':'+Math.floor(j/8);if(!rows.has(tag))rows.set(tag,{n:node(),low,k,j});}
    }
    // Diversity over time and actual carrier IDs, not just their family.
    const sorted=[...rows.values()].sort((a,b)=>a.j-b.j),bands=new Map();for(const row of sorted){const tag=Math.floor(row.j/8);if(!bands.has(tag))bands.set(tag,[]);bands.get(tag).push(row);}
    const order=[];for(let k=0;[...bands.values()].some(b=>k<b.length)&&order.length<48;k++)for(const b of bands.values()){if(b[k])order.push(b[k]);if(order.length>=48)break;}
    for(const row of order){if(!localAlive()){complete=false;break;}const first=row.n,m=first.mask|(1<<row.k),ff=families[row.low],second=new Map();let state=first;
     for(let j=1;j<=24;j++){if(!localAlive()){complete=false;break;}state=wash(state,j===1?m:state.mask,4);stats.graphWash++;stats.graphLadderWashes=(stats.graphLadderWashes||0)+1;if(!valid(state))break;
      const node=()=>link(state,first,{kind:'wash',mask:m,z:4,count:j});for(const x of positions(state)){const y=exLink(node(),x);if(y&&(positions(y).length||held(y)>held(s))){terminal(y,y.ex,origin);hopPush(y,origin);stats.graphLadderHits=(stats.graphLadderHits||0)+1;}}
      for(let k=2;k<state.ids.length;k++){const low=state.ids[k],f=families[low];if(!lower(low)||low===row.low||ff!==tf&&f!==tf||ff===tf&&f===tf)continue;const tag=low+':'+Math.floor(j/8);if(!second.has(tag))second.set(tag,{n:node(),m:state.mask|(1<<k),j});}
     }
     const selected=[...second.values()].sort((a,b)=>a.j-b.j).slice(0,8);for(const r of selected){let t=r.n;for(let j=1;j<=36;j++){if(!localAlive()){complete=false;break;}t=wash(t,j===1?r.m:t.mask,4);stats.graphWash++;stats.graphLadderWashes=(stats.graphLadderWashes||0)+1;if(!valid(t))break;const pos=positions(t);if(!pos.length)continue;const n=link(t,r.n,{kind:'wash',mask:r.m,z:4,count:j});for(const x of pos){const y=exLink(n,x);if(y&&(positions(y).length||held(y)>held(s))){terminal(y,y.ex,origin);hopPush(y,origin);microFollow(y,origin);stats.graphLadderHits=(stats.graphLadderHits||0)+1;}}}}
    }
    if(complete){ladderDone.set(key,[...old.filter(v=>!(s.c<=v.c&&s.w<=v.w)),{c:s.c,w:s.w}]);if(ladderDone.size>12000)ladderDone.delete(ladderDone.keys().next().value);}
    stats.graphLadderJobs=(stats.graphLadderJobs||0)+1;
   }
  }
  function collisionMacro(n,origin){
   const queue=[n],seenLocal=new Set([signature(n)]);const startX=n.ex;
   for(let at=0;at<queue.length&&at<24&&localAlive();at++){
    const s=queue[at];if(s.ex-startX>=10)continue;
    for(const i of positions(s)){const x=exLink(s,i);if(!x)continue;const k=signature(x);if(seenLocal.has(k))continue;seenLocal.add(k);queue.push(x);terminal(x,x.ex,origin);hopPush(x,origin);}
   }
   stats.graphMacroClosure=(stats.graphMacroClosure||0)+queue.length;
   for(const s of queue){if(!localAlive())break;const key=signature(s),old=macroDone.get(key)||[];if(old.some(v=>v.c<=s.c&&v.w<=s.w))continue;
    const pos=positions(s),pairs=[];for(const i of pos)for(let j=0;j<s.ids.length;j++){if(i!==j&&families[s.ids[i]]===families[s.ids[j]]&&(j<i||grades[s.ids[j]]===4))pairs.push((1<<i)|(1<<j));}
    if(!pairs.length){anchorLadder(s,origin);continue;}
    const masks=new Set(pairs),nextF=new Set(preview(s,4).map(id=>families[id]));for(const pair of pairs)for(let k=0;k<s.ids.length;k++){if(!(pair&(1<<k))&&(grades[s.ids[k]]===4||lower(s.ids[k])&&nextF.has(families[s.ids[k]])))masks.add(pair|(1<<k));}
    let complete=true;const follow=new Map();
    for(const m of masks){if(!localAlive()){complete=false;break;}const heldIds=s.ids.filter((_,i)=>m&(1<<i)),keep=new Set(heldIds);const nlocks=pop(m);let cur=s;const max=Math.min(nlocks===2?32:24,Math.floor((cap-s.c)/(COST[4]+2*nlocks-1)));
     for(let j=1;j<=max;j++){if(!localAlive()){complete=false;break;}cur=wash(cur,j===1?m:cur.mask,4);stats.graphWash++;stats.graphMacroWashes=(stats.graphMacroWashes||0)+1;if(!valid(cur))break;
      const make=()=>link(cur,s,{kind:'wash',mask:m,z:4,count:j});if(held(cur)===goals.length){finish(make());continue;}
      let node=null;const getNode=()=>node||(node=make());for(const i of positions(cur)){const x=exLink(getNode(),i);if(!x)continue;terminal(x,x.ex,origin);hopPush(x,origin);stats.graphMacroPaidExchange=(stats.graphMacroPaidExchange||0)+1;microFollow(x,origin);}
      if(nlocks!==2)continue;for(let i=0;i<cur.ids.length;i++){const id=cur.ids[i];if(keep.has(id)||!lower(id)||!nextF.has(families[id]))continue;const tag=[heldIds.join(','),id,Math.floor(j/8)].join('|'),v=follow.get(tag);if(!v||cur.c<v.s.c)follow.set(tag,{s:getNode(),m:cur.mask|(1<<i)});}
     }
    }
    // A newly rolled lower can be retained alongside the existing collision
    // pair for the next actual exchange. Reserve different families by cost.
    const familiesUsed=new Map();for(const row of [...follow.values()].sort((a,b)=>a.s.c-b.s.c)){if(!localAlive()){complete=false;break;}const id=row.s.ids.find((_,i)=>(row.m&(1<<i))&&!(row.s.mask&(1<<i))),f=families[id],used=familiesUsed.get(f)||0;if(used>=2||familiesUsed.size>=6&&!used)continue;familiesUsed.set(f,used+1);let cur=row.s;
     for(let j=1;j<=24;j++){if(!localAlive()){complete=false;break;}cur=wash(cur,j===1?row.m:cur.mask,4);stats.graphWash++;stats.graphMacroWashes=(stats.graphMacroWashes||0)+1;if(!valid(cur))break;const n=link(cur,row.s,{kind:'wash',mask:row.m,z:4,count:j});if(held(cur)===goals.length){finish(n);continue;}for(const i of positions(cur)){const x=exLink(n,i);if(x){terminal(x,x.ex,origin);hopPush(x,origin);stats.graphMacroPaidExchange=(stats.graphMacroPaidExchange||0)+1;microFollow(x,origin);}}}
    }
    if(complete){macroDone.set(key,[...old.filter(v=>!(s.c<=v.c&&s.w<=v.w)),{c:s.c,w:s.w}]);if(macroDone.size>12000)macroDone.delete(macroDone.keys().next().value);}
   }
  }
  function hopService(){let e;while(hopHeap.size){const x=hopHeap.take();if(x.active){e=x;break;}}if(!e)return;removeHop(e);const n=e.s,old=hopSeen.get(e.sig)||[];if(old.some(v=>v.c<=n.c&&v.w<=n.w)||!valid(n))return;hopSeen.set(e.sig,[...old.filter(v=>!(n.c<=v.c&&n.w<=v.w)),{c:n.c,w:n.w}]);stats.graphHopExpanded++;stats.graphHopMaxExchange=Math.max(stats.graphHopMaxExchange,n.ex);offerPrefix(n);singleSchedule(n);directSchedule(n);
   if(macroPolicy)collisionMacro(n,e.origin);
   const emit=s=>{for(const i of positions(s)){const x=exLink(s,i);if(!x)continue;terminal(x,x.ex,e.origin);hopPush(x,e.origin);}};emit(n);
   const setups=new Map(),seenMasks=new Map(),f=new Set([...preview(n,4).map(id=>families[id]),...n.ids.filter(id=>grades[id]===4).map(id=>families[id])]);
   function scan(s,m,z,limit,collect){const k=model.projectedWashKey(s,m,z)+':'+limit+':'+collect,old=seenMasks.get(k)||[];if(old.some(v=>v.c<=s.c&&v.w<=s.w))return;seenMasks.set(k,[...old.filter(v=>!(s.c<=v.c&&s.w<=v.w)),{c:s.c,w:s.w}]);let cur=s;const keep=s.ids.filter((_,i)=>m&(1<<i)),kept=new Set(keep),max=Math.min(limit,Math.floor((cap-s.c)/(COST[z]+(pop(m)?2*pop(m)-1:0))));
    for(let j=1;j<=max&&localAlive();j++){cur=wash(cur,j===1?m:cur.mask,z);stats.graphWash++;stats.graphHopWashes++;if(!valid(cur))break;let node=null;const linked=()=>node||(node=link(cur,s,{kind:'wash',mask:m,z,count:j}));if(held(cur)===goals.length){finish(linked());continue;}if(positions(cur).length)emit(linked());if(!collect)continue;
     const fresh=cur.ids.filter(id=>!kept.has(id)&&(grades[id]===4||lower(id)&&f.has(families[id])));for(const id of fresh){const idx=cur.ids.indexOf(id),tag=[id,keep.join(','),Math.floor(j/8)].join('|'),row={node:linked(),id,idx,rank:cur.c-100*protect(cur)-40*held(cur)-30*positions(cur).length};const old=setups.get(tag);if(!old||row.rank<old.rank)setups.set(tag,row);}
    }}
   for(let m=0;m<(1<<n.ids.length)&&localAlive();m++){if(pop(m)>=4)continue;const keep=n.ids.filter((_,i)=>m&(1<<i));if(!keep.some(id=>grades[id]===4||lower(id)))continue;scan(n,m,4,24,true);}
   // Select carrier events by cost, but reserve distinct observed families.
   const rows=[...setups.values()].sort((a,b)=>a.rank-b.rank),used=new Map();let selected=0;for(const a of rows){if(!localAlive()||selected>=12)break;const family=families[a.id],cnt=used.get(family)||0;if(cnt>=2)continue;used.set(family,cnt+1);selected++;stats.graphHopSetups++;const s=a.node;for(let m=0;m<(1<<s.ids.length)&&localAlive();m++){if(!(m&(1<<a.idx))||pop(m)<2||pop(m)>=4)continue;const keep=s.ids.filter((_,i)=>m&(1<<i));if(!keep.some(id=>grades[id]===4))continue;scan(s,m,4,20,false);}}
  }
  const retainedRoots=bridgeRoots.seal();stats.graphBridgeRootStreams=retainedRoots.streams;stats.graphBridgeRootVariants=retainedRoots.variants;
  function nextRoot(){const e=bridgeRoots.take(valid,!!oracle&&!terminalPolicy&&rootTurn++%3!==0);if(e){e.origin=e.s.z+':'+e.s.luck;stats.graphBridgeRootExpanded=(stats.graphBridgeRootExpanded||0)+1;hopPush(e.s,e.origin);}return e;}
  
  if(start.luck!=null||positions(start).length)put(start,0);
  if(stats.graphPrefixesAccepted)for(const b of buckets.values())for(const e of b)if(e.active&&e.s.prefix)put(e.s,0);
  // Terminal closure is an exact graph, not a guessed draw sequence. Use a
  // bounded free search immediately for target-rich collision states.
  const freeSeen=new Map();function terminal(x,d,origin){put(x,d,origin);if((!planned&&held(x)<2)||!positions(x).length)return;const sig=signature(x),old=freeSeen.get(sig);if(old&&old.c<=x.c&&old.w<=x.w)return;freeSeen.set(sig,{c:x.c,w:x.w});
   const todo=[{x,d}],visited=new Set([sig]);for(let k=0;k<todo.length&&k<(planned?12:32)&&localAlive();k++){const item=todo[k];if(item.d-d>=8)continue;for(const i of positions(item.x)){const y=exLink(item.x,i);if(!y)continue;const key=signature(y);if(visited.has(key))continue;visited.add(key);stats.graphBridgeTerminalFree=(stats.graphBridgeTerminalFree||0)+1;if(!planned||held(y)>held(x)||!positions(y).length||item.d+1-d>=8)put(y,item.d+1,origin);todo.push({x:y,d:item.d+1});}}}
  // Plan long locked scans independently of the immediate collision beam.
  // Every cursor is a genuine state reached with the original mask. Do not
  // spend the entire epoch on a long wait or treat an interrupted scan as done.
  function enqueueTail(s,m,z,origin,d,offset,cur){
   if(!planned||!valid(cur)||tailPending>=4096)return;
   const key=signature(cur),old=tailSeen.get(key);if(old&&old.c<=cur.c&&old.w<=cur.w)return;
   tailSeen.set(key,{c:cur.c,w:cur.w});tailPending++;const kept=s.ids.filter((_,i)=>m&(1<<i));const q=quality({...cur,ids:kept});const protectedKept=kept.filter(id=>goal.has(id)||grades[id]===4&&goalFamilies.has(families[id])).length;
   const tailRank=suffix?cur.c-1300*kept.filter(id=>goal.has(id)).length-500*protectedKept-380*q.cover+24*q.span-80*pop(m):score(cur)-180*pop(m);
   tailQueue.push({s,m,z,origin,d,offset,cur,active:true,rank:tailRank});
   stats.graphPlannedTailJobs=(stats.graphPlannedTailJobs||0)+1;
  }
  function serviceTail(){const job=tailQueue.take(e=>{if(!e.active)return false;if(!valid(e.cur)){e.active=false;tailPending--;return false;}return true;});if(!job)return;job.active=false;tailPending--;const {s,m,z,origin,d}=job;let cur=job.cur,offset=job.offset;stats.graphPlannedTailScans=(stats.graphPlannedTailScans||0)+1;
   for(let j=0;j<96&&localAlive();j++){
    cur=wash(cur,offset===0?m:cur.mask,z);stats.graphWash++;stats.graphBridgeScans++;stats.graphPlannedTailWashes=(stats.graphPlannedTailWashes||0)+1;if(!valid(cur))return;offset++;
    const make=()=>link(cur,s,{kind:'wash',mask:m,z,count:offset});if(held(cur)===goals.length){finish(make());continue;}
    const pos=positions(cur);if(pos.length){const hit=make();for(const i of pos){const x=exLink(hit,i);if(x)terminal(x,d+1,origin);}}
    if(held(cur)>held(s)||suffix&&protect(cur)>protect(s)) {const hit=make();push(hit);put(hit,d,origin);}
   }
   if(valid(cur)&&cur.c<cap&&cur.w<horizon)enqueueTail(s,m,z,origin,d,offset,cur);
  }
  // Before consuming an available exchange, prepare its *next* carrier.
  // Retaining the actual conflict pair guarantees the source remains legal;
  // the newly rolled lower precedes the appended replacement. This is a
  // distinct two-wash macro, not an arbitrary candidate-count increase.
  const preparedSeen=new Map();
  function prepared(s,d,origin){if(!preparedPolicy||s.z!==4||s.luck==null||!positions(s).length||!localAlive())return;
   for(const index of positions(s)){const id=s.ids[index],first=exchange(s,index);if(!first)continue;const nextId=first.ids.at(-1),family=families[nextId],futureF=new Set([family,...preview(first,3).map(id=>families[id])]);
    if(!familyPurple.has(family))continue;
    for(let j=0;j<s.ids.length&&localAlive();j++){if(j===index||families[s.ids[j]]!==families[id]||!(j<index||grades[s.ids[j]]===4))continue;const pair=(1<<index)|(1<<j);const candidates=[pair];for(let k=0;k<s.ids.length;k++){if(pair&(1<<k))continue;if(goal.has(s.ids[k])||lower(s.ids[k])&&futureF.has(families[s.ids[k]])||grades[s.ids[k]]===4&&futureF.has(families[s.ids[k]]))candidates.push(pair|(1<<k));}
     const secondSeen=new Set();let secondScans=0;
     function scan(parent,mask,length,allowSecond){const kept=parent.ids.filter((_,i)=>mask&(1<<i)),key=[parent.z,parent.seed,parent.rc,parent.luck,parent.lucky,kept.join(','),id,length].join('|'),old=preparedSeen.get(key)||[];if(old.some(v=>v.c<=parent.c&&v.w<=parent.w))return;preparedSeen.set(key,[...old.filter(v=>!(parent.c<=v.c&&parent.w<=v.w)),{c:parent.c,w:parent.w}]);stats.graphPreparedJobs++;
      let cur=parent;const quota=new Map();for(let w=1;w<=length&&localAlive();w++){cur=wash(cur,w===1?mask:cur.mask,4);stats.graphWash++;stats.graphBridgeScans++;stats.graphPreparedWashes++;if(!valid(cur))break;
       const idx=cur.ids.indexOf(id);if(idx<0||!positions(cur).includes(idx))continue;
       const relevant=cur.ids.map((tid,k)=>({tid,k})).filter(({tid,k})=>k!==idx&&lower(tid)&&futureF.has(families[tid])&&!kept.includes(tid));
       if(!relevant.length)continue;const tag=relevant.map(x=>families[x.tid]).join(',')+':'+Math.floor(w/8);if((quota.get(tag)||0)>=2)continue;quota.set(tag,(quota.get(tag)||0)+1);
       const node=link(cur,parent,{kind:'wash',mask,z:4,count:w}),x=exLink(node,idx);if(x&&(positions(x).length||held(x)>held(s))){stats.graphPreparedHits++;terminal(x,d+1,origin);if(positions(x).length){stats.graphPreparedChains++;const todo=[x],visited=new Set([signature(x)]);for(let k=0;k<todo.length&&k<12&&localAlive();k++){const y=todo[k];if(y.ex-x.ex>=5)continue;for(const e of positions(y)){const z=exLink(y,e);if(!z||visited.has(signature(z)))continue;visited.add(signature(z));if(!positions(z).length||held(z)>held(x))put(z,d+1+z.ex-x.ex,origin);todo.push(z);}}}}
       if(allowSecond&&secondScans<6&&pop(mask)===2)for(const {tid,k} of relevant){const m=cur.mask|(1<<k);if(pop(m)!==3)continue;const tag2=signature(cur)+':'+m;if(secondSeen.has(tag2))continue;secondSeen.add(tag2);secondScans++;stats.graphPreparedSecondScans++;scan(node,m,32,false);if(secondScans>=6)break;}
      }
     }
     for(const m of candidates)scan(s,m,pop(m)===2?56:32,true);
    }
   }
  }
  function pull(){if(rootBudgetTurn++%(carrierPolicy?4:oracle&&!terminalPolicy?5:3)===0){const r=nextRoot();if(r)return r;}
   function consume(e){e.active=false;const b=groups.get(e.k),j=b?.indexOf(e);if(j>=0)b.splice(j,1);if(b&&!b.length)groups.delete(e.k);return e;}
   if((oracle||carrierPolicy)&&priorityTurn++%(terminalPolicy||carrierPolicy?2:3)!==0){while(globalQueue.size){const e=globalQueue.take();if(e.active&&seen.get(e.sig)===e.s)return consume(e);}}
   for(let i=0;i<33;i++){const q=queues[turn++%33],e=q.take(e=>e.active&&seen.get(e.sig)===e.s);if(e)return consume(e);}return nextRoot();}

  while(localAlive()){if(macroPolicy&&planPending&&stats.graphBridgeExpanded%8===0)planService();if(costHopPolicy&&hopPending&&hopTurn++%3===0)hopService();if(oneLockPolicy&&singlePending&&stats.graphBridgeExpanded%3===0)directService(true);if(exactTailPolicy&&directPending&&stats.graphBridgeExpanded%2===0)directService();if(oracle&&stats.graphBridgeExpanded%2===0&&oraclePending)oracleService();if(planned&&stats.graphBridgeExpanded%4===0&&tailPending)serviceTail();const e=pull();if(!e){if(macroPolicy&&planPending){planService();continue;}if(costHopPolicy&&hopPending){hopService();continue;}if(oneLockPolicy&&singlePending){directService(true);continue;}if(exactTailPolicy&&directPending){directService();continue;}if(oraclePending){oracleService();continue;}if(planned&&tailPending){serviceTail();continue;}break;}oracleSchedule(e.s);singleSchedule(e.s);offerPrefix(e.s);hopPush(e.s,e.origin);stats.graphBridgeExpanded++;stats.graphBridgeEpochs=Math.max(stats.graphBridgeEpochs,e.d);stats.graphBridgeMaxExchange=Math.max(stats.graphBridgeMaxExchange||0,e.s.ex);
   const setups=[],localSeen=new Set();function add(s,d){const sig=signature(s);if(!valid(s)||localSeen.has(sig))return;localSeen.add(sig);const newUseful=s.ids.filter(id=>!e.s.ids.includes(id)&&(grades[id]===4||lower(id)));if(d>0&&!newUseful.length&&(!planned||s.ids.join(',')===e.s.ids.join(',')))return;setups.push({s,d,rank:score(s)+35*d,newUseful});}
   if(macroPolicy)collisionMacro(e.s,e.origin);prepared(e.s,e.d,e.origin);add(e.s,0);let visits=0;
   while(setups.length&&visits++<8&&localAlive()){
    setups.sort((a,b)=>a.rank-b.rank);const {s,d,newUseful}=setups.shift();
    for(const i of positions(s)){const x=exLink(s,i);if(x){terminal(x,e.d+1,e.origin);stats.graphBridgeFree++;}}
    if(d>=2)continue;
    const f=future(s),activeF=new Set(s.ids.filter(id=>grades[id]===4).map(id=>families[id])),masks=[];
    for(let z=Math.max(1,s.z);z<=4;z++){if(z!==s.z&&z!==4)continue;for(let m=0;m<(1<<s.ids.length);m++){if(pop(m)>=z)continue;const ids=s.ids.filter((_,i)=>m&(1<<i));if(d>0&&!ids.some(id=>newUseful.includes(id))&&(!planned||!model.maskReadiness(s,m,z).ready))continue;const plan=planned?model.maskReadiness(s,m,z):null;masks.push({z,m,kept:new Set(ids),rank:(plan?6*plan.ready+5*Number(plan.futureCarrier)+3*Number(plan.futurePurple)+3*Number(plan.possible):0)+ids.reduce((a,id)=>a+(goal.has(id)?8:grades[id]===4?4:lower(id)?4+(f.has(families[id])?4:0):0),0)});}}
    masks.sort((a,b)=>b.rank-a.rank);
    for(const {m,z,kept} of masks){if(!localAlive())break;const max=Math.floor((cap-s.c)/(COST[z]+(pop(m)?2*pop(m)-1:0))),targetLocks=[...kept].filter(id=>goal.has(id)).length;const heldPurple=[...kept].filter(id=>grades[id]===4),protectedKept=heldPurple.filter(id=>goalFamilies.has(families[id])).length;
     const tail=planned&&d===0&&s.luck!=null&&(suffix?(protectedKept>=1&&quality({...s,ids:[...kept]}).span<=16&&(heldPurple.length>=2||targetLocks>=1||protectedKept>=1)):heldPurple.length>=2&&targetLocks>=1&&quality(s).cover>=1);
     const limit=Math.min(tail?48:pop(m)===3&&targetLocks>=2?800:pop(m)===3?112:48,max);let cur=s,scanned=0;const quota=new Set();
     for(let i=1;i<=limit&&localAlive();i++){cur=wash(cur,i===1?m:cur.mask,z);stats.graphWash++;stats.graphBridgeScans++;if(!valid(cur))break;scanned=i;const h=held(cur),pos=positions(cur),make=()=>link(cur,s,{kind:'wash',mask:m,z,count:i});
      if(h===goals.length){finish(make());continue;}if(pos.length){const hit=make();for(const idx of pos){const x=exLink(hit,idx);if(x){terminal(x,e.d+1,e.origin);stats.graphBridgeFree++;}}}
      const ps=cur.ids.filter(id=>grades[id]===4&&!kept.has(id)),ls=cur.ids.filter(id=>lower(id)&&!kept.has(id)&&(f.has(families[id])||activeF.has(families[id])));if(exactTailPolicy&&ps.some(id=>directRelevant.has(id)))directSchedule(make());if(oracle&&!terminalPolicy&&ps.length&&cur.ids.filter(id=>grades[id]===4).length>=2)oracleSchedule(make());if(ps.length||ls.length){const tag=ps.join(',')+':'+ls.map(id=>families[id]).join(',')+':'+Math.floor(i/16);if(!quota.has(tag)){quota.add(tag);const node=make();if(h>held(e.s))push(node);add(node,d+1);}}
     }
     if(tail&&scanned>0&&scanned<max&&valid(cur))enqueueTail(s,m,z,e.origin,e.d,scanned,cur);
    }
   }
   if(stats.graphBridgeExpanded%10===0){progress({...stats,bestPills:best?.pills??null});await Promise.resolve();}
  }
 }

 const continuations=new Heap();let jobSerial=0;const continuationSeen=new Map();
 function scheduleContinuation(job){
  if(!["continuation","relay","bridge"].includes(policy)||!job.cur||!valid(job.cur)||job.cur.c>=cap||job.cur.w>=horizon||(!mixedPolicy&&job.p<1||mixedPolicy&&job.p<1&&job.g<1)||job.p<2&&job.g<1&&job.cur.luck==null)return;
  // Do not conflate different slot, lock, or RNG states. Preserve exact scan cursor.
  const k=signature(job.cur),old=continuationSeen.get(k);if(old&&old.c<=job.cur.c&&old.w<=job.cur.w||continuations.size>=4096)return;continuationSeen.set(k,{c:job.cur.c,w:job.cur.w});
  job.rank=job.cur.c-1200*job.g-240*job.p-120*quality(job.cur).cover+job.offset*.08;job.serial=jobSerial++;
  continuations.push(job);stats.graphContinuationJobs++;
 }
 function scanJob(job,count){
  const {n,m,z,g,p,kept,currentF,futureF,quota}=job;let s=job.cur;
  for(let j=0;j<count&&alive();j++){
   const next=wash(s,job.offset===0?m:s.mask,z);stats.graphWash++;if(job.offset>=job.initialLength)stats.graphContinuationWashes++;
   if(!valid(next)){job.cur=null;return;}s=next;job.cur=s;const i=++job.offset,make=()=>link(s,n,{kind:'wash',mask:m,z,count:i});
   const pos=positions(s),now=held(s);if(now===goals.length){finish(make());continue;}
   const newP=s.ids.filter(id=>grades[id]===4&&!kept.has(id)),low=s.ids.filter(id=>!kept.has(id)&&lower(id)&&(currentF.has(families[id])||futureF.has(families[id])));
   const newG=mixedPolicy?s.ids.filter(id=>goal.has(id)&&!kept.has(id)):[];if(!pos.length&&!newP.length&&!low.length&&!newG.length)continue;
   if(pos.length){const hit=make();for(const idx of pos){const x=exLink(hit,idx);if(x)push(x);}if(p>=1&&pop(m)<z-1)push(hit);}
   const kind=newG.length?'g:'+newG.join(','):newP.length?'p:'+newP.join(','):low.length?'l:'+low.map(id=>families[id]).join(','):'';
   if(!kind)continue;const tag=kind+':'+Math.floor(i/16),seen=quota.get(tag)||0;if(seen>=(newG.length?3:newP.length?2:1))continue;quota.set(tag,seen+1);push(make());
  }
  scheduleContinuation(job);
 }
 while(alive()&&(pending()||continuations.size||directPending||singlePending||(mixedPolicy&&(mixedTail.size||mixedPair.size||macroJobs.size)))&&stats.graphExpanded<100000){
  if(mixedPolicy&&macroJobs.size&&(stats.graphExpanded%5===0||!pending()))macroService(alive);
  if(mixedPolicy&&mixedTail.size&&(stats.graphExpanded%2===0||!pending()))mixedFinishService();
  if(mixedPolicy&&mixedPair.size&&(stats.graphExpanded%3===0||!pending()))mixedPairService();
  if(oneLockPolicy&&singlePending&&(stats.graphExpanded%3===0||!pending()))directService(true);if(exactTailPolicy&&directPending&&(stats.graphExpanded%2===0||!pending()))directService();
  if(["continuation","relay","bridge"].includes(policy)&&continuations.size&&(stats.graphExpanded%3===2||!pending())){
   const job=continuations.take();stats.graphContinuationScans++;scanJob(job,Math.min(192,Math.max(32,Math.floor((cap-job.cur.c)/(COST[job.z]+(pop(job.m)?2*pop(job.m)-1:0))))));
   // Advance a graph node as well; do not starve the node queue on a fixed modulo.
   if(!alive())break;
  }
  const entry=take();if(!entry){if(continuations.size||directPending||singlePending||(mixedPolicy&&(mixedTail.size||mixedPair.size||macroJobs.size)))continue;break;}if(!entry.active||dom.get(entry.sig)!==entry.s)continue;const n=entry.s;if(!valid(n))continue;singleSchedule(n);offerPrefix(n);stats.graphExpanded++;stats.graphLaneExpanded[held(n)]++;if(policy!=="baseline"){const b=buckets.get(entry.bkey);if(b){const i=b.indexOf(entry);if(i>=0)b.splice(i,1);if(!b.length)buckets.delete(entry.bkey);}entry.active=false;}
  if(policy==="relay"){
   const todo=[n],visited=new Set([signature(n)]);for(let k=0;k<todo.length&&k<16&&alive();k++)for(const i of positions(todo[k])){const x=exLink(todo[k],i);if(!x)continue;const sig=signature(x);if(visited.has(sig))continue;visited.add(sig);push(x);todo.push(x);stats.graphFreeClosureStates++;}
  }else for(const i of positions(n)){const x=exLink(n,i);if(x)push(x);}
  const pids=n.ids.filter(id=>grades[id]===4),next=preview(n,8),futureF=new Set(next.map(id=>families[id])),currentF=new Set(pids.map(id=>families[id]));
  const maskList=[];for(let z=Math.max(1,n.z);z<=4;z++){if(z!==4&&z!==n.z)continue;for(let m=0;m<(1<<n.ids.length);m++){if(pop(m)>=z)continue;const kept=n.ids.filter((_,i)=>m&(1<<i)),g=kept.filter(id=>goal.has(id)).length,p=kept.filter(id=>grades[id]===4).length,l=kept.filter(id=>lower(id)&&(currentF.has(families[id])||futureF.has(families[id]))).length;const relayReady=policy==="relay"&&positions(n).some(i=>(m&(1<<i))&&n.ids.some((id,j)=>j!==i&&(m&(1<<j))&&families[id]===families[n.ids[i]]&&(grades[id]===4||j<i)));maskList.push({z,m,g,p,l,rank:g*8+p*4+l*5+(m===n.mask?2:0)+(relayReady?15:0)});}}
  maskList.sort((a,b)=>b.rank-a.rank);for(const {z,m,g,p,l} of maskList){if(!alive())break;const kept=new Set(n.ids.filter((_,i)=>m&(1<<i))),length=policy!=="baseline"&&z===4&&pop(m)===3&&p>=2?Math.min(800,Math.floor((cap-n.c)/10)):g===3&&z===4?Math.min(800,Math.floor((cap-n.c)/10)):mixedPolicy&&g>=2?Math.min(400,Math.floor((cap-n.c)/(COST[z]+(pop(m)?2*pop(m)-1:0)))):p>=2?96:n.luck!=null?48:72;if(length>96)stats.graphLongScans++;
   if(length>0)scanJob({n,m,z,g,p,kept,currentF,futureF,quota:new Map(),cur:n,offset:0,initialLength:length},length);
  }
  if(stats.graphExpanded%100===0){progress({...stats,bestPills:best?.pills??null});await Promise.resolve();}
 }
 const prefixes=mixedExportPrefixes?exportMixed():exported();if(mixedExportPrefixes)stats.mixedPrefixesExported=prefixes.length;return {routes:best?[best]:[],prefixes,scanned:stats.graphWash,diagnostics:{...stats,elapsedMs:Date.now()-started,limited:Date.now()>=deadline,globalMinimumProven:best?.pills===0}};
 }finally{restore(original);}
}
async function runMixed(options){
 const ids=options.desiredIds||[],talents=options.talents||{};
 if(ids.length!==4||new Set(ids.map(Number)).size!==4||ids.some(id=>!talents[id])||ids.every(id=>Number(talents[id].pinzhi)===4))return {routes:[],diagnostics:{skipped:'not-mixed-four'}};
 return run({...options,policy:'mixed-continuation'});
}
root.YYMixedExpandedStateGraph={createModel,createRootPool,createEpochQueue,createTerminalOracle,random,run:runMixed,replay,applyPrefix,projectPrefix,createMixedPairQueue};if(typeof module!=='undefined')module.exports=root.YYMixedExpandedStateGraph;
})(typeof self!=='undefined'?self:globalThis);
