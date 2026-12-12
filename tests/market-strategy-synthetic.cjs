/* Synthetic ghost-market test: no real accounts, timestamps, or game-save fixtures.
 * Run: node tests/market-strategy-synthetic.cjs */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const sandbox={window:{}};
vm.createContext(sandbox);
for(const file of ['vendor/yysim/daily_data.js','engine/daily-market.js']){
 vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),sandbox,{filename:file});
}
const {NangmanMarket:api,DAILY_DATA:catalog}=sandbox.window;
const now=1700000000; // Fixed synthetic test timestamp
const fixture={
 RandShop:{Time:now,Fresh:0,Lucky:0,Buy:60,Counts:[],Items:[]},
 Rnds:{Sds:{guishishop:12345}} // Artificial seed, not derived from a player save
};
const market=api.predict(fixture,catalog,now,{slots:6});
assert.equal(market.seedOk,true);
const paid=market.getPaid(1,{vip:0})[0];
const nativePaid=api.replayKoreanClientEvents(fixture,catalog,[{kind:'paid',at:now}],{slots:6});
assert.deepEqual(Array.from(nativePaid.items),Array.from(paid.items,x=>x.id));
assert.equal(nativePaid.lucky,paid.lucky);
const firstAuto=api.nextHalfDay(now)+1;
const timed=market.timed(1)[0];
const nativeAuto=api.replayKoreanClientEvents(fixture,catalog,[{kind:'open',at:firstAuto}],{slots:6});
assert.deepEqual(Array.from(nativeAuto.items),Array.from(timed.items,x=>x.id));
assert.equal(nativeAuto.events[0].auto,true);
// Reopening within one automatic-refresh bucket must not consume RNG.
const sameBucket=api.replayKoreanClientEvents(fixture,catalog,[{kind:'open',at:now+1}],{slots:6});
assert.equal(sameBucket.events[0].auto,false);
assert.equal(sameBucket.seed,fixture.Rnds.Sds.guishishop);
// Strategy verification must use native events and reject altered product claims.
const target=paid.items[0].id;
const plan=market.searchStrategy([target],{mode:'fastest',vip:0,quantity:1,periods:2,maxStates:5000});
assert.equal(plan.found,true,'synthetic short-horizon target should be reachable');
const verified=market.auditStrategy(plan,{target,quantity:1,vip:0});
assert.equal(verified.nativeReplayChecked,true);
const tampered={...plan,steps:plan.steps.map((step,index)=>index===0?{
 ...step,items:step.items.map((item,j)=>j===0?{...item,id:-999}:item)
}:step)};
const blocked=market.auditStrategy(tampered,{target,quantity:1,vip:0});
assert.equal(blocked.found,false,'altered strategy must not be marked verified');
// A saved RNG state is not a valid present-day RNG state after unobserved
// 08:00/20:00 buckets. Old planner builds wrongly predicted actual purchases.
const staleMarket=api.predict(fixture,catalog,now+3*43200,{slots:6});
assert.equal(staleMarket.stale,true);
assert.equal(staleMarket.seedOk,false,'unobserved rotations must block forecasts');
const stalePlan=staleMarket.searchStrategy([target],{mode:'fastest',vip:0,quantity:1,periods:2});
assert.equal(stalePlan.found,false,'stale save must not produce an actionable route');
// The native game does not replay every elapsed automatic bucket upon return.
const lateOpen=api.replayKoreanClientEvents(fixture,catalog,
 [{kind:'open',at:now+3*43200}],{slots:6});
assert.equal(lateOpen.events.length,1);
assert.equal(lateOpen.events[0].auto,true);
assert.deepEqual(Array.from(lateOpen.items),Array.from(nativeAuto.items));
// Regression for the exact *shape* of the historical stale-save failure:
// five elapsed 08:00/20:00 boundaries are not five native draws. This uses
// only an invented seed and invented event times, never account fixtures.
const fiveSlotsLater=now+5*43200;
const fiveStale=api.predict(fixture,catalog,fiveSlotsLater,{slots:6});
assert.equal(fiveStale.missed,5);
assert.equal(fiveStale.seedOk,false);
assert.equal(fiveStale.searchStrategy([target],{
 mode:'fastest',vip:1,quantity:1,periods:12
}).found,false);
const oneEntry=[{kind:'open',at:fiveSlotsLater}];
const fiveEntries=[];
for(let t=api.nextHalfDay(now)+1;t<=fiveSlotsLater;t+=43200)
 fiveEntries.push({kind:'open',at:t});
assert.equal(fiveEntries.length,5);
const onePaid=[...oneEntry];
const fivePaid=[...fiveEntries];
for(let index=0;index<4;index++){
 onePaid.push({kind:'paid',at:fiveSlotsLater+index});
 fivePaid.push({kind:'paid',at:fiveSlotsLater+index});
}
const nextAfterPaid=api.nextHalfDay(fiveSlotsLater)+1;
onePaid.push({kind:'open',at:nextAfterPaid});
fivePaid.push({kind:'open',at:nextAfterPaid});
const actualMissed=api.replayKoreanClientEvents(fixture,catalog,onePaid,{slots:6});
const imaginaryAlwaysOnline=api.replayKoreanClientEvents(fixture,catalog,fivePaid,{slots:6});
assert.equal(actualMissed.events.filter(x=>x.auto).length,2);
assert.equal(imaginaryAlwaysOnline.events.filter(x=>x.auto).length,6);
assert.notEqual(actualMissed.seed,imaginaryAlwaysOnline.seed,
 'always-online assumption must not replace a real missed-session history');
const pageSource=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert(pageSource.includes('모두 실제로 확인했다고 가정했습니다')&&
 pageSource.includes('assumeAllFreeVisits('),
 'old saves must explicitly assume every scheduled free refresh was visited');
// Multiple generated (never player-derived) seeds exercise consecutive paid
// refreshes followed by the scheduled free replacement on one shared RNG.
for(let i=1;i<=24;i++){
 const generated={...fixture,Rnds:{Sds:{guishishop:1000+i*7919}}};
 const strategy=api.predict(generated,catalog,now,{slots:6});
 const twoPaid=strategy.getPaid(2,{vip:0});
 const autoAfterPaid=strategy.timed(1,{vip:0,paidSteps:2})[0];
 const events=api.replayKoreanClientEvents(generated,catalog,[
  {kind:'paid',at:now},{kind:'paid',at:now+1},
  {kind:'open',at:api.nextHalfDay(now)+1}
 ],{slots:6});
 for(let j=0;j<2;j++){
  assert.deepEqual(Array.from(events.events[j].items),
   Array.from(twoPaid[j].items,item=>item.id));
  assert(Math.abs(events.events[j].lucky-twoPaid[j].lucky)<1e-8);
 }
 assert.equal(events.events[2].auto,true);
 assert.deepEqual(Array.from(events.items),Array.from(autoAfterPaid.items,item=>item.id));
}
// All three planning objectives are tested on an artificial seed only.
const cheapest=market.searchStrategy([target],{
 mode:'cheapest',vip:0,quantity:1,periods:2,maxStates:25000
});
assert.equal(cheapest.found,true,'synthetic minimum-jade strategy should be reachable');
const checkedCheapest=market.auditStrategy(cheapest,{target,quantity:1,vip:0});
assert.equal(checkedCheapest.nativeReplayChecked,true);
assert(cheapest.cost<=plan.cost,'minimum-jade cost must not exceed fastest cost');
const freeOnly=market.searchStrategy([target],{
 mode:'free',vip:0,quantity:1,periods:2
});
assert.equal(freeOnly.paid||0,0,'free route must spend no jade');
if(freeOnly.found)assert.equal(cheapest.cost,0,'minimum-jade must use a free route when available');
// Execute the real strategy Worker on synthetic input to verify it returns
// all independent route objectives and their native event audit results.
const workerMessages=[];
const workerSandbox={
 postMessage:msg=>workerMessages.push(msg),
 importScripts:(...scripts)=>{
  for(const ref of scripts){
   const file=ref.split('?')[0].startsWith('./')?
    'engine/'+ref.split('?')[0].slice(2):
    ref.split('?')[0].replace(/^\.\.\//,'');
   vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),workerContext,{filename:file});
  }
 }
};
workerSandbox.self=workerSandbox;
const workerContext=vm.createContext(workerSandbox);
vm.runInContext(fs.readFileSync(path.join(root,'engine/market-strategy-worker.js'),'utf8'),
 workerContext,{filename:'engine/market-strategy-worker.js'});
