/* Pure-purple extension of the existing expanded worker. The fast/native
 * pass and the later independent AWASH pass do not enter this stage. */
(function(root){'use strict';
const finiteCost=v=>v!==null&&v!==undefined&&v!==''&&Number.isSafeInteger(Number(v))&&Number(v)>=0;
function eligible(request,talents){const ids=request?.desired_ids;if(request?.search_mode!=='expanded'||!Array.isArray(ids)||ids.length!==4)return false;return new Set(ids.map(Number)).size===4&&ids.every(id=>Number(talents[id]?.pinzhi)===4);}
function verified(route,ids){return route?.native_verified===true&&finiteCost(route.pills)&&finiteCost(route.washes)&&Array.isArray(route.final_slots)&&ids.every(id=>route.final_slots.some(t=>Number(t.id)===Number(id)));}
async function run({request,talents,aptitudes,getState,setState,washMulti,exchangeTalent,guard,nativeSearch,luckPreview=null,getAvailableTalents=null,graphSearch=root.YYPureRelayGraph?.run,existingRoutes=[],timeBudgetMs=180000,progress=()=>{},onVerifiedCandidate=()=>{},search=root.YYPureRelaySearch?.run}){
 if(!eligible(request,talents))return {routes:[],diagnostics:{skipped:'not-expanded-four-purple'}};
 const ids=request.desired_ids.map(Number),bounds=existingRoutes.filter(r=>verified(r,ids)).map(r=>Number(r.pills));
 if(finiteCost(request.initial_best))bounds.push(Number(request.initial_best)); // parent passes only replay-verified incumbent
 const cap=Math.min(Infinity,...bounds);
 if(cap===0)return {routes:[],diagnostics:{skipped:'verified-zero-cost'}};
 if(typeof search!=='function')throw Error('확장 자맥 탐색 모듈 누락');
 const start=guard.canonicalJson(getState());
 let budget=Math.max(1,Math.min(210000,Math.floor(Number(timeBudgetMs)||180000)));
 const naturalCarrierEvents=request.relay_natural_carriers===true;
 const seedQuality=request.relay_seed_quality===true;
 const prefixPortfolio=request.relay_prefix_portfolio===true; // experimental alternative, not the default
 const graphPolicy=['bridge','bridge-plan','bridge-suffix','bridge-oracle','bridge-prepared','bridge-terminal-plan','bridge-carrier-layout','bridge-layout-plan','bridge-exact-tail','bridge-one-lock','bridge-cost-hop','bridge-collision-macro'].includes(request.relay_graph_policy)?request.relay_graph_policy:'bridge-collision-macro'; // validated four-purple expanded policy
 const accepted=[];const add=routes=>{for(const r of routes||[])if(verified(r,ids)&&Number(r.pills)<=cap){const k=JSON.stringify([r.actions,r.final_slots,r.pills]);if(!accepted.some(a=>a.key===k))accepted.push({key:k,route:r});}accepted.sort((a,b)=>Number(a.route.pills)-Number(b.route.pills)||Number(a.route.washes)-Number(b.route.washes));};
 const started=Date.now(),deadline=started+budget;let graphResult=null,graphTail=null,graphError=null,graphEnabled=false;const prefixes=[];
 // The fast state-transition graph is restricted to this expanded-only stage.
 // Legacy native passes and the old relay remain independent fallbacks.
 if(request.relay_graph!==false&&typeof graphSearch==='function'&&typeof getAvailableTalents==='function'){
  try{
   graphEnabled=true;
   graphResult=await graphSearch({desiredIds:ids,talents,getState,setState,washMulti,exchangeTalent,getAvailableTalents,guard,initialBest:cap,
    horizon:Math.min(5000,Math.max(4500,Number(request.horizon)||2500)),timeBudgetMs:Math.max(1,Math.floor(budget*.32)),policy:graphPolicy,exportPrefixes:['bridge-one-lock','bridge-cost-hop','bridge-collision-macro'].includes(graphPolicy),
    progress:data=>progress({...data,phase:'expanded-purple-graph',stage:'확장 탐색 · 상태 전이 그래프'}),
    onVerifiedCandidate:routes=>{add(routes);if(accepted.length)onVerifiedCandidate(accepted.map(a=>a.route));}});
   add(graphResult.routes);
  }catch(error){if(/복원|restore/i.test(String(error?.message||error)))throw error;graphError=String(error?.message||error);}
  if(guard.canonicalJson(getState())!==start)throw Error('확장 자맥 그래프 원본 상태 복원 실패');
  graphEnabled=graphEnabled&&!graphError&&!graphResult?.diagnostics?.skipped;
  budget=Math.max(0,deadline-Date.now());
  if(accepted[0]?.route.pills===0||budget===0)return {routes:accepted.slice(0,Math.max(1,Number(request.top_n)||8)).map(a=>a.route),scanned:graphResult?.scanned||0,diagnostics:{graph:graphResult?.diagnostics||null,graphError}};
 }
 const keepPrefix=p=>{if(!p?.native_verified||!finiteCost(p.pills)||!finiteCost(p.washes)||Number(p.pills)>Math.min(cap,...accepted.map(a=>Number(a.route.pills)))||!Array.isArray(p.actions)||!Array.isArray(p.final_slots))return;
  const key=JSON.stringify([p.actions,p.final_slots]);if(prefixes.some(a=>a.key===key))return;const h=ids.filter(id=>p.final_slots.some(t=>Number(t.id)===id)).length;
  prefixes.push({key,p,h});prefixes.sort((a,b)=>b.h-a.h||Number(a.p.pills)-Number(b.p.pills));if(prefixes.length>32)prefixes.pop();};
 if(['bridge-one-lock','bridge-cost-hop','bridge-collision-macro'].includes(graphPolicy))for(const p of graphResult?.prefixes||[])keepPrefix(p);
 if(graphEnabled)budget=Math.max(1,Math.floor(budget*.63));
 const result=await search({desiredIds:ids,talents,aptitudes,getState,setState,washMulti,exchangeTalent,guard,nativeSearch,luckPreview,seedQualityBudgetMs:seedQuality?Math.floor(budget*.18):0,seedBurst:request.relay_seed_burst===true,seedGuided:request.relay_seed_guided===true,seedDiversity:request.relay_seed_diversity===true,seedScreen:request.relay_seed_screen===true,
  horizon:Math.min(5000,Math.max(4500,Number(request.horizon)||2500)),initialBest:Math.min(cap,...accepted.map(a=>Number(a.route.pills))),timeBudgetMs:budget,
  stagedCarrierLadder:request.relay_staged_carrier===true,lazyCarrierLadder:request.relay_lazy_carrier===true,fairCarrierLadder:request.relay_fair_carrier===true,naturalCarrierEvents,retainBatchEnd:true,checkpointStride:request.relay_sparse_checkpoints===true?64:0,tailMissingFirst:true,deepTerminalRelay:true,diverseCarrierBeam:true,alternatePrecursor:true,
  prefixBudgetMs:Math.floor(budget*(prefixPortfolio ? .22 : seedQuality ? .12 : .15)),prefixPadPortfolio:prefixPortfolio,maxPrefixCalls:prefixPortfolio?18:12,tailBudgetMs:Math.floor(budget*.08),
  firstLadderShare:prefixPortfolio ? .18 : seedQuality ? .16 : .20,focusShare:seedQuality?.08:.10,relayMilestoneBudgetMs:Math.floor(budget*(prefixPortfolio ? .18 : seedQuality ? .14 : .20)),terminalPortfolioBudgetMs:Math.floor(budget*(seedQuality?.14:.20)),
  onMilestoneCandidate:graphEnabled?keepPrefix:null,graphPrefixes:['bridge-one-lock','bridge-cost-hop','bridge-collision-macro'].includes(graphPolicy)?graphResult?.prefixes||[]:[],
  progress:data=>progress({...data,phase:'expanded-purple-relay',stage:'확장 탐색 · 자맥 잠금·연쇄 치환 경로 비교'}),
  onVerifiedCandidate:routes=>{add(routes);if(accepted.length)onVerifiedCandidate(accepted.map(a=>a.route));}});
 if(guard.canonicalJson(getState())!==start)throw Error('확장 자맥 원본 상태 복원 실패');
 add(result.routes);
 const left=deadline-Date.now();if(graphEnabled&&left>0&&accepted[0]?.route.pills!==0){
  try{graphTail=await graphSearch({desiredIds:ids,talents,getState,setState,washMulti,exchangeTalent,getAvailableTalents,guard,
   initialBest:Math.min(cap,...accepted.map(a=>Number(a.route.pills))),horizon:Math.min(5000,Math.max(4500,Number(request.horizon)||2500)),timeBudgetMs:left,policy:graphPolicy,prefixCandidates:prefixes.map(x=>x.p),
   progress:data=>progress({...data,phase:'expanded-purple-graph-tail',stage:'확장 탐색 · 자동 생성 부분 경로 후속 비교'}),onVerifiedCandidate:routes=>{add(routes);if(accepted.length)onVerifiedCandidate(accepted.map(a=>a.route));}});add(graphTail.routes);}
  catch(error){if(/복원|restore/i.test(String(error?.message||error)))throw error;graphError=String(error?.message||error);}
 }
 if(guard.canonicalJson(getState())!==start)throw Error('확장 자맥 후속 그래프 원본 상태 복원 실패');
 return {...result,scanned:(result.scanned||0)+(graphResult?.scanned||0)+(graphTail?.scanned||0),diagnostics:{...result.diagnostics,graph:graphResult?.diagnostics||null,graphTail:graphTail?.diagnostics||null,graphError,graphPrefixCount:prefixes.length},routes:accepted.slice(0,Math.max(1,Number(request.top_n)||8)).map(a=>a.route)};
}
root.YYPureExpandedRelayStage={eligible,verified,run};
if(typeof module!=='undefined')module.exports=root.YYPureExpandedRelayStage;
})(typeof self!=='undefined'?self:globalThis);
