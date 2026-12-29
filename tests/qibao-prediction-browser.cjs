'use strict';
// Synthetic observations only; no actual game save or account data.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),vm=require('node:vm');
const {chromium}=require('playwright-core');
const base=path.resolve(__dirname,'..'),root=process.env.PUBLIC_BUILD?path.join(base,'dist-public'):base;
const source=fs.readFileSync(path.join(root,'engine/qibao-predictor.js'),'utf8');
const workerSource=JSON.parse(source.match(/const workerSource=(.*);\n/)[1]);
const synthetic={module:{exports:{}},self:{}};
vm.runInNewContext(workerSource,synthetic);
const api=synthetic.module.exports;
const t=Date.parse('2030-01-01T00:00:00Z')/1000,skip=0;
const r=api.seek(t,skip),seq=Array.from({length:12},()=>api.dialogue(r.next())).join('');
const expected=api.plan(t,skip,1,7,'direct',2000000,12);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.png':'image/png','.webp':'image/webp'};
const server=http.createServer((req,res)=>{const p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));let f=p===root?path.join(root,'index.html'):p;if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const chrome=['/usr/bin/chromium','/usr/bin/google-chrome','/usr/bin/google-chrome-stable'].find(fs.existsSync);
 const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:1280,height:900},acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:'+server.address().port+'/#predict');
 const panel=page.locator('#predictionWorkspace');
 assert.equal(await page.locator('#nav [data-view="daily"]').count(),0);
 assert.deepEqual(await page.locator('.prediction-nav .simple-tabs button').allTextContents(),['암시장','항산파 행상','칠보현단','상점 동료 원시맥 예측 (테스트)']);
 assert.equal(await page.locator('[data-module-tab="predict:ghost"]').getAttribute('aria-current'),'page');
 assert.equal(await panel.isVisible(),false);
 assert.equal(await page.evaluate(()=>typeof window.NangmanQibao),'undefined');
 await page.locator('[data-module-tab="predict:merchant"]').click();
 assert.match(await page.locator('#view').textContent(),/항산파 기능은 준비중/);assert.equal(await panel.isVisible(),false);
 await page.locator('[data-module-tab="predict:qibao"]').click();
 await panel.locator('#anchor').waitFor();
 assert.equal(await page.locator('#nav [data-view="predict"]').getAttribute('aria-current'),'page');
 assert.equal(await page.locator('[data-module-tab="predict:qibao"]').getAttribute('aria-current'),'page');
 assert.equal(await panel.locator('button#timeUseMeasured,input#timeDelay').count(),0);
 assert.match(await panel.locator('main').textContent(),/1~6회차 복용을 마친 후 마지막 7회차/);
 await panel.locator('#tz').selectOption('0');
 await panel.locator('#anchor').fill('2030-01-01T00:00:00');
 await panel.locator('#radius').fill('0');await panel.locator('#skip').fill('0');
 await panel.locator('#end').selectOption('7');
 await panel.locator('#seq').fill(seq.slice(0,10));
 await page.waitForFunction(()=>document.querySelector('#predictionWorkspace').shadowRoot.getElementById('status').textContent.includes('후보 1개'));
 for(const n of seq.slice(10)){await panel.locator('#choices button').nth(Number(n)-1).click();await page.waitForFunction(()=>!document.querySelector('#predictionWorkspace').shadowRoot.getElementById('seq').disabled)}
 await panel.locator('#tableWrap:not(.hidden)').waitFor();
 assert.equal(await panel.locator('#rows tr').count(),7);
 for(let i=0;i<7;i++){const cells=await panel.locator('#rows tr').nth(i).locator('td').allTextContents();assert.deepEqual(cells.slice(2,6),expected.rows[i].values.map(x=>'+'+x));}
 const [download]=await Promise.all([page.waitForEvent('download'),panel.locator('#save').click()]);
 assert.match(download.suggestedFilename(),/\.txt$/);const contents=fs.readFileSync(await download.path(),'utf8');
 assert(contents.includes('총 관측: 12회')&&contents.includes('공격 +50')&&contents.includes('초기화 시각'));
 await page.locator('[data-module-tab="predict:ghost"]').click();assert.equal(await panel.isVisible(),false);
 await page.locator('[data-module-tab="predict:qibao"]').click();assert.equal(await panel.locator('#seq').inputValue(),seq);
 await page.locator('#nav [data-view="quest"]').click();assert.equal(await panel.isVisible(),false);
 await page.locator('#nav [data-view="predict"]').click();assert.equal(await panel.locator('#seq').inputValue(),seq);
 await page.locator('#ink').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'ink');
 assert(await panel.locator('section').first().evaluate(el=>{const x=document.createElement('div');x.style.background='var(--panel)';document.body.append(x);const same=getComputedStyle(el).backgroundColor===getComputedStyle(x).backgroundColor;x.remove();return same}));
 for(const width of [390,320]){
  await page.setViewportSize({width,height:844});
  await page.waitForTimeout(100);
  const m=await page.evaluate(()=>({screen:innerWidth,doc:document.documentElement.scrollWidth,host:document.getElementById('predictionWorkspace').scrollWidth,hostClient:document.getElementById('predictionWorkspace').clientWidth,table:document.getElementById('predictionWorkspace').shadowRoot.getElementById('tableWrap').scrollWidth,tableClient:document.getElementById('predictionWorkspace').shadowRoot.getElementById('tableWrap').clientWidth}));
  assert(m.doc<=m.screen+1,JSON.stringify(m));assert(m.host<=m.hostClient+1,JSON.stringify(m));assert(m.table<=m.tableClient+1,JSON.stringify(m));
 }
 await panel.locator('#timeStart').selectOption('7');await panel.locator('#timeEnd').selectOption('7');
 await panel.locator('#timeMode').selectOption('hp');await panel.locator('#timeSeconds').fill('5');await panel.locator('#timing').click();
 await page.waitForFunction(()=>document.querySelector('#predictionWorkspace').shadowRoot.getElementById('timeStatus').textContent.includes('전체 5초'));
 assert(await panel.locator('#timeResults .time-row').count()>0);
 assert.deepEqual(errors,[]);
 console.log('PASS direct hash, native shadow root, no-save 10+2, seven doses, TXT download, persistent navigation, dark theme, 390/320px no overflow, 7th-only timing search');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
