/* Browser-only synthetic 6049-style route presentation regression.
 * No real save, RNG seed, account or personal user information. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost');
 const relative=decodeURIComponent(u.pathname);
 const file=path.resolve(root,'.'+(relative==='/'?'/index.html':relative));
 if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}
 fs.readFile(file,(error,body)=>{
  if(error){res.writeHead(404);res.end('missing');return}
  res.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript',
   '.css':'text/css','.json':'application/json'}[path.extname(file)]||
   'application/octet-stream','Cache-Control':'no-store'});res.end(body);
 });
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const chrome=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable',
  '/usr/bin/chromium'].find(fs.existsSync);
 assert.ok(chrome,'Chromium missing');
 const browser=await chromium.launch({executablePath:chrome,headless:true,
  args:['--no-sandbox']});
 try{
  const page=await browser.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  page.on('dialog',dialog=>{errors.push('dialog: '+dialog.message());dialog.dismiss()});
  await page.goto('http://127.0.0.1:'+server.address().port+'/',
   {waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__washRuntime&&
   window.YYWashAutoSearch?.routeOutcome,{timeout:30000});
  const fake={MainRole:{ID:10044,Name:'SYNTHETIC_ROUTE_UI_ONLY',
   Lv:100,ZiZhi:153,Sex:1,Talents:[
    {ID:265,Lock:true},{ID:266,Lock:true}]},
   Items:[],XiSui:0};
  await page.locator('#file').setInputFiles({name:'synthetic-ui.json',
   mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fake))});
  await page.locator('[data-view="wash"]').click();
  await page.locator('[data-sub="auto"]').click();
  await page.waitForSelector('.wash-dual-panel');
  const state=await page.evaluate(async()=>{
   const ids=[271,272,250,266];
   const actions=[
    {kind:'unlock',talent_id:265,wash_no:0,pills_after:0},
    {kind:'unlock',talent_id:266,wash_no:0,pills_after:0},
    {kind:'open_slot',note:'자질 154',wash_no:0,pills_after:0},
    {kind:'wash_to',wash_no:191,pills_after:573},
    {kind:'lock',talent_id:271,wash_no:191,pills_after:573},
    {kind:'wash_to',wash_no:1167,pills_after:6049}
   ];
   const route={pills:6049,washes:1167,exchanges:0,pad:0,
    native_verified:true,actions,
    final_slots:ids.map(id=>({id,locked:id!==266}))};
   const report={nativeFunction:'wasmSearchWashRoutes',desiredIds:ids,
    nameIds:{},result:{routes:[route],scanned:1000},colorSearch:false};
   const state=window.__washRuntime;
   Object.assign(state,{autoDesiredIds:ids,autoResult:report,
    autoExpandedResult:report,autoExpandedStatus:'done',
    autoExpandedProgress:null,autoStepStates:{},
    autoStartState:{zizhi:153},autoOwnedPills:8000});
   state.autoStepStates['extended:0']={
    fingerprint:JSON.stringify(actions),status:'partial',
    startOpenedSlots:3,failedStep:2,
    stepSlots:[[{id:265,locked:false},{id:266,locked:true}]],
    stepOpenedSlots:[3],stepCounters:[{wash:0,pills:0}],
    message:'합성 테스트 단계 재현 불일치'
   };
   window.dispatchEvent(new Event('nangman-wash-updated'));
   const extended=[...document.querySelectorAll('.wash-dual-panel')][1];
   const text=extended?.textContent||'';
   const result={isVisible:!!extended?.querySelector('.wash-guide-route'),
    hasLastStep:text.includes('1167회차')||text.includes('1,167회차'),
    hasExporter:!!extended?.querySelector('[data-yy-export-route]'),
    hasPartialWarning:text.includes('합성 테스트 단계 재현 불일치'),
    oldHoldText:text.includes('이전 단계의 검증 실패로 표시 보류'),
    shownSnapshots:extended?.querySelectorAll('.wash-guide-step-slots').length||0};
   state.autoStepStates['extended:0']={
    fingerprint:JSON.stringify(actions),status:'done',
    startOpenedSlots:3,initialUnlockIds:[265,266],
    stepSlots:actions.map(()=>[{id:265,locked:false},{id:266,locked:false}]),
    stepOpenedSlots:actions.map(()=>3),
    stepCounters:actions.map((a)=>({wash:a.wash_no,pills:a.pills_after}))
   };
   window.dispatchEvent(new Event('nangman-wash-snapshots-updated'));
   const deadline=performance.now()+3000;
   while(![...document.querySelectorAll('.wash-dual-panel')][1]?.textContent.includes('잠금을 모두 해제한 상태에서 시작합니다')&&performance.now()<deadline)await new Promise(resolve=>setTimeout(resolve,20));
   const latestPanel=[...document.querySelectorAll('.wash-dual-panel')][1];
   result.unlockSnippet=(latestPanel?.textContent||'').slice(0,1600);
   result.unlockInstruction=latestPanel?.textContent.includes('잠금을 모두 해제한 상태에서 시작합니다');
   return result;
  });
  assert.equal(state.isVisible,true,'native result card must survive failed inspection');
  assert.equal(state.hasLastStep,true,'later route steps must remain readable');
  assert.equal(state.hasExporter,true,'route export remains functional');
  assert.equal(state.hasPartialWarning,true);
  assert.equal(state.oldHoldText,false,'blanket verification-hold wording must be removed');
  assert.ok(state.shownSnapshots>=1,'successful prefix snapshots must still show');
  assert.equal(state.unlockInstruction,true);
  let download;
  try{
   [download]=await Promise.all([
    page.waitForEvent('download',{timeout:6000}),
    page.locator('.wash-dual-panel').nth(1)
     .locator('[data-yy-export-route]').first().click()
   ]);
  }catch(error){
   console.error('Synthetic export failure diagnostics',JSON.stringify({
    errors,
    attachedHandler:await page.locator('.wash-dual-panel').nth(1)
     .locator('[data-yy-export-route]').first().evaluate(el=>typeof el.onclick),
    exportCount:await page.locator('[data-yy-export-route]').count()
   }));
   throw error;
  }
  const exported=fs.readFileSync(await download.path(),'utf8').replace(/^\uFEFF/,'');
  assert.ok(exported.includes('출발 전 기존 잠금 모두 해제'),
   'TXT must include the verified unlock-all prelude');
  assert.ok(exported.includes('누적 세수단 6,049')||
    exported.includes('예상 세수단: 6049'),
   'TXT must preserve full route cost');
  assert.ok(exported.includes('최종 재능:'),'TXT must retain final talents');
  assert.deepEqual(errors.filter(e=>/SyntaxError|ReferenceError|TypeError/.test(e)),[],
   'browser errors: '+errors.join(' | '));
  console.log('PASS route display after partial step replay, late 6049-style action, export and explicit initial unlock',state);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{
 if(server.listening)server.close();
 if(!process.exitCode)require('node:child_process').execFileSync(process.execPath,[path.join(__dirname,'site-native-mobile-browser.cjs')],{stdio:'inherit',timeout:210000});
});
