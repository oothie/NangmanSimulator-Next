// Synthetic independent catalogue predicate and historical journal checks.
const fs=require('node:fs'),assert=require('node:assert/strict'),p=require('node:path');
const source=JSON.parse(fs.readFileSync(p.join(__dirname,'../data/quest-60014.json'),'utf8')).quests;
const code=fs.readFileSync(p.join(__dirname,'../engine/quest-branch.js'),'utf8');
const api=new Function('window',code+';return window.NangmanQuest')({});
const list=Object.values(source).filter(r=>r.type!=null&&Array.isArray(r.finish_req)&&r.finish_req.length),terms=r=>Array.isArray(r.finish_req[0])?r.finish_req:[r.finish_req],all=list.flatMap(terms);
let checked=0;
for(let i=0;i<6;i++){
 const save={MainRole:{ID:1},Task:{id:[1,100,500,1000,9999999,9999999][i]},Branch:{},globalVariable:{},Items:[]};
 for(const [type,key,op,target] of all){
  if(type===2)save.Branch[key]={step:[-2,-1,0,1,Number(target)||0,99][i],hint:false};
  if(type===3)save.globalVariable[key]=[0,1,2,99,Number(target)||0,100][i];
  if(type===4&&!save.Items.some(x=>x.ID===key))save.Items.push({ID:key,Num:[0,1,2,99,Number(target)||0,100][i]});
 }
 const cmp=(v,op,t)=>({'==':()=>v===t,'>':()=>v>t,'<':()=>v<t,'>=':()=>v>=t,'<=':()=>v<=t}[op]?.()??false);
 const expected=r=>terms(r).every(([t,key,op,target])=>t===1?save.Task.id>=key:t===2?cmp(save.Branch[key]?.step??-2,op,target):t===3?cmp(save.globalVariable[key]??0,op,target):t===4?cmp(save.Items.filter(x=>x.ID===key).reduce((n,x)=>n+x.Num,0),op,target):false);
 const m=api.gameCatalogueModel(save,source);
 for(const row of list){assert.equal(m.rowMap.get(String(row.id))?.finished,expected(row),String(row.id));checked++}
}
for(const [key,step,flags,expect] of [['sfj_cuicuiend',51,{'32200_cuicui':1},false],['sfj_cuicuiend',51,{},true],['td_blademaster',4,{},true],['td_blademaster',2,{},true]]){
 const m=api.gameCatalogueModel({MainRole:{ID:1},Task:{id:9999999},Branch:{[key]:{step,hint:true}},globalVariable:flags,Items:[]},source);
 assert.equal(m.rows.some(x=>x.id==='game:branch:'+key),expect,key);
}
console.log('PASS '+checked+' independent catalogue conditions and 4 historical journal cases');

const rewardRows=Object.values(source).filter(r=>api.rewardList(r.special_reward).length);
let rewardChecks=0;
for(const complete of [false,true]){
 const save={MainRole:{ID:1,Equips:[],Taolus:[],Neis:[],Qings:[],LifeSkills:[],LifeProps:[]},Task:{id:1},Branch:{},globalVariable:{},Items:[]};
 if(complete){save.Equips=[];save.Roles=[];save.EncryptDepots=[];}
 const knownItems=new Map();
 for(const r of rewardRows)for(const reward of api.rewardList(r.special_reward)){
  if(Number(reward.id)%3!==0)continue;
  const id=Number(reward.id);
  if(reward.kind===1)knownItems.set(id,Math.max(knownItems.get(id)||0,Number(reward.count)||1));
  else if(reward.kind===2)save.MainRole.Taolus.push({ID:id});
  else save.MainRole.LifeSkills.push({ID:id,Level:1});
 }
 save.Items=[...knownItems].map(([ID,Num])=>({ID,Num}));
 const original=JSON.stringify(save),m=api.gameCatalogueModel(save,source);
 for(const r of rewardRows){
  const row=m.rowMap.get(String(r.id)),expected=api.rewardList(r.special_reward);
  assert.equal(row.rewardStatus.length,expected.length,'exact reward rows '+r.id);
  for(let i=0;i<expected.length;i++){
   const v=expected[i],x=row.rewardStatus[i],id=Number(v.id);
   const qty=v.kind===1?knownItems.get(id)||0:Number(id%3===0);
   assert.equal(x.kind,v.kind);assert.equal(x.id,v.id);assert.equal(x.quantity,qty);
   assert.equal(x.known,complete);assert.equal(x.complete,qty>=Math.max(1,v.count||0));
   if(v.kind===1&&qty)assert.equal(x.location,'가방');
   rewardChecks++;
  }
 }
 assert.equal(JSON.stringify(save),original);
}
console.log('PASS '+rewardChecks+' exact raw reward rows with complete and incomplete collections');
