const assert=require('node:assert/strict');
const {detect}=require('../shared/save-vip.js');
assert.equal(detect({GoldStep:99999,globalVariable:{num_fuben:3}}).known,false);
assert.equal(detect({GoldSum:0}).vip,0);
assert.equal(detect({GoldSum:200}).vip,1);
assert.equal(detect({_server:{goldsum:{Two:5000}}}).vip,3);
assert.equal(detect({},'{ "goldsum": 1000 }').vip,2);
assert.equal(detect({VIP:0,globalVariable:{num_fuben:6}}).vip,0);
assert.equal(detect({RandShop:{Fresh:4}}).vip,1);
for(const [count,level] of [[3,0],[4,2],[5,4],[6,5]]){const d=detect({globalVariable:{num_fuben:count}});assert.equal(d.vip,level);assert.equal(d.exact,false)}
console.log('VIP explicit, recharge, minimum inferred cap, unknown and GoldStep exclusion PASS')
// Exercise the actual site helper functions and mapped native state, not a copy.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const helper=html.slice(html.indexOf('let washVipOverride=null'),html.indexOf('let saveRequestEpoch=0'));
const mapping=html.slice(html.indexOf('function yyWashStateFromSave('),html.indexOf('function washOpenedSlots('));
const ctx=vm.createContext({window:{NangmanSaveVip:{detect},NangmanMarket:{VIP_REFRESH:[3,9,12,16,21,27]}},characterEntries:v=>v||[],escape:String});
vm.runInContext('let save={GoldSum:5000},marketVipOverride=0;'+helper+mapping,ctx);
assert.equal(vm.runInContext("setMarketVip('auto');marketVipOverride",ctx),3);
assert.equal(vm.runInContext("setMarketVip('0');marketVipOverride",ctx),0);
assert.equal(vm.runInContext("setMarketVip('auto');marketVipOverride",ctx),3);
assert.equal(vm.runInContext("yyWashStateFromSave(save,{raw:{ID:1,BornTalent:{S:123}}},{}).vip",ctx),1);
assert.equal(vm.runInContext("washVipOverride=0;yyWashStateFromSave(save,{raw:{ID:1,BornTalent:{S:123}}},{}).vip",ctx),0);
assert.equal(vm.runInContext("washVipOverride=null;yyWashStateFromSave({GoldSum:0},{raw:{ID:1,BornTalent:{S:123}}},{}).vip",ctx),0);
assert.equal(vm.runInContext("yyWashStateFromSave({},{raw:{ID:1,BornTalent:{S:123}}},{}).vip",ctx),1);
assert.match(html,/invalidateWashLink\(\);if\(runtime\)runtime.autoOwnedPills=owned/);
assert.match(html,/restore\(source.save,source.role,mapped.vip\)/);
assert.match(html,/record\(source.save,source.role,state.autoResult,options,expandedStartState.vip\)/);
console.log('site live mapping, override + reset, cache VIP key call sites PASS')