workerContext.self.onmessage({data:{type:'calculate',requestId:'synthetic',
 save:fixture,anchor:now,slots:6,vip:0,target,quantity:1,periods:2,maxStates:15000}});
const workerError=workerMessages.find(x=>x.type==='error');
assert.equal(workerError,undefined,workerError?.message);
const workerResult=workerMessages.find(x=>x.type==='result');
assert(workerResult,'strategy Worker must emit a completed result');
for(const objective of ['free','fastest']){
 assert(workerResult.plans[objective],objective+' route must be present');
 if(workerResult.plans[objective].found)
  assert.equal(workerResult.plans[objective].nativeReplayChecked,true,
   objective+' route must pass native replay');
}
// The Worker exposes free-only and fastest routes without an extra cheapest card.
workerMessages.length=0;
const freeTarget=market.timed(1)[0].items[0].id;
workerContext.self.onmessage({data:{type:'calculate',requestId:'free-shortcut',
 save:fixture,anchor:now,slots:6,vip:0,target:freeTarget,quantity:1,
 periods:2,maxStates:15000}});
const freeError=workerMessages.find(x=>x.type==='error');
assert.equal(freeError,undefined,freeError?.message);
const freeResult=workerMessages.find(x=>x.type==='result');
assert(freeResult,'free-target Worker must return all strategy objectives');
assert.equal(freeResult.plans.free.found,true);
assert.equal(freeResult.plans.cheapest,undefined,
 'redundant minimum-jade plan must not be calculated or shown');
assert.equal(freeResult.plans.free.nativeReplayChecked,true,
 'free-only plan must remain verified');
// Daily paid allowance is reset at 05:00 KST for every VIP level.
for(let vip=0;vip<api.VIP_REFRESH.length;vip++){
 const allowance=market.paidAllowance(vip);
 assert.equal(allowance.max,api.VIP_REFRESH[vip]);
 assert.equal(allowance.left,api.VIP_REFRESH[vip]);
 // 05:00 KST is 20:00 UTC; reset day must change at that instant.
 const nextReset=(api.resetDay(now)+1)*86400-14400;
 assert.equal(api.resetDay(nextReset-1),api.resetDay(now));
 assert.equal(api.resetDay(nextReset),api.resetDay(now)+1);
 const nearlyFull={...fixture,RandShop:{...fixture.RandShop,Fresh:allowance.max-1}};
 const pre=api.predict(nearlyFull,catalog,now,{slots:6});
 assert.equal(pre.paidAllowance(vip).left,1,
  'only one paid refresh remains before daily reset');
 assert.equal(pre.getPaid(2,{vip}).length,1,
  'paid prediction must respect remaining VIP allowance');
 const afterReset=api.replayKoreanClientEvents(nearlyFull,catalog,[
  {kind:'daily-reset',at:nextReset}
 ],{slots:6});
 assert.equal(afterReset.fresh,0,'05:00 KST must reset the paid counter');
 const postSave={RandShop:{...nearlyFull.RandShop,Fresh:afterReset.fresh,
  Time:afterReset.shopTime,Lucky:afterReset.lucky,Items:[]},
  Rnds:{Sds:{guishishop:afterReset.seed}}};
 const post=api.predict(postSave,catalog,nextReset,{slots:6});
 assert.equal(post.paidAllowance(vip).left,allowance.max,
  'the full VIP allowance must become available after reset');
 assert.equal(post.getPaid(allowance.max+1,{vip}).length,allowance.max);
}
// 720-period search must keep a real, native-verified candidate even when
// a bounded fastest proof cannot finish. A free route also proves zero jade.
workerMessages.length=0;
const longHorizonSave={RandShop:{Time:now,Fresh:0,Lucky:0,Buy:60,
 Items:[],Counts:[]},Rnds:{Sds:{guishishop:12345}}};
workerContext.self.onmessage({data:{type:'calculate',requestId:'long-synthetic',
 save:longHorizonSave,anchor:now,slots:6,vip:1,target:223,
 quantity:3,periods:720,maxStates:1500}});
const longError=workerMessages.find(x=>x.type==='error');
assert.equal(longError,undefined,longError?.message);
const longResponse=workerMessages.find(x=>x.type==='result');
assert(longResponse,'720-period calculation must return a response');
assert(longResponse.plans.free.found);
assert.equal(longResponse.plans.cheapest,undefined,
 '720-period Worker must not run redundant cheapest search');
assert.equal(longResponse.plans.fastest.found,true,
 'an audited feasible route must survive a capped optimality search');
assert.equal(longResponse.plans.fastest.proven,false,
 'bounded fastest candidate must not be labeled globally optimal');
assert.equal(longResponse.plans.fastest.limited,true);
assert.equal(longResponse.plans.fastest.nativeReplayChecked,true);
// v1.2.7: the paid-refresh simulator is read-only. Running it cannot change
// the uploaded save or alter independent Worker purchase-route exploration.
const untouched=JSON.stringify(fixture);
market.getPaid(1,{vip:1});
market.getPaid(3,{vip:1});
assert.equal(JSON.stringify(fixture),untouched,
 'paid-refresh preview must not mutate the uploaded save');
workerMessages.length=0;
workerContext.self.onmessage({data:{type:'calculate',requestId:'independent',
 save:fixture,anchor:now,slots:6,vip:1,target,quantity:1,
 periods:2,maxStates:15000}});
const independentResult=workerMessages.find(msg=>msg.type==='result');
assert(independentResult,'strategy must execute without a preview prefix');
assert.equal(independentResult.plans.fastest.nativeReplayChecked,true);
assert.equal(JSON.stringify(fixture),untouched,
 'strategy calculations must leave the uploaded save unchanged');
assert(!fs.readFileSync(path.join(root,'engine/market-strategy-worker.js'),'utf8').includes('prefixPaid')&&
 !fs.readFileSync(path.join(root,'engine/market-strategy-worker.js'),'utf8').includes('afterPaidRefreshes'),
 'the strategy Worker must not chain from simulated paid refreshes');
// Synthetic stock-cap regression. No account values or player-derived seeds.
const targetTemplate=catalog.shops.guishi.find(x=>x.rare===1&&x.weight>0)
 ||catalog.shops.guishi[0];
const stockTarget={...targetTemplate,stock:2,weight:80,weightGold:80};
const fillers=catalog.shops.guishi.filter(x=>x.id!==stockTarget.id).slice(0,15)
 .map(item=>({...item,stock:null,weight:1,weightGold:1}));
const stockCatalog={...catalog,shops:{...catalog.shops,
 guishi:[stockTarget,...fillers]}};
const stockSave={RandShop:{Time:now,Fresh:0,Lucky:0,Buy:60,Counts:[],
 Items:[{ID:stockTarget.id,Buyed:0}]},
 Rnds:{Sds:{guishishop:12345}}};
