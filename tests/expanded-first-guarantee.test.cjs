'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const engine=require('../engine/expanded-milestone-dp.js');
function fixture(z,lucky=0,early=false){
 const raw=Array.from({length:3200},(_,j)=>1+j%11),seeds=raw.map((_,i)=>10000+31*i);
 const grades=Array(512).fill(2),families=grades.map((_,i)=>i);
 const purple=[21,22,23,24,25,26];for(const i of purple)grades[i]=4;
 if(early)raw[7]=21;
 const allowed=new Set([...raw,...purple]),pools={1:allowed,2:allowed,3:allowed,4:allowed};
 const start={ids:[],w:0,c:0,ex:0,z,lucky,luck:null,mask:0};
 return engine.accelerator({grades,families,normalize:()=>({...start}),naturalStream:()=>({ids:raw,seeds,purple})},{role_id:2,salt:0},pools,raw.length-1);
}
for(const [z,cost,threshold] of [[1,701,700],[2,802,800],[3,855,850],[4,1130,900]]){
 test('first guarantee with '+z+' slots',()=>{
  const a=fixture(z),stats={firstPaid:0};
  const rows=engine.firstGuaranteeRoots(a,[21],Infinity,1200,stats);
  const same=rows.filter(s=>s.z===z);
  assert.equal(same[0].c,cost);
  assert(same.every(s=>s.parent.lucky>=threshold&&s.parent.luck<0&&s.luck>=0&&s.lucky===0));
  if(z>1)assert(same.some(s=>s.parent.r!==same[0].parent.r&&s.luck!==same[0].luck&&engine.materialize(s,[]).actions.some(x=>x.kind==='lock'&&x.wash_no<s.w-1)));
  if(z<4)assert(rows.some(s=>s.z>z&&engine.materialize(s,[]).actions.some(x=>x.kind==='open_slot'&&x.wash_no>0)));
  assert.equal(engine.firstGuaranteeRoots(a,[],Infinity,cost-1,{firstPaid:0}).filter(s=>s.z===z).length,0);
 });
}
test('first natural purple, previous reward and prior purple are excluded',()=>{
 const a=fixture(3,0,true),stats={firstPaid:0};
 assert.equal(engine.firstGuaranteeRoots(a,[],Infinity,5000,stats).length,0);
 assert.equal(stats.firstNatural,true);
 for(const extra of [{luck:0},{ex:1},{ids:[21]}]){
  const b=fixture(3,849);Object.assign(b.start,extra);
  assert.equal(engine.firstGuaranteeRoots(b,[],Infinity,5000,{firstPaid:0}).length,0);
 }
});
test('respect carried pity and a guaranteed one-vacancy draw',()=>{
 const a=fixture(3,850);a.start.ids=[2,3,4];
 const rows=engine.firstGuaranteeRoots(a,[],Infinity,6,{firstPaid:0});
 assert(rows.some(s=>s.c===3&&s.w===1));
 assert(rows.some(s=>s.r===0&&s.c===6&&s.w===1));
});

test('zero-slot starts can open one slot and later change the guaranteed reward table',()=>{
 const a=fixture(0),stats={firstPaid:0};
 const rows=engine.firstGuaranteeRoots(a,[21],Infinity,1300,stats);
 const plain=rows.find(s=>s.z===1&&s.c===701);
 assert(plain);
 const alternative=rows.find(s=>s.z>=2&&s.luck!==plain.luck&&engine.materialize(s,[]).actions.filter(x=>x.kind==='open_slot').length>=2);
 assert(alternative);
});

test('one-slot guaranteed reward can be continued to four purple targets',()=>{
 const a=fixture(1),stats={firstPaid:0,directFirstPaid:0};
 const roots=engine.firstGuaranteeRoots(a,[],Infinity,1300,stats);
 const plain=roots.find(s=>s.z===1&&s.c===701);
 assert(plain);
 const ids=[plain.ids[0],...[21,22,23,24,25,26].filter(i=>i!==plain.ids[0]).slice(0,3)];
 for(let j=1;j<4;j++)a.raw[plain.r+j*50]=ids[j];
 let route;
 engine.directFirstGuarantee(a,[plain],ids,Infinity,6000,stats,s=>{route=engine.materialize(s,ids);return true;});
 assert(route&&ids.every(id=>route.final_slots.some(t=>t.id===id)));
 assert.equal(route.actions.filter(t=>t.kind==='open_slot').length,3);
 assert(stats.directFirstPaid>0);
});

