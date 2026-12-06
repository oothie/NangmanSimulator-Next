const assert=require('node:assert/strict');const {merge}=require('../engine/awash-merge.js');
const old={routes:[{pills:30,washes:100,final_slots:[{id:1}],actions:[{kind:'wash_to',wash_no:100}]}]};
const candidate={pills:20,washes:95,final_slots:[{id:2}],actions:[{kind:'wash_to',wash_no:95}],native_verified:true};
assert.equal(merge(old,{...candidate,native_verified:false}),old);
const result=merge(old,candidate);assert.equal(result.routes.length,2);assert.equal(result.routes[0].pills,20);assert.equal(old.routes.length,1);
assert.equal(merge(result,candidate),result);
assert.equal(merge(old,null),old);
console.log('Verified-only route merge passed');
