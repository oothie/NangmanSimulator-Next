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
root.NangmanAWashMerge={merge};
if(typeof module!=='undefined')module.exports=root.NangmanAWashMerge;
})(globalThis);
