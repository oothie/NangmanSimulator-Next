'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../engine/equipment-native.js'),'utf8');
const start=src.indexOf('/* auto-equip-v345 */'),end=src.indexOf('window.nangman350FocusEquipment',start);
assert.ok(start>=0&&end>start);
const block=src.slice(start,end);
const probe=block.replace('window.paintAutoEquip339=function(m){','window.__test={A,run339,resultCard339,autoColor339};window.paintAutoEquip339=function(m){');
const win={},controls={},calls=[];let previewIncomplete=false;const cfg={id:4009,lv:90,type:1,equ_next:4010};
function el(){return {textContent:'',innerHTML:'',disabled:false,querySelectorAll:()=>[],replaceChildren(){}}}
for(const id of ['#a339prog','#a339res','#rmain','#a339cancelNative','#a345filter'])controls[id]=el();
const env={window:win,document:{querySelector:id=>controls[id]},EQUIP_DATA:{equipment:{4009:cfg,4010:{id:4010,lv:100,type:1}},papers:{1:{id:1,min_color:1,max_color:4}},special:{}},ensureRngLoaded:()=>true,craftRoutesForEquip218:()=>[{npc:{id:1},p:{selectId:1,paper:{id:1,min_color:1,max_color:4}}}],routeDisplayName:()=> '지역',nativeLockControls:()=>()=>{},yield264:()=>Promise.resolve(),rkMakePreviewNative233:(req)=>{assert.equal(req.min_color,1);assert.equal(req.max_color,4);return {items:[2,3,4,3].map((color,i)=>({color,index:i+1,equip_id:4009,exts:Array.from({length:color-1},()=>({prop:'atk',value:10})),region:[],special:[]})),...(previewIncomplete?{error:'천장 제작 RNG 확인 불가'}:{})}},virtualFromMake:z=>({id:z.equip_id,color:z.color,exts:z.exts,need_lv:90,typ:1}),rkAscendForRefine218:e=>({...e,id:4010,need_lv:100}),canXilian:e=>e.need_lv===100&&e.color>=3,rkXlCurve237:(e,p,mud)=>{calls.push([e.color,e.exts.length,mud]);return {front:[{total:20,mud:1,steps:[{at:1}]}]}},rkXilianPlanNative233:e=>({equip:e,items:[{cost_mult:1}]}),toWasmEquip:e=>e,clone:x=>JSON.parse(JSON.stringify(x)),propLabel218:x=>x,rkRefineGrade256:()=>({max:0}),formatPropValue:(p,v)=>String(v),qualityHtml226:c=>String(c),ename:()=> '장비',rkMjLevelInfo273:()=>({}),calcShengLianCost:()=>[],sumXilianCosts:()=>({}),moneyText271:String,eqPageBounds:(p,n)=>({page:1,from:0,to:n,total:n}),eqPageNav:()=>'',incompleteCraftNotice233:new Function(sliceCode('function incompleteCraftNotice233(','function paintResults()')+'return incompleteCraftNotice233;')(),setTimeout:(f)=>f()};
new Function(...Object.keys(env),'let generation=0,nativeAutoBusy=false;'+probe)(...Object.values(env));
(async()=>{const t=win.__test;assert.equal(t.autoColor339(),4);t.A.equipId=4009;t.A.prop='atk';t.A.count=4;t.A.mud=25;t.A.color=3;await t.run339();assert.deepEqual(t.A.results.map(o=>o.make.index),[2,4]);assert.ok(t.A.results.every(o=>o.equip.id===4010&&o.equip.exts.length===2));assert.deepEqual(calls,[[3,2,25],[3,2,25]]);assert.ok(!t.resultCard339(t.A.results[0],0).includes('3옵션'));t.A.color=4;await t.run339();assert.deepEqual(t.A.results.map(o=>o.make.index),[3]);assert.ok(t.resultCard339(t.A.results[0],0).includes('3옵션'));t.A.color=3;t.A.mud=0;await t.run339();assert.ok(t.A.results.every(o=>o.equip.id===4010&&o.xl===null));previewIncomplete=true;await t.run339();assert.equal(t.A.incompleteRoutes,1);assert.ok(controls['#a339res'].innerHTML.includes('1건'));assert.ok(controls['#a339prog'].textContent.includes('부분 계산'));previewIncomplete=false;await t.run339();assert.equal(t.A.incompleteRoutes,0);assert.ok(!controls['#a339res'].innerHTML.includes('전체 예측을 보장하지 않습니다'));console.log('PASS: blue/purple exact filters, unchanged craft range, two/three slots, zero-budget ascension and incomplete prediction notice');})().catch(e=>{console.error(e);process.exitCode=1});

