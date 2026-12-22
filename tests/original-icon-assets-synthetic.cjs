/* Verify self-hosted 60014 Korean original PNG icons, not personal saves. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),PNG=Buffer.from('89504e470d0a1a0a','hex');
const manifest=fs.readFileSync(path.join(root,'data/item-icon-manifest.js'),'utf8');
const ctx={window:{}};vm.runInNewContext(manifest,ctx);
for(const [group,name,minimum] of [
 ['item','ITEM',1450],['equip','EQUIP',860],['martial','MARTIAL',1052],['skill','SKILL',150],['buff','BUFF',917]
]){
 const base=path.join(root,'icons',group);
 const files=fs.readdirSync(base).filter(x=>(group==='buff'?/^icon_buff_\d+\.png$/:/^\d+\.png$/).test(x));
 assert(files.length>=minimum,group+' source PNG count');
 const declared=ctx.window['NANGMAN_HOSTED_'+name+'_ICONS'];
 assert.equal(declared.size,files.length,group+' manifest count');
 for(const file of files){
  const payload=fs.readFileSync(path.join(base,file));
  assert(payload.subarray(0,8).equals(PNG),group+'/'+file+' invalid PNG signature');
  assert(declared.has(Number(file.slice(0,-4).replace(/^icon_buff_/,''))),group+'/'+file+' missing manifest ID');
 }
}
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.match(html,/<title>낭만강호 통합 시뮬레이터 v1\.6\.0<\/title>/);
assert(html.includes('data/item-icon-manifest.js?rev=20261218-255657a6-20261222-kr-buff'),
 'browser must receive the new item icon manifest, not its cached empty predecessor');
assert(html.includes("'./icons/'+folder+'/'+id+'.png'"));
assert(!html.includes('market-icons/'));
const sprites=html.slice(html.indexOf('function itemSpriteId('),html.indexOf('function wikiSourceIcon('));
const market=html.slice(html.indexOf('function marketImage('),html.indexOf('window.nangmanMarketIconFallback=function'));
vm.runInNewContext(fs.readFileSync(path.join(root,'vendor/yysim/daily_data.js'),'utf8'),ctx);
ctx.escape=String;
vm.runInNewContext(sprites+market,ctx);
const goods=ctx.window.DAILY_DATA.shops.guishi;
assert(goods.length>0);
for(const t of goods){
 const id=[222,223,224].includes(t.id)?1028:t.item;
 assert(ctx.marketImage(t).includes('src="./icons/item/'+id+'.png?rev='),'market icon '+t.id);
}
const wikiIcons=html.slice(html.indexOf('function wikiSourceIcon('),html.indexOf('window.nangmanWikiIconFallback=function'));
vm.runInNewContext(wikiIcons,ctx);
const existing={source:'buff',cat:'buff',id:201,obj:{icon:'icon_buff_10'}};
const missing={source:'buff',cat:'buff',id:99999,obj:{icon:'icon_buff_4201'}};
assert(ctx.wikiImgTag(existing).includes('./icons/buff/icon_buff_10.png'),'Korean local status asset retained');
assert(!ctx.wikiImgTag(existing).includes('yy-sim.pages.dev'),'no Chinese status fallback on local image failure');
assert(!ctx.wikiImage(missing),'missing Korean status has no Chinese URL');
assert(ctx.wikiImgTag(missing).includes('wiki-art-placeholder'),'missing Korean status stays blank');
console.log('PASS: local item, equipment, martial, skill, Korean-only buff and market sprites');
