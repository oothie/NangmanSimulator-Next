/* Independent quick-search candidates. Existing Korean native search/expanded
 * remain unchanged. All additional routes must replay on this same WASM. */
'use strict';
self.window=self;
importScripts('./wasm_data.js?rev=0.10.30','./core_glue.js?rev=0.10.30','./data.js?rev=0.10.30',
 '../../engine/yysim-native-search-guard.js?rev=20261213-chain-replay',
 '../../engine/expanded-incumbent-prefix.js?rev=20261215-incumbents-v50',
 '../../engine/pure-relay-graph.js?rev=20261216-milestone-v84',
 '../../engine/expanded-milestone-dp.js?rev=20261226-quick-v131',
 '../../engine/mixed-expanded-state-graph.js?rev=20261214-mixed-v46');
self.addEventListener('message',async e=>{
 const {kind,requestId,state,request}=e.data||{};
 if(kind!=='nangman-quick-supplement'||!Number.isSafeInteger(requestId))return;
 const send=(kind,data)=>self.postMessage({kind,requestId,...data});
 try{
  const ids=request.desired_ids,horizon=Number(request.horizon),topN=Number(request.top_n);
  if(!Array.isArray(ids)||ids.length!==4||new Set(ids).size!==4||
   ids.some(id=>![2,3,4].includes(Number(TALENT_DATA[id]?.pinzhi)))||
   !Number.isInteger(horizon)||horizon<20||horizon>5000)throw Error('추가 빠른 탐색 조건 오류');
  if(!await initWasm()||!wasmInitEngine(TALENT_DATA,ZZ_DATA)||!wasmSetState(state))throw Error('추가 빠른 탐색 초기화 실패');
  const guard=self.YYWashNativeSearchGuard;
  const original=wasmGetState();
  if(!guard.statesEqual(original,state))throw Error('추가 빠른 탐색 시작 상태 불일치');
  const color=ids.some(id=>Number(TALENT_DATA[id]?.pinzhi)!==4);
  const budget=color?15000:8000;
  const options={desiredIds:ids,talents:TALENT_DATA,getState:wasmGetState,setState:wasmSetState,
   washMulti:wasmWashMulti,exchangeTalent:wasmExchangeTalent,getAvailableTalents:wasmGetAvailableTalents,
   guard,horizon,timeBudgetMs:budget};
  let best=null;
  // The graph and milestone engines independently replay every emitted route
  // before returning it. Re-replay once they have restored the initial state
  // below; early updates are already native-verified by those engines.
  const accept=routes=>{
   for(const r of routes||[]){
    if(r?.native_verified!==true||!Number.isSafeInteger(r.pills)||r.pills<0||
      !Number.isSafeInteger(r.washes)||r.washes<0||r.washes>horizon||
      !Number.isSafeInteger(r.exchanges)||r.exchanges<0||!Array.isArray(r.actions)||
      !ids.every(id=>r.final_slots?.some(t=>Number(t.id)===id)))continue;
    if(!best||r.pills<best.pills||r.pills===best.pills&&r.washes<best.washes){
     best={...r,pad:Number(r.pad)||0,optimal:false};
     send('nangman-quick-candidate',{route:best});
    }
   }
  };
  const result=color?await self.YYMixedExpandedStateGraph.run({...options,onVerifiedCandidate:accept}):
   self.YYExpandedMilestoneDP.run({...options,quickClusterOnly:true,onVerifiedCandidate:accept});
  if(!guard.statesEqual(original,wasmGetState()))throw Error('추가 빠른 탐색 상태 복원 실패');
  accept(result.routes);
  const verified=best?self.YYExpandedIncumbentPrefix.collect({...options,routes:[best],maxRoutes:1,maxPrefixes:0}).routes[0]:null;
  if(!guard.statesEqual(original,wasmGetState()))throw Error('추가 빠른 탐색 재생 상태 복원 실패');
  // Publish the revalidated result, or keep only already replay-verified
  // candidates in the parent if this worker times out before completion.
  send('nangman-quick-supplement-result',{ok:true,route:verified||null,
   diagnostics:{method:color?'mixed-event-graph':'clustered-purple-events',verified:!!verified,scanned:Number(result?.scanned)||0}});
 }catch(error){send('nangman-quick-supplement-result',{ok:false,error:String(error?.message||error)});}
});