test('wider first guarantee preserves different raw positions at the same pity count',()=>{
 const a=fixture(3,842);a.start.ids=[2,3,4];
 const rows=engine.wideFirstGuaranteeRoots(a,[21],Infinity,300,{widePrefixPaid:0,widePrefixStates:0},{width:32,shapes:2});
 const three=rows.filter(s=>s.z===3);
 assert(three.length>0);
 assert(three.every(s=>s.parent.lucky>=850&&s.parent.luck<0&&s.lucky===0));
 assert(new Set(three.map(s=>s.parent.r)).size>1);
 assert(rows.some(s=>s.z===4));
});
test('carrier continuation can lock a lower talent before a natural purple and exchange it',()=>{
 const a=fixture(3);a.start.ids=[21,3,4];a.start.lucky=0;
 a.families[22]=a.families[3];a.raw[1]=22;a.raw[2]=5;a.raw[3]=6;
 let luck=50,q=a.next(luck,3);
 while([21,22].includes(q[0]))q=a.next(++luck,3);
 a.start.luck=luck;
 const goals=[21,q[0]],stats={carrierPaid:0,carrierFree:0,carrierBranches:0,carrierRounds:0};
 let found;
 engine.carrierFirstGuarantee(a,[a.start],goals,Infinity,7,stats,t=>{found=t;return true;},{width:12,near:5});
 assert(found&&goals.every(id=>found.ids.includes(id)));
 assert.equal(found.ex,1);assert(stats.carrierBranches>0);
});

test('compact carrier intervals preserve the complete paid and exchange path',()=>{
 function run(fast){
  const a=fixture(3);a.start.ids=[21,3,4];a.start.lucky=0;
  a.families[22]=a.families[3];a.raw[1]=22;a.raw[2]=5;a.raw[3]=6;
  let luck=50,q=a.next(luck,3);
  while([21,22].includes(q[0]))q=a.next(++luck,3);
  a.start.luck=luck;
  const goals=[21,q[0]],stats={carrierPaid:0,carrierFree:0,carrierBranches:0,carrierRounds:0};
  let found;
  engine.carrierFirstGuarantee(a,[a.start],goals,Infinity,7,stats,t=>{found=engine.materialize(t,goals);return true;},{width:12,near:5,fast});
  return found;
 }
 const plain=run(false),compact=run(true);
 assert(plain&&compact);
 assert.deepEqual(compact,plain);
});

test('compact carrier intervals preserve repeated washes and delayed slot opening',()=>{
 function run(fast){
  const a=fixture(1,700);
  const root=engine.firstGuaranteeRoots(a,[],Infinity,1200,{firstPaid:0}).find(s=>s.z===1);
  assert(root);
  const goals=[root.ids[0],...[21,22,23,24,25,26].filter(i=>i!==root.ids[0]).slice(0,3)];
  for(let j=1;j<4;j++)a.raw[root.r+j*50]=goals[j];
  const stats={carrierPaid:0,carrierFree:0,carrierBranches:0,carrierRounds:0};
  let found;
  engine.carrierFirstGuarantee(a,[root],goals,Infinity,3000,stats,t=>{found=engine.materialize(t,goals);return true;},{width:50,near:5,fast});
  return found;
 }
 const plain=run(false),compact=run(true);
 assert(plain&&compact&&compact.washes>5);
 assert.deepEqual(compact,plain);
});

test('delayed slot opening inside a reward interval produces a consistent route',()=>{
 const a=fixture(1,700);
 const roots=engine.firstGuaranteeRoots(a,[],Infinity,1200,{firstPaid:0});
 const root=roots.find(s=>s.z===1);
 assert(root);
 const goals=[root.ids[0],...[21,22,23,24,25,26].filter(i=>i!==root.ids[0]).slice(0,3)];
 for(let j=1;j<4;j++)a.raw[root.r+j*48]=goals[j];
 const stats={carrierPaid:0,carrierFree:0,carrierBranches:0,carrierRounds:0};
 let found;
 engine.carrierFirstGuarantee(a,[root],goals,Infinity,3000,stats,t=>{found=engine.materialize(t,goals);return true;},{width:50,near:5,fast:true,openGap:8});
 assert(found&&goals.every(id=>found.final_slots.some(t=>t.id===id)));
 assert(stats.carrierBranches>0);
 const talents=Object.fromEntries(Array.from({length:32},(_,i)=>[i,{name:String(i)}]));
 const ops=engine.routeOps(found,a,talents);
 assert(ops&&ops.at(-1).s.c===found.pills&&ops.at(-1).s.w===found.washes);
});

