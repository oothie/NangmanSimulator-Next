'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx={console,Date,Math,JSON,Promise};ctx.self=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../engine/mixed-conflict-portfolio.js'),'utf8'),ctx);
const cp=x=>JSON.parse(JSON.stringify(x));
(async()=>{
 // Synthetic mechanics: a same-ID exchange changes the hidden phase,
 // and an unrelated white filler is required to force a later conflict.
 // IDs and wash timings have no connection to any real save.
 const talents={10:{name:'lower',pinzhi:1,type:10},11:{name:'carrier',pinzhi:4,type:10},12:{name:'precursor',pinzhi:1,type:12},13:{name:'same-id',pinzhi:4,type:12},14:{name:'filler lock',pinzhi:1,type:14},15:{name:'filler',pinzhi:1,type:15},21:{name:'purple A',pinzhi:4,type:21},22:{name:'purple B',pinzhi:4,type:21},23:{name:'purple C',pinzhi:4,type:21},24:{name:'blue goal',pinzhi:3,type:24}};
 const start={zizhi:153,total_wash:0,total_pills:0,bag_pills:5,has_bag_pills:true,str_gift:0,con_gift:0,phase:0,global_vars:{unrelated:123},talents:[{id:10,locked:false},{id:15,locked:false}]};let live=cp(start);
 const get=()=>cp(live),set=s=>{live=cp(s);return true;};
 function batch(n){const rows=[];for(let i=0;i<n;i++){const locks=live.talents.filter(t=>t.locked),has=id=>locks.some(t=>t.id===id);if(locks.length>=live.zizhi-150)break;live.total_wash++;live.total_pills+=({153:3,154:5})[live.zizhi]+(locks.length?2*locks.length-1:0);let drawn=15;
 if(live.phase===0&&has(10)&&live.total_wash===2)drawn=11;
 else if(live.phase===0&&live.total_wash===1)drawn=10;
 else if(live.phase===1&&has(21)&&!has(12)&&live.total_wash===3)drawn=12;
 else if(live.phase===1&&has(21)&&has(12)&&live.total_wash===4)drawn=13;
 else if(live.phase===2&&has(21)&&live.total_wash===5)drawn=24;
 else if(live.phase===2&&has(21)&&has(24)&&!has(14)&&live.total_wash===6)drawn=14;
 else if(live.phase===2&&has(21)&&has(24)&&has(14)&&live.total_wash===7)drawn=22;
 else if(live.phase===3&&has(21)&&has(23)&&has(24)&&live.total_wash===8)drawn=22;
 live.talents=locks.concat({id:drawn,locked:false});while(live.talents.length<live.zizhi-150)live.talents.push({id:15,locked:false});rows.push({wash_no:live.total_wash,total_pills:live.total_pills,talents:cp(live.talents)});}
 return rows;}
 function exchange(index){const t=live.talents[index];let to=0;if(t.id===11&&live.phase===0&&live.talents.some(x=>x.id===10&&x.locked)){to=21;live.phase=1;}else if(t.id===13&&live.phase===1&&live.talents.some(x=>x.id===12&&x.locked)){to=13;live.phase=2;}else if(t.id===22&&live.phase===2&&live.talents.some(x=>x.id===14&&x.locked)){to=23;live.phase=3;}else return {error:true};live.talents.splice(index,1);live.talents.push({id:to,locked:false});return {exchanged_to:talents[to].name};}
 let updates=[];const result=await ctx.YYMixedConflictPortfolio.runVerified({desiredIds:[21,22,23,24],talents,getState:get,setState:set,washMulti:batch,exchangeTalent:exchange,guard:{canonicalJson:JSON.stringify},horizon:50,initialBest:100,timeBudgetMs:5000,onVerifiedCandidate:rs=>updates.push(rs[0].pills)});
 const r=result.routes[0];assert.ok(r?.native_verified,'fresh search must find the synthetic mixed route');assert.equal(r.pills,55);assert.equal(r.washes,8);assert.equal(r.exchanges,3);assert.ok(r.actions.some(a=>a.kind==='exchange'&&a.from_id===13&&a.to_id===13));assert.ok(r.actions.some(a=>a.kind==='lock'&&a.talent_id===14));assert.deepEqual(live,start);assert.ok(updates.length);const pure=await ctx.YYMixedConflictPortfolio.runVerified({desiredIds:[21,22,23],talents,getState:()=>{throw Error('pure must bypass this solver')}});assert.equal(pure.routes.length,0);console.log('PASS fresh mixed conflict portfolio, same-ID advancement, unrelated white lock, full-state replay, pure isolation');
})().catch(e=>{console.error(e.stack);process.exitCode=1});