const stockPlanner=api.predict(stockSave,stockCatalog,now,{slots:6});
for(const quantity of [1,2,3]){
 for(const mode of ['free','cheapest','fastest']){
  const route=stockPlanner.searchStrategy([stockTarget.id],{
   mode,vip:3,quantity,periods:3,maxStates:5500
  });
  if(quantity<=2){
   assert(route.found,'the synthetic stock target must be reachable');
   const audited=stockPlanner.auditStrategy(route,{
    target:stockTarget.id,quantity,vip:3
   });
   assert(audited.nativeReplayChecked,
    'limited stock must be verified against native purchase events');
  }else assert.equal(route.found,false,'stock cap must reject 3rd purchase');
 }
}
// A three-copy limited product must support 1/2/3-copy goals, then vanish.
const tripleCatalog={...stockCatalog,shops:{...stockCatalog.shops,
 guishi:stockCatalog.shops.guishi.map(item=>item.id===stockTarget.id?
  {...item,stock:3}:item)}};
const triplePlanner=api.predict(stockSave,tripleCatalog,now,{slots:6});
for(const quantity of [1,2,3]){
 const policy=triplePlanner.findFeasibleStrategy([stockTarget.id],{
  quantity,vip:3,periods:3
 });
 assert.equal(policy.found,true,'synthetic three-copy goal should be reachable');
 const audited=triplePlanner.auditStrategy(policy,{
  target:stockTarget.id,quantity,vip:3
 });
 assert.equal(audited.nativeReplayChecked,true,
  'every multiple-copy purchase must pass native replay');
}
const four=triplePlanner.searchStrategy([stockTarget.id],{
 mode:'cheapest',quantity:4,vip:3,periods:3,maxStates:2000
});
assert.equal(four.found,false,'fourth copy must exceed three-copy stock cap');
// Candidate-policy preflight must obey the same saved purchase limits.
for(const count of [0,1,2]){
 const input={...stockSave,RandShop:{...stockSave.RandShop,Counts:[{One:stockTarget.id,Two:count}]}};
 const state=api.predict(input,stockCatalog,now,{slots:6});
 const rejected=state.findFeasibleStrategy([stockTarget.id],{quantity:3-count,vip:3,periods:3});
 assert.equal(rejected.found,false);
 if(count<2){assert.equal(rejected.unavailable,true);assert.equal(rejected.remaining,2-count);}
}
console.log('PASS: candidate policy rejects impossible remaining-stock goals');
const catalogSnapshot=JSON.stringify(stockCatalog.shops.guishi);
const stockEvents=api.replayKoreanClientEvents(stockSave,stockCatalog,[
 {kind:'purchase',at:now,item:stockTarget.id},
 {kind:'paid',at:now+1},
 {kind:'purchase',at:now+1,item:stockTarget.id},
 {kind:'paid',at:now+2}
],{slots:6});
assert(!stockEvents.items.includes(stockTarget.id),
 'purchased-out item must leave next rotation pool');
assert.equal(JSON.stringify(stockCatalog.shops.guishi),catalogSnapshot,
 'native replay must not mutate shared catalog data');
// Independent exhaustive reference for two automatic rotations and up to
// three paid refreshes; not an invocation of the strategy search algorithm.
const oracleItems=catalog.shops.guishi.slice(0,25).map((item,i)=>({
 ...item,stock:null,weight:10,weightGold:10,rare:i===1?1:0
}));
const oracleTarget=oracleItems[1].id;
const oracleCatalog={...catalog,shops:{...catalog.shops,guishi:oracleItems}};
const firstRotation=api.nextHalfDay(now),secondRotation=firstRotation+43200;
function referenceMinimums(save,goal){
 let minimumCost=null,minimumTime=null;
 for(let before=0;before<=3;before++)
 for(let middle=0;middle<=3-before;middle++)
 for(let after=0;after<=3-before-middle;after++){
  const events=[];
  let purchased=0,paidCount=0,finished=false;
  function advance(kind,at){
   if(finished)return;
   events.push({kind,at});
   const actual=api.replayKoreanClientEvents(save,oracleCatalog,events,{slots:6});
   if(actual.items.includes(oracleTarget)){
    events.push({kind:'purchase',at,item:oracleTarget});
    purchased++;
    if(purchased===goal){
     finished=true;
     const cost=paidCount*20;
     minimumCost=minimumCost===null?cost:Math.min(minimumCost,cost);
     minimumTime=minimumTime===null?at:Math.min(minimumTime,at);
    }
   }
  }
  for(let i=0;i<before;i++){paidCount++;advance('paid',now)}
  advance('open',firstRotation);
  for(let i=0;i<middle;i++){paidCount++;advance('paid',firstRotation)}
  advance('open',secondRotation);
  for(let i=0;i<after;i++){paidCount++;advance('paid',secondRotation)}
 }
 return {minimumCost,minimumTime};
}
for(let n=0;n<16;n++){
 const testSave={RandShop:{Time:now,Fresh:0,Lucky:0,Buy:60,Counts:[],Items:[]},
  Rnds:{Sds:{guishishop:13579+n*2}}};
 const search=api.predict(testSave,oracleCatalog,now,{slots:6});
 for(const goal of [1,2]){
  const expected=referenceMinimums(testSave,goal);
  const cheapest=search.searchStrategy([oracleTarget],{
   mode:'cheapest',quantity:goal,vip:0,periods:2,maxStates:100000
  });
  const fastest=search.searchStrategy([oracleTarget],{
   mode:'fastest',quantity:goal,vip:0,periods:2,maxStates:100000
  });
  assert.equal(cheapest.found?cheapest.cost:null,expected.minimumCost,
   'minimum-jade outcome must match exhaustive event reference');
  assert.equal(fastest.found?fastest.when:null,expected.minimumTime,
   'earliest finish time must match exhaustive event reference');
 }
}
// Independent reference across the 05:00 allowance reset, including
// three-copy stock and the lowest jade cost among equally early completions.
const resetItems=catalog.shops.guishi.slice(0,18).map((item,i)=>({
 ...item,stock:i===1?3:null,weight:10,weightGold:10,rare:i===1?1:0
}));
const resetTarget=resetItems[1].id;
const resetCatalog={...catalog,shops:{...catalog.shops,guishi:resetItems}};
const resetFirst=api.nextHalfDay(now),resetSecond=resetFirst+43200,
 resetThird=resetSecond+43200;