test('several compatible carrier masks and table lookahead preserve paid and exchange parity',()=>{
 const a=fixture(3);a.start.ids=[21,3,4];a.start.lucky=0;
 a.families[22]=a.families[3];a.raw[1]=22;a.raw[2]=5;a.raw[3]=6;
 let luck=50,q=a.next(luck,3);
 while([21,22].includes(q[0]))q=a.next(++luck,3);
 a.start.luck=luck;
 const goals=[21,q[0]],stats={carrierPaid:0,carrierFree:0,carrierBranches:0,carrierRounds:0};
 let found;
 engine.carrierFirstGuarantee(a,[a.start],goals,Infinity,7,stats,t=>{found=engine.materialize(t,goals);return true;},{width:24,near:5,fast:true,relayMask:true,lookahead:1.1,flex:3});
 assert(found&&goals.every(id=>found.final_slots.some(t=>t.id===id)));
 assert.equal(found.exchanges,1);
 const talents=Object.fromEntries(Array.from({length:32},(_,i)=>[i,{name:String(i)}]));
 const ops=engine.routeOps(found,a,talents);assert(ops&&ops.at(-1).s.c===found.pills);
});

test('seed-only first-pity portfolio is a subset of the full current-state prefix search',()=>{
 const a=fixture(3),stats=()=>({firstPaid:0});
 const seed=engine.firstGuaranteeRoots(a,[21],Infinity,1300,stats(),{seedOnly:true});
 const full=engine.firstGuaranteeRoots(a,[21],Infinity,1300,stats());
 assert(seed.length>0&&full.length>=seed.length);
 assert(seed.every(t=>t.parent.lucky>=850&&t.parent.luck<0&&t.lucky===0));
 for(const t of seed)assert(full.some(x=>x.parent.r===t.parent.r&&x.z===t.z&&x.ids.join()===t.ids.join()&&x.c<=t.c));
});

test('ordinary continuation eligibility does not classify a natural reward as pity',()=>{
 const a=fixture(2,0,true),b=fixture(2);
 assert.equal(engine.hasEarlyNatural(a),true);
 assert.equal(engine.hasEarlyNatural(b),false);
 a.start.luck=0;assert.equal(engine.hasEarlyNatural(a),false);
});
test('prefix refinement lowers paid cost while keeping the first reward table and raw cursor',()=>{
 const a=fixture(2);
 let s=a.start;
 const step=mask=>{const t=a.wash(s,mask,2);assert(t);s={...t,parent:s,op:{mask,z:2}};};
 for(let i=0;i<399;i++)step(0);
 step(1);step(1);assert.equal(s.lucky,800);
 step(0);assert.equal(s.c,806);assert.equal(s.lucky,0);
 const goals=s.ids.slice(),route=engine.materialize(s,goals);
 const talents=Object.fromEntries(Array.from({length:32},(_,i)=>[i,{name:String(i)}]));
 let found=null;const stats={};
 engine.refineFirstGuaranteePrefix(a,route,goals,talents,Infinity,stats,t=>{found=t;return true;});
 assert(found);assert.equal(found.c,802);assert.equal(found.r,s.r);assert.equal(found.luck,s.luck);assert.deepEqual(found.ids,s.ids);
 const replay=engine.routeOps(engine.materialize(found,goals),a,talents);
 assert(replay);assert.equal(replay.at(-1).s.c,802);
});
test('skipping discarded natural rewards within a compact interval retains replay parity',()=>{
 const a=fixture(2);
 for(const [r,id] of [[5,25],[20,26],[35,21]])a.raw[r]=id;
 const goals=[21],stats={carrierPaid:0,carrierFree:0,carrierBranches:0,carrierRounds:0};
 let best=null;
 engine.carrierFirstGuarantee(a,[a.start],goals,Infinity,100,stats,t=>{
  const r=engine.materialize(t,goals);
  if(!best||r.pills<best.pills)best=r;return true;
 },{width:40,near:8,fast:true,relayMask:true,skipEvents:3,cursorBin:64,rounds:1});
 assert(best&&best.final_slots.some(x=>x.id===21));
 const talents=Object.fromEntries(Array.from({length:32},(_,i)=>[i,{name:String(i)}]));
 const replay=engine.routeOps(best,a,talents);
 assert(replay&&replay.at(-1).s.c===best.pills&&replay.at(-1).s.w===best.washes);
});

