/* Quick search only. Upstream yy-sim WASM (2026-12-26), with existing
 * Korean green/blue/mixed routing. No expanded search stages are loaded. */
'use strict';
self.window=self;
importScripts('./quick-latest/wasm-part-0.js','./quick-latest/wasm-part-1.js',
 './quick-latest/wasm-part-2.js','./quick-latest/wasm-part-3.js',
 './quick-latest/wasm-part-4.js','./quick-latest/wasm-part-5.js',
 './quick-latest/wasm-part-6.js','./quick-latest/wasm-part-7.js',
 './quick-latest/wasm_data.js','./quick-latest/core_glue.js',
 './data.js?rev=0.10.30','../../engine/yysim-native-search-guard.js?rev=20261213-chain-replay',
 '../../engine/yysim-purple-anchor-mixed.js?rev=20261212-mixed-candidate-replay',
 '../../engine/yysim-color-only-search.js?rev=20261213-terminal-conflict',
 '../../engine/pure-same-id-closure.js?rev=20261213-free-chain');
// The newer event solver records a first-pity observation as "pity".
// It consumes exactly the recorded wash interval, not a separate action.
// Translate this observation for the existing Korean replay/anchor tools.
function quickNativeSearch(request){
 const result=wasmSearchWashRoutes(request);
 if(!Array.isArray(result?.routes))return result;
 return {...result,routes:result.routes.map(route=>({...route,
  actions:Array.isArray(route.actions)?route.actions.map(action=>action.kind==='pity'?
   {...action,kind:'wash_to',native_action_kind:'pity'}:action):route.actions}))};
}
let initialized;
self.addEventListener('message',async ({data:message})=>{
 const {kind,requestId,state,request}=message||{};
 if(kind!=='nangman-native-auto-search'||!Number.isSafeInteger(requestId))return;
 const send=(kind,data)=>self.postMessage({kind,requestId,...data});
 const progress=data=>send('nangman-native-auto-progress',{data});
 try{
  if(request?.search_mode!=='quick')throw Error('빠른 탐색 전용 엔진입니다');
  progress({phase:'worker-init',completed:0,total:4,stage:'최신 원본 빠른 탐색 엔진 불러오는 중'});
  if(!initialized)initialized=(async()=>{
   if(!await initWasm()||!wasmInitEngine(TALENT_DATA,ZZ_DATA))throw Error('최신 원본 WASM 초기화 실패');
  })();
  await initialized;
  const guard=self.YYWashNativeSearchGuard;
  if(!state||!wasmSetState(state)||!guard.statesEqual(wasmGetState(),state))throw Error('원본 세수 상태 전달 검증 실패');
  const ids=request.desired_ids,maxPad=Number(request.max_pad??0),horizon=Number(request.horizon??2500),topN=Number(request.top_n??8);
  const names=Object.fromEntries(Object.entries(TALENT_DATA).filter(([,v])=>v?.name).map(([id,v])=>[v.name,Number(id)]));
  const common={desiredIds:ids,horizon,topN,talents:TALENT_DATA,getState:wasmGetState,setState:wasmSetState,
   doWash:wasmDoWash,exchangeTalent:wasmExchangeTalent,guard,progress:data=>progress({...data,completed:2,total:4})};
  const complete=r=>Number.isSafeInteger(Number(r?.pills))&&Number(r.pills)>=0&&ids.every(id=>(r.final_slots||[]).some(t=>Number(t.id)===Number(id)));
  const sorted=routes=>{const seen=new Set();return routes.filter(complete).sort((a,b)=>Number(a.pills)-Number(b.pills)||Number(a.washes)-Number(b.washes)).filter(r=>{const key=JSON.stringify([r.final_slots,r.actions]);if(seen.has(key))return false;seen.add(key);return true}).slice(0,topN)};
  let result,diagnostics={engine:'yy-sim-20261226',mode:'quick'};
  const payload=()=>({result,desiredIds:ids,maxPad,horizon,topN,nameIds:names,nativeFunction:'wasmSearchWashRoutes',nativeDiagnostics:diagnostics});
  const partial=()=>progress({phase:'quick-candidate',stage:'빠른 탐색 · 검증된 후보 비교',partialResult:payload(),bestPills:result.routes[0]?.pills,candidateRoutes:result.routes.length});
  const anchor=self.YYWashPurpleAnchorMixed.requestShape(ids,TALENT_DATA);
  progress({phase:'worker-state',completed:2,total:4,stage:'인물 상태 일치 확인 · 빠른 탐색 중'});
  if(self.YYWashColorOnly.shape(ids,TALENT_DATA)){
   result=await self.YYWashColorOnly.run({...common,nodeLimit:18000,deepSearch:false,expandedPolicies:false,timeBudgetMs:0});
   diagnostics={...diagnostics,isMixed:true,method:'color-only-wasm-cost-first',...result.diagnostics};
  }else if(anchor){
   result=await self.YYWashPurpleAnchorMixed.run({...common,maxPad,search:quickNativeSearch,expanded:false,timeBudgetMs:0,initialBest:Infinity});
   result.routes=sorted(result.routes);
   diagnostics={...diagnostics,isMixed:true,method:'purple-anchor-original-wasm',...result.diagnostics};
   partial();
   if((anchor.purple.length<=2||!result.routes.length)&&self.YYWashColorOnly.mixedShape(ids,TALENT_DATA)){
    const baseline=Math.min(Infinity,...result.routes.filter(r=>r.native_verified===true).map(r=>Number(r.pills)));
    try{
     const supplement=await self.YYWashColorOnly.run({...common,allowMixed:true,
      horizon:Math.min(horizon,Number.isFinite(baseline)?1800:2500),initialBest:baseline,
      nodeLimit:Number.isFinite(baseline)?(anchor.purple.length===1?1400:1000):(anchor.purple.length===1?3600:1800),
      deepSearch:false,expandedPolicies:false,timeBudgetMs:0});
     result.routes=sorted([...result.routes,...supplement.routes]);
     diagnostics.colorFirstSupplement={searched:true,returned:supplement.routes.length,...supplement.diagnostics};
    }catch(error){if(/복원|restore/i.test(String(error?.message||error)))throw error;diagnostics.colorFirstSupplement={searched:true,error:String(error?.message||error)}}
   }
  }else{
   result=guard.run({getState:wasmGetState,setState:wasmSetState,search:quickNativeSearch},request);
   diagnostics={...diagnostics,isMixed:ids.some(id=>Number(TALENT_DATA[id]?.pinzhi)!==4),method:'latest-native-wasm'};
   if(ids.every(id=>Number(TALENT_DATA[id]?.pinzhi)===4)&&!result.routes.some(r=>Number(r.pills)===0)){
    try{
     const closure=self.YYPureSameIdClosure.run({...common});
     result.routes=[...closure.routes,...result.routes];
     diagnostics.pureSameIdSupplement={attempted:closure.attempted,verified:closure.verified};
    }catch(error){if(/복원|restore/i.test(String(error?.message||error)))throw error;}
   }
  }
  result.routes=sorted(result.routes);
  if(result.routes.length)result.error=null;
  diagnostics={...diagnostics,returned:result.routes.length,complete:result.routes.length,incomplete:0};
  if(!guard.statesEqual(wasmGetState(),state))throw Error('빠른 탐색 상태 복원 검증 실패');
  progress({phase:'worker-result',completed:3,total:4,stage:'빠른 탐색 완료',candidateRoutes:result.routes.length});
  send('nangman-native-auto-result',{ok:true,data:payload()});
 }catch(error){send('nangman-native-auto-result',{ok:false,error:String(error?.message||error)})}
});
