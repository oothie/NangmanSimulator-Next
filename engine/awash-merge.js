/* Merge only fully verified independent AWASH paths into existing expanded output. */
(function(root){
'use strict';
function merge(existing,candidate){
 if(!existing||!Array.isArray(existing.routes))throw Error('기존 확장탐색 결과 누락');
 if(!candidate||candidate.native_verified!==true)return existing;
 const signature=r=>JSON.stringify([Number(r.pills),Number(r.washes),r.final_slots,r.actions]);
 const seen=new Set(existing.routes.map(signature));
 if(seen.has(signature(candidate)))return existing;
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
 const all=existing.concat(fresh?.routes||[]),seen=new Set();
 all.sort((a,b)=>Number(verified(b,goals))-Number(verified(a,goals))||
  (Number(a?.pills)||0)-(Number(b?.pills)||0)||(Number(a?.washes)||0)-(Number(b?.washes)||0));
 const chosen=all.filter(r=>{
  const key=JSON.stringify([r.actions,r.final_slots,r.pills,r.washes]);
  if(seen.has(key))return false;seen.add(key);return true;
 }).slice(0,Math.max(1,Number(topN)||8));
 return {...fresh,routes:chosen};
}
root.NangmanAWashMerge={merge,verified,retain};
if(typeof module!=='undefined')module.exports=root.NangmanAWashMerge;
})(globalThis);
