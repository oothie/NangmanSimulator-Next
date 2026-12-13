/* Read-only boundary around the ORIGINAL yy-sim native search.
 * No path generation, grade extension or simulated locking happens here.
 * Native WASM state must survive both success and thrown native errors.
 */
(function(root){
'use strict';
// Rust's serde HashMap serialization can reorder object keys (especially
// global_vars) without changing any game data. JSON.stringify(a)===
// JSON.stringify(b) is not a valid state-equality test in that case.
// Preserve array/slot order, but normalize object key order recursively.
function canonicalJson(value){
 const normalize=input=>{
  if(Array.isArray(input))return input.map(normalize);
  if(input&&typeof input==='object'){
   const normalized=Object.create(null);
   for(const key of Object.keys(input).sort())normalized[key]=normalize(input[key]);
   return normalized;
  }
  return input;
 };
 return JSON.stringify(normalize(value));
}
function statesEqual(a,b){return canonicalJson(a)===canonicalJson(b)}
// The original search_wash_routes may return its first recorded lock at
// wash 334, cost 668, even when the loaded save has aptitude 150 (0 slots).
// That route necessarily began its actual wash stream with TWO slots open:
// 334 washes * 2 pills = 668. Original WASM search omits those initial
// zero-wash open_slot actions; reconstruct the implied free opening based
// on the native per-wash cost, never on a hard-coded companion ID.
function restoreImplicitInitialSlots(route,loaded){
 const actions=Array.isArray(route?.actions)?route.actions:[];
 if(!actions.length||!loaded||typeof loaded!=='object')return route;
 const initialZ=Number(loaded.zizhi),wash0=Number(loaded.total_wash||0),
  pill0=Number(loaded.total_pills||0);
 if(!Number.isInteger(initialZ)||initialZ<150||initialZ>=154)return route;
 const first=actions[0],wash=Number(first.wash_no)-wash0;
 if(!Number.isInteger(wash)||wash<=0||first.kind==='open_slot')return route;
 const pills=Number(first.pills_after);
 // Native pills_after is relative to the route's starting counter.
 const cost=(pills)/(wash);
 const implied=({1:151,2:152,3:153,5:154})[cost];
 if(!implied||implied<=initialZ)return route;
 const prelude={kind:'open_slot',wash_no:wash0,pills_after:0,
  note:'开槽至 '+implied+'（'+(implied-150)+' 格） · 原始搜索起始槽位'};
 return {...route,actions:[prelude,...actions],
  initial_open_slots:implied-150,initial_slots_reconstructed:true};
}
// Native search compresses a sequence of exchanges into a single action.
// Each chain entry is a destination, including the final destination.
// Expand only well-formed chains; malformed traces must remain unverified.
function expandNativeExchangeChains(route){
 if(!Array.isArray(route?.actions))return route;
 const actions=[];let changed=false;
 const value=x=>typeof x==='string'&&x.trim()!==''||typeof x==='number'&&Number.isSafeInteger(x)&&x>0;
 for(const a of route.actions){
  if(a?.kind!=='exchange'||!Array.isArray(a.chain)||a.chain.length<2){actions.push(a);continue;}
  const from=a.from_id??a.from,to=a.to_id??a.to??a.talent;
  const endpoint=a.chain[a.chain.length-1];
  if(a.chain.length>64||!value(from)||!value(to)||!a.chain.every(value)||
     ![a.to_id,a.to,a.talent].some(x=>x!=null&&String(x)===String(endpoint))){actions.push(a);continue;}
  changed=true;let source=from;
  for(let i=0;i<a.chain.length;i++){
   const dest=a.chain[i],last=i===a.chain.length-1;
   const step={...a,from:source,to:dest,talent:dest};
   delete step.chain;delete step.from_id;delete step.to_id;delete step.talent_id;
   if(i>0)delete step.from_index;
   if(typeof source==='number'||/^\d+$/.test(String(source)))step.from_id=Number(source);
   if(typeof dest==='number'||/^\d+$/.test(String(dest)))step.to_id=Number(dest);
   if(!last){delete step.roll_idx;delete step.note;}
   actions.push(step);source=dest;
  }
 }
 return changed?{...route,actions,exchanges:actions.filter(a=>a?.kind==='exchange').length}:route;
}
function run({getState,setState,search},request){
 if(typeof getState!=='function'||typeof setState!=='function'||
    typeof search!=='function')throw Error('원본 WASM 상태 보호 함수가 준비되지 않았습니다');
 const original=getState();
 if(!original||typeof original!=='object')
  throw Error('원본 자동 탐색 시작 상태를 확인할 수 없습니다');
 // Never retain an object that might share a reference with WASM's live state.
 const before=JSON.stringify(original);
 if(!before)throw Error('원본 세수 상태 직렬화에 실패했습니다');
 const saved=JSON.parse(before);
 const beforeIdentity=canonicalJson(saved);
 let result,searchError=null,after=null,stateError=null;
 try{result=search(request)}
 catch(error){searchError=error}
 try{after=canonicalJson(getState())}
 catch(error){stateError=error}
 if(after!==beforeIdentity){
  // An error is not proof that the native module stayed read-only.
  // Restore even when search() itself threw; do not expose partial results.
  try{
   const restored=setState(saved);
   const verified=canonicalJson(getState());
   if(restored===false||verified!==beforeIdentity)
    throw Error('복원 후 WASM 세수 상태가 원본과 일치하지 않습니다');
  }catch(error){
   throw Error('원본 WASM 자동 탐색 상태 복원 실패: '+
    String(error?.message||error));
  }
  if(searchError)
   throw Error('원본 WASM 검색 오류(상태 복구 완료): '+
    String(searchError?.message||searchError));
  throw Error('원본 WASM 자동 탐색 중 상태 변경 감지 · 복구 완료');
 }
 if(stateError)
  throw Error('원본 WASM 탐색 후 상태 조회 실패: '+String(stateError?.message||stateError));
 if(searchError)throw searchError;
 if(!result||typeof result!=='object'||!Array.isArray(result.routes))
  throw Error('원본 WASM 자동 경로 탐색 결과 형식을 확인할 수 없습니다');
 return {...result,routes:result.routes.map(route=>expandNativeExchangeChains(restoreImplicitInitialSlots(route,saved)))};
}
root.YYWashNativeSearchGuard={run,canonicalJson,statesEqual,restoreImplicitInitialSlots,expandNativeExchangeChains};
})(window);
