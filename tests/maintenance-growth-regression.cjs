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
