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
  ['shifang-fixed',{}, {count:18,refreshes:3,site:'shifang',optimize:false,oil:false},'432b660fdfc2b2a1'],
  ['saibei-fixed',{boost:25,checked:8},{count:22,refreshes:4,site:'saibei',optimize:false,oil:false},'21c9f61a73fcbe15'],
  ['best-normal',{boost:10,checked:1},{count:25,refreshes:5,site:'shifang',optimize:true,oil:true},'5dcd79d98106e892'],
  ['status2-best',{status:2,checked:0},{count:20,refreshes:5,site:'shifang',optimize:true,oil:true},'e3b0c44298fc1c14'],
  ['status5-tomb',{status:5,tombBoost:900},{count:6,refreshes:3,site:'tomb',optimize:false,oil:true},'7c21165d725ef8af'],
  ['status5-best',{status:5,tombBoost:900},{count:8,refreshes:4,site:'shifang',optimize:true,oil:false},'e318922d94860870'],
  ['tomb-oil-fixed',{tombBoost:950,boost:1050},{count:8,refreshes:2,site:'tomb',optimize:false,oil:true},'cac8d38b7533f6ed'],
  ['tomb-clue-fixed',{tombBoost:950,boost:1050},{count:8,refreshes:2,site:'tomb',optimize:false,oil:false},'29a1b8a748134f5a']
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

for(const id of ['treasureRun','treasureTombDisabled','treasureResults'])assert.ok(html.includes('id="'+id+'"'),id);
for(const id of ['treasureToday','treasureDaily'])assert.ok(html.includes('id="'+id+'"'),id);
assert.ok(!html.includes('id="treasureRefreshes"'));
assert.ok(html.includes('<th scope="col">예상 지급일</th>'));
assert.ok(html.includes('<th scope="col">사냥 회차</th>'));
assert.ok(ui.includes('engine.forecastSeries(save'));
assert.ok(html.includes('60일 이내'));
assert.ok(html.includes('첫 보물부터 이후 보물까지 연속 예측'));
assert.ok(html.includes('max="10000"'));
assert.ok(html.includes('신규 보물 생성 판정은 하루 최대 10회'));
assert.match(html,/id="treasureTombDisabled"\s+disabled/);
assert.ok(html.includes('곰·호랑이·제릉'));
assert.ok(html.includes('treasure-v7-core.js'));
assert.ok(ui.includes('window.SBJTreasureV7'));
vm.runInNewContext(fs.readFileSync('vendor/sanbujin/drops/treasure-v7-core.js','utf8'),context);
const modern=context.window.SBJTreasureV7;
const synthetic={MainRole:{Level:100},globalVariable:{treasure_hunting_cbt:2,advbox_mode:3,rollenemy_mobei2:3000,rollenemy_sfj2:3000},Rnds:{Sds:{battle_cbt_Adventure:12345,rollenemy_mobei:54321,rollenemy_sfj:98765}},RealTime:1765324800};
const spec={today:[{region:'target',repeat:3}],daily:[{region:'target',repeat:3}],days:2};
let r=modern.forecast(synthetic,spec);
assert.equal(Object.keys(r.results).length,2);
for(const p of Object.values(r.results)){assert.equal(p.day_offset,0);assert.equal(p.target_daily_hunt,1);assert.equal(p.item,'신비한 경문');}
synthetic.globalVariable.treasure_hunting_cbt=0;
synthetic.globalVariable.normal_Adventure03=1000;
r=modern.forecast(synthetic,spec);
for(const p of Object.values(r.results)){assert.equal(p.day_offset,0);assert.equal(p.target_daily_hunt,2);assert.equal(p.item,'일반 보물 단서');}
synthetic.globalVariable.treasure_hunting_cbt=5;
r=modern.forecast(synthetic,spec);
for(const p of Object.values(r.results)){assert.equal(p.day_offset,undefined);assert.match(p.result,/제릉 유지 대기/);}
assert.throws(()=>modern.forecast(synthetic,{today:[{region:'tomb'}],daily:[],days:1}),/지원하지 않는/);
console.log('PASS: legacy Sanbujin preserved; Korean v7 UI and timing regression');

// Synthetic regression: daily generation cap does not stop special encounters.
const afterCap={MainRole:{Level:100},globalVariable:{treasure_hunting_cbt:0,day_cbt_out:9,normal_Adventure03:1000,rollenemy_mobei2:-2000,rollenemy_sfj2:0},Rnds:{Sds:{battle_cbt_Adventure:12345,rollenemy_mobei:1,rollenemy_sfj:98765}},RealTime:1765324800};
const routeFor=n=>({today:[{region:'target',repeat:n}],daily:[{region:'target',repeat:n}],days:3});
const ten=modern.forecast(afterCap,routeFor(10)).results['새북'];
const hundred=modern.forecast(afterCap,routeFor(100)).results['새북'];
assert.equal(hundred.day_offset,0);
assert.equal(hundred.target_daily_hunt,11);
assert.ok(ten.day_offset>0);
console.log('PASS: 100 hunts continue after the 10 generation checks');

const rangeCase=modern.forecastRange(afterCap);
assert.equal(rangeCase.generation.day,0);
assert.equal(rangeCase.generation.round,1);
assert.equal(rangeCase.results['새북'].ranges[0].min,11);
assert.ok(rangeCase.results['새북'].ranges.some(x=>x.day===1));
const blockedRange=modern.forecastRange(synthetic);
assert.match(blockedRange.generation.result,/제릉 유지/);
console.log('PASS: 60-day range, same-day and later-day payout');


// Continuous forecast regression: multiple awards; the same day's RNG keeps
// advancing after the first award, and the next award requires a later refresh.
const seriesCase=JSON.parse(JSON.stringify(afterCap));
const series=modern.forecastSeries(seriesCase,{today:150,daily:150,days:60});
const sr=series.results['새북'].rows;
assert.ok(sr.filter(x=>x.payout).length>1);
assert.equal(sr[0].payout.round,11);
assert.ok(sr[1].generation.day>sr[0].payout.day);
assert.ok(sr.every(x=>!x.payout||x.payout.day<=60));
const late=JSON.parse(JSON.stringify(afterCap));
late.globalVariable.rollenemy_mobei2=-30000;
const high=modern.forecastSeries(late,{today:200,daily:200,days:0}).results['새북'].rows[0];
assert.ok(high.payout.round>100&&high.payout.round<=200);
const low=modern.forecastSeries(late,{today:100,daily:100,days:0}).results['새북'].rows[0];
assert.equal(low.payout,null);
assert.throws(()=>modern.forecastSeries(late,{today:-1}),/범위 오류/);
console.log('PASS: repeated 60-day forecast and payouts beyond 100 daily hunts');
