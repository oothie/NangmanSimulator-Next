/* Extended-only: test all native-valid exchange targets whenever at least
 * two of 九阴(248)/玄阳(249)/混元(250) coexist at an exchange step.
 * Replay from the real WASM state, not from guessed random tables.
 * All source calls and attempts run in one isolated Worker; reset on exit.
 */
(function(root){
'use strict';
const SHEN=new Set([248,249,250]),n=v=>v===null||v===undefined||v===''?null:Number(v);
const num=v=>Number.isSafeInteger(n(v))?n(v):null;
const clone=x=>JSON.parse(JSON.stringify(x));
function create({talents,getState,setState,doWash,exchangeTalent,guard}={}){
 if([getState,setState,doWash,exchangeTalent].some(f=>typeof f!=='function')||
  typeof guard?.canonicalJson!=='function')throw Error('확장 탐색 원본 WASM 연결 오류');
 const nameMap=new Map(Object.entries(talents||{}).filter(([,t])=>t?.name)
  .map(([id,t])=>[String(t.name),Number(id)]));
 const idOf=(a,keys)=>{for(const key of keys){
  const v=a?.[key];if(v==null||v==='')continue;
  const id=num(v)??nameMap.get(String(v));if(Number.isSafeInteger(id))return id;
 }return null};
 const canonical=guard.canonicalJson;
 const state=()=>getState();
 function put(st){
  if(setState(clone(st))!==true)throw Error('확장 신맥 분기 WASM 상태 적용 실패');
  const now=state();
  if(!now||!Array.isArray(now.talents))throw Error('확장 신맥 분기 상태 누락');
  return now;
 }
 const names=id=>talents[String(id)]?.name||id;
 const shenIds=s=>(s.talents||[]).map(t=>Number(t.id)).filter(id=>SHEN.has(id));
 const signature=s=>canonical(s);
 const includes=(s,ids)=>ids.every(id=>s.talents.some(t=>Number(t.id)===id));
 const mapId=(mapping,id)=>id===null?null:(mapping[id]??id);
 function exchange(node,action,physicalFrom,logicalFrom,alt){
  const before=state(),index=before.talents.findIndex(t=>Number(t.id)===physicalFrom);
  if(index<0)throw Error('원본 치환 대상 재능이 없음');
  const reply=exchangeTalent(index),after=state();
  if(reply?.success!==true||!Array.isArray(after?.talents))
   throw Error('원본 WASM 치환 실패');
  const kept=before.talents.map((t,j)=>j===index?null:Number(t.id))
   .filter(x=>x!==null),end=after.talents.map(t=>Number(t.id));
  const added=end.find(id=>!kept.includes(id));
  if(!Number.isSafeInteger(added))throw Error('치환 재추첨 결과 누락');
  const expected=idOf(action,['to_id','to','talent']);
  if(expected!=null&&added!==mapId(node.mapping,expected))
   throw Error('치환 추첨열이 원본 경로와 달라짐');
  const mapping={...node.mapping};
  if(alt){
   // Transpose both logical shenmai references, including previously
   // implicit identity mappings. The old retained Y now means X, and
   // the old removed X now maps to Y until its use is invalidated.
   for(const logical of SHEN){
    const previous=mapId(node.mapping,logical);
    if(previous===logicalFrom)mapping[logical]=physicalFrom;
    else if(previous===physicalFrom)mapping[logical]=logicalFrom;
   }
  }
  return {
   next:after,mapping,
   action:{...action,from_id:physicalFrom,to_id:added,
    from:names(physicalFrom),to:names(added)},
   alt:!!alt
  };
 }
 async function walk(initial,route,goalIds,cap){
  if(!Array.isArray(route?.actions)||route.actions.length<1||route.actions.length>800)
   return {routes:[],attempted:0,skipped:1};
  const w0=Number(initial.total_wash)||0,p0=Number(initial.total_pills)||0;
  let nodes=[{snapshot:clone(initial),mapping:{},actions:[],changed:0}];
  const successes=[];let attempts=0,truncated=false;
  let lastTarget=0;
  for(let step=0;step<route.actions.length;step++){
   const a=route.actions[step],target=num(a?.wash_no)??lastTarget;
   lastTarget=target;
   if(target<0||target>7000)break;
   const next=[];
   for(const node of nodes){
    put(node.snapshot);
    let here=state(),offset=Number(here.total_wash)-w0,washSteps=0;
    if(offset>target)continue;
    let failed=false;
    while(offset<target){
     const prev=Number(here.total_wash);
     const res=doWash();here=state();offset=Number(here.total_wash)-w0;
     if(!res||res.error||Number(here.total_wash)!==prev+1){failed=true;break}
     if(++washSteps%160===0)await new Promise(resolve=>setTimeout(resolve,0));
    }
    if(failed)continue;
    if(a.kind==='exchange'){
     const logical=idOf(a,['from_id','from']),orig=mapId(node.mapping,logical);
     if(!Number.isSafeInteger(orig))continue;
     const seen=shenIds(here),choices=[orig];
     // Every other present shenmai can be exchanged instead, provided
     // the original WASM itself permits the exchange at this slot.
     if(SHEN.has(orig)&&seen.length>=2){
      for(const candidate of seen)if(candidate!==orig)choices.push(candidate);
     }
     for(const choice of choices){
      attempts++;
      try{
       put(here);
       const changed=choice!==orig;
       const ex=exchange(node,a,choice,orig,changed);
       next.push({snapshot:clone(ex.next),mapping:ex.mapping,
        actions:[...node.actions,ex.action],changed:node.changed+Number(changed)});
      }catch(_e){/* invalid native swap; do not synthesize a route */}
     }
    }else if(a.kind==='lock'||a.kind==='unlock'||a.kind==='keep'){
     const logical=idOf(a,['talent_id','talent']);
     const targetId=mapId(node.mapping,logical);
     if(!Number.isSafeInteger(targetId)||
       !here.talents.some(t=>Number(t.id)===targetId))continue;
     const lock=a.kind!=='unlock';
     try{
      const dest=put({...here,talents:here.talents.map(t=>
       Number(t.id)===targetId?{...t,locked:lock}:t)});
      next.push({...node,snapshot:clone(dest),
       actions:[...node.actions,{...a,talent_id:targetId,talent:names(targetId)}]});
     }catch(_e){}
    }else if(a.kind==='open_slot'){
     const match=String(a.note||'').match(/15[1-4]/);
     if(!match)continue;
     const dest=Number(match[0]);
     try{
      while(Number(here.zizhi)<dest){
       here=put({...here,zizhi:Number(here.zizhi)+1,
        str_gift:Number(here.str_gift||0)+100,
        con_gift:Number(here.con_gift||0)+100});
      }
      if(Number(here.zizhi)===dest)
       next.push({...node,snapshot:clone(here),actions:[...node.actions,{...a}]});
     }catch(_e){}
    }else if(['wash_to','wash_until','skip'].includes(a.kind)){
     next.push({...node,snapshot:clone(here),actions:[...node.actions,{...a}]});
    }
   }
   // Retain independent lock/branch states, while bounding the explosion.
   const unique=new Map();
   for(const node of next){
    const key=signature(node.snapshot)+'|'+JSON.stringify(node.mapping);
    const old=unique.get(key);
    if(!old||node.changed>old.changed)unique.set(key,node);
   }
   const list=[...unique.values()].sort((a,b)=>b.changed-a.changed||
    Number(a.snapshot.total_pills)-Number(b.snapshot.total_pills));
   if(list.length>cap)truncated=true;
   nodes=list.slice(0,cap);
   if(!nodes.length)break;
  }
  for(const node of nodes){
   const last=node.snapshot,pills=Number(last.total_pills)-p0,
    washes=Number(last.total_wash)-w0;
   if(!node.changed||!includes(last,goalIds)||pills!==Number(route.pills)||
      washes!==Number(route.washes))continue;
   successes.push({...route,actions:node.actions,
    final_slots:last.talents.map(t=>({id:Number(t.id),locked:t.locked===true})),
    pills,washes,exchanges:node.actions.filter(a=>a.kind==='exchange').length,
    steps:[],stream:[],order_ids:[],acquired_events:[],optimal:false,
    verification:'expanded-native-all-shenmai-branch',
    shenmaiBranchCount:node.changed});
  }
  return {routes:successes,attempted:attempts,truncated};
 }
 async function run({desiredIds,sourceRoutes,maxSources=12,maxBranches=24,
  progress=()=>{}}={}){
  const ids=(desiredIds||[]).map(Number),current=state();
  if(ids.length!==4||!Array.isArray(current?.talents))
   return {routes:[],attempted:0,verified:0,limited:false};
  const start=clone(current),key=signature(start);
  // A search plan must not fail simply because the real account holds
  // fewer pills than the *virtual* route's expected cost. Keep the entire
  // original state for restoration and replay only with disposable stock.
  const replayStart=clone(start);
  replayStart.has_bag_pills=true;
  replayStart.bag_pills=Math.max(100000,
   Number.isFinite(Number(start.bag_pills))?Number(start.bag_pills):0);
  const found=[];let attempted=0,limited=false;
  try{
   for(const route of (sourceRoutes||[]).slice(0,maxSources)){
    const check=await walk(replayStart,route,ids,maxBranches);
    attempted+=check.attempted;
    limited ||=!!check.truncated;
    found.push(...check.routes);
    progress({phase:'expanded-all-shenmai',
     stage:'확장 탐색 · 구음/현양/혼원 치환 분기 원본 재생',
     attemptedShenmaiExchanges:attempted,verifiedShenmaiRoutes:found.length});
    await new Promise(resolve=>setTimeout(resolve,0));
   }
  }finally{
   const restored=put(start);
   if(signature(restored)!==key)
    throw Error('확장 신맥 전분기 원본 WASM 상태 복원 실패');
  }
  const seen=new Set();
  const routes=found.sort((a,b)=>a.pills-b.pills||a.washes-b.washes)
   .filter(r=>{const k=JSON.stringify([r.actions,r.final_slots,r.pills]);
    if(seen.has(k))return false;seen.add(k);return true});
  return {routes,attempted,verified:routes.length,limited,
   globalMinimumProven:false};
 }
 return {run};
}
root.YYWashExpandedShenmaiBranches=Object.freeze({create});
})(typeof self!=='undefined'?self:globalThis);
