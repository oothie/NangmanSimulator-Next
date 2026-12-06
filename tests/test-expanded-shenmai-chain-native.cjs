/* Expanded-only chain regression: actual appended replacement, all three
 * shenmai alternatives, locked conflicts, and full native route replay.
 * Pure synthetic adapter. No actual save or RNG is embedded.
 */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),
 path=require('node:path'),vm=require('node:vm');
const self={};self.self=self;vm.runInNewContext(fs.readFileSync(path.join(__dirname,
 '../engine/yysim-expanded-chain-search.js'),'utf8'),self);
const clone=x=>JSON.parse(JSON.stringify(x));
async function test(ids,lockAll,goals,exchangeFrom){
 const start={zizhi:154,total_wash:0,total_pills:0,bag_pills:99999,
  has_bag_pills:true,talents:ids.map(id=>({id,locked:lockAll}))};
 let current=clone(start);
 const out=await self.YYWashExpandedChain.run({desiredIds:goals,
  talents:Object.fromEntries([248,249,250,266,271,272].map(id=>
   [id,{name:'T'+id,pinzhi:4}])),
  getState:()=>clone(current),setState:state=>(current=clone(state),true),
  doWash:()=>null,getConflicts:()=>[],
  exchangeTalent:index=>{
   if(current.talents[index]?.id!==exchangeFrom)return {success:false};
   current.talents.splice(index,1);
   current.talents.push({id:266,locked:false});
   return {success:true};
  },
  guard:{canonicalJson:state=>JSON.stringify(state)},
  horizon:20,nodeLimit:200,topN:4
 });
 assert.ok(out.routes.length>0,'must discover at least one valid exchange');
 assert.deepEqual(JSON.parse(JSON.stringify(out.routes[0].final_slots.map(t=>t.id))),goals);
 assert.equal(out.routes[0].native_verified,true);
 console.log('synthetic chain actions',JSON.stringify(out.routes[0].actions));
 assert.ok(out.routes[0].actions.some(a=>a.kind==='exchange'&&
  Number(a.to_id)===266),'new replacement must be read at appended index');
 assert.deepEqual(current,start,'original state must be restored');
}
(async()=>{
 await test([271,272,249,250],false,[271,272,250,266],249);
 await test([271,272,249,250],true,[271,272,250,266],249);
 await test([271,248,249,250],true,[271,248,250,266],249);
 console.log('expanded chain all-shenmai exchange regression passed');
})().catch(e=>{console.error(e);process.exitCode=1});