assert.ok(src.includes('id="a339equip"></select></div><div class="auto339-color-picks"'));assert.ok(!src.includes('<select class="rinput" id="a339color"'));console.log('PASS: grade buttons immediately below equipment picker');

function sliceCode(a,b){const i=src.indexOf(a),j=src.indexOf(b,i);assert.ok(i>=0&&j>i,a);return src.slice(i,j);}
const constants=src.split('\n').filter(l=>/^const RK_(RNG_MUL228|MAKE_PROP_ORDER233|MAKE_TIER_W233)=/.test(l)).join('\n');
const actual=new Function('EQUIP_DATA',constants+'\n'+sliceCode('function rkWhale228(','function rkAdvanceUniqueSeed228(')+sliceCode('function rkIntBetween233(','function rkXilianMudPct233(')+sliceCode('function rkMakeExts233(','function rkMakePreviewNative233(')+src.match(/^const RK_XL_SLOT_PCT233=.*$/m)[0]+sliceCode('function rkXilianValue233(','function rkXilianPool233(')+sliceCode('const RK_GRADE256=','function rkGradeBadge256(')+'return {make:rkMakeExts233,grade:rkRefineGrade256,max:rkRefineTheoreticalMax256,value:rkXilianValue233};')({equipment:{100:{lv:100,exts:{atk_add:[180,40],def_ign:[.04,30]}}}});
const syntheticCfg={lv:100,exts:{atk_add:[180,40],def_ign:[.04,30]}};
let gradeCases=0;
for(let n=1;n<=128;n++)for(const color of [3,4]){
 const result=actual.make(n*397+1,syntheticCfg,color);
 assert.equal(result.exts.length,color-1);
 for(const prop of ['atk_add','def_ign']){
  const max=actual.max(syntheticCfg,prop,color-1),base=syntheticCfg.exts[prop][0],want=[1,.75,.5].slice(0,color-1).reduce((a,m)=>a+(base>=1?Math.floor(base*1.25*m):base*1.25*m),0);
  assert.ok(Math.abs(max-want)<1e-12);
  const grade=actual.grade({id:100,color,exts:result.exts},prop);
  assert.ok(Math.abs(grade.max-want)<1e-12);assert.ok(grade.rounded>=0&&grade.rounded<=100);
  gradeCases++;
 }
}
console.log('PASS: '+gradeCases+' actual craft slot and refinement maximum denominator cases');
let replayCalls=0;
const fakePreview=(req,n)=>{replayCalls++;return {items:Array.from({length:n},(_,i)=>({index:i+1,pity:(i+1)%11===0,pity_order:Math.floor((i+1)/11),S:req.base+i,exts:[]}))};};
const region=new Function('rkMakePreviewNative233',sliceCode('function regionReplayReader352(','function findSpecialMaterials361(')+'return {split:regionSplitPity352,reader:regionReplayReader352};')(fakePreview);
for(const n of [20,50,100,200,500,1000]){
 const req={base:n*3},col=region.split(req,n),read=region.reader(fakePreview);
 assert.equal(col.normal.length,n);
 const before=replayCalls;
 for(const [kind,rows] of [['normal',col.normal],['pity',col.pity]])for(const [i,x] of rows.entries()){
  const actual=read(col,req,'original',x.index);
  assert.equal(actual.S,x.S);assert.equal(actual.pity,kind==='pity');assert.equal(x._regionOrdinal352,i+1);
 }
 assert.equal(replayCalls,before+1);
 assert.equal(read(col,{base:req.base+1},'changed',1).S,req.base+1);
 assert.equal(replayCalls,before+2);
}
console.log('PASS: regional normal/pity ordinals and replay invalidation at six list sizes');

