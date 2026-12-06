'use strict';
/** Internal synthetic test only: no save, seed or account material. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root={setTimeout,clearTimeout};root.self=root;
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../engine/yysim-expanded-chain-search.js'),'utf8'),root);
const cp=x=>JSON.parse(JSON.stringify(x));
const initial={zizhi:154,total_wash:0,total_pills:0,bag_pills:10000,
 has_bag_pills:true,str_gift:0,con_gift:0,talents:[
 {id:271,locked:true},{id:272,locked:true},{id:250,locked:true},{id:263,locked:false}]};
let state=cp(initial);
const talents=Object.fromEntries([271,272,250,263,204].map(id=>
 [id,{name:'synthetic-'+id,pinzhi:id===204?3:4,type:1}]));
(async()=>{
 const r=await root.YYWashExpandedChain.run({desiredIds:[271,272,250,204],
  talents,getState:()=>cp(state),setState:s=>(state=cp(s),true),
  doWash:()=>{state.total_wash++;state.total_pills+=3;return {performed:1}},
  exchangeTalent:i=>{
   if(state.talents[i]?.id!==263)return {error:'ineligible'};
   state.talents.splice(i,1);state.talents.push({id:204,locked:false});
   return {success:true};
  },
  guard:{canonicalJson:JSON.stringify},horizon:30,nodeLimit:200,
  initialBest:0,topN:3,timeBudgetMs:4000});
 assert.ok(r.routes.length,'zero-cost terminal closure was pruned');
 assert.equal(r.routes[0].pills,0);
 assert.equal(r.routes[0].exchanges,1);
 assert.equal(r.routes[0].native_verified,true);
 assert.deepEqual(cp(state),initial,'native initial state must be restored');
 console.log('PASS: zero-pill terminal exchange, exact-cost incumbent and full replay');
})().catch(e=>{console.error(e);process.exitCode=1});