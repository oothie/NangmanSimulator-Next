/* 개인 브라우저 전용 자동 세수 탐색 기록. 원격 전송 및 기본 샘플 없음. */
(function(){
'use strict';
const DB='nangman-private-wash-search-v1',TABLE='results',ENGINE_REV='quick-native-yysim-20261226-vip-key';
function open(){
 return new Promise((resolve,reject)=>{
  const r=indexedDB.open(DB,1);
  r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(TABLE))r.result.createObjectStore(TABLE)};
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
 });
}
async function transaction(mode,fn){
 const db=await open();
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction(TABLE,mode),req=fn(tx.objectStore(TABLE));
  let result;req.onsuccess=()=>{result=req.result};
  tx.oncomplete=()=>resolve(result);
  tx.onerror=()=>reject(tx.error||Error('저장소 작업 실패'));
  req.onerror=()=>reject(req.error);
  tx.onabort=()=>reject(tx.error);
 })}finally{db.close()}
}
function key(save,role,vip){
 const raw=role?.raw||{};
 if(!save||!role||raw.BornTalent?.S==null)return null;
 return JSON.stringify([save.CenterID??null,role.id,raw.BornTalent.S,raw.BornTalent.RC??null,raw.ZiZhi??null,raw.TalLucky??null,Number(vip)===0?0:1,
 (raw.Talents||[]).map(t=>[t.ID,t.Lock===true]),...(role.unrecruited?['unrecruited']:[])]);
}
async function record(save,role,result,options,vip){
 const k=key(save,role,vip);if(!k||!Array.isArray(result?.result?.routes)||!Array.isArray(options?.desiredIds))return;
 const data={key:k,engineRev:ENGINE_REV,desiredIds:[...options.desiredIds],options,result,savedAt:Date.now()};
 await transaction('readwrite',s=>s.put(data,k));
}
async function restore(save,role,vip){
 const k=key(save,role,vip);if(!k)return null;
 const entry=await transaction('readonly',s=>s.get(k));
 return entry?.engineRev===ENGINE_REV?entry:null;
}
async function clear(){return await transaction('readwrite',s=>s.clear())}
window.NangmanSearchCache=Object.freeze({record,restore,clear});
})();