const allEquipment=new Function(fs.readFileSync(path.join(__dirname,'../vendor/yysim/equip_data.js'),'utf8')+';return EQUIP_DATA;')().equipment;
let maxChecks=0;
for(const cfg of Object.values(allEquipment))for(const [prop,a] of Object.entries(cfg.exts||{}))for(const slots of [2,3]){
 const base=Number(a[0]);if(!(base>0))continue;
 const expected=Array.from({length:slots},(_,i)=>actual.value(base,prop,125,i+1,100)).reduce((x,y)=>x+y,0);
 assert.equal(actual.max(cfg,prop,slots),expected,'exact roll maximum '+cfg.id+'/'+prop+'/'+slots);
 maxChecks++;
}
assert.ok(maxChecks>=4634);
assert.equal(actual.max({exts:{mp_back:[1,1]}},'mp_back',2),2);
assert.equal(actual.max({exts:{mp_back:[1,1]}},'mp_back',3),3);
console.log('PASS: '+maxChecks+' catalogue refinement maxima using real roll rounding and integer floor');

const sig=new Function(sliceCode('function regionSeedSignature352(','function regionReplayReader352(')+'return regionSeedSignature352;')();
const cfgLow={id:100,type:1,lv:80};
const a={Seeds:{1:{8:200}},IDSeeds:{100:300},LuckySeeds:{1:{8:400},100:500},MakeLucky:{100:{count:9}}};
const b={...a,LuckySeeds:{...a.LuckySeeds,1:{8:401}}};
assert.notDeepEqual(sig(a,cfgLow),sig(b,cfgLow));
assert.notDeepEqual(sig(a,cfgLow),sig({...a,MakeLucky:{100:{count:10}}},cfgLow));
assert.ok(src.includes('columns.every(c=>!c.error)'));
assert.ok(src.includes('boundedRegionMemo352(S.cache,cacheKey,columns)'));
assert.ok(src.includes('total=isPity?pityCount:normalCount'));
console.log('PASS: regional nested lucky seed and pity counter invalidation; failure rows and bounded cache guards');

const normalize=new Function(sliceCode('function normalizeExts(raw)','function parseXilianMarks(')+'return {regular:normalizeExts,jianwang:normalizeJianwangExts};')();
const entries=[{Key:'atk_add',Value:12,S:44},{prop:'def_ign',value:.045,s:55},{key:'mp_back',value:0}];
assert.deepEqual(normalize.regular(entries),normalize.regular({0:entries[0],1:entries[1],2:entries[2]}));
assert.deepEqual(normalize.jianwang(entries),normalize.regular(entries));
assert.equal(normalize.regular(entries)[2].value,0);
const collect=new Function('EQUIP_DATA','toEquipInstance',sliceCode('function collectEquipsFromSave(','function runtimeKey(')+'return collectEquipsFromSave;')({equipment:{4022:{}}},(r,src)=>({id:r.ID,only_id:r.OnlyID,CZSeed:r.CZSeed,source:src}));
const first={ID:4022,OnlyID:4,CZSeed:7},alias={...first,OnlyID:'4'},unkeyed={ID:4022,CZSeed:7};
const rows=collect({MainRole:{Equips:[first]},Equips:[alias,unkeyed,{...unkeyed},unkeyed]});
assert.equal(rows.length,3);
console.log('PASS: array/object affix parity and unique owned equipment identity');

