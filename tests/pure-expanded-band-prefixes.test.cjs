'use strict';
const assert=require('node:assert/strict'),{run}=require('../engine/pure-expanded-relay-stage.js');
const ids=[1,2,3,4],talents=Object.fromEntries(ids.map(id=>[id,{pinzhi:4}])),state={zizhi:153};
const route=(p,slots=ids,verified=true)=>({pills:p,washes:p,exchanges:0,native_verified:verified,actions:[{kind:'wash_to',wash_no:p,pills_after:p}],final_slots:slots.map(id=>({id,locked:false}))});
const low=route(3200,[1,2,9]),high=route(6000,[1,2,3,9]),invalid=route(300,[1],false);
function make(request={},success=true){const calls=[],published=[];return {calls,published,options:{request:{search_mode:'expanded',desired_ids:ids,horizon:4500,...request},talents,getState:()=>state,guard:{canonicalJson:JSON.stringify},getAvailableTalents:()=>[],timeBudgetMs:120000,
 graphSearch:async o=>{calls.push({bound:o.initialBest,prefixes:o.prefixCandidates||[]});return {routes:[],diagnostics:{}};},search:async o=>{if(o.initialBest===6144){o.onMilestoneCandidate(low);o.onMilestoneCandidate(low);o.onMilestoneCandidate(high);o.onMilestoneCandidate(invalid);return {routes:success?[route(6100)]:[]};}return {routes:[]};},onVerifiedCandidate:rs=>published.push(...rs)}};}
(async()=>{
 let a=make(),r=await run(a.options);assert.equal(r.routes[0].pills,6100);assert.equal(a.calls.length,4);assert.equal(a.calls[2].bound,5337);assert.deepEqual(a.calls[2].prefixes,[low]);assert.equal(r.diagnostics.costBands[1].reusedPrefixes,1);assert.ok(a.published.every(x=>x.pills===6100));
 a=make({},false);r=await run(a.options);assert.equal(a.calls[2].bound,Infinity);assert.deepEqual(a.calls[2].prefixes,[]);assert.equal(r.routes.length,0);
 a=make({relay_reuse_band_prefixes:false});r=await run(a.options);assert.deepEqual(a.calls[2].prefixes,[]);assert.equal(r.routes[0].pills,6100);
 console.log('PASS successful first band reuses only affordable verified in-run prefixes for refinement; fallback remains independent; partials never published');
})().catch(e=>{console.error(e.stack);process.exitCode=1});
