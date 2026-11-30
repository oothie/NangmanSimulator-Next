/* Fast search: switch only the exchanged shenmai when both are in the
 * original WASM slots. A candidate is accepted only after a complete native
 * replay with identical washes/pills and exact final four goals.
 * No save/seed leaves the worker. No global-optimum claims.
 */
(function(root){
'use strict';
const asId=v=>v!=null&&v!==''&&Number.isSafeInteger(Number(v))?Number(v):null;
function create({talents,getState,setState,doWash,exchangeTalent}={}){
 if([getState,setState,doWash,exchangeTalent].some(f=>typeof f!=='function'))
  throw Error('원본 WASM 함수 미연결');
 const names=new Map(Object.entries(talents||{}).filter(([,t])=>t?.name)
  .map(([id,t])=>[String(t.name),Number(id)]));
 const resolve=(a,keys)=>{
  for(const key of keys){const raw=a?.[key];if(raw==null||raw==='')continue;
   const id=asId(raw)??names.get(String(raw));
   if(Number.isInteger(id))return id;
  }return null;
 };
 const snapshot=()=>getState();
 const apply=st=>{
  if(!setState(st))throw Error('원본 WASM 상태 적용 실패');
  const next=snapshot();
  if(!next||!Array.isArray(next.talents))throw Error('WASM 상태 확인 실패');
  return next;
 };
 const equal=(x,y)=>{
  const canonical=v=>JSON.stringify(v,(_k,z)=>z&&typeof z==='object'&&!Array.isArray(z)?
   Object.fromEntries(Object.entries(z).sort(([a],[b])=>a.localeCompare(b))):z);
  return canonical(x)===canonical(y);
 };
 const hasGoals=(st,ids)=>ids.every(id=>st.talents.some(t=>Number(t.id)===id));
 const rename=(id,from,goal)=>id===from?goal:id;
 async function replay(initial,route,branch,from,goal,ids,maxWashes){
  const actions=route.actions;
  apply(initial);
  const origin=snapshot(),w0=Number(origin.total_wash)||0,p0=Number(origin.total_pills)||0;
  let last=0,switched=false,exchanges=0;
  const rewritten=[];
  for(let i=0;i<actions.length;i++){
   const a=actions[i],target=asId(a?.wash_no)??last;
   if(!Number.isInteger(target)||target<last||target>maxWashes)
    throw Error('원본 탐색 회차 범위 오류');
   let ticks=0;
   while(Number(snapshot().total_wash)-w0<target){
    const before=Number(snapshot().total_wash);
    const out=doWash();
    if(!out||out.error||Number(snapshot().total_wash)!==before+1)
     throw Error('원본 세수 경로 재생 불일치');
    if(++ticks%125===0)await new Promise(r=>setTimeout(r,0));
   }
   last=target;
   if(['lock','unlock','keep'].includes(a.kind)){
    const oldId=resolve(a,['talent_id','talent']);
    const id=switched?rename(oldId,from,goal):oldId;
    const st=snapshot();
    if(!st.talents.some(t=>Number(t.id)===id))
     throw Error('잠금 대상 재능 없음');
    const locked=a.kind!=='unlock';
    apply({...st,talents:st.talents.map(t=>Number(t.id)===id?{...t,locked}:t)});
    rewritten.push({...a,talent_id:id,talent:talents[String(id)]?.name||id});
   }else if(a.kind==='open_slot'){
    const m=String(a.note||'').match(/15[1-4]/);
    if(!m)throw Error('원본 슬롯 개방 조건 누락');
    const dest=Number(m[0]);let st=snapshot();
    while(Number(st.zizhi)<dest){
     st=apply({...st,zizhi:Number(st.zizhi)+1,
      str_gift:Number(st.str_gift||0)+100,con_gift:Number(st.con_gift||0)+100});
    }
    if(Number(st.zizhi)!==dest)throw Error('슬롯 개방 결과 불일치');
    rewritten.push({...a});
   }else if(a.kind==='exchange'){
    const oldFrom=resolve(a,['from_id','from']);
    let actual=switched?rename(oldFrom,from,goal):oldFrom;
    const st=snapshot();
    if(i===branch){
     if(oldFrom!==goal||!st.talents.some(t=>Number(t.id)===goal)||
        !st.talents.some(t=>Number(t.id)===from))
      throw Error('현양·혼원 동시 보유 상태 아님');
     actual=from;switched=true;
    }
    const index=st.talents.findIndex(t=>Number(t.id)===actual);
    if(index<0)throw Error('충돌교체 대상 슬롯 없음');
    const result=exchangeTalent(index),after=snapshot();
    if(result?.success!==true||!Array.isArray(after?.talents))
     throw Error('원본 충돌교체 실패');
    const beforeIds=st.talents.map(t=>Number(t.id));
    const nextIds=after.talents.map(t=>Number(t.id));
    // The removed talent may be re-drawn, so compare against the
    // remaining slots, not the pre-exchange full set.
    const kept=beforeIds.filter((_id,j)=>j!==index);
    const added=nextIds.find(id=>!kept.includes(id));
    if(added==null)throw Error('치환 재능 결정 불가');
    const expected=resolve(a,['to_id','to','talent']);
    if(i!==branch&&expected!=null&&added!==rename(expected,from,goal))
     throw Error('후속 치환 시드 경로 불일치');
    exchanges++;
    rewritten.push({...a,from_id:actual,to_id:added,
     from:talents[String(actual)]?.name||actual,
     to:talents[String(added)]?.name||added});
   }else if(['wash_to','wash_until','skip'].includes(a.kind)){
    const originalId=resolve(a,['talent_id','talent']);
    const translated=switched&&originalId!=null?rename(originalId,from,goal):originalId;
    rewritten.push(translated!=null?{...a,talent_id:translated,
     talent:talents[String(translated)]?.name||translated}:{...a});
   }else throw Error('지원하지 않는 원본 경로 동작');
  }
  const end=snapshot(),pills=Number(end.total_pills)-p0,
   washes=Number(end.total_wash)-w0;
  if(!switched||!hasGoals(end,ids)||pills!==asId(route.pills)||
     washes!==asId(route.washes)||!Number.isSafeInteger(pills)||pills<0)
   throw Error('최종 4재능·비용·회차 불일치');
  return {...route,actions:rewritten,
   final_slots:end.talents.map(t=>({id:Number(t.id),locked:t.locked===true})),
   // The source route's auxiliary projections describe the sibling goal.
   // Keep only native-replayed actions and the actual final WASM slots.
   steps:[],stream:[],order_ids:[],acquired_events:[],
   pills,washes,exchanges,optimal:false,
   verification:'native-wasm-dual-shenmai-replay'};
 }
 async function run({desiredIds,sourceRoutes,maxRoutes=6,maxWashes=6000}={}){
  const ids=(desiredIds||[]).map(Number),goal=ids.includes(249)?249:ids.includes(250)?250:null;
  const sibling=goal===249?250:goal===250?249:null;
  if(ids.length!==4||goal==null||ids.includes(sibling)||!Array.isArray(sourceRoutes))
   return {routes:[],attempted:0,verified:0};
  const initial=snapshot();
  if(!initial||!Array.isArray(initial.talents))
   throw Error('원본 시작 상태 확인 실패');
  let attempted=0,lastFailure=null;const routes=[];
  try{
   for(const route of sourceRoutes.slice(0,maxRoutes)){
    if(!Array.isArray(route?.actions)||route.actions.length>800)continue;
    const branches=route.actions.map((a,i)=>a?.kind==='exchange'&&
     resolve(a,['from_id','from'])===goal?i:null).filter(i=>i!==null).slice(0,4);
    for(const branch of branches){
     attempted++;
     try{routes.push(await replay(initial,route,branch,sibling,goal,ids,maxWashes))}
     catch(e){lastFailure=String(e?.message||e)}
    }
   }
  }finally{
   const restored=apply(initial);
   if(!equal(restored,initial))throw Error('신맥 반대 치환 탐색 후 WASM 상태 복원 실패');
  }
  routes.sort((a,b)=>a.pills-b.pills||a.washes-b.washes);
  return {routes,attempted,verified:routes.length,lastFailure};
 }
 return {run};
}
root.YYWashShenmaiAlternative=Object.freeze({create});
})(typeof self!=='undefined'?self:globalThis);