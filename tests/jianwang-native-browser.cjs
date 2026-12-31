'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname==='/'?'/index.html':new URL(req.url,'http://localhost').pathname));
 if(!p.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404);res.end();return;}res.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm'}[path.extname(p)]||'application/octet-stream'});res.end(b);});
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const chrome=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
 const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('dialog',d=>d.accept());
 const url='http://127.0.0.1:'+server.address().port+'/';
 await page.goto(url,{waitUntil:'domcontentloaded'});
 assert.equal(await page.evaluate(()=>Boolean(window.NANGMAN_YY_KONGFU_DATA||window.NANGMAN_YY_EQUIP_DATA)),false,'home should not load full combat references');
 const fake=(id)=>({MainRole:{ID:id,Name:'SYNTHETIC_JW_UI',Level:100,ZiZhi:153,Sex:1},Roles:[{ID:201,Name:'합성 동료 A',Level:100},{ID:202,Name:'합성 동료 B',Level:100}],Leavers:[{ID:203,Name:'합성 이탈 인물',Level:100}],Items:[],MakeRnd:{Seeds:{},LuckySeeds:{},IDSeeds:{},MakeLucky:{},RedSeeds:{5707:123456}},Rnds:{Sds:{}},globalVariable:{'2633_201':5,'2633_202':2,'3765_201':4,num_guiyun_hit:102,ng_addmaxhp:101,ng_addmaxzq:200,home_ssrx_max:31,first_2650:3,first_3746:1,'3255_atk':10,'2660_atk_201':30,'2660_hp_201':100,'2660_def_201':100,...(id===101?{join_LiuShanMen:1,lv_LiuShanMen:5,lv100_lsm:1}:{join_JuHunGe:1,lv_JuHunGe:5,lv100_jhg:1})},Branch:{},RealTime:1700000000});
 const upload=async(id)=>{await page.locator('#file').setInputFiles({name:'synthetic-jw.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fake(id)))});await page.waitForFunction(id=>document.getElementById('topSaveStatus').textContent.includes('세이브 연결'),id);await page.waitForFunction(async id=>(await window.NangmanPrivateSave.read())?.data?.MainRole?.ID===id,id);};
 const tab=async(name)=>{await page.locator('[data-view="equip"]').click();await page.locator('[data-module-tab="equip:'+name+'"]').click();};
 const autoStart=page.locator('.native-jw-auto #autoJianwangStartSword'),manualStart=page.locator('.native-jw-manual #jianwangEquipSelect'),run=page.locator('.native-jw-auto #btnAutoJianwangPredict');
 await upload(101);
 // Character/account pages retain real values while reducing mobile width.
 await page.locator('[data-view="character"]').click();
 await page.waitForFunction(()=>!!window.NANGMAN_YY_KONGFU_DATA?.taolu&&!!window.NANGMAN_YY_EQUIP_DATA?.equipment&&!!window.NangmanYYCombat);
 assert.ok(await page.evaluate(()=>window.KONGFU_DATA===window.NANGMAN_SANBUJIN_KONGFU&&window.EQUIP_DATA!==window.NANGMAN_YY_EQUIP_DATA),'deferred references must not replace calculation globals');
 for(const width of [360,390,768,1200]){
  await page.setViewportSize({width,height:844});
  if(width<=850)assert.ok(await page.locator('#mobileCharacterSelect').isVisible());
  else assert.ok(!(await page.locator('#mobileCharacterSelect').isVisible()));
  for(const name of ['panel','equip','talent','detail','training','consumable','other']){
   await page.locator('.role-subtabs [data-module-tab="character:'+name+'"]').click();
   const size=await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.clientWidth]);
   assert.ok(size[0]<=size[1]+2,'character '+name+' overflow '+width+' '+size);
  }
 }
 // Character and both wash modes must use document scrolling even on short desktop screens.
 const assertDocumentList=async(selector)=>{
  const m=await page.locator(selector).evaluate(el=>{const c=getComputedStyle(el);return {overflow:c.overflowY,max:c.maxHeight,position:c.position,scroll:el.scrollHeight,client:el.clientHeight};});
  assert.equal(m.overflow,'visible',selector+' '+JSON.stringify(m));
  assert.equal(m.max,'none',selector+' '+JSON.stringify(m));
  assert.notEqual(m.position,'sticky',selector+' '+JSON.stringify(m));
  assert.ok(m.scroll<=m.client+2,selector+' '+JSON.stringify(m));
 };
 await page.setViewportSize({width:1200,height:300});
 await assertDocumentList('.role-page-aside');
 await assertDocumentList('.role-btn-list');
 const characterSearch=page.locator('#characterSearch');
 await characterSearch.fill('합성 동료 A');
 assert.equal(await page.locator('.role-btn[data-character-role]:visible').count(),1);
 assert.equal(await page.locator('.role-btn-group:visible').count(),1);
 await characterSearch.fill('');
 await page.locator('[data-module-tab="character:panel"]').click();
 await characterSearch.evaluate(el=>{el.__pickerIdentity=91;});
 await page.locator('[data-module-tab="character:training"]').click();
 assert.equal(await characterSearch.evaluate(el=>el.__pickerIdentity),91);
 await page.locator('[data-module-tab="character:consumable"]').click();
 assert.equal(await characterSearch.evaluate(el=>el.__pickerIdentity),91);
 await page.locator('[data-view="wash"]').click();
 for(const mode of ['sim','auto']){
  await page.locator('[data-sub="'+mode+'"]').click();
  await assertDocumentList('.wash-role-aside');
  await assertDocumentList('.wash-role-aside .roles');
  const search=page.locator('#search');
  await search.evaluate(el=>el.dataset.regression='same-node');
  await search.fill('합성 동료 A'.normalize('NFD'));
  assert.equal(await page.locator('.wash-role-aside [data-role]:visible').count(),1);
  assert.equal(await page.locator('.wash-role-aside .role-g:visible').count(),1);
  assert.equal(await search.getAttribute('data-regression'),'same-node');
  await search.fill('');
 }
 await page.locator('[data-sub="sim"]').click();
 await page.locator('#search').evaluate(el=>{el.removeAttribute('data-regression');});
 // First render synchronizes any old filter markup; subsequent unchanged
 // picker must retain its actual DOM identity when switching wash modes.
 await page.locator('[data-sub="auto"]').click();
 await page.locator('#search').evaluate(el=>{el.__pickerIdentity=42;});
 await page.locator('[data-sub="sim"]').click();
 assert.equal(await page.locator('#search').evaluate(el=>el.__pickerIdentity),42);
 await page.locator('[data-sub="auto"]').click();
 assert.equal(await page.locator('#search').evaluate(el=>el.__pickerIdentity),42);
 await page.locator('[data-sub="sim"]').click();
 console.log('PASS role lists follow document scroll, filter and preserve unchanged picker identity');
 await page.setViewportSize({width:390,height:844});
 await page.locator('[data-view="account"]').click();
 await page.locator('[data-account-tab="growth"]').click();
 for(const mode of ['consumable','training','cultivation']){
  await page.locator('[data-account-growth="'+mode+'"]').click();
  const size=await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.clientWidth]);
  assert.ok(size[0]<=size[1]+2,'account '+mode+' overflow '+size);
 }
 for(const mode of ['consumable','training']){
  await page.locator('[data-account-growth="'+mode+'"]').click();
  await page.locator('[data-growth-scope="companion"]').click();
  assert.equal(await page.locator('.growth-role-card').count(),2);
  const shared=page.locator('.growth-shared-card');assert.equal(await shared.count(),mode==='training'?0:1);
  if(mode==='consumable'){assert.match(await shared.innerText(),/자오취골단[\s\S]*1 \/ 1/);assert.doesNotMatch(await shared.innerText(),/납팔죽/);}
  assert.deepEqual(await page.locator('.growth-role-card h3').allTextContents(),['합성 동료 A','합성 동료 B']);
  assert.equal(await page.locator('.account-workspace .account-paged-table').count(),0);
  assert.equal(await page.locator('[data-growth-filter]').count(),0,'no growth status filter');
  for(const card of await page.locator('.growth-role-card').all()){
   const n=await card.locator('.account-count').count();
   assert.equal(await card.locator('.growth-role-summary').innerText(),'전체 '+n+'개');
   // Only status summaries/counters are prohibited; an unverified source effect remains factual.
   for(const counter of await card.locator('.account-count').allTextContents()){
    assert.doesNotMatch(counter,/상한 미달|상한 도달|미확인/);
   }
  }
  if(mode==='consumable'){
   const tiles=page.locator('.growth-role-card .growth-record-tile').filter({has:page.locator('.growth-record-name',{hasText:'용호단'})});
   assert.equal(await tiles.count(),2);
   assert.match(await tiles.nth(0).innerText(),/5 \/ 5/);
   assert.match(await tiles.nth(1).innerText(),/2 \/ 5/);
   assert.match(await tiles.nth(0).innerText(),/팔힘 \+1/);
   assert.equal(await tiles.nth(0).locator('.account-meter').getAttribute('aria-valuenow'),'5');
   assert.equal(await tiles.nth(0).locator('.account-meter').getAttribute('aria-valuemax'),'5');
   assert.ok(await page.locator('.growth-role-card').first().locator('.account-count.is-zero').count()>0,'zero records visible');
   const food=page.locator('.growth-role-card').first().locator('.growth-record-tile').filter({has:page.locator('.growth-record-name',{hasText:'미나리만두'})});
   assert.equal(await food.count(),0,'unreleased dumpling must be hidden');
   const unknown=page.locator('.growth-role-card').first().locator('.growth-record-tile').filter({has:page.locator('.growth-record-name',{hasText:'대력환'})});
   assert.match(await unknown.locator('.account-count').innerText(),/—\s*\/\s*300/,'known cap retained with unknown consumption');
   const pill=page.locator('.growth-role-card').first().locator('.growth-record-tile').filter({has:page.locator('.growth-record-name',{hasText:'옥용단'})});
   assert.match(await pill.innerText(),/증가량 미확인/,'uncertain effect description must not be hidden');
  }
  if(mode==='training'){
   assert.equal(await page.locator('.growth-role-card').getByText('육선문 용두 정련',{exact:true}).count(),0);
   assert.equal(await page.locator('.growth-role-card').getByText('육선문 기문 연마',{exact:true}).count(),2);
   assert.equal(await page.locator('.growth-role-card').getByText('구혼각 혈지 정련',{exact:true}).count(),0);
   const group=page.locator('.growth-role-card').first().locator('.growth-record-group').filter({hasText:'육선문 기문 연마'});
   assert.match(await group.innerText(),/30 \/ 50/);
   assert.match(await group.innerText(),/방어[\s\S]*100 \/ 100/);
   assert.ok(await group.locator('.account-count.is-complete').count()>0);
  }
  await page.locator('[data-growth-scope="main"]').click();
  assert.equal(await page.locator('.growth-role-card').count(),1);
  assert.equal(await page.locator('.growth-role-card h3').innerText(),'SYNTHETIC_JW_UI');
  if(mode==='training'){
   assert.equal(await page.locator('.growth-role-card').getByText('육선문 용두 정련',{exact:true}).count(),1);
   const main=page.locator('.growth-role-card');
   assert.match(await main.locator('.growth-record-tile').filter({hasText:'귀운도 파도 수련'}).innerText(),/102 \/ 100\+/);
   const ng=main.locator('.growth-record-group').filter({hasText:'남궁 선배 경락 조율'});assert.equal(await ng.count(),0);
  }
  assert.equal(await shared.count(),mode==='training'?0:1);assert.equal(await page.locator('.growth-role-card').getByText(mode==='training'?'석쇄력 겨루기':'자오취골단',{exact:true}).count(),0);
  for(const width of [360,390,768,1200]){
   await page.setViewportSize({width,height:844});
   const size=await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.clientWidth]);
   assert.ok(size[0]<=size[1]+2,'account growth card overflow '+width+' '+size);
  }
 }
 await page.setViewportSize({width:390,height:844});
 await page.locator('[data-account-growth="cultivation"]').click();
 assert.equal(await page.locator('.account-workspace .account-paged-table').count(),1);
 await page.locator('[data-account-tab="jianghu"]').click();
 assert.ok(!(await page.locator('.account-workspace').innerText()).includes('Branch.trace'));
 await page.locator('[data-account-tab="map"]').click();
 const size=await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.clientWidth]);
 assert.ok(size[0]<=size[1]+2,'account map overflow '+size);
 await page.locator('[data-view="wash"]').click();
 await page.locator('#mobileWashRoleSelect').waitFor({state:'visible'});
 await page.locator('[data-view="wiki"]').click();
 await page.locator('.wiki-result-row').first().waitFor({timeout:30000});
 assert.equal(await page.locator('#wikiPageSize').inputValue(),'50');
 assert.ok(await page.locator('.wiki-result-row').count()<=50);
 assert.equal(await page.locator('.wiki-browser-detail').count(),0);
 await page.locator('#nav [data-view="wiki"]').evaluate(el=>el.dataset.regression='same-node');
 const key=await page.locator('.wiki-result-row').first().getAttribute('data-wiki-detail');
 const query=key.split(':').pop();
 await page.locator('#wikiSearch').fill(query);
 const row=page.locator('.wiki-result-row').filter({has:page.locator('small',{hasText:'#'+query+' ·'})}).first();
 await row.waitFor();
 await row.click();
 await page.locator('#wikiMobileBack').waitFor({state:'visible'});
 assert.equal(await page.locator('.wiki-result-row').count(),0);
 assert.equal(await page.locator('#wikiSearch').count(),0);
 await page.locator('#wikiMobileBack').click();
 await page.locator('#wikiSearch').waitFor({state:'visible'});
 assert.equal(await page.locator('#wikiSearch').inputValue(),query);
 assert.equal(await page.locator('.wiki-browser-detail').count(),0);
 assert.equal(await page.locator('#nav [data-view="wiki"]').getAttribute('data-regression'),'same-node');
 assert.equal(await page.locator('#nav [data-view="wiki"]').getAttribute('aria-current'),'page');
 await page.setViewportSize({width:1200,height:844});
 await page.locator('.wiki-browser-detail').waitFor({state:'visible'});
 assert.ok(await page.locator('#wikiSearch').isVisible());
 await page.setViewportSize({width:390,height:844});
 await page.locator('.wiki-browser-detail').waitFor({state:'detached'});
 console.log('PASS compact character, account, wash and wiki mobile layouts');
 // Exact successful result can open the shared detail and return without rerunning search.
 await tab('jianwangAuto');await autoStart.waitFor({state:'visible',timeout:30000});
 await page.locator('.native-jw-auto #autoJianwangTargetCount').selectOption('3');
 await page.locator('.native-jw-auto #autoJianwangMaxSwords').fill('500');await run.click();
 const resultButton=page.locator('.native-jw-auto [data-jw-detail-index="0"]');
 await resultButton.waitFor({state:'visible',timeout:60000});
 const resultCount=await page.locator('.native-jw-auto [data-jw-detail-index]').count();
 await resultButton.click();
 await page.locator('#dtop233 #dclmode').waitFor({state:'visible',timeout:30000});
 assert.match(await page.locator('#dtop233').innerText(),/검왕각 자동 · 선택한 성공 검/);
 const clGrade=page.locator('#dtop233 #dclgrade');
 assert.equal(await clGrade.locator('button.on').innerText(),'60레벨 촉련');
 await page.locator('#dtop233 #dclmode button').filter({hasText:'보통 이상'}).click();
 const clCost=page.locator('#dtop233 #dpanel tbody tr').first().locator('td').last();
 assert.match(await clCost.innerText(),/210\s*·/);
 await clGrade.getByRole('button',{name:'90레벨 촉련'}).click();
 assert.match(await clCost.innerText(),/1560\s*·/);
 assert.match(await page.locator('#dtop233').innerText(),/검왕각 자동 성공 검 · 90급/);
 await clGrade.getByRole('button',{name:'60레벨 촉련'}).click();
 assert.match(await clCost.innerText(),/210\s*·/);
 for(const mode of ['우수 이상','완벽','목표 %','전체 시퀀스']){
  await page.locator('#dtop233 #dclmode button').filter({hasText:mode}).click();
 }
 await page.locator('#dtop233 #dclmin259').click();
 assert.match(await page.locator('#dtop233').innerText(),/완벽 최소 소모/);
 const min60=await page.locator('#dtop233 .rk237-total').innerText();
 await clGrade.getByRole('button',{name:'90레벨 촉련'}).click();
 assert.notEqual(await page.locator('#dtop233 .rk237-total').innerText(),min60);
 await clGrade.getByRole('button',{name:'60레벨 촉련'}).click();
 assert.equal(await page.locator('#dtop233 .rk237-total').innerText(),min60);
 await page.locator('#dtop233 #dtabs button').filter({hasText:'망정'}).click();
 assert.match(await page.locator('#dtop233').innerText(),/100레벨 업데이트 이후 이용 가능/);
 await page.locator('#dtop233 #dmjall').check();
 assert.ok(await page.locator('#dtop233 #dpanel table tbody tr').count()>0);
 if(resultCount>1){
  await page.locator('#detailNext233').click();
  assert.match(await page.locator('#dtop233').innerText(),/검왕각 자동 · 선택한 성공 검/);
 }
 await page.locator('#dback233').click();
 await page.locator('.native-jw-auto [data-jw-detail-index]').first().waitFor({state:'attached'});
 assert.equal(await page.locator('.native-jw-auto [data-jw-detail-index]').count(),resultCount);
 await page.locator('.native-jw-auto #autoJianwangTargetCount').selectOption('4');
 console.log('PASS successful Jianwang detail, shared enhancement modes, future attachment, navigation and result retention');
 // Quests are a wiki category, with the same save-driven controls and legacy URL support.
 await page.locator('#nav [data-view="wiki"]').click();
 assert.equal(await page.locator('#nav [data-view="quest"]').count(),0);
 const questCategory=page.locator('[data-wiki-cat="quest"]');
 await questCategory.click();
 await page.waitForFunction(()=>location.hash==='#wiki/quest');
 await page.locator('#questSearch').waitFor({state:'visible',timeout:30000});
 assert.equal(await page.locator('#nav [data-view="wiki"]').getAttribute('aria-current'),'page');
 assert.equal(await questCategory.getAttribute('aria-pressed'),'true');
 await page.locator('[data-module-tab="quest:before"]').click();
 await page.locator('#questSearch').fill('없는임무검색합성문구');
 assert.match(await page.locator('#questResults').innerText(),/조건에 맞는 임무가 없습니다/);
 await page.locator('#questSearch').fill('');
 assert.ok(await page.locator('#questResults [data-quest-detail-id]').count()>0);
 await page.locator('[data-wiki-cat="misc"]').click();
 await page.waitForFunction(()=>location.hash==='#wiki');
 await page.goBack();
 await page.locator('#questSearch').waitFor({state:'visible'});
 await page.goForward();
 await page.locator('#wikiSearch').waitFor({state:'visible'});
 await page.goto(url+'#quest');
 await page.waitForFunction(()=>location.hash==='#wiki/quest');
 await page.locator('#questSearch').waitFor({state:'visible'});
 await page.locator('[data-wiki-cat="misc"]').click();
 console.log('PASS wiki quest category, saved progress, search, browser history and legacy URL');

 // All primary menus: page width and base theme contrast at the requested breakpoints.
 for(const theme of ['paper','ink']){
  await page.locator('#'+theme).click();
  for(const width of [360,390,768]){
   await page.setViewportSize({width,height:844});
   for(const menu of ['wash','equip','character','account','wiki','predict','drop','wiki/quest']){
    await page.locator('#nav [data-view="'+(menu==='wiki/quest'?'wiki':menu)+'"]').click();
    if(menu==='wiki/quest')await page.locator('[data-wiki-cat="quest"]').click();
    else if(menu==='wiki')await page.locator('[data-wiki-cat="misc"]').click();
    await page.waitForFunction(m=>location.hash==='#'+m,menu);
    const metrics=await page.evaluate(()=>{
     const root=document.documentElement,css=getComputedStyle(root);
     const parse=x=>{const h=x.trim().replace('#','');return h.length===6?[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255):null;};
     const luminance=x=>x.map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
     const contrast=(a,b)=>{a=parse(css.getPropertyValue(a));b=parse(css.getPropertyValue(b));if(!a||!b)return null;const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
     return {width:root.scrollWidth,client:root.clientWidth,text:contrast('--text','--panel'),sub:contrast('--sub','--panel')};
    });
    assert.ok(metrics.width<=metrics.client+2,theme+' '+menu+' overflow '+width+' '+JSON.stringify(metrics));
    assert.ok(metrics.text===null||metrics.text>=4.5,theme+' text contrast');
    assert.ok(metrics.sub===null||metrics.sub>=4.5,theme+' sub contrast');
   }
  }
 }
 await page.locator('#paper').click();
 console.log('PASS seven primary menus and wiki quests in both themes at 360/390/768 and base text contrast');

 await tab('jianwangAuto');await autoStart.waitFor({state:'visible',timeout:30000});
 assert.equal(await autoStart.inputValue(),'__provider__');assert.equal(await run.isEnabled(),true);
 await page.locator('.native-jw-auto #autoJianwangMaxSwords').fill('1');await run.click();
 await page.waitForFunction(()=>{const root=document.querySelector('.native-equipment-view')?.shadowRoot?.querySelector('.native-jw-auto')?.shadowRoot;return root&&root.getElementById('btnAutoJianwangPredict')?.textContent.includes('다시 시작');},null,{timeout:30000});
 assert.equal(await page.locator('.native-jw-auto .ai-result-error').count(),0);
 for(const width of [360,390,768,1200]){await page.setViewportSize({width,height:844});assert.ok(await autoStart.isVisible());const size=await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.clientWidth]);assert.ok(size[0]<=size[1]+2,'auto horizontal overflow '+width);}
 await tab('jianwang');await manualStart.waitFor({state:'visible'});assert.ok(await manualStart.inputValue());
 await page.locator('.native-jw-manual #btnJianwangPreview').click();
 await page.locator('[data-view="character"]').click();
 await tab('jianwangAuto');await autoStart.waitFor({state:'visible'});assert.equal(await autoStart.inputValue(),'__provider__');
 await page.reload({waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>document.getElementById('topSaveStatus').textContent.includes('세이브 연결'));
 await tab('jianwangAuto');await autoStart.waitFor({state:'visible',timeout:30000});assert.equal(await autoStart.inputValue(),'__provider__');
 await page.locator('[data-view="drop"]').click();await page.locator('[data-drop-mode="dungeon"]').click();
 await page.locator('#dunRegularRun').waitFor({state:'visible',timeout:30000});await page.locator('#dunGate').selectOption('창옥');
 await page.evaluate(()=>{document.querySelector('#dunGate').dataset.regression='same-node';});
 await page.locator('[data-view="character"]').click();await page.locator('[data-view="drop"]').click();
 await page.locator('#dunGate').waitFor();assert.equal(await page.locator('#dunGate').inputValue(),'창옥');assert.equal(await page.locator('#dunGate').getAttribute('data-regression'),'same-node');
 await page.locator('#homeBrand').click();await upload(102);
 await page.locator('[data-view="account"]').click();await page.locator('[data-account-tab="growth"]').click();await page.locator('[data-account-growth="training"]').click();
 await page.locator('[data-growth-scope="companion"]').click();
 assert.equal(await page.locator('.growth-role-card').getByText('구혼각 혈지 정련',{exact:true}).count(),2);
 assert.equal(await page.locator('.growth-role-card').getByText('육선문 기문 연마',{exact:true}).count(),0);
 assert.match(await page.locator('.growth-role-card').first().locator('.growth-record-group').filter({hasText:'구혼각 혈지 정련'}).innerText(),/30 \/ 50/);
 await page.locator('[data-growth-scope="main"]').click();
 assert.equal(await page.locator('.growth-role-card').getByText('구혼각 혈지 정련',{exact:true}).count(),1);
 assert.equal(await page.locator('.growth-role-card').getByText('육선문 용두 정련',{exact:true}).count(),1);
 const historical=page.locator('.growth-role-card').locator('.growth-record-group').filter({hasText:'육선문 용두 정련'});
 assert.match(await historical.innerText(),/기존 수련 기록 · 현재 개방 미확인/);
 assert.match(await historical.innerText(),/10 \/ 50\+/);
 await page.locator('[data-view="drop"]').click();await page.locator('#dunGate').waitFor();assert.equal(await page.locator('#dunGate').getAttribute('data-regression'),null);
 await tab('jianwangAuto');await autoStart.waitFor({state:'visible'});assert.equal(await autoStart.inputValue(),'__provider__');
 await page.locator('#homeBrand').click();await page.locator('#homeClearJson').click();
 await page.waitForFunction(async()=>!(await window.NangmanPrivateSave.read()));
 await page.reload({waitUntil:'domcontentloaded'});assert.match(await page.locator('#topSaveStatus').innerText(),/미연결/);
 assert.deepEqual(errors,[]);
 console.log('PASS native Jianwang visibility, calculation, common save, reload and clear');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
