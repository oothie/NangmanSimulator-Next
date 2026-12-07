'use strict';
// Synthetic only: no real character, save, seed, or login data.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const code=fs.readFileSync(require('node:path').join(__dirname,'../engine/yysim-expanded-chain-search.js'),'utf8');
const ctx={self:{},console,setTimeout,clearTimeout,Date,Map,Set};
vm.runInNewContext(code,ctx);
const run=ctx.self.YYWashExpandedChain.run;
const copy=x=>JSON.parse(JSON.stringify(x));
async function scenario(purpleOnly){
 const initial={zizhi:153,str_gift:0,con_gift:0,total_wash:0,total_pills:0,
  has_bag_pills:true,bag_pills:100000,
  talents:[{id:101,locked:true},{id:102,locked:false},{id:900,locked:false}]};
 let s=copy(initial);
 const getState=()=>copy(s),setState=x=>(s=copy(x),true);
 const doWash=()=>{
  s.total_wash++;s.total_pills+=4;
  const locked=s.talents.filter(t=>t.locked).map(t=>t.id);
  const filler=s.talents.find(t=>!t.locked&&t.id>=900);
  if(filler)filler.id=locked.includes(101)&&locked.includes(102)?103:
   (filler.id===900?901:900);
  return {ok:true};
 };
 const talents={101:{pinzhi:4,name:'A'},102:{pinzhi:4,name:'B'},
  103:{pinzhi:purpleOnly?4:2,name:'C'},
  900:{pinzhi:1,name:'W'},901:{pinzhi:1,name:'W2'}};
 const result=await run({desiredIds:[101,102,103],talents,getState,setState,doWash,
  exchangeTalent:()=>({error:'unavailable'}),guard:{canonicalJson:JSON.stringify},
  horizon:100,nodeLimit:200,timeBudgetMs:3000,initialBest:1000});
 assert.deepEqual(s,initial,'native state must be restored');
 assert.ok(result.routes.length>0,'expected a replayable synthetic route');
 assert.equal(result.routes[0].native_verified,true);
 assert.equal(result.routes[0].pills,4);
 assert.equal(result.routes[0].washes,1);
 if(purpleOnly){
  assert.equal(result.diagnostics.method,'expanded-native-event-chain');
  assert.equal(result.diagnostics.initialReleaseBranches,0);
 }else{
  assert.equal(result.diagnostics.initialReleaseBranches,1);
  assert.ok(result.diagnostics.bulkGoalLockBranches>0);
  assert.ok(result.diagnostics.bulkReleaseBranches>0);
  assert.ok(result.routes[0].actions.some(a=>a.kind==='unlock'&&a.talent_id===101));
 }
}
(async()=>{
 await scenario(false);
 await scenario(true);
 console.log('PASS: colored initial unlock, bulk locking, replay, pure purple isolation');
})().catch(e=>{console.error(e);process.exitCode=1});
