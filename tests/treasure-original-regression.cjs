/* The following snapshots were generated directly by the Sanbujin APK's
 * assets/web/suanbujin/drops/{wild-core,treasure-core}.js on synthetic states.
 * No user save, personal data, or real random seed is included.
 */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const crypto=require('node:crypto');

const context={window:{},console};
vm.runInNewContext(fs.readFileSync('vendor/sanbujin/drops/wild-core.js','utf8'),context);
vm.runInNewContext(fs.readFileSync('vendor/sanbujin/drops/treasure-core.js','utf8'),context);
const engine=context.window.SBJTreasureDrop;
const base={level:100,seed:15567,tombSeed:37371,boost:0,checked:0,status:0,tombBoost:0,tombFood:0};
const cases=[
  ['shifang-fixed',{}, {count:18,refreshes:3,site:'shifang',optimize:false,oil:false},'9f05f07b38df84c5'],
  ['saibei-fixed',{boost:25,checked:8},{count:22,refreshes:4,site:'saibei',optimize:false,oil:false},'6cc178ac4b8e8896'],
  ['best-normal',{boost:10,checked:1},{count:25,refreshes:5,site:'shifang',optimize:true,oil:true},'5dcd79d98106e892'],
  ['status2-best',{status:2,checked:0},{count:20,refreshes:5,site:'shifang',optimize:true,oil:true},'e3b0c44298fc1c14'],
  ['status5-tomb',{status:5,tombBoost:900},{count:6,refreshes:3,site:'tomb',optimize:false,oil:true},'5a8bfc90268c6afd'],
  ['status5-best',{status:5,tombBoost:900},{count:8,refreshes:4,site:'shifang',optimize:true,oil:false},'e318922d94860870'],
  ['tomb-oil-fixed',{tombBoost:950,boost:1050},{count:8,refreshes:2,site:'tomb',optimize:false,oil:true},'ed121375cb65c524'],
  ['tomb-clue-fixed',{tombBoost:950,boost:1050},{count:8,refreshes:2,site:'tomb',optimize:false,oil:false},'0f07b9f4c04ba451']
];
for(const [name,overrides,options,expected] of cases){
 const rows=engine.predict({...base,...overrides},options);
 const signature=rows.map(r=>[r.fight,r.day,r.site,r.drop,
   Object.prototype.hasOwnProperty.call(r,'pending')?r.pending:'_'].join('/')).join(';');
 const got=crypto.createHash('sha256').update(signature).digest('hex').slice(0,16);
 assert.equal(got,expected,name+' must match original APK reference');
 if(name==='status5-tomb')assert.equal(rows[0].drop,'oil');
 if(name==='tomb-oil-fixed'){
  assert.equal(rows[0].pending,true);
  assert.equal(rows[1].drop,'oil');
 }
 if(name==='status2-best')assert.equal(rows.length,0);
 console.log('PASS',name,rows.length,'rows',got);
}
assert.equal(engine.sites.tomb,'제릉 외전');
assert.throws(()=>engine.predict({...base,status:5,tombSeed:0},
 {count:10,refreshes:2,site:'shifang',optimize:true,oil:false}),/제릉 외전/);
const html=fs.readFileSync('vendor/sanbujin/drops/index.html','utf8');
const ui=fs.readFileSync('vendor/sanbujin/drops/treasure.js','utf8');
for(const id of ['treasureTombField','treasureTombRule','treasureView','treasureResults']){
 assert.ok(html.includes('id="'+id+'"'),id);
}
for(const mode of ['value="best"','value="shifang"','value="saibei"','value="tomb"'])
 assert.ok(html.includes(mode),mode);
assert.ok(html.includes('(테스트)'));
assert.ok(ui.includes("tombRule.value === 'oil'"));
assert.ok(ui.includes("input.status === 5"));
console.log('PASS: all original Sanbujin treasure routes and tomb conditions');
