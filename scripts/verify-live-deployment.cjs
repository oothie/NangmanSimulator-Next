'use strict';
// Verify only public URLs. Never send local save data, cookies, or account values.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const base='https://nangman-sim.pages.dev/',root=path.resolve(__dirname,'../dist-public');
const assets=['index.html','engine/equipment-native.js','engine/quest-branch.js','data/quest-60014.json','data/wiki-status-relations-ko.js','data/wiki-status-effects-ko.js','data/wiki-martial-player-ko.js','data/wiki-inner-energy-ko.js','engine/wiki-martial.js','icons/martial/20311.png','icons/buff/icon_buff_122220.png','icons/buff/icon_buff_154260.png','engine/daily-market.js','engine/market-strategy-worker.js','engine/dungeon-test.js','engine/drop-native.js','engine/purple-view-native.js','engine/tiger-native.js','engine/tiger-native-worker.js','engine/treasure-native-worker.js','shared/responsive-layout.css','shared/responsive-layout.js'];
const blocked=['tests/site-native-mobile-browser.cjs','docs/maintenance-checkpoint.md','vendor/nangman-v350/inventory.json'];
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
async function probe(rel,expected){
 try{
  const url=new URL(rel==='index.html'?'':rel,base);
  url.searchParams.set('verify',String(process.env.GITHUB_SHA||'local').slice(0,12));
  const res=await fetch(url,{signal:AbortSignal.timeout(10000),redirect:'error',cache:'no-store',headers:{'Cache-Control':'no-cache'}});
  if(!expected){await res.body?.cancel();return {path:rel,status:res.status,blocked:[403,404,410].includes(res.status)};}
  if(!res.ok){await res.body?.cancel();return {path:rel,status:res.status,match:false};}
  const bytes=Buffer.from(await res.arrayBuffer());
  return {path:rel,status:res.status,match:hash(bytes)===hash(fs.readFileSync(path.join(root,rel)))};
 }catch(e){return {path:rel,status:null,error:String(e?.name||'FetchError')};}
}
(async()=>{
 const results=await Promise.all([...assets.map(x=>probe(x,true)),...blocked.map(x=>probe(x,false))]);
 const report={assets:results.slice(0,assets.length),blocked:results.slice(assets.length)};
 report.allAssetsMatch=report.assets.every(x=>x.match===true);
 report.allDiagnosticPathsBlocked=report.blocked.every(x=>x.blocked===true);
 console.log('LIVE_DEPLOYMENT_AUDIT '+JSON.stringify(report));
 // A newly pushed commit can precede Pages deployment. Report mismatch,
 // do not claim deployment success or block the local privacy audit.
 if(!report.allAssetsMatch||!report.allDiagnosticPathsBlocked)console.log('Live revision or blocked paths not fully verified; inspect results.');
})().catch(e=>{console.log('LIVE_DEPLOYMENT_AUDIT_ERROR '+String(e?.name||'Error'));process.exitCode=1;});
