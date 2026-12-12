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
for(const [key,step,flags,expect] of [['sfj_cuicuiend',51,{'32200_cuicui':1},false],['sfj_cuicuiend',51,{},true],['td_blademaster',4,{},false],['td_blademaster',2,{},true]]){
 const m=api.gameCatalogueModel({MainRole:{ID:1},Task:{id:9999999},Branch:{[key]:{step,hint:true}},globalVariable:flags,Items:[]},source);
 assert.equal(m.rows.some(x=>x.id==='game:branch:'+key),expect,key);
}
console.log('PASS '+checked+' independent catalogue conditions and 4 historical journal cases');