test('ordinary interval refinement removes unnecessary lower-talent locks without changing accepted counter',()=>{
 const a=fixture(2);
 let s=a.start;
 const step=mask=>{const t=a.wash(s,mask,2);assert(t);s={...t,parent:s,op:{mask,z:2}};};
 step(0);
 for(let i=0;i<20;i++)step(s.ids[0]!==a.raw[s.r+1]?1:2);
 for(let i=0;i<10;i++)step(0);
 assert.equal(s.c,82);assert.equal(s.lucky,42);assert.equal(s.r,42);
 const goals=s.ids.slice(),route=engine.materialize(s,goals),talents=Object.fromEntries(Array.from({length:32},(_,i)=>[i,{name:String(i)}]));
 let found;
 engine.refineOrdinaryIntervals(a,route,goals,talents,Infinity,{},t=>{found=t;return true;});
 assert(found);assert.equal(found.c,42);assert.equal(found.lucky,s.lucky);assert.equal(found.r,s.r);assert.deepEqual(found.ids,s.ids);
 const replay=engine.routeOps(engine.materialize(found,goals),a,talents);assert(replay);assert.equal(replay.at(-1).s.c,42);
});
test('same-table corridor refinement replays the complete route after a different ordinary layout',()=>{
 const a=fixture(2);
 let s=a.start;
 const step=mask=>{const t=a.wash(s,mask,2);assert(t);s={...t,parent:s,op:{mask,z:2}};};
 step(0);
 for(let i=0;i<20;i++)step(s.ids[0]!==a.raw[s.r+1]?1:2);
 for(let i=0;i<10;i++)step(0);
 const goals=s.ids.slice(),route=engine.materialize(s,goals),talents=Object.fromEntries(Array.from({length:32},(_,i)=>[i,{name:String(i)}]));
 let found;
 engine.refineSameTableCorridors(a,route,goals,talents,Infinity,{},t=>{found=t;return true;});
 assert(found&&found.c<82);assert.equal(found.r,s.r);assert.equal(found.luck,s.luck);assert.deepEqual(found.ids,s.ids);
 const replay=engine.routeOps(engine.materialize(found,goals),a,talents);assert(replay);assert.equal(replay.at(-1).s.c,found.c);
});

test('independent opening cohorts visit every legal first-pity slot count',()=>{
 for(const [z,lucky] of [[1,700],[2,800],[3,850],[4,900]]){
  const a=fixture(z,lucky);
  const reward=a.wash(a.start,0,z),id=reward.ids.find(x=>a.grades[x]===4),goals=[id];
  assert(id&&reward.luck>=0);
  const stats={carrierPaid:0,carrierFree:0,carrierBranches:0,carrierRounds:0,directFirstPaid:0};
  let found;
  engine.openingTableCohorts(a,goals,Infinity,reward.c,stats,t=>{found=t;return true;});
  assert(found&&found.c===reward.c&&found.ids.includes(id)&&found.z===z);
  assert.equal(stats.openingTableRoots,1);
  const talents=Object.fromEntries(Array.from({length:32},(_,i)=>[i,{name:String(i)}]));
  assert(engine.routeOps(engine.materialize(found,goals),a,talents));
 }
 const a=fixture(1);a.start.luck=0;const stats={};
 engine.openingTableCohorts(a,[21],Infinity,2000,stats,()=>{assert.fail('already initialized table')});
 assert.equal(stats.openingTableRoots,undefined);
});

test('alternate opening cohort can start at a wider legal opening without a one-slot candidate',()=>{
 const a=fixture(0,800);
 const reward=a.wash(a.start,0,2);
 const id=reward.ids.find(x=>a.grades[x]===4);
 assert(id&&reward.luck>=0);
 const stats={carrierPaid:0,carrierFree:0,carrierBranches:0,carrierRounds:0,directFirstPaid:0};
 let found;
 engine.openingTableCohorts(a,[id],Infinity,reward.c,stats,t=>{found=t;return true;},{startZ:2,carrierOptions:{width:40,near:8,rounds:1}});
 assert(found&&found.z===2&&found.c===reward.c);
 assert.equal(stats.openingTableRoots,1);
 const talents=Object.fromEntries(Array.from({length:32},(_,i)=>[i,{name:String(i)}]));
 assert(engine.routeOps(engine.materialize(found,[id]),a,talents));
});

