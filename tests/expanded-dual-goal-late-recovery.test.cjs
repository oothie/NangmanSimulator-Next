/* Synthetic chain test: two target losses, native exchange, two later
 * wash-and-lock recoveries. No real character, save, account, or RNG seed.
 */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root={};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../engine/yysim-expanded-chain-search.js'),'utf8'),
 {self:root,setTimeout,clearTimeout,Date});
const cp=x=>JSON.parse(JSON.stringify(x));
(async()=>{
 const initial={zizhi:154,str_gift:0,con_gift:0,total_wash:0,total_pills:0,
  has_bag_pills:true,bag_pills:100000,
  talents:[101,102,103,300].map(id=>({id,locked:false}))};
 let state=cp(initial);
 const talents={
  101:{name:'first',pinzhi:4,type:1},
  102:{name:'second',pinzhi:4,type:2},
  103:{name:'third',pinzhi:4,type:3},
  104:{name:'fourth',pinzhi:3,type:4},
  105:{name:'temporary 1',pinzhi:2,type:5},
  106:{name:'temporary 2',pinzhi:2,type:6},
  300:{name:'purple carrier',pinzhi:4,type:7}
 };
 const locked=id=>state.talents.some(t=>t.id===id&&t.locked);
 const replacement=(a,b)=>{
  const t=state.talents.find(t=>t.id===a&&!t.locked);
  if(t)t.id=b;
 };
 const result=await root.YYWashExpandedChain.run({
  desiredIds:[101,102,103,104],talents,
  getState:()=>cp(state),setState:s=>(state=cp(s),true),
  doWash:()=>{
   const w=++state.total_wash;state.total_pills+=4;
   if(w===200&&locked(101)){
    replacement(102,105);
    replacement(103,106);
   }
   if(w>=201&&locked(101)&&locked(103))replacement(105,102);
   if(w>=202&&locked(101)&&locked(102)&&locked(103))replacement(106,104);
   return {ok:true};
  },
  exchangeTalent:index=>{
   if(state.total_wash!==200||state.talents[index]?.id!==300||
      !state.talents.some(t=>t.id===105))return {error:'native refused'};
   state.talents.splice(index,1);
   state.talents.push({id:103,locked:false});
   return {success:true};
  },
  guard:{canonicalJson:JSON.stringify},horizon:300,nodeLimit:3400,
  timeBudgetMs:15000,initialBest:3421
 });
 assert.deepEqual(state,initial,'native state must be restored exactly');
 console.log('DUAL_RECOVERY_DIAGNOSTICS',JSON.stringify(result.diagnostics));
 assert.ok(result.routes.length,'multi-step recovery must be replayable');
 const route=result.routes[0];
 assert.equal(route.native_verified,true);
 assert.equal(route.washes,202);
 assert.equal(route.pills,808);
 assert.ok(route.actions.some(a=>a.kind==='exchange'&&a.from_id===300&&
  a.to_id===103&&a.wash_no===200));
 assert.ok(route.actions.some(a=>a.kind==='lock'&&a.talent_id===103));
 assert.ok(route.actions.some(a=>a.kind==='lock'&&a.talent_id===102));
 assert.ok(route.actions.every(a=>!('_goalSwapRecovery' in a)));
 assert.ok(result.diagnostics.recoveryFrontierExpanded>0);
 assert.ok(result.diagnostics.lateRecoveryScans>0);
 console.log('PASS: synthetic dual-goal loss, native exchange, lock and wash recovery');
})().catch(e=>{console.error(e);process.exitCode=1});
