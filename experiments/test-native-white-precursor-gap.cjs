/* Synthetic event-gap regression: no save, seed or personal data. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx={setTimeout,clearTimeout};ctx.self=ctx;
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../engine/yysim-expanded-chain-search.js'),'utf8'),ctx);
const cp=x=>JSON.parse(JSON.stringify(x));
const initial={zizhi:153,total_wash:0,total_pills:0,str_gift:0,con_gift:0,
 bag_pills:100000,has_bag_pills:true,talents:[
  {id:11,locked:true},{id:12,locked:true}
 ]};
let state=cp(initial);
const talents={10:{name:'white-precursor',pinzhi:1,type:5},
 20:{name:'purple-exchange-carrier',pinzhi:4,type:5},
 11:{name:'filler-a',pinzhi:1,type:11},12:{name:'filler-b',pinzhi:1,type:12},
 13:{name:'filler-c',pinzhi:1,type:13},
 204:{name:'goal-blue',pinzhi:3,type:99}};
(async()=>{
 const result=await ctx.YYWashExpandedChain.run({
  desiredIds:[204],talents,horizon:65,nodeLimit:1200,
  initialBest:250,timeBudgetMs:10000,topN:3,
  getState:()=>cp(state),setState:s=>(state=cp(s),true),
  doWash:()=>{
   const locked=state.talents.filter(t=>t.locked);
   const w=state.total_wash+1,draw=locked.some(t=>t.id===10)&&w===47?
    [20,11,12]:w===27?[10,11,12]:[11,12,13];
   const present=new Set(locked.map(t=>t.id));
   state.talents=locked.concat(draw.filter(id=>!present.has(id))
    .map(id=>({id,locked:false}))).slice(0,state.zizhi-150);
   state.total_wash=w;state.total_pills+=locked.length?5:3;
   return {success:true};
  },
  exchangeTalent:index=>{
   if(state.talents[index]?.id!==20||
      !state.talents.some(t=>t.id===10&&t.locked))
    return {error:'missing source-native precursor'};
   state.talents.splice(index,1);state.talents.push({id:204,locked:false});
   return {success:true};
  },
  guard:{canonicalJson:JSON.stringify}
 });
 assert.ok(result.diagnostics.sampledWhitePrecursors>0,
  'white precursor source event was never sampled');
 assert.ok(result.routes.length,'rare white precursor must lead to complete native route '+JSON.stringify(result.diagnostics));
 const found=result.routes[0];
 assert.ok(found.actions.some(a=>a.kind==='lock'&&a.talent_id===10));
 assert.ok(found.actions.some(a=>a.kind==='exchange'&&a.to_id===204));
 assert.equal(found.washes,47,'must retain the later 20-wash exchange window');
 assert.equal(found.native_verified,true);
 assert.deepEqual(cp(state),initial,'entire initial locked save restored');
 console.log('PASS: rare white precursor -> later native purple exchange -> blue goal',
  {pills:found.pills,washes:found.washes,precursors:result.diagnostics.sampledWhitePrecursors});
})().catch(error=>{console.error(error);process.exitCode=1});
