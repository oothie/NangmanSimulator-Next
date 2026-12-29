'use strict';
// Synthetic save and RNG only. Verify site integration and real isolated WASM.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),vm=require('node:vm');
const {chromium}=require('playwright-core');
const base=path.resolve(__dirname,'..'),root=process.env.PUBLIC_BUILD?path.join(base,'dist-public'):base;
const ctx=vm.createContext({self:{}});vm.runInContext(fs.readFileSync(path.join(base,'engine/shop-companion-live-worker.js'),'utf8'),ctx);
const epoch=Date.parse('2030-01-01T00:00:00Z');
const seq=vm.runInContext(`(()=>{let s=fromTime(${epoch/1000});return Array.from({length:25},()=>{s=step(s);return roll(s)})})()`,ctx);
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.png':'image/png','.webp':'image/webp'};
const server=http.createServer((req,res)=>{const p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));let f=p===root?path.join(root,'index.html'):p;if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch({executablePath:['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync),headless:true,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:1280,height:900},acceptDownloads:true});const errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 await page.addInitScript(({epoch})=>{const D=Date;window.fakeNow=epoch;window.Date=class extends D{constructor(...a){super(...(a.length?a:[window.fakeNow]))}static now(){return window.fakeNow}}},{epoch});
 await page.goto('http://127.0.0.1:'+server.address().port+'/#predict');
 const panel=page.locator('#shopCompanionWorkspace');
 await page.locator('[data-module-tab="predict:shopCompanion"]').click();
 await panel.locator('#start').waitFor();
 assert(await panel.locator('#start').isDisabled());const guide=panel.locator('#rngGuide');assert.equal(await guide.getAttribute('open'),null);await guide.locator('summary').click();assert.notEqual(await guide.getAttribute('open'),null);assert.match(await guide.textContent(),/자동우편 3회\(약 15분\)까지 실측 검증/);await guide.locator('summary').click();assert.equal(await guide.getAttribute('open'),null);assert.equal(await panel.locator('input[type=file],#max').count(),0);
 assert.equal(await panel.locator('details').filter({hasText:'사전 예측 검증 기록'}).getAttribute('open'),null);
 const upload=async data=>page.locator('#file').setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
 const role=(ID)=>({ID,Name:'Synthetic role',Level:90,ZiZhi:153,Sex:1,BornTalent:{ID:0,S:31,RC:0},Talents:[]});
 const save={MainRole:role(1),CenterID:123456,Roles:[role(10029)],Leavers:[role(10030)],Items:[],globalVariable:{}};
 await upload(save);await page.locator('[data-view="predict"]').click();await page.locator('[data-module-tab="predict:shopCompanion"]').click();
 await page.waitForFunction(()=>!document.querySelector('#shopCompanionWorkspace').shadowRoot.getElementById('start').disabled);
 assert.equal(await panel.locator('#role option').count(),8);assert.equal(await panel.locator('#role option[value="10029"],#role option[value="10030"],#role option[value="10045"]').count(),0);
 assert.deepEqual(await panel.locator('#vip option').allTextContents(),['0','1']);await panel.locator('#role').selectOption('10031');
 await panel.locator('#start').click();await page.waitForFunction(()=>!document.querySelector('#shopCompanionWorkspace').shadowRoot.querySelector('[data-label="1"]').disabled);
 for(const n of seq){
  await page.evaluate(()=>window.fakeNow+=1000);
  await panel.locator('[data-label="'+n+'"]').click();await page.waitForFunction(()=>!document.querySelector('#shopCompanionWorkspace').shadowRoot.querySelector('[data-label="1"]').disabled);
  if((await panel.locator('#lockStatus').textContent()).includes('2/2 일치'))break;
 }
 assert.match(await panel.locator('#lockStatus').textContent(),/2\/2 일치/);
 await page.waitForFunction(()=>document.querySelector('#shopCompanionWorkspace').shadowRoot.getElementById('rankStatus').textContent.includes('비교 완료'),null,{timeout:90000});
 assert.match(await panel.locator('#rankStatus').textContent(),/31개$/);
 const first=panel.locator('.candidate').first();assert.match(await first.locator('.candidate-path').textContent(),/경공 0 \/ 우편 0/);
 const observed=Number(await panel.locator('#n').textContent()),names=['—','제비','연기','직선'];assert.equal(await panel.locator('.candidate').nth(1).locator('.candidate-path').textContent(),'경공 1 / 우편 0');assert.equal(await panel.locator('.candidate').nth(4).locator('.candidate-path').textContent(),'경공 4 / 우편 0 또는 경공 1 / 우편 3');assert.equal(await panel.locator('.candidate').nth(4).locator('.candidate-purchase').textContent(),'경공 4회 후 조건 확인 · '+seq.slice(observed,observed+4).map(m=>names[m]).join(' → '));
 assert(await first.locator('.purple-line').count()>0);
 await first.getByRole('button',{name:'원시맥 1~100'}).click();await first.locator('.raw-inline tbody tr').first().waitFor();assert.equal(await first.locator('.raw-inline tbody tr').count(),100);
 const advance=async sec=>{await page.evaluate(({epoch,sec})=>window.fakeNow=epoch+sec*1000,{epoch,sec});await page.waitForTimeout(1200)};
 await advance(280);assert.match(await panel.locator('#purchaseStatus').textContent(),/구매 금지/);
 assert(!(await panel.locator('.candidate-purchase').allTextContents()).some(x=>/제비|연기|직선/.test(x)));
 await advance(300);await page.waitForFunction(()=>document.querySelector('#shopCompanionWorkspace').shadowRoot.getElementById('rankStatus').textContent.includes('비교 완료'),null,{timeout:90000});
 assert.match(await panel.locator('#purchaseStatus').textContent(),/구매 가능/);assert.match(await first.locator('.candidate-path').textContent(),/경공 0 \/ 우편 3/);
 assert(!(await panel.locator('.candidate-path').allTextContents()).some(x=>/우편 0(?:\D|$)|만료/.test(x)));
 assert.equal(await panel.locator('.candidate').nth(1).locator('.candidate-purchase').textContent(),'경공 1회 후 조건 확인 · '+names[seq[observed+3]]);
 const sixth=panel.locator('.candidate').nth(3);assert.equal(await sixth.locator('.candidate-head strong').textContent(),'+6');
 assert.match(await sixth.locator('.candidate-path').textContent(),/경공 3 \/ 우편 3.*경공 0 \/ 우편 6/);
 await advance(900);await page.waitForFunction(()=>document.querySelector('#shopCompanionWorkspace').shadowRoot.getElementById('rankStatus').textContent.includes('비교 완료'),null,{timeout:90000});
 assert.match(await panel.locator('#purchaseStatus').textContent(),/구매 가능/);
 await advance(1200);await page.waitForFunction(()=>document.querySelector('#shopCompanionWorkspace').shadowRoot.getElementById('rankStatus').textContent.includes('비교 완료'),null,{timeout:90000});
 assert.match(await first.locator('.candidate-path').textContent(),/경공 0 \/ 우편 12/);
 await page.locator('[data-module-tab="predict:qibao"]').click();assert(!(await panel.isVisible()));
 await page.locator('[data-module-tab="predict:shopCompanion"]').click();assert.match(await panel.locator('#lockStatus').textContent(),/2\/2 일치/);
 await page.locator('#ink').click();
 for(const width of [390,320]){await page.setViewportSize({width,height:844});await page.waitForTimeout(150);const m=await page.evaluate(()=>{const h=document.querySelector('#shopCompanionWorkspace');return [innerWidth,document.documentElement.scrollWidth,h.clientWidth,h.scrollWidth]});assert(m[1]<=m[0]+1&&m[3]<=m[2]+1,JSON.stringify(m))}
 await upload({...save,Roles:[...save.Roles,role(10031)]});await page.locator('[data-view="predict"]').click();await page.locator('[data-module-tab="predict:shopCompanion"]').click();
 await page.waitForFunction(()=>!document.querySelector('#shopCompanionWorkspace').shadowRoot.querySelector('#role option[value="10031"]'));assert.equal(await panel.locator('#role option[value="10031"]').count(),0);assert.match(await panel.locator('#lockStatus').textContent(),/난수 확정 대기/);assert.equal(await panel.locator('.candidate').count(),0);
 assert.deepEqual(errors,[]);console.log('PASS shared save, native WASM 31 candidates, raw 100, fixed horizon, expired path removal, 20s mail guard, unlimited cycles, navigation, theme/mobile, save replacement');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
