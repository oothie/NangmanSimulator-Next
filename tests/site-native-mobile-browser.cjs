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
 const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844}});
 const errors=[],leaks=[];page.on('pageerror',e=>errors.push(String(e)));
 page.on('request',r=>{if((r.postData()||'').includes('SYNTHETIC_NATIVE_UI'))leaks.push(r.url())});
 page.on('dialog',d=>d.accept());
 await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'});
 const fake={MainRole:{ID:10044,Name:'SYNTHETIC_NATIVE_UI',Level:100,Lv:100,ZiZhi:153,Sex:1},Items:[],Rnds:{Sds:{seed_32600:17,seed_32601:29}},globalVariable:{}};
 await page.locator('#file').setInputFiles({name:'synthetic-ui.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fake))});
 await page.locator('[data-view="drop"]').click();
 await page.locator('[data-drop-mode="tiger"]').click();
 await page.locator('#btnPreview').waitFor();
 await page.locator('#previewCount').fill('8');
 await page.locator('#btnPreview').click();
 await page.locator('.tiger-table-section').nth(1).waitFor({timeout:30000});
 assert.equal(await page.locator('.tiger-table-section tbody tr').count(),16);
 assert.equal(await page.locator('#tigerDropHost iframe').count(),0);
 await page.locator('#targetBones').fill('1');
 await page.locator('#btnSearch').click();
 await page.locator('#resultContent').waitFor({timeout:30000});
 assert.ok(await page.locator('#resultList').innerText());
 for(const width of [360,390,768]){
 await page.setViewportSize({width,height:844});
 await page.waitForTimeout(100);
 const size=await page.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}));
 assert.ok(size.sw<=size.cw+2,'tiger page width '+width+': '+JSON.stringify(size));
 }
 await page.locator('[data-view="quest"]').click();
 await page.locator('[data-view="drop"]').click();
 await page.locator('[data-drop-mode="tiger"]').click();
 assert.equal(await page.locator('#previewCount').inputValue(),'8');
 assert.equal(await page.locator('.tiger-table-section tbody tr').count(),16);
 await page.locator('[data-view="equip"]').click();
 await page.locator('[data-module-tab="equip:max"]').click();
 await page.locator('#maxTable tbody tr').first().waitFor({timeout:15000});
 assert.equal(await page.locator('#equipmentWorkspace iframe:visible').count(),0);
 for(const width of [360,390,768]){
 await page.setViewportSize({width,height:844});await page.waitForTimeout(150);
 const size=await page.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}));
 assert.ok(size.sw<=size.cw+2,'max page width '+width+': '+JSON.stringify(size));
 }
 assert.ok(await page.locator('#maxTable tbody tr').count()>0);
 assert.deepEqual(leaks,[]);
 assert.deepEqual(errors.filter(e=>/SyntaxError|ReferenceError|TypeError/.test(e)),[]);
 console.log('PASS native tiger preview and route, retained results, maximum sheet, 360/390/768 mobile widths');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
