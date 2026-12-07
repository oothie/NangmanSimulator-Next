/* Independent expanded-only native replay tests. Synthetic states only. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root={setTimeout,clearTimeout};vm.runInNewContext(fs.readFileSync(path.join(__dirname,
 '../engine/yysim-expanded-shenmai-branches.js'),'utf8'),root);
const create=root.YYWashExpandedShenmaiBranches.create;
const copy=x=>JSON.parse(JSON.stringify(x));
const talents=Object.fromEntries([248,249,250,266,271,272].map(id=>[id,{name:'T'+id}]));
function setup(ids,opts={}){
 const initial={zizhi:154,total_wash:0,total_pills:0,
  talents:ids.map(id=>({id,locked:false}))};let state=copy(initial);
 let calls=0;
 const api=create({talents,
  getState:()=>copy(state),
  setState:x=>(state=copy(x),true),
  doWash:()=>{
   state.total_wash++;
   state.total_pills+=opts.washCost||5;
   return {talents:copy(state.talents)};
  },
  exchangeTalent:index=>{
   calls++;
   if(opts.rejectIndex===index)return {success:false};
   state.talents.splice(index,1);
   state.talents.push({id:state.talents.some(t=>t.id===272)?266:272,locked:false});
   return {success:true};
  },
  guard:{canonicalJson:x=>JSON.stringify(x)}
 });
 return {api,initial,get:()=>copy(state),calls:()=>calls};
}
(async()=>{
 const pair=setup([271,272,249,250]);
 const sourcePair={washes:0,pills:0,exchanges:1,actions:[
  {kind:'exchange',wash_no:0,from_id:250,to_id:266},
  {kind:'keep',wash_no:0,talent_id:249}]};
 let r=await pair.api.run({desiredIds:[271,272,250,266],sourceRoutes:[sourcePair]});
 assert.equal(r.verified,1);
 assert.deepEqual(copy(r.routes[0].final_slots.map(t=>t.id)),[271,272,250,266]);
 assert.equal(r.routes[0].actions[0].from_id,249);
 assert.equal(r.routes[0].actions[1].talent_id,250);
 assert.deepEqual(pair.get(),pair.initial);
 const triple=setup([271,248,249,250]);
 const sourceTriple={washes:0,pills:0,exchanges:2,actions:[
  {kind:'exchange',wash_no:0,from_id:250,to_id:272},
  {kind:'exchange',wash_no:0,from_id:249,to_id:266},
  {kind:'keep',wash_no:0,talent_id:248}]};
 r=await triple.api.run({desiredIds:[271,272,250,266],sourceRoutes:[sourceTriple]});
 assert.ok(r.verified>=1);
 assert.ok(r.routes.some(x=>x.shenmaiBranchCount>=1));
 assert.ok(r.routes.every(x=>x.final_slots.some(t=>t.id===250)));
 assert.deepEqual(triple.get(),triple.initial);
 // Other two choices, 248 and 249, are also eligible source-family goals.
 const triple248=setup([271,248,249,250]);
 r=await triple248.api.run({desiredIds:[271,272,248,266],sourceRoutes:[sourceTriple]});
 assert.ok(r.verified>=1);
 assert.deepEqual(triple248.get(),triple248.initial);
 // Pair 248 + 249: keep 九阴 by exchanging 玄阳 instead.
 const pair248249=setup([271,272,248,249]);
 const src248249={washes:0,pills:0,exchanges:1,actions:[
  {kind:'exchange',wash_no:0,from_id:249,to_id:266},
  {kind:'keep',talent_id:248} // intentionally missing wash_no
 ]};
 r=await pair248249.api.run({desiredIds:[271,272,249,266],
  sourceRoutes:[src248249]});
 assert.equal(r.verified,1);
 assert.deepEqual(copy(r.routes[0].final_slots.map(t=>t.id)),[271,272,249,266]);
 assert.deepEqual(pair248249.get(),pair248249.initial);
 // Pair 248 + 250: exchange 九阴 to retain 混元.
 const pair248250=setup([271,272,248,250]);
 r=await pair248250.api.run({desiredIds:[271,272,248,266],
  sourceRoutes:[{washes:0,pills:0,exchanges:1,actions:[
   {kind:'exchange',from_id:248,to_id:266}
  ]}]});
 assert.equal(r.verified,1);
 assert.deepEqual(copy(r.routes[0].final_slots.map(t=>t.id)),[271,272,248,266]);
 assert.deepEqual(pair248250.get(),pair248250.initial);
 // Inconsistent pill totals must never certify a replay.
 const invalid=setup([271,272,249,250]);
 r=await invalid.api.run({desiredIds:[271,272,250,266],
  sourceRoutes:[{...sourcePair,pills:100}]});
 assert.equal(r.verified,0);
 assert.deepEqual(invalid.get(),invalid.initial);
 // A legitimate native exchange refusal must drop invalid choices.
 const denied=setup([271,272,249,250],{rejectIndex:2});
 r=await denied.api.run({desiredIds:[271,272,250,266],
  sourceRoutes:[sourcePair]});
 assert.equal(r.verified,0);
 assert.deepEqual(denied.get(),denied.initial);
 // Wash counts and cost must match native event replay, not copied estimates.
 const wash=setup([271,272,249,250],{washCost:5});
 r=await wash.api.run({desiredIds:[271,272,250,266],
  sourceRoutes:[{...sourcePair,washes:2,pills:10,
    actions:[{kind:'wash_to',wash_no:2}, ...sourcePair.actions.map(a=>({...a,wash_no:2}))]}]});
 assert.equal(r.verified,1);
 assert.equal(r.routes[0].pills,10);
 assert.equal(r.routes[0].washes,2);
 assert.deepEqual(wash.get(),wash.initial);
 console.log('expanded three-shenmai native alternatives: all assertions passed');
})().catch(e=>{console.error(e);process.exitCode=1});
