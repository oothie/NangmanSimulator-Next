'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const take=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert(i>=0&&j>i);return html.slice(i,j)};
const storage=new Map([
 ['nangman_global_favorites_v1',JSON.stringify(['feature:account','feature:character:unrecruited','wiki:items:12','quest:9','feature:equip:owned','role:0'])],
 ['nangman_global_recent_v1',JSON.stringify(['feature:drop','feature:wiki','feature:quest','feature:bogus','feature:drop:wild'])]
]);
const ctx=vm.createContext({assert,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},document:{addEventListener(){}},console});
vm.runInContext(`
let v='home',equipDetail=null,sub='sim',characterTab='panel',equipTab='find',equipPrevious='find',accountTab='growth',dailyTab='ghost',dropSelectedMode='wild',questTab='active',wikiSelectedCategory='misc',wikiOffset=0,wikiOffsetByCategory={},wikiDetail=null,wikiMobileDetailOpen=false,wikiSkipCapture=false,wikiQuery='',questSearch='',questFocusedId=null,questRegion='all',questCategory='all',questStartOnly='all',questPage=1;
let renders=0;
const render=()=>renders++,sendDropMode=()=>{},rememberWikiList=()=>{},navigateMainView=target=>{if(v!==target||equipDetail){if(equipDetail)equipTab=equipPrevious;equipDetail=null;v=target;recordGlobalVisit(target);render()}};
${take('const equipmentTabs=[','function equipCatalog()')}
${take('const wikiCategories=[',"window.addEventListener('nangman-wiki-loaded'")}
${take('const CHARACTER_TABS=[','function characterView(){')}
${take('const GLOBAL_NAV_FEATURES=[','function navigateMainView(')}
const entries=globalSearchEntries();
assert.equal(entries.length,new Set(entries.map(e=>e.key)).size);
assert(entries.length>30&&entries.length<50);
assert(entries.every(e=>e.key.startsWith('feature:')&&typeof e.open==='function'));
assert(!entries.some(e=>/미영입|도감.*드랍|항산파/.test(e.name)));
assert.deepEqual(Array.from(globalFavorites),['feature:account:growth','feature:equip:owned']);
assert.deepEqual(Array.from(globalRecent),['feature:drop:wild','feature:wiki:misc','feature:quest:active']);
for(const entry of entries){entry.open();const [id,t]=entry.key.slice(8).split(':');assert.equal(v,id);if(t)assert.equal(({character:characterTab,wash:sub,equip:equipTab,account:accountTab,wiki:wikiSelectedCategory,drop:dropSelectedMode,daily:dailyTab,quest:questTab})[id],t);assert.equal(globalRecent[0],entry.key);}
equipDetail={};openGlobalFeature('equip:owned');assert.equal(equipTab,'owned');assert.equal(equipDetail,null);
recordGlobalKey('wiki:items:1');assert.equal(globalRecent[0],'feature:equip:owned');
`,ctx);
assert(!take('function globalSearchEntries(){','function drawGlobalSearch(){').match(/wikiRows|getQuestModel|roles\.entries/));
assert(!take('function openGlobalSearch(){','document.addEventListener("keydown"').match(/ensureWikiData|loadQuestCatalogue|setTimeout/));
console.log('PASS: actual feature-only registry, all menu destinations, legacy history filtering and no data loading');