const boundedRegion=new Function(sliceCode('function boundedRefineMemo233(','function rkXilianSequence233(')+sliceCode('function boundedRegionMemo352(','function regionReplayReader352(')+'return boundedRegionMemo352;')();
const cache=new Map(),column=n=>[{normal:Array(n).fill(null),pity:[]}];
boundedRegion(cache,'a',column(4000));boundedRegion(cache,'b',column(4000));boundedRegion(cache,'c',column(4000));boundedRegion(cache,'a',cache.get('a'));boundedRegion(cache,'d',column(4000));
assert.deepEqual([...cache.keys()],['c','a','d']);
for(let i=0;i<20;i++)boundedRegion(cache,String(i),column(20));
assert.ok(cache.size<=12);
assert.ok([...cache.values()].reduce((sum,c)=>sum+c[0].normal.length,0)<=12000);
console.log('PASS regional cache row and LRU entry bounds');

 // Real crafting preview must distinguish missing values from an explicit zero.
{
 const previewCode=constants+'\n'+sliceCode('function rkWhale228(','function rkAdvanceUniqueSeed228(')+
  sliceCode('function rkRegionRoll228(','function rkUniqueRegionSequence228(')+
  sliceCode('function rkIntBetween233(','function rkXilianMudPct233(')+
  sliceCode('function rkMakeExts233(','function rkStrongPreviewNative233(')+'return rkMakePreviewNative233;';
 const make=new Function('EQUIP_DATA','makeRndSnapshot','window','extractMakeRnd','ename',previewCode);
 const data={equipment:Object.fromEntries([8,9,10].map(id=>[id,{id,type:1,lv:id*10,base:{atk:1},exts:{atk_add:[180,40]}}])),papers:{1:{id:1,min_color:1,max_color:4}},craftsman:{1:{shouyi:[100,0,0,0]}}};
 const req=id=>({equip_id:id,select_id:1,npc_id:1});
 const preview=(st,r,n=1)=>make(data,st,{},()=>null,c=>String(c.id))(r,n);
 for(const raw of [null,undefined,'','  ',false,true,{},[],NaN,Infinity,-1,1.5,'bad']){
  const z=preview({Seeds:{1:{9:raw}}},req(9));assert.equal(z.items.length,0);assert.ok(z.error);
 }
 for(const raw of [0,'0',12,'12']){
  const z=preview({Seeds:{1:{9:raw}}},req(9));assert.equal(z.error,undefined);assert.equal(z.items.length,1);
 }
 const st={Seeds:{1:{8:123,9:123,10:123}}};
 for(const r of [null,{...req(9),equip_id:99},{...req(9),npc_id:99},{...req(9),select_id:99}]){
  const z=preview(st,r);assert.equal(z.items.length,0);assert.ok(z.error);
 }
 // A 90+ first pity can still be derived from the valid shared seed.
 const birth=preview({...st,MakeLucky:{9:{count:10}}},req(9));
 const explicit=preview({...st,MakeLucky:{9:{count:10}},LuckySeeds:{9:132}},req(9));
 assert.deepEqual(birth,explicit);assert.equal(birth.items[0].pity,true);
 assert.deepEqual(preview({...st,MakeLucky:{9:{count:10}},LuckySeeds:{9:null}},req(9)),birth);
 // Lower-tier missing pity and ID-only high-tier missing birth state stop before fake draws.
 for(const s of [{...st,MakeLucky:{8:{count:10}}},{...st,LuckySeeds:{1:{8:null}},MakeLucky:{8:{count:10}}}]){
  const z=preview(s,req(8));assert.equal(z.items.length,0);assert.ok(z.error);
 }
 const onlyId={IDSeeds:{10:123}};
 assert.equal(preview(onlyId,req(10)).items.length,1);
 assert.equal(preview({...onlyId,MakeLucky:{10:{count:10}}},req(10)).items.length,0);
 const partial=preview({...st,MakeLucky:{8:{count:9}}},req(8),3);
 assert.equal(partial.items.length,1);assert.equal(partial.items[0].pity,false);assert.ok(partial.error);
 console.log('PASS missing crafting fields, explicit zero and verified first-pity seed derivation');
}

{
 let calls=0;
 const partial=(req,n)=>{calls++;return {items:Array.from({length:Math.min(n,req.limit)},(_,i)=>({index:i+1,S:i+10,pity:i===2,pity_order:i===2?1:0})),error:n>req.limit?'missing pity source':undefined}};
 const api=new Function('rkMakePreviewNative233',sliceCode('function regionReplayReader352(','function findSpecialMaterials361(')+'return {split:regionSplitPity352,reader:regionReplayReader352};')(partial);
 const short=api.split({limit:4},20);assert.equal(short.normal.length,3);assert.equal(short.pity.length,1);assert.ok(short.error);
 const read=api.reader(partial),before=calls;
 for(const item of [...short.normal,...short.pity])assert.equal(read(short,{limit:4},'same',item.index).S,item.S);
 assert.equal(calls,before+1);
 assert.equal(read(short,{limit:4},'same',5),null);
 const enough=api.split({limit:21},20);assert.equal(enough.error,undefined);assert.equal(enough.normal.length,20);assert.equal(enough.pity.length,1);
 const empty=api.split({limit:0},20);assert.ok(empty.error);assert.equal(empty.normal.length,0);
 console.log('PASS verified regional prefix, replay and scan beyond requested normal count');
}

