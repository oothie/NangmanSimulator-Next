'use strict';
// Browser integration checks with invented numeric state; no real account data.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
 if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
 fs.readFile(file,(error,body)=>{if(error){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm'}[path.extname(file)]||'application/octet-stream'});res.end(body);});
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const chrome=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
 assert.ok(chrome,'Chromium missing');
 const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--enable-precise-memory-info']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const metrics={};const time=()=>Number(process.hrtime.bigint())/1e6;const heap=()=>page.evaluate(()=>Number(performance.memory?.usedJSHeapSize)||null);
 const workerEvents=[];
 page.on('worker',worker=>{
  const kind=worker.url().match(/\/(tiger-native|treasure-native)-worker\.js(?:\?|$)/)?.[1];if(!kind)return;
  const entry={kind,started:time(),closed:null};workerEvents.push(entry);
  worker.on('close',()=>{entry.closed=time();});
 });
 async function assertWorkerClosed(kind,count){
  const deadline=time()+5000;
  while(time()<deadline&&workerEvents.filter(x=>x.kind===kind&&x.closed!==null).length<count)await new Promise(resolve=>setTimeout(resolve,20));
  assert.equal(workerEvents.filter(x=>x.kind===kind).length,count,'worker creation count '+kind);
  assert.equal(workerEvents.filter(x=>x.kind===kind&&x.closed!==null).length,count,'worker closure count '+kind);
  assert.equal(page.workers().filter(w=>w.url().includes(kind+'-worker.js')).length,0,'live worker after calculation '+kind);
 }

 const dropActionAudit=[];
 async function auditDropAction(selector){
  for(const theme of ['paper','ink']){
   await page.locator('#'+theme).click();
   const ratio=await page.locator(selector).evaluate(el=>{
    const style=getComputedStyle(el),lum=v=>v.match(/[0-9.]+/g).slice(0,3).map(Number).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
    const a=lum(style.color),b=lum(style.backgroundColor);
    return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
   });
   dropActionAudit.push({selector,theme,ratio});
   assert.ok(ratio>=4.5,'drop action contrast '+selector+' '+theme+' '+ratio);
  }
  await page.locator('#paper').click();
 }
 const errors=[],leaks=[];let questRequests=0;page.on('pageerror',e=>errors.push(String(e)));page.on('request',r=>{if(new URL(r.url()).pathname.endsWith('/data/quest-60014.json'))questRequests++});
 page.on('request',r=>{if((r.postData()||'').includes('SYNTHETIC_NATIVE_UI'))leaks.push(r.url())});
 page.on('dialog',d=>d.accept());
 await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'});
 assert.equal(questRequests,0,'home must not request quest catalogue');
 metrics.home=await page.evaluate(()=>{const n=performance.getEntriesByType('navigation')[0];return {domInteractiveMs:Math.round(n.domInteractive),domContentLoadedMs:Math.round(n.domContentLoadedEventEnd||n.domContentLoadedEventStart),jsHeapBytes:Number(performance.memory?.usedJSHeapSize)||null};});
 // Dynamic mobile table metadata: header text, spans and opt-out must remain in sync.
 await page.evaluate(()=>{
  const host=document.createElement('div');host.id='responsiveRegression';
  host.innerHTML='<table><thead><tr><th>A</th><th>B</th><th>C</th><th>D</th><th>E</th></tr></thead><tbody><tr><td colspan="5">empty</td></tr></tbody></table>';
  document.body.append(host);window.NangmanResponsive.observe(host);
 });
 await page.locator('#responsiveRegression [data-mobile-span]').waitFor();
 await page.evaluate(()=>{const r=document.querySelector('#responsiveRegression tbody tr');r.cells[0].colSpan=1;for(let i=0;i<4;i++)r.insertCell().textContent='data';});
 await page.waitForFunction(()=>{const t=document.querySelector('#responsiveRegression table');return t.tBodies[0].rows[0].cells[0].dataset.mobileLabel==='A'&&!t.querySelector('[data-mobile-span]');});
 await page.evaluate(()=>{document.querySelector('#responsiveRegression th').firstChild.data='Changed';});
 await page.waitForFunction(()=>document.querySelector('#responsiveRegression td').dataset.mobileLabel==='Changed');
 await page.evaluate(()=>{document.querySelector('#responsiveRegression table').dataset.mobileOptout='true';});
 await page.waitForFunction(()=>!document.querySelector('#responsiveRegression .responsive-rows,[data-mobile-label]#responsiveRegression'));
 assert.equal(await page.locator('#responsiveRegression [data-mobile-label]').count(),0);
 await page.evaluate(()=>{delete document.querySelector('#responsiveRegression table').dataset.mobileOptout;});
 await page.locator('#responsiveRegression .responsive-rows').waitFor();
 await page.evaluate(()=>{document.querySelector('#responsiveRegression td').rowSpan=2;});
 await page.waitForFunction(()=>!document.querySelector('#responsiveRegression .responsive-rows'));
 await page.evaluate(()=>{document.querySelector('#responsiveRegression td').rowSpan=1;});
 await page.locator('#responsiveRegression .responsive-rows').waitFor();
 await page.evaluate(()=>{
  const host=document.querySelector('#responsiveRegression'),inner=host.querySelector('table'),outer=document.createElement('table');
  outer.innerHTML='<tbody><tr><td></td></tr></tbody>';outer.id='responsiveOuter';host.append(outer);outer.rows[0].cells[0].append(inner);
 });
 await page.waitForFunction(()=>!document.querySelector('#responsiveOuter table').classList.contains('responsive-rows')&&!document.querySelector('#responsiveOuter table [data-mobile-label]'));
 await page.evaluate(()=>{const outer=document.querySelector('#responsiveOuter');outer.before(outer.querySelector('table'));outer.remove()});
 await page.locator('#responsiveRegression .responsive-rows').waitFor();
 await page.setViewportSize({width:1000,height:844});
 await page.waitForFunction(()=>!document.querySelector('#responsiveRegression .responsive-rows,[data-mobile-label]#responsiveRegression'));
 assert.equal(await page.locator('#responsiveRegression [data-mobile-label]').count(),0);
 await page.evaluate(()=>{document.querySelector('#responsiveRegression th').textContent='Desktop';});
 await page.setViewportSize({width:390,height:844});
 await page.waitForFunction(()=>document.querySelector('#responsiveRegression td').dataset.mobileLabel==='Desktop');
 await page.locator('#responsiveRegression').evaluate(el=>el.remove());
 console.log('PASS responsive dynamic header, span, opt-out, and breakpoint transitions');
 // Production styles, no real account data: long comparison/strategy content
 // must expand the document; every dungeon quality chip must remain readable.
 await page.evaluate(()=>{
  const host=document.createElement('section');host.id='responsiveScrollAudit';
  for(const cls of ['account-compare-scroll','account-account-table','market-strategy-steps']){
   const node=document.createElement('div');node.className=cls;
   const content=document.createElement('div');content.style.height='1000px';content.textContent='긴 기록';
   node.append(content);host.append(node);
  }
  const grades=document.createElement('div');grades.className='dungeon-131';
  ['백색','녹색','청색','자색'].forEach((label,i)=>{
   const b=document.createElement('b');b.className='dun-quality grade-'+(i+1);b.textContent=label;grades.append(b);
  });
  host.append(grades);document.body.append(host);
 });
 for(const theme of ['paper','ink']){
  await page.locator('#'+theme).click();
  for(const width of [360,390,768]){
   await page.setViewportSize({width,height:844});
   const audit=await page.locator('#responsiveScrollAudit').evaluate(host=>{
    const lum=color=>{const rgb=color.match(/[0-9.]+/g).slice(0,3).map(Number).map(x=>{const v=x/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];};
    return {scrolls:[...host.children].slice(0,3).map(el=>({overflow:getComputedStyle(el).overflowY,sh:el.scrollHeight,ch:el.clientHeight})),
     contrast:[...host.querySelectorAll('.dun-quality')].map(el=>{const c=getComputedStyle(el),a=lum(c.color),b=lum(c.backgroundColor);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);})};
   });
   assert.ok(audit.scrolls.every(x=>x.overflow==='visible'&&x.sh<=x.ch+2),'nested scroll '+theme+'/'+width+': '+JSON.stringify(audit));
   assert.ok(audit.contrast.every(x=>x>=4.5),'dungeon grade contrast '+theme+'/'+width+': '+JSON.stringify(audit));
  }
 }
 await page.locator('#responsiveScrollAudit').evaluate(el=>el.remove());
 await page.locator('#paper').click();await page.setViewportSize({width:390,height:844});
 console.log('PASS 18 mobile scroll wrapper checks and 24 dungeon grade contrast checks');

 const fake={MakeRnd:{Seeds:{},LuckySeeds:{},IDSeeds:{},MakeLucky:{},RedSeeds:{5707:123456}},MainRole:{ID:10044,Name:'SYNTHETIC_NATIVE_UI',Level:100,Lv:100,ZiZhi:153,Sex:1},Items:[],Rnds:{Sds:{seed_32600:17,seed_32601:29,seed_32224:41,rollenemy_sfj:43,seed_35256:47,rollenemy_tomb:53,rollenemy_mobei:59,battle_cbt_Adventure:61}},globalVariable:{rollenemy_sfj2:250,rollenemy_mobei2:250,rollenemy_tomb2:300,eat_2659:0},Branch:{},RealTime:1700000000};
 await page.locator('#file').setInputFiles({name:'synthetic-ui.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fake))});
 await page.waitForFunction(()=>document.getElementById('topSaveStatus').textContent.includes('세이브 연결'));
 await page.waitForFunction(async()=>!!(await window.NangmanPrivateSave.read())?.data?.MakeRnd);
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.getElementById('topSaveStatus').textContent.includes('세이브 연결'));
 const firstEquip=time();await page.locator('[data-view="equip"]').click();
 await page.locator('[data-module-tab="equip:jianwangAuto"]').click();
 await page.locator('#autoJianwangStartSword').waitFor({state:'visible',timeout:30000});
 metrics.firstEquipmentMs=Math.round(time()-firstEquip);metrics.firstEquipmentHeapBytes=await heap();
 assert.equal(await page.locator('#autoJianwangStartSword').inputValue(),'__provider__');
 assert.equal(await page.locator('#btnAutoJianwangPredict').isEnabled(),true);
 await page.locator('[data-module-tab="equip:jianwang"]').click();
 await page.locator('#jianwangEquipSelect').waitFor({state:'visible'});
 await page.locator('[data-view="character"]').click();
 assert.ok((await page.locator('#topSaveStatus').innerText()).includes('세이브 연결'));
 const warmEquip=time();await page.locator('[data-view="equip"]').click();
 await page.locator('[data-module-tab="equip:jianwangAuto"]').click();
 await page.locator('#autoJianwangStartSword').waitFor({state:'visible'});
 metrics.warmEquipmentMs=Math.round(time()-warmEquip);metrics.warmEquipmentHeapBytes=await heap();
 assert.equal(await page.locator('#autoJianwangStartSword').inputValue(),'__provider__');
 await page.locator('[data-view="drop"]').click();
 await page.locator('[data-drop-mode="tiger"]').click();
 await page.locator('#tigerDropHost #btnPreview').waitFor();
 await page.locator('#tigerDropHost #previewCount').fill('8');
 await page.locator('#tigerDropHost #btnPreview').click();
 await page.locator('.tiger-table-section').nth(1).waitFor({timeout:30000});
 assert.equal(await page.locator('.tiger-table-section tbody tr').count(),16);
 assert.equal(await page.locator('#tigerDropHost iframe').count(),0);
 await page.locator('#tigerDropHost #targetBones').fill('1');
 await page.locator('#tigerDropHost #btnSearch').click();
 await page.locator('#tigerDropHost #resultContent').waitFor({timeout:30000});
 assert.ok(await page.locator('#tigerDropHost #resultList').innerText());
 await assertWorkerClosed('tiger-native',2);
 await auditDropAction('#tigerDropHost #btnSearch');
 for(const width of [360,390,768]){
 await page.setViewportSize({width,height:844});
 await page.waitForTimeout(100);
 const size=await page.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}));
 assert.ok(size.sw<=size.cw+2,'tiger page width '+width+': '+JSON.stringify(size));
 }
 await page.locator('[data-view="quest"]').click();
 await page.waitForFunction(()=>Object.keys(window.NANGMAN_QUEST_60014?.quests||{}).length===738);
 assert.equal(questRequests,1,'first quest open loads catalogue only once');
 await page.locator('[data-view="drop"]').click();
 await page.locator('[data-drop-mode="tiger"]').click();
 assert.equal(await page.locator('#tigerDropHost #previewCount').inputValue(),'8');
 assert.equal(await page.locator('.tiger-table-section tbody tr').count(),16);
 await page.locator('[data-view="equip"]').click();
 await page.locator('[data-module-tab="equip:max"]').click();
 const maxSheet=page.locator('.native-max-sheet');
 await maxSheet.locator('table tbody tr').first().waitFor({timeout:15000});
 assert.equal(await page.locator('#equipmentWorkspace iframe:visible').count(),0);
 for(const kind of ['craft','refine']){
  await maxSheet.locator('[data-kind="'+kind+'"]').click();
  for(const width of [360,390,768]){
   await page.setViewportSize({width,height:844});await page.waitForTimeout(150);
   const size=await maxSheet.evaluate(el=>{
    const root=el.shadowRoot,doc=document.documentElement;
    return {sw:doc.scrollWidth,cw:doc.clientWidth,host:el.clientWidth,
     tables:[...root.querySelectorAll('table')].map(t=>({width:t.clientWidth,parent:t.parentElement.clientWidth})),
     clipped:[...root.querySelectorAll('td')].filter(td=>td.scrollWidth>td.clientWidth+2).length};
   });
   assert.ok(size.sw<=size.cw+2,'max page width '+width+': '+JSON.stringify(size));
   assert.ok(size.tables.length&&size.tables.every(t=>t.width<=t.parent+2),'max table fit '+width+': '+JSON.stringify(size));
   assert.equal(size.clipped,0,'max values clipped '+width+': '+JSON.stringify(size));
  }
  await maxSheet.locator('#filter').fill('청운 추');
  assert.equal(await maxSheet.locator('.item').count(),1);
  await maxSheet.locator('#filter').fill('');
  assert.ok(await maxSheet.locator('table tbody tr').count()>0);
 }

 await page.locator('[data-view="drop"]').click();
 await page.locator('[data-drop-mode="wild"]').click();
 const defaultWild=await page.evaluate(()=>{
  const node=document.querySelector('.native-drop-host'),select=node?.shadowRoot?.getElementById('wildTarget');
  return select?{selected:select.value,available:[...select.options].filter(x=>!x.textContent.includes('예측 정보 없음')&&!x.textContent.includes('세이브 필요')).map(x=>x.value),enabled:!node.shadowRoot.getElementById('wildRun').disabled}:null;
 });
 assert.ok(defaultWild?.available.length&&defaultWild.available.includes(defaultWild.selected)&&defaultWild.enabled,'field default must select a calculable region');
 const expectWild=await page.evaluate(save=>{
  const i=window.SBJWildCatalog.findIndex(x=>x.npcId===32224);
  const t=window.SBJWildCatalog[i],data=window.SBJWildDrop.open(save,t);
  const rows=window.SBJWildDrop.predict(data,t,{pad:0,count:2000,interval:30,bait:'normal',time:1700000000},window.EQUIP_DATA.equipment);
  return {i,shown:rows.filter(x=>!x.padding&&x.itemId&&x.color>=1&&x.color<=4).map(x=>({round:x.serial+'회 사냥',name:window.EQUIP_DATA.equipment[x.itemId]?.koName||'장비 '+x.itemId,grade:['','백색','녹색','청색','자색'][x.color]}))};
 },fake);
 await page.locator('#wildTarget').selectOption(String(expectWild.i));
 await page.locator('#wildCount').fill('2000');
 await page.locator('#wildRun').click();
 const readWild=()=>page.locator('#wildResults .drop-row').evaluateAll(rows=>rows.map(x=>({round:x.querySelector('.round').textContent,name:x.querySelector('strong').textContent,grade:x.querySelector('.quality').textContent})));
 let displayed=await readWild();
 while(await page.locator('#wildNext').isVisible()&&await page.locator('#wildNext').isEnabled()){await page.locator('#wildNext').click();displayed.push(...await readWild());}
 assert.deepEqual(displayed,expectWild.shown,'all field results must match original including true round numbers');
 for(const width of [360,390,768]){await page.setViewportSize({width,height:844});await page.waitForTimeout(100);const size=await page.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}));assert.ok(size.sw<=size.cw+2,'field width '+width+': '+JSON.stringify(size));}
 const expectTomb=await page.evaluate(save=>{
  const i=window.SBJWildCatalog.findIndex(x=>x.kind==='tomb');
  const rows=window.SBJTombDrop.predict(window.SBJTombDrop.open(save),{pad:0,count:100,order:'verified',equipment:window.EQUIP_DATA.equipment});
  return {i,rounds:rows.filter(x=>!x.padding&&x.itemId&&x.color>=1&&x.color<=4).map(x=>x.serial+'회 사냥')};
 },fake);
 await page.locator('#wildTarget').selectOption(String(expectTomb.i));await page.locator('#wildCount').fill('100');await page.locator('#wildRun').click();
 assert.deepEqual((await readWild()).map(x=>x.round),expectTomb.rounds,'Diling uses same original result order');
 await page.locator('[data-drop-mode="treasure"]').click();
 const expectedTreasure=await page.evaluate(save=>{
  const r=window.SBJTreasureV7.forecastSeries(save,{today:100,daily:100,days:60,tombEnabled:false});
  const point=p=>p?(p.date||(p.day===0?'당일':p.day+'일 후'))+' · '+p.round+'회차':'이미 생성';
  return Object.entries(r.results).map(([name,p])=>({name,rows:p.rows.map((x,i)=>[String(i+1),point(x.generation),x.payout?point(x.payout):'기간 내 미지급',x.item||'일반 보물 단서'])}));
 },fake);
 await page.locator('#treasureRun').click();
 await page.locator('#treasureResults .region').nth(2).waitFor({timeout:30000});
 const readTreasure=()=>page.locator('#treasureResults .region').evaluateAll(nodes=>nodes.map(x=>({name:x.querySelector('h3').textContent,rows:Array.from(x.querySelectorAll('tbody tr'),r=>Array.from(r.cells,c=>c.textContent))})));
 assert.deepEqual(await readTreasure(),expectedTreasure,'worker and original 60-day model must agree');
 await assertWorkerClosed('treasure-native',1);
 // Repeat the identical public synthetic calculation twice and verify each
 // dedicated worker actually closes in Chromium, not only its JS reference.
 for(let i=2;i<=3;i++){
  await page.locator('#treasureRun').click();
  await page.locator('#treasureResults .region').nth(2).waitFor({timeout:30000});
  assert.deepEqual(await readTreasure(),expectedTreasure);
  await assertWorkerClosed('treasure-native',i);
 }
 metrics.nonWashWorkerLifetimes=workerEvents.map(x=>({kind:x.kind,lifetimeMs:Math.round(x.closed-x.started)}));
 console.log('NON_WASH_WORKER_LIFETIMES '+JSON.stringify(metrics.nonWashWorkerLifetimes));
 await auditDropAction('#treasureRun');

 assert.equal(await page.locator('#dropWorkspace iframe').count(),0);
 for(const width of [360,390,768]){
  await page.setViewportSize({width,height:844});await page.waitForTimeout(120);
  const size=await page.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}));
  assert.ok(size.sw<=size.cw+2,'treasure page width '+width+': '+JSON.stringify(size));
 }
 await page.locator('[data-drop-mode="wild"]').click();
 assert.equal(await page.locator('#wildCount').inputValue(),'100');
 await page.locator('[data-drop-mode="treasure"]').click();
 assert.deepEqual(await readTreasure(),expectedTreasure);
 console.log('PASS native field (2000 rounds), Diling, treasure worker (60 days) exact parity and retained results');

 const wasmParity=await page.evaluate(async()=>{
  const {NativeWorkerEngine}=await import('./engine/native-worker-engine.js');
  const {LocalEngine}=await import('./engine/local-engine-bridge.js');
  const native=new NativeWorkerEngine('./vendor/yysim/engine-worker.js?rev=1','yysim-wash');
  const legacy=new LocalEngine('./vendor/yysim/engine-host.html','yysim-wash');
  const norm=x=>Array.isArray(x)?x.map(norm):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,norm(x[k])])):x;
  const same=(a,b)=>JSON.stringify(norm(a))===JSON.stringify(norm(b));
  try{
   await Promise.all([native.call('init'),legacy.call('init')]);
   const base=await legacy.call('state');if(!base)throw Error('original init state missing');
   const state={...base,mode:'seed',seed:73,luck_seed:0,luck_seed_inited:false,role_id:10044,rng_variant:'73324',zizhi:153,sex:1,vip:1,talents:[],tal_lucky:0,has_bag_pills:true,bag_pills:1000,global_vars:{},born_rc:0,has_born_talent:false};
   const [left,right]=await Promise.all([native.call('set-state',state),legacy.call('set-state',state)]);
   const [p1,p2]=await Promise.all([native.call('preview',{count:40}),legacy.call('preview',{count:40})]);
   const [w1,w2]=await Promise.all([native.call('wash',{count:3}),legacy.call('wash',{count:3})]);
   const [c1,c2]=await Promise.all([native.call('talent-constraints'),legacy.call('talent-constraints')]);
   const diffs=[];function compare(a,b,p=''){if(same(a,b))return;if(a&&b&&typeof a==='object'&&typeof b==='object'){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))compare(a[k],b[k],p+'.'+k);}else diffs.push(p);}
   compare(w1,w2);
   const [beforeA,beforeB]=await Promise.all([native.call('set-state',state),legacy.call('set-state',state)]);
   const params={desiredIds:[271],maxPad:0,horizon:40,topN:2,searchMode:'quick'};
   let progressA=0,progressB=0;
   const [searchA,searchB]=await Promise.all([native.call('auto-search',params,()=>progressA++),legacy.call('auto-search',params,()=>progressB++)]);
   const [afterA,afterB]=await Promise.all([native.call('state'),legacy.call('state')]);
   return {state:same(left,right),preview:same(p1,p2),wash:same(w1,w2),constraints:same(c1,c2),worker:!!native.worker,diffs:diffs.slice(0,40),search:same(searchA.result.routes,searchB.result.routes)&&same(searchA.result.error,searchB.result.error),progress:progressA>0&&progressB>0,isolated:same(beforeA,afterA)&&same(beforeB,afterB)};
  }finally{native.close();legacy.close();}
 });
 assert.deepEqual(wasmParity,{state:true,preview:true,wash:true,constraints:true,worker:true,diffs:[],search:true,progress:true,isolated:true});
 console.log('PASS original yy-sim worker state, preview, wash, constraints and automatic search parity');
 await page.locator('[data-view="quest"]').click();
 assert.equal(questRequests,1,'returning to quest must use cached catalogue');
 const second={...fake,EncryptDepots:{fmz_taiqingdan:{Depots:{}}},MainRole:{...fake.MainRole,Name:'SYNTHETIC_SECOND_UI',EatDrugs:{2617:7}},Leavers:[{ID:10099,Name:'SYNTHETIC_DEPARTED_UI',Level:100,EatDrugs:{2617:3}}],globalVariable:{...fake.globalVariable,fmz_Taiqing:1,'2633_10044':2,'2633_10099':5,'seahit10099':42,join_LiuShanMen:1,lv_LiuShanMen:5,'3255_atk':53,'2660_hp':42,ng_addmaxhp:3,ng_addmaxzq:100,home_ssrx_max:31,duanwu_qc_mulan:1,first_3746:1,'3765_10044':4,'3766_10044':2,'3767_10044':3,'3768_10044':1}};
 const switchTime=time();await page.locator('#file').setInputFiles({name:'synthetic-second.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(second))});
 await page.locator('[data-view="character"]').click();await page.locator('[data-module-tab="character:consumable"]').click();
 await page.locator('.wr-name').filter({hasText:'SYNTHETIC_SECOND_UI'}).waitFor();
 assert.equal(await page.locator('.growth-record-tile').filter({hasText:'대력환'}).locator('.account-count').innerText(),'7 / 300');
 assert.equal(await page.locator('.growth-record-tile').filter({hasText:'용호단'}).locator('.account-count').innerText(),'2 / 5');

 const hiddenGrowth=/남궁 선배 경락 조율|단전 상한 증가|석쇄력 겨루기|가택 석쇄 힘겨루기|미나리만두|부추만두|돼지고기만두|소고기만두|단오절 목란탕|납팔죽/;
 assert.equal(await page.locator('.growth-record-tile,.growth-record-group').filter({hasText:hiddenGrowth}).count(),0);
 await page.locator('[data-module-tab="character:training"]').click();
 assert.equal(await page.locator('.growth-record-tile,.growth-record-group').filter({hasText:hiddenGrowth}).count(),0);
 const contribution=page.locator('details.compact-reference').filter({hasText:'습득 무학별 수련 기여분'});
 assert.equal(await contribution.evaluate(el=>el.open),false);
 await contribution.locator('summary').click();
 assert.equal(await contribution.locator('table').isVisible(),true);
 await contribution.locator('summary').click();
 assert.equal(await contribution.locator('table').isVisible(),false);
 await page.locator('[data-module-tab="character:other"]').click();
 assert.equal(await page.locator('.yy-progress-row').filter({hasText:hiddenGrowth}).count(),0);
 metrics.replacementToCharacterMs=Math.round(time()-switchTime);

 await page.locator('[data-view="account"]').click();
 await page.locator('[data-account-growth="consumable"]').click();
 await page.locator('[data-growth-scope="departed"]').click();
 const departed=page.locator('.growth-role-card').filter({hasText:'SYNTHETIC_DEPARTED_UI'});
 await departed.waitFor();
 assert.equal(await page.locator('.growth-record-tile,.growth-record-group').filter({hasText:hiddenGrowth}).count(),0);
 assert.equal(await departed.locator('.growth-record-tile').filter({hasText:'대력환'}).locator('.account-count').innerText(),'3 / 300');
 assert.equal(await departed.locator('.growth-record-tile').filter({hasText:'용호단'}).locator('.account-count').innerText(),'5 / 5');
 await page.locator('[data-account-growth="training"]').click();
 await page.locator('[data-growth-scope="main"]').click();
 const mainGrowth=page.locator('.growth-role-card').filter({hasText:'SYNTHETIC_SECOND_UI'});
 assert.equal(await page.locator('.growth-record-tile,.growth-record-group').filter({hasText:hiddenGrowth}).count(),0);
 const currentFaction=mainGrowth.locator('.growth-record-group').filter({hasText:'육선문 용두 정련'});
 const priorFaction=mainGrowth.locator('.growth-record-group').filter({hasText:'구혼각 혈지 정련'});
 assert.equal(await currentFaction.locator('.yy-progress-row').filter({hasText:'공격'}).locator('.account-count').innerText(),'53 / 50+');
 assert.equal(await priorFaction.locator('.yy-progress-row').filter({hasText:'기혈'}).locator('.account-count').innerText(),'42 / 200+');
 assert.ok((await priorFaction.innerText()).includes('기존 수련 기록 · 현재 개방 미확인'));
 console.log('PASS actual account main faction training histories and soft-cap display');
 await page.locator('[data-growth-scope="departed"]').click();
 assert.equal(await departed.locator('.growth-record-tile').filter({hasText:'해도 파도 수련'}).locator('.account-count').innerText(),'42 / 100');
 await departed.locator('[data-growth-detail]').click();
 await page.locator('.wr-name').filter({hasText:'SYNTHETIC_DEPARTED_UI'}).waitFor();
 console.log('PASS actual departed character pill, training and detail navigation');

 await page.locator('[data-view="quest"]').click();
 await page.locator('[data-module-tab="quest:before"]').click();
 await page.locator('#questSearch').fill('장생의 길');
 const recoveredQuest=page.locator('[data-quest-detail-id="707"]');
 await recoveredQuest.waitFor({timeout:30000});
 assert.ok((await recoveredQuest.locator('summary').innerText()).includes('원본 실행 완료 확인'));
 await recoveredQuest.locator('summary').click();
 await recoveredQuest.locator('.quest-field').filter({hasText:'원본 실행 완료 근거'}).waitFor();
 assert.ok((await recoveredQuest.innerText()).includes('인게임 도감의 완료값 및 점수는 별도로 유지'));
 await page.locator('#questSearch').fill('');
 await page.locator('[data-module-tab="quest:done"]').click();
 assert.equal(await page.locator('[data-quest-detail-id="707"]').count(),0);
 console.log('PASS actual quest source-confirmed completion distinct from raw catalogue state');


 // A fresh generated equipment fixture, never imported player values.
 const third={...second,MakeRnd:{...second.MakeRnd,Seeds:Object.fromEntries(Array.from({length:9},(_,i)=>[i+1,{9:12345,10:23456}])),MakeLucky:{4009:{count:10},4019:{count:10},4020:{count:10},4021:{count:10}},LuckySeeds:{4009:1234,4019:2345,4020:3456,4021:4567}},
 Equips:Array.from({length:32},(_,i)=>({ID:4022,OnlyID:i+1,Color:3+(i%2),S:101+i,CZSeed:201+i,MJSeed:301+i,EnExts:Array.from({length:2+(i%2)},()=>({Key:'atk_add',Value:20+i}))}))};
 await page.locator('#file').setInputFiles({name:'synthetic-equipment.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(third))});
 await page.waitForFunction(async()=> (await window.NangmanPrivateSave.read())?.filename==='synthetic-equipment.json');
 await page.locator('[data-view="equip"]').click();await page.locator('[data-module-tab="equip:owned"]').click();
 await page.locator('#oq').waitFor();await page.locator('#oq').fill('4022');
 console.log('OWNED_NAV_FIXTURE '+JSON.stringify(await page.locator('#olist').evaluate(el=>({rows:el.querySelectorAll('[data-owned-nav]').length,text:el.textContent.slice(0,160),groups:[...el.querySelectorAll('details')].map(x=>({open:x.open,summary:x.querySelector('summary')?.textContent}))}))));
 await page.locator('[data-owned-nav="29"]').waitFor({timeout:10000});await page.locator('[data-owned-nav="29"]').click();
 const detailAudit=[];
 const inspectDetail=()=>page.locator('#dtop233').evaluate(root=>{
  const bounds=root.getBoundingClientRect(),within=r=>r.left>=bounds.left-2&&r.right<=bounds.right+2;
  const visible=el=>el.getClientRects().length&&getComputedStyle(el).visibility==='visible'&&el.getBoundingClientRect().width>0;
  const outside=[...root.querySelectorAll('button:not([disabled]),input:not([type="checkbox"]),select,.rk240-slot,.picker237,.rk-grade256,.detail-table218')].filter(visible).filter(el=>!within(el.getBoundingClientRect())).map(el=>({id:el.id,cls:el.className,text:el.textContent.trim().slice(0,45)}));
  const parse=v=>{const n=v.match(/[0-9.]+/g)?.map(Number);return n&&n.length>=3?[n[0],n[1],n[2],n[3]??1]:null};
  const blend=(fg,bg)=>[0,1,2].map(i=>fg[i]*fg[3]+bg[i]*(1-fg[3])).concat(1);
  const lum=v=>v.slice(0,3).map(n=>n/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
  const ratios=[...root.querySelectorAll('.quality226,.rk-grade256,td.clg1,td.clg2,td.clg3,td.clg4')].filter(visible).map(el=>{
   const colors=[];for(let p=el;p;p=p.parentElement){const c=parse(getComputedStyle(p).backgroundColor);if(c&&c[3]>0)colors.push(c);if(c?.[3]===1)break;}
   let bg=[255,255,255,1];for(const c of colors.reverse())bg=blend(c,bg);
   const fg=parse(getComputedStyle(el).color);const a=lum(blend(fg,bg)),b=lum(bg);
   return {label:el.textContent.trim().slice(0,35),ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05)};
  });
  return {outside,ratios};
 });
 const pos=()=>page.locator('nav[aria-label="목록 장비 이동"] b').innerText();
 assert.equal(await pos(),'30 / 32');
 assert.equal(await page.locator('#dxlp .chip.on').innerText(),'전체 옵션');
 assert.equal(await page.locator('#dxlm .chip.on').innerText(),'예산 내 최고');

 await page.locator('#dtabs button').filter({hasText:/^촉련$/}).click();
 await page.locator('#dclmode').waitFor();
 for(const mode of ['전체 시퀀스','목표 %']){
  await page.locator('#dclmode button').filter({hasText:new RegExp('^'+mode+'$')}).click();
  for(const theme of ['paper','ink'])for(const width of [360,390,768]){
   await page.setViewportSize({width,height:844});await page.locator('#'+theme).click();
   const audit=await inspectDetail();detailAudit.push({theme,width,tab:'촉련 '+mode,outside:audit.outside,contrast:audit.ratios.filter(x=>x.ratio<4.5),count:audit.ratios.length});
  }
 }
 await page.locator('#paper').click();await page.setViewportSize({width:390,height:844});
 await page.locator('#dtabs button').filter({hasText:/^정련$/}).click();
 await page.locator('#detailNext233').click();assert.equal(await pos(),'31 / 32');
 await page.locator('#detailNext233').click();assert.equal(await pos(),'32 / 32');
 assert.equal(await page.locator('#detailNext233').isDisabled(),true);
 await page.locator('#detailPrev233').click();assert.equal(await pos(),'31 / 32');
 await page.locator('#dback233').click();await page.locator('[data-owned-nav="30"]').waitFor();
 assert.equal(await page.locator('[data-owned-nav="0"]').count(),1);assert.equal(await page.locator('[data-owned-nav]').count(),32,'all owned rows visible');
 await page.locator('[data-module-tab="equip:region"]').click();
 await page.locator('#elv button').filter({hasText:/^90급$/}).click();
 await page.locator('#eline button').filter({hasText:'단조 재료'}).click();
 await page.locator('#epart button').first().click();await page.locator('#eeq button').first().click();
 await page.locator('#regionBody225 .region-click231').first().waitFor({timeout:30000});
 assert.equal(await page.locator('#regionBody225 tr').count(),100,'default region page displays 100 rows');
 await page.locator('#regionCount225').selectOption('200');
 await page.locator('[data-region-kind="normal"][data-region-at="99"].region-click231').first().waitFor({timeout:30000});
 assert.equal(await page.locator('#regionBody225 tr').count(),100,'200 predictions still display 100 at a time');
 await page.locator('[data-region-kind="normal"][data-region-at="99"].region-click231').first().click();
 assert.ok((await pos()).startsWith('100 /'));
 await page.locator('#detailNext233').click();assert.ok((await pos()).startsWith('101 /'));
 await page.locator('#detailPrev233').click();assert.ok((await pos()).startsWith('100 /'));
 await page.locator('#detailNext233').click();await page.locator('#dback233').click();
 await page.locator('[data-region-kind="normal"][data-region-at="100"].region-click231').first().waitFor({timeout:30000});
 assert.equal(await page.locator('#regionBody225 tr').count(),100);assert.equal(await page.locator('[data-region-kind="normal"][data-region-at="0"]').count(),0);
 await page.locator('#regionPityBody352 .region-click231').first().waitFor();
 await page.locator('#regionPityBody352 .region-click231').first().click();
 assert.equal(await page.locator('#detailPrev233').isDisabled(),true);
 assert.ok((await page.locator('.rk-detail-head233').innerText()).includes('천장'));
 await page.locator('#dback233').click();
 console.log('PASS owned and regional normal/pity detail navigation, list restoration and boundary controls');

 // Actual unique 100-row list, last-item navigation and return.
 await page.locator('[data-module-tab="equip:unique"]').click();
 await page.locator('[data-uid="5821"]').click();
 await page.locator('#useq [data-urow="99"]').first().waitFor({timeout:30000});
 assert.equal(await page.locator('#useq tbody tr').count(),100);
 await page.locator('#useq [data-urow="99"]').first().click();
 assert.equal(await pos(),'100 / 100');assert.equal(await page.locator('#detailNext233').isDisabled(),true);
 await page.locator('#detailPrev233').click();assert.equal(await pos(),'99 / 100');
 await page.locator('#dback233').click();await page.locator('#useq [data-urow="98"]').first().waitFor();
 console.log('PASS actual unique crafting 100 rows, last detail and return');
 // The public catalogue intentionally excludes tier 80 and below.
 // Exercise the actually available tier 90 with absent shared crafting state.
 const missingCraft={...third,MakeRnd:{...third.MakeRnd,Seeds:Object.fromEntries(Array.from({length:9},(_,i)=>[i+1,{9:null,10:23456}]))}};
 await page.locator('#file').setInputFiles({name:'synthetic-missing-craft.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(missingCraft))});
 await page.waitForFunction(async()=> (await window.NangmanPrivateSave.read())?.filename==='synthetic-missing-craft.json');
 await page.locator('[data-view="equip"]').click();await page.locator('[data-module-tab="equip:region"]').click();
 await page.locator('#elv button').filter({hasText:/^90급$/}).click();
 await page.locator('#eline button').filter({hasText:'단조 재료'}).click();
 await page.locator('#epart button').first().click();await page.locator('#eeq button').first().click();
 await page.locator('#regionInfo225').filter({hasText:'제작 시드 확인 불가'}).waitFor({timeout:30000});
 assert.equal(await page.locator('#regionBody225 .region-click231').count(),0);
 assert.equal(await page.locator('#regionPityBody352 .region-click231').count(),0);
 await page.locator('[data-module-tab="equip:unique"]').click();await page.locator('[data-uid="5821"]').click();
 await page.locator('#useq').filter({hasText:'제작 RNG를 읽지 못했습니다'}).waitFor();
 assert.equal(await page.locator('#useq [data-urow]').count(),0);
 console.log('PASS actual missing shared craft source blocks normal and unique predictions');
 await page.locator('#file').setInputFiles({name:'synthetic-equipment.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(third))});
 await page.waitForFunction(async()=> (await window.NangmanPrivateSave.read())?.filename==='synthetic-equipment.json');
 // Additional actual subview geometry; no wash engine changes.
 const matrices=[
 ['character','[data-module-tab^="character:"]'],
 ['account','[data-account-tab]'],
 ['quest','[data-module-tab^="quest:"]'],
 ['daily','[data-module-tab^="daily:"]']
 ];
 const overflow=[];let checked=0;
 for(const theme of ['paper','ink'])for(const width of [360,390,768]){
  await page.setViewportSize({width,height:844});await page.locator('#'+theme).click();
  for(const [main,selector] of matrices){
   await page.locator('[data-view="'+main+'"]').click();
   await page.locator(selector).first().waitFor();
   const buttons=await page.locator(selector).evaluateAll(nodes=>nodes.map(x=>x.getAttribute('data-module-tab')||x.getAttribute('data-account-tab')));
   for(const id of buttons){
    const attr=main==='account'?'data-account-tab':'data-module-tab';
    await page.locator('['+attr+'="'+id+'"]').first().click();
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const geometry=await page.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}));
    if(geometry.sw>geometry.cw+2)overflow.push({main,id,theme,width,...geometry});
    checked++;
   }
  }
 }
 console.log('SUBVIEW_LAYOUT_AUDIT '+JSON.stringify({checked,overflow}));
 assert.deepEqual(overflow,[],'subview document overflow');
 // Compare retained heap after forced GC on repeated identical tab cycles.
 await page.locator('#paper').click();await page.setViewportSize({width:390,height:844});
 const cdp=await page.context().newCDPSession(page);
 const afterGC=async()=>{await cdp.send('HeapProfiler.collectGarbage');const m=await cdp.send('Runtime.getHeapUsage');return Math.round(m.usedSize);};
 const cycle=async()=>{const start=time();for(const tab of ['character','account','quest','daily','equip'])await page.locator('[data-view="'+tab+'"]').click();return Math.round(time()-start);};
 await cycle();const gcBaseline=await afterGC(),cycleMs=[],gcSamples=[];
 for(let i=0;i<6;i++){cycleMs.push(await cycle());gcSamples.push(await afterGC());}
 await cdp.detach();metrics.repeatedNavigation={gcBaseline,cycleMs,gcSamples};
 console.log('REPEATED_NAVIGATION '+JSON.stringify(metrics.repeatedNavigation));
 await page.locator('[data-view="equip"]').click();
 await page.locator('[data-module-tab="equip:auto"]').click();
 await page.locator('#a339equip').waitFor();
 const actualAuto=await page.locator('#a339equip').evaluate(el=>({value:el.value,options:el.options.length}));
 assert.ok(actualAuto.value&&actualAuto.options>0,'actual automatic catalogue');
 await page.locator('#a339regions button[data-rid]:not([data-rid="all"])').first().click();
 const autoProp=await page.locator('#a339prop').evaluate(el=>el.selectedOptions[0]?.textContent);assert.ok(autoProp);
 await page.locator('#a339count').fill('100');await page.locator('#a339mud').fill('0');await page.locator('#a339mj').fill('1');
 await page.locator('#a339go').click();
 await page.locator('#a339prog').filter({hasText:'완료 ·'}).waitFor({timeout:30000});
 const autoRows=page.locator('#a339res [data-a339]');
 assert.ok(await autoRows.count()>=2,'synthetic automatic route must give multiple results');
 const autoFirst=await autoRows.first().innerText(),autoSecond=await autoRows.nth(1).innerText();
 await autoRows.first().click();assert.ok((await pos()).startsWith('1 /'));
 assert.equal(await page.locator('#detailPrev233').isDisabled(),true);
 assert.equal(await page.locator('#dxlp .chip.on').innerText(),autoProp);
 await page.locator('#detailNext233').click();assert.ok((await pos()).startsWith('2 /'));
 await page.locator('#detailPrev233').click();assert.ok((await pos()).startsWith('1 /'));
 await page.locator('#dback233').click();
 assert.equal(await autoRows.first().innerText(),autoFirst);assert.equal(await autoRows.nth(1).innerText(),autoSecond);
 console.log('PASS automatic equipment detail navigation and selected property retention');
 // Find uses the actual visible catalogue and a saved option condition.
 await page.locator('[data-module-tab="equip:find"]').click();
 await page.locator('#rsave259').waitFor();
 const unselectedColors=page.locator('#rcolors button:not(.on)');
 while(await unselectedColors.count())await unselectedColors.first().click();
 const requirement=page.locator('#rreqs .reqsec').first();
 const prop=await requirement.locator('select').evaluate(el=>Array.from(el.options).find(x=>x.value)?.value);
 assert.ok(prop,'find option available');
 await requirement.locator('select').selectOption(prop);
 const propLabel=await requirement.locator('select').evaluate(el=>el.selectedOptions[0].textContent);
 await requirement.locator('input').fill('0');await requirement.locator('button').first().click();
 await page.locator('#rsave259').click();
 const material=await page.locator('#craftSpecial361').evaluate(el=>Array.from(el.options).find(x=>x.value&&!x.disabled)?.value);
 assert.ok(material,'find material available');
 await page.locator('#craftSpecial361').selectOption(material);
 await page.locator('#bcraft').fill('100');await page.locator('#bmud').fill('0');await page.locator('#bmj').fill('0');
 await page.locator('#rgo').click();
 await page.locator('#rmsg .good218').waitFor({timeout:60000});
 const findRows=page.locator('#rresults [data-ri]');
 const findTotal=Number((await page.locator('#rresults .eq-results-title span').innerText()).replace(/[^0-9]/g,''));
 assert.equal(await findRows.count(),Math.min(findTotal,100),'find page displays up to 100 rows');
 assert.ok(findTotal>1);const from=findTotal>100?99:Math.min(14,findTotal-2);
 await page.locator('[data-ri="'+from+'"]').click();assert.ok((await pos()).startsWith((from+1)+' /'));
 assert.equal(await page.locator('#dxlp .chip.on').innerText(),propLabel);
 await page.locator('#detailNext233').click();assert.ok((await pos()).startsWith((from+2)+' /'));
 await page.locator('#detailPrev233').click();assert.ok((await pos()).startsWith((from+1)+' /'));
 await page.locator('#detailNext233').click();await page.locator('#dback233').click();
 await page.locator('[data-ri="'+(from+1)+'"]').waitFor();assert.equal(await page.locator('[data-ri="0"]').count(),from===99?0:1);
 console.log('PASS equipment find 100-row pages and selected detail traversal');
 await page.locator('.eq-find-budget summary').click({trial:true});
 if(!await page.locator('#bcraft').isVisible())await page.locator('.eq-find-budget summary').click();
 await page.locator('#bcraft').fill('101');await page.locator('#bcraft').blur();
 assert.equal(await page.locator('#rresults [data-ri]').count(),0);
 assert.ok((await page.locator('#rmsg').innerText()).includes('다시 탐색'));
 console.log('PASS changed find budget invalidates previous detail list');


 // Synthetic field replay: 5409 purple at Shifang 1122 with 18 prior
 // same-ID drops and 33 additional Diling candidates. No real save values.
 const allEds=await page.evaluate(()=>Object.fromEntries(Object.keys(window.EQUIP_DATA.equipment).map((id,i)=>[id,1000+i])));
 const fourth={...third,Rnds:{...third.Rnds,Sds:{...third.Rnds.Sds,seed_32224:3},Eds:allEds}};
 await page.locator('#file').setInputFiles({name:'synthetic-purple.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fourth))});
 await page.waitForFunction(async()=> (await window.NangmanPrivateSave.read())?.filename==='synthetic-purple.json');
 await page.locator('[data-view="drop"]').click();await page.locator('[data-drop-mode="purple"]').click();
 const purple=page.locator('.native-purple-view');
 const forecastPurple=async()=>{
  await purple.locator('#run').waitFor({timeout:30000});
  await purple.locator('[data-field="제릉"]').fill('2000');
  await purple.locator('[data-field="십방집"]').fill('2000');
  await purple.locator('#run').click();
  console.log('PURPLE_NAV_FIXTURE '+JSON.stringify(await purple.evaluate(el=>({status:el.shadowRoot.getElementById('status').textContent,groups:[...el.shadowRoot.querySelectorAll('[data-group]')].map(x=>x.dataset.group)}))));
  await purple.locator('[data-group="5409"]').waitFor({timeout:10000});await purple.locator('[data-group="5409"]').click();
  const target=await purple.locator('#target').evaluate(el=>Array.from(el.options).find(x=>x.textContent.includes('1122'))?.value);
  assert.ok(target!=null,'source-backed Shifang target');
  await purple.locator('#target').selectOption(target);
 };
 await forecastPurple();
 await auditDropAction('.native-purple-view #run');
 console.log('DROP_ACTION_CONTRAST '+JSON.stringify(dropActionAudit));
 const page1=await purple.locator('[data-ordinal]:enabled').evaluateAll(rows=>rows.map(x=>Number(x.dataset.ordinal)));
 assert.deepEqual(page1,Array.from({length:34},(_,i)=>19+i),'all feasible ordinals on first 100-row page');
 await purple.locator('[data-ordinal="19"]').click();
 const purplePos=()=>page.locator('.purple-detail-nav b').innerText();
 assert.equal(await purplePos(),'19번째 획득');
 assert.equal(await page.locator('#purpleDetailPrev').isDisabled(),true);
 await page.locator('#dxlp .chip.on').waitFor({timeout:30000});
 assert.equal(await page.locator('#dxlp .chip.on').innerText(),'전체 옵션');
 assert.equal(await page.locator('#dxlm .chip.on').innerText(),'예산 내 최고');

 await page.locator('#dtop233').evaluate(root=>{
  const node=document.createElement('div');node.id='detailGradeAudit';node.className='rk-grade-row256';
  for(const key of ['white','green','blue','purple','red','gold']){
   const span=document.createElement('span');span.className='rk-grade256 is-'+key;span.textContent=key;node.append(span);
  }root.append(node);
 });
 for(const theme of ['paper','ink'])for(const width of [360,390,768]){
  await page.setViewportSize({width,height:844});await page.locator('#'+theme).click();
  const audit=await inspectDetail();detailAudit.push({theme,width,tab:'refine',outside:audit.outside,contrast:audit.ratios.filter(x=>x.ratio<4.5),count:audit.ratios.length});
 }
 await page.locator('#detailGradeAudit').evaluate(el=>el.remove());
 for(const tab of ['장비','망정','정련']){
  await page.locator('#dtabs button').filter({hasText:new RegExp('^'+tab+'$')}).click();
  for(const theme of ['paper','ink'])for(const width of [360,390,768]){
   await page.setViewportSize({width,height:844});await page.locator('#'+theme).click();
   const audit=await inspectDetail();detailAudit.push({theme,width,tab,outside:audit.outside,contrast:audit.ratios.filter(x=>x.ratio<4.5),count:audit.ratios.length});
  }
 }
 console.log('DETAIL_SHADOW_AUDIT '+JSON.stringify(detailAudit));
 assert.ok(detailAudit.every(x=>x.outside.length===0&&x.contrast.length===0),'detail controls and visible grade contrast');
 await page.locator('#paper').click();await page.setViewportSize({width:390,height:844});
 await page.locator('#dback233').click();await purple.locator('[data-ordinal="19"]').waitFor();
 await purple.locator('[data-ordinal="30"]').click();assert.equal(await purplePos(),'30번째 획득');
 await page.locator('#purpleDetailNext').click();assert.equal(await purplePos(),'31번째 획득');
 await page.locator('#purpleDetailPrev').click();assert.equal(await purplePos(),'30번째 획득');
 await page.locator('#purpleDetailNext').click();assert.equal(await purplePos(),'31번째 획득');
 await page.locator('#dback233').click();await purple.locator('[data-ordinal="31"]').waitFor();
 const totalOrdinals=Number((await purple.locator('#targetMeta').innerText()).match(/동일 장비 ID (\d+)개/)[1]);
 assert.equal(await purple.locator('#pageInfo').innerText(),'1 / '+Math.ceil((totalOrdinals-18)/100)+' 페이지');
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const returnedAnchor=await purple.locator('[data-ordinal="31"]').evaluate(el=>{const box=el.getBoundingClientRect();return box.top>=0&&box.bottom<=window.innerHeight});
 assert.equal(returnedAnchor,true,'return scroll restores the selected destination ordinal');
 assert.equal(await purple.locator('[data-group="5409"]').getAttribute('aria-pressed'),'true');
 // The browser Back button must restore the selected route as well as the in-page Back button.
 await purple.locator('[data-ordinal="30"]').click();assert.equal(await purplePos(),'30번째 획득');
 await page.goBack();
 await page.waitForFunction(()=>location.hash==='#drop');
 await purple.locator('[data-ordinal="30"]').waitFor();
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const historyAnchor=await purple.locator('[data-ordinal="30"]').evaluate(el=>{const box=el.getBoundingClientRect();return box.top>=0&&box.bottom<=window.innerHeight});
 assert.equal(historyAnchor,true,'browser history restores the selected destination ordinal');
 assert.equal(await purple.locator('[data-group="5409"]').getAttribute('aria-pressed'),'true');
 console.log('PASS actual browser Back restores purple equipment route and selected group');
 // Changed save has no item-specific Eds; route remains visible, detail must be unavailable.
 await page.locator('#file').setInputFiles({name:'synthetic-purple-missing.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...fourth,Rnds:{...fourth.Rnds,Eds:{}}}))});
 await page.waitForFunction(async()=> (await window.NangmanPrivateSave.read())?.filename==='synthetic-purple-missing.json');
 await forecastPurple();
 assert.ok(await purple.locator('[data-ordinal]').count()>0);assert.equal(await purple.locator('[data-ordinal]:enabled').count(),0);
 console.log('PASS purple detail traversal within 100-row pages, default refine mode, return and missing Eds isolation');


 // Remaining main subviews: check actual controls, including nested open
 // shadow roots, rather than just document.scrollWidth.
 const remainingAudit=[];
 const inspectVisibleControls=()=>page.evaluate(()=>{
  const viewport=document.documentElement.clientWidth;
  const outside=[];let inspected=0;
  const walk=root=>{
   for(const el of root.querySelectorAll('*')){
    if(!el.getClientRects().length)continue;
    const style=getComputedStyle(el),rect=el.getBoundingClientRect();
    if(style.visibility==='hidden'||rect.width<=0||rect.height<=0)continue;
    if(el.shadowRoot)walk(el.shadowRoot);
    if(!el.matches('button,input:not([type=hidden]),select,summary,textarea,table,[role=tab]'))continue;
    if(el.closest('[data-mobile-optout=true]')&&el.matches('table'))continue;
    inspected++;
    if(rect.left< -2||rect.right>viewport+2)outside.push({id:el.id,tag:el.tagName,cls:String(el.className).slice(0,80),text:el.textContent.trim().slice(0,40),left:Math.round(rect.left),right:Math.round(rect.right)});
   }
  };
  const root=document.querySelector('#view');if(root)walk(root);
  for(const root of document.querySelectorAll('#equipmentWorkspace,#dropWorkspace,#purpleDropWorkspace'))if(!root.closest('#view')&&!root.hidden)walk(root);
  return {inspected,outside,sw:document.documentElement.scrollWidth,cw:viewport};
 });
 const checkRemaining=async(view,tab,theme,width)=>{
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const a=await inspectVisibleControls();
  remainingAudit.push({view,tab,theme,width,...a});
 };
 const equipmentReady={find:'#rgo',auto:'#a339go',owned:'#oq',region:'#elv',unique:'[data-uid]',max:'.native-max-sheet table',jianwang:'#jianwangEquipSelect',jianwangAuto:'#autoJianwangStartSword'};
 for(const theme of ['paper','ink'])for(const width of [360,390,768]){
  await page.setViewportSize({width,height:844});await page.locator('#'+theme).click();
  await page.locator('[data-view="equip"]').click();
  for(const [tab,ready] of Object.entries(equipmentReady)){
   await page.locator('[data-module-tab="equip:'+tab+'"]').click();
   await page.locator(ready).first().waitFor({state:'visible',timeout:30000});
   await checkRemaining('equip',tab,theme,width);
  }
  await page.locator('[data-view="drop"]').click();
  await page.locator('[data-drop-mode="dungeon"]').click();
  for(const tab of ['regular','daily']){
   await page.locator('[data-dun-tab="'+tab+'"]').click();
   await page.locator(tab==='regular'?'#dunRegularRun':'#dunDailyRun').waitFor({state:'visible'});
   await checkRemaining('dungeon',tab,theme,width);
  }
 }
 await page.locator('[data-view="wiki"]').click();
 await page.waitForFunction(()=>Array.isArray(window.WIKI_DATA?.buff)&&!!window.NANGMAN_STATUS_EFFECTS_KO,{},{timeout:30000});
 for(const theme of ['paper','ink'])for(const width of [360,390,768]){
  await page.setViewportSize({width,height:844});await page.locator('#'+theme).click();
  for(const tab of ['misc','equip','medicine','food','material','martial','craft','arts','buff']){
   await page.locator('[data-wiki-cat="'+tab+'"]').click();
   await page.locator('.wiki-result-row').first().waitFor({state:'visible',timeout:30000});
   await checkRemaining('wiki-list',tab,theme,width);
   await page.locator('.wiki-result-row').first().click();
   await page.locator('.wiki-browser-detail').waitFor({state:'visible'});
   await checkRemaining('wiki-detail',tab,theme,width);
   if(width<=760)await page.locator('#wikiMobileBack').click();
  }
 }
 console.log('REMAINING_LAYOUT_AUDIT '+JSON.stringify({checked:remainingAudit.length,inspected:remainingAudit.reduce((n,x)=>n+x.inspected,0),failures:remainingAudit.filter(x=>x.outside.length||x.sw>x.cw+2)}));
 assert.ok(remainingAudit.every(x=>x.inspected>0&&!x.outside.length&&x.sw<=x.cw+2),'remaining visible native controls overflow');
 await page.locator('#paper').click();await page.setViewportSize({width:390,height:844});

 // Actual Korean catalogue, not a mocked relationship: find a known status
 // by its linked equipment ID, follow the link, and reverse-search the item.
 await page.locator('[data-view="wiki"]').click();
 await page.locator('[data-wiki-cat="buff"]').click();
 await page.locator('#wikiSearch').fill('4430');
 await page.locator('[data-wiki-detail="buff:738"]').waitFor({state:'visible'});
 await page.locator('[data-wiki-detail="buff:738"]').click();
 await page.locator('[data-wiki-link="equips:4430"]').click();
 await page.locator('.wiki-detail-head h2').waitFor({state:'visible'});
 assert.match(await page.locator('.wiki-detail-head').innerText(),/#4430/);
 await page.locator('#wikiMobileBack').click();
 await page.locator('#wikiSearch').fill('738');
 await page.locator('[data-wiki-detail="equips:4430"]').waitFor({state:'visible'});
 await page.locator('[data-wiki-detail="equips:4430"]').click();
 await page.locator('[data-wiki-link="buff:738"]').click();
 assert.match(await page.locator('.wiki-detail-head').innerText(),/#738/);
 console.log('PASS live Korean catalogue equipment/status reverse search and mobile navigation');
 // Source-backed expanded move and status transitions in the real catalogue.
 await page.locator('#wikiMobileBack').click();
 await page.locator('#wikiSearch').fill('24274');
 await page.locator('[data-wiki-detail="buff:891"]').waitFor({state:'visible'});
 await page.locator('[data-wiki-detail="buff:891"]').click();
 const move=page.locator('.wiki-browser-detail details').filter({hasText:'원본 초식 참조'});
 await move.locator('summary').click();
 assert.match(await move.innerText(),/경공 · 영유보/);
 assert.match(await move.innerText(),/상태 부여 설정 30%/);
 await page.locator('[data-wiki-link="buff:892"]').first().click();
 assert.match(await page.locator('.wiki-detail-head').innerText(),/#892/);
 await page.locator('[data-wiki-link="buff:891"]').first().click();
 assert.match(await page.locator('.wiki-detail-head').innerText(),/#891/);
 await page.locator('#wikiMobileBack').click();
 await page.locator('#wikiSearch').fill('1727');
 await page.locator('[data-wiki-detail="buff:1727"]').click();
 const cleansed=page.locator('.wiki-browser-detail p').filter({hasText:'정화 후속 참조'}).locator('[data-wiki-link="buff:1728"]');
 await cleansed.click();
 assert.match(await page.locator('.wiki-detail-head').innerText(),/#1728/);
 await page.locator('.wiki-browser-detail p').filter({hasText:'정화 선행 참조'}).locator('[data-wiki-link="buff:1727"]').click();
 assert.match(await page.locator('.wiki-detail-head').innerText(),/#1727/);
 console.log('PASS real Korean expanded light martial status, fractional setting and normal/cleanse successors');

 await page.locator('#wikiMobileBack').click();
 await page.locator('[data-wiki-cat="martial"]').click();
 await page.locator('#wikiSearch').fill('22221');
 await page.locator('[data-wiki-detail="martial:20460"]').waitFor({state:'visible'});
 await page.locator('[data-wiki-detail="martial:20460"]').click();
 const related=page.locator('.wiki-move-links').filter({hasText:'원본 조건 관련 초식'}).locator('[data-wiki-link="martial:22220"]').first();
 assert.match(await related.innerText(),/이화결.*양혈/);
 await related.click();
 assert.match(await page.locator('.wiki-detail-head').innerText(),/#22220/);
 const reverse=page.locator('.wiki-equip-section').filter({hasText:'이 무학의 초식을 참조하는 무학'}).locator('[data-wiki-link="martial:20460"]').first();
 await reverse.click();assert.match(await page.locator('.wiki-detail-head').innerText(),/#20460/);
 await page.locator('#wikiMobileBack').click();
 await page.locator('#wikiSearch').fill('24410');
 await page.locator('[data-wiki-detail="martial:24410"]').click();
 const resistance=page.locator('.wiki-move-card').filter({hasText:'정창란'}).locator('.wiki-field').filter({hasText:'기절 저항 설정'});
 assert.match(await resistance.innerText(),/8%/);
 for(const theme of ['paper','ink']){
  await page.locator('#'+theme).click();
  await checkRemaining('wiki-detail','martial-resistance',theme,390);
 }
 console.log('PASS actual cross-martial search, two-way navigation and resistance display');


 metrics.finalHeapBytes=await heap();
 console.log('BROWSER_METRICS '+JSON.stringify(metrics));
 assert.deepEqual(leaks,[]);
 assert.deepEqual(errors.filter(e=>/SyntaxError|ReferenceError|TypeError/.test(e)),[]);
 console.log('PASS native tiger preview and route, retained results, maximum sheet, 360/390/768 mobile widths');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