const resetAt=(api.resetDay(now)+1)*86400-14400;
function exhaustiveWithDailyReset(save,quantity){
 let lowestCost=null,earliest=null;
 for(let before=0;before<=3;before++)
 for(let early=0;early<=3-before;early++)
 for(let late=0;late<=3-before-early;late++)
 for(let afterReset=0;afterReset<=3;afterReset++)
 for(let afterThird=0;afterThird<=3-afterReset;afterThird++){
  const events=[];let paidCount=0,obtained=0,complete=false;
  function advance(kind,at){
   if(complete)return;
   events.push({kind,at});
   const draw=api.replayKoreanClientEvents(save,resetCatalog,events,{slots:6});
   if(kind!=='daily-reset'&&draw.items.includes(resetTarget)){
    events.push({kind:'purchase',at,item:resetTarget});
    if(++obtained===quantity){
     complete=true;const entry={time:at,cost:paidCount*20};
     if(!lowestCost||entry.cost<lowestCost.cost||
        entry.cost===lowestCost.cost&&entry.time<lowestCost.time)lowestCost=entry;
     if(!earliest||entry.time<earliest.time||
        entry.time===earliest.time&&entry.cost<earliest.cost)earliest=entry;
    }
   }
  }
  for(let j=0;j<before;j++){paidCount++;advance('paid',now)}
  advance('open',resetFirst);
  for(let j=0;j<early;j++){paidCount++;advance('paid',resetFirst)}
  advance('open',resetSecond);
  for(let j=0;j<late;j++){paidCount++;advance('paid',resetSecond)}
  advance('daily-reset',resetAt);
  for(let j=0;j<afterReset;j++){paidCount++;advance('paid',resetAt)}
  advance('open',resetThird);
  for(let j=0;j<afterThird;j++){paidCount++;advance('paid',resetThird)}
 }
 return {lowestCost,earliest};
}
for(const syntheticSeed of [13579,13581,13583,13585]){
 const input={RandShop:{Time:now,Fresh:0,Lucky:0,Buy:60,Counts:[],Items:[]},
  Rnds:{Sds:{guishishop:syntheticSeed}}};
 const predict=api.predict(input,resetCatalog,now,{slots:6});
 for(const count of [1,2,3]){
  const optimal=exhaustiveWithDailyReset(input,count);
  const cheapest=predict.searchStrategy([resetTarget],{
   mode:'cheapest',quantity:count,vip:0,periods:3,maxStates:120000
  });
  const fastest=predict.searchStrategy([resetTarget],{
   mode:'fastest',quantity:count,vip:0,periods:3,maxStates:120000
  });
  assert.equal(cheapest.found?cheapest.cost:null,optimal.lowestCost?.cost??null,
   'daily-reset minimum jade must match exhaustive reference');
  assert.equal(fastest.found?fastest.when:null,optimal.earliest?.time??null,
   'daily-reset earliest finish must match exhaustive reference');
  if(optimal.earliest)
   assert.equal(fastest.cost,optimal.earliest.cost,
    'equally fast plans must choose the lowest jade cost');
  if(fastest.found)assert(predict.auditStrategy(fastest,{
   target:resetTarget,quantity:count,vip:0
  }).nativeReplayChecked);
 }
}
// A small search-state budget can find a real route without proving that it
// is globally earliest. Such a route must remain explicitly unproven.
const boundedSave={
 RandShop:{Time:now,Fresh:0,Lucky:0,Buy:60,Counts:[],Items:[]},
 Rnds:{Sds:{guishishop:13579}}
};
const boundedState=api.predict(boundedSave,catalog,now,{slots:6});
const candidateBounded=boundedState.findFeasibleStrategy([222],{
 quantity:2,vip:1,periods:12
});
assert(candidateBounded.found,'synthetic route should exist for capped search');
const limitedBounded=boundedState.searchStrategy([222],{
 mode:'fastest',quantity:2,vip:1,periods:12,maxStates:2000,
 bestCandidate:candidateBounded
});
assert(limitedBounded.found,'bounded search should preserve a feasible route');
assert.equal(limitedBounded.proven,false,
 'a capped search must never falsely certify global optimality');
assert.equal(limitedBounded.limited,true,
 'a capped search must indicate that states remain unexplored');
const boundedAudit=boundedState.auditStrategy(limitedBounded,{
 target:222,quantity:2,vip:1
});
assert(boundedAudit.nativeReplayChecked,
 'unproved earliest route must still pass exact native replay');
const markup=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert(markup.includes('최단 미확정')&&markup.includes('최단 경로임은 증명되지'),
 'the UI must explain the difference between valid and optimal');
// Cross-check bounded fastest-search pruning on 30 artificial cases.
// A completed native-replay route is required even when optimality is unproved.
let proofCount=0,checkedCount=0;
for(const syntheticSeed of [12345,13579,97531,24680,44444]){
 const caseSave={
  RandShop:{Time:now,Fresh:0,Lucky:0,Buy:60,Items:[],Counts:[]},
  Rnds:{Sds:{guishishop:syntheticSeed}}
 };
 const state=api.predict(caseSave,catalog,now,{slots:6});
 for(const id of [223,224,222])for(const quantity of [1,2]){
  const candidate=state.auditStrategy(state.findFeasibleStrategy([id],{
   quantity,vip:1,periods:12
  }),{target:id,quantity,vip:1});
  const answer=state.searchStrategy([id],{
   quantity,vip:1,mode:'fastest',periods:12,maxStates:2000,
   bestCandidate:candidate.found?candidate:null
  });
  assert(answer.found,'bounded search must retain feasible native route');
  const checked=state.auditStrategy(answer,{target:id,quantity,vip:1});
  assert(checked.nativeReplayChecked,'every returned route must match native events');
  proofCount+=Number(answer.proven===true);
  checkedCount++;
 }
}
assert.equal(checkedCount,30);
assert(proofCount>=29,'dominance pruning should prove at least 29 / 30 routes');
// Memoized search shelves must remain identical to the independently replayed
// client for both optimization goals across different synthetic streams.
for(const memoSeed of [12345,13579,97531,24680,44444]){
 const memoSave={RandShop:{Time:now,Fresh:0,Lucky:0,Buy:60,Items:[],Counts:[]},
  Rnds:{Sds:{guishishop:memoSeed}}};
 const memoState=api.predict(memoSave,catalog,now,{slots:6});
 for(const memoTarget of [223,224,222])
 for(const memoQuantity of [1,2])
 for(const memoMode of ['fastest','cheapest']){
  const route=memoState.searchStrategy([memoTarget],{
   mode:memoMode,quantity:memoQuantity,vip:1,periods:12,maxStates:2000
  });
  if(route.found)assert(memoState.auditStrategy(route,{
   target:memoTarget,quantity:memoQuantity,vip:1
  }).nativeReplayChecked,'cached shelf must match independent native event replay');
 }
}
// Weight-array reuse must preserve all visible paid items and Lucky in 3–6
// slot layouts; streams are artificial, never taken from real save files.
for(const stocklessSeed of [12345,13579,97531,24680,44444,78945,24681]){
 const input={RandShop:{Time:now,Fresh:0,Lucky:0,Buy:60,Items:[],Counts:[]},
  Rnds:{Sds:{guishishop:stocklessSeed}}};
 for(const slots of [3,4,5,6]){
  const predicted=api.predict(input,catalog,now,{slots}).getPaid(4,{vip:5});
  const events=[];
  for(let index=0;index<4;index++){
   events.push({kind:'paid',at:now+index});
   const actual=api.replayKoreanClientEvents(input,catalog,events,{slots});
   assert.deepEqual(Array.from(predicted[index].items,item=>item.id),
    Array.from(actual.items),'weighted draw must match native stream');
   assert(Math.abs(predicted[index].lucky-actual.lucky)<1e-8);
  }
 }
}
// Browser-facing recovery: stale but valid saves must simulate from their
// actual saved shop timestamp, never by guessing missed client sessions.
const indexSource=fs.readFileSync(path.join(root,'index.html'),'utf8');
const forecastStart=indexSource.indexOf('function marketEffectiveSlots(){');
const forecastEnd=indexSource.indexOf('function dailyMarketView(){',forecastStart);
assert(forecastStart>=0&&forecastEnd>forecastStart,'site forecast context must exist');
const contextSource=indexSource.slice(forecastStart,forecastEnd);
function marketContextAt(save,at){
 const FakeDate=class extends Date{static now(){return at*1000;}};
 const factory=new Function('save','window','marketSlotsOverride','Date',
  contextSource+'\nreturn marketForecastContext();');
 return factory(save,{NangmanMarket:api,DAILY_DATA:catalog},6,FakeDate);
}
const presentContext=marketContextAt(fixture,now+60);
assert.equal(presentContext.archived,false);
assert.equal(presentContext.anchor,now+60);
assert.equal(presentContext.state.seedOk,true);
const pastContext=marketContextAt(fixture,now+5*43200);
assert.equal(pastContext.archived,false);
assert.equal(pastContext.assumed,true);
assert.equal(pastContext.missed,5);
assert.equal(pastContext.anchor,now+5*43200);
assert.equal(pastContext.state.stale,false);
assert.equal(pastContext.state.seedOk,true,
 'all-visits assumption must yield a valid present-day RNG state');
const stillStale=api.predict(fixture,catalog,now+5*43200,{slots:6});
assert.equal(stillStale.seedOk,false,
 'the original imported save remains stale, only the simulated state advances');
const manualAllVisits=api.replayKoreanClientEvents(fixture,catalog,fiveEntries,{slots:6});
assert.deepEqual(Array.from(pastContext.state.today,x=>x.id),
 Array.from(manualAllVisits.items),
 'present-day assumed shelf must match every client free event replay');
assert.equal(pastContext.sourceSave.Rnds.Sds.guishishop,manualAllVisits.seed);
assert.equal(fixture.RandShop.Time,now,
 'the imported save must not be mutated by the virtual current state');
