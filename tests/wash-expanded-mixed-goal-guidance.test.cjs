/* Synthetic source-state graph: confirm that expanded mixed searching may
 * retain a blue intermediate BEFORE later purple completions. Never ship a save.
 */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const path=require('node:path'),source=fs.readFileSync(path.resolve(__dirname,'../engine/yysim-expanded-chain-search.js'),'utf8');
const root={};vm.runInNewContext(source,{self:root,setTimeout,clearTimeout});
const clone=x=>JSON.parse(JSON.stringify(x));
const talents={
 196:{name:'도법 고수',pinzhi:2},177:{name:'두꺼운 살',pinzhi:1},
 231:{name:'호방',pinzhi:2},263:{name:'도법절륜',pinzhi:4},
 272:{name:'귀연정천',pinzhi:4},250:{name:'혼원기맥',pinzhi:4},
 271:{name:'환생금선',pinzhi:4},204:{name:'일부당관',pinzhi:3}
};
async function run(){
 let live={zizhi:153,str_gift:0,con_gift:0,total_wash:0,total_pills:0,
  talents:[{id:196,locked:false},{id:177,locked:false},{id:231,locked:false}]};
 const held=id=>live.talents.some(t=>t.id===id&&t.locked);
 const getState=()=>clone(live),setState=s=>{live=clone(s);return true};
 const doWash=()=>{
  const n=++live.total_wash;
  live.total_pills+=live.zizhi===153?3:live.talents.filter(t=>t.locked).length*2+2;
  const protectedSlots=live.talents.filter(t=>t.locked);
  let next=[170,171,172,173];
  if(n===1&&held(196))next=[263,170,171,172];
  if(n>=2&&held(272))next=[204,171,173,177];
  if(n>=3&&held(204)&&held(272))next=[271,173,177,170];
  live.talents=[...protectedSlots,...next.slice(0,Math.max(0,live.zizhi-150-protectedSlots.length))
   .map(id=>({id,locked:false}))];
  return {performed:1};
 };
 const exchangeTalent=i=>{
  const id=live.talents[i]?.id;
  if(id===263){live.talents[i]={id:272,locked:false};return {success:true}}
  if(id===271&&!held(250)){live.talents[i]={id:250,locked:false};return {success:true}}
  return {error:'not a valid native exchange'};
 };
 const response=await root.YYWashExpandedChain.run({
  desiredIds:[272,250,271,204],talents,getState,setState,doWash,exchangeTalent,
  guard:{canonicalJson:JSON.stringify},horizon:100,nodeLimit:1600,topN:3});
 assert.ok(response.routes.length,'must find mixed blue/purple coexistence '+JSON.stringify(response.diagnostics));
 const route=response.routes[0];
 assert.ok(route.native_verified,'route must pass the exact synthetic replay');
 assert.deepEqual([...new Set(route.final_slots.map(x=>x.id))].filter(x=>[272,250,271,204].includes(x)).sort(),
  [204,250,271,272].sort());
 assert.ok(route.actions.some(a=>a.kind==='lock'&&a.talent_id===204),'blue goal must be retained');
 assert.ok(route.actions.some(a=>a.kind==='exchange'),'native exchange must be replayed');
 assert.equal(live.total_wash,0,'the source WASM state must be restored');
 assert.equal(response.diagnostics.mixedGoalGuidance,true);
 assert.equal(typeof response.diagnostics.lateGoalReserves,'number');
 assert.equal(typeof response.diagnostics.lateCarrierReserves,'number');
 assert.equal(typeof response.diagnostics.lateReserveAccepted,'number');
 assert.ok(response.diagnostics.lateGoalReserves>=0);
 assert.ok(response.diagnostics.lateReserveAccepted<=
  response.diagnostics.lateGoalReserves+response.diagnostics.lateCarrierReserves);
 console.log('PASS mixed expanded: blue intermediate, native exchange, final goal coexistence, state restoration');
}
run().catch(error=>{console.error(error);process.exitCode=1});
