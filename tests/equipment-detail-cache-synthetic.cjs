/* Fabricated input only. Regression tests for timeline, detail navigation and deterministic caches. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../engine/equipment-native.js'),'utf8');
const purple=fs.readFileSync(path.join(__dirname,'../engine/purple-view-native.js'),'utf8');
function take(s,a,b){const x=s.indexOf(a),y=s.indexOf(b,x+1);assert(x>=0&&y>x,a);return s.slice(x,y);}
const constants=src.split('\n').filter(l=>/^const RK_RNG_MUL228=|^const RK_XL_(PROP_ORDER|TIER_W|TIER_RANGE|SLOT_PCT|MUD_PCT)233=/.test(l)).join('\n');
const data={equipment:{100:{lv:90,exts:{atk_add:[180,40],hit_add:[120,30],def_ign:[.04,30]}}}};
const runtime=new Function('EQUIP_DATA',constants+'\nconst clone=x=>JSON.parse(JSON.stringify(x));\n'+
 take(src,'function rkWhale228(','function rkAdvanceUniqueSeed228(')+
 take(src,'function rkIntBetween233(','// Session-only bounded caches.')+
 take(src,'// Session-only bounded caches.','function rkXilianPlanNative233(')+
 take(src,'function rkSeen237(','function rkXlPlanRows237(')+
 'return {seq:rkXilianSequence233,roll:rkXilianRoll233,curve:rkXlCurve237,rawCurve:rkXlCurveCompute237,seqCache:refineSequenceCache233,curveCache:refineCurveCache233};')(data);
let cases=0;
for(let k=1;k<=24;k++){
 const e={id:100,CZSeed:k*4139+7,XLLevel:k%5*20,exts:Array.from({length:k%2?2:3},(_,i)=>({prop:['atk_add','hit_add','def_ign'][i],value:[100,60,.02][i]})),xilian_marks:k%3?[1]:[]};
 let seed=e.CZSeed;const expected=[];for(let n=0;n<250;n++){const x=runtime.roll(seed,data.equipment[100].exts,e.exts.length,1e6);seed=x.seed;expected.push({at:n+1,...x});}
 for(const n of [20,100,60,250])assert.deepEqual(runtime.seq(e,n),expected.slice(0,n));
 for(const prop of ['atk_add','hit_add','def_ign'])for(const cap of [40,100]){
  const before=runtime.rawCurve(e,prop,cap,250);
  assert.deepEqual(runtime.curve(e,prop,cap,250),before);
  assert.deepEqual(runtime.curve(e,prop,cap,100),before);cases++;
 }
}
assert(runtime.seqCache.size<=24);assert(runtime.curveCache.size<=96);
const e={id:100,CZSeed:1117,XLLevel:0,exts:[{prop:'atk_add',value:70},{prop:'hit_add',value:50}],xilian_marks:[]};
const first=runtime.seq(e,10),expected=JSON.stringify(first);first[0].value=-1;assert.equal(JSON.stringify(runtime.seq(e,10)),expected);
for(const marks of [[],[1],[1,2]]){const item={...e,xilian_marks:marks};assert.deepEqual(runtime.curve(item,'atk_add',100,250),runtime.rawCurve(item,'atk_add',100,250));}
const w={__EQUIP_SAVE_ROOT__:{}},navFns=new Function('window',take(src,'function detailListNav233(','// Initialize refinement only')+'return {detailListNav233,detailNavMove233,detailNavHtml233};')(w);
const rows=Array.from({length:35},(_,i)=>({id:i+1}));let page=1,next=null,selected=null;
let nav=navFns.detailListNav233(rows,11,i=>page=Math.floor(i/12)+1);
const open=(item,n)=>{selected=item;next=n};
assert(navFns.detailNavMove233(nav,1,open));assert.equal(selected,rows[12]);assert.equal(page,2);assert(navFns.detailNavMove233(next,-1,open));assert.equal(selected,rows[11]);assert.equal(page,1);
assert(!navFns.detailNavMove233({...next,index:0},-1,open));assert(!navFns.detailNavMove233({...next,index:34},1,open));
w.__EQUIP_SAVE_ROOT__={};assert(!navFns.detailNavMove233(next,1,open));
const timeline=new Function(take(purple,'function forecastTimeline(','export function createPurpleView(')+'return forecastTimeline;')();
const sample={days:7,all:[{kind:'gate',day:3,place:'연왕부',dayTurn:2,_seq:0,id:3},{kind:'field',place:'십방집',turn:9,_seq:1,id:2},{kind:'gate',day:3,place:'연왕부',dayTurn:1,_seq:2,id:4}]};
const group=timeline(sample,['연왕부'],['십방집']);assert.equal(group.days.length,7);assert.equal(group.days[0].places.length,0);assert.equal(group.days[2].places[0].rows[0].id,4);assert.equal(group.fields[0].rows[0].turn,9);
console.log('PASS: '+cases+' refinement cache cases, list boundaries, stale save isolation and 7-day timeline');

const source=fs.readFileSync(path.join(__dirname,'../engine/purple-forecast-native.js'),'utf8');
const places=['연왕부','창옥','벽유교','유씨별원','제릉','새북','십방집'];
const planning=new Function('order',take(source,' function placeRound(e){','function eds(id,ordinal){')+'return {plan,planPage};')(places);
const makeReader=new Function(take(purple,'function createRoutePageReader(','export function createPurpleView(')+'return createRoutePageReader;')();
let routeCases=0;
for(let run=1;run<=16;run++){
 const items=Array.from({length:78},(_,i)=>({id:100,place:places[(i+run)%7],turn:Math.floor(i/7)+1,day:Math.floor(i/21)+1,dayTurn:Math.floor(i/7)%3+1,kind:(i+run)%7<4?'gate':'field',grade:i%4+1,_seq:i}));
 const target=items[20+run],min=1+items.filter(e=>e.place===target.place&&(e.turn<target.turn||(e.turn===target.turn&&e._seq<target._seq))).length;
 let calls=0;
 const engine={planPage(...args){calls++;return planning.planPage(...args)}};
 const read=makeReader(engine,target,items,min,12);
 for(let k=min;k<=items.length;k++){assert.deepEqual(read(k),planning.plan(target,k,items));routeCases++;}
 assert.equal(calls,Math.ceil((items.length-min+1)/12));
 const count=calls;read(items.length);assert.equal(calls,count);
 assert.equal(read(min-1),null);assert.equal(read(items.length+1),null);
}
console.log('PASS: '+routeCases+' cached route ordinals match uncached engine');