const assumedPaid=pastContext.state.getPaid(1,{vip:0})[0];
assert(assumedPaid?.items?.length>0,
 'assumed-current refresh preview should produce concrete items');
const currentTarget=pastContext.state.timed(1)[0].items[0].id;
const assumedStrategy=pastContext.state.searchStrategy([currentTarget],{
 mode:'fastest',vip:0,quantity:1,periods:2,maxStates:10000
});
assert(assumedStrategy.found,'assumed-current purchase strategy should run');
assert(pastContext.state.auditStrategy(assumedStrategy,{
 target:currentTarget,quantity:1,vip:0
}).nativeReplayChecked,'assumed-current strategy must match native RNG');
assert(indexSource.includes("if($('marketSimNext'))$('marketSimNext').onclick"));
assert(indexSource.includes("if($('marketAutoNext'))$('marketAutoNext').onclick"));
assert(indexSource.includes("if($('marketStrategyRun'))$('marketStrategyRun').onclick"));
// Historic strategy separates the new daily paid allowance (05:00 KST)
// from its first 08:00 free shop draw. Both paid orderings are independent RNG
// paths, not two labels for the same shelf.
const morningTime=hhmm=>Math.floor(Date.parse('2026-11-25T'+hhmm+':00+09:00')/1000);
const beforeMorning=morningTime('04:45');
const resetMorning=morningTime('05:00');
const freeMorning=morningTime('08:00');
const morningSave={RandShop:{Time:beforeMorning,Fresh:3,Lucky:0,Buy:60,
 Counts:[],Items:[]},Rnds:{Sds:{guishishop:12345}}};
const paidBeforeFree=api.replayKoreanClientEvents(morningSave,catalog,[
 {kind:'daily-reset',at:resetMorning},
 {kind:'paid',at:resetMorning},
 {kind:'open',at:freeMorning}
],{slots:6});
const paidAfterFree=api.replayKoreanClientEvents(morningSave,catalog,[
 {kind:'daily-reset',at:resetMorning},
 {kind:'open',at:freeMorning},
 {kind:'paid',at:freeMorning}
],{slots:6});
assert.equal(paidBeforeFree.events[1].fresh,1,
 '05:00-08:00 paid refresh uses the new daily allowance');
assert.equal(paidBeforeFree.events[1].auto,false,
 '05:00 paid refresh must not trigger the 08:00 free draw early');
assert.equal(paidBeforeFree.events[2].auto,true,
 '08:00 shop entry must draw after a 05:00 paid refresh');
assert.notDeepEqual(paidBeforeFree.items,paidAfterFree.items,
 '05:00-before-08:00 and after-08:00 paid orders must stay distinct');
const pageForPhases=fs.readFileSync(path.join(root,'index.html'),'utf8');
const phaseStart=pageForPhases.indexOf('function marketPaidRefreshWindow(at){');
const phaseEnd=pageForPhases.indexOf('function marketStrategyMarkup',phaseStart);
assert(phaseStart>0&&phaseEnd>phaseStart,'three-way paid refresh classifier is required');
const classifyPhase=new Function('window',pageForPhases.slice(phaseStart,phaseEnd)+
 '\nreturn {phase:marketPaidRefreshWindow,label:marketPaidRefreshLabel};')({NangmanMarket:api});
const phaseCases=[
 ['04:59','after-20-free'],['05:00','before-08-free'],
 ['07:59','before-08-free'],['08:00','after-08-before-20'],
 ['19:59','after-08-before-20'],['20:00','after-20-free'],
 ['23:59','after-20-free']
];
for(const [clock,expected] of phaseCases){
 assert.equal(api.paidRefreshPhase(morningTime(clock)),expected);
 assert.equal(classifyPhase.phase(morningTime(clock)),expected);
}
assert.match(classifyPhase.label('after-20-free'),/20시 무료 교체 후/);
// The compact timeline replaced the former daily totals. Test its actual
// rendered date and time windows instead of obsolete labels or variables.
const textStart=pageForPhases.indexOf('  const timeText=ts=>{');
const textEnd=pageForPhases.indexOf('  const steps=',textStart);
assert(textStart>=0&&textEnd>textStart);
const displayTime=new Function(pageForPhases.slice(textStart,textEnd)+'return timeText;')();
for(const [clock,want] of [
 ['04:59','2026-11-24 · 20~다음날 05시'],['05:00','2026-11-25 · 05~08시'],
 ['07:59','2026-11-25 · 05~08시'],['08:00','2026-11-25 · 08~20시'],
 ['19:59','2026-11-25 · 08~20시'],['20:00','2026-11-25 · 20~다음날 05시'],
 ['23:59','2026-11-25 · 20~다음날 05시']
])assert.equal(displayTime(morningTime(clock)),want,'compact timeline window: '+clock);
// 19:59 refresh happens before the 20:00 free draw; 20:00 refresh after
// the automatic draw is a different RNG event order and must be preserved.
const beforeEvening=morningTime('19:59'),eveningFree=morningTime('20:00');
const eveningPrior=api.replayKoreanClientEvents(morningSave,catalog,[
 {kind:'daily-reset',at:resetMorning},
 {kind:'open',at:freeMorning},
 {kind:'paid',at:beforeEvening},
 {kind:'open',at:eveningFree}
],{slots:6});
const eveningAfter=api.replayKoreanClientEvents(morningSave,catalog,[
 {kind:'daily-reset',at:resetMorning},
 {kind:'open',at:freeMorning},
 {kind:'open',at:eveningFree},
 {kind:'paid',at:eveningFree}
],{slots:6});
assert.equal(eveningPrior.events[3].auto,true);
assert.equal(eveningAfter.events[2].auto,true);
assert.equal(eveningAfter.events[3].auto,false);
assert.notDeepEqual(eveningPrior.items,eveningAfter.items,
 'paid refresh before and after 20:00 free draw must remain separate');
assert.equal(api.resetDay(eveningFree),api.resetDay(morningTime('23:59')));
assert.notEqual(api.resetDay(eveningFree),api.resetDay(morningTime('05:00')+86400));
// An exhausted 04:45 allowance must reset at 05:00 and permit a paid
// refresh before the 08:00 free shop redraw, including its RNG order.
const morningSearch=api.predict(morningSave,catalog,beforeMorning,{slots:6});
const morningTarget=paidBeforeFree.events[1].items[0];
const morningPlan=morningSearch.searchStrategy([morningTarget],{
 mode:'fastest',vip:0,quantity:1,periods:3,maxStates:10000
});
assert(morningPlan.found,'05:00 pre-free paid strategy should be reachable');
assert(morningPlan.steps.some(x=>x.kind==='reset'&&x.time===resetMorning),
 'the 05:00 quota reset must be a separate event');
assert(morningPlan.steps.some(x=>x.kind==='paid'&&
 x.time===resetMorning&&x.phase==='before-08-free'),
 'the morning paid branch must be classified before the 08:00 free redraw');
assert(morningSearch.auditStrategy(morningPlan,{
 target:morningTarget,quantity:1,vip:0
}).nativeReplayChecked,'the morning paid strategy must match independent native RNG');
assert.equal(new Set(phaseCases.map(([clock])=>displayTime(morningTime(clock)).split(' · ')[1])).size,3,
 'all three paid refresh phases should be visible');
assert(!pageForPhases.includes("plan('cheapest'"),
 'the limited-item strategy UI must not show minimum-jade strategy');
