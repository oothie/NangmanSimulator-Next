/* Expanded mixed-grade stage. No account data or historical route input. */
(function(root){'use strict';
async function run(opts){
 const {desiredIds,talents,getState,setState,guard,nativeSearch,timeBudgetMs=30000,initialBest=Infinity,onVerifiedCandidate=()=>{},progress=()=>{}}=opts;
 const ids=(desiredIds||[]).map(Number),grades=ids.map(id=>Number(talents[id]?.pinzhi));
 if(ids.length!==4||new Set(ids).size!==4||!grades.every(g=>[2,3,4].includes(g))||!grades.includes(4)||grades.every(g=>g===4))return {routes:[],diagnostics:{skipped:'not-mixed-four'}};
 const graph=root.YYMixedExpandedStateGraph,prefix=root.YYMixedNativePrefix;
 if(!graph||!guard||typeof nativeSearch!=='function')return {routes:[],diagnostics:{skipped:'missing-runtime'}};
 const original=JSON.parse(JSON.stringify(getState())),start=Date.now(),deadline=start+Math.max(0,timeBudgetMs);let best=null;
 const diagnostics={};const remaining=()=>Math.max(0,deadline-Date.now());
 const better=r=>r?.native_verified===true&&Number.isSafeInteger(r.pills)&&r.pills>=0&&r.pills<=initialBest&&Number.isSafeInteger(r.washes)&&r.washes>=0&&Array.isArray(r.actions)&&Array.isArray(r.final_slots)&&r.final_slots.length===4&&ids.every(id=>r.final_slots.some(t=>Number(t.id)===id))&&(!best||r.pills<best.pills||r.pills===best.pills&&r.washes<best.washes);
 const publish=rows=>{for(const r of rows||[])if(better(r)){best=r;onVerifiedCandidate([r]);}};
 const verifyRestore=()=>{if(!guard.statesEqual(getState(),original))throw Error('혼합 확장 단계 원본 상태 복원 실패');};
 const costPolicy=opts.mixedMinCostPolicy!==false&&grades.filter(g=>g===4).length===1;
 const common={...opts,...(costPolicy?{mixedPrefixLimit:96,mixedRootBudgetFraction:.04,mixedMacroBudgetFraction:.15,mixedPairPurplePriority:1000}:{}),desiredIds:ids,progress,onVerifiedCandidate:publish};
 if(costPolicy)diagnostics.costPolicy='one-purple-wide-prefix';
 try{
  let prefixes=[];
  if(prefix&&remaining()>1000){try{const p=prefix.generate({...common,timeBudgetMs:Math.min(10000,Math.floor(timeBudgetMs*.35)),maxCalls:8});prefixes=p.prefixes||[];diagnostics.prefix=p.diagnostics;}catch(e){if(/복원|restore/i.test(String(e?.message||e)))throw e;diagnostics.prefixError=String(e?.message||e);}verifyRestore();}
  if(remaining()>0){try{const r=await graph.run({...common,prefixCandidates:[...(Array.isArray(opts.incumbentPrefixes)?opts.incumbentPrefixes.slice(0,8):[]),...prefixes],timeBudgetMs:remaining(),mixedCarrierRefinement:false});publish(r.routes);diagnostics.graph=r.diagnostics;}catch(e){if(/복원|restore/i.test(String(e?.message||e)))throw e;diagnostics.graphError=String(e?.message||e);}verifyRestore();}
  return {routes:best?[best]:[],diagnostics:{...diagnostics,elapsedMs:Date.now()-start,globalMinimumProven:best?.pills===0}};
 }finally{if(!setState(original)||!guard.statesEqual(getState(),original))throw Error('혼합 확장 단계 원본 상태 복원 실패');}
}
root.YYMixedExpandedRelayStage={run};if(typeof module!=='undefined')module.exports=root.YYMixedExpandedRelayStage;
})(typeof self!=='undefined'?self:globalThis);
