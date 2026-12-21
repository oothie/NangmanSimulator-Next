/* Original yy-sim native automatic search in a separate browser Worker.
 * The original WASM remains the sole route engine. Moving its blocking call
 * off the iframe UI thread prevents the browser's "page not responding" prompt.
 * Progress events report ONLY observed stages/counters, never invented
 * internal search percentages.
 */
'use strict';
self.window=self;
importScripts('./wasm_data.js?rev=0.10.30','./core_glue.js?rev=0.10.30',
 './data.js?rev=0.10.30','../../engine/yysim-native-search-guard.js?rev=20261213-chain-replay',
 '../../engine/yysim-purple-anchor-mixed.js?rev=20261212-mixed-candidate-replay',
 '../../engine/yysim-color-only-search.js?rev=20261213-terminal-conflict');
importScripts('../../engine/expanded-time-profile.js?rev=20261221-time-v128');
let initialized=null;
const canonical=()=>self.YYWashNativeSearchGuard;
const send=(id,kind,data)=>self.postMessage({kind,requestId:id,...data});
async function ready(){
 if(!initialized)initialized=(async()=>{
  if(!(await initWasm()))throw Error('원본 WASM 작업자 초기화에 실패했습니다');
  if(!wasmInitEngine(TALENT_DATA,ZZ_DATA))
   throw Error('원본 WASM 재능 데이터 초기화에 실패했습니다');
 })();
 try{await initialized}catch(error){initialized=null;throw error}
}
self.addEventListener('message',async event=>{
 const {kind,requestId,state,request}=event.data||{};
 if(kind!=='nangman-native-auto-search'||!Number.isSafeInteger(requestId))return;
 const progress=data=>send(requestId,'nangman-native-auto-progress',{data});
 try{
  progress({phase:'worker-init',completed:0,total:4,
   stage:'원본 계산 엔진 불러오는 중'});
  await ready();
  progress({phase:'worker-ready',completed:1,total:4,
   stage:'계산 엔진 준비 완료'});
  if(!state||typeof state!=='object')throw Error('세수 인물의 시작 상태가 없습니다');
  if(!wasmSetState(state))throw Error('세수 인물 상태를 원본 엔진에 적용할 수 없습니다');
  const before=canonical().canonicalJson(wasmGetState());
  if(before!==canonical().canonicalJson(state))
   throw Error('원본 세수 상태 전달 검증에 실패했습니다');
  progress({phase:'worker-state',completed:2,total:4,
   stage:'인물 세이브 상태 일치 확인 · 원본 경로 탐색 중'});
  const ids=request?.desired_ids||[];
  const maxPad=Number(request?.max_pad??0);
  const horizon=Number(request?.horizon??2500);
  const topN=Number(request?.top_n??8);
  const expanded=request?.search_mode==='expanded';
  const searchStarted=Date.now();
  const duration=self.NangmanExpandedTime.profile(request?.expanded_minutes);
  const continuation=expanded&&request?.continuation_only===true&&duration.extraWaitMs>0;
  // The additional first-pity search has its own allowance. Keep the
  // existing stage budgets separate without extending the hard cutoff.
  let firstDeepElapsed=0;
  const legacyElapsed=()=>Date.now()-searchStarted-firstDeepElapsed;
  // Mixed or green/blue-only expanded searches use a bounded early stage
  // and then compare independent native search methods. Purple-only routes
  // use exactly their existing branch and limits.
  const colorGoals=ids.some(id=>[2,3].includes(Number(TALENT_DATA[String(id)]?.pinzhi)));
  // Rollback phase 5: for pure four-purple targets, use the earlier native
  // padded WASM search without running the later chain event graph first.
  // Mixed-grade expanded search and original quick mode are untouched.
  const nativeFourPurple=expanded&&ids.length===4&&
   ids.every(id=>TALENT_DATA[String(id)]?.pinzhi===4);
  // Rollback phase 1: isolate the 2026-11-30 sibling-shenmai source replay.
  // Preserve baseline native 4-purple and legacy expanded chain; quick is untouched.
  const enableExpandedShenmaiSiblingReplay=false;
  const anchor=self.YYWashPurpleAnchorMixed?.requestShape(ids,TALENT_DATA);
  let bestExtendedRoutes=[];
  const verifiedColorRoute=route=>route?.native_verified===true&&route.pills!=null&&route.washes!=null&&
   String(route.pills).trim()!==''&&String(route.washes).trim()!==''&&
   Number.isSafeInteger(Number(route.pills))&&Number(route.pills)>=0&&
   Number.isSafeInteger(Number(route.washes))&&Number(route.washes)>=0&&
   ids.every(id=>(route.final_slots||[]).some(t=>Number(t.id)===Number(id)));
  const verifiedCosts=routes=>(routes||[]).filter(verifiedColorRoute).map(route=>Number(route.pills));
  const publishPartial=(result,diagnostics,stage)=>{
   if(!expanded||!Array.isArray(result?.routes))return;
   const all=[...bestExtendedRoutes,...result.routes]
    .filter(route=>colorGoals?verifiedColorRoute(route):Number.isFinite(Number(route?.pills))&&
     ids.every(id=>(route.final_slots||[]).some(t=>Number(t.id)===id)))
    .sort((a,b)=>Number(a.pills)-Number(b.pills)||
     Number(a.washes)-Number(b.washes));
   const seenRoutes=new Set();
   const visibleRoutes=all.filter(route=>{
    const key=JSON.stringify([route.actions,route.final_slots,Number(route.pills)]);
    if(seenRoutes.has(key))return false;seenRoutes.add(key);return true;
   }).slice(0,topN);
   bestExtendedRoutes=visibleRoutes;
   const nameIds=Object.fromEntries(Object.entries(TALENT_DATA)
    .filter(([,v])=>v?.name).map(([id,v])=>[v.name,Number(id)]));
   progress({phase:'expanded-candidate',stage,
    candidateRoutes:visibleRoutes.length,
    bestPills:visibleRoutes.length?Number(visibleRoutes[0].pills):null,
    partialResult:{result:{...result,routes:visibleRoutes},desiredIds:ids,maxPad,horizon,topN,nameIds,
     nativeFunction:'wasmSearchWashRoutes',nativeDiagnostics:diagnostics}});
  };
  let incumbentReplay=null,incumbentReplayError=null,openingRefinement=null,openingRefinementError=null,layoutRefinement=null,layoutRefinementError=null;
  if(expanded&&Array.isArray(request?.incumbent_routes)&&request.incumbent_routes.length){
   try{
    importScripts('../../engine/expanded-incumbent-prefix.js?rev=20261215-incumbents-v50');
    incumbentReplay=self.YYExpandedIncumbentPrefix.collect({routes:request.incumbent_routes,desiredIds:ids,talents:TALENT_DATA,getState:wasmGetState,setState:wasmSetState,washMulti:wasmWashMulti,exchangeTalent:wasmExchangeTalent,guard:canonical(),horizon:5000,...(continuation?{maxRoutes:duration.candidateLimit,maxPrefixes:duration.prefixLimit}:{})});
    publishPartial({routes:incumbentReplay.routes},{method:'expanded-verified-predecessors'},'확장 탐색 · 선행 검증 경로 확보');
   }catch(error){if(/복원|restore/i.test(String(error?.message||error)))throw error;incumbentReplayError=String(error?.message||error);}
  }
  if(continuation){
   importScripts('../../engine/expanded-incumbent-prefix.js?rev=20261215-incumbents-v50',
    '../../engine/pure-relay-graph.js?rev=20261216-milestone-v84',
    '../../engine/expanded-milestone-dp.js?rev=20261221-milestone-v124',
    '../../engine/pure-relay-search.js?rev=20261215-closure-v55',
    '../../engine/pure-expanded-relay-stage.js?rev=20261215-closure-v55',
    '../../engine/pure-expanded-post-refinement.js?rev=20261215-closure-v55',
    '../../engine/pure-relay-opening.js?rev=20261215-closure-v55',
    '../../engine/mixed-expanded-state-graph.js?rev=20261214-mixed-v46',
    '../../engine/mixed-conflict-portfolio.js?rev=20261213-direct-milestones',
    '../../engine/expanded-long-portfolio.js?rev=20261221-time-v128');
   const extra=await self.YYExpandedLongPortfolio.run({profile:duration,desiredIds:ids,talents:TALENT_DATA,aptitudes:ZZ_DATA,
    getState:wasmGetState,setState:wasmSetState,washMulti:wasmWashMulti,doWash:wasmDoWash,exchangeTalent:wasmExchangeTalent,
    getAvailableTalents:wasmGetAvailableTalents,nativeSearch:wasmSearchWashRoutes,luckPreview:wasmPreviewLuckSeq,guard:canonical(),
    initialRoutes:incumbentReplay?.routes||[],progress,
    onVerifiedCandidate:routes=>publishPartial({routes},{method:'expanded-long-portfolio',minutes:duration.minutes},'추가 확장탐색 · 검증 후보 비교')});
   if(canonical().canonicalJson(wasmGetState())!==before)throw Error('추가 확장탐색 원본 상태 복원 실패');
   const nameIds=Object.fromEntries(Object.entries(TALENT_DATA).filter(([,v])=>v?.name).map(([id,v])=>[v.name,Number(id)]));
   send(requestId,'nangman-native-auto-result',{ok:true,data:{result:{...extra,routes:extra.routes.slice(0,topN)},desiredIds:ids,maxPad,horizon,topN,nameIds,nativeFunction:'wasmSearchWashRoutes',nativeDiagnostics:extra.diagnostics}});
   return;
  }
  let shenmai=null,shenmaiFailure=null;
  let nativeBaseline=null,nativeBaselineFailure=null;
  // Rollback phase 2: restore pre-2026-11-30 execution order.
  // Do not execute an extra target-first WASM pass before the legacy
  // expanded chain. Original target searches still run in the unchanged
  // main expanded pad passes below; quick mode is unchanged.
  let result,diagnostics,chain=null,chainFailure=null,pureRelay=null,pureRelayError=null;
  // Colored expanded searches used to run the expensive exchange graph and
  // every purple-anchor permutation BEFORE any independent cost-first pass.
  // Run a short replay-verified cost-first pass first. An existing quick
  // route supplies only an upper cost bound, never a synthetic search result.
  const quickBound=expanded&&Array.isArray(request?.incumbent_routes)?(incumbentReplay?.best??Infinity):expanded&&request?.initial_best!=null&&
   String(request.initial_best).trim()!==''&&Number.isSafeInteger(Number(request.initial_best))&&
   Number(request.initial_best)>=0?Number(request.initial_best):Infinity;
  // Independent, bounded milestone search: derive the natural stream and
  // guaranteed purple sequence from the CURRENT save, then WASM-replay each
  // accepted route. Never embed saved routes or identity-specific parameters.
  // Check first-pity alternatives for all expanded requests with a purple target.
  let firstGuarantee=null,firstGuaranteeError=null;
  if(expanded&&ids.length>=1&&ids.length<=4&&ids.some(id=>Number(TALENT_DATA[id]?.pinzhi)===4)&&
     quickBound!==0&&!state.luck_seed_inited&&!state.gold_count&&!state.pity_count&&!state.exchange_count&&
     state.last_purple_total_pills==null&&!state.talents.some(t=>Number(TALENT_DATA[t.id]?.pinzhi)===4)){
   try{
    importScripts('../../engine/pure-relay-graph.js?rev=20261216-milestone-v84',
     '../../engine/expanded-incumbent-prefix.js?rev=20261215-incumbents-v50',
     '../../engine/expanded-milestone-dp.js?rev=20261221-milestone-v124');
    progress({phase:'expanded-first-guarantee',stage:'확장 탐색 · 첫 자맥 천장 전 잠금·칸 개방 비교'});
    firstGuarantee=self.YYExpandedMilestoneDP.run({desiredIds:ids,talents:TALENT_DATA,firstOnly:true,firstDeep:true,
     getState:wasmGetState,setState:wasmSetState,washMulti:wasmWashMulti,exchangeTalent:wasmExchangeTalent,
     getAvailableTalents:wasmGetAvailableTalents,guard:canonical(),initialBest:quickBound,timeBudgetMs:3500,
     onVerifiedCandidate:routes=>publishPartial({routes},{method:'expanded-first-guarantee'},'확장 탐색 · 도맥법 경로 검증'),
     progress:data=>{if(['first-pity-wide','first-pity-carrier','first-pity-alignment','first-pity-portfolio','first-pity-opening-gap','first-pity-unbounded-fallback','first-pity-multi-carrier','first-pity-table-lookahead','first-pity-narrow-relay','first-pity-prefix-refine','first-natural-skip-events','ordinary-interval-refine','ordinary-corridor-refine','ordinary-table-bridge','opening-table-cohort','opening-table-alternate','opening-table-refine','first-pity-counter-table'].includes(data.phase))progress({...data,stage:data.phase==='first-pity-wide'?'확장 탐색 · 도맥법 천장 위치 확대 비교':data.phase==='first-pity-alignment'?'확장 탐색 · 도맥법 보상 직전 잠금 비교':data.phase==='first-pity-portfolio'?'확장 탐색 · 도맥법 저비용 우회 경로 비교':data.phase==='first-pity-opening-gap'?'확장 탐색 · 도맥법 도중 칸 개방 비교':data.phase==='first-pity-unbounded-fallback'?'확장 탐색 · 도맥법 추가 소모 한도 비교':data.phase==='first-pity-multi-carrier'?'확장 탐색 · 도맥법 다중 충돌교체 비교':data.phase==='first-pity-table-lookahead'?'확장 탐색 · 후속 천장 재능 조합 비교':data.phase==='first-pity-narrow-relay'?'확장 탐색 · 도맥법 초기 보상 연쇄 치환 비교':data.phase==='first-pity-prefix-refine'?'확장 탐색 · 천장 전 소모량 절감 비교':data.phase==='first-natural-skip-events'?'확장 탐색 · 일반 자맥 연속 보상 비교':data.phase==='ordinary-interval-refine'?'확장 탐색 · 천장 사이 일반맥 소모량 절감 비교':data.phase==='ordinary-corridor-refine'?'확장 탐색 · 동일 보상표 후속 구간 절감 비교':data.phase==='ordinary-table-bridge'?'확장 탐색 · 천장과 충돌교체 순서 비교':data.phase==='opening-table-cohort'?'확장 탐색 · 최초 칸 수별 보상표 비교':data.phase==='opening-table-alternate'?'확장 탐색 · 독립 칸 수별 후속 경로 비교':data.phase==='opening-table-refine'?'확장 탐색 · 새 보상표 후속 비용 절감 비교':data.phase==='first-pity-counter-table'?'확장 탐색 · 천장 전 일반맥 삭제 조합 비교':'확장 탐색 · 도맥법 충돌교체 및 후속 자맥 비교'});}});
    firstDeepElapsed=Math.max(0,Math.min(ids.length===4&&ids.every(id=>Number(TALENT_DATA[id]?.pinzhi)===4)?354000:35000,Number(firstGuarantee?.diagnostics?.deepElapsedMs)||0));
   }catch(error){if(/복원|restore/i.test(String(error?.message||error)))throw error;firstGuaranteeError=String(error?.message||error);}
  }
  const mixedMilestones=expanded&&ids.length===4&&ids.filter(id=>Number(TALENT_DATA[String(id)]?.pinzhi)===4).length===3&&ids.filter(id=>[2,3].includes(Number(TALENT_DATA[String(id)]?.pinzhi))).length===1;
  let milestoneDP=null,milestoneDPError=null,milestoneConvergence=null,milestoneConvergenceError=null;
  if((nativeFourPurple||mixedMilestones)&&quickBound!==0&&typeof wasmWashMulti==='function'&&typeof wasmGetAvailableTalents==='function'){
   try{
    importScripts('../../engine/pure-relay-graph.js?rev=20261216-milestone-v84',
     '../../engine/expanded-incumbent-prefix.js?rev=20261215-incumbents-v50',
     '../../engine/expanded-milestone-dp.js?rev=20261221-milestone-v124');
    progress({phase:'expanded-milestone-dp',completed:2,total:4,stage:'확장 탐색 · 자맥 출현 및 확정 보상 시점 비교'});
    milestoneDP=self.YYExpandedMilestoneDP.run({desiredIds:ids,talents:TALENT_DATA,
     getState:wasmGetState,setState:wasmSetState,washMulti:wasmWashMulti,exchangeTalent:wasmExchangeTalent,
     getAvailableTalents:wasmGetAvailableTalents,guard:canonical(),
     initialBest:quickBound,freshOnly:true,naturalOnly:mixedMilestones,timeBudgetMs:mixedMilestones?70000:180000,freshWidth:1000,
     onVerifiedCandidate:routes=>publishPartial({routes},{method:'expanded-milestone-dp'},'확장 탐색 · 확정 보상 및 연쇄 치환 경로 검증'),
     progress:data=>progress({...data,phase:'expanded-milestone-dp',completed:2,total:4})});
    publishPartial(milestoneDP,milestoneDP.diagnostics,'확장 탐색 · 자맥 출현 시점 비교 완료');
   }catch(error){if(/복원|restore/i.test(String(error?.message||error)))throw error;milestoneDPError=String(error?.message||error);}
  }
  // Reuse the existing layout optimizer while the milestone budget
  // still has time. Previously it was gated behind two native padding
  // passes, by which point the remaining-time condition could skip it.
  // No additional total budget, no sample routes, and quick/mixed modes
  // keep their original execution order.
  let earlyLayout=null,earlyLayoutError=null;
  if(nativeFourPurple){
   const sources=[...(milestoneDP?.routes||[]),...(incumbentReplay?.routes||[])].filter(verifiedColorRoute)
    .sort((a,b)=>Number(a.pills)-Number(b.pills)||Number(a.washes)-Number(b.washes));
   const budget=Math.min(12000,Math.max(0,180000-legacyElapsed()));
   if(sources.length&&sources[0].pills>0&&budget>=1500)try{
    importScripts('../../engine/pure-relay-graph.js?rev=20261216-milestone-v84',
     '../../engine/expanded-incumbent-prefix.js?rev=20261215-incumbents-v50',
     '../../engine/expanded-layout-relay.js?rev=20261215-layout-v59');
    const retain=routes=>{
     const improved=(routes||[]).filter(r=>verifiedColorRoute(r)&&r.pills<sources[0].pills);
     if(!improved.length)return;
     const all=[...(milestoneDP?.routes||[]),...improved].sort((a,b)=>a.pills-b.pills||a.washes-b.washes);
     const seen=new Set();
     milestoneDP={...(milestoneDP||{}),routes:all.filter(r=>{const k=JSON.stringify([r.actions,r.final_slots,r.pills]);if(seen.has(k))return false;seen.add(k);return true;}).slice(0,topN)};
     publishPartial({routes:improved},{method:'expanded-layout-early'},'확장 탐색 · 잠금 상태 추가 최적화');
    };
    earlyLayout=self.YYExpandedLayoutRelay.run({routes:sources.slice(0,1),desiredIds:ids,talents:TALENT_DATA,
     getState:wasmGetState,setState:wasmSetState,washMulti:wasmWashMulti,exchangeTalent:wasmExchangeTalent,
     getAvailableTalents:wasmGetAvailableTalents,guard:canonical(),timeBudgetMs:budget,maxRoutes:1,
     readBeam:0,closureBeam:0,eventBeam:0,openingProbe:false,maxSpan:45,pityConvergence:true,
     layoutBeam:64,layoutMasks:10,layoutSlack:320,layoutSkip:3,layoutDiversify:true,onVerifiedCandidate:retain});
    retain(earlyLayout.routes);
   }catch(error){if(/복원|restore/i.test(String(error?.message||error)))throw error;earlyLayoutError=String(error?.message||error);}
  }
  let colorPrepass=null,colorPrepassError=null;
  if(expanded&&colorGoals&&
      (self.YYWashColorOnly?.shape(ids,TALENT_DATA)||
       self.YYWashColorOnly?.mixedShape(ids,TALENT_DATA))){
   try{
    progress({phase:'expanded-color-prepass',completed:2,total:4,
     stage:'확장 탐색 · 녹·파맥 비용순 선행 후보 탐색'});
    colorPrepass=await self.YYWashColorOnly.run({
     desiredIds:ids,horizon:Math.max(900,Math.min(horizon,2600)),
     topN,talents:TALENT_DATA,allowMixed:true,
     getState:wasmGetState,setState:wasmSetState,doWash:wasmDoWash,
     exchangeTalent:wasmExchangeTalent,
     guard:canonical(),initialBest:quickBound,
     nodeLimit:1000,deepSearch:false,timeBudgetMs:12000,
     expandedPolicies:true,
     onVerifiedCandidate:routes=>publishPartial({routes},
      {method:'expanded-color-prepass'},
      '확장 탐색 · 비용순 선행 경로 검증 완료'),
     progress:data=>progress({...data,completed:2,total:4})
    });
    publishPartial(colorPrepass,colorPrepass.diagnostics,
     '확장 탐색 · 녹·파맥 선행 후보 탐색 완료');
   }catch(error){
    if(/복원|restore/i.test(String(error?.message||error)))throw error;
    colorPrepassError=String(error?.message||error);
   }
  }
  // Mixed four-goal graph is expanded-only. Reallocate the existing
  // conflict-portfolio budget; do not increase the aggregate stage budget.
  let mixedRelay=null,mixedRelayError=null;
  const useMixedRelay=expanded&&ids.length===4&&colorGoals&&
   ids.some(id=>Number(TALENT_DATA[String(id)]?.pinzhi)===4)&&
   ids.every(id=>[2,3,4].includes(Number(TALENT_DATA[String(id)]?.pinzhi)))&&
   typeof wasmGetAvailableTalents==='function'&&typeof wasmWashMulti==='function';
  const mixedRelayBudget=useMixedRelay?15000:0;
  if(useMixedRelay){
   try{
    importScripts('../../engine/mixed-expanded-state-graph.js?rev=20261214-mixed-v46',
     '../../engine/mixed-native-prefix.js?rev=20261214-mixed-v46',
     '../../engine/mixed-expanded-relay-stage.js?rev=20261215-incumbents-v50');
    mixedRelay=await self.YYMixedExpandedRelayStage.run({desiredIds:ids,talents:TALENT_DATA,
     getState:wasmGetState,setState:wasmSetState,washMulti:wasmWashMulti,
     exchangeTalent:wasmExchangeTalent,getAvailableTalents:wasmGetAvailableTalents,
     nativeSearch:wasmSearchWashRoutes,guard:canonical(),horizon:Math.max(horizon,1140),
     initialBest:Math.min(quickBound,...verifiedCosts(milestoneDP?.routes),...verifiedCosts(colorPrepass?.routes)),incumbentPrefixes:incumbentReplay?.prefixes||[],timeBudgetMs:mixedRelayBudget,
     onVerifiedCandidate:routes=>publishPartial({routes},{method:'mixed-expanded-relay'},'확장 탐색 · 혼합 연쇄 치환 경로 검증'),
     progress:data=>progress({...data,phase:'expanded-mixed-relay',completed:2,total:4})});
    publishPartial(mixedRelay,mixedRelay.diagnostics,'확장 탐색 · 혼합 연쇄 치환 탐색 완료');
   }catch(error){if(/복원|restore/i.test(String(error?.message||error)))throw error;mixedRelayError=String(error?.message||error);}
  }
  let conflictPortfolio=null,conflictPortfolioError=null;
  const useConflictPortfolio=expanded&&colorGoals&&ids.length>=1&&ids.length<=4&&typeof wasmWashMulti==='function'&&ids.every(id=>[2,3,4].includes(Number(TALENT_DATA[String(id)]?.pinzhi)));
  const conflictBudget=ids.length===4&&anchor?.purple?.length===3?45000:20000;
  if(useConflictPortfolio){
   try{
    importScripts('../../engine/mixed-conflict-portfolio.js?rev=20261213-direct-milestones');
    conflictPortfolio=await self.YYMixedConflictPortfolio.runVerified({
     desiredIds:ids,talents:TALENT_DATA,aptitudes:ZZ_DATA,getState:wasmGetState,setState:wasmSetState,
     washMulti:wasmWashMulti,exchangeTalent:wasmExchangeTalent,nativeSearch:wasmSearchWashRoutes,guard:canonical(),horizon:Math.max(horizon,2500),
     initialBest:Math.min(quickBound,...verifiedCosts(milestoneDP?.routes),...verifiedCosts(colorPrepass?.routes),...verifiedCosts(mixedRelay?.routes)),timeBudgetMs:Math.max(5000,conflictBudget-mixedRelayBudget),
     onVerifiedCandidate:routes=>publishPartial({routes},{method:'mixed-conflict-portfolio'},'확장 탐색 · 임시 잠금 및 동일 치환 경로 검증'),
     progress:data=>progress({...data,phase:'expanded-conflict-portfolio',completed:2,total:4})});
    publishPartial(conflictPortfolio,conflictPortfolio.diagnostics,'확장 탐색 · 혼합 연쇄 치환 후보 비교 완료');
   }catch(error){if(/복원|restore/i.test(String(error?.message||error)))throw error;conflictPortfolioError=String(error?.message||error);}
  }
  if(expanded&&!nativeFourPurple){
   // Private source states never leave the browser. The new generic graph
   // is strictly extended-only; the existing fast-search path is untouched.
   try{
    if(!self.YYWashExpandedChain)
     importScripts('../../engine/yysim-expanded-chain-search.js?rev=20261213-pure-same-id');
    chain=await self.YYWashExpandedChain.run({
     desiredIds:ids,talents:TALENT_DATA,
     getState:wasmGetState,setState:wasmSetState,
     doWash:wasmDoWash,exchangeTalent:wasmExchangeTalent,
     ...(colorGoals&&typeof wasmWashMulti==='function'?{washMulti:wasmWashMulti}:{}),
     getConflicts:wasmGetConflicts,
     guard:canonical(),horizon:colorGoals?Math.min(Math.max(horizon,4500),5000):
      Math.max(horizon,6000),topN,
     // Target-first verified routes give a legitimate upper bound. Keep
     // equal-cost nodes: their last zero-pill exchange may be different.
     initialBest:colorGoals?Math.min(quickBound,
      ...verifiedCosts(milestoneDP?.routes),...verifiedCosts(colorPrepass?.routes),...verifiedCosts(mixedRelay?.routes),...verifiedCosts(conflictPortfolio?.routes)):
      nativeBaseline?.routes?.length?
       Math.min(...nativeBaseline.routes.map(route=>Number(route.pills))):
       Infinity,
     nodeLimit:colorGoals?3000:4200,timeBudgetMs:colorGoals?(useConflictPortfolio?105000-conflictBudget:105000):0,
     // The original aptitude table charges at least one pill per wash.
     // Apply this bound only to the colored branch with verified data.
     ...(colorGoals&&[150,151,152,153,154].every(zi=>Number(ZZ_DATA[String(zi)]?.eat_xisui)>=1)?{positiveWashCost:true}:{}),
     onVerifiedCandidate:routes=>publishPartial({routes},
      {method:'expanded-native-event-chain'},
      '확장 탐색 · 임시 잠금·해제·치환으로 더 저렴한 경로 확인'),
     progress:data=>progress({...data,completed:2,total:4})
    });
    publishPartial(chain,{...chain.diagnostics},
     '확장 탐색 · 임시 재능·연쇄 치환 분기 완료');
   }catch(error){
    // State-restoration failures cannot be ignored; other failures must
    // not erase already confirmed native routes.
    if(/복원|restore/i.test(String(error?.message||error)))throw error;
    chainFailure=String(error?.message||error);
   }
  }
  // Expanded-only: compare the three divine meridians as a family.
  // Original native searches for the OTHER 248/249/250 target states
  // provide real action routes. At every exchange step where two or more
  // shenmai coexist, replay all native-permitted replacement choices.
  // Quick search does not run these extra branches.
  if(expanded&&enableExpandedShenmaiSiblingReplay&&ids.length===4){
   const divine=[248,249,250],selected=ids.filter(id=>divine.includes(id));
   if(selected.length===1){
    try{
     progress({phase:'expanded-all-shenmai-source',completed:2,total:4,
      stage:'확장 탐색 · 구음/현양/혼원 3종 원본 경로 수집 중'});
     if(!self.YYWashExpandedShenmaiBranches)
      importScripts('../../engine/yysim-expanded-shenmai-branches.js?rev=20261130-all-shenmai-v3');
     const signatures=new Set(),seenResults=new Set();
     // Check the 249/250 pair first, because their alternative route
     // commonly resolves at the same cost; 248 is also exhaustively tried.
     const siblingTargets=[249,250,248].filter(id=>id!==selected[0]);
     const padList=[maxPad,20,60].filter((x,i,a)=>a.indexOf(x)===i);
     const branchEngine=self.YYWashExpandedShenmaiBranches.create({
      talents:TALENT_DATA,getState:wasmGetState,setState:wasmSetState,
      doWash:wasmDoWash,exchangeTalent:wasmExchangeTalent,guard:canonical()
     });
     const foundRoutes=[];
     let nativeCalls=0,searchErrors=[],sourceCount=0,attempts=0,limited=false;
     for(const sourceShen of siblingTargets){
      const sourceIds=ids.map(id=>id===selected[0]?sourceShen:id);
      for(const pad of padList){
       const fresh=[];
       try{
        progress({phase:'expanded-all-shenmai-source',completed:2,total:4,
         stage:'확장 탐색 · 신맥 '+sourceShen+' 목표 경로 비교 ('+(++nativeCalls)+')'});
        const pass=canonical().run({
         getState:wasmGetState,setState:wasmSetState,search:wasmSearchWashRoutes
        },{desired_ids:sourceIds,max_pad:pad,
         horizon:Math.max(horizon,4500),top_n:20});
        for(const route of pass.routes||[]){
         if(!Array.isArray(route?.actions)||!route.actions.length)continue;
         const key=JSON.stringify([route.actions,route.final_slots,route.pills]);
         if(signatures.has(key))continue;
         signatures.add(key);sourceCount++;fresh.push(route);
        }
        if(fresh.length){
         const verified=await branchEngine.run({
          desiredIds:ids,sourceRoutes:fresh,maxSources:Math.min(20,fresh.length),
          maxBranches:32,
          progress:data=>progress({...data,completed:2,total:4})});
         attempts+=verified.attempted;limited||=!!verified.limited;
         for(const route of verified.routes){
          const key=JSON.stringify([route.actions,route.final_slots,route.pills]);
          if(seenResults.has(key))continue;
          seenResults.add(key);foundRoutes.push(route);
         }
         if(foundRoutes.length)publishPartial({routes:foundRoutes},{
          method:'expanded-native-all-shenmai-branch',
          sourceRoutes:sourceCount,nativeSearchCalls:nativeCalls,
          family:'248/249/250',mode:'expanded-only'
         },'확장 탐색 · 검증된 구음/현양/혼원 반대 치환 후보 발견');
        }
       }catch(error){
        if(/복원|restore/i.test(String(error?.message||error)))throw error;
        searchErrors.push(String(error?.message||error));
       }
       // Native zero cost cannot be improved and is an exact lower bound.
       if(foundRoutes.some(route=>Number(route.pills)===0))break;
       await new Promise(resolve=>setTimeout(resolve,0));
      }
      if(foundRoutes.some(route=>Number(route.pills)===0))break;
     }
     shenmai={routes:foundRoutes.sort((a,b)=>a.pills-b.pills||
      a.washes-b.washes),attempted:attempts,verified:foundRoutes.length,
      limited,globalMinimumProven:false,
      diagnostics:{sourceRoutes:sourceCount,nativeSearchCalls:nativeCalls,
       errors:searchErrors,family:'248/249/250',mode:'expanded-only'}};
    }catch(error){
     if(/복원|restore/i.test(String(error?.message||error)))throw error;
     shenmaiFailure=String(error?.message||error);
    }
   }
  }
  try{
  if(self.YYWashColorOnly?.shape(ids,TALENT_DATA)){
   result=await self.YYWashColorOnly.run({
    desiredIds:ids,horizon:expanded?Math.max(horizon,4500):horizon,
    topN,talents:TALENT_DATA,nodeLimit:expanded?(colorGoals?4200:48000):18000,
    deepSearch:expanded,timeBudgetMs:expanded&&colorGoals?55000:0,
    expandedPolicies:expanded&&colorGoals,
    initialBest:expanded&&colorGoals?Math.min(quickBound,
     ...verifiedCosts(milestoneDP?.routes),...verifiedCosts(colorPrepass?.routes),...verifiedCosts(mixedRelay?.routes),...verifiedCosts(conflictPortfolio?.routes),...verifiedCosts(chain?.routes)):Infinity,
    getState:wasmGetState,setState:wasmSetState,doWash:wasmDoWash,
     exchangeTalent:wasmExchangeTalent,
    guard:canonical(),
    onVerifiedCandidate:expanded?routes=>publishPartial({routes},
     {method:'color-only-wasm-cost-first'},
     '확장 탐색 · 녹·파맥 검증 완료 후보 발견, 추가 경로 비교 중'):null,
    progress:data=>progress({...data,completed:2,total:4,
     stage:expanded?'확장 탐색 · 녹·파맥 비용순 경로 비교':data.stage})
   });
   diagnostics={isMixed:true,returned:result.routes.length,
    complete:result.routes.length,incomplete:0,
    method:'color-only-wasm-cost-first',...result.diagnostics};
  }else if(anchor){
   result=await self.YYWashPurpleAnchorMixed.run({
    desiredIds:ids,maxPad,horizon,topN:expanded?20:topN,
    talents:TALENT_DATA,
    getState:wasmGetState,setState:wasmSetState,search:wasmSearchWashRoutes,
    doWash:wasmDoWash,exchangeTalent:wasmExchangeTalent,
    guard:canonical(),expanded,timeBudgetMs:expanded&&colorGoals?70000:0,
    initialBest:expanded&&colorGoals?Math.min(quickBound,
     ...verifiedCosts(milestoneDP?.routes),...verifiedCosts(colorPrepass?.routes),...verifiedCosts(mixedRelay?.routes),...verifiedCosts(conflictPortfolio?.routes),...verifiedCosts(chain?.routes)):Infinity,
    onVerifiedCandidate:expanded?routes=>publishPartial({routes},
     {method:'purple-anchor-nearest-native-wash'},
     '확장 탐색 · 더 적은 세수단 혼합 경로 확인, 추가 분기 계산 중'):null,
    progress:data=>progress({...data,
     // These are observed mixed-search counters, not an estimated %.
     completed:2,total:4})
   });
   diagnostics={isMixed:true,returned:result.routes.length,
    complete:result.routes.length,incomplete:0,
    method:'purple-anchor-original-wasm',...result.diagnostics};
   publishPartial(result,diagnostics,'확장 탐색 · 자맥 중심 경로 검증 완료, 통합 비용순 경로 비교 중');
   // A purple-first backbone may miss the cheapest FINAL mixed path.
   // Also compare two-purple mixed routes using a smaller state budget:
   // the cheapest purple-only prefix need not produce the cheapest final
   // two-purple/two-color completion. Three-purple routes retain the
   // existing fallback-only behavior to avoid excessive WASM work.
   if((expanded||anchor.purple.length<=2||!result.routes.length)&&
      self.YYWashColorOnly?.mixedShape(ids,TALENT_DATA)){
    const baselineCost=Math.min(Infinity,...verifiedCosts(result.routes));
    try{
     const supplementary=await self.YYWashColorOnly.run({
      // The heap remains node-bounded; the larger wash horizon allows
      // cost-first lookahead to reach sparse late purple/green events.
      desiredIds:ids,horizon:expanded?Math.max(horizon,4500):
       Math.min(horizon,Number.isFinite(baselineCost)?1800:2500),
      topN,talents:TALENT_DATA,
      getState:wasmGetState,setState:wasmSetState,doWash:wasmDoWash,
     exchangeTalent:wasmExchangeTalent,
      guard:canonical(),allowMixed:true,initialBest:expanded&&colorGoals?
       Math.min(baselineCost,quickBound,
        ...verifiedCosts(colorPrepass?.routes),...verifiedCosts(mixedRelay?.routes),...verifiedCosts(conflictPortfolio?.routes),...verifiedCosts(chain?.routes)):baselineCost,
      deepSearch:expanded,timeBudgetMs:expanded&&colorGoals?30000:0,
      expandedPolicies:expanded&&colorGoals,
      nodeLimit:expanded?(colorGoals?5000:28000):Number.isFinite(baselineCost)?
       (anchor.purple.length===1?1400:1000):
       (anchor.purple.length===1?3600:1800),
      onVerifiedCandidate:expanded?routes=>{
       const combined=[...result.routes,...routes]
        .filter(route=>ids.every(id=>(route.final_slots||[])
         .some(slot=>Number(slot.id)===Number(id))))
        .sort((a,b)=>Number(a.pills)-Number(b.pills)||
         Number(a.washes)-Number(b.washes));
       publishPartial({routes:combined.slice(0,topN)},diagnostics,
        '확장 탐색 · 더 적은 세수단 후보 검증, 추가 경로 비교 중');
      }:null,
      progress:data=>progress({...data,completed:2,total:4})
     });
     const complete=route=>Array.isArray(route?.final_slots)&&
      ids.every(id=>route.final_slots.some(slot=>Number(slot.id)===Number(id)));
     const combined=[...result.routes,...supplementary.routes].filter(complete)
      .filter(route=>Number.isFinite(Number(route.pills)))
      .sort((a,b)=>Number(a.pills)-Number(b.pills)||
       Number(a.washes)-Number(b.washes));
     const seen=new Set();
     result.routes=combined.filter(route=>{
      const key=JSON.stringify([route.final_slots,route.actions]);
      if(seen.has(key))return false;
      seen.add(key);return true;
     }).slice(0,topN);
     result.error=result.routes.length?null:result.error;
     diagnostics.colorFirstSupplement={
      searched:true,returned:supplementary.routes.length,
      improved:result.routes.length&&Number(result.routes[0].pills)<baselineCost,
      ...supplementary.diagnostics
     };
     diagnostics.returned=result.routes.length;
     diagnostics.complete=result.routes.length;
     publishPartial(result,diagnostics,'확장 탐색 · 더 넓은 비용순 경로 비교 완료');
    }catch(error){
     // Inability to restore the real WASM state must remain fatal.
     if(/복원|restore/i.test(String(error?.message||error)))throw error;
     diagnostics.colorFirstSupplement={
      searched:true,error:String(error?.message||error)};
    }
   }
  }else{
   if(expanded&&ids.every(id=>TALENT_DATA[String(id)]?.pinzhi===4)){
    // Wider native WASM padding is searched in independent verified passes.
    // Keep the cheapest complete routes; a single pad is not monotonic.
    const pads=[0,5,10,20,40,80,120]
     .filter(pad=>pad!==nativeBaseline?.pad);
    const candidates=[...(incumbentReplay?.routes||[]),...(milestoneDP?.routes||[]),...(nativeBaseline?.routes||[])],signatures=new Set(
     candidates.map(route=>JSON.stringify([route.actions,route.final_slots,
      Number(route.pills)])));
    if(candidates.length){
     result={routes:candidates.slice().sort((a,b)=>Number(a.pills)-Number(b.pills))
      .slice(0,topN),scanned:nativeBaseline?.scanned||0,error:null};
    }
    for(let i=0;i<pads.length;i++){
     // Preserve pad 0/5 (including legacy four-purple regression paths).
     // Then allocate an independent window for general carrier/relay search.
     if(nativeFourPurple&&i===2&&!candidates.some(r=>Number(r.pills)===0)){
      try{
       importScripts('../../engine/pure-relay-search.js?rev=20261215-closure-v55',
        '../../engine/pure-relay-graph.js?rev=20261216-milestone-v84',
        '../../engine/pure-expanded-relay-stage.js?rev=20261215-closure-v55',
        '../../engine/expanded-incumbent-prefix.js?rev=20261215-incumbents-v50',
        '../../engine/pure-relay-opening.js?rev=20261215-closure-v55',
        '../../engine/pure-expanded-post-refinement.js?rev=20261215-closure-v55');
       let remaining=Math.max(1,Math.min(210000,480000-legacyElapsed()));
       const relayStarted=Date.now();
       // Refine current-run padded routes before the independent relay search.
       if(candidates.length&&remaining>=2000){
        try{
         importScripts('../../engine/expanded-incumbent-prefix.js?rev=20261215-incumbents-v50','../../engine/pure-relay-opening.js?rev=20261215-closure-v55');
         openingRefinement=self.YYPureRelaySplice.run({routes:candidates,desiredIds:ids,talents:TALENT_DATA,getState:wasmGetState,setState:wasmSetState,washMulti:wasmWashMulti,exchangeTalent:wasmExchangeTalent,getAvailableTalents:wasmGetAvailableTalents,guard:canonical(),maxRoutes:1,timeBudgetMs:Math.min(6500,Math.floor(remaining*.20)),onVerifiedCandidate:routes=>{
          for(const route of routes){const key=JSON.stringify([route.actions,route.final_slots,Number(route.pills)]);if(!signatures.has(key)){signatures.add(key);candidates.push(route);}}
          publishPartial({routes},{method:'expanded-opening-convergence'},'확장 탐색 · 슬롯 개방 시점 비용 개선');
         }});
        }catch(error){if(/복원|restore/i.test(String(error?.message||error)))throw error;openingRefinementError=String(error?.message||error);}
        remaining=Math.max(1,Math.min(210000,480000-legacyElapsed()));
       }
       // Optional expanded-only continuation. Never borrow from the original
       // 210s independent stage or its 30s predecessor-prefix comparison.
       // Use only full routes found during this invocation and revalidated by
       // the native incumbent module. Publish every accepted improvement.
       if(480000-legacyElapsed()>=300000&&candidates.some(verifiedColorRoute)&&!candidates.some(r=>verifiedColorRoute(r)&&Number(r.pills)===0)){
        try{
         importScripts('../../engine/expanded-layout-relay.js?rev=20261215-layout-v59','../../engine/expanded-layout-post.js?rev=20261215-final-convergence-v65');
         // Preserve 210s independent exploration, 30s prefix comparison and
         // a 5s safety margin before allocating optional extra rounds.
         const layoutBudget=Math.max(0,Math.min(125000,480000-legacyElapsed()-245000));
         const retainLayout=routes=>{
          for(const route of routes||[]){if(!verifiedColorRoute(route))continue;const key=JSON.stringify([route.actions,route.final_slots,Number(route.pills)]);if(!signatures.has(key)){signatures.add(key);candidates.push(route);}}
          publishPartial({routes:(routes||[]).filter(verifiedColorRoute)},{method:'expanded-layout-continuation'},'확장 탐색 · 잠금 상태 추가 최적화');
         };
         layoutRefinement=self.YYExpandedLayoutPost.run({routes:candidates,desiredIds:ids,talents:TALENT_DATA,getState:wasmGetState,setState:wasmSetState,washMulti:wasmWashMulti,exchangeTalent:wasmExchangeTalent,getAvailableTalents:wasmGetAvailableTalents,guard:canonical(),pityConvergence:true,timeBudgetMs:layoutBudget,maxRounds:2,onVerifiedCandidate:retainLayout});
         retainLayout(layoutRefinement.routes);
        }catch(error){if(/복원|restore/i.test(String(error?.message||error)))throw error;layoutRefinementError=String(error?.message||error);}
        remaining=Math.max(1,Math.min(210000,480000-legacyElapsed()));
       }
       const verifiedBound=Math.min(quickBound,...verifiedCosts(candidates));
       const refinementStarted=Date.now();
       if(incumbentReplay?.prefixes?.length&&Number.isFinite(verifiedBound)&&verifiedBound>0&&remaining>=2000){
        try{
         const refined=await self.YYPureRelayGraph.run({desiredIds:ids,talents:TALENT_DATA,getState:wasmGetState,setState:wasmSetState,washMulti:wasmWashMulti,exchangeTalent:wasmExchangeTalent,getAvailableTalents:wasmGetAvailableTalents,guard:canonical(),horizon:Math.max(horizon,4500),initialBest:verifiedBound-1,timeBudgetMs:Math.min(30000,Math.floor(remaining*.20)),policy:'bridge-collision-macro',prefixCandidates:incumbentReplay.prefixes,onVerifiedCandidate:routes=>publishPartial({routes},{method:'expanded-predecessor-refinement'},'확장 탐색 · 선행 경로 비용 개선'),progress});
         for(const route of refined.routes||[]){const key=JSON.stringify([route.actions,route.final_slots,Number(route.pills)]);if(!signatures.has(key)){signatures.add(key);candidates.push(route);}}
        }catch(error){if(/복원|restore/i.test(String(error?.message||error)))throw error;incumbentReplayError=String(error?.message||error);}
        remaining=Math.max(1,Math.min(210000,480000-legacyElapsed()));
       }
       const currentBound=Math.min(verifiedBound,...verifiedCosts(candidates));
       const pureRequest={...request,relay_continuation_portfolio:true,initial_best:Number.isFinite(currentBound)?currentBound:undefined};
       pureRelay=await self.YYPureExpandedRelayStage.run({request:pureRequest,talents:TALENT_DATA,aptitudes:ZZ_DATA,
        getState:wasmGetState,setState:wasmSetState,washMulti:wasmWashMulti,exchangeTalent:wasmExchangeTalent,
        guard:canonical(),nativeSearch:wasmSearchWashRoutes,luckPreview:wasmPreviewLuckSeq,getAvailableTalents:typeof wasmGetAvailableTalents==='function'?wasmGetAvailableTalents:null,existingRoutes:candidates,timeBudgetMs:remaining,
        progress,onVerifiedCandidate:routes=>publishPartial({routes},{method:'expanded-purple-relay'},'확장 탐색 · 원본 검증 연쇄 치환 경로')});
       for(const route of pureRelay.routes||[]){
        const key=JSON.stringify([route.actions,route.final_slots,Number(route.pills)]);
        if(signatures.has(key))continue;signatures.add(key);candidates.push(route);
       }
       candidates.sort((a,b)=>Number(a.pills)-Number(b.pills)||Number(a.washes)-Number(b.washes));
       result={routes:candidates.slice(0,topN),scanned:(result?.scanned||0)+(pureRelay.scanned||0),error:null};
       publishPartial(result,{method:'expanded-purple-relay',relay:pureRelay.diagnostics},'확장 탐색 · 연쇄 치환 경로 비교 완료');
       if(result.routes.some(route=>Number(route.pills)===0))break;
      }catch(error){if(/복원|restore/i.test(String(error?.message||error)))throw error;pureRelayError=String(error?.message||error);}
     }
     // The outer worker has a 615s timeout. Preserve an observed result
     // rather than starting a new synchronous padded pass near that limit.
     if(nativeFourPurple&&i>2&&Date.now()-searchStarted>520000)break;
     const pad=pads[i];
     progress({phase:'expanded-pad',stage:'확장 탐색 · 자맥 경로 '+(i+1)+' / '+pads.length,
      nativeAttempts:i+1,totalAttempts:pads.length});
     const pass=canonical().run({getState:wasmGetState,setState:wasmSetState,
      search:wasmSearchWashRoutes},{
       desired_ids:ids,max_pad:pad,horizon:Math.max(horizon,4500),top_n:Math.min(20,topN+8)});
     for(const route of pass.routes||[]){
      if(!ids.every(id=>(route.final_slots||[]).some(t=>Number(t.id)===id)))continue;
      const key=JSON.stringify([route.actions,route.final_slots,Number(route.pills)]);
      if(signatures.has(key))continue;
      signatures.add(key);candidates.push(route);
     }
     candidates.sort((a,b)=>Number(a.pills)-Number(b.pills)||
      Number(a.washes)-Number(b.washes));
     result={routes:candidates.slice(0,topN),scanned:(result?.scanned||0)+(pass.scanned||0),
      error:null};
     publishPartial(result,{method:'expanded-purple-pad',examinedPads:i+1},
      '확장 탐색 · 자맥 선행 범위 '+pad+'까지 비교');
     // After the original small-pad passes, replay their current-run
     // routes and converge the free opening / no-exchange windows. Results
     // must pass WASM replay again; never import a historical route.
     if(nativeFourPurple&&i===1&&candidates.length&&!candidates.some(r=>Number(r.pills)===0)){
      const convergenceBudget=Math.min(45000,Math.max(0,480000-legacyElapsed()-190000));
      if(convergenceBudget>=2000)try{
       importScripts('../../engine/pure-relay-graph.js?rev=20261216-milestone-v84',
        '../../engine/expanded-incumbent-prefix.js?rev=20261215-incumbents-v50',
        '../../engine/expanded-milestone-dp.js?rev=20261221-milestone-v124');
       const input=candidates.slice().sort((a,b)=>Number(a.pills)-Number(b.pills)).slice(0,4)
        // Provisional eligibility only; collect replays every candidate
        // before it can enter the convergence lane.
        .map(r=>({...r,native_verified:true}));
       const checked=self.YYExpandedIncumbentPrefix.collect({routes:input,desiredIds:ids,talents:TALENT_DATA,
        getState:wasmGetState,setState:wasmSetState,washMulti:wasmWashMulti,exchangeTalent:wasmExchangeTalent,
        guard:canonical(),horizon:5000,maxRoutes:4,maxPrefixes:0});
       if(checked.routes.length&&checked.best>0){
        progress({phase:'expanded-opening-convergence-v87',completed:2,total:4,stage:'확장 탐색 · 최초 슬롯 및 잠금 비용 재탐색'});
        const retain=routes=>{
         for(const route of routes||[]){if(!verifiedColorRoute(route))continue;
          const key=JSON.stringify([route.actions,route.final_slots,Number(route.pills)]);
          if(signatures.has(key))continue;signatures.add(key);candidates.push(route);}
         publishPartial({routes:(routes||[]).filter(verifiedColorRoute)},{method:'expanded-opening-convergence-v87'},'확장 탐색 · 최초 슬롯 비용 절감 경로 검증');
        };
        milestoneConvergence=self.YYExpandedMilestoneDP.run({desiredIds:ids,talents:TALENT_DATA,
         getState:wasmGetState,setState:wasmSetState,washMulti:wasmWashMulti,exchangeTalent:wasmExchangeTalent,
         getAvailableTalents:wasmGetAvailableTalents,guard:canonical(),existingRoutes:checked.routes,
         initialBest:checked.best-1,anchorOnly:true,timeBudgetMs:convergenceBudget,anchorWidth:900,onVerifiedCandidate:retain});
        retain(milestoneConvergence.routes);
        candidates.sort((a,b)=>Number(a.pills)-Number(b.pills)||Number(a.washes)-Number(b.washes));
        result={...result,routes:candidates.slice(0,topN)};
       }
      }catch(error){if(/복원|restore/i.test(String(error?.message||error)))throw error;milestoneConvergenceError=String(error?.message||error);}
     }
     // Zero additional pills is a mathematically proven lower bound.
     // An extended search cannot improve it by testing more native pads.
     if(result.routes.some(route=>Number(route.pills)===0))break;
     await new Promise(resolve=>setTimeout(resolve,0));
    }
    result={...result,error:result.routes.length?null:'확장 자맥 경로 미발견'};
   }else{
    result=canonical().run({getState:wasmGetState,setState:wasmSetState,
     search:wasmSearchWashRoutes},request);
   }
   const isMixed=ids.some(id=>TALENT_DATA[String(id)]?.pinzhi!==4);
   const completeRoutes=result.routes.filter(route=>{
    const final=new Set((route?.final_slots||[]).map(t=>Number(t?.id)));
    return ids.every(id=>final.has(id));
   });
   diagnostics={isMixed,returned:result.routes.length,
    complete:completeRoutes.length,incomplete:result.routes.length-completeRoutes.length,
    unsupportedNotProven:isMixed&&completeRoutes.length===0};
  }
  }catch(error){
   if(!expanded||(!colorPrepass?.routes?.length&&!conflictPortfolio?.routes?.length&&!chain?.routes?.length&&!shenmai?.routes?.length&&!nativeBaseline?.routes?.length&&!bestExtendedRoutes.length)||
      /복원|restore/i.test(String(error?.message||error)))throw error;
   // Retain the chain's independently replayed, complete native path
   // even when another expanded-only search method rejects a branch.
   result={routes:[...bestExtendedRoutes,...(colorPrepass?.routes||[]),...(conflictPortfolio?.routes||[]),...(nativeBaseline?.routes||[]),...(chain?.routes||[]),...(shenmai?.routes||[])],
    scanned:chain?.scanned||0,error:null};
   diagnostics={method:'expanded-chain-fallback',
    fallbackCause:String(error?.message||error)};
  }
  // Original pure-purple engines already support same-ID exchanges,
  // but some existing conflict states are omitted from their route search.
  // Only compare a proven zero-pill supplement when the original is worse.
  if(ids.length&&ids.every(id=>Number(TALENT_DATA[String(id)]?.pinzhi)===4)&&
     !(result?.routes||[]).some(route=>Number(route.pills)===0)&&
     typeof wasmExchangeTalent==='function'){
   try{
    importScripts('../../engine/pure-same-id-closure.js?rev=20261213-free-chain');
    const closure=self.YYPureSameIdClosure.run({desiredIds:ids,talents:TALENT_DATA,
     getState:wasmGetState,setState:wasmSetState,exchangeTalent:wasmExchangeTalent,guard:canonical()});
    if(closure.routes.length){
     result={...result,routes:[...closure.routes,...(result?.routes||[])].slice(0,topN),error:null};
     diagnostics={...diagnostics,pureSameIdSupplement:{attempted:closure.attempted,sameIdTransitions:closure.sameIdTransitions,verified:closure.verified},returned:result.routes.length,complete:result.routes.length};
    }
   }catch(error){if(/복원|restore/i.test(String(error?.message||error)))throw error;}
  }
  if(expanded&&Array.isArray(result?.routes)){
   // Merge independently verified chain routes with all native anchor/cost
   // candidates. Best-known cost never worsens as more stages finish.
   const joined=[...bestExtendedRoutes,...(colorPrepass?.routes||[]),...result.routes,...(nativeBaseline?.routes||[]),...(chain?.routes||[]),...(shenmai?.routes||[])]
    .filter(route=>colorGoals?verifiedColorRoute(route):Number.isFinite(Number(route?.pills))&&
     ids.every(id=>(route.final_slots||[]).some(t=>Number(t.id)===id)))
    .sort((a,b)=>Number(a.pills)-Number(b.pills)||
     Number(a.washes)-Number(b.washes));
   const unique=new Set();
   result.routes=joined.filter(route=>{
    const key=JSON.stringify([route.actions,route.final_slots,Number(route.pills)]);
    if(unique.has(key))return false;unique.add(key);return true;
   }).slice(0,topN);
   result.error=result.routes.length?null:result.error;
   diagnostics={...diagnostics,firstGuarantee:firstGuarantee?.diagnostics||null,firstGuaranteeError,chainSearch:chain?.diagnostics||null,
    chainSearchError:chainFailure,
    colorPrepass:colorPrepass?.diagnostics||null,
    colorPrepassError,
    ...(useMixedRelay?{mixedRelay:mixedRelay?.diagnostics||null,mixedRelayError}:{}),
    ...(useConflictPortfolio?{conflictPortfolio:conflictPortfolio?.diagnostics||null,conflictPortfolioError}:{}),
    allShenmaiSearch:shenmai?.diagnostics||null,
    allShenmaiVerified:shenmai?.verified||0,
    allShenmaiError:shenmaiFailure,
    fourPurpleMode:nativeFourPurple?'native-pad-plus-general-relay':'other',
    pureRelay:pureRelay?.diagnostics||null,pureRelayError,
    ...((nativeFourPurple||mixedMilestones)?{milestoneDP:milestoneDP?.diagnostics||null,milestoneDPError,earlyLayout:earlyLayout?.diagnostics||null,earlyLayoutError,milestoneConvergence:milestoneConvergence?.diagnostics||null,milestoneConvergenceError}:{}),
    openingRefinement:openingRefinement?.diagnostics||null,openingRefinementError,
    layoutRefinement:layoutRefinement?.diagnostics||null,layoutRefinementError,
    ...(Array.isArray(request?.incumbent_routes)?{incumbentReplay:{verified:incumbentReplay?.routes?.length||0,prefixes:incumbentReplay?.prefixes?.length||0,best:Number.isFinite(quickBound)?quickBound:null,error:incumbentReplayError}}:{}),
     originalTargetBaseline:{found:nativeBaseline?.routes?.length||0,
     failure:nativeBaselineFailure},
    returned:result.routes.length,complete:result.routes.length};
  }
  if(expanded&&Array.isArray(result?.routes)&&result.routes.length>topN){
   result.routes=result.routes.slice().sort((a,b)=>Number(a.pills)-Number(b.pills)||
    Number(a.washes)-Number(b.washes)).slice(0,topN);
   if(diagnostics){diagnostics.returned=result.routes.length;
    diagnostics.complete=result.routes.length}
  }
  progress({phase:expanded?'expanded-final':'worker-result',completed:3,total:4,
   stage:'원본 탐색 완료 · 최종 슬롯 및 비용 검증 중',
   candidateRoutes:result.routes?.length??0});
  if(canonical().canonicalJson(wasmGetState())!==before)
   throw Error('작업자 세수 계산 상태 복원 검증에 실패했습니다');
  const nameIds=Object.fromEntries(Object.entries(TALENT_DATA)
   .filter(([,v])=>v?.name).map(([id,v])=>[v.name,Number(id)]));
  send(requestId,'nangman-native-auto-result',{ok:true,
   data:{result,desiredIds:ids,maxPad,horizon,topN,nameIds,
    nativeFunction:'wasmSearchWashRoutes',nativeDiagnostics:diagnostics}});
 }catch(error){
  send(requestId,'nangman-native-auto-result',
   {ok:false,error:String(error?.message||error)});
 }
});

