// Synthetic regression only; no imported saves.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const s=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
function extract(a,b){const i=s.indexOf(a),j=s.indexOf(b,i);assert.ok(i>=0&&j>i,a);return s.slice(i,j)}
const build=new Function('growthGlobalIndex',extract('function buildYYProgressEntries(','function yyProgressView(')+'return buildYYProgressEntries')(new WeakMap());
let checks=0;
for(const [key,other,rank,unlock,title,opposite] of [
 ['join_LiuShanMen','join_JuHunGe','lv_LiuShanMen','lv100_lsm','육선문 기문 연마','구혼각 혈지 정련'],
 ['join_JuHunGe','join_LiuShanMen','lv_JuHunGe','lv100_jhg','구혼각 혈지 정련','육선문 기문 연마']
])for(const r of [4,5])for(const u of [0,1])for(const level of [99,100]){
 const model=build({globalVariable:{[key]:1,[other]:0,[rank]:r,[unlock]:u,'2660_atk_2':7}},{type:'동료',raw:{ID:2,Level:level}},'training');
 const row=model.items.find(x=>x.title===title);assert.equal(row.values[0].current,7);assert.ok(!model.items.some(x=>x.title===opposite));assert.equal(row.detail,!(r===5&&u===1)?'정진 이후 개방':level<100?'100급 달성 후 이용':'');checks++;
}
const role={type:'동료',id:2,name:'테스트'},state={scope:'companion',filter:'remaining'};
const groups=[{title:'단약',values:[{current:0,max:5},{current:5,max:5},{current:null,max:5},{current:3,max:null}]}];
const render=new Function('save','roles','accountGrowthSelection','yyProgressEntries','yyGrowthRecordCard','escape',extract('function accountCharacterGrowthCards(','function bindAccountGrowthCards(')+'return accountCharacterGrowthCards')({},[role],()=>state,()=>({available:true,items:groups}),(g,m,o)=>o.values.map(v=>'['+v.current+'/'+v.max+']').join(''),String);
const html=render([{r:role}],'training');assert.ok(html.includes('상한 미달 <b>1개')&&html.includes('미확인 2개')&&html.includes('[0/5]')&&!html.includes('[5/5]')&&html.includes('data-growth-detail="0"'));
state.filter='uncertain';const unknown=render([{r:role}],'training');assert.ok(unknown.includes('[null/5]')&&unknown.includes('[3/null]')&&!unknown.includes('[0/5]'));
const active=new Function(extract('function characterSkillActive(','function characterSkillRows(')+'return characterSkillActive')();for(const value of [true,1,'1','true',false,0,'0','false',null])assert.equal(active({Active:value}),[true,1,'1','true'].includes(value));
console.log('PASS growth filters, detail link, '+checks+' faction/rank/level combinations, 9 active flag formats');

const values=(model,title)=>model.items.find(g=>g.title===title)?.values[0]?.current;
let shapes=0;
for(const globalVariable of [
 {'2633_2':3,'join_LiuShanMen':1,'lv_LiuShanMen':5,'lv100_lsm':1,'2660_atk_2':12},
 [{Key:'2633_2',Value:3},{Key:'join_LiuShanMen',Value:1},{Key:'lv_LiuShanMen',Value:5},{Key:'lv100_lsm',Value:1},{Key:'2660_atk_2',Value:12}],
 [{One:'2633_2',Two:{Value:3}},{One:'join_LiuShanMen',Two:1},{One:'lv_LiuShanMen',Two:5},{One:'lv100_lsm',Two:1},{One:'2660_atk_2',Two:12}]
])for(const EatDrugs of [
 {2617:7},{2617:{Count:7}},[{ID:2617,Value:7}],[{One:2617,Two:{Value:7}}]
]){
 const sv={globalVariable},role={type:'동료',id:2,raw:{ID:2,Level:100,EatDrugs}};
 const model=build(sv,role,'consumable');
 assert.equal(values(model,'용호단'),3);
 assert.equal(values(model,'대력환'),7);
 assert.equal(values(model,'영허단'),0);
 assert.equal(values(build(sv,role,'training'),'육선문 기문 연마'),12);
 assert.equal(values(build({},role,'consumable'),'대력환'),7);
 assert.equal(values(build({},role,'consumable'),'용호단'),null);
 shapes++;
}
const missing={type:'동료',id:2,raw:{ID:2}};
assert.equal(values(build({globalVariable:{}},missing,'consumable'),'대력환'),null);
assert.equal(values(build({globalVariable:{'2633_2':null}},missing,'consumable'),'용호단'),null);
assert.equal(build({},missing,'consumable').available,false);
const loadout=new Function('characterEntries','characterSkillActive','characterSkillNameIndex','wikiHasChinese','yyRoleSlot','yyRoleSection',extract('function yyRoleActiveLoadout(','// Exact yy-sim u0()')+'return yyRoleActiveLoadout;')(x=>Object.values(x||{}),active,k=>new Map([['5',k+' 번역 이름']]),()=>false,(...args)=>args.join(' '),(...args)=>args.join(' '));
assert.ok(loadout({raw:{Taolus:[{ID:5,Active:true,Chong:3,Level:1}],Neis:{0:{ID:5,Active:1,Chong:2,Level:4}}}}).includes('외공 번역 이름'));
assert.ok(loadout({raw:{Taolus:[{ID:5,Active:0}]}}).includes('현재 장착 기록 없음'));
console.log('PASS: '+shapes+' independent global/drug collection combinations, missing counters and translated active loadout');

const propRows=new Function('characterEntries','characterEquipPercent','characterEquipProps','escape',extract('function characterEquipPropRows(','// 검증 가능한 세이브 장착 장비')+'return characterEquipPropRows;')(x=>Object.values(x||{}),new Set(['def_ign']),{def_ign:'방어 관통',atk_add:'공격'},String);
const options=propRows([{Key:'def_ign',Value:.045},{prop:'atk_add',value:12},{key:'atk_add',value:null},{Key:'atk_add',Value:-2}],'옵션');
assert.ok(options.includes('방어 관통 +4.5%')&&options.includes('공격 +12')&&options.includes('공격 미확인')&&options.includes('공격 -2'));
const names=new Function('window','koreanWiki','wikiHasChinese','let characterSkillNameMemo=null;'+extract('function characterSkillNameIndex(','function characterSkillActive(')+'return characterSkillNameIndex;')({NANGMAN_54506_MARTIAL_KO:{5:['검증 이름','','외공'],6:['원문','','내공']}},[{category:'외공',id:5,name:'中文'},{category:'내공',id:6,name:''}],v=>v==='中文');
assert.equal(names('외공').get('5'),'검증 이름');assert.equal(names('내공').get('6'),'원문');
console.log('PASS saved affix aliases, missing and negative values, Korean martial fallback');