{
 const code=src.split('\n').filter(l=>/^const RK_RNG_MUL228=/.test(l)||/^const RK_PROP_ORDER228=/.test(l)).join('\n')+'\n'+
  sliceCode('function rkWhale228(','function rkUniqueInitialSpecial250(')+sliceCode('function parseCraftSeed233(','function rkMakePreviewNative233(')+
  'return {seq:rkUniqueRegionSequence228,after:rkUniqueSeedAfterRegion250};';
 const make=new Function('makeRndSnapshot','window','extractMakeRnd',code);
 const cfg={id:10,lv:100,type:1,base:{atk:1},exts:{atk_add:[100,1]}},paper={id:1,min_color:5,max_color:5},npc={shouyi:[0,0,0,0,100],tx:['atk_add',5,100]};
 for(const val of [null,'',false,{},[],undefined]){
  const a=make({Seeds:{1:{10:val}}},{},()=>null);
  assert.equal(a.seq(cfg,paper,npc,100).length,0);assert.equal(a.after(cfg,paper,npc,0),0);
 }
 for(const seed of [0,'0',1,100,12345]){
  const a=make({Seeds:{1:{10:seed}}},{},()=>null),rows=a.seq(cfg,paper,npc,100);
  assert.equal(rows.length,100);assert.equal(rows[99].at,100);
  for(const i of [0,49,99])assert.ok(a.after(cfg,paper,npc,i)>0);
 }
 assert.ok(sliceCode('function paintUniqueRegionSeq(','function jianwangTargetIds(').includes('const count=100;'));
 console.log('PASS unique equipment 100-row sequence, known source seeds and missing source guards');
}

{
 // Compare against the preserved source correction, not a second copy of the native implementation.
 const sourceGlue=fs.readFileSync(path.join(__dirname,'../vendor/sanbujin/shared/core_glue.js'),'utf8');
 const sourceStart=sourceGlue.indexOf('const FIXED_ORANGE_EXT_PROP_ORDER'),sourceEnd=sourceGlue.indexOf('function _needsFixedOrangeSourceCorrection(',sourceStart);
 assert.ok(sourceStart>=0&&sourceEnd>sourceStart);
 const data=new Function(fs.readFileSync(path.join(__dirname,'../vendor/yysim/equip_data.js'),'utf8')+';return EQUIP_DATA;')();
 const original=new Function('wasmMakeTables',sourceGlue.slice(sourceStart,sourceEnd)+'return {ext:correctFixedOrangeExtsFromSource,region:correctFixedOrangeRegionFromSource};')(data);
 const code=src.split('\n').filter(l=>/^const RK_(RNG_MUL228|MAKE_PROP_ORDER233|MAKE_TIER_W233|PROP_ORDER228)=/.test(l)).join('\n')+'\n'+
  sliceCode('function rkWhale228(','function rkUniqueInitialSpecial250(')+sliceCode('function rkIntBetween233(','function rkXilianMudPct233(')+
  sliceCode('function rkMakeExts233(','function rkStrongPreviewNative233(')+
  'return {seq:rkUniqueRegionSequence228,after:rkUniqueSeedAfterRegion250,make:rkMakePreviewNative233,draw:rkWhale228};';
 const build=new Function('EQUIP_DATA','makeRndSnapshot','window','extractMakeRnd','ename',code);
 let checked=0;
 for(const p of Object.values(data.papers).filter(p=>p.min_color===5&&p.max_color===5)){
  const cfg=data.equipment[p.dz_equip];if(!cfg||cfg.lv>=100)continue;
  for(const npcId of [40520,40800,30682,31230,32256,35902]){
   const npc=data.craftsman[npcId];if(!npc)continue;
   const tier=Math.floor(cfg.lv/10),state={Seeds:{[cfg.type]:{[tier]:12345}}};
   const api=build(data,state,{},()=>null,c=>c.name),req={equip_id:cfg.id,select_id:p.id,npc_id:npc.id,min_color:5,max_color:5};
   const rows=api.make(req,20).items,seq=api.seq(cfg,p,npc,20);let bucket=12345;
   for(let i=0;i<20;i++){
    const expected={color:5,pity:false};original.ext(req,expected);original.region(req,expected,{Seeds:{[cfg.type]:{[tier]:bucket}}});
    assert.deepEqual(rows[i].region,expected.region);assert.deepEqual(rows[i].exts,expected.exts);assert.equal(rows[i].S,expected.S);
    assert.deepEqual(seq[i].region,expected.region);assert.equal(api.after(cfg,p,npc,i),expected.S);
    checked++;bucket=api.draw(bucket,99999999).seed;
   }
  }
 }
 assert.equal(checked,4920);
 console.log('PASS '+checked+' fixed-orange source correction, detail and region parity');
}
