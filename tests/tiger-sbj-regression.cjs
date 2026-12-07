/* Synthetic-only regression: no player saves, account data, or real seeds. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const context = {window: {}, Promise, console};
vm.runInNewContext(fs.readFileSync('vendor/sanbujin/drops/wild-core.js','utf8'),context);
vm.runInNewContext(fs.readFileSync('engine/tiger-sbj-adapter.js','utf8'),context);
const orig = context.window.SBJWildDrop;
const api = context.window.NangmanTigerEngine;
assert.equal(typeof orig.predictWithState,'function');
assert.equal(typeof api.wildPreview,'function');

const target = {kind:'tigerbone'};
let compared = 0;
async function compareOne(input) {
  const base = {
    seed: input.seeds.seed_32600, tigerSeed: input.seeds.seed_32601,
    drought: input.values.no_drop_3065,
    sds: {...input.seeds}, eds: {}
  };
  const expected = orig.predictWithState(base,target,{
    count: input.count,pad:0,bait:input.bait === 'raw_meat'?'raw':'tiger'
  },{});
  const received = await api.wildPreview(input);
  assert.equal(received.ok,true);
  const data = received.value;
  assert.equal(data.runs.length,expected.rows.length);
  for(let i=0;i<expected.rows.length;i++){
    const a=expected.rows[i], b=data.runs[i];
    assert.equal(b.items[0].id,a.itemId);
    assert.equal(b.encounter.tiger,a.tiger);
    assert.equal(b.audit.boneMissesBefore,a.droughtBefore);
    assert.equal(b.audit.boneMissesAfter,a.droughtAfter);
    assert.equal(b.audit.tigerRollMaximum,input.bait==='raw_meat'?5:3);
    compared++;
  }
  assert.equal(data.nextSeeds.seed_32600,expected.final.seed);
  assert.equal(data.nextSeeds.seed_32601,expected.final.tigerSeed);
  assert.equal(data.nextValues.no_drop_3065,expected.final.drought);
  return data;
}

(async()=>{
 for(const bait of ['raw_meat','tiger_meat']){
   for(let seed=1;seed<=120;seed++){
     await compareOne({
       target:'tiger',bait,count:12,
       seeds:{seed_32600:seed*733+29,seed_32601:seed*241+43,seed_hssbz_tiger:0},
       values:{no_drop_3065:seed%8,hss_bz_cf:seed%2,read_2442:seed%3,'2443_tiger':seed%4}
     });
   }
 }
 // Mixed routes must use previous run's updated reward seed and pity state.
 let state={
   seeds:{seed_32600:654321,seed_32601:1234567,seed_hssbz_tiger:0},
   values:{no_drop_3065:2,hss_bz_cf:1,read_2442:0,'2443_tiger':0}
 };
 for(const bait of ['raw_meat','tiger_meat','raw_meat','tiger_meat',
                      'tiger_meat','raw_meat','raw_meat','tiger_meat']){
   const next=await compareOne({target:'tiger',bait,count:1,...state});
   state={seeds:next.nextSeeds,values:next.nextValues};
 }
 // The calculator HTML must load only the Sanbujin implementation.
 const html=fs.readFileSync('engine/tiger-drop.html','utf8');
 const calculator=fs.readFileSync('engine/tiger-drop.js','utf8');
 assert.ok(html.includes('../vendor/sanbujin/drops/wild-core.js'));
 assert.ok(html.includes('tiger-sbj-adapter.js'));
 assert.ok(!html.includes('tiger-wasm-loader.js'));
 assert.ok(calculator.includes('bait: bait,'));
 assert.ok(calculator.includes('wildPreview({target:\'tiger\',bait,count'));
 assert.ok(!calculator.includes('nativeBait('));
 console.log('PASS: original Sanbujin tiger, raw, mixed and sequential replay ('+compared+' synthetic draws)');
})().catch(error=>{console.error(error);process.exitCode=1;});
