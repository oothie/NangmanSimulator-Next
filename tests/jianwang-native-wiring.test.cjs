'use strict';
// Static regression guard; browser parity is still required before declaring complete.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const site=read('index.html'),native=read('engine/equipment-native.js'),auto=read('engine/jianwang-auto-native.js');
assert.ok(site.includes("original||tab[0]==='jianwang'||tab[0]==='jianwangAuto'"));
assert.ok(native.includes("legacyManual.content.innerHTML=manualMarkup"));
assert.ok(native.includes("mode==='auto'?' auto-simulator-view'"));
assert.ok(auto.includes('autoJianwangModePanel')||auto.includes('autoMarkup'));
assert.ok(auto.includes('renderJianwangAutoResult(answer)'));
assert.ok(native.includes('detectJianwangRuleFromEquips(swords)'));
assert.ok(auto.includes('engine.searchAsync('));
assert.ok(auto.includes('shouldCancel:()=>job!==epoch||disposed'));
assert.ok(!auto.includes('iframe'));
console.log('PASS native Jianwang route wiring');
