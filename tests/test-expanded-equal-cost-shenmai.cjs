/* Regression: an equal-cost state must not be discarded before a
 * zero-pill shenmai exchange. A synthetic native WASM adapter is used;
 * no user save or RNG material is embedded.
 */
'use strict';
const assert=require('node:assert/strict');
const deep=(a,b)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)));
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx={};ctx.self=ctx;ctx.setTimeout=setTimeout;ctx.clearTimeout=clearTimeout;
vm.runInNewContext(fs.readFileSync(path.join(__dirname,
 '../engine/yysim-expanded-chain-search.js'),'utf8'),ctx);
const clone=x=>JSON.parse(JSON.stringify(x));
const initial={zizhi:154,total_wash:0,total_pills:0,
 bag_pills:1000,has_bag_pills:true,
 talents:[271,272,249,250].map(id=>({id,locked:false}))};
let current=clone(initial);
(async()=>{
 const result=await ctx.YYWashExpandedChain.run({
  desiredIds:[271,272,250,266],
  talents:Object.fromEntries([248,249,250,266,271,272]
   .map(id=>[id,{pinzhi:4,name:'T'+id}])),
  getState:()=>clone(current),
  setState:state=>(current=clone(state),true),
  doWash:()=>{
   current.total_pills+=5;
   current.total_wash++;
   return {success:true};
  },
  exchangeTalent:index=>{
   if(current.total_wash<1||current.talents[index]?.id!==249)
    return {success:false};
   current.talents.splice(index,1);
   current.talents.push({id:266,locked:false});
   return {success:true};
  },
  getConflicts:()=>[],
  guard:{canonicalJson:state=>JSON.stringify(state)},
  horizon:20,nodeLimit:300,topN:5,initialBest:5
 });
 assert.ok(result.routes.length>0,
  'exact-cost candidate must survive until cost-free exchange');
 assert.equal(result.routes[0].pills,5);
 assert.equal(result.routes[0].washes,1);
 assert.equal(result.routes[0].native_verified,true);
 deep(result.routes[0].final_slots.map(t=>t.id),
  [271,272,250,266]);
 deep(current,initial);
 console.log('expanded equal-cost shenmai native route regression passed');
})().catch(e=>{console.error(e);process.exitCode=1});
