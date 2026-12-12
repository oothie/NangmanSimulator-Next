'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require('node:path').resolve(__dirname,
 '../vendor/awash/web/shared/awash-mixed-forward.js'),'utf8');
const talentIds=[101,201];
function adapter(){
 return {
  start:{state:{talents:[1,2],time:0}},
  wash(state,locked){
   const time=state.time+1;
   // An early low-grade lock hides the second talent in this synthetic
   // branch. Deferring the first goal exposes a valid same-state finish.
   const next=time===1?[101,2]:time===2&&!locked.includes(101)?[101,201]:
    [101,3];
   return {state:{talents:next,time},cost:3};
  }
 };
}
const runtime={
 WashSearchV2:{
  createRuleAdapter:adapter,
  replay(raw,targets,steps){
   let state=adapter().start.state,washes=0,pills=0;
   const trace=[];
   for(const step of steps){
    for(let i=0;i<step.count;i++){
     const result=adapter().wash(state,step.keepIds||[]);
     state=result.state;pills+=result.cost;washes++;
    }
    trace.push({talents:state.talents.map(id=>({id,locked:false}))});
   }
   return {ok:targets.every(id=>state.talents.includes(id)),
    pills,washes,trace,finalTalents:state.talents};
  }
 }
};
const sandbox={self:runtime};
vm.runInNewContext(source,sandbox,{filename:'awash-mixed-forward.js'});
const result=runtime.NangmanMixedForward.forward({},talentIds,
 {budget:100,mixedHorizon:3});
assert.ok(result);
assert.equal(result.route.pills,6);
assert.equal(result.route.washes,2);
assert.equal(result.metrics.deferredTarget,101);
assert.deepEqual(Array.from(result.route.finalTalents),[101,201]);
assert.ok(result.metrics.forwardPoliciesTried>=2);
console.log('PASS: mixed-grade alternative-lock original replay, minimal synthetic case');

assert.equal(result.metrics.forwardPrefixWashesReused,1,'the deferred policy must reuse the shared initial roll');
assert.equal(runtime.NangmanMixedForward.forward({},talentIds,{budget:5,mixedHorizon:3}),null,'a complete but over-budget result is not feasible');
// No-goal-lock divergence: all policies follow the same history, so repeat
// runs cannot improve the answer. This should invoke only the baseline.
let noGoalCalls=0;
const noGoalRuntime={WashSearchV2:{createRuleAdapter:()=>({start:{state:{talents:[1,2],time:0}},wash(state){noGoalCalls++;return {state:{talents:[1,2],time:state.time+1},cost:1};}}),replay(){throw Error('no result to replay')}}};
vm.runInNewContext(source,{self:noGoalRuntime});
assert.equal(noGoalRuntime.NangmanMixedForward.forward({},talentIds,{budget:100,mixedHorizon:50}),null);
assert.equal(noGoalCalls,50);
console.log('PASS: shared-prefix reuse, exact material cap, no-divergence skip');
