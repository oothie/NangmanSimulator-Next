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
// Four-goal synthetic milestone: the last goal is not available until
// native wash 180 while the first three goals are locked simultaneously.
// This verifies long lookahead, independent replay and state restoration.
async function lateFourthGoal(){
 const initial={zizhi:154,str_gift:0,con_gift:0,total_wash:0,total_pills:0,
  has_bag_pills:true,bag_pills:100000,
  talents:[101,102,103,900].map(id=>({id,locked:false}))};
 let s=copy(initial);
 const talents={101:{pinzhi:4,name:'A'},102:{pinzhi:4,name:'B'},
  103:{pinzhi:4,name:'C'},104:{pinzhi:2,name:'D'},
  900:{pinzhi:1,name:'W'}};
 const result=await run({desiredIds:[101,102,103,104],talents,
  getState:()=>copy(s),setState:x=>(s=copy(x),true),
  doWash:()=>{
   s.total_wash++;s.total_pills+=4;
   if(s.talents.slice(0,3).every(t=>t.locked)&&s.total_wash>=180)
    s.talents[3].id=104;
   return {ok:true};
  },
  exchangeTalent:()=>({error:'unavailable'}),
  guard:{canonicalJson:JSON.stringify},horizon:220,nodeLimit:250,
  timeBudgetMs:4000,initialBest:900});
 assert.deepEqual(s,initial,'late milestone must restore source state');
 assert.ok(result.routes.length>0,'late fourth goal must be discovered');
 assert.equal(result.routes[0].native_verified,true);
 assert.equal(result.routes[0].washes,180);
 assert.equal(result.routes[0].pills,720);
 assert.ok(result.diagnostics.lateMilestoneScans>0);
 assert.ok(result.diagnostics.milestoneFrontierExpanded>0,
  'late three-goal milestone must receive reserved frontier expansions');
}

// An old goal disappears when a new target appears; the engine must
// switch lock masks and reacquire the old goal in a later native wash.
async function recoverSwappedGoal(){
 const initial={zizhi:154,str_gift:0,con_gift:0,total_wash:0,total_pills:0,
  has_bag_pills:true,bag_pills:100000,
  talents:[101,102,103,900].map(id=>({id,locked:false}))};
 let s=copy(initial);
 const talents={101:{pinzhi:4,name:'A'},102:{pinzhi:4,name:'B'},
  103:{pinzhi:4,name:'C'},104:{pinzhi:2,name:'D'},
  900:{pinzhi:1,name:'W'}};
 const locked=id=>s.talents.some(t=>t.id===id&&t.locked);
 const result=await run({desiredIds:[101,102,103,104],talents,
  getState:()=>copy(s),setState:x=>(s=copy(x),true),
  doWash:()=>{
   s.total_wash++;s.total_pills+=4;
   if(locked(101)&&locked(102)&&locked(104)){
    const w=s.talents.find(t=>t.id===900&&!t.locked);
    if(w)w.id=103;
   }else if(locked(101)&&locked(102)){
    const c=s.talents.find(t=>t.id===103&&!t.locked);
    if(c)c.id=104;
   }
   return {ok:true};
  },
  exchangeTalent:()=>({error:'unavailable'}),
  guard:{canonicalJson:JSON.stringify},horizon:30,nodeLimit:400,
  timeBudgetMs:4000,initialBest:150});
 assert.deepEqual(s,initial,'goal swap must restore source state');
 assert.ok(result.routes.length,'lost goal must be reacquired');
 assert.equal(result.routes[0].native_verified,true);
 assert.equal(result.routes[0].washes,2);
 assert.equal(result.routes[0].pills,8);
 assert.ok(result.routes[0].actions.some(a=>a.kind==='unlock'&&a.talent_id===103));
 assert.ok(result.diagnostics.sampledGoalSwapTransitions>0,
  'goal-mask transition checkpoint must survive quota limits');
}

