/* Merge only fully verified independent AWASH paths into existing expanded output. */
(function(root){
'use strict';
function merge(existing,candidate){
 if(!existing||!Array.isArray(existing.routes))throw Error('기존 확장탐색 결과 누락');
 if(!candidate||candidate.native_verified!==true)return existing;
 const signature=r=>JSON.stringify([Number(r.pills),Number(r.washes),r.final_slots,r.actions]);
 const key=signature(candidate);
 if(existing.routes.some(r=>signature(r)===key))return existing;
 // No mutation: incomplete or failed AWASH candidates must not disturb prior findings.
 return {...existing,routes:existing.routes.concat(candidate).sort((a,b)=>
  Number(a.pills)-Number(b.pills)||Number(a.washes)-Number(b.washes))};
}
// An expanded search cannot erase a cheaper completed, native-verified
// route found by the quick search or an earlier expansion phase.
function verified(route,goals){
 return route?.native_verified===true&&Array.isArray(route.final_slots)&&
  route.pills!=null&&route.washes!=null&&
  String(route.pills).trim()!==''&&String(route.washes).trim()!==''&&
  Number.isSafeInteger(Number(route.pills))&&Number(route.pills)>=0&&
  Number.isSafeInteger(Number(route.washes))&&Number(route.washes)>=0&&
  goals.every(id=>route.final_slots.some(t=>Number(t?.id)===Number(id)));
}
function retain(previous,fresh,goals,topN=8){
 const existing=(previous?.routes||[]).filter(r=>verified(r,goals));
 if(!existing.length)return fresh;
 const all=existing.concat(fresh?.routes||[]).map(r=>({r,valid:Number(verified(r,goals)),pills:Number(r?.pills)||0,washes:Number(r?.washes)||0})),seen=new Set();
 all.sort((a,b)=>b.valid-a.valid||a.pills-b.pills||a.washes-b.washes);
 const chosen=[],limit=Math.trunc(Math.max(1,Number(topN)||8));
 for(const {r} of all){
  const key=JSON.stringify([r.actions,r.final_slots,r.pills,r.washes]);
  if(seen.has(key))continue;seen.add(key);chosen.push(r);
  if(chosen.length>=limit)break;
 }
 return {...fresh,routes:chosen};
}
root.NangmanAWashMerge={merge,verified,retain};
if(typeof module!=='undefined')module.exports=root.NangmanAWashMerge;
})(globalThis);
