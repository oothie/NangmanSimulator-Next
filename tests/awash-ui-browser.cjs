/* Browser integration smoke. Uses a synthetic seed; no private saves. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'..');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8'};
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
 if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return}
 fs.readFile(file,(error,body)=>{
  if(error){res.writeHead(404);res.end('missing');return}
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
  res.end(body);
 });
});
(async()=>{
 const live=process.env.LIVE_AWASH_URL;
 if(!live)await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const chrome=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
 assert.ok(chrome,'Chromium missing');
 const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage();
  const issues=[],awashNetwork=[];page.on('pageerror',e=>issues.push(String(e)));
  page.on('request',request=>{if(/cunsesjh|yanyu_ios_guanxing|awash-browser-worker|awash-mixed-bridge-worker/.test(request.url()))awashNetwork.push(request.url())});
  page.on('requestfailed',q=>issues.push('requestfailed '+q.url()+' '+q.failure()?.errorText));
  page.on('response',q=>{if(q.status()>=400)issues.push('http '+q.status()+' '+q.url())});
  page.on('console',m=>{if(m.type()==='error')issues.push('console '+m.text())});
  await page.goto(live||'http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof window.NangmanAWashRunner?.search==='function'&&
   typeof window.NangmanAWashAdapter?.convert==='function'&&
   typeof window.NangmanAWashMerge?.merge==='function',null,{timeout:30000});
  let result;
  try{result=await page.evaluate(async()=>{
   const raw={seed:12345,born_talent_rc:0,luck_seed:12345,luck_seed_inited:true,
    tal_lucky:0,zizhi:151,role_id:10044,sex:1,vip:1,role_level:100,talents:[{id:271,locked:false}]};
   const found=await NangmanAWashRunner.search(raw,[271]);
   if(!found?.route)throw Error('improved runtime returned no route');
   const route=NangmanAWashAdapter.convert(found.route,raw,[271]);
   return {pills:route.pills,finalIds:route.final_slots.map(t=>t.id)};
  });
  }catch(error){console.log('AWASH browser request diagnostics',JSON.stringify(issues.slice(0,30)));throw error}
  assert.equal(result.pills,0);assert.ok(result.finalIds.includes(271));
  const shenmaiAlias=await page.evaluate(()=>{
   const initial={zizhi:154,talents:[{id:249,locked:true},{id:250,locked:false}]};
   const route={washes:0,pills:0,steps:[{op:'exchange',carrierId:250,
    removedId:266,addedId:266,lockIds:[249],
    after:{talents:[{id:249,locked:true},{id:266,locked:false}]}}]};
   const changed=window.NangmanAWashAdapter.convert(route,initial,[249,266]);
   const zeroTarget=window.NangmanAWashAdapter.convert({...route,steps:[{
    ...route.steps[0],addedId:0
   }]},initial,[249,266]);
   return {normal:changed.actions.find(a=>a.kind==='exchange'),
    recovered:zeroTarget.actions.find(a=>a.kind==='exchange')};
  });
  assert.equal(shenmaiAlias.normal.from_id,250,'production bridge should preserve original carrier');
  assert.equal(shenmaiAlias.normal.to_id,266,'production bridge should preserve shenmai destination');
  assert.equal(shenmaiAlias.recovered.to_id,266,'production bridge should recover missing exchange destination');

  const mixed=await page.evaluate(async()=>{
   const saveState={seed:12345,born_talent_rc:0,luck_seed:12345,
    luck_seed_inited:true,tal_lucky:0,zizhi:154,role_id:10044,
    sex:1,vip:1,role_level:100,
    talents:[184,191,271,272].map(id=>({id,locked:true,Lock:true}))};
   const baseline=NangmanAWashAdapter.unlocked(saveState);
   const goals=[184,191,271,272];
   const found=await NangmanAWashRunner.search(baseline,goals);
   if(!found?.route)throw Error('mixed-grade AWASH returned no route');
   const route=NangmanAWashAdapter.convert(found.route,baseline,goals);
   return {pills:route.pills,goals:route.final_slots.map(t=>t.id),
    locks:route.final_slots.filter(t=>t.locked).length};
  });
  assert.equal(mixed.pills,0);
  assert.deepEqual(mixed.goals,[184,191,271,272]);
  assert.equal(mixed.locks,0,'saved locks should not be inherited');
  // Production-only synthetic test: acquire an initially missing green
  // talent while the saved initial talents are all locked.
  const fresh=await page.evaluate(async()=>{
   const raw={seed:12345,born_talent_rc:0,luck_seed:12345,
    luck_seed_inited:true,tal_lucky:0,zizhi:154,role_id:10044,
    sex:1,vip:1,role_level:100,
    talents:[170,171,172,173].map(id=>({id,locked:true,Lock:true}))};
   const found=await NangmanAWashRunner.search(raw,[234]);
   if(!found?.route)throw Error('local mixed-grade worker missed synthetic green target');
   const output=NangmanAWashAdapter.convert(found.route,raw,[234]);
   return {pills:output.pills,washes:output.washes,
    ids:output.final_slots.map(x=>x.id),
    originalLocksUntouched:raw.talents.every(x=>x.locked&&x.Lock)};
  });
  assert.ok(fresh.pills>0&&fresh.washes>0,'live mixed search must actually wash');
  assert.ok(fresh.ids.includes(234),'live mixed search must acquire green target');
  assert.equal(fresh.originalLocksUntouched,true,
   'unlock simulation must not mutate original save data');
  const korean=await page.evaluate(()=>window.NANGMAN_TALENT_NAMES_KO?.['271']||
   (window.YYWashTargetCatalog||[]).flatMap(group=>group.items||[])
    .find(item=>Number(item.id)===271)?.ko||'');
  assert.match(korean,/[가-힣]/,'Korean talent localization must be available on the live site');
  assert.equal(issues.filter(s=>/AWASH|ReferenceError: NangmanAWash/.test(s)).length,0);
  assert.ok(awashNetwork.some(u=>u.includes('/vendor/awash/web/shared/awash-mixed-bridge-worker.js')), 'worker must be loaded from local vendor path');
   assert.equal(awashNetwork.filter(u=>u.includes('cdn.jsdelivr.net')||u.includes('githubusercontent')||u.includes('github.com/cunsesjh')).length,0,'no AWASH CDN requests allowed');
  console.log('PASS AWASH browser worker, site script bootstrap, synthetic result conversion',result);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{if(server.listening)server.close()});
