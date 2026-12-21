'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const base=path.resolve(__dirname,'..');
const duration=require('../engine/expanded-time-profile.js');
const portfolio=require('../engine/expanded-long-portfolio.js');
const ids=[1,2,3,4],talents=Object.fromEntries(ids.map(id=>[id,{pinzhi:4,name:'T'+id}]));
const good=(p)=>({native_verified:true,pills:p,washes:5,exchanges:0,pad:0,final_slots:ids.map(id=>({id,locked:false})),actions:[{kind:'wash_to',wash_no:5,pills_after:p}]});
async function timeoutCase(mode,minutes,extra,grades,partial=true){
 const selectedIds=ids.slice(0,grades.length);
 const text=fs.readFileSync(path.join(base,'vendor/yysim/engine-worker.js'),'utf8');
 const start=text.indexOf('const worker=new Worker('),end=text.indexOf('   send(requestId,true,response);',start);
 assert(start>=0&&end>start);
 let timer,worker,wait,progress=[];
 class Worker{constructor(){worker=this}terminate(){this.closed=true}postMessage(message){this.sent=message}}
 const run=new Function('Worker','setTimeout','clearTimeout','searchMode','ids','TALENT_DATA','maxPad','horizon','topN','requestId','startState','initialBest','progress','payload','duration','continuation',`return (async()=>{${text.slice(start,end)}\nreturn response;})()`);
 const payload={incumbent_routes:[good(100)]},profile=duration.profile(minutes);
 const task=run(Worker,(fn,ms)=>{timer=fn;wait=ms;return 1},()=>{},mode,selectedIds,Object.fromEntries(selectedIds.map((id,i)=>[id,{name:'T'+id,pinzhi:grades[i]}])),5,900,8,1,{},100,(_,p)=>progress.push(p),payload,profile,extra);
 if(partial)worker.onmessage({data:{requestId:1,kind:'nangman-native-auto-progress',data:{partialResult:{result:{routes:[{...good(1),native_verified:false},good(80),good(90)]}}}}});
 timer();const result=await task.then(value=>({value}),e=>({error:e.message}));
 return {wait,closed:worker.closed,req:worker.sent.request,result};
}
async function execute(minutes,grades,{zero=false,short=false}={}){
 const prof=duration.profile(minutes),calls=[],seen=[],mockTalents=Object.fromEntries(ids.map((id,i)=>[id,{pinzhi:grades[i],name:'T'+id}]));
 let tick=0,state={x:1};
 const mk=(kind)=>async opts=>{calls.push({kind,opts});tick+=short?profile.extraWaitMs:100;return {routes:[good(90),{...good(1),native_verified:false}]};};
 const profile=prof;
 const engines={
  YYExpandedIncumbentPrefix:{collect:opts=>({routes:opts.routes,prefixes:[]})},
  YYExpandedMilestoneDP:{run:opts=>{calls.push({kind:'milestone',opts});tick+=short?profile.extraWaitMs:100;return {routes:[good(85)]}}},
  YYPureRelayGraph:{run:mk('graph')},YYPureExpandedRelayStage:{run:mk('relay')},
  YYMixedExpandedStateGraph:{run:mk('mixed-graph')},YYMixedConflictPortfolio:{runVerified:mk('conflict')},
  YYWashColorOnly:{shape:()=>true,mixedShape:()=>true,run:mk('color')}
 };
 const result=await portfolio.run({profile,desiredIds:ids,talents:mockTalents,getState:()=>state,setState:x=>(state=x,true),guard:{canonicalJson:JSON.stringify,run:()=>({routes:[good(88)]})},initialRoutes:[good(zero?0:100)],engines,now:()=>tick,onVerifiedCandidate:r=>seen.push(r[0].pills)});
 assert.deepEqual(state,{x:1});
 return {result,calls,seen};
}
(async()=>{
 assert.deepEqual(duration.MINUTES,[10,30,60]);assert.equal(duration.normalize(999),10);
 assert.equal(duration.profile(10).extraWaitMs,0);assert.equal(duration.profile(30).extraWaitMs,1195000);assert.equal(duration.profile(60).extraWaitMs,2995000);
 assert.equal(duration.profile(30).extraOuterMs,1215000);assert.equal(duration.profile(60).extraOuterMs,3015000);
 for(const grades of [[4,4,4,4],[4,4,4,2],[2,3,2,3],[4],[2]]){
  assert.equal(portfolio.plan(10,grades).length,0);assert(portfolio.plan(60,grades).length>portfolio.plan(30,grades).length);
 }
 for(const [mode,m,extra,g,wait] of [['quick',60,false,[4,4,4,4],295000],['expanded',10,false,[4,4,4,4],595000],['expanded',10,false,[4,4,4,2],325000],['expanded',30,true,[4,4,4,4],1195000],['expanded',60,true,[4,4,4,2],2995000]]){
  const r=await timeoutCase(mode,m,extra,g);assert.equal(r.wait,wait);assert(r.closed);assert.equal(!!r.req.continuation_only,extra);
  assert.equal(r.result.value.result.routes[0].pills,80);assert.equal(r.result.value.nativeDiagnostics.workerTimedOut,true);assert.equal(r.result.value.nativeDiagnostics.timeoutPhase,extra?'continuation':mode);
 }
 const emptyQuick=await timeoutCase('quick',60,false,[4,4,4,4],false);assert.equal(emptyQuick.result.value.result.routes.length,0);assert.match(emptyQuick.result.value.result.error,/빠른 탐색 시간 제한/);
 const three=await timeoutCase('expanded',60,false,[4,4,4],false);assert.equal(three.result.value.nativeDiagnostics.timeoutPhase,'expanded');assert.equal(three.wait,595000);
 const a=await execute(30,[4,4,4,4]),b=await execute(60,[4,4,4,4]),c=await execute(30,[4,4,4,2]),d=await execute(60,[4,4,4,2]);
 assert.equal(a.result.routes[0].pills,85);assert.equal(b.result.routes[0].pills,85);assert(b.calls.length>a.calls.length);assert(d.calls.length>c.calls.length);
 assert(a.calls.some(c=>c.kind==='relay'&&c.opts.request.search_mode==='expanded'));
 assert(b.calls.some(c=>c.kind==='milestone'&&c.opts.freshWidth===2400));
 assert(d.calls.some(c=>c.kind==='color'&&c.opts.nodeLimit===48000));
 assert(a.seen.every((v,i)=>i===0||v<=a.seen[i-1]));
 assert.equal((await execute(60,[4,4,4,4],{zero:true})).calls.length,0);
 assert.equal((await execute(30,[4,4,4,4],{short:true})).result.diagnostics.timeBudgetReached,true);
 // Real outer transport boundary, independent of inner timeout.
 const source=fs.readFileSync(path.join(base,'engine/native-worker-engine.js'),'utf8').replace(/^import[^\n]*\n/,'').replace('export class NativeWorkerEngine','class NativeWorkerEngine');
 for(const [m,extra,expected] of [[10,false,615000],[30,true,1215000],[60,true,3015000]]){
  let wait;const box={globalThis:{NangmanExpandedTime:duration},document:{baseURI:'https://example.test/'},URL,Worker:class{postMessage(){}},setTimeout:(fn,ms)=>(wait=ms,1),clearTimeout:()=>{},Promise,Map};
  vm.runInNewContext(source+'\nthis.Engine=NativeWorkerEngine;',box);
  const x=new box.Engine('engine.js','test');x.request('auto-search',{searchMode:'expanded',expandedMinutes:m,continuationOnly:extra});assert.equal(wait,expected);
 }
 console.log('PASS: selectable time profile, unchanged default/quick deadlines, both transport boundaries, verified timeout retention, larger pure/mixed portfolios, zero-cost stop, state restoration');
})().catch(e=>{console.error(e);process.exitCode=1});