// Single native-purple carrier with no same-family duplicate: metadata
// heuristics must not exclude an actual native-valid exchange. This is
// deliberately synthetic; no private save, seed or player ID is present.
async function solitaryPurpleExchange(){
 const initial={zizhi:154,str_gift:0,con_gift:0,total_wash:0,total_pills:0,
  has_bag_pills:true,bag_pills:10000,
  talents:[101,102,300,900].map(id=>({id,locked:false}))};
 let s=copy(initial),nativeAttempts=0;
 const talents={101:{name:'A',pinzhi:4,type:1},
  102:{name:'B',pinzhi:4,type:2},
  103:{name:'C',pinzhi:3,type:3},
  300:{name:'solitary source',pinzhi:4,type:4},
  900:{name:'white',pinzhi:1,type:5}};
 const result=await run({desiredIds:[101,102,103],talents,
  getState:()=>copy(s),setState:x=>(s=copy(x),true),
  doWash:()=>{s.total_wash++;s.total_pills+=4;return {ok:true}},
  exchangeTalent:index=>{
   nativeAttempts++;
   if(s.talents[index]?.id!==300)return {error:'native refusal'};
   s.talents.splice(index,1);
   s.talents.push({id:103,locked:false});
   return {success:true};
  },
  guard:{canonicalJson:JSON.stringify},horizon:100,nodeLimit:200,
  timeBudgetMs:2500,initialBest:500});
 assert.deepEqual(s,initial,'solitary native carrier test must restore state');
 assert.ok(nativeAttempts>0,'real native exchange must be probed');
 assert.ok(result.routes.length,'single purple carrier must not be pruned');
 assert.equal(result.routes[0].pills,0);
 assert.equal(result.routes[0].washes,0);
 assert.equal(result.routes[0].native_verified,true);
 assert.ok(result.routes[0].actions.some(a=>a.kind==='exchange'&&
  a.from_id===300&&a.to_id===103));
}

// An unchanged, solitary native carrier requires its first legal exchange
// only at wash 135. A 96-wash probe + rare-talent-only event sampler misses
// this completely. The bounded long exchange probe must find and replay it.
async function lateNativeCarrierExchange(delay){
 const initial={zizhi:154,str_gift:0,con_gift:0,total_wash:0,total_pills:0,
  has_bag_pills:true,bag_pills:100000,
  talents:[101,102,103,300].map(id=>({id,locked:false}))};
 let s=copy(initial);
 const talents={101:{name:'A',pinzhi:4,type:1},
  102:{name:'B',pinzhi:4,type:2},
  103:{name:'C',pinzhi:4,type:3},
  104:{name:'D',pinzhi:3,type:4},
  300:{name:'solitary purple carrier',pinzhi:4,type:5}};
 const result=await run({desiredIds:[101,102,103,104],talents,
  getState:()=>copy(s),setState:x=>(s=copy(x),true),
  doWash:()=>{s.total_wash++;s.total_pills+=4;return {ok:true}},
  exchangeTalent:index=>{
   if(s.talents[index]?.id!==300||s.total_wash<delay)
    return {error:'native not ready'};
   s.talents.splice(index,1);s.talents.push({id:104,locked:false});
   return {success:true};
  },
  guard:{canonicalJson:JSON.stringify},
  horizon:Math.max(240,delay+20),nodeLimit:500,timeBudgetMs:4000,
  initialBest:Math.max(1000,4*delay+100)});
 assert.deepEqual(s,initial,'late native exchange must restore state');
 assert.ok(result.routes.length,'long native exchange checkpoint must survive');
 assert.equal(result.routes[0].washes,delay);
 assert.equal(result.routes[0].pills,4*delay);
 assert.equal(result.routes[0].native_verified,true);
 assert.ok(result.diagnostics.lateExchangeScans>0);
 assert.ok(result.diagnostics.fallbackExchangeAttempts>0);
 assert.ok(result.diagnostics.fallbackExchangeTransitions>0);
 assert.ok(result.routes[0].actions.some(a=>a.kind==='exchange'&&
  a.from_id===300&&a.to_id===104));
}

