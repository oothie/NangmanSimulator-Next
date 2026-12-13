/* yy-sim daily source mechanics, adapted for Korean save. Prediction is NOT yet verified
   against live Korean-server market rotations. No game-save mutation. */
(function(root){
'use strict';
const GUISHI_ORDER=[4,40,10,5,41,22,32,118,12,7,33,100,13,14,8,45,9,6,16,35,25,26,36,27,107,207,37,216,116,38,28,18,106,117,206,217,232,205,231,30,214,224,229,227,228,211,225,223,105,222,104,204,11,114,215,115,220,219,218,19,43,226,210,209,208,201,31,103,203,200,122,119,212,112,121,221,1,23,230,24,29,102,21,17,110,15,202,113,34,39,213,42,120,44,101,3,109,2,111,108,20];
const VIP_REFRESH=[3,9,12,16,21,27],VIP_GOLD=[0,200,1000,5000,20000,50000];
const VIP_BAG=[200,250,300,350,400,500],VIP_DUNGEON=[0,0,1,1,2,3];
const MOD48=(1n<<48n)-1n,RNG_MULT=0x5deece66dn,RNG_ADD=0xbn;
function n(value,fallback=0){const x=Number(value);return value!=null&&Number.isFinite(x)?x:fallback}
function decoded(value,depth=0){
 if(value==null||depth>5)return 0;
 if(typeof value==='object')return decoded(value.val??value.Val??value.n??value.N??value.Two??value.two??value[1]??value[0],depth+1);
 return n(value);
}
function nextSeed(seed,range){
 const input=(BigInt(Math.trunc(seed+range))&0xffffffffn);
 let current=(0x330en|((input&0xffffn)<<16n)|(((input>>16n)&0xffffn)<<32n))&MOD48;
 current=(current*RNG_MULT+RNG_ADD)&MOD48;
 const a=Number(current>>17n),p=range|0;
 return {seed:a%(2047483645)+1,roll:p>0?((a%2047483645+1)%p+1):1};
}
function weightedIndex(roll,weights){
 let total=0;
 for(let i=0;i<weights.length;i++){total+=weights[i];if(roll<=total)return i}
 return weights.length-1;
}
class KeyRng{
 constructor(seeds){this.seeds={...seeds}}
 clone(){return new KeyRng(this.seeds)}
 weighted(key,weights){
  const total=weights.reduce((v,x)=>v+x,0);
  if(!(total>0))return 1;
  const next=nextSeed(n(this.seeds[key]),total);
  this.seeds[key]=next.seed;
  return weightedIndex(next.roll,weights)+1;
 }
 chance(key,pct){
  const next=nextSeed(n(this.seeds[key]),pct);
  this.seeds[key]=next.seed;
  return pct>=next.seed%100+1;
 }
}
function orderPool(pool,ids){
 const byId=new Map(pool.map(x=>[x.id,x])),output=[],seen=new Set;
 for(const id of ids){const item=byId.get(id);if(item){output.push(item);seen.add(id)}}
 for(const item of pool)if(!seen.has(item.id))output.push(item);
 return output;
}
function countsMap(items){
 const result={};
 // Support the two client collection shapes and their scalar wrappers.
 const scalar=(value,depth=0)=>{
  if(value==null||depth>5||value==='')return null;
  if(typeof value==='object')return scalar(value.Value??value.value??value.Count??value.count??value.Two??value.two??value.Val??value.val??value.N??value.n??value.Num??value.num??value[1]??value[0],depth+1);
  const num=Number(value);return Number.isSafeInteger(num)&&num>=0?num:null;
 };
 const add=(key,value)=>{
  const id=scalar(key),count=scalar(value);
  if(id!=null&&id>0&&count!=null)result[id]=count;
 };
 if(Array.isArray(items)){
  for(const item of items)add(item?.One??item?.one??item?.ID??item?.id,item?.Two??item?.two??item?.Count??item?.count??item?.Value??item?.value);
 }else if(items&&typeof items==='object'){
  for(const [key,value] of Object.entries(items)){
   const recordId=value&&typeof value==='object'?(value.One??value.one??value.ID??value.id):null;
   add(recordId??key,value);
  }
 }
 return result;
}
function enabled(item,save,now){
 if(!item.serverP)return true;
 const vars=save?.ServerVar||save?._server?.ServerVar;
 if(Array.isArray(vars)&&vars.length){
  const found=vars.find(x=>x?.name===item.serverP);
  return !!found&&(found.beginAt==null||now>=n(found.beginAt))&&
   (found.endAt==null||now<=n(found.endAt))&&n(found.val)===1;
 }
 return item.serverP==='fn_jiayuan';
}
function marketPool(source,shop,save,now,extraPurchases){
 const count=countsMap(shop.Counts);
 if(extraPurchases)for(const [id,additional] of extraPurchases)count[id]=(count[id]||0)+additional;
 const ordered=orderPool(source,GUISHI_ORDER);
 const available=[],soldOut=[];
 for(const item of ordered){
  if(!enabled(item,save,now))continue;
  if(item.stock!=null&&(count[item.id]||0)>=item.stock)soldOut.push(item);
  else available.push(item);
 }
 return {available,soldOut};
}
function prepareWeights(weights){
 let total=0;const cumulative=[];let ordered=true;
 for(const w of weights){if(!Number.isFinite(w)||w<0)ordered=false;total+=w;cumulative.push(total);}
 return {weights,total,cumulative,ordered,hasPositive:weights.some(w=>w>0)};
}
function weightedPrepared(rng,key,prepared){
 if(!prepared?.ordered||!Number.isFinite(prepared.total))return rng.weighted(key,prepared.weights);
 if(!(prepared.total>0))return 1;
 const next=nextSeed(n(rng.seeds[key]),prepared.total);rng.seeds[key]=next.seed;
 let lo=0,hi=prepared.cumulative.length-1;
 while(lo<hi){const mid=(lo+hi)>>1;if(next.roll<=prepared.cumulative[mid])hi=mid;else lo=mid+1;}
 return lo+1;
}
function prepareDrawPool(pool){
 const rarePool=pool.filter(x=>x.rare===1),freeWeights=pool.map(x=>n(x.weight)),paidWeights=pool.map(x=>n(x.weightGold)),rareWeights=rarePool.map(x=>n(x.weightGold));
 return {freeWeights,paidWeights,rarePool,rareWeights,free:prepareWeights(freeWeights),paid:prepareWeights(paidWeights),rare:prepareWeights(rareWeights)};
}
function draw(rng,pool,gold,rare,slots,prepared=null){
 const used=new Set,result=[];let attempts=0,i=0;
 // All item rolls in this shelf share the same fixed catalog weights.
 const weights=prepared?(gold?prepared.paidWeights:prepared.freeWeights):pool.map(x=>n(gold?x.weightGold:x.weight));
 const preparedNormal=gold?prepared?.paid:prepared?.free;
 const hasWeights=preparedNormal?.hasPositive??weights.some(x=>x>0);
 const rarePool=rare?(prepared?.rarePool||pool.filter(x=>x.rare===1)):[];
 const rareWeights=rare?(prepared?.rareWeights||rarePool.map(x=>n(x.weightGold))):[];
 for(let rareNext=rare;i<6&&attempts++<8000&&pool.length&&used.size<pool.length;){
  if(rareNext){
   if(!rarePool.length){rareNext=false;continue}
   const found=rarePool[(prepared?.rare?weightedPrepared(rng,'guishishop',prepared.rare):rng.weighted('guishishop',rareWeights))-1];
   if(!found||used.has(found.id))continue;
   rareNext=false;
   if(i<slots){used.add(found.id);result.push(found)}
   i++;
  }else{
   if(!hasWeights)break;
   const found=pool[(preparedNormal?weightedPrepared(rng,'guishishop',preparedNormal):rng.weighted('guishishop',weights))-1];
   if(!found||used.has(found.id))continue;
   if(i<slots){used.add(found.id);result.push(found)}
   i++;
  }
 }
 return result;
}
function vipLevel(save){
 // GoldStep is unrelated to the user's confirmed VIP level. Never infer VIP from it.
 // This helper is indicative only; the market UI uses explicit manual selection.
 const candidates=[
  ['VIP',save?.VIP],['Vip',save?.Vip],['vip',save?.vip],
  ['VipLevel',save?.VipLevel],['VIPLevel',save?.VIPLevel],
  // GoldStep is NOT confirmed to be a VIP level; do not use it.
 ];
 const explicit=candidates.find(([key,value])=>value!=null&&value!==''&&
  Number.isInteger(Number(value))&&Number(value)>=0&&Number(value)<VIP_REFRESH.length);
 if(explicit)return {vip:Number(explicit[1]),via:'세이브 '+explicit[0],gold:null,exact:true};
 const gold=decoded(save?.GoldSum??save?.goldsum??save?.goldSum??save?._server?.goldsum??save?._server?.GoldSum);
 let vip=0,via=gold>0?'누적 충전':'';
 for(let i=1;i<VIP_GOLD.length;i++)if(gold>=VIP_GOLD[i])vip=i;
 const fresh=decoded(save?.RandShop?.Fresh);
 for(let i=1;i<VIP_REFRESH.length;i++)if(fresh>VIP_REFRESH[i-1]&&i>vip){vip=i;via||='갱신 횟수 추정'}
 const bag=n(save?.BagMore),items=Array.isArray(save?.Items)?save.Items.filter(x=>!x?.ForTop).length:0;
 for(let i=1;i<VIP_BAG.length;i++)if(Math.max(0,items-bag)>VIP_BAG[i-1]&&i>vip){vip=i;via||='가방 슬롯 추정'}
 const dungeon=decoded(save?.globalVariable?.num_fuben??save?.GlobalVariable?.num_fuben);
 for(let i=1;i<VIP_DUNGEON.length;i++)if(dungeon>=VIP_DUNGEON[i]&&VIP_DUNGEON[i]>0&&i>vip){vip=i;via||='관문 횟수 추정'}
 return {vip,via:via||(vip?'세이브 추정':'미확인'),gold};
}
// Korean server ghost market resets at 08:00 and 20:00 KST
// (UTC 23:00 and 11:00). The former UTC 00/12 calculation was one hour late.
// The shift must apply to both the bucket index and its returned Unix timestamp.
const GUISHI_ROTATION_SHIFT=3600;
function halfDay(t){return Math.floor(Math.max(t+GUISHI_ROTATION_SHIFT,0)/43200)}
function nextHalfDay(t){return (halfDay(t)+1)*43200-GUISHI_ROTATION_SHIFT}
// Korean server paid-refresh allowance resets at 05:00 KST (20:00 UTC prior day).
 function resetDay(t){return Math.floor(Math.max(t+14400,0)/86400)}
// Distinguish actual RNG event order, not merely the 05:00 quota day.
// 20:00 free entry advances the same guishishop stream before subsequent paid
// redraws. 20:00–04:59 uses the previous 05:00 daily allowance.
function paidRefreshPhase(t){
 const minute=((Math.floor(Number(t)/60)+540)%1440+1440)%1440;
 if(minute>=300&&minute<480)return 'before-08-free';
 if(minute>=480&&minute<1200)return 'after-08-before-20';
 return 'after-20-free';
}

// RandShop.Time marks the last free market rotation, NOT the paid quota's day.
// ResetDay and the save snapshot belong to the saved paid-refresh count.
function marketSnapshotTime(save){
 const candidates=[save?.UploadTime,save?.RealTime,save?.AutoSave,save?.ResetDay,save?.RandShop?.Time];
 for(const candidate of candidates){
  const value=Number(candidate);
  if(Number.isSafeInteger(value)&&value>0)return value;
 }
 return 0;
}
function paidQuotaFromSave(save,now){
 const raw=save?.RandShop?.Fresh,parsed=Number(raw);
 const observed=raw!=null&&raw!==''&&Number.isSafeInteger(parsed)&&parsed>=0?parsed:null;
 const snapshotTime=marketSnapshotTime(save);
 const resetSinceSave=snapshotTime>0&&resetDay(snapshotTime)<resetDay(now);
 return {observed,used:resetSinceSave?0:observed,resetSinceSave,snapshotTime,
  resetStamp:Number(save?.ResetDay)||0};
}

function currentShelf(saved,catalog){
 return (saved||[]).map(x=>catalog.find(y=>y.id===n(x?.ID??x?.id))||
  {id:n(x?.ID??x?.id),item:0,name:'',price:0,money:0,count:1,unmapped:true,
   buyed:n(x?.Buyed)}).map(x=>({...x,buyed:n(saved?.find(y=>n(y?.ID??y?.id)===x.id)?.Buyed)}));
}
function predict(save,source,now=Math.floor(Date.now()/1000),options={}){
 // Only the explicit assumeAllFreeVisits scenario may advance an old save.
 // A raw imported save with unknown visits must remain stale. The UI already
 // passes the scenario copy to the planner and discloses this assumption.
 const src=source?.shops?.guishi||[];
 const shop=save?.RandShop||{},clock=n(shop.Time),rawSeed=save?.Rnds?.Sds?.guishishop;
 const numericSeed=Number(rawSeed);
 const hasSeed=rawSeed!==null&&rawSeed!==undefined&&rawSeed!==''&&
  Number.isSafeInteger(numericSeed)&&numericSeed>0;
 const rng=new KeyRng(save?.Rnds?.Sds||{});
 const {available,soldOut}=marketPool(src,shop,save,now),vip=vipLevel(save);
 // Explicit server activation windows can change the ordered RNG candidate
 // pool at later refreshes. Cache by integer-second activation interval.
 const vars=save?.ServerVar||save?._server?.ServerVar;
 const boundaries=new Set();
 if(Array.isArray(vars)&&vars.length){
  for(const name of new Set(src.map(x=>x.serverP).filter(Boolean))){
   const row=vars.find(x=>x?.name===name);
   if(!row||n(row.val)!==1)continue;
   if(row.beginAt!=null)boundaries.add(Math.ceil(n(row.beginAt)));
   if(row.endAt!=null)boundaries.add(Math.floor(n(row.endAt))+1);
  }
 }
 const epochs=[...boundaries].sort((a,b)=>a-b);
 const poolEpoch=when=>{let i=0;while(i<epochs.length&&when>=epochs[i])i++;return i;};
 const pools=new Map([[poolEpoch(now),available]]),preparedPools=new WeakMap();
 const poolAt=when=>{
  const key=poolEpoch(when);
  if(!pools.has(key))pools.set(key,marketPool(src,shop,save,when).available);
  return pools.get(key);
 };
 const preparedFor=pool=>{
  if(!preparedPools.has(pool))preparedPools.set(pool,prepareDrawPool(pool));
  return preparedPools.get(pool);
 };
 const targetPool=(id,stock,bought)=>{
  const excluded=new WeakMap();
  return (qty,when)=>{
   const pool=poolAt(when);
   if(stock==null||bought+qty<stock)return pool;
   if(!excluded.has(pool))excluded.set(pool,pool.filter(x=>x.id!==id));
   return excluded.get(pool);
  };
 };
 // Preserve the imported account's actual slot count separately from a
 // hypothetical 3..6 slot planning configuration. The 6-slot planner
 // makes no claim that an account with 3 unlocked slots can buy all 6.
 const saveSlots=n(shop.Buy)<10?3:n(shop.Buy)<30?4:n(shop.Buy)<60?5:6;
 const requestedSlots=Number(options?.slots);
 const slots=Number.isInteger(requestedSlots)&&requestedSlots>=3&&requestedSlots<=6?
   requestedSlots:saveSlots;
 const missed=clock>0?Math.max(0,halfDay(now)-halfDay(clock)):0,stale=missed>=1;
 // A years-old save can require thousands of 12h rerolls; never silently truncate a RNG chain.
 // Historical saves cannot account for intervening paid refreshes.
 // Keep their observed shelf, never silently derive a "current" future shelf.
 const historyBlocked=missed>730,forecastOk=hasSeed&&!historyBlocked&&!stale;
 let today=currentShelf(shop.Items,src);
 const quota=paidQuotaFromSave(save,now),fresh=quota.used??0;
 const paidMax=VIP_REFRESH[vip.vip]??3,paidLeft=quota.used===null?0:Math.max(0,paidMax-fresh),lucky=n(shop.Lucky);
 return {sourceVersion:source?.ver??null,seedOk:forecastOk,seedPresent:hasSeed,historyBlocked,seed:hasSeed?n(save.Rnds.Sds.guishishop):null,
  today,available,soldOut,slots,saveSlots,stale,tooOld:missed>1,missed,lastTime:clock,
  nextTime:nextHalfDay(now),now,paidLeft,paidMax,fresh,lucky,vip,paidQuota:quota,
  // VIP override is a local-only scenario; never alter the imported save.
  paidAllowance(vipOverride=vip.vip){
   const level=Math.max(0,Math.min(5,Math.trunc(n(vipOverride,vip.vip))));
   const max=VIP_REFRESH[level]??VIP_REFRESH[0];
   return {vip:level,max,used:fresh,left:quota.used===null?0:Math.max(0,max-fresh),known:quota.used!==null};
  },
  getPaid(count=1,options={}){
   if(!forecastOk)return [];
   const allowance=this.paidAllowance(options.vip);
   const r=rng.clone();let l=lucky;const out=[];
   for(let i=0;i<Math.min(allowance.left,Math.max(0,Math.floor(count)));i++){
    const chance=16.666666666666668+l,hit=r.chance('guishishop',chance);
    l=hit?chance-100:chance;
    out.push({step:i+1,used:allowance.used+i+1,items:draw(r,available,true,hit,slots,preparedFor(available)),
      rareHit:hit,lucky:l});
   }
   return out;
  },
  timed(limit=8,options={}){
   if(!forecastOk)return [];
   const r=rng.clone(),out=[];
   // Optional simulated paid refreshes consume the SAME guishishop stream.
   // With no options this preserves the original zero-paid baseline forecast.
   let l=lucky;
   const paidSteps=Math.min(this.paidAllowance(options.vip).left,
     Math.max(0,Math.floor(n(options.paidSteps))));
   for(let i=0;i<paidSteps;i++){
     const chance=16.666666666666668+l,hit=r.chance('guishishop',chance);
     l=hit?chance-100:chance;
     draw(r,available,true,hit,slots,preparedFor(available));
   }
   for(let i=1;i<=Math.min(90,Math.max(0,Math.floor(limit)));i++){
    const time=nextHalfDay(now)+(i-1)*43200;
    const pool=poolAt(time);
    out.push({step:i,time,items:draw(r,pool,false,false,slots,preparedFor(pool))});
   }
   return out;
  },
  findTargets(ids,maxPeriods=30,options={}){
   const mode=options?.mode??'mixed';
   const paidAllowance=this.paidAllowance(options?.vip);
   if(!['mixed','timed-only','paid-now'].includes(mode))
    throw Error('암시장 탐색 시나리오를 확인할 수 없습니다');
   const targets=new Set(ids.map(Number)),seen=new Set,events=[],test=(items,when,label,via)=>{
    for(const item of items)if(targets.has(item.id)&&!seen.has(item.id)){
     seen.add(item.id);events.push({item,when,label,via})
    }
   };
   // Search callers may ask for first future appearances even when a target
   // already exists on the imported shelf. Keep default behavior compatible.
   if(options?.includeCurrent!==false)test(today,stale?now:clock||now,'저장된 현재 판매 목록','current');
   if(!forecastOk)return events;
   const r=rng.clone();let l=lucky;
   const paid=when=>{
    const threshold=16.666666666666668+l,hit=r.chance('guishishop',threshold);
    l=hit?threshold-100:threshold;
    const pool=poolAt(when);return draw(r,pool,true,hit,slots,preparedFor(pool));
   };
   if(mode!=='timed-only')
    for(let i=0;i<paidAllowance.left;i++)test(paid(now),now,'현재 원보 갱신 '+(i+1)+'회','paid');
   if(mode==='paid-now')return events;
   let lastDay=resetDay(now),remain=0;
   for(let i=1;i<=Math.min(180,Math.max(0,Math.floor(maxPeriods)))&&seen.size<targets.size;i++){
    const time=nextHalfDay(now)+(i-1)*43200,day=resetDay(time);
    if(day>lastDay){remain=paidAllowance.max;lastDay=day}
    const pool=poolAt(time);
    test(draw(r,pool,false,false,slots,preparedFor(pool)),time,'정시 변경 '+i+'회','timed');
    if(mode==='mixed'){
     const allowance=remain;
     for(let j=0;j<allowance&&seen.size<targets.size;j++){
      test(paid(time),time,'정시 변경 '+i+'회 후 원보 갱신 '+(j+1)+'회','paid');
      remain--;
     }
    }
   }
   return events;
  },
  // Validate strategy paths by replaying every refresh independently from
  // the imported seed. This checks model consistency, not live-server accuracy.
  auditStrategy(plan,options={}){
   if(stale)return {mode:plan?.mode||'audit',found:false,proven:false,
    modelReplayChecked:false,error:'세이브 이후의 자동 교체 및 원보 갱신 이력 미확인 · 최신 세이브로 다시 계산하세요.'};
   if(!plan?.found)return plan;
   const id=Number(options.target),goal=Math.trunc(n(options.quantity,1));
   const allowance=this.paidAllowance(options.vip),rr=rng.clone();
   let luck=lucky,used=allowance.known?allowance.used:allowance.max,paid=0,got=0;
   let t=now,auto=nextHalfDay(now),daily=(resetDay(now)+1)*86400-14400;
   const fail=reason=>({mode:plan.mode,found:false,proven:false,modelReplayChecked:false,
    required:goal,error:'암시장 경로 재검증 실패: '+reason+' · 제시된 갱신 경로를 사용하지 마세요.'});
   if(!Number.isSafeInteger(id)||goal<1||!Array.isArray(plan.steps))return fail('목표·경로 누락');
   const current=(today||[]).find(x=>x.id===id&&n(x.buyed)!==1);
   const limited=available.find(x=>x.id===id),already=countsMap(shop.Counts)[id]||0;
   const poolFor=targetPool(id,limited?.stock,already);
   for(const step of plan.steps){
    if(!step||!['current','paid','auto','reset'].includes(step.kind)||
       !Number.isFinite(step.time)||step.time<t)return fail('시각·실행 순서');
    let items=null,rare=null;
    if(step.kind==='current'){
     if(step.time!==now||got!==0)return fail('현재 진열 목록 중복');
     items=today;
     if(step.acquired!==(current?1:0))return fail('이미 구매한 현재 상품 재구매');
    }else if(step.kind==='reset'){
     if(step.time!==daily||step.time>=auto)return fail('05시 한도 초기화 시점');
     used=0;daily=(resetDay(step.time)+1)*86400-14400;
     if(step.acquired!==0)return fail('한도 초기화 구매 수량');
    }else if(step.kind==='paid'){
     if(step.time>=daily||step.time>=auto)return fail('05시 또는 무료 교체 선행 누락');
     if(used>=allowance.max)return fail('VIP 일일 갱신 한도');
     const threshold=16.666666666666668+luck;
     rare=rr.chance('guishishop',threshold);
     luck=rare?threshold-100:threshold;
     items=draw(rr,poolFor(got,step.time),true,rare,slots);
     used++;paid++;
     if(step.index!=null&&step.index!==used)return fail('원보 갱신 번호');
     if(step.rareHit!=null&&step.rareHit!==rare)return fail('특별상품 추첨');
    }else{
     if(step.time!==auto||(plan.mode!=='free'&&step.time>=daily))
      return fail('08시·20시 자동 교체 누락');
     items=draw(rr,poolFor(got,step.time),false,false,slots);
     auto+=43200;
    }
    let acquired=0;
    if(items){
     if(!Array.isArray(step.items)||step.items.map(x=>x?.id).join(',')!==items.map(x=>x.id).join(','))
      return fail('시드 기반 판매 상품 순서');
     acquired=items.some(x=>x.id===id)&&got<goal?1:0;
     got+=acquired;
    }
    if(step.acquired!==acquired||step.totalAcquired!==got)
     return fail('목표 구매 수량');
    t=step.time;
   }
   if(got!==goal||plan.acquired!==goal||plan.when!==t||
      plan.paid!==paid||plan.cost!==paid*20)return fail('최종 구매 수량·일시·갱신비');
   // Independently replay the full plan using Korean-client event semantics.
   // Agreement with the planner's draw() alone does not prove a valid schedule.
   try{
    const events=plan.steps.flatMap(step=>[
     ...(step.kind==='current'?[]:[{kind:step.kind==='auto'?'open':step.kind==='reset'?'daily-reset':'paid',at:step.time}]),
     ...(step.acquired?[{kind:'purchase',at:step.time,item:id}]:[])
    ]);
    const native=replayKoreanClientEvents(save,source,events,{slots});
    let cursor=0;
    for(const step of plan.steps){
     if(step.kind==='current'){
      if(step.acquired){const buy=native.events[cursor++];if(!buy||!buy.purchased)return fail('현재 상품 구매 재현');}
      continue;
     }
     const observed=native.events[cursor++];
     if(!observed)return fail('원본 이벤트 재현 누락');
     if(step.kind==='auto'&&!observed.auto)return fail('원본 자동갱신 실행 조건');
     if(step.kind==='reset')continue;
     if(step.kind==='paid'&&step.rareHit!==observed.rare)return fail('원본 특별상품 판정');
     if(!Array.isArray(step.items)||step.items.map(x=>x?.id).join(',')!==observed.items.join(','))
      return fail('원본 독립 호출 경로의 상품 불일치');
     if(step.acquired){const buy=native.events[cursor++];if(!buy||!buy.purchased)return fail('원본 구매 상한 적용');}
    }
   }catch(error){return fail('원본 이벤트 교차검증: '+String(error?.message||error))}
   return {...plan,modelReplayChecked:true,nativeReplayChecked:true};
  },
  // Advance identical RNG draws from after 05:00 into the preceding evening
  // only when the SAVED remaining paid quota makes those draws legal.
  // This cannot cross a 20:00/08:00 free redraw or any other RNG event.
  compactStrategy(plan,options={}){
   if(!plan?.found||!Array.isArray(plan.steps))return plan;
   const allowance=this.paidAllowance(options.vip);
   const steps=plan.steps.map(x=>({...x}));
   let changed=false;
   for(let index=1;index<steps.length;index++){
    if(steps[index].kind!=='reset')continue;
    const before=steps[index-1];
    if(paidRefreshPhase(before.time)!=='after-20-free'||
       resetDay(before.time)===resetDay(steps[index].time))continue;
    let lastReset=-1;
    for(let p=index-1;p>=0;p--)if(steps[p].kind==='reset'){lastReset=p;break}
    let used=lastReset<0?(allowance.known?allowance.used:allowance.max):0;
    for(let p=lastReset+1;p<index;p++)if(steps[p].kind==='paid')used++;
    // Only the directly following paid sequence can be moved. No free
    // replacement or other non-paid event may be crossed.
    while(used<allowance.max&&steps[index+1]?.kind==='paid'&&
          steps[index+1].time===steps[index].time){
     const moved=steps.splice(index+1,1)[0];
     moved.time=before.time;
     moved.phase=paidRefreshPhase(moved.time);
     steps.splice(index,0,moved);
     changed=true;used++;index++;
    }
   }
   if(!changed)return plan;
   let used=allowance.known?allowance.used:allowance.max,acquired=0,completion=-1;
   for(let i=0;i<steps.length;i++){
    const step=steps[i];
    if(step.kind==='reset')used=0;
    if(step.kind==='paid'){
     step.index=++used;
     step.phase=paidRefreshPhase(step.time);
    }
    acquired+=Number(step.acquired)||0;
    step.totalAcquired=acquired;
    if(acquired>=plan.required&&completion<0)completion=i;
   }
   if(completion<0)return plan;
   const finalSteps=steps.slice(0,completion+1);
   const finalTime=finalSteps[finalSteps.length-1].time;
   const paid=finalSteps.filter(x=>x.kind==='paid').length;
   const updated={...plan,steps:finalSteps,when:finalTime,paid,cost:paid*20,
    purchases:finalSteps.filter(x=>x.acquired>0).map(x=>({
     kind:x.kind,time:x.time,acquired:x.acquired,
     totalAcquired:x.totalAcquired,index:x.index??null
    }))};
   if(finalTime!==plan.when)updated.proven=false;
   const verified=this.auditStrategy(updated,options);
   // Do not expose a shortened route if the independent game-event replay
   // disagrees or if daily quota / sold-out product checks fail.
   return verified?.found&&verified.nativeReplayChecked?verified:plan;
  },
  // Find feasible purchase routes before attempting shortest-time proof.
  // These are deterministic policy replays of the SAME guishishop stream.
  // A candidate is never labelled as globally optimal.
  findFeasibleStrategy(shopIds,options={}){
    if(stale)return {mode:'candidate',found:false,proven:false,
     error:'세이브 이후 자동 교체·원보 갱신 내역 미확인 · 최신 세이브가 필요합니다.'};
   if(!forecastOk)return {mode:'candidate',found:false,proven:false,
    error:'암시장 시드를 복원할 수 없습니다.'};
   const ids=new Set((shopIds||[]).map(Number));
   const chosen=available.find(x=>ids.has(x.id));
   if(!chosen)return {mode:'candidate',found:false,proven:false,
    error:'구매 가능한 목표 상품이 없습니다.'};
   const goal=Math.max(1,Math.min(1000,Math.trunc(n(options.quantity,1))));
   const allowance=this.paidAllowance(options.vip);
   const horizon=Math.max(1,Math.min(720,Math.trunc(n(options.periods,120))));
   const nextDaily=t=>(resetDay(t)+1)*86400-14400;
   const deadline=nextHalfDay(now)+(horizon-1)*43200;
   const current=(today||[]).find(x=>ids.has(x.id)&&n(x.buyed)!==1);
   const prior=countsMap(shop.Counts)[chosen.id]||0;
   const remaining=chosen.stock==null?null:Math.max(0,chosen.stock-prior);
   if(remaining!=null&&goal>remaining)return {mode:'candidate',found:false,proven:false,unavailable:true,
    required:goal,remaining,error:'남은 구매 상한보다 많은 수량을 요청했습니다.'};
   const poolFor=targetPool(chosen.id,chosen.stock,prior);
   // Policies often share long RNG prefixes. Memoize only exact draw inputs
   // within this invocation, scoped to the actual ordered candidate pool.
   // Keep hot prefixes within each initial-spend group. When the cap is
   // full, recycle it only at a group boundary, not mid-policy.
   let policyDraws=new WeakMap();
   let policyDrawCount=0;
   const policyDraw=(r,luck,paid,qty,time)=>{
    const pool=poolFor(qty,time);
    let cache=policyDraws.get(pool);
    if(!cache){cache=new Map();policyDraws.set(pool,cache);}
    const key=paid?'p|'+r.seeds.guishishop+'|'+luck:'f|'+r.seeds.guishishop;
    let result=cache.get(key);
    if(!result){
     const chance=paid?16.666666666666668+luck:0;
     const rare=paid?r.chance('guishishop',chance):false;
     const items=draw(r,pool,paid,rare,slots,preparedFor(pool));
     result={seed:r.seeds.guishishop,rare,items,lucky:paid?(rare?chance-100:chance):0};
     if(policyDrawCount<8192){cache.set(key,result);policyDrawCount++;}
    }else r.seeds.guishishop=result.seed;
    return {items:result.items,rare:result.rare,lucky:paid?result.lucky:luck};
   };
   const policies=[];
   for(const first of [0,.25,.5,1])
    for(const after of [0,.25,.5,1])
     for(const gap of [1,2,3,4,6,8])
      policies.push({first,after,gap});
   let completed=0,best=null,checked=0;
   const progress=typeof options.onProgress==='function'?options.onProgress:null;
   let policyGroup=null;
   for(const policy of policies){
    if(policyGroup!==policy.first&&policyDrawCount>=8192){policyDraws=new WeakMap();policyDrawCount=0;}
    policyGroup=policy.first;
    const r=rng.clone(),steps=[],purchases=[];
    let luck=lucky,used=allowance.known?allowance.used:allowance.max,paid=0,got=current?1:0,
      time=now,auto=nextHalfDay(now),daily=nextDaily(now),tick=0;
    if(current){const e={kind:'current',time,items:today,acquired:1,totalAcquired:1};
      steps.push(e);purchases.push(e)}
    const paidOnce=()=>{
     const result=policyDraw(r,luck,true,got,time),{items,rare}=result;
     luck=result.lucky;
     const acquired=items.some(x=>ids.has(x.id))?1:0;
     got+=acquired;used++;paid++;
     const e={kind:'paid',time,index:used,phase:paidRefreshPhase(time),
      rareHit:rare,items,acquired,totalAcquired:got};
     steps.push(e);if(acquired)purchases.push(e);
    };
    const spend=fraction=>{
     const left=Math.max(0,allowance.max-used);
     const count=Math.min(left,Math.max(0,Math.ceil(left*fraction)));
     for(let i=0;i<count&&got<goal;i++)paidOnce();
    };
    spend(policy.first);
    while(got<goal&&auto<=deadline){
     if(daily<auto){
      time=daily;used=0;daily=nextDaily(time);
      steps.push({kind:'reset',time,acquired:0,totalAcquired:got});
      if(tick%policy.gap===0)spend(policy.first);
      if(got>=goal)break;
     }
     time=auto;tick++;
     const {items}=policyDraw(r,luck,false,got,time);
     const acquired=items.some(x=>ids.has(x.id))?1:0;
     got+=acquired;
     const e={kind:'auto',time,items,acquired,totalAcquired:got};
     steps.push(e);if(acquired)purchases.push(e);
     auto+=43200;
     if(got>=goal)break;
     if(tick%policy.gap===0)spend(policy.after);
    }
    checked++;
    if(got>=goal){
     completed++;
     if(!best||time<best.when||(time===best.when&&paid<best.paid)){
      best={mode:'candidate',found:true,proven:false,when:time,
       cost:paid*20,paid,required:goal,acquired:goal,remaining:0,
       steps,purchases,policiesChecked:checked,vip:allowance.vip,
       periods:horizon,purchaseCost:goal*n(chosen.price),
       purchaseMoney:chosen.money};
      if(progress)progress({checked,total:policies.length,found:true,
       when:time,paid,stage:'구매 가능 경로 발견'});
     }
    }
   }
   return best||{mode:'candidate',found:false,proven:false,
     required:goal,acquired:0,policiesChecked:checked,
     error:'검사한 갱신 방식에서는 예측 기간 내 목표 수량 전체를 구매하는 경로가 발견되지 않았습니다.'};
  },
  // Explore actual RNG state after each paid/automatic replacement, not item
  // probabilities. The result is the first optimal solution in the bounded
  // explored horizon for the selected objective. State-cap failures are
  // explicit: never present them as a proved unreachable item.
  searchStrategy(shopIds,options={}){
    if(stale)return {found:false,proven:false,
     error:'저장 시각 이후 자동 교체·원보 갱신 기록이 확인되지 않아 최단 구매 경로를 확정할 수 없습니다. 최신 세이브를 불러오세요.'};
   if(!forecastOk)return {found:false,error:historyBlocked?'기록이 오래되어 시드를 복원할 수 없습니다.':'암시장 시드가 없습니다.'};
   const ids=new Set((shopIds||[]).map(Number).filter(Number.isFinite));
   if(!ids.size)return {found:false,error:'목표 상품을 선택하세요.'};
   const chosen=available.find(x=>ids.has(x.id));
   if(!chosen){
     const exhausted=soldOut.find(x=>ids.has(x.id));
     return {found:false,unavailable:true,expanded:0,
       error:exhausted?'이 세이브에서 목표 상품의 구매 상한에 도달했습니다.':
         '현재 판매 후보에 포함되지 않은 상품입니다.'};
   }
   // A goal is the number of future PURCHASES, not the first appearance.
   // Limited goods: the caller uses stock minus save.RandShop.Counts.
   const goal=Math.max(1,Math.min(1000,Math.trunc(n(options.quantity,1))));
   const bought=countsMap(shop.Counts)[chosen.id]||0;
   const availableCount=chosen.stock==null?null:Math.max(0,chosen.stock-bought);
   if(availableCount!=null&&goal>availableCount)
    return {found:false,unavailable:true,required:goal,remaining:availableCount,
     error:'남은 구매 상한보다 많은 수량을 요청했습니다.'};
   const vipAllowance=this.paidAllowance(options.vip);
   const mode=options.mode==='free'?'free':options.mode==='fastest'?'fastest':'cheapest';
   const periodLimit=Math.max(1,Math.min(720,Math.trunc(n(options.periods,12))));
   const cap=Math.max(500,Math.min(500000,Math.trunc(n(options.maxStates,300000))));
   const costPerRefresh=20;
   const target=items=>(items||[]).find(x=>ids.has(x.id))||null;
   const poolFor=targetPool(chosen.id,chosen.stock,bought);
   // Cache deterministic next draws across equivalent search states only.
   // No imported save data is persisted or exported.
   const shelfMemo=new Map();
   const nextShelf=(node,paid,when=node.time)=>{
     const exhausted=chosen.stock!=null&&bought+node.purchased>=chosen.stock;
     const key=[paid?1:0,node.seed,paid?node.lucky:0,exhausted?1:0,poolEpoch(when)].join('|');
     let outcome=shelfMemo.get(key);
     if(outcome)return paid?outcome:{...outcome,lucky:node.lucky};
     const rr=new KeyRng({guishishop:node.seed});
     const threshold=paid?16.666666666666668+node.lucky:0;
     const rareHit=paid?rr.chance('guishishop',threshold):false;
     const nextLucky=paid?(rareHit?threshold-100:threshold):node.lucky;
     const pool=poolFor(node.purchased,when),items=draw(rr,pool,paid,rareHit,slots,preparedFor(pool));
     outcome={seed:rr.seeds.guishishop,lucky:nextLucky,items,rareHit};
     if(shelfMemo.size>=40000)shelfMemo.clear();
     shelfMemo.set(key,outcome);
     return outcome;
   };
   const current=target(today);
   const currentAvailable=current&&Number(current.buyed||0)!==1?current:null;
   // Current-shelf purchase needs no new RNG roll. Never count a previously
   // purchased entry twice or count a mere appearance as an acquisition.
   const initialQty=currentAvailable?1:0;
   const nextDaily=t=>(resetDay(t)+1)*86400-14400;
   const nextAuto=nextHalfDay(now),deadline=nextAuto+(periodLimit-1)*43200;
   const initial={seed:n(rng.seeds.guishishop),lucky,time:now,
     nextAuto,nextDaily:nextDaily(now),period:0,used:vipAllowance.known?vipAllowance.used:vipAllowance.max,
     cost:0,paid:0,purchased:initialQty,lastItem:currentAvailable,
     steps:currentAvailable?[{kind:'current',time:now,items:today,
       acquired:1,totalAcquired:1}]:[],
     trail:currentAvailable?{prev:null,event:{kind:'current',time:now,items:today,acquired:1,totalAcquired:1}}:null};
   let expanded=0;
   // Paths share immutable predecessors instead of copying their full history.
   const history=node=>{const events=[];for(let t=node.trail;t;t=t.prev)events.push(t.event);return events.reverse()};
   const finish=node=>{
     const steps=mode==='free'?node.steps:history(node);
     return {mode,found:true,when:node.time,cost:node.cost,
     paid:node.paid,item:node.lastItem,required:goal,acquired:node.purchased,
     remaining:goal-node.purchased,
     purchases:steps.filter(x=>x.acquired>0).map(x=>({
       kind:x.kind,time:x.time,acquired:x.acquired,totalAcquired:x.totalAcquired,
       index:x.index??null
     })),steps,expanded,periods:periodLimit,
     vip:vipAllowance.vip,proven:true,
     purchaseCost:node.purchased*n(chosen.price),
     purchaseMoney:chosen.money};
   };
   if(initial.purchased>=goal)return finish(initial);
   const withShelf=(node,items,step,changes={})=>{
     const match=target(items);
     const acquired=match&&node.purchased<goal?1:0;
     const totalAcquired=node.purchased+acquired;
     return {...node,...changes,purchased:totalAcquired,
       lastItem:acquired?match:node.lastItem,
       trail:{prev:node.trail,event:{...step,items,acquired,totalAcquired}}};
   };
   if(mode==='free'){
     // The deterministic free-only route consumes exactly one scheduled
     // shelf RNG stream every 12 hours. It has no VIP or paid refreshes.
     const rr=rng.clone(),steps=initial.steps.slice(),purchases=initialQty;
     let got=purchases,found=initial.lastItem;
     for(let i=1;i<=periodLimit&&got<goal;i++){
       const when=nextAuto+(i-1)*43200;
       const pool=poolFor(got,when),items=draw(rr,pool,false,false,slots,preparedFor(pool));
       const match=target(items),acquired=match?1:0;
       got+=acquired;
       if(match)found=match;
       steps.push({kind:'auto',time:when,items,acquired,totalAcquired:got});
     }
     expanded=steps.length;
     const node={...initial,purchased:got,lastItem:found,
       time:steps.at(-1)?.time??now,steps};
     if(got>=goal)return finish(node);
     return {mode,found:false,required:goal,acquired:got,remaining:goal-got,
       expanded,periods:periodLimit,vip:vipAllowance.vip,paid:0,cost:0,
       purchases:steps.filter(x=>x.acquired>0).map(x=>({
         kind:x.kind,time:x.time,acquired:x.acquired,totalAcquired:x.totalAcquired
       })),steps,limited:true,
       error:'선택한 무료 자동 교체 기간 안에서는 남은 목표 수량을 모두 획득하지 못했습니다.'};
   }
   // Admissible A*: every future refresh can buy at most one target.
   // This is an optimistic LOWER bound on the completion timestamp.
   const boundMemo=new Map();
   const optimisticTime=node=>{
     let missing=goal-node.purchased;
     if(missing<=0)return node.time;
     const left=Math.max(0,vipAllowance.max-node.used);
     if(left>=missing)return node.time;
     missing-=left;
     const key=[missing,node.nextAuto,node.nextDaily].join('|');
     if(boundMemo.has(key))return boundMemo.get(key);
     let auto=node.nextAuto,daily=node.nextDaily,t=node.time;
     while(missing>0){
       t=Math.min(auto,daily);
       if(t>deadline){t=Infinity;break;}
       if(auto<=daily){missing--;auto+=43200}
       else{missing-=vipAllowance.max;daily=nextDaily(t)}
     }
     if(boundMemo.size>=20000)boundMemo.clear();boundMemo.set(key,t);
     return t;
   };
   const cmp=(a,b)=>mode==='fastest'?
     a.bound-b.bound||a.time-b.time||b.purchased-a.purchased||a.cost-b.cost:
     a.cost-b.cost||a.time-b.time||a.period-b.period;
   // Prioritize by admissible completion date, retaining exact RNG-state branches.
   const heap=[],seen=new Map();
   const progress=typeof options.onProgress==='function'?options.onProgress:null;
   const candidate=mode==='fastest'&&options.bestCandidate?.found?options.bestCandidate:null;
   const candidateWhen=candidate?Number(candidate.when):Infinity;
   const candidateCost=candidate?Number(candidate.cost):Infinity;
   let best=null;
   // A branch cannot beat an already verified finish when its earliest
   // possible time is later, or equal with no lower possible paid cost.
   const cannotImprove=(bound,cost,time,spent)=>
     bound>time||bound===time&&cost>=spent;
   const push=node=>{
     if(mode==='fastest'){
       node.bound=optimisticTime(node);
       if(!Number.isFinite(node.bound)||
          cannotImprove(node.bound,node.cost,candidateWhen,candidateCost)||
          best&&cannotImprove(node.bound,node.cost,best.time,best.cost))return;
     }
     let i=heap.length;heap.push(node);
     while(i>0){const p=(i-1)>>1;if(cmp(heap[p],node)<=0)break;heap[i]=heap[p];i=p}
     heap[i]=node};
   const pop=()=>{const head=heap[0],tail=heap.pop();
     if(heap.length){let i=0;
       while(true){let c=i*2+1;if(c>=heap.length)break;
         if(c+1<heap.length&&cmp(heap[c+1],heap[c])<0)c++;
         if(cmp(tail,heap[c])<=0)break;
         heap[i]=heap[c];i=c}heap[i]=tail}return head};
   push(initial);
   while(heap.length&&expanded<cap){
     const node=pop();
     // Distinct acquired quantities must NOT merge into the same RNG state.
     // Pareto dominance: at identical RNG/time/lucky/allowance state,
     // no fewer acquired items and no greater cost dominates the route.
     const key=[node.seed,node.lucky,node.time,node.used].join('|');
     const frontier=seen.get(key)||[];
     if(frontier.some(x=>x.qty>=node.purchased&&x.cost<=node.cost))continue;
     seen.set(key,frontier.filter(x=>x.qty>node.purchased||x.cost<node.cost)
       .concat([{qty:node.purchased,cost:node.cost}]));
     expanded++;
     if(progress&&expanded%5000===0)progress({expanded,limit:cap,
       acquired:node.purchased,required:goal,at:node.time,queued:heap.length});
     if(node.purchased>=goal){
      if(!best||node.time<best.time||node.time===best.time&&node.cost<best.cost)best=node;
      if(mode!=='fastest')break;
      continue;
     }
     if(node.used<vipAllowance.max){
       const next=nextShelf(node,true);
       push(withShelf(node,next.items,{kind:'paid',time:node.time,index:node.used+1,
         phase:paidRefreshPhase(node.time),rareHit:next.rareHit},{seed:next.seed,lucky:next.lucky,
         used:node.used+1,cost:node.cost+costPerRefresh,paid:node.paid+1}));
     }
     const autoFirst=node.nextAuto<=node.nextDaily;
     const t=autoFirst?node.nextAuto:node.nextDaily;
     if(t<=deadline){
       if(autoFirst){
         const next=nextShelf(node,false,t);
         push(withShelf(node,next.items,{kind:'auto',time:t},{
           seed:next.seed,time:t,nextAuto:t+43200,
           nextDaily:node.nextDaily,period:node.period+1}));
       }else{
         push({...node,time:t,nextDaily:nextDaily(t),used:0,
           trail:{prev:node.trail,event:{kind:'reset',time:t,acquired:0,
             totalAcquired:node.purchased}}});
       }
     }
   }
   const completionProved=!heap.length||Boolean(mode==='fastest'&&best&&heap[0].bound>best.time);
   // Keep an independently replayed feasible candidate even if the A*
   // state cap prevents a proof of earliest completion. Preserve the route's
   // event mode: a free-only route need not contain daily-reset markers.
   if(mode==='fastest'&&candidate&&
      (!best||candidate.when<best.time||candidate.when===best.time&&candidate.cost<best.cost))
     return {...candidate,proven:completionProved,limited:!completionProved,
       expanded,verifiedShorterRoutes:completionProved,requestedMode:'fastest'};
   if(best){const result=finish(best);
     return mode==='fastest'?{...result,proven:completionProved,limited:!completionProved}:result;
   }
   return {mode,found:false,required:goal,expanded,periods:periodLimit,
     vip:vipAllowance.vip,limited:heap.length>0,
     error:heap.length>0?'갱신·자동 교체 조합이 탐색 상한을 초과했습니다. 시드 읽기 오류가 아니라 동일 기간의 분기 수가 과도하게 증가한 상태이며, 정확한 최단 기간은 아직 미확정입니다.':
       '선택한 기간과 VIP 허용량에서 목표 수량을 전부 획득하는 경로를 찾지 못했습니다.'};

  }
 };
}

/**
 * Korean client 60014 native event-order reconstruction.
 * Verified source functions: JHDataCenter.getRandShop/freshRandShop,
 * JHCheckShopClock, JHRandShopData, JHRandShopUtils.
 * Events MUST reflect actual client calls. Never turn elapsed 12h buckets
 * into unconditional draws; missing client-session history is unknowable.
 * Does not mutate the supplied save or production forecasts.
 */
function replayKoreanClientEvents(save,source,events,options={}){
 const shop=save?.RandShop||{};
 const rawSeed=save?.Rnds?.Sds?.guishishop;
 if(!Number.isSafeInteger(Number(rawSeed))||Number(rawSeed)<=0)
  throw Error('암시장 RNG 시드가 없습니다.');
 const slotsOverride=options?.slots;
 const slots=Number.isInteger(slotsOverride)&&slotsOverride>=3&&slotsOverride<=6?
  slotsOverride:n(shop.Buy)<10?3:n(shop.Buy)<30?4:n(shop.Buy)<60?5:6;
 const rng=new KeyRng({guishishop:Number(rawSeed)});
 const state={time:n(shop.Time),fresh:n(shop.Fresh),lucky:n(shop.Lucky),
  items:currentShelf(shop.Items,source?.shops?.guishi||[]),seed:Number(rawSeed)};
 const out=[];let lastEventTime=state.time;
 const purchased=new Map();
 const poolAt=when=>marketPool(source?.shops?.guishi||[],shop,save,when,purchased).available;
 const newShelf=(paid,rare,when)=>{
  const pool=poolAt(when),used=new Set,result=[];
  let pendingRare=rare,attempts=0,drawn=0;
  while(drawn<6&&attempts++<8000){
   const eligible=pendingRare?pool.filter(x=>x.rare===1):pool;
   if(!eligible.length)throw Error('암시장 후보 상품이 비어 있습니다.');
   const weights=eligible.map(x=>n(pendingRare?x.weightGold:(paid?x.weightGold:x.weight)));
   if(weights.reduce((a,b)=>a+b,0)<=0)throw Error('암시장 추첨 가중치가 없습니다.');
   const item=eligible[rng.weighted('guishishop',weights)-1];
   if(!item||used.has(item.id))continue;
   if(drawn<slots){used.add(item.id);result.push(item)}
   drawn++;pendingRare=false;
  }
  if(result.length!==slots)throw Error('암시장 상품 슬롯 구성에 실패했습니다.');
  return result.map(item=>({...item,buyed:0}));
 };
 const checkAuto=when=>{
  if(when>state.time&&halfDay(when)!==halfDay(state.time)){
   // JHDataCenter.getRandShop invokes one freshRandShop(false), not N overdue calls.
   state.items=newShelf(false,false,when);
   state.time=when;
   return true;
  }
  return false;
 };
 for(const entry of events||[]){
  const at=Number(entry?.at),kind=entry?.kind;
  if(!Number.isSafeInteger(at)||at<lastEventTime)throw Error('암시장 이벤트 시각 순서가 잘못되었습니다.');
  lastEventTime=at;
  if(!['open','daily-reset','paid','purchase'].includes(kind))throw Error('알 수 없는 암시장 이벤트 종류입니다.');
  const auto=kind==='purchase'?false:checkAuto(at);let rare=false;
  if(kind==='purchase'){
   const id=Number(entry.item),item=state.items.find(x=>x.id===id);
   const base=countsMap(shop.Counts)[id]||0,used=purchased.get(id)||0;
   if(!item||!Number.isSafeInteger(id)||id<=0||item.stock!=null&&base+used>=item.stock)
    throw Error('판매 목록 밖 상품 또는 구매 상한 초과');
   if(item.buyed===1)throw Error('이미 구매한 상품입니다.');
   purchased.set(id,used+1);item.buyed=1;
   state.seed=rng.seeds.guishishop;
   out.push({kind,at,auto:false,rare:false,purchased:true,seed:state.seed,
    lucky:state.lucky,fresh:state.fresh,shopTime:state.time,items:state.items.map(x=>x.id)});
   continue;
  }
  if(kind==='daily-reset'){state.fresh=0;}
  if(kind==='paid'){
   state.fresh++;
   const chance=100/6+state.lucky;
   rare=rng.chance('guishishop',chance);
   state.lucky=rare?chance-100:chance;
   state.items=newShelf(true,rare,at);
   // Paid refresh deliberately does not overwrite RandShop.Time in 60014.
  }
  state.seed=rng.seeds.guishishop;
  out.push({kind,at,auto,rare,seed:state.seed,lucky:state.lucky,
    fresh:state.fresh,shopTime:state.time,items:state.items.map(x=>x.id)});
 }
 return {seed:state.seed,lucky:state.lucky,fresh:state.fresh,
  shopTime:state.time,items:state.items.map(x=>x.id),events:out};
}



/**
 * Evidence-based comparison of observed Korean ghost-market endpoints.
 * The saved RandShop.Time is the last FREE redraw, not the number of missed
 * 08:00/20:00 boundaries. An endpoint alone cannot reveal intermediate visits.
 * Try each feasible count using the unmodified native event replayer.
 * No guesses are treated as confirmed matches; no save data is persisted.
 */
function verifyKoreanMarketContinuity(before,after,config,options={}){
 const first=Number(before?.RandShop?.Time||0),last=Number(after?.RandShop?.Time||0);
 const actualSeed=Number(after?.Rnds?.Sds?.guishishop);
 const actualLucky=Number(after?.RandShop?.Lucky);
 const actualItems=(after?.RandShop?.Items||[]).map(x=>Number(x?.ID??x?.id));
 const paid=Number(options?.paidCount??0);
 if(!Number.isSafeInteger(first)||!Number.isSafeInteger(last)||first<=0||last<first)
  throw Error('암시장 세이브 시각이 올바르지 않습니다.');
 if(!Number.isSafeInteger(paid)||paid<0||paid>50)
  throw Error('암시장 원보 갱신 횟수를 확인할 수 없습니다.');
 const boundaries=[];for(let t=nextHalfDay(first);t<=last&&boundaries.length<48;t+=43200)
  boundaries.push(t);
 const total=boundaries.length;
 const maxCount=Math.min(total,Math.max(0,Number(options.maxAutomatic??total)));
 const results=[];
 for(let n=total===0?0:1;n<=maxCount;n++){
  const times=n?boundaries.slice(-n).map((t,i,a)=>i===a.length-1?last:t+1):[];
  // Auto execution requires the actual shop entry, not merely wall-clock time.
  const events=times.map(at=>({kind:'open',at}));
  for(let j=0;j<paid;j++)events.push({kind:'paid',at:last+1+j});
  const replay=replayKoreanClientEvents(before,config,events,{slots:options.slots});
  const seedMatch=replay.seed===actualSeed;
  const shelfMatch=replay.items.length===actualItems.length&&
   replay.items.every((id,i)=>id===actualItems[i]);
  const luckyMatch=Number.isFinite(actualLucky)&&
   Math.abs(replay.lucky-actualLucky)<1e-6;
  results.push({automatic:n,paid,seedMatch,shelfMatch,luckyMatch,
   exact:seedMatch&&shelfMatch&&luckyMatch,
   predictedSeed:replay.seed,predictedItems:replay.items,predictedLucky:replay.lucky});
 }
 return {boundaries:total,paid,exact:results.filter(x=>x.exact),
  tested:results.length,results,
  assumptions:'구매·기타 암시장 RNG 호출 없음, 동일 상품 후보와 가중치, 각 시각 구간당 무료 갱신 최대 1회'};
}


/**
 * Explicit user-requested assumption for imported historical saves:
 * every elapsed 08:00/20:00 KST bucket was actually opened and its free
 * redraw confirmed. This does NOT describe game-client behavior when offline.
 * Never add an unobserved paid refresh or purchase. Uses the original client
 * event RNG replayer, not a naive multiply-the-intervals seed skip.
 */
function assumeAllFreeVisits(save,source,now=Math.floor(Date.now()/1000),options={}){
 const shop=save?.RandShop||{},savedAt=n(shop.Time),target=Number(now);
 const initial=save?.Rnds?.Sds?.guishishop;
 if(!Number.isSafeInteger(savedAt)||savedAt<=0||
    !Number.isSafeInteger(target)||target<savedAt||
    !Number.isSafeInteger(Number(initial))||Number(initial)<=0)
  return {save,applied:false,count:0,reason:'원본 세이브 시각 또는 암시장 시드 확인 필요'};
 const count=Math.max(0,halfDay(target)-halfDay(savedAt));
 if(!count)return {save,applied:false,count:0};
 if(count>20000)return {save,applied:false,count:0,reason:'가상 갱신 20,000회 상한 초과'};
 const steps=[];
 for(let t=nextHalfDay(savedAt);t<=target;t+=43200)
  steps.push({kind:'open',at:t});
 if(steps.length!==count)
  throw Error('무료 갱신 경계 계산이 일치하지 않습니다.');
 const replay=replayKoreanClientEvents(save,source,steps,options);
 if(replay.events.length!==count||replay.events.some(x=>x.auto!==true))
  throw Error('무료 자동 갱신 순차 재생이 중단되었습니다.');
 const next={...save,UploadTime:target,
  RandShop:{...shop,Time:target,
   Items:replay.items.map(id=>({ID:id,Buyed:0})),
   // 05:00 KST is the quota reset; no assumed paid purchases.
   Fresh:paidQuotaFromSave(save,target).used,
   Lucky:replay.lucky},
  Rnds:{...(save?.Rnds||{}),Sds:{...(save?.Rnds?.Sds||{}),
   guishishop:replay.seed}}
 };
 return {save:next,applied:true,count,
  assumption:'모든 경과 정시마다 암시장을 열어 무료 갱신 확인 · 추가 원보 갱신과 구매 없음',
  events:replay.events.map(x=>({at:x.at,auto:x.auto}))};
}

root.NangmanMarket={predict,assumeAllFreeVisits,replayKoreanClientEvents,verifyKoreanMarketContinuity,vipLevel,halfDay,nextHalfDay,resetDay,paidRefreshPhase,orderPool,countsMap,VIP_REFRESH,
 __test:{nextSeed,KeyRng,draw,prepareDrawPool}};
})(typeof window!=='undefined'?window:globalThis);
