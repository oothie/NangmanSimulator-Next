/* Local bridge for the independently supplied AWASH improved engine.
 * No upstream UI, account data, or network requests. */
(function(root){
'use strict';
const copy=x=>JSON.parse(JSON.stringify(x));
const n=x=>{const v=Number(x);if(x==null||!Number.isSafeInteger(v)||v<0)throw Error('세수 경로 수치 오류');return v};
const talent=x=>n(x&&typeof x==='object'?x.id??x.ID:x??0);
const lockFlag=x=>x===true||x===1||x==='1'||x==='true';
function slotsFrom(values,knownLocks){return values.map(t=>{const id=talent(t),flag=t&&typeof t==='object'?(t.locked??t.Lock):undefined;return {id,locked:id>0&&(flag==null?knownLocks.has(id):lockFlag(flag))};});}
// AWASH-only baseline: preserve opened slots, talent IDs and RNG while
// discarding saved lock flags. Never change the original fast/expanded state.
function unlocked(initial){
 const normalized=copy(initial||{});
 normalized.talents=(normalized.talents||[]).map(t=>
  typeof t==='object'&&t!==null?{...t,locked:false,Lock:false}:t);
 return normalized;
}
function snapshot(source,initial){
 const save=source.save, raw=source.role.raw;
 initial=unlocked(initial);
 return {seed:n(initial.seed),born_talent_rc:n(initial.born_rc||0),
 luck_seed:n(initial.luck_seed||0),luck_seed_inited:!!initial.luck_seed_inited,
 tal_lucky:n(initial.tal_lucky||0),zizhi:n(initial.zizhi),role_id:n(initial.role_id),
 sex:n(initial.sex||1),role_level:n(initial.role_level||90),salt:n(initial.salt||0),
 vip:n(initial.vip??1),role_stats:copy(initial.role_stats||{}),
 role_raw:copy(raw),global_vars:copy(initial.global_vars||{}),
 save_version:[save.saveVersion,save.save_version,save.DBVersion].map(Number).find(v=>Number.isFinite(v)&&v>0)||0,
 save_channel:'',talents:copy(initial.talents||[])};
}
function convert(route,initial,goals){
 if(!route||!Array.isArray(route.steps))return null;
 initial=unlocked(initial);
 let wash=0,pills=0,zi=n(initial.zizhi),locks=new Set();
 let slots=slotsFrom(initial.talents||[],locks),actions=[];
 const action=(kind,props={})=>actions.push({kind,...props,wash_no:wash,pills_after:pills});
 function setLocks(values){
  const next=new Set(values.map(talent).filter(id=>id>0));
  for(const id of locks)if(!next.has(id))action('unlock',{talent_id:id,talent:String(id)});
  for(const id of next)if(!locks.has(id))action('lock',{talent_id:id,talent:String(id)});
  locks=next;
 }
 for(const [stepIndex,s] of route.steps.entries()){
  const op=s.op||s.type;
  if(op==='wash'){
   if(Array.isArray(s.keepIds))setLocks(s.keepIds);
   wash+=n(s.count);pills+=n(s.cost);action('wash_to');
  }else if(op==='locks'){
   if(!Array.isArray(s.lockIds))throw Error('잠금 정보 누락');
   setLocks(s.lockIds);
  }else if(op==='exchange'||op==='burn'){
   if(Array.isArray(s.lockIds))setLocks(s.lockIds);
   // Original AWASH replays exchange from carrierId, not necessarily removedId.
   // For shenmai/alternative-chain steps removedId may equal addedId even
   // while the carrier is the actual exchange source. Never discard that route.
   // The original AWASH trace is the authoritative before/after state.
   // Certain alternate-shenmai chains emit a zero/matching numeric alias
   // even though the exchange replaces a different talent in the final slot.
   const postIds=Array.isArray(s.after?.talents)?s.after.talents.map(talent):[];
   const oldIds=slots.map(talent);
   const newIds=postIds.filter(id=>id>0&&!oldIds.includes(id));
   const lostIds=oldIds.filter(id=>id>0&&!postIds.includes(id));
   const toRecorded=[s.addedId,s.to,s.id].filter(v=>v!=null&&v!=='')
    .map(n).find(id=>id>0)??0;
   const to=newIds.length===1?newIds[0]:toRecorded;
   const sources=[s.carrierId,s.from,s.removedId].filter(v=>v!=null&&v!=='')
    .map(n).filter(id=>id>0);
   // Trace snapshots are optional for intermediate AWASH steps. Prefer the
   // actual carrier for native exchange; use the uniquely replaced slot when
   // upstream aliases its carrier to the destination.
   const held=id=>oldIds.includes(id);
   const from=sources.find(id=>id!==to&&held(id))??
    (lostIds.length===1?lostIds[0]:null)??
    sources.find(id=>id!==to)??sources.find(held)??sources[0]??0;
   if(!from||!to)throw Error('관성 경로 '+(stepIndex+1)+'번째 치환 단계의 재능 정보가 누락됨');
   // A same-ID exchange can be legitimate in the upstream search when the
   // source trace has a conflict substitution. Let native WASM decide whether
   // it is replayable; equality by itself is NOT an adapter error.
   action('exchange',{from_id:from,to_id:to,from:String(from),to:String(to),
    carrier_id:s.carrierId==null?null:Number(s.carrierId)});
  }else if(op==='upgrade'){
   const target=n(s.toZizhi||s.zizhi);
   if(target<=zi||target>154)throw Error('슬롯 개방 정보 오류');
   while(zi<target)action('open_slot',{note:'자질 '+(++zi)});
  }else throw Error('지원하지 않는 관성 경로 단계');
  if(s.after&&Array.isArray(s.after.talents)){
   const afterLocks=Array.isArray(s.after.lockIds)?new Set(s.after.lockIds.map(talent).filter(id=>id>0)):locks;
   slots=slotsFrom(s.after.talents,afterLocks);
   locks=new Set(slots.filter(t=>t.locked).map(t=>t.id));
  }
 }
 if(wash!==n(route.washes)||pills!==n(route.pills))throw Error('세수단 또는 세수 회차 불일치');
 if(route.steps.length&&!Array.isArray(route.steps.at(-1).after?.talents)){
  // Some upstream optimized routes supply finalTalents without per-step
  // snapshots. This is only a candidate; native WASM replay is still
  // mandatory before the UI may label it verified.
  const final=Array.isArray(route.finalTalents)?route.finalTalents:
   Array.isArray(route.finalState?.talents)?route.finalState.talents:null;
  if(!final)throw Error('최종 재능 상태 누락');
  const finalLocks=Array.isArray(route.finalState?.lockIds)?new Set(route.finalState.lockIds.map(talent).filter(id=>id>0)):locks;
  slots=slotsFrom(final,finalLocks);
 }
 if(!goals.every(id=>slots.some(t=>t.id===Number(id))))throw Error('목표 재능 미완성');
 return {order_ids:goals.map(Number),final_slots:slots,actions,pills,washes:wash,
 exchanges:actions.filter(a=>a.kind==='exchange').length,pad:0,optimal:false,
 native_verified:false,strategy:'관성 개선 탐색',engine_source:'awash'};
}
root.NangmanAWashAdapter={snapshot,convert,unlocked};
if(typeof module!=='undefined')module.exports=root.NangmanAWashAdapter;
})(globalThis);