test('counter layer roots replay all opening counts and the pity transition',()=>{
 for(const [z,threshold] of [[1,700],[2,800],[3,850],[4,900]]){
  const a=fixture(z,threshold-4),stats={};
  const roots=engine.counterTableRoots(a,[21,22,23,24],Infinity,80,stats,{limit:36});
  assert(roots.some(s=>s.z===z));
  assert(stats.counterTablePaid>0&&stats.counterTableRoots>=roots.length);
  const talents=Object.fromEntries(Array.from({length:32},(_,i)=>[i,{name:String(i)}]));
  for(const s of roots){
   const route=engine.materialize(s,[]);
   const rows=engine.routeOps(route,a,talents);
   assert(rows&&s.luck>=0&&s.lucky===0&&s.parent.lucky>=[0,700,800,850,900][s.z]);
   assert(rows.slice(0,-1).every(r=>r.s.luck<0&&!r.s.ids.some(x=>a.grades[x]===4)));
  }
 }
});
test('counter layer roots reject earlier natural purple and initialized tables',()=>{
 const a=fixture(3,845,true);
 // A natural purple before any threshold is unavoidable at this opening.
 a.raw[1]=21;
 assert.deepEqual(engine.counterTableRoots(a,[21],Infinity,80,{}),[]);
 for(const extra of [{luck:20},{ex:1},{ids:[21]}]){
  const b=fixture(3,850);Object.assign(b.start,extra);
  assert.deepEqual(engine.counterTableRoots(b,[21],Infinity,80,{}),[]);
 }
});
test('counter table continuation passes targets through both search stages',()=>{
 const a=fixture(4,900);a.start.ids=[21,22,23];
 // The real lane excludes a previous purple, so test the uninitialized
 // no-purple case, with synthetic naturally occurring target opportunities.
 a.start.ids=[1,2,3];
 const stats={carrierPaid:0,carrierFree:0,carrierBranches:0,carrierRounds:0,directFirstPaid:0};
 assert.doesNotThrow(()=>engine.counterTableContinuation(a,[21,22,23,24],Date.now()+100,20,stats,()=>false,{limit:2}));
 assert(stats.counterTableSelected>0);
});

test('clustered purple finish derives collision targets from the current stream',()=>{
 const a=fixture(3,850);a.start.ids=[1,2,3];
 // Shape a synthetic reward table and two exchangeable natural purples.
 // The last two targets appear naturally, with no incumbent supplied.
 let q;
 for(let i=0;i<500;i++){
  a.seeds[0]=10000+i;
  const first=a.wash(a.start,0,3),seq=a.preview(first,2);
  if(seq[0]===21&&seq[1]===22){q=first;break;}
 }
 assert(q);
 a.families[25]=a.families[1];a.families[26]=a.families[2];
 a.raw[59]=25;a.raw[91]=26;a.raw[124]=23;a.raw[141]=24;
 const goals=[21,22,23,24],before=JSON.stringify(a.start),stats={};
 let best=null;
 engine.clusteredPurpleFinish(a,goals,Infinity,1200,stats,s=>{
  assert(s.c<(best?.pills??1201));
  best=engine.materialize(s,goals);return true;
 });
 assert(best&&best.exchanges>=2);
 assert(goals.every(id=>best.final_slots.some(t=>t.id===id)));
 const talents=Object.fromEntries(Array.from({length:30},(_,id)=>[id,{name:String(id)}]));
 assert.equal(engine.routeOps(best,a,talents).at(-1).s.c,best.pills);
 assert.equal(JSON.stringify(a.start),before);
 assert(stats.clusterPlans&&stats.clusterRoots&&stats.clusterAligned);
});
test('clustered finish leaves other search modes and expired budgets untouched',()=>{
 for(const [z,luck,goals,deadline] of [[4,-1,[21,22,23,24],Infinity],
  [3,30,[21,22,23,24],Infinity],[3,-1,[1,22,23,24],Infinity],
  [3,-1,[21,22,23],Infinity],[3,-1,[21,22,23,24],0]]){
  const a=fixture(z,850);a.start.luck=luck;
  a.wash=()=>assert.fail('ineligible search consumed an attempt');
  engine.clusteredPurpleFinish(a,goals,deadline,1400,{},()=>assert.fail('unexpected route'));
 }
});
