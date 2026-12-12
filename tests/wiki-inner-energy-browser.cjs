'use strict';
// Actual browser using local public game-reference assets, no user save.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
 if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
 fs.readFile(file,(error,body)=>{if(error){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.wasm':'application/wasm'}[path.extname(file)]||'application/octet-stream'});res.end(body);});
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const chrome=['/usr/bin/google-chrome','/usr/bin/google-chrome-stable','/usr/bin/chromium'].find(fs.existsSync);
 assert.ok(chrome,'Chromium missing');
 const browser=await chromium.launch({executablePath:chrome,headless:true,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'});
  await page.locator('[data-view="wiki"]').click();
  await page.waitForFunction(()=>window.NangmanWikiMartial?.innerMarkup&&window.NANGMAN_INNER_ENERGY_KO&&window.NANGMAN_STATUS_EFFECTS_KO&&Array.isArray(window.WIKI_DATA?.buff),{},{timeout:30000});
  const counts=await page.evaluate(()=>{
   const inner=Object.values(window.NANGMAN_INNER_ENERGY_KO),parents=window.NANGMAN_MARTIAL_PLAYER_KO;
   return {rows:inner.length,keys:new Set(inner.map(r=>r.id)).size,linked:inner.filter(r=>parents[String(r.parent)]).length};
  });
  assert.deepEqual([counts.rows,counts.keys],[53,53]);
  assert.ok(counts.linked>20,'learnable parent links');
  assert.equal(await page.locator('#wikiPageSize').inputValue(),'50','default page size');
  // The catalogue functions are module-private: exercise the rendered status tab instead.
  await page.locator('[data-wiki-cat="buff"]').click();
  await page.locator('#wikiSearch').fill('내기 효과');
  await page.waitForFunction(()=>Number(document.querySelector('.wiki-result-count')?.textContent.match(/(\d+)건/)?.[1])>=53);

  async function select(cat,id){
   const back=page.locator('#wikiMobileBack');if(await back.isVisible())await back.click();
   await page.locator('[data-wiki-cat="'+cat+'"]').click();
   await page.locator('#wikiSearch').fill(String(id));
   const key=(cat==='martial'?'martial:':cat==='buff'&&id>=100000?'inner:':'buff:')+id;
   await page.locator('[data-wiki-detail="'+key+'"]').click();
   await page.locator('.wiki-browser-detail').waitFor({state:'visible'});
  }
  async function imageLoaded(locator,sprite){
   const img=locator.locator('img').first();
   await img.scrollIntoViewIfNeeded();
   await page.waitForFunction(el=>el.complete&&el.naturalWidth>0,await img.elementHandle(),{timeout:10000});
   assert.ok((await img.getAttribute('src')).includes(sprite),'exact original sprite '+sprite);
  }
  async function layout(){
   const r=await page.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth}));
   assert.ok(r.sw<=r.cw+2,'wiki horizontal overflow '+JSON.stringify(r));
  }
  for(const theme of ['paper','ink'])for(const width of [390,768]){
   await page.setViewportSize({width,height:844});await page.locator('#'+theme).click();
   await page.locator('[data-wiki-cat="martial"]').click();
   await page.locator('#wikiSearch').fill('');
   const size=page.locator('#wikiPageSize'),pager=page.locator('.wiki-pager').first(),rows=page.locator('.wiki-result-row');
   for(const n of [50,75,100]){
    await size.selectOption(String(n));
    await pager.locator('[data-wiki-paging="1"]').click();
    assert.equal(await rows.count(),n,'full page size '+n);
    const first=await rows.first().getAttribute('data-wiki-detail');
    await pager.locator('[data-wiki-paging="2"]').click();
    assert.equal(await pager.locator('[aria-current="page"]').innerText(),'2');
    assert.notEqual(await rows.first().getAttribute('data-wiki-detail'),first);
    await pager.locator('[data-wiki-paging="prev"]').click();
    assert.equal(await rows.first().getAttribute('data-wiki-detail'),first);
    await pager.locator('[data-wiki-paging="next"]').click();
    assert.equal(await pager.locator('[aria-current="page"]').innerText(),'2');
    await pager.locator('[data-wiki-paging="'+Math.ceil(274/n)+'"]').click();
    assert.equal(await rows.count(),274-(Math.ceil(274/n)-1)*n,'last page');
    assert.ok(await pager.locator('[data-wiki-paging="next"]').isDisabled());
    await layout();
    await page.locator('#wikiSearch').fill('20010');
    assert.equal(await pager.locator('[aria-current="page"]').innerText(),'1');
    assert.ok(await rows.count()<n);
    await page.locator('#wikiSearch').fill('');
   }
   await size.selectOption('50');
   await page.locator('[data-wiki-cat="buff"]').click();
   assert.equal(await size.inputValue(),'50');
   await page.setViewportSize({width,height:844});await page.locator('#'+theme).click();
   await select('martial',22220);
   for(const k of ['str','dex','con','int'])await page.locator('[data-wiki-calc="'+k+'"]').waitFor({state:'visible'});
   const card=page.locator('.wiki-move-buff').filter({has:page.locator('[data-wiki-link="inner:122220"]')});
   assert.match(await card.locator('.wiki-linked-desc').innerText(),/진원에 비례한 기혈 피해/);
   assert.match(await card.locator('.wiki-linked-values').innerText(),/내경 1000: -1.6%/);
   await page.locator('[data-wiki-calc="neij"]').fill('2000');
   assert.match(await card.locator('.wiki-linked-values').innerText(),/내경 2000: -2%/);
   await imageLoaded(card,'icon_buff_122220.png');await layout();
   await card.locator('button').click();
   assert.match(await page.locator('.wiki-detail-head').innerText(),/내기 효과 · #122220/);
   await imageLoaded(page.locator('.wiki-detail-head'),'icon_buff_122220.png');
   assert.match(await page.locator('.wiki-inner-details').innerText(),/내경 2000: -2%/);
   await page.locator('[data-wiki-calc="neij"]').fill('1000');
   assert.match(await page.locator('.wiki-inner-details').innerText(),/내경 1000: -1.6%/);
   await page.locator('[data-wiki-link="martial:22220"]').click();
   assert.match(await page.locator('.wiki-detail-head').innerText(),/#22220/);
   await select('martial',20090);
   const skill=page.locator('[data-wiki-calc="skill306"]');
   assert.equal(await skill.inputValue(),'300');
   await skill.fill('320');
   assert.match(await page.locator('.wiki-martial-calculated').innerText(),/막기가 32점 증가/);
   await skill.fill('0');
   assert.match(await page.locator('.wiki-martial-calculated').innerText(),/막기가 1점 증가/);
   await skill.fill('300');
   await layout();
   await select('martial',20010);
   await page.locator('[data-wiki-calc="str"]').fill('400');
   assert.match(await page.locator('.wiki-martial-calculated').innerText(),/179점의 피해/);
   await page.locator('[data-wiki-calc="str"]').fill('200');
   assert.match(await page.locator('.wiki-martial-calculated').innerText(),/138점의 피해/);
   const con=page.locator('[data-wiki-calc="con"]');
   await con.fill('400');assert.match(await page.locator('.wiki-martial-calculated').innerText(),/방어가 49점 증가/);
   await con.fill('200');assert.match(await page.locator('.wiki-martial-calculated').innerText(),/방어가 33점 증가/);
   await select('martial',20020);
   const dex=page.locator('[data-wiki-calc="dex"]');
   await dex.fill('400');assert.match(await page.locator('.wiki-martial-calculated').innerText(),/42% 확률로/);
   await dex.fill('200');
   await select('martial',20060);
   const int=page.locator('[data-wiki-calc="int"]');
   await int.fill('400');assert.match(await page.locator('.wiki-martial-calculated').innerText(),/63% 확률로 기절/);
   await int.fill('200');
   await select('martial',20650);
   assert.match(await page.locator('.wiki-browser-detail').innerText(),/분류\s*무공/);
   const normal=page.locator('.wiki-move-buff:visible').filter({has:page.locator('[data-wiki-link="buff:2316"]')}).first();
   assert.ok((await normal.locator('.wiki-linked-desc').innerText()).trim().length>4,'normal status description under button');
   await layout();
   await select('buff',154180);
   await imageLoaded(page.locator('.wiki-detail-head'),'icon_buff_154260.png');
   await layout();
   const back=page.locator('#wikiMobileBack');if(await back.isVisible())await back.click();
   for(const cat of ['misc','equip','medicine','food','material','martial','craft','arts','buff']){
    await page.locator('[data-wiki-cat="'+cat+'"]').click();
    const list=page.locator('.wiki-list-scroll');await list.waitFor({state:'visible'});
    assert.ok(await page.locator('.wiki-result-row').count()<=50,'page size');
    const scrolling=await page.locator('.wiki-category-bar,.wiki-browser,.wiki-list-column,.wiki-list-scroll,.wiki-browser-detail').evaluateAll(els=>els.filter(el=>['auto','scroll'].includes(getComputedStyle(el).overflowY)||['auto','scroll'].includes(getComputedStyle(el).overflowX)).map(el=>el.className));
    assert.deepEqual(scrolling,[],'no nested wiki scrolling');
    const nested=await page.locator('.wiki-module *').evaluateAll(els=>els.filter(el=>['auto','scroll'].includes(getComputedStyle(el).overflowY)&&el.scrollHeight>el.clientHeight+2).map(el=>el.className));
    assert.deepEqual(nested,[],'no actual nested vertical scroll containers');
   }
  }
  assert.deepEqual(errors.filter(e=>/SyntaxError|ReferenceError|TypeError/.test(e)),[]);
  console.log('PASS wiki calculators (four stats and inner energy), 50/75/100-row pagination with direct page buttons, all categories without nested scrolling, original icons and reverse navigation '+JSON.stringify(counts));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
