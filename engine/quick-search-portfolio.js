/* Local quick-search coordinator. Never replace the established search:
 * the extra worker has a separate deadline and may only add verified routes. */
(function(root){'use strict';
const natural=x=>Number.isSafeInteger(x)&&x>=0;
function eligible(ids,state,talents){
 if(!Array.isArray(ids)||ids.length!==4||!state||new Set(ids).size!==4||
  ids.some(id=>![2,3,4].includes(Number(talents[id]?.pinzhi))))return false;
 return ids.some(id=>Number(talents[id].pinzhi)!==4)||
  (!state.luck_seed_inited&&Number(state.zizhi)<=153);
}
function valid(r,ids,horizon){
 return r?.native_verified===true&&natural(r.pills)&&natural(r.washes)&&r.washes<=horizon&&
  natural(r.exchanges)&&natural(r.pad)&&Array.isArray(r.actions)&&
  (r.actions.length>0||r.pills===0&&r.washes===0&&r.exchanges===0)&&
  Array.isArray(r.final_slots)&&ids.every(id=>r.final_slots.some(s=>Number(s.id)===id));
}
function compare(a,b){return a.pills-b.pills||a.washes-b.washes||a.exchanges-b.exchanges||a.pad-b.pad;}
function run({WorkerClass=Worker,requestId,state,request,talents,progress=()=>{},maxWait=295000,
 extraWait,baselineGrace=4500}){
 const ids=request.desired_ids,horizon=request.horizon,topN=request.top_n;
 const mixed=ids.some(id=>Number(talents[id]?.pinzhi)!==4);
 const limit=extraWait??(mixed?18000:11000);
 const nameIds=Object.fromEntries(Object.entries(talents).filter(([,t])=>t?.name).map(([id,t])=>[t.name,Number(id)]));
 return new Promise((resolve,reject)=>{
  let baseline=null,baselineError=null,baseDone=false,extraDone=false,finished=false,timedOut=false,best=null;
  let baseWorker,extraWorker,hardTimer,extraTimer,graceTimer,extraDiagnostics=null;
  const stop=w=>{try{w?.terminate()}catch{}};
  const accept=r=>{
   if(!valid(r,ids,horizon))return;
   if(!best||compare(r,best)<0){best=r;progress({phase:'quick-supplement',stage:'빠른 탐색 · 원본 검증 후보 비교',candidateRoutes:1,bestPills:r.pills});}
  };
  function finish(force=false){
   if(finished||!force&&(!baseDone||!extraDone))return;
   finished=true;clearTimeout(hardTimer);clearTimeout(extraTimer);clearTimeout(graceTimer);stop(baseWorker);stop(extraWorker);
   const raw=baseline?.result?.routes||[];
   // Preserve every baseline result and its diagnostics; only introduce a
   // supplemental route if independently replayed and lower/equal ranked.
   // The existing adapter still validates and sorts final routes.
   const complete=raw.filter(r=>r&&natural(r.pills)&&natural(r.washes)&&natural(r.exchanges)&&natural(r.pad)&&r.final_slots&&ids.every(id=>r.final_slots.some(s=>Number(s.id)===id)));
   const primary=complete.slice().sort(compare)[0];
   if(!best&&baseline&&!timedOut){resolve(baseline);return;}
   if(!best&&!baseline&&!timedOut&&baselineError){reject(baselineError);return;}
   const improve=best&&(!primary||compare(best,primary)<0);
   const routes=improve?[best,...raw].slice(0,topN):raw.slice(0,topN);
   const diagnostic={...(baseline?.nativeDiagnostics||{}),quickSupplement:{attempted:true,verified:!!best,
    baselineBest:primary?.pills??null,supplementBest:best?.pills??null,improved:!!improve,...extraDiagnostics},
    ...(timedOut?{workerTimedOut:true,timeBudgetReached:true,timeoutPhase:'quick'}:{})};
   resolve({...baseline,desiredIds:ids,maxPad:request.max_pad,horizon,topN,nameIds:baseline?.nameIds||nameIds,
    nativeFunction:'wasmSearchWashRoutes',nativeDiagnostics:diagnostic,
    result:{...(baseline?.result||{}),routes,error:routes.length?null:timedOut?'빠른 탐색 시간 제한 도달':baseline?.result?.error||'빠른 탐색 경로 미발견'}});
  }
  function endExtra(){if(extraDone)return;extraDone=true;clearTimeout(extraTimer);stop(extraWorker);finish();}
  function endBase(data,error){
   if(baseDone)return;baseDone=true;baseline=data;baselineError=error;stop(baseWorker);
   if(data?.result?.routes?.some(r=>r.pills===0&&r.final_slots&&ids.every(id=>r.final_slots.some(t=>Number(t.id)===id))))endExtra();
   // A short baseline result never waits the full supplemental time budget.
   else if(!extraDone&&data?.result?.routes?.length)graceTimer=setTimeout(endExtra,baselineGrace);
   finish();
  }
  hardTimer=setTimeout(()=>{timedOut=!baseDone;finish(true);},maxWait);
  try{
   baseWorker=new WorkerClass('./native-auto-search-worker.js?rev=20261223-cluster-v130');
   baseWorker.onmessage=e=>{const p=e.data||{};if(finished||baseDone||p.requestId!==requestId)return;
    if(p.kind==='nangman-native-auto-progress')progress(p.data);
    else if(p.kind==='nangman-native-auto-result')endBase(p.ok?p.data:null,p.ok?null:Error(p.error||'기존 빠른 탐색 실패'));};
   baseWorker.onerror=e=>endBase(null,Error(e?.message||'기존 빠른 탐색 작업자 오류'));
   baseWorker.onmessageerror=()=>endBase(null,Error('기존 빠른 탐색 결과 전달 오류'));
   baseWorker.postMessage({kind:'nangman-native-auto-search',requestId,state,request});
  }catch(e){endBase(null,e);}
  if(finished)return;
  try{
   extraWorker=new WorkerClass('./quick-supplement-worker.js?rev=20261226-quick-v131');
   extraWorker.onmessage=e=>{const p=e.data||{};if(finished||extraDone||p.requestId!==requestId)return;
    if(p.kind==='nangman-quick-candidate')accept(p.route);
    else if(p.kind==='nangman-quick-supplement-result'){
     if(p.ok){accept(p.route);extraDiagnostics=p.diagnostics||null;}
     else {extraDiagnostics={failed:true};best=null;}
     endExtra();
    }};
   extraWorker.onerror=()=>{extraDiagnostics={failed:true};endExtra();};
   extraWorker.onmessageerror=()=>{extraDiagnostics={failed:true};endExtra();};
   extraTimer=setTimeout(endExtra,limit);
   extraWorker.postMessage({kind:'nangman-quick-supplement',requestId,state,request});
  }catch(e){extraDiagnostics={failed:true};endExtra();}
 });
}
root.NangmanQuickSearchPortfolio={eligible,valid,run};
if(typeof module!=='undefined')module.exports=root.NangmanQuickSearchPortfolio;
})(typeof self!=='undefined'?self:globalThis);
