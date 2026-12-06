'use strict';
/** Internal-only event sampler for exploratory wash search. No save/seed data. */
function selectEvents(events,{window=1200,bands=12,maxCandidates=120,goalIds=[],grades={}}={}){
 const goals=new Set(goalIds.map(Number));
 const width=Math.max(1,Math.ceil(window/bands));
 const partitions=new Map();
 for(const e of events){
  const wash=Number(e.wash),id=Number(e.id),grade=Number(grades[id]||e.grade||0);
  if(!Number.isInteger(wash)||wash<1||wash>window||!Number.isInteger(id)||id<=0)continue;
  const goal=goals.has(id),band=Math.floor((wash-1)/width);
  const key=goal?'g:'+band+':'+id:'c:'+band+':'+grade+':'+id;
  const arr=partitions.get(key)||[];
  arr.push({wash,id,grade,goal,band});partitions.set(key,arr);
 }
 // Preserve first and last sightings in each time band, rather than letting
 // early repetitions consume a lifetime per-ID quota.
 const selected=[];
 for(const arr of partitions.values()){
  selected.push(arr[0]);
  if(arr.length>1)selected.push(arr[arr.length-1]);
 }
 // Retain goal events first. Budget overflow is explicitly diagnosed.
 selected.sort((a,b)=>Number(b.goal)-Number(a.goal)||a.band-b.band||a.wash-b.wash);
 const kept=selected.slice(0,maxCandidates);
 kept.sort((a,b)=>a.wash-b.wash||a.id-b.id);
 return {events:kept,diagnostics:{input:events.length,reserved:selected.length,returned:kept.length,
  lostGoalEvents:selected.filter(e=>e.goal).length-kept.filter(e=>e.goal).length,
  bandWidth:width}};
}
module.exports={selectEvents};
