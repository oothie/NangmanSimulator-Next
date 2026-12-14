'use strict';
const assert=require('node:assert/strict'),{run,firstCostBand}=require('../engine/pure-expanded-relay-stage.js');
const ids=[1,2,3,4],talents=Object.fromEntries(ids.map(id=>[id,{pinzhi:4}]));
const state={zizhi:153},route=(p)=>({pills:p,washes:p,exchanges:0,native_verified:true,actions:[{kind:'wash_to',wash_no:p}],final_slots:ids.map(id=>({id,locked:false}))});
const make=(fn,request={})=>({request:{search_mode:'expanded',desired_ids:ids,relay_graph_policy:'bridge-collision-macro',horizon:4500,...request},talents,getState:()=>state,guard:{canonicalJson:JSON.stringify},getAvailableTalents:()=>[],timeBudgetMs:120000,graphSearch:async opts=>({routes:[],diagnostics:{skipped:'source-parity-failed'}}),search:async opts=>fn(opts)});
(async()=>{
 assert.equal(firstCostBand(state,4500),6144);assert.equal(firstCostBand({zizhi:154},4500),8192);assert.equal(firstCostBand({zizhi:150},4500),6144);
 let caps=[];const r=await run(make(o=>{caps.push(o.initialBest);return {routes:[route(o.initialBest===6144?6100:5200)],scanned:1,diagnostics:{}}}));assert.deepEqual(caps,[6144,5337]);assert.equal(r.routes[0].pills,5200);assert.equal(r.scanned,2);assert.equal(r.diagnostics.costBands.length,2);
 caps=[];const fallback=await run(make(o=>{caps.push(o.initialBest);return {routes:Number.isFinite(o.initialBest)?[]:[route(9000)]};}));assert.deepEqual(caps,[6144,Infinity]);assert.equal(fallback.routes[0].pills,9000);
 caps=[];const incumbent=await run({...make(o=>{caps.push(o.initialBest);return {routes:o.initialBest===6144?[]:[route(7600)]};}),existingRoutes:[route(8000)]});assert.deepEqual(caps,[6144,8000]);assert.equal(incumbent.routes[0].pills,7600);
 caps=[];await run(make(o=>{caps.push(o.initialBest);return {routes:[route(25)]};},{initial_best:30}));assert.deepEqual(caps,[30]);
 caps=[];const retain=await run(make(o=>{caps.push(o.initialBest);return {routes:o.initialBest===6144?[route(6100)]:[route(9500)]};}));assert.equal(retain.routes[0].pills,6100);assert.equal(retain.routes.length,1);
 caps=[];await run(make(o=>{caps.push(o.initialBest);return {routes:[route(9000)]};},{relay_cost_bands:false}));assert.deepEqual(caps,[Infinity]);
 console.log('PASS default cost ladder, stricter incumbent, unbounded fallback, verified incumbent retention, explicit low bound and opt-out');
})().catch(e=>{console.error(e.stack);process.exitCode=1});
