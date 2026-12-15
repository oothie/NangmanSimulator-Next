/* Expanded-only optional final improvement. No history or private checkpoint
 * inputs are fetched; only candidates produced by the current invocation.
 * Never replace a verified incumbent with a higher cost or unverified route.
 */
(function(root){'use strict';
function runRound({routes,desiredIds,talents,getState,guard,refine=root.YYExpandedLayoutRelay?.run,timeBudgetMs=55000,onVerifiedCandidate=()=>{},...opts}){
 const ids=desiredIds.map(Number),verified=r=>r?.native_verified===true&&Number.isSafeInteger(r.pills)&&r.pills>=0&&Number.isSafeInteger(r.washes)&&r.washes>=0&&Array.isArray(r.actions)&&Array.isArray(r.final_slots)&&ids.every(id=>r.final_slots.some(t=>Number(t.id)===id));
 const initial=guard.canonicalJson(getState()),prior=(routes||[]).filter(verified).slice().sort((a,b)=>a.pills-b.pills||a.washes-b.washes);
 let best=prior[0];const added=[],passes=[];
 if(!best||best.pills===0||ids.length!==4||ids.some(id=>![2,3,4].includes(Number(talents[id]?.pinzhi)))||typeof refine!=='function'||timeBudgetMs<1000)return {routes:prior,diagnostics:{skipped:true}};
 const stop=Date.now()+Math.max(0,Math.min(55000,Number(timeBudgetMs))),publish=rows=>{for(const r of rows||[])if(verified(r)&&r.pills<best.pills){best=r;added.push(r);onVerifiedCandidate([r]);}};
 function pass(config, sources=[best]){const left=stop-Date.now();if(left<1000||best.pills===0)return;
  try{const result=refine({...opts,routes:sources,desiredIds:ids,talents,getState,guard,timeBudgetMs:Math.min(config.timeBudgetMs,left),maxRoutes:sources.length,readBeam:0,closureBeam:0,eventBeam:0,openingProbe:false,maxSpan:25,...config,timeBudgetMs:Math.min(config.timeBudgetMs,left),onVerifiedCandidate:publish});publish(result?.routes);passes.push(result?.diagnostics||{});}
  catch(error){if(/복원|restore/i.test(String(error?.message||error)))throw error;passes.push({error:String(error?.message||error)});}
  finally{if(guard.canonicalJson(getState())!==initial)throw Error('확장 레이아웃 후속 탐색 원본 상태 복원 실패');}
 }
 // Select a distinct current-run route by its actual collision/lock schedule.
 // Same final slots do not imply equivalent intermediate search neighborhoods.
 const signature=r=>JSON.stringify(r.actions.filter(a=>a.kind!=='wash_to').map(a=>[a.kind,a.wash_no,a.talent_id,a.from_id,a.to_id,a.note]));
 const first=best.pills;pass({timeBudgetMs:Math.min(25000,Math.floor(timeBudgetMs*.46)),layoutBeam:24,layoutMasks:5,layoutSlack:160});
 // A second pass follows a verified improvement, not an arbitrary stale route.
 if(best.pills<first)pass({timeBudgetMs:30000,layoutBeam:40,layoutMasks:8,layoutSlack:240,layoutSkip:2,layoutDiversify:true});
 else {
  const seenSchedules=new Set([signature(best)]),alternates=[];
  for(const r of prior){const key=signature(r);if(seenSchedules.has(key)||r.pills>first+Math.max(80,Math.ceil(first*.08)))continue;seenSchedules.add(key);alternates.push(r);if(alternates.length===2)break;}
  if(alternates.length)pass({timeBudgetMs:30000,layoutBeam:40,layoutMasks:8,layoutSlack:240,layoutSkip:2,layoutDiversify:true},alternates);
 }
 const seen=new Set(),all=[...added,...prior].sort((a,b)=>a.pills-b.pills||a.washes-b.washes).filter(r=>{const k=JSON.stringify([r.actions,r.final_slots,r.pills]);if(seen.has(k))return false;seen.add(k);return true;});
 return {routes:all,diagnostics:{passes,improved:best.pills<first,best:best.pills}};
}
// Fixed 55-second base round, then at most one additional round only
// when a fully replayed incumbent became cheaper and real budget remains.
// The caller reserves independent expanded-search time before this stage.
function run({timeBudgetMs=55000,maxRounds=2,onVerifiedCandidate=()=>{},...opts}){
 const budget=Math.max(0,Math.min(110000,Number(timeBudgetMs)||0)),stop=Date.now()+budget;
 const rounds=[];let routes=opts.routes,first=null;
 const limit=Math.max(1,Math.min(2,Number(maxRounds)||1));
 for(let i=0;i<limit;i++){
  const left=stop-Date.now();if(left<1000)break;
  const r=runRound({...opts,routes,timeBudgetMs:Math.min(55000,left),onVerifiedCandidate});
  rounds.push(r.diagnostics);routes=r.routes;
  if(i===0)first=r.diagnostics.best;
  if(!r.diagnostics.improved||r.diagnostics.best===0)break;
 }
 if(!rounds.length){const r=runRound({...opts,routes,timeBudgetMs:0});return {...r,diagnostics:{...r.diagnostics,rounds:[]}};}
 const best=routes[0]?.pills??null;
 return {routes,diagnostics:{...rounds[0],passes:rounds.flatMap(r=>r.passes||[]),rounds,firstRoundBest:first,best,improved:rounds.some(r=>r.improved===true)}};
}
root.YYExpandedLayoutPost={run};if(typeof module!=='undefined')module.exports=root.YYExpandedLayoutPost;
})(typeof self!=='undefined'?self:globalThis);
