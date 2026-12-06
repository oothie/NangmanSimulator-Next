'use strict';
// Synthetic source state only; no save, seed, role ID or personal data.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root={setTimeout,clearTimeout};root.self=root;
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../engine/yysim-expanded-chain-search.js'),'utf8'),root);
const cp=x=>JSON.parse(JSON.stringify(x));
const initial={zizhi:153,total_wash:0,total_pills:0,bag_pills:1000,
 has_bag_pills:true,str_gift:0,con_gift:0,
 talents:[{id:271,locked:true},{id:272,locked:true}]};
let state=cp(initial);
const originalLocks=initial.talents.filter(t=>t.locked).map(t=>t.id);
const grade={271:4,272:4,204:3,250:4};
const talents=Object.fromEntries(Object.entries(grade).map(([id,pinzhi])=>
 [id,{name:'synthetic-'+id,pinzhi,type:Number(id)}]));
(async()=>{
 const result=await root.YYWashExpandedChain.run({
  desiredIds:[204],talents,horizon:6,nodeLimit:300,topN:3,
  getState:()=>cp(state),setState:s=>(state=cp(s),true),
  doWash:()=>{
   const kept=state.talents.filter(t=>t.locked);
   state.total_wash++;
   state.total_pills+=kept.length?7:3;
   // If the initial saved locks are not released, the goal is unavailable.
   state.talents=kept.length?
    [...kept,{id:250,locked:false}]:
    [{id:204,locked:false},{id:271,locked:false},{id:272,locked:false}];
   return {success:true};
  },
  exchangeTalent:()=>({error:'no exchange in this fixture'}),
  guard:{canonicalJson:JSON.stringify},
  initialBest:3,timeBudgetMs:2000
 });
 assert.ok(result.routes.length,'route from fully unlocked source must be found');
 const route=result.routes[0];
 assert.equal(route.pills,3);
 assert.equal(route.native_verified,true);
 assert.deepEqual(cp(route.actions.filter(a=>a.kind==='unlock').map(a=>a.talent_id)),originalLocks);
 assert.ok(route.actions.slice(0,originalLocks.length).every(a=>a.kind==='unlock'&&a.wash_no===0));
 assert.equal(result.diagnostics.initialReleaseBranches,1);
 assert.deepEqual(state,initial,'original save locks must be restored exactly');
 console.log('PASS: all saved target locks released before WASM mixed wash; full replay & restore');
})().catch(e=>{console.error(e);process.exitCode=1});