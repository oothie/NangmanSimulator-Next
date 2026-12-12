const assert=require('node:assert/strict');
const {convert,snapshot,unlocked}=require('../engine/awash-adapter.js');
const initial={zizhi:153,seed:1,role_id:2,talents:[{id:11,locked:true},{id:12,locked:false}]};
const end=[{id:11,locked:true},{id:14,locked:false}];
const route={washes:2,pills:6,steps:[{op:'wash',count:2,cost:6,keepIds:[11],after:{talents:[{id:11,locked:true},{id:13,locked:false}]}},{op:'exchange',removedId:13,addedId:14,lockIds:[11],after:{talents:end}}]};
const result=convert(route,initial,[11,14]);
assert.equal(result.pills,6);
assert.deepEqual(result.final_slots,end);
assert.equal(result.actions.find(a=>a.kind==='exchange').from,'13');
assert.equal(result.native_verified,false);
assert.throws(()=>convert({...route,pills:5},initial,[11,14]));
assert.throws(()=>convert(route,initial,[99]));
assert.throws(()=>convert({...route,steps:[{op:'unknown'}]},initial,[11]));
assert.equal(convert(null,initial,[11]),null);
// Reproduce the two exchange-alias shapes observed in alternate shenmai
// paths: removedId can alias the destination while carrierId remains valid.
const alternateStart={zizhi:154,talents:[{id:249,locked:true},{id:250,locked:false}]};
const aliasRoute={washes:0,pills:0,steps:[{
 op:'exchange',carrierId:250,removedId:266,addedId:266,
 lockIds:[249],after:{talents:[{id:249,locked:true},{id:266,locked:false}]}
}]};
const alias=convert(aliasRoute,alternateStart,[249,266]);
assert.equal(alias.actions.find(x=>x.kind==='exchange').from_id,250);
assert.equal(alias.actions.find(x=>x.kind==='exchange').to_id,266);
const reverseAlias={...aliasRoute,steps:[{...aliasRoute.steps[0],
 carrierId:266,removedId:250}]};
assert.equal(convert(reverseAlias,alternateStart,[249,266])
 .actions.find(x=>x.kind==='exchange').from_id,250);
// If the original exchange reported an empty destination alias, restore it
// from the exactly one new talent in its traced after-state.
const missingTo={...aliasRoute,steps:[{...aliasRoute.steps[0],addedId:0}]};
const recovered=convert(missingTo,alternateStart,[249,266]);
assert.equal(recovered.actions.find(a=>a.kind==='exchange').from_id,250);
assert.equal(recovered.actions.find(a=>a.kind==='exchange').to_id,266);
const duplicateTo={...aliasRoute,steps:[{...aliasRoute.steps[0],
 carrierId:266,removedId:266,addedId:266}]};
assert.equal(convert(duplicateTo,alternateStart,[249,266])
 .actions.find(a=>a.kind==='exchange').from_id,250);
// Original AWASH may omit intermediate step traces while retaining a
// complete final replay. The converter must not reject the carrier solely
// because no earlier after-state populated its slot.
const staleIntermediate={...aliasRoute,washes:1,pills:3,steps:[
 {op:'wash',keepIds:[249],count:1,cost:3},
 {op:'exchange',carrierId:250,removedId:266,addedId:266,lockIds:[249],
  after:{talents:[{id:249,locked:true},{id:266,locked:false}]}}
]};
assert.equal(convert(staleIntermediate,alternateStart,[249,266])
 .actions.find(x=>x.kind==='exchange').from_id,250);
// A missing carrier still resolves by the current slot ID.
const legacy={...aliasRoute,steps:[{...aliasRoute.steps[0],
 carrierId:null,removedId:250}]};
assert.equal(convert(legacy,alternateStart,[249,266])
 .actions.find(x=>x.kind==='exchange').from_id,250);
// Exact four-purple goal combination reported in the Korean client:
// rebirth, link, 혼원 and 술소; synthetic state only, no save/seed.
const fourGoal=[271,272,250,266];
const initialFour={zizhi:154,talents:[271,272,250,249].map(id=>({id,locked:false}))};
const endFour=[271,272,250,266].map((id,index)=>({id,locked:index<3}));
const fourRoute={washes:0,pills:0,steps:[{op:'exchange',carrierId:249,
 removedId:266,addedId:266,lockIds:[271,272,250],
 after:{talents:endFour}}]};
const fourConverted=convert(fourRoute,initialFour,fourGoal);
assert.equal(fourConverted.actions.find(a=>a.kind==='exchange').from_id,249);
assert.equal(fourConverted.actions.find(a=>a.kind==='exchange').to_id,266);
assert.deepEqual(fourConverted.order_ids,fourGoal);
assert.equal(fourConverted.native_verified,false);
// Optimized AWASH candidates may have only finalTalents, not the last
// per-step trace. Keep them unverified until Korean native WASM inspection.
const noFinalTrace={washes:0,pills:0,finalTalents:[249,266],
 steps:[{op:'exchange',carrierId:250,removedId:250,addedId:266,
  lockIds:[249]}]};
const recoveredFinal=convert(noFinalTrace,alternateStart,[249,266]);
assert.equal(recoveredFinal.native_verified,false);
assert.deepEqual(recoveredFinal.final_slots.map(s=>s.id),[249,266]);
assert.throws(()=>convert({...noFinalTrace,finalTalents:null},alternateStart,[249,266]));
const trulyMissing={washes:0,pills:0,steps:[{op:'exchange',carrierId:0,
 removedId:0,addedId:0,after:{talents:alternateStart.talents}}]};
assert.throws(()=>convert(trulyMissing,alternateStart,[249]),
 /1번째 치환 단계/);
const source={save:{DBVersion:60066},role:{raw:{ID:2}}};
const raw=snapshot(source,initial);assert.equal(raw.save_version,60066);assert.equal(raw.seed,1);
raw.talents[0].id=99;assert.equal(initial.talents[0].id,11);
assert.equal(raw.talents[0].locked,false,'saved locks cleared before AWASH search');
assert.equal(raw.talents[0].Lock,false,'legacy Lock flag cleared before AWASH search');
assert.equal(initial.talents[0].locked,true,'original game save object unchanged');
assert.equal(unlocked(initial).talents[0].locked,false);
assert.equal(unlocked({talents:[{id:11,Lock:true}]}).talents[0].Lock,false);
console.log('AWASH adapter checks passed');

const numeric=convert({washes:0,pills:0,steps:[]},{zizhi:154,talents:[271,{ID:272,Lock:1},0,null]},[271,272]);
assert.deepEqual(numeric.final_slots,[{id:271,locked:false},{id:272,locked:false},{id:0,locked:false},{id:0,locked:false}]);
const flags=convert({washes:1,pills:1,steps:[{op:'wash',count:1,cost:1,keepIds:[271],after:{talents:[271,{ID:272,Lock:'0'},null],lockIds:[271]}}]},{zizhi:153,talents:[271,9,10]},[271,272]);
assert.deepEqual(flags.final_slots,[{id:271,locked:true},{id:272,locked:false},{id:0,locked:false}]);
assert.equal(flags.actions.filter(a=>a.kind==='lock').length,1);
console.log('PASS empty slots, numeric and legacy ID fields, explicit lock flags and traced lock IDs');
