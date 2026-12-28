/* Browser smoke: synthetic market file only. Never upload player saves. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'..');
const typeOf={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
 '.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8',
 '.wasm':'application/wasm','.svg':'image/svg+xml','.png':'image/png'};
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
 const file=path.resolve(root,'.'+pathname.replace(/\/$/,'/index.html'));
 if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}
 fs.readFile(file,(err,body)=>{
  if(err){res.writeHead(404);res.end('missing');return}
  res.writeHead(200,{'Content-Type':typeOf[path.extname(file)]||'application/octet-stream',
   'Cache-Control':'no-store'});res.end(body);
 });
});
function listen(){return new Promise(ok=>server.listen(0,'127.0.0.1',ok))}
async function smoke(){
 await listen();
 const port=server.address().port;
 const chrome=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium']
  .find(fs.existsSync);
 assert(chrome,'browser smoke requires preinstalled Chromium/Chrome');
 const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage();
  const faults=[];
  page.on('pageerror',err=>faults.push(String(err)));
  page.on('requestfailed',request=>faults.push('failed: '+request.url()+' '+request.failure()?.errorText));
  page.on('response',response=>{if(response.status()>=400)
    faults.push('HTTP '+response.status()+' '+response.url());});
  const first=await page.goto('http://127.0.0.1:'+port+'/#daily',
   {waitUntil:'domcontentloaded',timeout:60000});
  console.log('Browser HTTP',first?.status(),'URL',page.url());
  try{
   await page.waitForFunction(()=>Boolean(document.querySelector('[data-view="predict"]')),null,{timeout:15000});
   assert.equal(new URL(page.url()).hash,'#predict');
   assert.equal(await page.locator('[data-module-tab="predict:ghost"]').getAttribute('aria-current'),'page');
   assert.equal(await page.locator('[data-view="daily"]').count(),0);
   assert.equal(await page.evaluate(()=>typeof window.NangmanMarket),'undefined','market engine should not load before save');
  }catch(error){
   const state=await page.evaluate(()=>({
    market:typeof window.NangmanMarket,render:typeof render,
    scripts:document.scripts.length,title:document.title,view:!!document.getElementById('view')
   })).catch(e=>({error:String(e)}));
   console.log('Browser runtime diagnostics',JSON.stringify(state));
   console.log('Page faults',JSON.stringify(faults.slice(0,25)));
   throw error;
  }
  // A day-old synthetic seed remains usable for historic replay. Use the
  // actual file input and tab clicks, not internal app variables.
  const old=Math.floor(Date.now()/1000)-86400;
  const testSave={MainRole:{ID:1,Name:'합성 인물',Level:100},Roles:[],RandShop:{Time:old,Fresh:0,Lucky:0,Buy:60,Counts:[],Items:[]},
   Rnds:{Sds:{guishishop:12345,seed_byj:13817,seed_lsby:29811,
    seed_33654:11231,seed_33653:11232,seed_33652:11233,seed_33650:11234,
    seed_dcy_40372:31511,seed_dcy_40373:31512,seed_dcy_40374:31513}},
   globalVariable:{win_byj:0,win_dcy:0,win_ywf:0,win_lsby:0},
   Branch:{byj_bz:{step:-1}},Items:[]};
  page.on('dialog',dialog=>{faults.push('Dialog: '+dialog.message());dialog.dismiss()});
  await page.locator('#file').setInputFiles({name:'artificial-market.json',
   mimeType:'application/json',buffer:Buffer.from(JSON.stringify(testSave))});
  await page.locator('[data-view="predict"]').click();
  await page.waitForFunction(()=>typeof window.NangmanMarket?.predict==='function'&&Boolean(document.querySelector('#marketSimNext')),null,{timeout:30000});
  assert.match(await page.locator('.market-limit-note').first().innerText(),
   /모두 실제로 확인했다고 가정했습니다/);
  assert.match(await page.locator('.market-timing-note').innerText(),/08시·20시마다 게임에서 암시장을 열어야/);
  assert.match(await page.locator('.market-timing-note').innerText(),/미확인 갱신은 누적되지 않/);
  const purchase=page.locator('.market-purchase-note');
  assert.equal(await purchase.evaluate(el=>el.open),false);
  await purchase.locator('summary').click();
  assert.match(await purchase.innerText(),/희귀 상품 13종/);
  await purchase.locator('summary').click();
  const viewport=page.viewportSize(),layouts=[];
  for(const theme of ['paper','ink'])for(const width of [320,360,390]){
   await page.setViewportSize({width,height:844});await page.locator('#'+theme).click();
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   const result=await page.evaluate(()=>{
    const w=document.documentElement.clientWidth,controls=[...document.querySelectorAll('.market-sim-controls button,.market-sim-controls select,.market-nav button,#marketSlotsSelect')].filter(el=>el.getClientRects().length);
    return {w,scroll:document.documentElement.scrollWidth,checked:controls.length,overflow:controls.filter(el=>{const r=el.getBoundingClientRect();return r.left< -2||r.right>w+2||el.scrollWidth>el.clientWidth+2&&el.tagName==='BUTTON';}).map(el=>el.textContent.trim())};
   });
   assert.ok(result.checked>=8&&result.scroll<=result.w+2&&!result.overflow.length,JSON.stringify({theme,width,...result}));layouts.push({theme,width,...result});
  }
  console.log('MARKET_COMPACT_LAYOUT '+JSON.stringify(layouts));
  await page.locator('#paper').click();if(viewport)await page.setViewportSize(viewport);
  await page.locator('[data-market-tab="current"]').click();
  await assertButton(page,'#marketSimNext');
  await page.locator('#marketSimNext').click();
  assert.match(await page.locator('[data-market-panel="current"]').first().innerText(),/원보 갱신 1회차/);
  await page.locator('[data-market-tab="current"]').click();
  await assertButton(page,'#marketAutoNext');
  await page.locator('#marketAutoNext').click();
  assert.match(await page.locator('[data-market-panel="current"]').innerText(),/자동 갱신 1회차/);
  await page.locator('[data-market-tab="strategy"]').click();
  await assertButton(page,'#marketStrategyRun');
  await page.locator('#marketStrategyRun').click();
  await page.waitForFunction(()=>document.querySelector('#marketStrategyStatus')?.textContent
    ?.includes('탐색 완료'),null,{timeout:60000});
  assert.match(await page.locator('[data-market-panel="strategy"]').innerText(),/목표 수량 전체 획득 전략/);
  // Current (including purchased) products must not mask future searches.
  // Derive the synthetic fixture and independent expectations from the
  // public RNG model, then verify the actual file input and visible result.
  const searchFixture=await page.evaluate(base=>{
   const now=Math.floor(Date.now()/1000),fixture={...base,UploadTime:now,RandShop:{...base.RandShop,Time:now,Fresh:0,Items:[]}};
   const state=window.NangmanMarket.predict(fixture,window.DAILY_DATA,now,{slots:6});
   const paid=state.getPaid(27,{vip:5}),timed=state.timed(60);
   const id=paid.flatMap(x=>x.items).find(item=>timed.some(x=>x.items.some(i=>i.id===item.id)))?.id;
   if(!id)throw Error('no overlap in synthetic search fixture');
   const p=paid.find(x=>x.items.some(i=>i.id===id)),t=timed.find(x=>x.items.some(i=>i.id===id));
   fixture.RandShop.Items=[{ID:id,Buyed:1}];
   return {fixture,id,step:p.step,date:new Date(t.time*1000).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})};
  },testSave);
  await page.locator('#file').setInputFiles({name:'artificial-market-search.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(searchFixture.fixture))});
  await page.waitForFunction(async()=> (await window.NangmanPrivateSave.read())?.filename==='artificial-market-search.json');
  await page.locator('[data-market-tab="current"]').click();
  await page.locator('#marketSlotsSelect').selectOption('6');
  await page.locator('#marketVipSelect').selectOption('5');
  await page.locator('[data-market-tab="search"]').click();
  await page.locator('#marketPeriods').selectOption('60');
  await page.locator('#marketQuery').fill(String(searchFixture.id));
  const searchRow=page.locator('.market-search-row').filter({hasText:new RegExp('#'+searchFixture.id+'(?![0-9])')});
  await searchRow.waitFor();
  const searchText=await searchRow.innerText();
  assert.ok(searchText.includes('현재 목록에 있음(구매 완료)'),searchText);
  assert.ok(searchText.includes('정시 교체만: '+searchFixture.date),searchText);
  assert.ok(searchText.includes('지금 원보 갱신: 갱신 '+searchFixture.step+'회차'),searchText);
  console.log('PASS actual market search separates purchased current shelf and future free/paid appearances');
  // Original 60014 item PNG must be served locally, without yy-sim.
  const wikiIcon=await page.evaluate(async()=>{
   const ids=window.NANGMAN_HOSTED_ITEM_ICONS;
   if(!ids?.has(2201))throw Error('60014 item icon manifest not loaded');
   const icon=new Image();icon.src='./icons/item/2201.png';
   await icon.decode();
   return {width:icon.naturalWidth,height:icon.naturalHeight};
  });
  assert(wikiIcon.width>0&&wikiIcon.height>0,
   'embedded Korean original PNG must decode in the browser');
  // Public dungeon engine must run from the same *artificial* uploaded save.
  await page.locator('[data-view="drop"]').click();
  await page.locator('[data-drop-mode="dungeon"]').click();
  await page.locator('#dunRegularRun').waitFor({timeout:30000});
  assert.match(await page.locator('#dungeonTestHost').innerText(),/드랍 예측/);
  await page.locator('#dunGate').selectOption({label:'창옥'});
  await page.locator('#dunRegularRun').click();
  const changeText=await page.locator('#dunResults').innerText();
  assert.match(changeText,/무준신/);
  assert.match(changeText,/(미드랍|수라장갑|자미아대|흑살곤|옥형 허리띠|청운추)/);
  await page.locator('#dunGate').selectOption({label:'연왕부'});
  await page.locator('#dunRegularRun').click();
  assert.match(await page.locator('#dunResults').innerText(),/이총관/);
  assert.match(await page.locator('#dunResults').innerText(),/연왕/);
  await page.locator('#dunGate').selectOption({label:'벽유교'});
  await page.locator('#dunRegularRun').click();
  assert.match(await page.locator('#dunResults').innerText(),/독선생/);
  assert.match(await page.locator('#dunResults').innerText(),/불로선인/);
  await page.locator('#dunGate').selectOption({label:'유씨별원'});
  await page.locator('#dunKey').selectOption('owned');
  await page.locator('#dunRegularRun').click();
  assert.match(await page.locator('#dunResults').innerText(),/고리/);
  await page.locator('#dunKey').selectOption('absent');
  await page.locator('#dunClaim').selectOption('never_claimed');
  await page.locator('#dunRegularRun').click();
  assert.equal(await page.locator('#dunClaim').inputValue(),'never_claimed');
  assert.match(await page.locator('#dunResults').innerText(),/이뢰운/);
  assert.equal(faults.filter(e=>/ReferenceError|SyntaxError/.test(e)).length,0,
   'browser encountered script errors: '+faults.join(' | '));
  console.log('PASS market and dungeon browsers: original-save strategy and 4-gate Korean equipment test clicks');
 }finally{await browser.close()}
}
async function assertButton(page,selector){
 const button=page.locator(selector);
 assert.equal(await button.count(),1,'missing '+selector);
 assert.equal(await button.isDisabled(),false,'disabled '+selector);
}
smoke().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
