'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(require('node:path').join(__dirname,'../engine/qibao-predictor.js'),'utf8');
const html=JSON.parse(source.match(/root.innerHTML=(.*);\n/)[1]);
class E{
 constructor(tag='DIV',value=''){this.tagName=tag;this.value=value;this.children=[];this.textContent='';this.disabled=false;this.dataset={};this.classes=new Set();this.classList={add:(v)=>this.classes.add(v),remove:(v)=>this.classes.delete(v),toggle:(v,b)=>b?this.classes.add(v):this.classes.delete(v),contains:v=>this.classes.has(v)}}
 append(...a){this.children.push(...a)} replaceChildren(...a){this.children=a} click(){if(!this.disabled)this.onclick?.()}
}
const els={};for(const m of html.matchAll(/<(\w+)\b[^>]*\bid="([^"]+)"[^>]*>/g))els[m[2]]=new E(m[1].toUpperCase(),m[0].match(/\bvalue="([^"]*)"/)?.[1]||'');
els.tz.value='9';els.start.value='1';els.end.value='7';
const modes=['direct','hp','hpRen','hpRenSpeed','max'].map(m=>{const e=new E('BUTTON');e.dataset.mode=m;return e});
const blobs=new Map();let serial=0,download='',downloadName='',downloadMime='';
class Blob{constructor(parts,opts){this.parts=parts;this.type=opts?.type}}
class Worker{constructor(url){if(process.env.NO_WORKER)throw Error('test Worker unavailable');this.vm={self:{postMessage:m=>queueMicrotask(()=>{if(!this.dead)this.onmessage?.({data:m})})}};vm.createContext(this.vm);vm.runInContext(blobs.get(url).parts.join(''),this.vm)}
 postMessage(m){queueMicrotask(()=>{if(!this.dead)this.vm.self.onmessage({data:m})})}terminate(){this.dead=true}}