// The page and strategy Worker must load the same revision of the RNG module.
const page=fs.readFileSync(path.join(root,'index.html'),'utf8');
const workerSource=fs.readFileSync(path.join(root,'engine/market-strategy-worker.js'),'utf8');
function revision(content,prefix){
 const start=content.indexOf(prefix);
 return start<0?null:content.slice(start+prefix.length).match(/^[a-zA-Z0-9_.-]+/)?.[0]||null;
}
const pageRef=revision(page,'engine/daily-market.js?rev=');
const workerRef=revision(workerSource,'./daily-market.js?rev=');
const entryRef=revision(page,'new Worker(\'engine/market-strategy-worker.js?rev=');
assert(pageRef&&workerRef&&entryRef,'market modules must use explicit cache revisions');
assert(page.includes('낭만강호 통합 시뮬레이터 v1.5.1'),
 'website version must remain v1.5.1 unless explicitly changed');
assert.equal(pageRef,workerRef,'page and Worker must use the same RNG revision');
assert.equal(pageRef,entryRef,'Worker entrypoint must share the RNG cache revision');
// User-facing 20:00->05:00 example. When the imported save still has
// enough paid attempts, two draws can happen on the same evening and the
// 05:00 reset is a bookkeeping event only. If the allowance is exhausted,
// moving the second draw backward must be rejected, not merely relabeled.
const eveningNow=morningTime('21:50');
const nextReset=eveningNow+(7*3600+10*60); // 21:50 -> 05:00
const nextMorning=nextReset+3*3600; // -> 08:00
const synthById=new Map(catalog.shops.guishi.map(row=>[row.id,row]));
function eveningSave(fresh){
 return {RandShop:{Time:eveningNow,Fresh:fresh,Lucky:0,Buy:60,
  Counts:[],Items:[]},Rnds:{Sds:{guishishop:1}}};
}
function eveningDelayedPlan(save,buyAtMorning){
 const raw=api.replayKoreanClientEvents(save,catalog,[
  {kind:'paid',at:eveningNow},
  {kind:'daily-reset',at:nextReset},
  {kind:'paid',at:nextReset},
  {kind:'open',at:nextMorning}
 ],{slots:6});
 const [one,,two,auto]=raw.events;
 const targetIds=buyAtMorning?auto.items:two.items;
 const chosen=targetIds.find(id=>!one.items.includes(id)&&
  (!buyAtMorning||!two.items.includes(id)));
 assert(chosen,'synthetic fixture must have a unique target');
 const shelf=ids=>ids.map(id=>synthById.get(id));
 const steps=[
  {kind:'paid',time:eveningNow,index:save.RandShop.Fresh+1,
   phase:api.paidRefreshPhase(eveningNow),rareHit:one.rare,
   items:shelf(one.items),acquired:0,totalAcquired:0},
  {kind:'reset',time:nextReset,acquired:0,totalAcquired:0},
  {kind:'paid',time:nextReset,index:1,
   phase:api.paidRefreshPhase(nextReset),rareHit:two.rare,
   items:shelf(two.items),acquired:buyAtMorning?0:1,
   totalAcquired:buyAtMorning?0:1}
 ];
 if(buyAtMorning)steps.push({kind:'auto',time:nextMorning,
  items:shelf(auto.items),acquired:1,totalAcquired:1});
 return {target:chosen,plan:{mode:'fastest',found:true,
  when:buyAtMorning?nextMorning:nextReset,
  paid:2,cost:40,required:1,acquired:1,steps}};
}
for(const buyAtMorning of [true,false]){
 const plenty=eveningSave(0);
 const input=eveningDelayedPlan(plenty,buyAtMorning);
 const planning=api.predict(plenty,catalog,eveningNow,{slots:6});
 const verified=planning.auditStrategy(input.plan,{target:input.target,quantity:1,vip:0});
 assert(verified.nativeReplayChecked,'the original split plan must replay');
 const compacted=planning.compactStrategy(verified,{target:input.target,quantity:1,vip:0});
 assert(compacted.nativeReplayChecked,'the compact plan must replay natively');
 assert.deepEqual(compacted.steps.filter(x=>x.kind==='paid').map(x=>x.time),
  [eveningNow,eveningNow],
  'sufficient saved quota must combine the two paid draws at 21:50');
 assert.deepEqual(compacted.steps.filter(x=>x.kind==='paid').map(x=>x.index),
  [1,2],'the combined draws must use the correct remaining-quota indices');
 assert.equal(compacted.when,buyAtMorning?nextMorning:eveningNow,
  'an early purchase must advance the completion timestamp');
 if(!buyAtMorning)assert(!compacted.steps.some(x=>x.kind==='reset'),
  'a completed route must not keep an irrelevant future reset');
 const limited=eveningSave(2); // VIP 0: three attempts, already used two.
 const limitedInput=eveningDelayedPlan(limited,buyAtMorning);
 const limitedState=api.predict(limited,catalog,eveningNow,{slots:6});
 const limitedOriginal=limitedState.auditStrategy(limitedInput.plan,{
  target:limitedInput.target,quantity:1,vip:0});
 assert(limitedOriginal.nativeReplayChecked);
 const limitedOutput=limitedState.compactStrategy(limitedOriginal,{
  target:limitedInput.target,quantity:1,vip:0});
 assert(limitedOutput.nativeReplayChecked);
 assert.deepEqual(limitedOutput.steps.filter(x=>x.kind==='paid').map(x=>x.time),
  [eveningNow,nextReset],
  'insufficient saved quota must keep one draw after 05:00');
 assert.deepEqual(limitedOutput.steps.filter(x=>x.kind==='paid').map(x=>x.index),
  [3,1],'paid index must respect the imported save and 05:00 reset');
}
const groupStart=page.indexOf('  const steps=(result.steps||[])');
const groupEnd=page.indexOf('  const renderRows=',groupStart);
assert(groupStart>=0&&groupEnd>groupStart);
const groupUI=new Function('result',page.slice(groupStart,groupEnd)+'return grouped.map(x=>({label:action(x),acquired:x.acquired,time:x.time}));');
const draws=groupUI({steps:[
 {kind:'paid',time:eveningNow,index:1,acquired:0},
 {kind:'paid',time:eveningNow,index:2,acquired:1},
 {kind:'paid',time:eveningNow,index:3,acquired:0},
 {kind:'reset',time:nextReset},
 {kind:'paid',time:nextReset,index:1,acquired:0},
 {kind:'auto',time:nextMorning,acquired:1}
]});
assert.deepEqual(draws.map(x=>x.label),['원보 1~2회차 (2회)','원보 3회차','원보 1회차','무료 1회차']);
assert.equal(draws[0].acquired,1,'group must preserve intermediate purchase');
assert.equal(draws[2].time,nextReset,'group must not cross quota reset');
// Interactive preview: paid allowance must reset at 05:00 after advancing
// to the next 08:00 free refresh; the future 60-step preview cannot change
// the currently available allowance. All fixtures are synthetic.
const timelineStart=page.indexOf('function marketSimulatedTimeline(');
const timelineEnd=page.indexOf('function dailyMarketView()',timelineStart);
assert(timelineStart>=0&&timelineEnd>timelineStart);
const timelineScript=page.slice(timelineStart,timelineEnd)+
 '\nreturn marketSimulatedTimeline(context,0,60);';
const timelineFn=new Function('window','marketSimActions','context',timelineScript);
const timelineNow=morningTime('21:50');
const nextFive=timelineNow+7*3600+10*60;
const nextEight=nextFive+3*3600;
const syntheticFull={
 RandShop:{Time:timelineNow,Fresh:3,Lucky:0,Buy:60,Counts:[],Items:[]},
 Rnds:{Sds:{guishishop:12345}}
};
const fullState=api.predict(syntheticFull,catalog,timelineNow,{slots:6});
const fullContext={state:fullState,anchor:timelineNow,sourceSave:syntheticFull};
const simulate=actions=>timelineFn(sandbox.window,actions,fullContext);
const beforeAdvance=simulate([]);
assert.equal(beforeAdvance.paidLeft,0,'paid allowance exhausted before 05:00');
const afterAdvance=simulate(['auto']);
assert.equal(afterAdvance.paidLeft,3,'08:00 free refresh should reset VIP 0 quota at 05:00');
assert.equal(afterAdvance.autoCount,1);
assert.equal(afterAdvance.time,nextEight);
const afterPaid=simulate(['auto','paid']);
assert.equal(afterPaid.paidLeft,2,'newly refreshed allowance must decrease after paid draw');
assert.equal(afterPaid.paidCount,1);
const independentPaid=api.replayKoreanClientEvents(syntheticFull,catalog,[
 {kind:'daily-reset',at:nextFive},
 {kind:'open',at:nextEight},
 {kind:'paid',at:nextEight}
],{slots:6});
assert.deepEqual(Array.from(afterPaid.items,x=>x.id),Array.from(independentPaid.items));
const afterEvening=simulate(['auto','paid','auto']);
assert.equal(afterEvening.paidLeft,2,'20:00 free refresh must not reset 05:00 quota');
assert.equal(afterEvening.autoCount,2);
assert.equal(afterEvening.canResetAtFive,true,
 '05:00 reset must be available immediately after the 20:00 free shelf');
