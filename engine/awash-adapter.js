/* Local bridge for the independently supplied AWASH improved engine.
 * No upstream UI, account data, or network requests. */
(function(root){
'use strict';
const copy=x=>JSON.parse(JSON.stringify(x));
const n=x=>{const v=Number(x);if(x==null||!Number.isSafeInteger(v)||v<0)throw Error('세수 경로 수치 오류');return v};
const talent=x=>n(typeof x==='object'?x.id:x);
function snapshot(source,initial){
 const save=source.save, raw=source.role.raw;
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
 let wash=0,pills=0,zi=n(initial.zizhi),locks=new Set((initial.talents||[]).filter(t=>t.locked).map(t=>talent(t)));
 let slots=copy(initial.talents||[]),actions=[];
 const action=(kind,props={})=>actions.push({kind,...props,wash_no:wash,pills_after:pills});
 function setLocks(values){
  const next=new Set(values.map(talent));
  for(const id of locks)if(!next.has(id))action('unlock',{talent_id:id,talent:String(id)});
  for(const id of next)if(!locks.has(id))action('lock',{talent_id:id,talent:String(id)});
  locks=next;
 }
 for(const s of route.steps){
  const op=s.op||s.type;
  if(op==='wash'){
   if(Array.isArray(s.keepIds))setLocks(s.keepIds);
   wash+=n(s.count);pills+=n(s.cost);action('wash_to');
  }else if(op==='locks'){
   if(!Array.isArray(s.lockIds))throw Error('잠금 정보 누락');
   setLocks(s.lockIds);
  }else if(op==='exchange'||op==='burn'){
   if(Array.isArray(s.lockIds))setLocks(s.lockIds);
   const from=n(s.removedId||s.from||s.carrierId),to=n(s.addedId||s.to||s.id);
   if(!from||!to||from===to)throw Error('치환 정보 오류');
   action('exchange',{from_id:from,to_id:to,from:String(from),to:String(to)});
  }else if(op==='upgrade'){
   const target=n(s.toZizhi||s.zizhi);
   if(target<=zi||target>154)throw Error('슬롯 개방 정보 오류');
   while(zi<target)action('open_slot',{note:'자질 '+(++zi)});
  }else throw Error('지원하지 않는 관성 경로 단계');
  if(s.after&&Array.isArray(s.after.talents)){
   slots=s.after.talents.map(t=>({id:talent(t),locked:typeof t==='object'&&'locked'in t?!!t.locked:locks.has(talent(t))}));
   locks=new Set(slots.filter(t=>t.locked).map(t=>t.id));
  }
 }
 if(wash!==n(route.washes)||pills!==n(route.pills))throw Error('세수단 또는 세수 회차 불일치');
 if(route.steps.length&&!Array.isArray(route.steps.at(-1).after?.talents))throw Error('최종 재능 상태 누락');
 if(!goals.every(id=>slots.some(t=>t.id===Number(id))))throw Error('목표 재능 미완성');
 return {order_ids:goals.map(Number),final_slots:slots,actions,pills,washes:wash,
 exchanges:actions.filter(a=>a.kind==='exchange').length,pad:0,optimal:false,
 native_verified:false,strategy:'관성 개선 탐색',engine_source:'awash'};
}
root.NangmanAWashAdapter={snapshot,convert};
if(typeof module!=='undefined')module.exports=root.NangmanAWashAdapter;
})(globalThis);
