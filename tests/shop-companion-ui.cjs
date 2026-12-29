'use strict';
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{TextEncoder,TextDecoder}=require('node:util');
const base=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(base,'engine/shop-companion-predictor.js'),'utf8');
class Elem{constructor(tag='DIV'){this.tagName=tag;this.value='';this.children=[];this.disabled=false;this.dataset={};this.files=[];this.options=[];this.textContent='';this.hidden=false}setAttribute(k,v){this[k]=v}append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x;if(this.tagName==='SELECT'){this.options=[];this.value=''}}add(o){this.options.push(o);if(this.options.length===1)this.value=String(o.value)}click(){return this.onclick?.()}}
const els={},buttons=[1,2,3].map(label=>{const e=new Elem('BUTTON');e.dataset.label=label;return e});
const root={set innerHTML(html){for(const m of html.matchAll(/<(\w+)\b[^>]*\bid="([^"]+)"/g))els[m[2]]=new Elem(m[1].toUpperCase());for(const [k,v] of Object.entries({vip:'1',slots:'3',purpleLimit:'5000',limitUnit:'pills',cost:'1500'}))els[k].value=v;assert(!els.save&&!els.max);assert.match(html,/<details><summary>사전 예측 검증 기록/);assert.match(html,/<details class="rng-guide" id="rngGuide"><summary>설명<\/summary>/);assert.match(html,/자동우편 3회\(약 15분\)까지 실측 검증/);assert.match(html,/실제 게임을 실행하는 기기와 다른 기기/);},getElementById:id=>els[id],querySelectorAll:q=>buttons};
const host={hidden:false,attachShadow(){this.shadowRoot=root;return root}};
function local(url){return path.join(base,new URL(url).pathname)}
class Worker{
 constructor(url){
  this.url=url;
  const scope={console,TextEncoder,TextDecoder,WebAssembly,Uint8Array,DataView,ArrayBuffer,atob,structuredClone,setTimeout,clearTimeout,performance,location:{protocol:'http:'},self:null,addEventListener:(_,cb)=>this.handler=cb,postMessage:m=>queueMicrotask(()=>{if(!this.dead)this.onmessage?.({data:m})})};scope.self=scope;this.scope=scope;vm.createContext(scope);
  scope.importScripts=(...urls)=>{for(const u of urls)vm.runInContext(fs.readFileSync(local(new URL(u,url)),'utf8'),scope)};
  vm.runInContext(fs.readFileSync(local(url),'utf8'),scope);
 }
 postMessage(m){queueMicrotask(()=>{if(!this.dead)(this.handler||this.scope.onmessage)({data:m})})}
 terminate(){this.dead=true}
}
class Blob{constructor(parts){this.parts=parts}}class Option{constructor(text,value){this.textContent=text;this.value=String(value)}}
let now=Date.parse('2030-01-01T00:00:00Z');class D extends Date{constructor(...a){super(...(a.length?a:[now]))}static now(){return now}}
const events={};const ctx={console,Date:D,document:{currentScript:{src:'http://localhost/engine/shop-companion-predictor.js'},createElement:t=>new Elem(t.toUpperCase()),createDocumentFragment:()=>new Elem('FRAGMENT'),addEventListener(){},activeElement:new Elem('BODY')},Worker,Blob,Option,URL,addEventListener:(n,f)=>events[n]=f,setInterval(fn){ctx.clockTick=fn},setTimeout:(fn,t)=>setTimeout(fn,t).unref(),clearTimeout};
ctx.window=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(base,'engine/yysim-target-catalog.js'),'utf8'),ctx);
vm.runInContext(source,ctx);
const wait=()=>new Promise(r=>setImmediate(r));
const seedCtx=vm.createContext({self:{}});vm.runInContext(fs.readFileSync(path.join(base,'engine/shop-companion-live-worker.js'),'utf8'),seedCtx);
const motions=vm.runInContext(`(()=>{let s=fromTime(${now/1000});return Array.from({length:25},()=>{s=step(s);return roll(s)})})()`,seedCtx);
const rows=()=>els.ranks.children[0]?.children||[],paths=()=>rows().map(r=>r.children[0].children[1].textContent);
const footer=i=>rows()[i].children.find(x=>x.className?.startsWith('candidate-purchase ')).textContent;
const waitRank=async()=>{for(let i=0;i<600&&!els.rankStatus.textContent.includes('비교 완료');i++)await new Promise(r=>setTimeout(r,10));assert.match(els.rankStatus.textContent,/원시맥 비교 완료 · 31개$/)};
(async()=>{
 const api=ctx.NangmanShopCompanion.mount(host,null);
 assert(els.start.disabled);await wait();
 const save={CenterID:123456,MainRole:{ID:1},Roles:[{ID:10029}],Leavers:[{ID:10030}]};
 events['nangman-save-changed']({detail:save});assert(!els.start.disabled);assert.equal(els.role.options.length,8);assert(!els.role.options.some(o=>['10029','10030','10045'].includes(o.value)));
 els.goalSelect.children[0].children[1].children.find(x=>+x.dataset.goal===271).onclick();
 await els.start.onclick();const anchor=now;
 for(const n of motions){now+=1000;await buttons[n-1].onclick();await wait();if(els.obsStatus.textContent.includes('동작 검증 완료'))break}
 assert.match(els.lockStatus.textContent,/난수 확정.*2\/2 일치/);await waitRank();assert.equal(rows().length,31);assert.match(paths()[0],/경공 0 \/ 우편 0/);const observed=Number(els.n.textContent),motionNames=['—','제비','연기','직선'];assert.equal(paths()[1],'경공 1 / 우편 0');assert.equal(paths()[4],'경공 4 / 우편 0 또는 경공 1 / 우편 3');assert.equal(footer(1),'경공 1회 후 조건 확인 · '+motionNames[motions[observed]]);assert.equal(footer(4),'경공 4회 후 조건 확인 · '+motions.slice(observed,observed+4).map(m=>motionNames[m]).join(' → '));assert(!paths().some(x=>/제비|연기|직선/.test(x)));
 const compact=rows()[0].children.find(x=>x.className==='purple-compact-wrap').children[0];assert.deepEqual(Array.from(compact.children[0].children[0].children,x=>x.textContent),['자맥','간격','누적','직전 충돌맥']);assert(compact.children[1].children.length>0);
 await rows()[0].children[0].children[3].onclick();await wait();assert.equal(rows()[0].children.find(x=>x.className==='raw-inline').children[0].children[0].children[1].children.length,100);
 now=anchor+279999;await ctx.clockTick();assert.match(els.purchaseStatus.textContent,/구매 가능/);
 now=anchor+280000;await ctx.clockTick();await wait();assert.match(els.purchaseStatus.textContent,/구매 금지/);
 assert(rows().every((_,i)=>!/[→]|제비|연기|직선/.test(footer(i))));
 now=anchor+299999;await ctx.clockTick();assert.match(els.purchaseStatus.textContent,/구매 금지/);
 now=anchor+300000;await ctx.clockTick();await waitRank();assert.match(els.purchaseStatus.textContent,/구매 가능/);assert.match(paths()[0],/경공 0 \/ 우편 3/);assert(!paths().some(x=>/우편 0(?:\D|$)|만료/.test(x)));assert.match(paths()[3],/경공 3 \/ 우편 3.*경공 0 \/ 우편 6/);assert.equal(paths()[1],'경공 1 / 우편 3');assert.equal(footer(1),'경공 1회 후 조건 확인 · '+motionNames[motions[observed+3]]);assert.equal(footer(0),'현재 구매 가능');
 now=anchor+580000;await ctx.clockTick();assert.match(els.purchaseStatus.textContent,/구매 금지/);
 now=anchor+600000;await ctx.clockTick();await waitRank();assert.match(paths()[0],/경공 0 \/ 우편 6/);
 now=anchor+1200000;await ctx.clockTick();await waitRank();assert.match(els.purchaseStatus.textContent,/구매 가능/);assert.match(paths()[0],/경공 0 \/ 우편 12/);
 api.setSave(save);assert.match(els.lockStatus.textContent,/난수 확정/);api.setSave({...save,Roles:[...save.Roles,{ID:10031}]});assert.equal(rows().length,0);assert.match(els.lockStatus.textContent,/난수 확정 대기/);assert(!els.role.options.some(o=>o.value==='10031'));
 api.setSave(null);assert(els.start.disabled);
 console.log('PASS mounted site shared save, original WASM, 31 candidates, raw 100, mail blackout, expired paths hidden, 4th mail cycle, save replacement/unload');
})().catch(e=>{console.error(e);process.exitCode=1});