const afterEveningPaid=simulate(['auto','paid','auto','paid']);
assert.equal(afterEveningPaid.canResetAtFive,true,
 '05:00 reset must remain available after paid redraws on the 20:00 shelf');
assert.equal(afterEveningPaid.paidLeft,1);
const beforeManualFive=Array.from(afterEveningPaid.items,x=>x.id);
const manuallyReset=simulate(['auto','paid','auto','paid','reset']);
assert.equal(manuallyReset.canResetAtFive,false,
 '05:00 reset must be disabled after advancing to the 05:00 boundary');
assert.equal(manuallyReset.paidLeft,3,
 'manual 05:00 transition must restore the full VIP 0 paid allowance');
assert.deepEqual(Array.from(manuallyReset.items,x=>x.id),beforeManualFive,
 '05:00 quota reset must not change the current paid-redraw shelf');
assert.equal(manuallyReset.time,api.nextHalfDay(afterEveningPaid.time)-3*3600,
 'manual transition must stop at 05:00, not jump to 08:00');
const afterManualEight=simulate(['auto','paid','auto','paid','reset','auto']);
assert.equal(afterManualEight.time,manuallyReset.time+3*3600,
 'next free refresh from the manual reset must advance to 08:00');
assert.equal(afterManualEight.canResetAtFive,false);
assert.equal(afterManualEight.paidLeft,3);
const resetFromCurrent=simulate(['reset']);
assert.equal(resetFromCurrent.time,nextFive,
 'a saved current 20:00–04:59 shelf may also advance to the next 05:00');
assert.equal(resetFromCurrent.canResetAtFive,false);
assert.deepEqual(Array.from(resetFromCurrent.items,x=>x.id),
 Array.from(fullState.today,x=>x.id),
 'the 05:00 reset must not alter the saved current shelf');
const directMorning=simulate(['reset','auto']);
assert.equal(directMorning.time,nextEight,
 'after resetting current evening shelf, the next free refresh is 08:00');
const sixty=simulate(Array(60).fill('auto'));
assert.equal(sixty.autoCount,60,'30 days of free redraws must be supported');
assert.equal(sixty.preview.length,60,'60 more upcoming redraws must be previewable');
assert.equal(sixty.paidLeft,3,'previewed future resets must not affect cursor allowance');
const allActions=simulate(Array(61).fill('auto'));
assert.equal(allActions.autoCount,60,'interactive free redraws cap at 60');
assert(page.includes('[3,6,9,12,30,60].map(x=>'),
 'free-refresh forecast range must offer 30 and 60 entries');
console.log('PASS synthetic market RNG, stale-save safeguards, and aligned cache keys');

const limitedRows=catalog.shops.guishi.filter(x=>Number.isSafeInteger(x.stock)&&x.stock>0&&!x.serverP);
let capChecks=0;
for(const item of limitedRows)for(const count of [item.stock-1,item.stock,item.stock+1])for(const shape of [
 [{One:item.id,Two:count}],{[item.id]:count},{[item.id]:{Value:count}},
 {0:{One:item.id,Two:{Value:count}}},[{ID:{Value:item.id},Count:{Value:count}}]
]){
 const sv={...fixture,RandShop:{...fixture.RandShop,Counts:shape,Items:[]}};
 const state=api.predict(sv,catalog,now,{slots:6});
 assert.equal(state.available.some(x=>x.id===item.id),count<item.stock);
 assert.equal(state.soldOut.some(x=>x.id===item.id),count>=item.stock);
 if(count>=item.stock){
  assert(!state.getPaid(3,{vip:0}).some(r=>r.items.some(x=>x.id===item.id)));
  assert(!state.timed(3).some(r=>r.items.some(x=>x.id===item.id)));
 }
 capChecks++;
}
assert.equal(Object.keys(api.countsMap([{One:225,Two:-1}])).length,0);
console.log('PASS: '+capChecks+' purchase-cap boundaries and collection encodings');

{

const {KeyRng,draw,prepareDrawPool}=api.__test;
const weightPool=Array.from({length:19},(_,i)=>({id:i+1,weight:i+1,weightGold:20-i,rare:i%4===0?1:0}));
const preparedPool=prepareDrawPool(weightPool);
let weightCases=0;
for(let trial=1;trial<=80;trial++)for(const slots of [3,4,5,6])for(const paid of [false,true])for(const rare of [false,true]){
 const direct=new KeyRng({guishishop:trial}),cached=direct.clone();
 assert.deepEqual(Array.from(draw(cached,weightPool,paid,rare,slots,preparedPool),x=>x.id),Array.from(draw(direct,weightPool,paid,rare,slots),x=>x.id));
 assert.equal(cached.seeds.guishishop,direct.seeds.guishishop);weightCases++;
}
console.log('PASS: '+weightCases+' prepared weight draw/stream comparisons');

}

{
const {KeyRng,draw,prepareDrawPool}=api.__test;
let weightedCases=0;
for(const count of [3,6,27,101])for(const type of [0,1,2]){
 const pool=Array.from({length:count},(_,i)=>({id:i+1,rare:i%7===0?1:0,weight:type===1?0:type===2&&i%13===0?-1:(i*19)%53+1,weightGold:type===1?0:type===2&&i%13===0?-1:(i*29)%79+1}));
 const prepared=prepareDrawPool(pool);
 for(let k=1;k<=25;k++)for(const gold of [false,true])for(const rare of [false,true])for(const slots of [3,6]){
  const a=new KeyRng({guishishop:k*31731+1}),b=a.clone();
  assert.deepEqual(Array.from(draw(a,pool,gold,rare,slots),x=>x.id),Array.from(draw(b,pool,gold,rare,slots,prepared),x=>x.id));
  assert.equal(a.seeds.guishishop,b.seeds.guishishop);weightedCases++;
 }
}
assert.equal(weightedCases,2400);
console.log('PASS: '+weightedCases+' cumulative weight binary/linear draw parity, zero/negative fallback');
}

