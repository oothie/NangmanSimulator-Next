/* Expanded-only optional final improvement. No history or private checkpoint
 * inputs are fetched; only candidates produced by the current invocation.
 * Never replace a verified incumbent with a higher cost or unverified route.
 */
(function(root){'use strict';
function run({routes,desiredIds,talents,getState,guard,refine=root.YYExpandedLayoutRelay?.run,timeBudgetMs=55000,onVerifiedCandidate=()=>{},...opts}){
 const ids=desiredIds.map(Number),verified=r=>r?.native_verified===true&&Number.isSafeInteger(r.pills)&&r.pills>=0&&Number.isSafeInteger(r.washes)&&r.washes>=0&&Array.isArray(r.actions)&&Array.isArray(r.final_slots)&&ids.every(id=>r.final_slots.some(t=>Number(t.id)===id));
 const initial=guard.canonicalJson(getState()),prior=(routes||[]).filter(verified).slice().sort((a,b)=>a.pills-b.pills||a.washes-b.washes);
 let best=prior[0];const added=[],passes=[];
 if(!best||best.pills===0||ids.length!==4||ids.some(id=>![2,3,4].includes(Number(talents[id]?.pinzhi)))||typeof refine!=='function'||timeBudgetMs<1000)return {routes:prior,diagnostics:{skipped:true}};
 const stop=Date.now()+Math.max(0,Math.min(55000,Number(timeBudgetMs))),publish=rows=>{for(const r of rows||[])if(verified(r)&&r.pills<best.pills){best=r;added.push(r);onVerifiedCandidate([r]);}};
 function pass(config){const left=stop-Date.now();if(left<1000||best.pills===0)return;
  try{const result=refine({...opts,routes:[best],desiredIds:ids,talents,getState,guard,timeBudgetMs:Math.min(config.timeBudgetMs,left),maxRoutes:1,readBeam:0,closureBeam:0,eventBeam:0,openingProbe:false,maxSpan:25,...config,timeBudgetMs:Math.min(config.timeBudgetMs,left),onVerifiedCandidate:publish});publish(result?.routes);passes.push(result?.diagnostics||{});}
  catch(error){if(/복원|restore/i.test(String(error?.message||error)))throw error;passes.push({error:String(error?.message||error)});}
  finally{if(guard.canonicalJson(getState())!==initial)throw Error('확장 레이아웃 후속 탐색 원본 상태 복원 실패');}
 }
 const first=best.pills;pass({timeBudgetMs:Math.min(25000,Math.floor(timeBudgetMs*.46)),layoutBeam:24,layoutMasks:5,layoutSlack:160});
 // A second pass follows a verified improvement, not an arbitrary stale route.
 if(best.pills<first)pass({timeBudgetMs:30000,layoutBeam:40,layoutMasks:8,layoutSlack:240,layoutSkip:2,layoutDiversify:true});
 const seen=new Set(),all=[...added,...prior].sort((a,b)=>a.pills-b.pills||a.washes-b.washes).filter(r=>{const k=JSON.stringify([r.actions,r.final_slots,r.pills]);if(seen.has(k))return false;seen.add(k);return true;});
 return {routes:all,diagnostics:{passes,improved:best.pills<first,best:best.pills}};
}
root.YYExpandedLayoutPost={run};if(typeof module!=='undefined')module.exports=root.YYExpandedLayoutPost;
})(typeof self!=='undefined'?self:globalThis);
