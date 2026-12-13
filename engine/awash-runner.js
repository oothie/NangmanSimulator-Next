/* Dedicated, same-origin improved search worker. */
(function(root){
'use strict';
const workerURL=new URL('../vendor/awash/web/shared/awash-mixed-bridge-worker.js?rev=20261213-expanded-v26',document.currentScript.src);
let active=null,epoch=0;
function cancel(){epoch++;if(active)active.cancel()}
async function search(raw,targets,onProgress,{colorGoals=false,maxPills=null,improvePure=false}={}){
 cancel();
 const token=epoch;
 const keepCandidates=colorGoals||improvePure;
 // Check availability before handing any local character data to the worker.
 const response=await fetch(workerURL,{method:'HEAD',cache:'no-cache',credentials:'same-origin'});
 if(token!==epoch)throw new DOMException('탐색 중단','AbortError');
 if(!response.ok||!/javascript|ecmascript/i.test(response.headers.get('content-type')||''))throw Error('관성 개선 엔진 실행 파일 미설치');
 return new Promise((resolve,reject)=>{
  const worker=new Worker(workerURL);
  let settled=false,timer;
  let partial=[];
  function retain(routes){
   const valid=(routes||[]).filter(route=>route&&Number.isSafeInteger(route.pills)&&route.pills>=0&&
    Number.isSafeInteger(route.washes)&&route.washes>=0&&Array.isArray(route.steps)&&
    targets.every(id=>(route.finalTalents||[]).map(Number).includes(Number(id))));
   const seen=new Set();partial=[...partial,...valid].sort((a,b)=>a.pills-b.pills||a.washes-b.washes).filter(route=>{
    const key=JSON.stringify([route.pills,route.washes,route.steps]);if(seen.has(key))return false;seen.add(key);return true;
   }).slice(0,6);
  }
  function failOrPartial(error){
   if(keepCandidates&&partial.length)finish(resolve,{ok:true,status:'resource-limited',provenOptimal:false,
    route:partial[0],candidates:partial,stopReason:'worker-partial-source-replay'});
   else finish(reject,error);
  }
  function finish(fn,value){if(settled)return;settled=true;clearTimeout(timer);worker.terminate();if(active?.worker===worker)active=null;fn(value)}
  active={worker,cancel:()=>finish(reject,new DOMException('탐색 중단','AbortError'))};
  timer=setTimeout(()=>failOrPartial(Error('관성 개선 탐색 시간 초과')),colorGoals?205000:620000);
  worker.onerror=event=>failOrPartial(Error('관성 개선 엔진 실행 오류: '+String(event?.message||'워커 로딩 실패').slice(0,220)));
  worker.onmessage=({data:m})=>{
   if(m?.id!==1)return;
   if(m.type==='result'){
    if(improvePure){retain([m.result?.route,...(m.result?.candidates||[])]);if(partial.length){const original=m.result||{};finish(resolve,{...original,ok:true,status:original.ok?original.status:'resource-limited',provenOptimal:partial[0].pills===0,route:partial[0],candidates:partial});return;}}
    finish(resolve,m.result);
   }
   else if(m.type==='error')failOrPartial(Error('관성 개선 엔진 계산 오류: '+String(m.error||'상세 정보 없음').slice(0,280)));
   else if(m.type==='candidate'&&keepCandidates){retain(m.routes);onProgress?.();}
   else if(m.type==='progress')onProgress?.();
  };
  const budget=keepCandidates&&Number.isSafeInteger(maxPills)&&maxPills>=0?
   Math.max(1,Math.min(1000000,maxPills)):1000000;
  worker.postMessage({type:'search',id:1,request:{raw,targets,budget,options:{
   budget,concurrency:2,horizon:2000,mixedHorizon:5000,
   // Pure four-purple extended improvement and colored searches compare
   // beyond the first source result; other original modes stay unchanged.
   earlyReturnOnRoute:!keepCandidates,pityQuality:true,seedQuality:true,...(improvePure?{improvePure:true,nativeStatsAuthoritative:true,targetOrderCandidates:4}:{}),
   stopOnFirstRoute:!keepCandidates,
   incumbentMaxRuntimeMs:colorGoals?45000:120000,infiniteOptions:{nMax:100,count:30},
   frontierOptions:{intervalSeeder:true,boundaryLanding:false,maxStates:300000,maxRounds:0,
    maxWashes:colorGoals?1700:700,maxJump:colorGoals?1100:600,
    allowLongLock:true,chainLimit:colorGoals?28:15,
    legacyMaxStates:200,legacyMaxRounds:1},
   limits:{maxRuntimeMs:colorGoals?180000:600000,maxExpandedNodes:colorGoals?160000:500000,maxWashSteps:colorGoals?650000:2000000,maxUniqueStates:colorGoals?120000:300000},
   runtime:{beamWidth:colorGoals?120:150,chainBeamWidth:colorGoals?32:24,
    maxDepth:colorGoals?150:150,maxRunWashes:colorGoals?1800:1000,
    maxPolicyWashes:colorGoals?180000:300000}
  }}});
 });
}
root.NangmanAWashRunner={search,cancel};
})(window);