const document={getElementById:id=>els[id],querySelectorAll:q=>modes,createElement:t=>{const e=new E(t.toUpperCase());if(t==='a')e.onclick=()=>{const b=blobs.get(e.href);download=b.parts.join('');downloadName=e.download;downloadMime=b.type};return e},addEventListener(){},activeElement:new E('BODY')};
const root={getElementById:id=>els[id],querySelectorAll:()=>modes,activeElement:null};const host={hidden:false,attachShadow(){this.shadowRoot=root;return root}};const window={};
const ctx={window,document,HTMLElement:E,Worker,Blob,URL:{createObjectURL:b=>{const k='b'+ ++serial;blobs.set(k,b);return k},revokeObjectURL(){}},setTimeout:cb=>queueMicrotask(cb),console};
vm.createContext(ctx);vm.runInContext(source,ctx);window.NangmanQibao.mount(host);window.NangmanQibao.mount(host);
const wait=()=>new Promise(r=>setImmediate(r));
const embedded={module:{exports:{}},self:{}};vm.runInNewContext(JSON.parse(source.match(/const workerSource=(.*);\n/)[1]),embedded);const {RNG,seek,dialogue,locate,plan,timingSearch}=embedded.module.exports;
function seqFor(seed,skip,n=26){const r=seek(seed,skip);return Array.from({length:n},()=>dialogue(r.next())).join('')}
function configure(seed,radius,skip){els.reset.click();els.tz.value='0';els.anchor.value=new Date(seed*1000).toISOString().slice(0,19);els.radius.value=String(radius);els.skip.value=String(skip);els.start.value='1';els.end.value='1'}
async function click(n){const b=els.choices.children[Number(n)-1];assert(!b.disabled,'dialogue button is disabled at '+els.seq.value.length);b.click();await wait();await wait()}
function preview(){return [0,1,2,3].map(i=>Number(els['preview'+i].textContent))}
(async()=>{
 assert(!els.example);
 const seed=1830000123,skip=19,obs=seqFor(seed,skip);
 configure(seed,1,32);
 for(const n of obs.slice(0,10))await click(n);
 assert.match(els.status.textContent,/후보 1개/);
 assert.equal(els.seq.value.length,10);
 assert.deepEqual(preview(),Array.from(plan(seed,skip,1,1,'direct',0,10).immediate));
 assert(els.generate.disabled);assert(els.save.disabled);
 await click(obs[10]);assert.equal(els.seq.value.length,11);assert.deepEqual(preview(),Array.from(plan(seed,skip,1,1,'direct',0,11).immediate));
 const wrong=String(1+Number(obs[11])%4);
 await click(wrong);assert.match(els.status.textContent,/불일치/);assert(els.generate.disabled);assert(els.save.disabled);assert(els.preview.classList.contains('hidden'));
 els.undo.click();await wait();await click(obs[11]);
 assert.match(els.status.textContent,/모두 일치/);assert(!els.generate.disabled);assert(!els.save.disabled);
 assert.deepEqual(preview(),Array.from(plan(seed,skip,1,1,'direct',0,12).immediate));
 els.save.click();assert.match(downloadName,/\.txt$/);assert.equal(downloadMime,'text/plain;charset=utf-8');assert(download.startsWith('\uFEFF'));assert(download.includes('총 관측: 12회'));assert(download.includes('관측 대사: '+obs.slice(0,10)));assert(download.includes('검증 대사: '+obs.slice(10,12)));assert(download.includes('초기화 시드: '+seed));assert(download.includes('실행 시각 대비 초기화 차이: 0초'));
 for(let index=1;index<5;index++){const mode=modes[index].dataset.mode;modes[index].click();await wait();const expected=plan(seed,skip,1,1,mode,2000000,12);assert.equal(els.total.textContent,'추가 대화 '+expected.total.toLocaleString('ko-KR')+'회');els.save.click();assert(download.includes('총 추가 대화: '+expected.total+'회'));assert(download.includes('추가 대화: '+expected.rows[0].count+'회'));const digits=download.split('전체 추가 대사 번호:\r\n')[1].trim().replace(/\r\n/g,'');assert.equal(digits,expected.rows[0].digits||'없음');}
 modes[0].click();await wait();
 console.log('PASS unique 10 / 11 / 12, real button input, mismatch correction and exact observed offset');
 // Construct a genuinely ambiguous 10-dialogue sample from independent seeds, not a built-in replay.
 const anchor=1830001000,rad=60,maxSkip=128,groups=new Map();
 for(let t=anchor-rad;t<=anchor+rad;t++){
  const all=seqFor(t,0,maxSkip+26);
  for(let k=0;k<=maxSkip;k++){
   const key=all.slice(k,k+10),a=groups.get(key)||[];a.push({seed:t,skip:k,obs:all.slice(k,k+26)});groups.set(key,a);
  }
 }
 const pair=[...groups.values()].find(a=>a.length>1&&a.some(x=>a.filter(y=>y.obs.slice(0,11)===x.obs.slice(0,11)).length===1));
 assert(pair);const target=pair.find(x=>pair.filter(y=>y.obs.slice(0,11)===x.obs.slice(0,11)).length===1);
 configure(anchor,rad,maxSkip);
 for(const n of target.obs.slice(0,10))await click(n);
 assert.match(els.status.textContent,/후보 [2-9][0-9]*개/);assert(els.generate.disabled);assert(els.preview.classList.contains('hidden'));
 await click(target.obs[10]);assert.match(els.status.textContent,/후보 1개/);
 await click(target.obs[11]);assert(els.generate.disabled);await click(target.obs[12]);assert(!els.generate.disabled);
 assert.equal(els.seq.value.length,13);assert.deepEqual(preview(),Array.from(plan(target.seed,target.skip,1,1,'direct',0,13).immediate));
 console.log('PASS ambiguous first ten: 11th accepted, candidate narrowed, 12/13th prospectively verified');
 // Future timing search in a separate range and mode; real observations remain intact.
 assert(!els.timeUseMeasured&&!els.timeSkip&&!els.timeObserved&&!els.timeDelay);
 els.timeUseRange.click();assert.equal(els.timeStart.value,els.start.value);

 const c={t:1834000000,seconds:83,start:7,end:7,mode:'hpRenSpeed',cap:10000,skip:0,observed:12,delay:0};
 els.timeAnchor.value=new Date(c.t*1000).toISOString().slice(0,19);
 for(const k of ['start','end','mode','seconds','cap'])els['time'+k[0].toUpperCase()+k.slice(1)].value=String(c[k]);
 const liveSeq=els.seq.value;els.timing.click();await wait();await wait();
 const expectedTime=timingSearch(c);assert.equal(els.seq.value,liveSeq);assert.equal(els.start.value,'1');
 assert.equal(els.timeResults.children.length,expectedTime.rows.length);
 assert.match(els.timeStatus.textContent,/전체 83초 검사 완료/);
 assert.match(els.timeStatus.textContent,new RegExp('범위 내 최소 '+expectedTime.rows[0].total.toLocaleString('ko-KR')+'회'));
 const first=els.timeResults.children[0];first.children[1].click();
 assert.equal(els.seq.value,'');assert.equal(els.start.value,'7');assert.equal(els.end.value,'7');assert(els.generate.disabled);assert(els.save.disabled);
 assert.match(els.timeSelected.textContent,/7~7번째/);
 const newSeed=expectedTime.rows[0].seed;els.radius.value='0';els.skip.value='0';
 for(const n of seqFor(newSeed,0,12))await click(n);
 assert.match(els.timeSelected.textContent,/실제 검증 위치 일치/);
 assert.equal(els.total.textContent,'추가 대화 '+expectedTime.rows[0].total.toLocaleString('ko-KR')+'회');els.save.click();assert(download.includes('공격 +50'));assert(download.includes('[7번째 복용]'));
 console.log('PASS independent time range 7-only, selected mode, recent calibration, candidate apply requires fresh 10+2, exact live result');
 els.timing.click();assert(!els.timeCancel.disabled);els.timeCancel.click();await wait();await wait();
 assert.match(els.timeStatus.textContent,/탐색 중단/);assert.equal(els.timeResults.children.length,0);
 console.log('PASS timing cancellation discards stale worker/fallback results');


 configure(seed,0,0);const exact=seqFor(seed,0);
 const missing=String(1+Number(exact[0])%4)+exact.slice(1,12);
 for(const n of missing)await click(n);
 assert.equal(els.seq.value.length,12);assert.match(els.status.textContent,/일치 후보 없음/);assert(els.generate.disabled);assert(els.save.disabled);
 els.reset.click();assert.equal(els.seq.value,'');assert(els.generate.disabled);
 console.log('PASS zero candidates: 11th and 12th still accepted, no fabricated prediction');
})().catch(e=>{console.error(e);process.exitCode=1});
