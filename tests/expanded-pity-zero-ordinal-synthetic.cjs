'use strict';
const assert=require('assert/strict');
const fresh=require('../engine/expanded-milestone-dp.js');
const results=[];
for(let i=0;i<12;i++){
 const raw=Array.from({length:200},(_,j)=>1+j%12),seeds=raw.map((_,j)=>1+(j+11)*(i+31)*7829);
 const grades=Array(512).fill(2),families=Array.from({length:512},(_,k)=>k);
 for(const t of [21,22,23,24])grades[t]=4;
 const pool=new Set([...raw,21,22,23,24]),pools={1:pool,2:pool,3:pool,4:pool};
 const init={z:4,ids:[21,22,23,5],mask:7,w:0,c:0,ex:0,luck:i%2?seeds[0]:-1,lucky:900};
 const model={grades,families,naturalStream:()=>({ids:raw,seeds,purple:[21,22,23,24]}),normalize:()=>({...init})},base={role_id:i+2,salt:0};
 const check=m=>{
  const a=m.accelerator(model,base,pools,raw.length-1),s=a.start,t=a.wash(s,7,4);
  assert.equal(t.c,10);assert.equal(a.pos(t),0);assert.equal(t.ids.at(-1),24);assert.equal(t.lucky,0);
  const q={p:0,kind:'pity',held:[21,22,23],families:[],ids:[24],forcedLuck:t.luck,luck:t.luck};
  const stats=()=>({paid:0,free:0,freshStates:0});
  const states=m.advanceProgram(a,[s],q,Infinity,10,stats(),50);
  assert.equal(m.advanceProgram(a,[s],{...q,forcedLuck:t.luck+1,luck:t.luck+1},Infinity,10,stats(),50).length,0);
  assert.equal(m.advanceProgram(a,[s],q,Infinity,9,stats(),50).length,0);
  assert.equal(m.advanceProgram(a,[{...s,lucky:899}],q,Infinity,10,stats(),50).length,0);
  if(states.length){assert.equal(states[0].c,10);assert.equal(states[0].w,1);assert.equal(a.pos(states[0]),0);assert.deepEqual(Array.from(states[0].ids),[21,22,23,24]);}
  return states.length;
 };
 const b=check(fresh);assert.equal(b,1);results.push({case:i+1,new:b,pills:10,negativeControls:3});
}
console.log(JSON.stringify({cases:12,negativeControls:36,matched:results.length,results}));
