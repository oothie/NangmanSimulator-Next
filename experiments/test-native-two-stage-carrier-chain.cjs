/* Synthetic late two-stage lower-grade -> purple -> exchange regression.
   No save, seed, role identifiers, or user-derived RNG values. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root={setTimeout,clearTimeout};root.self=root;
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../engine/yysim-expanded-chain-search.js'),'utf8'),root);
const copy=v=>JSON.parse(JSON.stringify(v));
const initial={zizhi:153,total_wash:0,total_pills:0,bag_pills:100000,has_bag_pills:true,
 str_gift:0,con_gift:0,talents:[{id:11,locked:true},{id:12,locked:true}]};
let live=copy(initial);
const data={
 11:{name:'filler-a',pinzhi:1,type:11},
 12:{name:'filler-b',pinzhi:1,type:12},
 13:{name:'filler-c',pinzhi:1,type:13},
 195:{name:'common-earlier-precursor',pinzhi:2,type:183},
 264:{name:'unused-purple-partner',pinzhi:4,type:183},
 196:{name:'lower-grade-precursor',pinzhi:2,type:182},
 263:{name:'purple-carrier',pinzhi:4,type:182},
 272:{name:'purple-target',pinzhi:4,type:272}
};
(async()=>{
 const r=await root.YYWashExpandedChain.run({
  desiredIds:[196,272],talents:data,horizon:854,nodeLimit:450,initialBest:3421,
  timeBudgetMs:10000,topN:3,
  getState:()=>copy(live),
  setState:s=>(live=copy(s),true),
  doWash:()=>{
   const kept=live.talents.filter(t=>t.locked);
   const w=live.total_wash+1;
   let draw=[195,11,12];
   if(!kept.length&&w===119)draw=[196,11,12];
   if(kept.some(t=>t.id===196)&&w===138)draw=[263,11,12];
   const existing=new Set(kept.map(t=>t.id));
   live.talents=kept.concat(draw.filter(id=>!existing.has(id))
    .map(id=>({id,locked:false}))).slice(0,live.zizhi-150);
   live.total_wash=w;
   live.total_pills+=kept.length?3+2*kept.length-1:3;
   return {success:true};
  },
  exchangeTalent:i=>{
   if(live.talents[i]?.id!==263||live.total_wash<155||
    !live.talents.some(t=>t.id===196&&t.locked)||
    !live.talents.some(t=>t.id===263&&t.locked))
    return {error:'native carrier exchange not yet allowed'};
   live.talents.splice(i,1);live.talents.push({id:272,locked:false});
   return {success:true};
  },
  guard:{canonicalJson:JSON.stringify}
 });
 assert.ok(r.routes.length,'cannot retain late lower-grade precursor and delayed purple exchange '+JSON.stringify(r.diagnostics));
 const first=r.routes[0];
 assert.equal(first.pills,535);
 assert.equal(first.washes,155);
 assert.equal(first.exchanges,1);
 assert.equal(first.native_verified,true);
 assert.ok(first.actions.some(a=>a.kind==='lock'&&a.talent_id===196&&a.wash_no===155));
 assert.ok(first.actions.some(a=>a.kind==='lock'&&a.talent_id===263&&a.wash_no===138));
 assert.ok(first.actions.some(a=>a.kind==='exchange'&&a.to_id===272&&a.wash_no===119));
 assert.deepEqual(copy(live),initial,'entire saved state must be restored');
 console.log('PASS: late two-stage native carrier 119/138/155 -> exact replay',
 {pills:first.pills,washes:first.washes,exchanges:first.exchanges});
})().catch(e=>{console.error(e);process.exitCode=1});
