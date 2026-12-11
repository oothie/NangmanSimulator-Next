/* Korean 60014 timing model, v7. Local, read-only; no player data included. */
(function(root){
'use strict';
const RULES=Object.freeze({sb:{counter:'rollenemy_mobei2',seed:'rollenemy_mobei',hit:-750,miss:250},sfj:{counter:'rollenemy_sfj2',seed:'rollenemy_sfj',hit:-750,miss:250},tomb:{counter:'rollenemy_tomb2',seed:'rollenemy_tomb',hit:-200,miss:100}});
const NATIVE_ORDER='hit-first';
const NAMES={1:'파손된 책장',2:'신비한 서신',3:'신비한 경문',4:'너덜너덜한 비단',5:'찢어진 유지'};
const TARGETS={sb:'새북',sfj:'십방집'};
const SERIES_TARGETS={...TARGETS,tomb:'제릉'};
const STATES=Object.freeze({
 0:['신규 생성 가능','30급 이상이며 오늘 생성 판정이 10회 미만일 때 신규 추첨 가능'],
 1:['다음 초기화 대기','보물 종료 후 오전 5시에 상태 0으로 변경'],
 2:['일반 보물 생성 완료','새북·십방집 특수몹 처치 시 일반 단서 지급 가능'],
 3:['발굴 진행 단계','기존 보물찾기를 완료하고 최신 세이브로 다시 계산'],
 4:['원본 의미 미확인','60014 원본에서 제릉 생성 또는 유지 지급 조건으로 확인되지 않음. 상태 5 및 보물 종류 4와 구분'],
 5:['제릉 유지 지급 대기','제릉 특수몹 처치 시 유지 지급 조건 충족']
});
const ALLOWED=new Set(['target']);
const num=(v,d=null)=>{if(v===null||v===undefined||typeof v==='boolean'||v==='')return d;if(typeof v==='object'){for(const k of ['Value','value','V','v','Num','num'])if(k in v)return num(v[k],d);return d}const n=Number(v);return Number.isSafeInteger(n)?n:d};
function loadSave(raw){const outer=Array.isArray(raw)?raw[0]:raw;const a=outer?.Rnds?outer:outer?.data;if(!a||!a.Rnds||!a.MainRole)throw Error('세이브 파일 구조를 확인할 수 없습니다.');let f=a.globalVariable??a.GlobalVariable;if(!f||typeof f!=='object')throw Error('보물찾기 상태 기록이 없습니다.');if(Array.isArray(f))f=Object.fromEntries(f.map(x=>[x.Key??x.key,num(x)]));else f=Object.fromEntries(Object.entries(f).map(([k,v])=>[k,num(v)]));const g=k=>f[k]??0;const steps=Object.fromEntries(Object.entries(a.Branch??{}).filter(([,v])=>v&&typeof v==='object').map(([k,v])=>[k,num(v.step??v.Step,-1)]));const state={level:num(a.MainRole.Level,0),status:Object.hasOwn(f,'treasure_hunting_cbt')?f.treasure_hunting_cbt:0,mode:f.advbox_mode??null,checked:g('day_cbt_out'),boost:g('normal_Adventure03'),medicine:g('eat_2659'),seeds:Object.fromEntries(Object.entries(a.Rnds.Sds??{}).map(([k,v])=>[k,num(v)])),flags:f,steps,generated:false};if(![0,1,2,3,4,5].includes(state.status)||state.checked<0)throw Error('보물찾기 상태를 확인할 수 없습니다.');const sec=num(a.RealTime);return {state,base:sec&&sec>=946684800&&sec<=4102444800?new Date((sec+4*3600)*1000).toISOString().slice(0,10):null};}
// GetServerP reads the runtime server configuration, not globalVariable.
 // Do not infer availability from a missing key, a tomb RNG, or mode 4.
 function inspect(raw){
  const {state:s,base}=loadSave(raw);
  const [label,detail]=STATES[s.status];
  return {status:s.status,label,detail,mode:s.mode,modeLabel:NAMES[s.mode]??'미확인',checked:s.checked,level:s.level,base,
   tombGenerated:s.status===5,serverGate:'restricted',serverGateVerifiedOn:'2026-11-29',
   tombGate:'제릉 유지 보물: 서버 제한으로 미개방 상태 (2026-11-29 한국 서버 설정 확인 기준).'+(s.status===5?' 기존 상태 5의 유지 지급은 별도 계산 가능.':'')};
 }
 function dateAt(base,d){return base?new Date(Date.parse(base+'T00:00:00Z')+d*86400000).toISOString().slice(0,10):null;}
function draw(s,key,b){const seed=s.seeds[key];if(!Number.isSafeInteger(seed)||seed<=0)throw Error('필요한 난수 정보가 없습니다. 해당 지역 사냥 후 새 세이브를 사용하세요.');const z=BigInt.asUintN(64,(BigInt(seed)+BigInt(b))*245109059551232n+48083817484545n);const n=Number((z>>17n)&2147483647n)%2047483645+1;s.seeds[key]=n;return n%b+1;}
function parseRoute(route,target){if(!Array.isArray(route))throw Error('사냥 계획 형식 오류');const out=[];for(let h of route){if(typeof h==='string')h={region:h};if(!ALLOWED.has(h.region))throw Error('지원하지 않는 사냥 지역');const n=h.repeat??1;if(!Number.isInteger(n)||n<1||n>10000)throw Error('사냥 횟수 범위 오류');const eligible=h.stamina_eligible??true;if(typeof eligible!=='boolean')throw Error('체력 조건 오류');for(let i=0;i<n;i++)out.push({region:h.region==='target'?target:h.region,eligible,training:h.sfj_training??null,ambush:h.sfj_ambush??null});if(out.length>10000)throw Error('일일 사냥 횟수 초과');}return out;}
function act(s,h,order,oil){const r=h.region,st=s.status;const flag=k=>s.flags[k]??0,step=k=>s.steps[k]??-1;let special=false,replacement=false,training=false,skip=false,warning=false;const hawk=r==='sfj'&&flag('hawk_out')===5&&step('cl_dragonspear')===99;if(RULES[r]&&!hawk&&h.eligible){const rule=RULES[r];special=draw(s,rule.seed,1000)-s.medicine*10<=flag(rule.counter);s.flags[rule.counter]=flag(rule.counter)+(special?rule.hit:rule.miss);replacement=special&&r==='sfj'&&step('sfj_byjpre')===20;}
if(r==='sfj'&&!hawk&&step('cl_plq')===3&&flag('plq_sfj')<3){if(h.training===null)throw Error('십방집 파랑창 수련 임무 조건 확인 필요');training=h.training;if(training){s.flags.plq_sfj=flag('plq_sfj')+1;if(s.flags.plq_sfj>=3)s.steps.cl_plq=4;}}
if(r==='cbs_bear'&&step('cbs_bz')===6&&flag('cbs_xiong')===0&&flag('cbs_bz_cs')<4){skip=true;s.flags.cbs_xiong=flag('cbs_xiong')+1;s.flags.cbs_bz_cs=flag('cbs_bz_cs')+1;}
let item=null;if(RULES[r]&&special&&!replacement&&!training&&!hawk){if(r==='tomb'&&st===5){item=NAMES[5];s.status=3;}else if(r!=='tomb'&&st===2){item=NAMES[s.mode]??(s.generated?'일반 보물 단서':null);if(!item)throw Error('기존 단서 종류 확인 필요');s.status=3;}}
if(r==='sfj'&&!hawk&&!training&&step('gyq_hx')===16){if(h.ambush===null&&!item)throw Error('십방집 임무의 추가 전투 발생 여부 확인 필요');if(h.ambush){skip=true;s.steps.gyq_hx=17;}}
warning=hawk||(replacement&&flag('get_reward_byj')===0);
if(!skip&&s.status===0&&s.level>=30&&s.checked<10){const hit=10+s.boost,miss=1000-s.boost;const v=draw(s,'battle_cbt_Adventure',1010);if(order==='hit-first'?v<=hit:v>miss){s.checked=10;s.boost=-10;s.status=r==='tomb'&&oil?5:2;s.mode=s.status===5?5:null;s.generated=true;}else s.checked++;}
return {item,warning};}
const result=text=>({result:text});
function one(initial,spec,target,base,order,oil){const s=JSON.parse(JSON.stringify(initial)),days=spec.days??60;if(!Number.isInteger(days)||days<0||days>3650)throw Error('예측 기간 범위 오류');const today=parseRoute(spec.today??[],target),daily=parseRoute(spec.daily??[],target),over=spec.overrides??{};const plan=[today];for(let i=1;i<=days;i++)plan.push(Object.hasOwn(over,i)?parseRoute(over[i],target):daily);if(plan.reduce((n,x)=>n+x.length,0)>100000)throw Error('총 사냥 횟수 초과');if(s.status===3)return result('기존 단서 진행 중');if(s.status===4)return result('보물찾기 상태 확인 필요');if(s.status===2&&!([1,2,3,4].includes(s.mode))&&!s.generated)return result('기존 단서 유형 확인 필요');
const future={};for(const day of plan)for(const h of day)if(h.eligible)future[h.region]=(future[h.region]??0)+1;const permanent=new Set(daily.filter(h=>h.eligible).map(h=>h.region));const blocked=()=>s.status===2&&!(future[target]>0||permanent.has(target))?'반복 경로로 지급 불가':s.status===5&&!(future.tomb>0||permanent.has('tomb'))?'제릉 유지 대기 상태 — 기존 보물 해결 후 재계산 필요':null;
if(blocked())return result(blocked());if(s.level<30&&[0,1].includes(s.status))return result('신규 생성 불가');let all=0,tc=0;for(let d=0;d<plan.length;d++){if(d){s.checked=0;s.boost+=10;if(s.status===1)s.status=0;}let tday=0;for(let i=0;i<plan[d].length;i++){const h=plan[d][i];all++;if(h.region===target){tc++;tday++;}if(h.eligible)future[h.region]--;let a;try{a=act(s,h,order,oil)}catch(e){return result(e.message||'미확정 조건');}if(a.item){if(h.region!==target)return result('다른 단서 선행 지급 — 완료 후 최신 세이브 필요');return {result:'단서 지급 예상',day_offset:d,date:dateAt(base,d),target_daily_hunt:tday,target_total_hunts:tc,all_daily_hunt:i+1,all_total_hunts:all,item:a.item};}if(a.warning)return result('임무 분기 이후 미확정');if(blocked())return result(blocked());}}
return result(s.status===5?'제릉 유지 대기 상태 — 기존 보물 해결 후 재계산 필요':'계획 범위 내 단서 미획득');}
function forecast(raw,spec){const {state,base}=loadSave(raw),results={};for(const [target,name] of Object.entries(TARGETS))results[name]=one(state,spec,target,base,NATIVE_ORDER,false);return {base_date:base,results};}

// The daily generation lane is independent of the region's special encounter lane.
// Enumerate every attainable cumulative hunt count, not a fixed daily route.
const RANGE_DAYS=60, MIN_HUNTS=10, MAX_HUNTS=100;
function questBlock(s,target){
 if(target!=='sfj')return '';
 const f=k=>s.flags[k]??0,step=k=>s.steps[k]??-1;
 if((f('hawk_out')===5&&step('cl_dragonspear')===99)||step('sfj_byjpre')===20||(step('cl_plq')===3&&f('plq_sfj')<3)||step('gyq_hx')===16)return '십방집 임무 진행 상태 확인 필요';
 return '';
}
function generation(initial,base){
 const s=JSON.parse(JSON.stringify(initial));
 if(s.status===2)return {existing:true,result:'일반 보물 생성 완료'};
 if(s.status===3)return result('기존 보물찾기 진행 중');
 if(s.status===4)return result('보물찾기 상태 확인 필요');
 if(s.status===5)return result('제릉 유지 대기 상태 (검증 전)');
 if(s.level<30)return result('신규 생성 불가');
 for(let d=0;d<=RANGE_DAYS;d++){
  if(d){s.checked=0;s.boost+=10;if(s.status===1)s.status=0;}
  if(s.status!==0)continue;
  for(let r=1;r<=MIN_HUNTS&&s.checked<10;r++){
   if(draw(s,'battle_cbt_Adventure',1010)<=10+s.boost)return {day:d,date:dateAt(base,d),round:r,result:'신규 보물 생성 예상'};
   s.checked++;
  }
 }
 return result('60일 이내 신규 생성 미예측');
}
function rangeFor(initial,base,g,target){
 const block=questBlock(initial,target);if(block)return result(block);
 if(!g.existing&&g.day===undefined)return result(g.result);
 if(g.existing&&!([1,2,3,4].includes(initial.mode)))return result('기존 단서 유형 확인 필요');
 const s=JSON.parse(JSON.stringify(initial)),rule=RULES[target];
 const cap=(RANGE_DAYS+1)*MAX_HUNTS;
 let counter=s.flags[rule.counter]??0;
 const hit=new Uint8Array(cap+1),next=new Int32Array(cap+2);
 for(let k=1;k<=cap;k++){
  const special=draw(s,rule.seed,1000)-s.medicine*10<=counter;
  counter+=special?rule.hit:rule.miss;
  hit[k]=special?1:0;
 }
 for(let k=cap;k>=1;k--)next[k]=hit[k]?k:next[k+1];
 if(g.existing){
  const k=next[1];return k?{result:'단서 지급 예상',additional:k,day:0,date:base}:result('60일 범위 내 지급 미예측');
 }
 const d=g.day,r=g.round;
 // The save day's already-consumed generation checks are known, its remaining
 // regional hunts are not. Complete the remaining checks and consider up to 100
 // additional eligible hunts. Subsequent full days contain 10..100 hunts.
 const remaining=initial.status===0?Math.max(0,10-initial.checked):0;
 const pMin=d===0?0:remaining+(d-1)*MIN_HUNTS;
 const pMax=d===0?0:d*MAX_HUNTS;
 const offsets=new Set();
 let outside=false;
 for(let p=pMin;p<=pMax;p++){
  const k=next[p+r+1]; // The creation battle itself cannot award the clue.
  if(!k){outside=true;continue;}
  offsets.add(k-p);
 }
 const windows=new Map();
 function record(day,round){
  const v=windows.get(day);if(v){v.min=Math.min(v.min,round);v.max=Math.max(v.max,round);}
  else windows.set(day,{day,date:dateAt(base,day),min:round,max:round});
 }
 // Preserve possible later-day payouts when a day's hunt count ends before
 // the next special. Every hunt count in the stated interval is attainable.
 let pending=offsets;
 for(let day=d;day<=RANGE_DAYS&&pending.size;day++){
  const following=new Set(),min=day===d&&d===0?Math.max(r,remaining):MIN_HUNTS;
  for(const n of pending){
   if(n<=MAX_HUNTS)record(day,n);
   for(let h=min;h<=Math.min(MAX_HUNTS,n-1);h++)following.add(n-h);
  }
  pending=following;
 }
 if(pending.size)outside=true;
 const ranges=[...windows.values()].sort((a,b)=>a.day-b.day);
 return ranges.length?{result:'단서 지급 예상',ranges,outside}:result('60일 범위 내 지급 미예측');
}
function forecastRange(raw){
 const {state,base}=loadSave(raw),results={};
 let g;try{g=generation(state,base);}catch(e){g=result(e.message);}
 for(const [target,name] of Object.entries(TARGETS)){
  try{results[name]=rangeFor(state,base,g,target);}catch(e){results[name]=result(e.message);}
 }
 return {base_date:base,generation:g,results};
}

// Continue across all refreshes, assuming each awarded clue is completed that day.
// State 1 blocks generation until the next daily refresh. Regional encounters
// still advance for every planned hunt, including after award and after check 10.
function forecastSeries(raw,{today=100,daily=100,days=60,tombEnabled=false}={}){
 if(tombEnabled!==null&&typeof tombEnabled!=='boolean')throw Error('제릉 가정값 오류');
 const {state,base}=loadSave(raw),results={};
 for(const [n,min,max] of [[today,0,10000],[daily,1,10000],[days,0,60]])if(!Number.isSafeInteger(n)||n<min||n>max)throw Error('사냥 횟수 또는 예측 기간 범위 오류');
 for(const [target,name] of Object.entries(SERIES_TARGETS)){
  const s=JSON.parse(JSON.stringify(state)),rows=[],isTomb=target==='tomb',oil=isTomb&&tombEnabled!==false;
  let pending=s.status===2?{generation:null,item:NAMES[s.mode]??null}:s.status===5&&isTomb?{generation:null,item:NAMES[5]}:null;
  let note=questBlock(s,target);
  if(s.status===3)note='기존 보물찾기 진행 중 — 완료 후 최신 세이브 필요';
  if(s.status===4)note='상태 4 원본 의미 미확인 — 지급 또는 초기화를 가정하지 않음';
  if(s.status===5&&!isTomb)note='제릉 유지 지급 대기 — 일반 지역 지급 불가';
  if(s.status===2&&isTomb)note='일반 보물 생성 상태 — 제릉에서 일반 단서 지급 불가';
  if(s.status===2&&!isTomb&&!pending.item)note='기존 단서 유형 확인 필요';
  if(s.level<30&&[0,1].includes(s.status))note='신규 생성 불가';
  if(isTomb&&tombEnabled===false&&[0,1].includes(s.status))note='서버 제한으로 미개방 상태 — 제릉 유지 신규 생성 불가';
  let total=0;
  const h={region:target,eligible:true,training:null,ambush:null};
  if(!note)outer:for(let day=0;day<=days;day++){
   if(day){s.checked=0;s.boost+=10;if(s.status===1)s.status=0;}
   const count=day===0?today:daily;
   for(let round=1;round<=count;round++){
    total++;
    const before=s.status,point={day,date:dateAt(base,day),round,total};
    let a;try{a=act(s,h,NATIVE_ORDER,oil);}catch(e){note=e.message;break outer;}
    if(before===0&&(s.status===2||s.status===5)){
     if(isTomb&&s.status===2){note='서버 제한 가정 — 일반 보물 생성, 제릉 유지 지급 불가';break outer;}
     pending={generation:point,item:s.status===5?NAMES[5]:null,conditional:isTomb&&tombEnabled===null};
    }
    if(a.item){
     rows.push({...pending,item:a.item,payout:point});
     pending=null;
     // Assumed completion, not merely acquisition: the next generation may
     // start after 05:00, while the regional RNG keeps moving today.
     s.status=1;s.mode=null;s.generated=false;
     if(isTomb&&tombEnabled===false){note='기존 유지 지급 예측 완료 · 서버 제한으로 신규 생성 불가';break outer;}
    }
    if(a.warning){note='임무 분기 이후 미확정';break outer;}
   }
  }
  if(pending&&!note)rows.push({...pending,payout:null});
  results[name]={rows,note:note||(!rows.length?'60일 이내 신규 보물 미예측':''),...(isTomb?{serverGate:'restricted',serverGateVerifiedOn:'2026-11-29',conditional:tombEnabled!==false,scenario:tombEnabled===false?'restricted':'allowed'}:{})};
 }
 return {base_date:base,days,today,daily,results};
}

root.SBJTreasureV7=Object.freeze({forecast,forecastRange,forecastSeries,loadSave,inspect});
})(window);
