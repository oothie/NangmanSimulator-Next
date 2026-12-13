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
  guard:{canonicalJson:JSON.stringify},horizon:100,nodeLimit:260,topN:3});
 assert.ok(response.routes.length,'must find mixed blue/purple coexistence');
 const route=response.routes[0];
 assert.ok(route.native_verified,'route must pass the exact synthetic replay');
 assert.deepEqual([...new Set(route.final_slots.map(x=>x.id))].filter(x=>[272,250,271,204].includes(x)).sort(),
  [204,250,271,272].sort());
 assert.ok(route.actions.some(a=>a.kind==='lock'&&a.talent_id===204),'blue goal must be retained');
 assert.ok(route.actions.some(a=>a.kind==='exchange'),'native exchange must be replayed');
 assert.equal(live.total_wash,0,'the source WASM state must be restored');
 assert.equal(response.diagnostics.mixedGoalGuidance,true);
 console.log('PASS mixed expanded: blue intermediate, native exchange, final goal coexistence, state restoration');
}
// Exact-cost synthetic counterexample: all three existing locks are
// necessary, no wash directly emits the purple goal, and two zero-pill
// exchanges at the SAME wash complete the three-grade objective.
async function minimumChain(){
 const catalog={
  11:{name:'white precursor',pinzhi:1,type:1},
  12:{name:'green goal',pinzhi:2,type:2},
  13:{name:'blue goal',pinzhi:3,type:3},
  14:{name:'purple carrier A',pinzhi:4,type:1},
  15:{name:'purple carrier B',pinzhi:4,type:1},
  16:{name:'purple goal',pinzhi:4,type:1},
  17:{name:'filler',pinzhi:1,type:7}
 };
 const initial={zizhi:154,total_wash:0,total_pills:0,
  talents:[{id:11,locked:true},{id:12,locked:true},{id:13,locked:true},{id:17,locked:false}]};
 let live=clone(initial);
 const getState=()=>clone(live),setState=s=>{live=clone(s);return true};
 const doWash=()=>{
  const locked=live.talents.filter(t=>t.locked);
  live.total_wash++;live.total_pills+=1+locked.length;
  live.talents=locked.concat(Array.from({length:4-locked.length},()=>({
   id:locked.some(t=>t.id===11)?14:17,locked:false})));
  return {performed:1};
 };
 const exchangeTalent=i=>{
  const from=live.talents[i]?.id;
  if(!live.talents.some(t=>t.id===11&&t.locked)||![14,15].includes(from))
   return {error:'not a valid exchange'};
  live.talents[i]={id:from+1,locked:false};
  return {success:true};
 };
 // Losing either colored goal is irreversible in this model. The white
 // precursor is needed for the first carrier and both exchanges. Thus
 // every completion must pay for at least one wash with three locks:
 // 1+3=4 pills. This is an independently reasoned lower bound.
 const response=await root.YYWashExpandedChain.run({
  desiredIds:[12,13,16],talents:catalog,getState,setState,doWash,exchangeTalent,
  guard:{canonicalJson:JSON.stringify},horizon:100,nodeLimit:200,topN:3,initialBest:4,positiveWashCost:true});
 const route=response.routes[0];
 assert.ok(route&&route.native_verified,'exact-cost chain must be replayed');
 assert.equal(route.pills,4,'minimum against independent lower bound');
 assert.equal(route.washes,1);
 assert.equal(route.actions.filter(a=>a.kind==='exchange').length,2);
 assert.ok(response.diagnostics.directExchangeHits>=2,'sampled chain must probe consecutive exchanges');
 assert.deepEqual(live,initial);
 assert.ok(response.diagnostics.zeroCostWashSkips>0,'at cost bound, skip paid washes');
 // The same carrier already present: zero pills is globally unbeatable.
 // An incumbent of zero must not suppress two legal free exchanges.
 const zeroInitial={...initial,talents:initial.talents.slice(0,3).concat({id:14,locked:false})};
 live=clone(zeroInitial);
 const zero=await root.YYWashExpandedChain.run({
  desiredIds:[12,13,16],talents:catalog,getState,setState,doWash,exchangeTalent,
  guard:{canonicalJson:JSON.stringify},horizon:100,nodeLimit:200,topN:3,initialBest:0,positiveWashCost:true});
 assert.ok(zero.routes[0]?.native_verified,'zero-cost exchange completion must remain eligible');
 assert.equal(zero.routes[0].pills,0);assert.equal(zero.routes[0].washes,0);
 assert.equal(zero.routes[0].exchanges,2);assert.equal(zero.scanned,0,'no paid wash simulation at zero cost bound');
 assert.deepEqual(live,zeroInitial);
 console.log('PASS mixed minimum: 4-pill exact synthetic lower bound, two native exchanges, restoration');
 console.log('PASS positive wash bound preserves 0-pill exchange-only completion');
}
// A rare final target occurs AFTER the original 96-wash swap window.
// The mixed terminal queue must check the entire affordable native stream.
async function terminalContinuation(){
 const catalog={31:{name:'green',pinzhi:2,type:1},32:{name:'blue',pinzhi:3,type:2},
 33:{name:'purple',pinzhi:4,type:3},34:{name:'filler',pinzhi:1,type:4}};
 const initial={zizhi:154,total_wash:0,total_pills:0,has_bag_pills:true,bag_pills:100000,
  talents:[{id:31,locked:false},{id:32,locked:false},{id:34,locked:false}]};
 let live=clone(initial);
 function wash(){
  const held=live.talents.filter(t=>t.locked);
  live.total_wash++;live.total_pills+=1+held.length;
  live.talents=held.concat({id:live.total_wash===170&&held.some(t=>t.id===31)&&held.some(t=>t.id===32)?33:34,locked:false});
  return {ok:true};
 }
 function batch(n){return Array.from({length:n},()=>{wash();return {
  wash_no:live.total_wash,total_pills:live.total_pills,talents:clone(live.talents)};});}
 const result=await root.YYWashExpandedChain.run({
  desiredIds:[31,32,33],talents:catalog,getState:()=>clone(live),
  setState:s=>{live=clone(s);return true},doWash:wash,washMulti:batch,
  exchangeTalent:()=>({error:true}),guard:{canonicalJson:JSON.stringify},
  horizon:200,nodeLimit:200,topN:3,initialBest:510,positiveWashCost:true});
 assert.equal(result.routes[0]?.pills,510);assert.equal(result.routes[0]?.washes,170);
 assert.ok(result.routes[0].native_verified&&result.diagnostics.terminalHits>0);
 assert.deepEqual(live,initial);
 console.log('PASS native mixed batch terminal queue beyond 96-wash window');
}
run().then(minimumChain).then(terminalContinuation).catch(error=>{console.error(error);process.exitCode=1});
