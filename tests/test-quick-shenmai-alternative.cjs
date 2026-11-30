/* node tests/test-quick-shenmai-alternative.cjs
 * Regression: same native exchange draw can keep either shenmai when
 * the slot currently contains both 249 and 250.
 * Synthetic state only; no real save / seed / account information.
 */
'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const content=fs.readFileSync(path.join(__dirname,'../engine/yysim-shenmai-alternative.js'),'utf8');
const root={};
vm.runInNewContext(content,root);
const copy=x=>JSON.parse(JSON.stringify(x));
const initial={zizhi:154,total_wash:0,total_pills:0,
 talents:[271,272,249,250].map(id=>({id,locked:false}))};
const talents=Object.fromEntries([249,250,266,271,272].map(id=>[id,{name:'T'+id}]));
const source={washes:0,pills:0,pad:0,exchanges:1,
 actions:[{kind:'exchange',wash_no:0,from_id:250,to_id:266},
  {kind:'keep',wash_no:0,talent_id:249}]};
let state=copy(initial),failExchange=false;
const api=root.YYWashShenmaiAlternative.create({
 talents,getState:()=>copy(state),setState:s=>(state=copy(s),true),
 doWash:()=>{throw Error('unexpected wash')},
 exchangeTalent:index=>{
  if(failExchange)return {success:false};
  state.talents.splice(index,1);
  state.talents.push({id:266,locked:false});
  return {success:true};
 }
});
(async()=>{
 let out=await api.run({desiredIds:[271,272,250,266],sourceRoutes:[source]});
 assert.equal(out.verified,1);
 assert.equal(out.routes[0].actions[0].from_id,249);
 assert.equal(out.routes[0].actions[1].talent_id,250);
 assert.deepEqual(out.routes[0].final_slots.map(t=>t.id),[271,272,250,266]);
 assert.equal(out.routes[0].final_slots[2].locked,true);
 assert.equal(out.routes[0].optimal,false);
 assert.equal(out.routes[0].steps.length,0);
 assert.deepEqual(state,initial);
 failExchange=true;
 out=await api.run({desiredIds:[271,272,250,266],sourceRoutes:[source]});
 assert.equal(out.verified,0);
 assert.deepEqual(state,initial);
 failExchange=false;
 out=await api.run({desiredIds:[271,272,249,266],sourceRoutes:[source]});
 assert.equal(out.verified,0); // no opposite switch requested
 // Reverse goal: retain 249 by exchanging 250 in an otherwise
 // symmetrical native route that originally retained 250.
 state=copy(initial);
 const reverse={...source,actions:[
  {kind:'exchange',wash_no:0,from_id:249,to_id:266},
  {kind:'keep',wash_no:0,talent_id:250}
 ]};
 out=await api.run({desiredIds:[271,272,249,266],sourceRoutes:[reverse]});
 assert.equal(out.verified,1);
 assert.deepEqual(out.routes[0].final_slots.map(t=>t.id),[271,272,249,266]);
 assert.equal(out.routes[0].actions[0].from_id,250);
 assert.deepEqual(state,initial);
 console.log('quick shenmai alternative: 14 assertions passed');
})().catch(error=>{console.error(error);process.exitCode=1});
