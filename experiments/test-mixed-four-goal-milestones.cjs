/* Synthetic multi-stage goal chain. No real game save, seed, or
 * user-specific talent sequence. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),
 path=require('node:path');
const ctx={setTimeout,clearTimeout};ctx.self=ctx;
vm.runInNewContext(fs.readFileSync(path.join(__dirname,
 '../engine/yysim-expanded-chain-search.js'),'utf8'),ctx);
const clone=x=>JSON.parse(JSON.stringify(x));
const original={zizhi:153,total_wash:0,total_pills:0,
 str_gift:0,con_gift:0,has_bag_pills:true,bag_pills:10000,
 talents:[{id:11,locked:true},{id:12,locked:true}]};
let live=clone(original);
const ids=[271,272,250,204];
const catalog=Object.fromEntries([...ids,11,12,13,14].map(id=>
 [id,{name:'synthetic-'+id,pinzhi:id===204?3:ids.includes(id)?4:1,type:id}]));
const locked=id=>live.talents.some(t=>t.id===id&&t.locked);
(async()=>{
 const r=await ctx.YYWashExpandedChain.run({
  desiredIds:ids,talents:catalog,nodeLimit:350,horizon:200,
  timeBudgetMs:6000,initialBest:3421,
  getState:()=>clone(live),setState:s=>(live=clone(s),true),
  doWash:()=>{
   const kept=live.talents.filter(t=>t.locked),k=kept.length;
   const w=live.total_wash+1;
   let draw=[11,12,13,14];
   if(w===40&&!kept.some(t=>ids.includes(t.id)))draw=[271,11,12,13];
   if(w===90&&kept.some(t=>t.id===271))draw=[272,11,12,13];
   if(w===130&&kept.some(t=>t.id===271)&&kept.some(t=>t.id===272))
    draw=[250,11,12,13];
   if(w===180&&live.zizhi===154&&[271,272,250].every(id=>kept.some(t=>t.id===id)))
    draw=[204,11,12,13];
   const have=new Set(kept.map(t=>t.id));
   live.talents=kept.concat(draw.filter(id=>!have.has(id))
    .map(id=>({id,locked:false}))).slice(0,live.zizhi-150);
   live.total_wash++;
   live.total_pills+=live.zizhi===153?(k?3+2*k-1:3):(k?5+2*k-1:5);
   return {success:true};
  },
  exchangeTalent:()=>({error:'no exchange in this fixture'}),
  guard:{canonicalJson:JSON.stringify}
 });
 assert.ok(r.routes.length,'multi-stage sequence lost: '+JSON.stringify(r.diagnostics));
 const best=r.routes[0];
 assert.equal(best.washes,180);
 assert.equal(best.native_verified,true);
 assert.ok(best.actions.some(a=>a.kind==='open_slot'));
 assert.deepEqual(clone(best.actions.filter(a=>a.kind==='unlock').slice(0,2).map(a=>a.talent_id)),[11,12]);
 for(const [goal,w] of [[271,40],[272,90],[250,130]]){
  assert.ok(best.actions.some(a=>a.kind==='lock'&&a.talent_id===goal&&a.wash_no===w),
   'missing milestone '+goal+'/'+w);
 }
 assert.deepEqual(live,original,'saved locks must restore');
 console.log('PASS four-goal late milestone chain with zero-cost lock transitions and final slot opening',{
   pills:best.pills,washes:best.washes,expanded:r.diagnostics.expandedStates
 });
})().catch(e=>{console.error(e);process.exitCode=1});