// A transient new goal replaces one of three held goals. The original
// native exchange at the SAME wash can reacquire the lost goal. Exercise
// the event checkpoint instead of hard-coding any real character route.
async function exchangeAtGoalSwap(){
 const initial={zizhi:154,str_gift:0,con_gift:0,total_wash:0,total_pills:0,
  has_bag_pills:true,bag_pills:100000,
  talents:[101,102,103,300].map(id=>({id,locked:false}))};
 let s=copy(initial);
 const talents={101:{pinzhi:4,type:1,name:'A'},
  102:{pinzhi:4,type:2,name:'B'},103:{pinzhi:4,type:3,name:'C'},
  104:{pinzhi:3,type:4,name:'D'},300:{pinzhi:4,type:5,name:'carrier'}};
 const result=await run({desiredIds:[101,102,103,104],talents,
  getState:()=>copy(s),setState:x=>(s=copy(x),true),
  doWash:()=>{
   s.total_wash++;s.total_pills+=4;
   if(s.total_wash===2&&s.talents.some(t=>t.id===101&&t.locked)&&
      s.talents.some(t=>t.id===102&&t.locked)){
    const old=s.talents.find(t=>t.id===103&&!t.locked);
    if(old)old.id=104;
   }
   return {ok:true};
  },
  exchangeTalent:index=>{
   if(s.total_wash!==2||s.talents[index]?.id!==300||
      !s.talents.some(t=>t.id===104))return {error:'not eligible'};
   s.talents.splice(index,1);
   s.talents.push({id:103,locked:false});return {success:true};
  },
  guard:{canonicalJson:JSON.stringify},
  horizon:20,nodeLimit:700,timeBudgetMs:4000,initialBest:200});
 assert.deepEqual(s,initial,'goal swap replay must restore native state');
 assert.ok(result.routes.length,'native exchange at goal swap must be found');
 assert.equal(result.routes[0].pills,8);
 assert.equal(result.routes[0].washes,2);
 assert.equal(result.routes[0].native_verified,true);
 assert.ok(result.diagnostics.goalSwapNativeProbes>0);
 assert.ok(result.diagnostics.goalSwapNativeHits>0);
 assert.ok(result.routes[0].actions.some(a=>a.kind==='exchange'&&
  a.from_id===300&&a.to_id===103&&a.wash_no===2));
}

// Late goal-swap recovery requires two different operations across
// native wash 300 -> 301: exchange a transient purple carrier, lock the
// recovered goal, then wash to reacquire the fourth goal. No real RNG,
// save, personal data or fixed game character is embedded.
async function longGoalSwapRecoveryFrontier(){
 const initial={zizhi:154,str_gift:0,con_gift:0,total_wash:0,total_pills:0,
  has_bag_pills:true,bag_pills:100000,
  talents:[101,102,103,300].map(id=>({id,locked:false}))};
 let s=copy(initial),swapWash=300;
 const talents={101:{name:'A',pinzhi:4,type:1},
  102:{name:'B',pinzhi:4,type:2},
  103:{name:'C',pinzhi:4,type:3},
  104:{name:'D',pinzhi:3,type:4},
  105:{name:'intermediate',pinzhi:2,type:5},
  300:{name:'carrier',pinzhi:4,type:6}};
 const held=id=>s.talents.some(t=>t.id===id&&t.locked);
 const result=await run({desiredIds:[101,102,103,104],talents,
  getState:()=>copy(s),setState:x=>(s=copy(x),true),
  doWash:()=>{
   s.total_wash++;s.total_pills+=4;
   if(s.total_wash===swapWash&&held(101)&&held(102)){
    const old=s.talents.find(t=>t.id===103&&!t.locked);
    if(old)old.id=105;
   }
   if(s.total_wash>=swapWash+1&&held(101)&&held(102)&&held(103)){
    const old=s.talents.find(t=>t.id===105&&!t.locked);
    if(old)old.id=104;
   }
   return {ok:true};
  },
  exchangeTalent:index=>{
   if(s.total_wash!==swapWash||s.talents[index]?.id!==300||
      !s.talents.some(t=>t.id===105))return {error:'native refusal'};
   s.talents.splice(index,1);
   s.talents.push({id:103,locked:false});
   return {success:true};
  },
  guard:{canonicalJson:JSON.stringify},horizon:330,nodeLimit:360,
  timeBudgetMs:6000,initialBest:1500});
 assert.deepEqual(s,initial,'late recovery must restore source WASM');
 assert.ok(result.routes.length,'bounded frontier must complete recovery');
 assert.equal(result.routes[0].pills,1204);
 assert.equal(result.routes[0].washes,301);
 assert.equal(result.routes[0].native_verified,true);
 assert.ok(result.diagnostics.goalSwapNativeHits>0);
 assert.ok(result.diagnostics.recoveryFrontierExpanded>0);
 assert.ok(result.routes[0].actions.every(a=>!('_goalSwapRecovery' in a)),
  'internal frontier hint must never leak into verified exports');
 assert.ok(result.routes[0].actions.some(a=>a.kind==='exchange'&&
  a.from_id===300&&a.to_id===103&&a.wash_no===300));
}

(async()=>{
 await scenario(false);
 await scenario(true);
 await lateFourthGoal();
 await recoverSwappedGoal();
 await solitaryPurpleExchange();
 await lateNativeCarrierExchange(135);
 await lateNativeCarrierExchange(191);
 await exchangeAtGoalSwap();
 await longGoalSwapRecoveryFrontier();
 console.log('PASS: colored initial unlock, bulk locking, replay, pure purple isolation');
})().catch(e=>{console.error(e);process.exitCode=1});
