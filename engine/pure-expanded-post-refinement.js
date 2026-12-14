/* Expanded-only post-pass opening/lock refinement of current-run routes. */
(function(root){'use strict';
function run({routes,desiredIds,talents,getState,guard,refine=root.YYPureRelaySplice?.run,timeBudgetMs=6500,onVerifiedCandidate=()=>{},...opts}){
 const ids=desiredIds.map(Number),verified=r=>r?.native_verified===true&&Number.isSafeInteger(r.pills)&&r.pills>=0&&Number.isSafeInteger(r.washes)&&r.washes>=0&&Array.isArray(r.actions)&&Array.isArray(r.final_slots)&&ids.every(id=>r.final_slots.some(t=>Number(t.id)===id));
 const initial=guard.canonicalJson(getState()),ordered=(routes||[]).filter(verified).slice().sort((a,b)=>a.pills-b.pills||a.washes-b.washes),prior=ordered[0];
 if(!prior||prior.pills===0||ids.length!==4||ids.some(id=>Number(talents[id]?.pinzhi)!==4)||typeof refine!=='function'||timeBudgetMs<100)return {routes:ordered,diagnostics:{skipped:true}};
 let best=prior,added=[],diagnostics={};const publish=rs=>{for(const r of rs||[])if(verified(r)&&(r.pills<best.pills||r.pills===best.pills&&r.washes<best.washes)){best=r;added.push(r);onVerifiedCandidate([r]);}};
 try{const r=refine({...opts,routes:ordered,desiredIds:ids,talents,getState,guard,timeBudgetMs:Math.min(6500,timeBudgetMs),maxRoutes:1,onVerifiedCandidate:publish});publish(r?.routes);diagnostics=r?.diagnostics||{};}
 catch(error){if(/복원|restore/i.test(String(error?.message||error)))throw error;diagnostics={error:String(error?.message||error)};}
 finally{if(guard.canonicalJson(getState())!==initial)throw Error('확장 후속 개선 원본 상태 복원 실패');}
 return {routes:[...added,...ordered].sort((a,b)=>a.pills-b.pills||a.washes-b.washes),diagnostics};
}
root.YYPureExpandedPostRefinement={run};if(typeof module!=='undefined')module.exports=root.YYPureExpandedPostRefinement;
})(typeof self!=='undefined'?self:globalThis);
