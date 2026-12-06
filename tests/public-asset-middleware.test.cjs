'use strict';
/* Cloudflare Pages privacy middleware tests; no personal save data. */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const code=fs.readFileSync(path.join(root,'functions/_middleware.js'),'utf8')
 .replace('export function onRequest','function onRequest');
const onRequest=new Function('Response',code+'\nreturn onRequest;')(Response);
const routes=JSON.parse(fs.readFileSync(path.join(root,'_routes.json'),'utf8'));
assert.equal(routes.version,1);
const forbidden=[
 '/README.md','/ENGINE_ASSETS_README.md','/.gitignore','/_routes.json',
 '/.github/workflows/privacy-guard.yml','/tests/market-strategy-synthetic.cjs',
 '/scripts/check-public-privacy.cjs','/tools/install-awash-runtime.py',
 '/release-reports/public-bundle-v114.json',
 '/vendor/nangman-v350/inventory.json',
 '/vendor/sanbujin/drops/dungeon-v2-audit.js',
 '/vendor/sanbujin/drops/dungeon-v3-cross-audit.js',
 '/vendor/sanbujin/drops/dungeon-v3-inverse.js',
 '/vendor/sanbujin/drops/dungeon-v3-reverse-exact.js',
 '/vendor/sanbujin/drops/tomb-compare.js',
 '/save.json','/latest_save.json','/ProxyPin.har',
 '/.env','/example.sqlite','/export.pcap','/backup.zip',
 '/private-saves/account.json','/latest_save%2Ejson'
];
const allowed=[
 '/','/index.html','/manifest.json','/data/quest-60014.json',
 '/engine/purple-drop-v36.html','/vendor/nangman-v350/equipment.html',
 '/vendor/awash/web/shared/awash-browser-worker.js',
 '/icons/equip/123.png','/shared/private-save-cache.js'
];
for(const pathname of forbidden){
 const result=onRequest({request:{url:'https://example.pages.dev'+pathname},
  next:()=>new Response('ok')});
 assert.equal(result.status,404,'must block '+pathname);
}
for(const pathname of allowed){
 const result=onRequest({request:{url:'https://example.pages.dev'+pathname},
  next:()=>new Response('ok')});
 assert.equal(result.status,200,'must preserve '+pathname);
}
const include=routes.include;
for(const route of ['/tests/*','/.github/*','/README.md',
 '/vendor/nangman-v350/inventory.json','/save.json']){
 assert.ok(include.includes(route),'Pages route filter must cover '+route);
}
assert.ok(include.length+routes.exclude.length<=100,'Cloudflare route rule limit');
console.log('PASS Cloudflare source guard:',forbidden.length,'blocked paths,',
 allowed.length,'normal routes preserved');
