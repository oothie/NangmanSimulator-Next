'use strict';
const assert=require('node:assert/strict');
const {selectEvents}=require('./colored-event-reservoir.cjs');
const events=[];
for(let w=1;w<=1000;w++){
 events.push({wash:w,id:205,grade:2});
 if(w%10===0)events.push({wash:w,id:196,grade:2});
 if(w===611)events.push({wash:w,id:263,grade:4});
 if(w===637)events.push({wash:w,id:272,grade:4});
 if(w===854)events.push({wash:w,id:204,grade:3});
 if(w===853||w===855)events.push({wash:w,id:250,grade:4});
}
const out=selectEvents(events,{window:1000,bands:10,maxCandidates:100,
 goalIds:[271,272,250,204]});
for(const [w,id] of [[637,272],[854,204],[853,250],[855,250]])
 assert.ok(out.events.some(e=>e.wash===w&&e.id===id),'missing late event '+w+'/'+id);
assert.ok(out.events.length<=100);
assert.equal(out.diagnostics.lostGoalEvents,0);
assert.equal(selectEvents([]).events.length,0);
const overflow=selectEvents(Array.from({length:20},(_,i)=>({wash:i+1,id:300+i,grade:3})),
 {window:20,bands:2,maxCandidates:2,goalIds:[300,301,302]});
assert.ok(overflow.diagnostics.lostGoalEvents>0,
 'overflow must be observed, not silently considered complete');
console.log('PASS: late blue/purple events, band extrema, budget and overflow diagnostics');
