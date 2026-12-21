'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const base=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(base,'index.html'),'utf8');
const phaseCode=html.slice(html.indexOf('async function startExpanded('),html.indexOf('function fields(evt)'));
const duration=require('../engine/expanded-time-profile.js');
const ids=[271,272,250,268],options={desiredIds:ids,maxPad:0,horizon:2500,topN:12,expandedMinutes:60};
const start={role_id:101,seed:12345,total_wash:0,total_pills:0,talents:[]};
const candidate=p=>({native_verified:true,pills:p,washes:5,exchanges:0,pad:0,final_slots:ids.map(id=>({id,locked:false})),actions:[{kind:'wash_to',wash_no:5,pills_after:p}]});
function load(box,file){vm.runInContext(fs.readFileSync(path.join(base,file),'utf8'),box,{filename:file});}
const clean=x=>JSON.parse(JSON.stringify(x));
async function scenario({quickReport=null,quickInspectTimeout=false,baseline='timeout',continuation='success',awash='timeout',minutes=60}={}){
 const state={generation:1,autoResult:quickReport},source={save:{},role:{id:start.role_id}},calls=[],notices=[],reports=[];
 let inspectCount=0,initCount=0;
 const engine={ready:false,async call(op,payload,progress){
  calls.push({op,payload:clean(payload??null)});
  if(op==='init'){this.ready=true;initCount++;return {ready:true};}
  assert(this.ready,'cannot use terminated worker until reconnected');
  if(op==='set-state')return clean(payload);
  if(op==='inspect-route'){
   if(quickInspectTimeout&&inspectCount++===0){this.ready=false;throw Error('엔진 응답 시간 초과 (180초)');}
   return {verified:true,stepCounters:payload.actions.map(a=>({wash:a.wash_no,pills:a.pills_after}))};
  }
  if(op==='auto-search'){
   if(!payload.continuationOnly){
    if(baseline==='restore')throw Error('원본 상태 복원 실패');
    if(baseline==='timeout'){this.ready=false;throw Error('엔진 응답 시간 초과 (615초)');}
    if(baseline==='empty')return api.timeoutResult(payload,'expanded');
    const r=candidate(100);progress({phase:'expanded-candidate',partialResult:{result:{routes:[r]}}});return {...api.timeoutResult(payload,'expanded',[r])};
   }
   if(continuation==='timeout'){
    this.ready=false;throw Error('엔진 응답 시간 초과 (3015초)');
   }
   const r=candidate(90);progress({phase:'expanded-candidate',partialResult:{result:{routes:[r]}}});
   return {...api.timeoutResult(payload,'continuation',[r]),nativeDiagnostics:{method:'test'}};
  }
  throw Error('unexpected op '+op);
 },cancel(){this.ready=false;}};
 const window={NangmanExpandedTime:duration,__nangmanWashSaveSource:()=>source,
  NangmanAWashAdapter:{unlocked:x=>x,snapshot:()=>({}),convert:()=>null},
  NangmanAWashRunner:{search:async()=>{if(awash==='timeout')throw Error('관성 개선 탐색 시간 초과');return {candidates:[]};}}};
 const box=vm.createContext({window,globalThis:window,state,expandedRunId:0,washSearchEngine:engine,performance:{now:()=>0},setInterval:()=>1,clearInterval:()=>{},afterWashPaint:async()=>{},
  announce:()=>{notices.push(state.autoExpandedAWashNotice||'');if(state.autoExpandedResult)reports.push(clean(state.autoExpandedResult));},
  inspectAutoStepRoutes:()=>{},console});
 load(box,'engine/yysim-auto-search.js');load(box,'engine/awash-merge.js');const api=window.YYWashAutoSearch;
 vm.runInContext(phaseCode+'\nthis.startExpanded=startExpanded;',box);
 await box.startExpanded({generation:1,source,options:{...options,expandedMinutes:minutes},initial:start,colorSearch:false});
 return {state,calls,notices,reports,initCount};
}
(async()=>{
 const w={};const box=vm.createContext({window:w,console,setTimeout,clearTimeout,setInterval,clearInterval,Date});
 load(box,'engine/yysim-auto-search.js');load(box,'engine/yysim-auto-progressive.js');
 const api=w.YYWashAutoSearch;
 for(const v of ['원본 세수 자동탐색 시간이 초과되었습니다. 현재 캐릭터와 세이브 상태를 다시 확인하세요.','관성 개선 탐색 시간 초과','빠른 탐색이 5분 응답 제한을 초과했습니다','timeout','timed out','超时','확장 탐색 시간 제한 도달']){
  assert(api.isTimeout(v),v);assert(!api.koreanError(v).includes('세이브 상태를 다시 확인'));
 }
 assert(!api.isTimeout('원본 WASM 상태 복원 실패'));
 const quick=await w.YYWashProgressive.run({...options,api,call:async()=>{throw Error('엔진 응답 시간 초과 (300초)');}});
 assert.equal(quick.nativeDiagnostics.timeoutPhase,'quick');assert.equal(quick.result.routes.length,0);assert.match(quick.result.error,/빠른 탐색 시간 제한/);
 const nativeInternal=await w.YYWashProgressive.run({...options,api,call:async()=>({nativeFunction:'wasmSearchWashRoutes',result:{routes:[],error:'timeout'}})});
 assert.equal(nativeInternal.nativeDiagnostics.timeBudgetReached,true);
 // No quick report, then AWASH and default both time out. The 60-minute
 // continuation still runs from the exact state and publishes usable metadata.
 const a=await scenario();
 const searches=a.calls.filter(x=>x.op==='auto-search').map(x=>x.payload);
 assert.deepEqual(searches.map(x=>[x.expandedMinutes,x.continuationOnly]),[[10,false],[60,true]]);
 assert(a.initCount>=2);assert.equal(a.state.autoExpandedStatus,'done');assert.equal(a.state.autoExpandedResult.result.routes[0].pills,90);
 assert(a.notices.some(x=>x.includes('관성 개선 시간 제한 도달 · 확장 탐색 계속')));
 assert(a.notices.some(x=>x.includes('기본 확장 탐색 시간 제한 도달 · 추가 확장 탐색 계속')));
 assert(a.reports.every(r=>r.desiredIds.length===4&&r.nativeFunction==='wasmSearchWashRoutes'));
 const b=await scenario({quickReport:{...api.timeoutResult(options,'quick',[candidate(110)])},quickInspectTimeout:true,baseline:'empty',minutes:30});
 assert(b.initCount>=2);assert.equal(b.calls.filter(x=>x.op==='auto-search').at(-1).payload.expandedMinutes,30);
 assert.equal(b.state.autoExpandedResult.result.routes[0].pills,90);
 const c=await scenario({baseline:'partial',continuation:'timeout'});
 assert.equal(c.state.autoExpandedStatus,'done');assert.equal(c.state.autoExpandedResult.result.routes[0].pills,100);assert.match(c.state.autoExpandedAWashNotice,/최저 경로 유지/);
 const d=await scenario({baseline:'empty',continuation:'timeout'});
 assert.equal(d.state.autoExpandedStatus,'done');assert.equal(d.state.autoExpandedError,'');assert.match(d.state.autoExpandedAWashNotice,/완성 경로 미발견/);
 const e=await scenario({baseline:'restore'});
 assert.equal(e.state.autoExpandedStatus,'error');assert.equal(e.calls.filter(x=>x.op==='auto-search').length,1);
 const f=await scenario({minutes:10});
 assert.equal(f.calls.filter(x=>x.op==='auto-search').length,1);assert.equal(f.state.autoExpandedStatus,'done');
 console.log('PASS: quick internal/transport timeout, AWASH timeout, exact-state reconnect after replay/transport timeout, 30/60 continuation, retained candidates, empty timeout, 10-minute default, restore failure remains fatal');
})().catch(e=>{console.error(e);process.exitCode=1});
