/* Synthetic only. A long worker horizon must not spend all transient
 * goal-swap native probes on early frequent events. No personal save,
 * account, seed, or private character state is embedded.
 */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../engine/yysim-expanded-chain-search.js'),'utf8');
const root={};vm.runInNewContext(source,{self:root,setTimeout,clearTimeout,Date});
const copy=x=>JSON.parse(JSON.stringify(x));
(async()=>{
 const initial={zizhi:154,str_gift:0,con_gift:0,total_wash:0,total_pills:0,
  has_bag_pills:true,bag_pills:100000,
  talents:[101,102,103,300].map(id=>({id,locked:false}))};
 let state=copy(initial);
 const lateWash=663;
 const talents={101:{pinzhi:4,type:1,name:'A'},
  102:{pinzhi:4,type:2,name:'B'},103:{pinzhi:4,type:3,name:'C'},
  104:{pinzhi:3,type:4,name:'D'},105:{pinzhi:2,type:5,name:'temporary'},
  300:{pinzhi:4,type:6,name:'native carrier'}};
 const locked=id=>state.talents.some(t=>t.id===id&&t.locked);
 const result=await root.YYWashExpandedChain.run({
  desiredIds:[101,102,103,104],talents,
  getState:()=>copy(state),setState:x=>(state=copy(x),true),
  doWash:()=>{
   const w=++state.total_wash;state.total_pills+=4;
   // Frequent early goal loss/recovery deliberately spends probe quota.
   if(w>=20&&w<=460&&w%20===0){
    const t=state.talents.find(x=>x.id===103&&!x.locked);
    if(t)t.id=105;
   }
   if(w>=21&&w<=461&&w%20===1){
    const t=state.talents.find(x=>x.id===105&&!x.locked);
    if(t)t.id=103;
   }
   if(w===lateWash&&locked(101)&&locked(102)){
    const t=state.talents.find(x=>x.id===103&&!x.locked);
    if(t)t.id=105;
   }
   if(w>=lateWash+1&&locked(101)&&locked(102)&&locked(103)){
    const t=state.talents.find(x=>x.id===105&&!x.locked);
    if(t)t.id=104;
   }
   return {ok:true};
  },
  exchangeTalent:index=>{
   if(state.total_wash!==lateWash||state.talents[index]?.id!==300||
      !state.talents.some(t=>t.id===105))
    return {error:'native refuses'};
   state.talents.splice(index,1);
   state.talents.push({id:103,locked:false});
   return {success:true};
  },
  guard:{canonicalJson:JSON.stringify},horizon:2400,nodeLimit:850,
  timeBudgetMs:6500,initialBest:3421
 });
 assert.deepEqual(state,initial,'source WASM state must be fully restored');
 assert.ok(result.routes.length>0,'late native recovery must survive quota');
 assert.equal(result.routes[0].pills,2656);
 assert.equal(result.routes[0].washes,664);
 assert.equal(result.routes[0].native_verified,true);
 assert.ok(result.diagnostics.goalSwapNativeProbes>12,
  'later time bands must have reserved exchange-call capacity');
 assert.ok(result.diagnostics.goalSwapNativeHits>0);
 assert.ok(result.diagnostics.recoveryFrontierExpanded>0);
 assert.ok(result.routes[0].actions.every(a=>!('_goalSwapRecovery' in a)));
 assert.ok(result.routes[0].actions.some(a=>a.kind==='exchange'&&
  a.from_id===300&&a.to_id===103&&a.wash_no===lateWash));
 console.log('PASS: late goal swap at native wash 663, independent replay, clean export');
})().catch(error=>{console.error(error);process.exitCode=1});
