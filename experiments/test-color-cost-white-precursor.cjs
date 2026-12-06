/* Synthetic mixed colored-cost search: sparse white conflict precursor.
   No save, seed or user-specific wash schedule. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),
 path=require('node:path');
const context={setTimeout,clearTimeout};context.self=context;
vm.runInNewContext(fs.readFileSync(path.join(__dirname,
 '../engine/yysim-color-only-search.js'),'utf8'),context);
const cp=x=>JSON.parse(JSON.stringify(x));
const start={zizhi:153,total_wash:0,total_pills:0,str_gift:0,con_gift:0,
 bag_pills:10000,has_bag_pills:true,talents:[{id:11,locked:false},{id:12,locked:false}]};
let live=cp(start);
const catalog={
 10:{name:'white-conflict',pinzhi:1,type:180},
 263:{name:'purple-carrier',pinzhi:4,type:180},
 272:{name:'purple-goal',pinzhi:4,type:272},
 204:{name:'blue-goal',pinzhi:3,type:204},
 11:{name:'filler11',pinzhi:1,type:11},
 12:{name:'filler12',pinzhi:1,type:12},
 13:{name:'filler13',pinzhi:1,type:13}
};
(async()=>{
 const result=await context.YYWashColorOnly.run({
  desiredIds:[272,204],allowMixed:true,expandedPolicies:true,deepSearch:true,
  horizon:160,nodeLimit:650,timeBudgetMs:7000,initialBest:1000,
  talents:catalog,
  getState:()=>cp(live),setState:s=>(live=cp(s),true),
  doWash:()=>{
   const locks=live.talents.filter(t=>t.locked),k=locks.length,w=live.total_wash+1;
   let draw=[11,12,13];
   if(!locks.length&&w===73)draw=[10,11,12];
   if(locks.some(t=>t.id===10)&&w===104)draw=[263,11,12];
   if(locks.some(t=>t.id===272)&&w===139)draw=[204,11,12];
   const seen=new Set(locks.map(t=>t.id));
   live.talents=locks.concat(draw.filter(x=>!seen.has(x))
    .map(id=>({id,locked:false}))).slice(0,live.zizhi-150);
   live.total_wash=w;live.total_pills+=k?3+2*k-1:3;
   return {success:true};
  },
  exchangeTalent:i=>{
   if(live.talents[i]?.id!==263||!live.talents.some(t=>t.id===10&&t.locked))
    return {error:'native exchange ineligible'};
   live.talents.splice(i,1);live.talents.push({id:272,locked:false});
   return {success:true};
  },guard:{canonicalJson:JSON.stringify}
 });
 assert.ok(result.routes.length,'cost search lost white precursor: '+JSON.stringify(result.diagnostics));
 assert.equal(result.routes[0].native_verified,true);
 assert.equal(result.routes[0].washes,139);
 assert.ok(result.routes[0].actions.some(a=>a.kind==='lock'&&a.talent_id===10));
 assert.ok(result.routes[0].actions.some(a=>a.kind==='exchange'&&a.to_id===272));
 assert.deepEqual(live,start,'source state must restore');
 console.log('PASS colored cost-first sparse white->purple exchange->blue final route',
 {pills:result.routes[0].pills,expanded:result.diagnostics.expandedStates,
  lookahead:result.diagnostics.lookaheadHits});
})().catch(error=>{console.error(error);process.exitCode=1});
