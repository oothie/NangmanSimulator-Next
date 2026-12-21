/* Additional independent, bounded searches after the unchanged default pass.
 * Only the current start state and replayed current-run routes are inputs. */
(function(root){
'use strict';
function plan(minutes,grades){
 if(minutes!==30&&minutes!==60)return [];
 const pure=grades.every(g=>g===4),four=grades.length===4,mixed=!pure;
 const phases=[];
 const add=(kind,ms,extra={})=>phases.push({kind,ms,...extra});
 // Add bounded, diverse searches before potentially blocking native pad calls.
 if(pure){
  if(four){add('fresh',180000,{width:1600});add('anchor',125000,{width:1400});}
  add('graph',125000,{policy:'bridge-layout-plan'});
  add('graph',120000,{policy:'bridge-collision-macro'});
  if(four)add('relay',190000,{policy:'bridge-exact-tail'});
  if(minutes===60){
   if(four){add('fresh',260000,{width:2400});add('anchor',210000,{width:2200});}
   add('graph',210000,{policy:'bridge-oracle'});
   add('graph',200000,{policy:'bridge-carrier-layout'});
   add('graph',180000,{policy:'bridge-cost-hop'});
   if(four)add('relay',210000,{policy:'bridge-one-lock'});
  }
  for(const pad of minutes===60?[15,30,60,100,160,200,25,50,90,140,180]:[15,30,60,100,160,200])add('pad',90000,{pad});
 }else if(mixed){
  add('color',150000,{nodes:24000});
  if(four){add('mixed-graph',130000,{policy:'mixed-continuation'});add('mixed-graph',125000,{policy:'diverse-carrier',pairPriority:150,rootFraction:.38,macroFraction:.45,refine:true});}
  add('conflict',190000);
  if(four&&grades.filter(g=>g===4).length===3)add('fresh',150000,{width:1600,naturalOnly:true});
  if(minutes===60){
   add('color',240000,{nodes:48000});
   if(four){add('mixed-graph',210000,{policy:'macro-heavy',pairPriority:300,rootFraction:.26,macroFraction:.55,refine:true});add('mixed-graph',180000,{policy:'root-heavy',pairPriority:0,rootFraction:.6,macroFraction:.22});add('mixed-graph',180000,{policy:'carrier-heavy',pairPriority:450,rootFraction:.34,macroFraction:.48,refine:true});}
   add('conflict',260000);
   if(four&&grades.filter(g=>g===4).length===3)add('fresh',260000,{width:2400,naturalOnly:true});
  }
  // An alternate continuation with prefixes discovered in preceding lanes.
  if(four)add('mixed-graph',150000,{policy:'mixed-continuation',refine:true});
 }
 return phases;
}
const dedup=rows=>{
 const seen=new Set();return rows.slice().sort((a,b)=>a.pills-b.pills||a.washes-b.washes).filter(r=>{
  const k=JSON.stringify([r.actions,r.final_slots,r.pills]);if(seen.has(k))return false;seen.add(k);return true;
 });
};
async function run({profile,desiredIds,talents,aptitudes,getState,setState,washMulti,doWash,exchangeTalent,getAvailableTalents,nativeSearch,luckPreview,guard,initialRoutes=[],progress=()=>{},onVerifiedCandidate=()=>{},now=Date.now,engines=root}){
 const original=JSON.parse(JSON.stringify(getState())),before=guard.canonicalJson(original),start=now();
 const deadline=start+profile.extraWaitMs-4000,grades=desiredIds.map(id=>Number(talents[id]?.pinzhi));
 const stages=plan(profile.minutes,grades),diagnostics={method:'expanded-long-portfolio',minutes:profile.minutes,planned:stages.length,completed:0,attempted:0,lanes:[],timeBudgetReached:false};
 const valid=r=>r?.native_verified===true&&Number.isSafeInteger(r.pills)&&r.pills>=0&&Number.isSafeInteger(r.washes)&&r.washes>=0&&Array.isArray(r.actions)&&desiredIds.every(id=>r.final_slots?.some(t=>Number(t.id)===Number(id)));
 let routes=dedup(initialRoutes.filter(valid)).slice(0,profile.candidateLimit),prefixes=[];
 const rememberPrefixes=rows=>{const seen=new Set();prefixes=[...prefixes,...(rows||[])].filter(p=>p?.native_verified===true&&Number.isSafeInteger(p.pills)&&p.pills>=0&&p.pills<best()&&Array.isArray(p.actions)&&Array.isArray(p.final_slots)).sort((a,b)=>b.final_slots.filter(t=>desiredIds.includes(Number(t.id))).length-a.final_slots.filter(t=>desiredIds.includes(Number(t.id))).length||a.pills-b.pills).filter(p=>{const k=JSON.stringify([p.actions,p.final_slots]);if(seen.has(k))return false;seen.add(k);return true;}).slice(0,profile.prefixLimit);};
 const stateCheck=()=>{if(guard.canonicalJson(getState())!==before)throw Error('추가 확장탐색 원본 상태 복원 실패');};
 const retain=rows=>{const accepted=(rows||[]).filter(valid);if(!accepted.length)return;
  routes=dedup([...routes,...accepted]).slice(0,profile.candidateLimit);onVerifiedCandidate(routes);
 };
 const best=()=>routes[0]?.pills??Infinity;
 const common={desiredIds,talents,aptitudes,getState,setState,washMulti,exchangeTalent,getAvailableTalents,guard,nativeSearch,luckPreview,horizon:5000};
 function recheck(rows,limit=profile.candidateLimit){
  const candidates=rows.filter(r=>r&&Number.isSafeInteger(r.pills)&&Number.isSafeInteger(r.washes)&&Array.isArray(r.actions)).map(r=>({...r,native_verified:true}));
  return engines.YYExpandedIncumbentPrefix.collect({...common,routes:candidates,maxRoutes:limit,maxPrefixes:profile.prefixLimit});
 }
 try{
  for(const [index,lane] of stages.entries()){
   if(best()===0)break;
   const remaining=deadline-now();if(remaining<2000){diagnostics.timeBudgetReached=true;break;}
   const ms=Math.min(remaining,lane.ms);
   const cap=best()===Infinity?Infinity:best()-1;
   // Refresh verified prefixes from currently discovered candidates, never
   // from a hardcoded or previous-account route. Prefixes don't supply cost bounds.
   if(['graph','mixed-graph','anchor','relay'].includes(lane.kind)&&routes.length){
    const checked=recheck(routes);rememberPrefixes(checked.prefixes);
   }
   const desc={fresh:'확정 보상 후보 확대',anchor:'슬롯·잠금 경로 재탐색',graph:'자맥 연쇄 후보 확대','mixed-graph':'혼합맥 연쇄 후보 확대',color:'녹·파맥 비용순 후보 확대',conflict:'충돌·치환 후보 확대',relay:'자맥 연쇄 후속 탐색',pad:'원본 세수 범위 '+lane.pad+' 비교'}[lane.kind];
   progress({phase:'expanded-long-lane',stage:'추가 확장탐색 · '+desc+' ('+(index+1)+'/'+stages.length+')',longMinutes:profile.minutes,completed:index,total:stages.length});
   const started=now();let output=null;diagnostics.attempted++;
   try{
    const opts={...common,initialBest:cap,timeBudgetMs:ms,onVerifiedCandidate:retain,progress:()=>{}};
    if(lane.kind==='fresh'||lane.kind==='anchor'){
     if(!engines.YYExpandedMilestoneDP?.run)continue;
     output=engines.YYExpandedMilestoneDP.run({...opts,freshOnly:lane.kind==='fresh',anchorOnly:lane.kind==='anchor',freshWidth:lane.width,anchorWidth:lane.width,naturalOnly:!!lane.naturalOnly,existingRoutes:routes});
    }else if(lane.kind==='graph'){
     output=await engines.YYPureRelayGraph.run({...opts,policy:lane.policy,prefixCandidates:prefixes,exportPrefixes:true});
    }else if(lane.kind==='mixed-graph'){
     output=await engines.YYMixedExpandedStateGraph.run({...opts,policy:lane.policy,prefixCandidates:prefixes,mixedPrefixLimit:profile.prefixLimit,mixedCarrierRefinement:!!lane.refine,mixedPairPurplePriority:lane.pairPriority||0,mixedRootBudgetFraction:lane.rootFraction??null,mixedMacroBudgetFraction:lane.macroFraction??.38,mixedExportPrefixes:true});
    }else if(lane.kind==='relay'){
     output=await engines.YYPureExpandedRelayStage.run({...opts,request:{search_mode:'expanded',desired_ids:desiredIds,horizon:5000,top_n:profile.candidateLimit,initial_best:Number.isFinite(cap)?cap:undefined,relay_continuation_portfolio:true,relay_graph_policy:lane.policy},existingRoutes:routes});
    }else if(lane.kind==='color'){
     if(!engines.YYWashColorOnly.shape(desiredIds,talents)&&!engines.YYWashColorOnly.mixedShape(desiredIds,talents))continue;
     output=await engines.YYWashColorOnly.run({...opts,doWash,topN:profile.candidateLimit,nodeLimit:lane.nodes,allowMixed:true,deepSearch:true,expandedPolicies:true});
    }else if(lane.kind==='conflict'){
     output=await engines.YYMixedConflictPortfolio.runVerified(opts);
    }else if(lane.kind==='pad'){
     const raw=guard.run({getState,setState,search:nativeSearch},{desired_ids:desiredIds,max_pad:lane.pad,horizon:5000,top_n:profile.candidateLimit});
     output=recheck(raw.routes||[]);
    }
    retain(output?.routes);rememberPrefixes(output?.prefixes);
    diagnostics.completed++;
    diagnostics.lanes.push({kind:lane.kind,policy:lane.policy,pad:lane.pad,width:lane.width,nodes:lane.nodes,elapsedMs:now()-started,best:Number.isFinite(best())?best():null});
   }catch(error){
    if(/복원|restore/i.test(String(error?.message||error)))throw error;
    diagnostics.lanes.push({kind:lane.kind,error:String(error?.message||error),elapsedMs:now()-started});
   }finally{stateCheck();}
   await new Promise(resolve=>setTimeout(resolve,0));
  }
  diagnostics.elapsedMs=now()-start;
  return {routes,scanned:0,error:routes.length?null:'추가 확장 경로 미발견',diagnostics};
 }finally{stateCheck();}
}
const api={plan,run};root.YYExpandedLongPortfolio=api;if(typeof module!=='undefined')module.exports=api;
})(typeof self!=='undefined'?self:globalThis);
