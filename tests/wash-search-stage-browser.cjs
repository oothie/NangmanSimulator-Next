/* Synthetic browser regression: quick route must remain visible while
 * extended and AWASH stages run. No player saves or seeds are included. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
 if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}
 fs.readFile(file,(error,body)=>{
  if(error){res.writeHead(404);res.end();return}
  res.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript',
   '.css':'text/css','.png':'image/png'}[path.extname(file)]||'application/octet-stream'});
  res.end(body);
 });
});
(async()=>{
 const live=process.env.LIVE_AWASH_URL;
 if(!live)await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const chrome=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
 assert.ok(chrome,'Chromium missing');
 const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage();
  const errors=[],leaks=[];
  const sentinel='SYNTHETIC_PRIVATE_BROWSER_ONLY_20261206';
  let uploadStarted=false;
  page.on('pageerror',e=>errors.push(String(e)));
  page.on('request',req=>{
   if(!uploadStarted)return;
   const url=req.url(),body=req.postData()||'';
   if(url.includes(sentinel)||body.includes(sentinel))leaks.push('synthetic data in request');
   if(!['GET','HEAD'].includes(req.method())&&
      !url.startsWith(live||'http://127.0.0.1:'+server.address().port+'/'))
    leaks.push('unexpected external write request');
  });
  page.on('websocket',socket=>{if(uploadStarted)leaks.push('websocket after save upload')});
  await page.goto(live||'http://127.0.0.1:'+server.address().port+'/',
   {waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>
    typeof window.YYWashAutoSearch?.routeOutcome==='function'&&
    Boolean(window.__washRuntime),null,{timeout:30000});
  // Exercise the real file-upload, wash-tab and auto-tab UI; the main
  // renderer intentionally lives inside an IIFE, not on window.
  const fakeSave={MainRole:{ID:10044,Name:sentinel,Lv:100,
   ZiZhi:154,Sex:1,Talents:[{ID:265,Lock:false},{ID:266,Lock:false},
    {ID:189,Lock:false},{ID:174,Lock:false}]},
   Items:[],XiSui:0};
  uploadStarted=true;
  await page.locator('#file').setInputFiles({name:'artificial-wash.json',
   mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fakeSave))});
  await page.locator('[data-view="wash"]').click();
  await page.locator('[data-sub="auto"]').click();
  await page.waitForSelector('.wash-dual-panel',{timeout:15000});
  const data=await page.evaluate(()=>{
   const route={pills:0,washes:0,exchanges:0,pad:0,actions:[],
    final_slots:[{id:271,locked:false}]};
   const report={nativeFunction:'wasmSearchWashRoutes',desiredIds:[271],
    result:{routes:[route],scanned:1},nameIds:{},colorSearch:false};
   const state=window.__washRuntime;
   Object.assign(state,{autoResult:report,autoDesiredIds:[271],
    autoProgress:null,autoExpandedResult:null,
    autoExpandedStatus:'running',autoExpandedProgress:{stage:'확장 경로 계산 중'},
    autoExpandedAWashNotice:'',loading:false});
   window.dispatchEvent(new Event('nangman-wash-updated'));
   const quick=document.querySelectorAll('.wash-dual-panel')[0];
   const expanded=document.querySelectorAll('.wash-dual-panel')[1];
   const quickVisible=!!quick?.querySelector('.wash-guide-route');
   const colored=quick?.querySelector('.wash-guide-slot[data-wash-grade="4"]');
   const visual=colored?{
    color:getComputedStyle(colored).color,
    background:getComputedStyle(colored).backgroundColor,
    border:getComputedStyle(colored).borderTopColor,
    badges:colored.querySelectorAll('.wash-grade').length
   }:null;
   const quickText=quick?.textContent.slice(0,450)||'',panelCount=document.querySelectorAll('.wash-dual-panel').length;
   const firstShows=quick?.textContent.includes('세수단');
   const secondRunning=expanded?.textContent.includes('확장 경로 계산 중');
   state.autoExpandedResult=report;
   state.autoExpandedStatus='running';
   state.autoExpandedProgress={stage:'관성 개선 자동세맥 탐색 중'};
   window.dispatchEvent(new Event('nangman-wash-updated'));
   const both=document.querySelectorAll('.wash-dual-panel');
   const bothVisible=[...both].every(panel=>!!panel.querySelector('.wash-guide-route'));
   const awashProgress=both[1]?.textContent.includes('관성 개선 자동세맥 탐색 중');
   state.autoExpandedStatus='done';state.autoExpandedProgress=null;
   window.dispatchEvent(new Event('nangman-wash-updated'));
   return {quickVisible,visual,quickText,panelCount,firstShows,secondRunning,bothVisible,awashProgress,
    doneVisible:[...document.querySelectorAll('.wash-dual-panel')]
     .every(panel=>!!panel.querySelector('.wash-guide-route'))};
  });
  console.log('Stage panel diagnostics',JSON.stringify(data),'Browser errors',JSON.stringify(errors.slice(0,12)));
  assert.equal(data.quickVisible,true,'quick route must paint while expansion is in progress');
  assert.ok(data.visual,'purple final talent must carry a full-card grade attribute');
  assert.equal(data.visual.badges,0,'no inline grade badges next to talents');
  assert.notEqual(data.visual.color,'rgb(0, 0, 0)','talent text receives colored grade');
  assert.notEqual(data.visual.background,'rgba(0, 0, 0, 0)','whole card has a visible grade background');
  assert.equal(data.firstShows,true);
  assert.equal(data.secondRunning,true);
  assert.equal(data.bothVisible,true,'both search route lists must remain visible while AWASH runs');
  assert.equal(data.awashProgress,true);
  assert.equal(data.doneVisible,true,'both route lists must persist after improvement');
  assert.deepEqual(leaks,[],'synthetic user save must never leave the browser');
  assert.deepEqual(errors.filter(e=>/SyntaxError|ReferenceError|TypeError/.test(e)),[],
   'browser errors: '+errors.join(' | '));
  console.log('PASS quick results visible before expanded and AWASH results');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1}).finally(()=>{
 if(server.listening)server.close();
});
