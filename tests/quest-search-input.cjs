'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
const context={window:{}};
vm.runInNewContext(fs.readFileSync('engine/quest-branch.js','utf8'),context);
const catalogue=JSON.parse(fs.readFileSync('data/quest-60014.json','utf8')).quests;
const input=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):{
 MainRole:{ID:1,Level:100},Task:{id:9999999},Branch:{},Items:[],globalVariable:{in_MenPai:7}
};
const model=context.window.NangmanQuest.gameCatalogueModel(input,catalogue);
const field={value:'',isConnected:true,selectionStart:0},host={innerHTML:'',querySelectorAll:()=>[]};
const init=new Function('model','field','host',`
 let v='quest',questSearch='',questTab='before',questCategory='all',questRegion='all',questStartOnly='all',questFocusedId=null,questPage=1,questIme=false,questRenderDeferred=false;
 const $=id=>id==='questSearch'?field:id==='questResults'?host:null;
 const escape=String,questPageSize=()=>100,questUnifiedTitle=x=>x.name,questUnifiedReward=()=>'',questUnifiedGroup=x=>[String(x.type),'분류'],questUnifiedRegion=x=>[x.type2,x.type2name||''],equalWikiRefs=(a,b)=>!!a&&a.length===b.length&&a.every((x,i)=>x===b[i]),getQuestModel=()=>model;
 const hideInternalExplanationNotes=()=>{};
 const render=()=>{throw Error('Search must not redraw the input')};
 `+html.slice(html.indexOf('let questIndexMemo=null;'),html.indexOf('function questView(){'))+`
 bindQuestSearch();
 refreshQuestResults();
 return {state:()=>({questSearch,questPage,questIme}),page:n=>{questPage=n;refreshQuestResults()},tab:t=>{questTab=t;questSearch='';field.value='';refreshQuestResults()},defer:()=>{questRenderDeferred=true}};
 `);
const api=init(model,field,host);
const count=()=>Number(host.innerHTML.match(/검색 결과 (\d+)건/)[1]);
assert.equal(count(),model.counts.before);
api.page(2);
field.oncompositionstart();
field.value='경';field.oninput({isComposing:true});
assert.equal(api.state().questPage,1);
field.value='경화연';field.oninput({isComposing:true});
assert.match(host.innerHTML,/data-quest-detail-id="1822"/);
assert.equal(api.state().questIme,true);
field.oncompositionend();
assert.equal(api.state().questIme,false);
assert.match(host.innerHTML,/경화연/);
field.value='경화연'.normalize('NFD');field.oninput({});
assert.equal(api.state().questSearch,'경화연');
field.value='__no_such_quest__';field.oninput({});assert.equal(count(),0);
field.value='';field.onsearch();assert.equal(count(),model.counts.before);
field.value='경화연';field.onblur();assert.match(host.innerHTML,/data-quest-detail-id="1822"/);
field.value='__none__';field.onkeydown({key:'Enter',isComposing:false});assert.equal(count(),0);
for(const tab of ['done','active']){
 api.tab(tab);assert.equal(count(),model.counts[tab]);
 field.value='__none__';field.oninput({});assert.equal(count(),0);
 field.value='';field.onsearch();assert.equal(count(),model.counts[tab]);
}
assert.equal(field.isConnected,true);
console.log('PASS quest search: 3 status tabs, Korean composition, NFC, Enter, blur, clear, pagination reset; input remains mounted');
