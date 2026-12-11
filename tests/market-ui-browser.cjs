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
   await page.waitForFunction(()=>Boolean(document.querySelector('[data-view="daily"]')),null,{timeout:15000});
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
  await page.locator('[data-view="daily"]').click();
  await page.waitForFunction(()=>typeof window.NangmanMarket?.predict==='function'&&Boolean(document.querySelector('#marketSimNext')),null,{timeout:30000});
  assert.match(await page.locator('.market-limit-note').first().innerText(),
   /모두 실제로 확인했다고 가정했습니다/);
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