{
 // Explicit saved server activation windows, including inclusive endAt.
 const first=api.nextHalfDay(now),times=Array.from({length:5},(_,i)=>first+i*43200);
 const rows=Array.from({length:16},(_,i)=>({id:300+i,weight:i===0?10000:10,weightGold:i===0?10000:10,rare:i===1?1:0,stock:null,serverP:i===0?'synthetic_window':null}));
 const source={shops:{guishi:rows}};
 let checks=0;
 for(const slots of [3,6])for(const start of [now,times[0],times[1]])for(const end of [times[1]-1,times[1],times[2]]){
  const save={...fixture,RandShop:{...fixture.RandShop,Items:[]},ServerVar:[{name:'synthetic_window',val:1,beginAt:start,endAt:end}]};
  const state=api.predict(save,source,now,{slots});
  for(const paidSteps of [0,2]){
   const events=[...Array.from({length:paidSteps},()=>({kind:'paid',at:now})),...times.map(at=>({kind:'open',at}))];
   const native=api.replayKoreanClientEvents(save,source,events,{slots}).events.slice(paidSteps);
   const predicted=state.timed(times.length,{paidSteps,vip:0});
   for(let i=0;i<times.length;i++){
    assert.deepEqual(Array.from(predicted[i].items,x=>x.id),Array.from(native[i].items));
    if(times[i]<start||times[i]>end)assert(!native[i].items.includes(300));
    checks++;
   }
   if(!paidSteps){
    const targets=rows.map(x=>x.id);
    const hits=state.findTargets(targets,times.length,{mode:'timed-only',vip:0});
    for(const id of targets){
     const expected=native.find(e=>e.items.includes(id));
     assert.equal(hits.find(e=>e.item.id===id)?.when,expected?.at);
     if(id===300)continue; // current candidate UI does not select inactive products
     const plan=state.searchStrategy([id],{mode:'free',quantity:1,vip:0,periods:times.length});
     assert.equal(plan.found,!!expected);
     if(expected){
      assert.equal(plan.when,expected.at);
      assert.equal(state.auditStrategy(plan,{target:id,quantity:1,vip:0}).nativeReplayChecked,true);
     }
     checks++;
    }
   }
  }
 }
 console.log('PASS: '+checks+' market activation-window draw/target/strategy comparisons');
}

{
 // Missing or malformed Fresh must not grant an invented paid quota.
 let checks=0;
 for(const fresh of [undefined,null,'',NaN,-1])for(const slots of [3,6])for(const vip of [0,5]){
  const sv={...fixture,RandShop:{...fixture.RandShop,Fresh:fresh}};
  const state=api.predict(sv,catalog,now,{slots});
  assert.equal(state.paidAllowance(vip).known,false);
  assert.equal(state.getPaid(1,{vip}).length,0);
  const baseline=api.predict({...sv,RandShop:{...sv.RandShop,Fresh:0}},catalog,now,{slots});
  const target=baseline.getPaid(1,{vip})[0].items[0].id;
  const reset=(Math.floor((now+14400)/86400)+1)*86400-14400;
  for(const p of [state.findFeasibleStrategy([target],{vip,periods:2,quantity:1}),state.searchStrategy([target],{vip,mode:'fastest',periods:2,maxStates:5000,quantity:1})]){
   assert(!p.steps?.some(x=>x.kind==='paid'&&x.time<reset));
   if(p.found)assert.equal(state.auditStrategy(p,{target,quantity:1,vip}).nativeReplayChecked,true);
   checks++;
  }
 }
 assert.equal(checks,40);
 console.log('PASS: 40 unknown paid quota planning and native replay cases');
}

{
 // The feasible-policy memo must be an exact replay cache, not a shortcut
 // that changes the RNG stream, lucky threshold, candidate order or stock.
 const code=fs.readFileSync(path.join(root,'engine/daily-market.js'),'utf8');
 const needle='if(policyDrawCount<8192)';
 assert.equal(code.split(needle).length,2,'policy memo cap hook');
 const instrument=s=>s.replace('function draw(rng,pool,gold,rare,slots,prepared=null){',
  'function draw(rng,pool,gold,rare,slots,prepared=null){ root.__drawCalls=(root.__drawCalls||0)+1;');
 const load=s=>{const ctx={window:{}};vm.createContext(ctx);vm.runInContext(instrument(s),ctx);return ctx.window;};
 const direct=load(code.replace(needle,'if(false)')),memoized=load(code);
 let checked=0,replays=0;
 for(let i=0;i<18;i++){
  const anchor=1800000000+i*11321;
  const rows=Array.from({length:25},(_,j)=>({id:j+1,item:j+1,name:'합성상품'+j,
   weight:j===24?1:10+j%4,weightGold:j===24?2:8+j%5,rare:j%5===0?1:0,
   stock:j===24?9:undefined,price:100,money:1,
   ...(j===15?{serverP:'synthetic_policy_switch'}:{})}));
  const src={shops:{guishi:rows}};
  // Deterministically generate an artificial RNG input, not an account fixture.
  const artificial=100001+i*12347;
  const save={UploadTime:anchor,VIP:i%6,
   ServerVar:[{name:'synthetic_policy_switch',val:1,beginAt:anchor+43200,endAt:anchor+172800}],
   RandShop:{Time:anchor-10,Buy:i%2?100:0,Fresh:i%3,Lucky:(i%4)*16.666666666666668,
    Items:i%3===0?[{ID:25,Buyed:i%2}]:[],Counts:{25:i%3}},
   Rnds:{Sds:{guishishop:artificial}}};
  const opts={quantity:[1,3,6][i%3],vip:i%6,periods:[8,18,30][i%3]};
  const a=direct.NangmanMarket.predict(save,src,anchor),b=memoized.NangmanMarket.predict(save,src,anchor);
  const before=a.findFeasibleStrategy([25],opts),after=b.findFeasibleStrategy([25],opts);
  assert.equal(JSON.stringify(after),JSON.stringify(before),'policy memo parity '+i);
  checked++;
  if(after.found){
   const audited=b.auditStrategy(after,{...opts,target:25});
   const directAudit=a.auditStrategy(before,{...opts,target:25});
   assert.equal(JSON.stringify(audited),JSON.stringify(directAudit));
   assert.equal(audited.nativeReplayChecked,true);
   replays++;
  }
 }
 assert.equal(checked,18);assert.equal(replays,18);
 assert(memoized.__drawCalls<direct.__drawCalls,'shared policy prefixes must reduce draw calls');
 console.log('PASS: '+checked+' market policy memo parity and '+replays+' native replays; draw calls '+direct.__drawCalls+' -> '+memoized.__drawCalls);
}

{
 // Long impossible goals exercise the 8192-entry cap and cache recycling.
 // Zero-weight nonrare target is deliberately unreachable in this catalog.
 const code=fs.readFileSync(path.join(root,'engine/daily-market.js'),'utf8');
 const needle='if(policyDrawCount<8192)';
 const load=s=>{
  const ctx={window:{drawCalls:0,peakMemo:0,recycles:0}};vm.createContext(ctx);
  s=s.replace('function draw(rng,pool,gold,rare,slots,prepared=null){',
    'function draw(rng,pool,gold,rare,slots,prepared=null){ root.drawCalls++;')
   .replace('policyDrawCount++;','policyDrawCount++;root.peakMemo=Math.max(root.peakMemo,policyDrawCount);')
   .replace('policyDraws=new WeakMap();policyDrawCount=0;}','policyDraws=new WeakMap();policyDrawCount=0;root.recycles++;}');
  vm.runInContext(s,ctx);return ctx.window;
 };
 const direct=load(code.replace(needle,'if(false)')),memoized=load(code);
 const anchor=1800000000,rows=Array.from({length:30},(_,i)=>({id:i+1,
  weight:i===29?0:10+i%4,weightGold:i===29?0:10+i%5,
  rare:i%7===0&&i!==29?1:0,stock:i===29?2:null,price:50,money:1}));
 const src={shops:{guishi:rows}},save={UploadTime:anchor,
  RandShop:{Time:anchor,Buy:60,Fresh:0,Lucky:0,Items:[],Counts:{}},
  Rnds:{Sds:{guishishop:137}}};
 for(const periods of [120,240]){
  const opts={quantity:2,vip:5,periods};
  const a=direct.NangmanMarket.predict(save,src,anchor).findFeasibleStrategy([30],opts);
  const b=memoized.NangmanMarket.predict(save,src,anchor).findFeasibleStrategy([30],opts);
  assert.equal(a.found,false);assert.equal(b.policiesChecked,96);
  assert.equal(JSON.stringify(a),JSON.stringify(b));
 }
 assert.equal(memoized.peakMemo,8192);
 assert(memoized.recycles>0);
 assert(memoized.drawCalls<direct.drawCalls);
 console.log('PASS: bounded policy cache saturation/recycle; draw calls '+direct.drawCalls+' -> '+memoized.drawCalls);
}
