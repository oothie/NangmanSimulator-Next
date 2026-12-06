/* Synthetic 3-purple + 1-blue expanded cost-first regression, no save. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),
 path=require('node:path');
const context={setTimeout,clearTimeout};context.self=context;
vm.runInNewContext(fs.readFileSync(path.join(__dirname,
 '../engine/yysim-color-only-search.js'),'utf8'),context);
const cp=x=>JSON.parse(JSON.stringify(x));
const goals=[271,272,250,204];
const catalog=Object.fromEntries([...goals,11,12,13,14].map(id=>
 [id,{name:'fixture-'+id,pinzhi:id===204?3:goals.includes(id)?4:1,type:id}]));
const initial={zizhi:153,total_wash:0,total_pills:0,str_gift:0,con_gift:0,
 bag_pills:100000,has_bag_pills:true,
 talents:[{id:11,locked:false},{id:12,locked:false}]};
let live=cp(initial);
(async()=>{
 const r=await context.YYWashColorOnly.run({
  desiredIds:goals,allowMixed:true,expandedPolicies:true,deepSearch:true,
  talents:catalog,initialBest:3421,horizon:220,nodeLimit:650,timeBudgetMs:7000,
  getState:()=>cp(live),setState:s=>(live=cp(s),true),
  doWash:()=>{
   const locks=live.talents.filter(t=>t.locked),k=locks.length,w=live.total_wash+1;
   const has=id=>locks.some(t=>t.id===id);
   let draw=[11,12,13,14];
   if(w===40&&k===0)draw=[271,11,12,13];
   if(w===90&&has(271))draw=[272,11,12,13];
   if(w===130&&has(271)&&has(272))draw=[250,11,12,13];
   if(w===180&&live.zizhi===154&&[271,272,250].every(has))
    draw=[204,11,12,13];
   const own=new Set(locks.map(t=>t.id));
   live.talents=locks.concat(draw.filter(id=>!own.has(id))
    .map(id=>({id,locked:false}))).slice(0,live.zizhi-150);
   live.total_wash=w;
   live.total_pills+=live.zizhi===153?(k?3+2*k-1:3):(k?5+2*k-1:5);
   return {success:true};
  },
  exchangeTalent:()=>({error:'none in this synthetic stream'}),
  guard:{canonicalJson:JSON.stringify}
 });
 assert.ok(r.routes.length,'lost all four milestones: '+JSON.stringify(r.diagnostics));
 const route=r.routes[0];
 assert.equal(route.washes,180);
 assert.equal(route.native_verified,true);
 assert.ok(route.actions.some(a=>a.kind==='open_slot'));
 for(const [id,w] of [[271,40],[272,90],[250,130]])
  assert.ok(route.actions.some(a=>a.kind==='lock'&&a.talent_id===id&&a.wash_no===w),
   'missing goal lock '+id);
 assert.deepEqual(live,initial);
 console.log('PASS cost-first four-goal 3-purple+blue stage chain; native replay', {
  pills:route.pills,washes:route.washes,expanded:r.diagnostics.expandedStates,
  macroGoalHits:r.diagnostics.goalMacroHits
 });
})().catch(e=>{console.error(e);process.exitCode=1});
