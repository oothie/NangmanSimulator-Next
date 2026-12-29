'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const f=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
 if(!f.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 fs.readFile(f,(error,body)=>{if(error){res.writeHead(404).end();return;}res.writeHead(200,{'Content-Type':{'.html':'text/html','.css':'text/css','.js':'text/javascript','.png':'image/png'}[path.extname(f)]||'application/octet-stream'});res.end(body);});
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const chrome=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
 assert(chrome,'Chromium missing');const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'});
  const role=(ID,Name)=>({ID,Name,Level:90,ZiZhi:153,Sex:1,BornTalent:{ID:0,S:31,RC:0},Talents:[]});
  const save={MainRole:role(1,'Synthetic main'),Roles:[role(10011,'Synthetic recruit')],Leavers:[role(10025,'Synthetic leaver')],Items:[],Rnds:{Rds:{10028:17},DefaultRand:31}};
  const upload=async data=>page.locator('#file').setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
  await upload(save);await page.locator('[data-view="wash"]').click();
  const extra=page.locator('.role-g').filter({has:page.locator('.role-title',{hasText:'미보유'})});
  // CSS may hide the desktop list in narrower viewports; inspect the actual option group too.
  await page.waitForFunction(()=>document.querySelector('#mobileWashRoleSelect optgroup[label="미보유"]')?.children.length===20,null,{timeout:45000});
  assert.equal(await extra.locator('[data-role]').count(),20);
  const notice=extra.locator('.wash-missing-note');
  assert.equal(await notice.isVisible(),true);
  assert.match(await notice.textContent(),/실시간 난수로 원시맥이 결정됩니다\. 예측탭의 상점 동료 원시맥 \(테스트\) 기능을 사용하세요/);
  await page.setViewportSize({width:390,height:844});
  assert.equal(await page.locator('.mobile-wash-missing-note').isVisible(),true);
  assert.equal(await page.locator('.mobile-wash-missing-note').textContent(),await notice.textContent());
  await page.setViewportSize({width:1280,height:720});
  assert.match(await page.locator('#topSaveStatus').textContent(),/3명/);
  assert.match(await page.locator('.wash-role-aside .aside-title').textContent(),/총 23명/);
  assert.equal(await page.locator('#mobileWashRoleSelect option').count(),23);
  for(const name of ['월영','이일진','상호건','진무쌍','능연','양연현','우영이','화공노승','소패음','두월한']){
   assert.equal(await extra.locator('[data-role]').filter({hasText:name}).count(),0);
   assert.equal(await page.locator('#mobileWashRoleSelect optgroup[label="미보유"] option').filter({hasText:name}).count(),0);
  }
  assert.equal(await extra.locator('[data-role]').filter({hasText:'개무성'}).count(),0);
  await extra.getByRole('button',{name:/배이나/}).click();
  await page.waitForFunction(()=>document.querySelector('#manualWashHost .native-manual-wash')?.shadowRoot?.getElementById('roleSel')?.value==='10028');
  await page.locator('[data-sub="auto"]').click();
  await page.waitForFunction(()=>window.__washRuntime?.active&&window.__washRuntime?.linkedRoleId===10028,null,{timeout:45000});
  const actual=await page.evaluate(()=>{const {save,role}=window.__nangmanWashSaveSource();return {id:role.id,tag:role.type,born:role.raw.BornTalent.ID,z:window.__washRuntime.nativeState.zizhi,owned:save.Roles.length,sourceUnchanged:!save.Roles.some(x=>x.ID===10028)}});
  assert.deepEqual(actual,{id:10028,tag:'미보유',born:337,z:150,owned:1,sourceUnchanged:true});
  await page.locator('[data-view="character"]').click();assert.equal(await page.locator('[data-character-role]').filter({hasText:'배이나'}).count(),0);
  assert.match(await page.locator('#topSaveStatus').textContent(),/3명/);
  await upload({...save,Roles:[...save.Roles,{...role(10028,'배이나'),Sex:2,BornTalent:{ID:337,S:73,RC:0}},role(10046,'소패음')]});
  await page.locator('[data-view="wash"]').click();
  await page.waitForFunction(()=>document.querySelector('#mobileWashRoleSelect optgroup[label="미보유"]')?.children.length===19,null,{timeout:45000});
  assert.equal(await page.locator('#mobileWashRoleSelect option').filter({hasText:'배이나'}).count(),1);
  assert.equal(await extra.locator('[data-role]').filter({hasText:'배이나'}).count(),0);
  assert.equal(await page.locator('#mobileWashRoleSelect option').count(),24);
  assert.equal(await page.locator('#mobileWashRoleSelect optgroup[label="동료"] option').filter({hasText:'소패음'}).count(),1);
  assert.equal(await extra.locator('[data-role]').filter({hasText:'소패음'}).count(),0);
  assert.deepEqual(errors,[]);console.log('PASS: wash-only unrecruited list, manual and auto selection, dedup after recruitment, common roster unchanged');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
