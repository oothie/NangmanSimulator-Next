'use strict';
// Source-level regression for the actual inline wash and native inventory renderers.
// No personal saves, network requests, or browser dependencies.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const equipment=fs.readFileSync(path.join(root,'engine/equipment-native.js'),'utf8');
function take(source,a,b){const i=source.indexOf(a),j=source.indexOf(b,i);if(i<0||j<0)throw Error('Missing source: '+a);return source.slice(i,j)}
const progress=take(index,'function washQuickProgressMarkup','function wash(){');
const listener=take(index,'let washPaintTimer=null,washSnapshotPaintTimer=null,washPaintedStructure=null;','window.__nangmanForwardSave=');
new Function(`
let v='wash',sub='auto',renders=0,timer=null;
const callbacks={},nodes=new Map(),window={__washRuntime:{generation:1,loading:true,autoDesiredIds:[1],autoProgress:{percentage:10,stage:'검사'}},addEventListener:(n,fn)=>callbacks[n]=fn};
const $=id=>nodes.get(id),escape=x=>String(x??'');
const equalWikiRefs=(a,b)=>!!a&&a.length===b.length&&a.every((x,i)=>x===b[i]);
const setTimeout=fn=>{timer=fn;return 1},clearTimeout=()=>{timer=null};
const document={createElement:()=>({set innerHTML(s){this.content={firstElementChild:{html:s}}}})};
const render=()=>{renders++;recordWashAutoPaint();};
${progress}
${listener}
const assert=(c,m)=>{if(!c)throw Error(m)};
const makeNode=html=>({html,isEqualNode(n){return n.html===this.html},replaceWith(n){nodes.set('washQuickProgress',makeNode(n.html))}});
recordWashAutoPaint();
nodes.set('washQuickProgress',makeNode(washQuickProgressMarkup(window.__washRuntime,1)));
const initial=nodes.get('washQuickProgress');
window.__washRuntime.autoProgress={percentage:20,stage:'검사'};
callbacks['nangman-wash-updated']();callbacks['nangman-wash-updated']();
assert(renders===0&&timer,'progress scheduled only');timer();assert(renders===0&&nodes.get('washQuickProgress')!==initial,'progress only');
assert(nodes.get('washQuickProgress').html.includes('20%'),'updated percent');
window.__washRuntime.autoResult={result:{routes:[]}};callbacks['nangman-wash-updated']();assert(renders===1,'immediate new result');
window.__washRuntime.loading=false;window.__washRuntime.autoProgress=null;callbacks['nangman-wash-updated']();assert(renders===2,'completion immediate');
window.__washRuntime.autoExpandedStatus='running';callbacks['nangman-wash-updated']();assert(renders===3,'expanded start immediate');
v='home';callbacks['nangman-wash-updated']();assert(renders===3&&timer===null,'hidden tab no render');
`)();
console.log('PASS wash progress, immediate route and completion delivery, hidden tab');
const owned=take(equipment,'function paintOwned(m){','const oldLoad=window.loadSaveData;');
new Function(`
const R={owned:Array.from({length:273},(_,i)=>({id:i+1,name:'장비 '+(i+1),_source:'가방',typ:1,color:4})),ownedExpandedGroup:'가방',ownedQuery:''};
const field={value:''},listHost={children:[],replaceChildren(){this.children=[]},append(...x){this.children.push(...x)}};
const q=s=>s==='#oq'?field:listHost;
const E=(tag,cls,txt)=>({tag,cls,txt,style:{},dataset:{},children:[],append(...x){this.children.push(...x)},replaceChildren(){this.children=[]},addEventListener(n,f){this[n]=f},scrollIntoView(){}});
const syncOwned=()=>{},esc=String,tname=String,qname=String,propsHtml=()=>'',refreshSel=()=>{},paintOwnedDetailPage=()=>{};
${owned}
const assert=(x,m)=>{if(!x)throw Error(m)};
paintOwned({});const group=listHost.children[0],list=group.children[1].children[0];
assert(list.children.filter(x=>x.cls==='res').length===100,'page size');let nav=list.children.at(-1);assert(nav.children[0].disabled&&nav.children[1].txt==='1–100 / 273','first page');nav.children[2].onclick();assert(list.children.at(-1).children[1].txt==='101–200 / 273','second');list.children.at(-1).children[2].onclick();assert(list.children.filter(x=>x.cls==='res').length===73&&list.children.at(-1).children[2].disabled,'last');field.value='장비 273'.normalize('NFD');field.oninput({isComposing:true});assert(listHost.children[0]===group,'IME protected');field.oncompositionend();assert(listHost.children[0].children[1].children[0].children.length===1,'normalized search');assert(R.ownedQuery===field.value,'query retained');
`)();
console.log('PASS inventory pagination, Korean IME, retained search');
