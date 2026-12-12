'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const sandbox={window:{}};vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../engine/equipment-max-native.js'),'utf8'),sandbox);
const api=sandbox.window.NangmanNativeMaxSheet;
for(const [kind,count] of [['craft',603],['refine',675]]){
 const items=api.find(kind);assert.equal(items.length,18);
 assert.equal(items.flatMap(i=>i.options.flatMap(o=>o.values)).filter(v=>v!==null).length,count);
 assert.ok(items.every(i=>i.options.every(o=>o.values.length===3)));
 assert.equal(api.find(kind,'청운 추').length,1);assert.equal(api.find(kind,'청운').length,2);
 assert.equal(api.find(kind,'없는장비').length,0);
 assert.ok(items.every(i=>i.options.every(o=>o.label&&o.values.every(v=>v===null||Number.isFinite(v[0])))));
}
assert.equal(api.format(.028,10),'2.80%');assert.equal(api.format(.05,9),'5%');assert.equal(api.format(177,0),'177');
assert.equal(api.find('craft','우스아대')[0].options[0].values[0][0],.028);
assert.equal(api.find('refine','우스아대')[0].options[0].values[0][0],.025);
console.log('PASS: 36 equipment tables, 1278 original value cells, search and formatting; no pako dependency');
