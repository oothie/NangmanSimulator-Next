/* Regression: a real-save pill count below a valid planned route cost
 * must not prevent extended WASM replay; temporary stock is discarded.
 * No real save, credentials, or RNG values are included.
 */
'use strict';
const assert=require('node:assert/strict');
const deep=(a,b)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),JSON.parse(JSON.stringify(b)));
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const self={setTimeout,clearTimeout};self.self=self;
vm.runInNewContext(fs.readFileSync(path.join(__dirname,
 '../engine/yysim-expanded-shenmai-branches.js'),'utf8'),self);
const clone=x=>JSON.parse(JSON.stringify(x));
const initial={zizhi:154,total_wash:12,total_pills:50,
 bag_pills:0,has_bag_pills:true,
 talents:[271,272,249,250].map(id=>({id,locked:false}))};
const names=Object.fromEntries([248,249,250,266,271,272].map(id=>
 [id,{name:'T'+id,pinzhi:4}]));
let current=clone(initial);
const api=self.YYWashExpandedShenmaiBranches.create({
 talents:names,
 getState:()=>clone(current),
 setState:state=>(current=clone(state),true),
 doWash:()=>{
  if(current.bag_pills<5)return null;
  current.bag_pills-=5;
  current.total_wash++;
  current.total_pills+=5;
  return {talents:clone(current.talents)};
 },
 exchangeTalent:index=>{
  current.talents.splice(index,1);
  current.talents.push({id:266,locked:false});
  return {success:true};
 },
 guard:{canonicalJson:value=>JSON.stringify(value)}
});
(async()=>{
 const source={pills:10,washes:2,exchanges:1,actions:[
  {kind:'wash_to',wash_no:2},
  {kind:'exchange',wash_no:2,from_id:250,to_id:266},
 ]};
 const result=await api.run({desiredIds:[271,272,250,266],
  sourceRoutes:[source]});
 assert.equal(result.verified,1);
 assert.equal(result.routes[0].pills,10);
 assert.equal(result.routes[0].washes,2);
 deep(result.routes[0].final_slots.map(t=>t.id),
  [271,272,250,266]);
 deep(current,initial,'entire original state restored');
 console.log('expanded shenmai virtual inventory regression passed');
})().catch(e=>{console.error(e);process.exitCode=1});
