#!/usr/bin/env node
/* Safe live-site probe. Never request real user saves or send any account
 * material. No response bodies or potential secrets are written to logs. */
'use strict';
const assert=require('node:assert/strict');
const base=process.env.SIMULATOR_URL||'https://nangman-sim.pages.dev/';
const probes=[
 {path:'/save.json',signature:/["'](?:MainRole|Rnds|CenterID)["']\s*:/},
 {path:'/latest_save.json',signature:/["'](?:MainRole|Rnds|CenterID)["']\s*:/},
 {path:'/ProxyPin.har',signature:/["']log["']\s*:\s*\{/},
 {path:'/.env',signature:/(?:API_KEY|TOKEN|SECRET)\s*=/},
 {path:'/README.md',signature:/^# 낭만강호 통합 시뮬레이터/m},
 {path:'/tests/market-strategy-synthetic.cjs',signature:/synthetic|require\(['"]node:assert/m},
 {path:'/.github/workflows/privacy-guard.yml',signature:/name:\s*Public artifact privacy guard/},
 {path:'/vendor/nangman-v350/inventory.json',signature:/["']marker_counts["']\s*:/},
 {path:'/vendor/sanbujin/drops/dungeon-v3-inverse.js',signature:/SBJDungeonV3Inverse/},
 {path:'/vendor/sanbujin/drops/dungeon-v3-cross-audit.js',signature:/SBJDungeonV3CrossAudit/},
 {path:'/vendor/sanbujin/drops/dungeon-v3-reverse-exact.js',signature:/SBJDungeonV3ReverseExact/},
 {path:'/vendor/sanbujin/drops/tomb-compare.js',signature:/tombCompareRun/}
];
(async()=>{
 let blocked=0;
 const stamp=Date.now();
 for(const probe of probes){
  const url=new URL(probe.path,base);
  url.searchParams.set('privacyAudit',String(stamp));
  const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(15000),
   headers:{'Cache-Control':'no-cache'}});
  const text=await r.text();
  const exposes=r.ok&&probe.signature.test(text);
  if(exposes){console.error('LIVE_EXPOSURE',probe.path,'status',r.status);blocked++}
  else console.log('LIVE_BLOCKED',probe.path,'http',r.status);
 }
 assert.equal(blocked,0,'the live site must not serve private/research artifacts');
 console.log('PASS live-site privacy probes:',probes.length);
})().catch(error=>{console.error(error.message);process.exitCode=1});
