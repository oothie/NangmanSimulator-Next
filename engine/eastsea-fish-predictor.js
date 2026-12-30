(function(global){
'use strict';
function mount(host){
 if(host.eastseaFish)return host.eastseaFish;
 const root=host;
 root.innerHTML="<div class=\"notice warn\"><strong>해파리, 코끼리문어 어군만 묘시~술시 전 (게임 05:00~19:00 미만)에 낚시하세요.</strong><p>해파리·코끼리문어 표시가 사라진 일반 어군에서, 배가 온전하거나 경미하게 파손된 상태로 사용하세요. 그물을 미리 설치하세요.</p><p><strong>선박 메뉴에 들어갈 때마다 난수가 1회 진행됩니다.</strong> 조개를 줍기 위해 선박 메뉴를 열고 정선해도 난수가 바뀌므로, 예측 중에는 안내된 횟수 외에 선박 메뉴를 열지 마세요. 추가로 열었다면 낚시 전에 난수를 재동기화하세요.</p><p><strong>일반 어군은 좌표와 이동 순서에 관계없이 어종 판정 방식이 동일합니다.</strong> 편한 항로에 맞춰 낚시할 좌표와 순서를 재배치해도 됩니다. 단, 예측된 회차별 추가 메뉴 횟수와 낚시 순서는 지켜야 합니다.</p></div>\n<div class=\"native-predict-layout fish-layout\"><div class=\"predict-col\"><section class=\"card\" id=\"ef-identifySection\"><h3>1. 선박 난수 식별</h3><p class=\"muted\">배가 준비된 상태에서 게임을 완전히 종료 후 재실행하세요. 재실행 시각을 기록하고 선박 메뉴를 열어 대사를 읽은 다음 매번 ‘떠나기’를 누릅니다. 게임을 백그라운드로 전환하거나 다른 행동을 한 경우 다시 확인하세요.</p>\n<div class=\"row\"><label style=\"flex:2\">재실행 시각 (한국 시간)<input id=\"ef-time\" type=\"datetime-local\" step=\"1\"></label><button id=\"ef-now\" class=\"btn primary\" type=\"button\">지금 기록</button></div><details><summary>탐색 설정</summary><div class=\"row\"><label>시각 오차 (초)<input type=\"number\" min=\"0\" max=\"3600\" id=\"ef-radius\" value=\"60\"></label><label>최대 선행 호출<input type=\"number\" min=\"0\" max=\"4096\" id=\"ef-skip\" value=\"128\"></label></div></details><div class=\"dialogues\" id=\"ef-obsButtons\"></div>\n<label>대사 순서<input id=\"ef-obs\" inputmode=\"numeric\" placeholder=\"예: 1234553214\" maxlength=\"64\"></label><div class=\"actions\"><button id=\"ef-undo\" class=\"btn\" type=\"button\">한 번 취소</button><button id=\"ef-clear\" class=\"btn\" type=\"button\">대사 초기화</button></div><div id=\"ef-identifyStatus\" class=\"status\" role=\"status\">대사 입력 즉시 자동 탐색 · 후보 1개가 되면 추가 2회 확인</div>\n</section>\n<section class=\"card\" id=\"ef-recoverSection\" hidden><h3>난수 재동기화</h3><div id=\"ef-recoverReason\" class=\"status warn\"></div><p class=\"muted\">미끼를 추가로 사용하지 마세요. 열린 메뉴는 떠나기로 닫고, 새로 열어 대사를 추가합니다. 기존 난수에서 앞으로 진행한 후보를 찾습니다. 이미 획득한 어군은 그대로 유지됩니다.</p>\n<label>재동기화 대사<input id=\"ef-recoverObs\" inputmode=\"numeric\" maxlength=\"64\"></label><div class=\"dialogues\" id=\"ef-recoverButtons\"></div><div class=\"row\"><label>숨은 난수 소비 최대<input id=\"ef-recoverCap\" type=\"number\" value=\"512\" min=\"0\" max=\"4096\"></label><button id=\"ef-recoverRestart\" class=\"btn\" type=\"button\">재실행으로 식별</button></div><div id=\"ef-recoverStatus\" class=\"status\"></div></section>\n<section class=\"card\" id=\"ef-planSection\" hidden><h3>2. 어군 예측</h3>\n<p id=\"ef-dayStatus\"></p><div class=\"actions\"><button id=\"ef-eight\" class=\"btn primary\" type=\"button\">8곳 (미끼 40개)</button><button id=\"ef-eightTotal\" class=\"btn\" type=\"button\">이미 낚은 것 포함 8곳</button><button id=\"ef-all\" class=\"btn\" type=\"button\">남은 전체 (최대 28곳)</button><button id=\"ef-empty\" class=\"btn\" type=\"button\">선택 해제</button></div><details><summary>낚시할 좌표 및 순서 <span id=\"ef-routeSummary\"></span></summary><p class=\"muted\">어종 판정은 일반 어군에서 동일합니다. 실제 낚을 위치에 맞게 순서를 바꾸세요. 기본은 원본 등록 순서이며 최단 항로가 아닙니다.</p><div id=\"ef-route\" class=\"route\"></div></details>\n<div class=\"row\" style=\"margin-top:12px\"><label>난수 변경 방식<select id=\"ef-mode\"><option value=\"spread\">어군마다 변경 (최대 수량)</option><option value=\"single\">처음에만 변경</option></select></label><label>어군별 추가 메뉴 상한<select id=\"ef-perCap\"><option value=\"5\">5회</option><option value=\"10\" selected>10회</option><option value=\"20\">20회</option><option value=\"50\">50회</option><option value=\"unlimited\">제한 없음</option></select></label><label>추가 메뉴 총 상한<input id=\"ef-cap\" type=\"number\" min=\"0\" max=\"10000\" value=\"1000\"></label><button id=\"ef-calculate\" class=\"btn primary\" type=\"button\">예측</button></div><div id=\"ef-planStatus\" class=\"status\"></div>\n<div id=\"ef-results\" hidden><div class=\"stats\"><div class=\"stat\"><strong id=\"ef-before\">—</strong><span>변경 전 구이덕</span></div><div class=\"stat\"><strong id=\"ef-after\">—</strong><span>선택한 예상량</span></div><div class=\"stat\"><strong id=\"ef-shift\">—</strong><span>추가 메뉴 총 횟수</span></div></div>\n<label>획득 목표별 최소 추가 메뉴 횟수<select id=\"ef-target\"></select></label><p id=\"ef-planDetail\" class=\"muted\"></p>\n<h4>어군별 예측</h4><table class=\"module-table\"><thead><tr><th>어군</th><th>추가 메뉴</th><th>대사</th><th>구이덕</th></tr></thead><tbody id=\"ef-schoolTable\"></tbody></table><div class=\"actions\"><button id=\"ef-startPlan\" class=\"btn primary\" type=\"button\">실제 낚시 시작</button></div></div></section>\n<section id=\"ef-liveSection\" class=\"card\" hidden><h3>3. 실시간 낚시 검증</h3><div id=\"ef-liveProgress\" class=\"muted\"></div><div class=\"stepbox\"><div id=\"ef-liveCoord\" class=\"live-title\"></div><p id=\"ef-liveInstruction\"></p><p id=\"ef-liveExpected\" class=\"status\"></p><div class=\"dialogues\" id=\"ef-liveButtons\"></div>\n<div id=\"ef-bulkBox\" hidden><details><summary>추가 메뉴 일괄 확인</summary><p class=\"muted\">예정된 모든 남은 추가 메뉴를 실제로 열고 닫으세요. 직접 센 횟수와 마지막 4개 대사를 확인합니다. 중간 대사는 검사하지 않습니다.</p><div class=\"row\"><label>실제 추가 메뉴 수<input id=\"ef-bulkN\" type=\"number\" min=\"0\"></label><label>마지막 대사 최대 4개<input id=\"ef-bulkTail\" inputmode=\"numeric\" maxlength=\"4\"></label><button id=\"ef-bulkGo\" class=\"btn\" type=\"button\">확인</button></div></details><details><summary>예정 추가 대사 순서</summary><div class=\"sequence\" id=\"ef-liveSequence\"></div></details></div>\n<div id=\"ef-catchBox\" hidden><p class=\"muted\">현재 메뉴를 닫지 말고 ‘건져내기 → 미끼 뿌리기’를 선택합니다. 미끼 5개 사용 후 실제 증가량을 입력하세요.</p><div class=\"count-grid\"><label>준치<input type=\"number\" id=\"ef-fish3091\" min=\"0\" max=\"5\" value=\"0\"></label><label>가자미<input type=\"number\" id=\"ef-fish3092\" min=\"0\" max=\"5\" value=\"0\"></label><label>구이덕<input type=\"number\" id=\"ef-fish3093\" min=\"0\" max=\"5\" value=\"0\"></label><label>민어<input type=\"number\" id=\"ef-fish3095\" min=\"0\" max=\"5\" value=\"0\"></label></div><div class=\"actions\"><button id=\"ef-catchSave\" class=\"btn primary\" type=\"button\">실제 획득량 확인</button><button id=\"ef-catchCancel\" class=\"btn\" type=\"button\">미끼를 쓰지 못함</button></div><details><summary>미끼는 사용했으나 특수 어군·예외 발생</summary><label class=\"checks\"><input type=\"checkbox\" id=\"ef-exceptionConfirm\"> 미끼 5개 소비 및 일반 어획 아님을 확인</label><button id=\"ef-catchException\" class=\"btn\" type=\"button\">예외 소모 처리</button></details></div><div id=\"ef-liveStatus\" class=\"status\"></div></div>\n<div class=\"actions\"><button id=\"ef-liveDesync\" class=\"btn\" type=\"button\">다른 행동을 했거나 대사가 달라짐</button><button id=\"ef-livePause\" class=\"btn\" type=\"button\">계획 중단·재동기화</button></div></section>\n<section class=\"card\" id=\"ef-liveForecast\" hidden><h3>어군별 예측 (낚시 시작 시)</h3><p id=\"ef-forecastStatus\" class=\"muted\"></p><table class=\"module-table\"><thead><tr><th>어군</th><th>추가 메뉴</th><th>대사</th><th>구이덕</th><th>진행</th></tr></thead><tbody id=\"ef-liveForecastTable\"></tbody></table></section>\n</div><div class=\"predict-col\"><section class=\"card\"><h3>어군별 실측 내역</h3><table class=\"module-table\"><thead><tr><th>어군</th><th>예상 구이덕</th><th>실제 구이덕</th><th>검증</th></tr></thead><tbody id=\"ef-catchLog\"></tbody></table></section></div></div>";
'use strict';
// Independently implemented LuaJIT TW223. Runtime input only.
const MASK=(1n<<64n)-1n, FRAC=(1n<<52n)-1n, TWO52=2**52;
const K=[63n,58n,55n,47n], Q=[31n,19n,24n,21n], S=[18n,28n,7n,8n];
const CUT=K.map(k=>(MASK<<(64n-k))&MASK);
class RNG{
 constructor(seed){
  if(!Number.isSafeInteger(seed))throw Error('잘못된 시드.');
  let d=seed;const b=new DataView(new ArrayBuffer(8));this.z=[];
  for(let i=0;i<4;i++){d=d*Math.PI+Math.E;b.setFloat64(0,d,true);let u=b.getBigUint64(0,true),m=1n<<(64n-K[i]);if(u<m)u+=m;this.z.push(u);}
  for(let i=0;i<10;i++)this.raw();
 }
 raw(){let r=0n;for(let i=0;i<4;i++){const z=this.z[i];const v=((((z<<Q[i])&MASK)^z)>>(K[i]-S[i]))^(((z&CUT[i])<<S[i])&MASK);this.z[i]=v;r^=v;}return r;}
 next(){return Number(this.raw()&FRAC)/TWO52;}
 clone(){const r=Object.create(RNG.prototype);r.z=this.z.slice();return r;}
}
function pick(u,a,b){return a+Math.floor(u*(b-a+1))}

function seek(seed,skip){const r=new RNG(seed);for(let i=0;i<skip;i++)r.next();return r}

const FishEngine=(()=>{const school={
  "all": [
    "guiyun_1_28_15",
    "guiyun_1_7_1",
    "guiyun_1_2_14",
    "guiyun_1_27_35",
    "guiyun_1_35_28",
    "guiyun_1_42_28",
    "eastsea_2_22_22",
    "eastsea_2_15_14",
    "eastsea_2_3_22",
    "eastsea_2_4_21",
    "eastsea_3_16_24",
    "eastsea_3_14_18",
    "eastsea_4_4_8",
    "eastsea_4_14_18",
    "eastsea_4_12_9",
    "eastsea_4_11_9",
    "eastsea_6_28_19",
    "eastsea_6_7_6",
    "eastsea_6_26_17",
    "eastsea_6_26_18",
    "eastsea_7_8_22",
    "eastsea_11_2_2",
    "eastsea_11_4_11",
    "guiyun_4_7_19",
    "guiyun_4_10_13",
    "eastsea_6_24_18",
    "eastsea_6_22_11",
    "eastsea_6_21_27"
  ],
  "light": [
    "eastsea_6_24_18",
    "eastsea_6_22_11",
    "eastsea_6_21_27"
  ],
  "jelly": [
    "guiyun_1_35_28",
    "guiyun_1_42_28",
    "eastsea_2_3_22",
    "eastsea_2_4_21",
    "eastsea_4_12_9",
    "eastsea_4_11_9",
    "eastsea_6_26_17",
    "eastsea_6_26_18"
  ],
  "normalWeights": {
    "3091": 20,
    "3095": 20,
    "3093": 2,
    "3092": 20
  },
  "bait": 5,
  "rolls": 5
};
const valid = new Set(school.all);
const dialogue = u=>pick(u,0,1);
const RARE_STARTS=[1]; // Native LuaJIT table traversal restored from 60014.
function locate(t,radius,skip,seq){
 if (!Number.isSafeInteger(t)||!Number.isInteger(radius)||radius<0||radius>3600||!Number.isInteger(skip)||skip<0||skip>4096||typeof seq!=='string'||!/^[01]{1,64}$/.test(seq)||(radius*2+1)*(skip+seq.length+2)>3000000) throw Error('invalid observation');
 const out=[];
 for(let seed=t-radius;seed<=t+radius;seed++){
  const r=new RNG(seed);let s='';for(let i=0;i<skip+seq.length+2;i++) s+=dialogue(r.next());
  for(let offset=0;offset<=skip;offset++) if(s.slice(offset,offset+seq.length)===seq)out.push({seed,offset,observed:seq.length,next:s.slice(offset+seq.length,offset+seq.length+2)});
 }
 return out;
}
function routeKinds(route,{light=false,jelly=false}={}){
 if(!Array.isArray(route)||!route.length||route.length>28||new Set(route).size!==route.length||route.some(x=>!valid.has(x)))throw Error('invalid or duplicate schools');
 return route.map(()=> 'normal'); // Daylight only: 05:00 <= hour < 19:00.
}
function prepare(rng,draws){const out=Array.from({length:draws},()=>rng.next());return out;}
function evaluate(draws, offset, kinds, rareStart, gaps){
 let pos=offset;const per=[];
 for(let i=0;i<kinds.length;i++){
  pos+=gaps[i];let count=0;
  if(kinds[i]==='normal')for(let j=0;j<5;j++){const v=pick(draws[pos+j],1,62);if(v>=rareStart&&v<rareStart+2)count++;}
  per.push(count);pos+=5;
 }
 return {per,total:per.reduce((a,b)=>a+b,0)};
}
function search(state, route, {cap=1000,starts=RARE_STARTS,offsets=[0],special={},gaps=route.map(()=>0)}={}){
 const kinds=routeKinds(route,special);
 if(!Number.isInteger(cap)||cap<0||cap>200000||!starts.length||starts.some(x=>!RARE_STARTS.includes(x))||!offsets.length||offsets.some(x=>!Number.isInteger(x)||x<0||x>4096)||gaps.length!==route.length||gaps.some(x=>!Number.isInteger(x)||x<0||x>4096))throw Error('invalid route parameters');
 if(!Number.isInteger(state.observed)||state.observed<1||!Number.isInteger(state.offset)||state.offset<0)throw Error('invalid state');
 const rng=seek(state.seed,state.offset+state.observed);const draws=prepare(rng,cap+Math.max(...offsets)+5*kinds.length+gaps.reduce((a,b)=>a+b,0));
 const ranked=[];
 for(let shift=0;shift<=cap;shift++){
  const candidates=[];
  for(const o of offsets)for(const start of starts)candidates.push({offset:o,start,...evaluate(draws,shift+o,kinds,start,gaps)});
  const min=Math.min(...candidates.map(x=>x.total)),max=Math.max(...candidates.map(x=>x.total)),avg=candidates.reduce((a,b)=>a+b.total,0)/candidates.length;
  ranked.push({shift,min,max,avg,candidates});
 }
 const baseline=ranked[0];ranked.sort((a,b)=>b.min-a.min||b.avg-a.avg||a.shift-b.shift);
 const best=ranked[0];best.dialogues=draws.slice(0,best.shift).map(dialogue).join('');
 return {baseline,best,route,kinds,cap,starts,offsets};
}
const api={locate,routeKinds,search,evaluate,dialogue,RARE_STARTS,school};
// Infer order and transit consumption from ALL four inventory deltas (not just rare hits).
function permutations(xs){if(!xs.length)return [[]];return xs.flatMap((x,i)=>permutations(xs.filter((_,j)=>j!==i)).map(t=>[x,...t]));}
const FISH_IDS=Object.keys(school.normalWeights), ORDERS=[['3093','3092','3091','3095']];
function fishAt(u,order){let v=pick(u,1,62);for(const id of order){v-=school.normalWeights[id];if(v<=0)return id;}throw Error('bad weights');}
function calibrate(state,counts,{offsets=Array.from({length:21},(_,i)=>i),gap=0}={}){
 if(!Array.isArray(counts)||!counts.length||counts.some(row=>Object.keys(row).some(id=>!FISH_IDS.includes(id))||FISH_IDS.some(id=>!Number.isInteger(row[id]??0)||(row[id]??0)<0)||Object.values(row).reduce((a,b)=>a+b,0)!==5))throw Error('each ordinary school requires exactly five fish counts');
 const r=seek(state.seed,state.offset+state.observed),draws=prepare(r,Math.max(...offsets)+counts.length*5+(counts.length-1)*gap),out=[];
 for(const offset of offsets)for(const order of ORDERS){let pos=offset,ok=true;
  for(const obs of counts){const cnt={};for(let j=0;j<5;j++){const id=fishAt(draws[pos+j],order);cnt[id]=(cnt[id]??0)+1;}
   if(FISH_IDS.some(id=>(cnt[id]??0)!==(obs[id]??0))){ok=false;break;}pos+=5+gap;
  }
  if(ok){let start=1;for(const id of order){if(id==='3093')break;start+=school.normalWeights[id];}out.push({offset,order,rareStart:start});}
 }
 return out;
}
api.calibrate=calibrate;api.fishAt=fishAt;api.ORDERS=ORDERS;
// Boat menu: the displayed line ID 1..5 corresponds to roll weight 1001..1005.
// Native LuaJIT pairs() order, normal and slightly damaged boat.
const BOAT_ORDERS=[[2,1,4,5,3]].map(order=>{
 let sum=0;return {order,ends:order.map(id=>sum+=1000+id)};
});
function boatLabel(v,p){for(let j=0;j<5;j++)if(v<=p.ends[j])return p.order[j];throw Error('boat range');}
function locateBoat(t,radius,skip,seq){
 if(!Number.isSafeInteger(t)||!Number.isInteger(radius)||radius<0||radius>3600||!Number.isInteger(skip)||skip<0||skip>4096||typeof seq!=='string'||!/^[1-5]{1,64}$/.test(seq)||(radius*2+1)*(skip+seq.length+2)>3000000)throw Error('invalid boat observations');
 const obs=Array.from(seq,Number),out=[];
 for(let seed=t-radius;seed<=t+radius;seed++){
  const rng=new RNG(seed),v=Array.from({length:skip+obs.length+2},()=>pick(rng.next(),1,5015));
  for(let j=0;j<=skip;j++)for(const p of BOAT_ORDERS){let i=0;while(i<obs.length&&boatLabel(v[j+i],p)===obs[i])i++;
   if(i===obs.length)out.push({seed,offset:j,observed:obs.length,order:p.order,next:''+boatLabel(v[j+i],p)+boatLabel(v[j+i+1],p)});
  }
 }
 return out;
}
api.BOAT_ORDERS=BOAT_ORDERS;api.locateBoat=locateBoat;api.boatLabel=boatLabel;
// Installed net route: opening the boat menu once per group consumes a separate roll.
// Begin with the last observed menu DISMISSED. The next open + net always consumes 1+5.
function planBoat(state,route,{cap=1000,starts=RARE_STARTS,special={}}={}){
 const order=BOAT_ORDERS.find(p=>String(p.order)===String(state.order));if(!order)throw Error('boat label order mismatch');
 const r=search(state,route,{cap,starts,offsets:[0],special,gaps:route.map(()=>1)});
 const rng=seek(state.seed,state.offset+state.observed),menus=[];
 for(let i=0;i<r.best.shift;i++)menus.push(boatLabel(pick(rng.next(),1,5015),order));
 r.best.dialogues=menus.join('');
 r.schoolChecks=route.map((coord,i)=>{const label=boatLabel(pick(rng.next(),1,5015),order);for(let j=0;j<5;j++)rng.next();return {coord,label,possible:r.best.candidates.map(c=>c.per[i])};});
 return r;
}
api.planBoat=planBoat;
// Daylight net independent planner: optimize either one initial shift or total distributed shifts.
const FISH_ORDER=['3093','3092','3091','3095'];
const CURSOR=s=>s.offset+s.observed;
const BOAT=BOAT_ORDERS[0];
function countFish(values){const out={'3091':0,'3092':0,'3093':0,'3095':0};for(const v of values){const id=v<=2?'3093':v<=22?'3092':v<=42?'3091':'3095';out[id]++;}return out;}
function catchAt(draws,pos){
 const menu=boatLabel(pick(draws[pos],1,5015),BOAT),values=draws.slice(pos+1,pos+6).map(u=>pick(u,1,62));
 if(values.length!==5)throw Error('어획 판정 범위 부족');
 return {menu,values,counts:countFish(values)};
}
function optimize(state,route,{cap=1000,mode='spread',perCap=10}={}){
 routeKinds(route);
 if(!Number.isInteger(cap)||cap<0||cap>10000||!['single','spread'].includes(mode)||!Number.isSafeInteger(CURSOR(state))||CURSOR(state)<0)throw Error('탐색 설정 오류');
 const n=route.length,requestedCap=cap;
 if(mode==='spread'&&(!Number.isInteger(perCap)||perCap<0||perCap>10000))throw Error('어군당 추가 대사 상한 오류');
 const limit=mode==='spread'?Math.min(cap,perCap):cap;
 if(mode==='spread')cap=Math.min(cap,n*limit);
 const r=seek(state.seed,CURSOR(state)),draws=prepare(r,cap+n*6);
 const labels=draws.map(u=>boatLabel(pick(u,1,5015),BOAT));
 const rare=new Uint8Array(draws.length);
 for(let i=0;i<rare.length;i++)rare[i]=pick(draws[i],1,62)<=2;
 const prefix=new Int32Array(rare.length+1);for(let i=0;i<rare.length;i++)prefix[i+1]=prefix[i]+rare[i];
 const val=(i,s)=>prefix[6*i+s+6]-prefix[6*i+s+1];
 let final=new Int16Array(cap+1),parents=[];
 if(mode==='single'){
  for(let s=0;s<=cap;s++)for(let i=0;i<n;i++)final[s]+=val(i,s);
 }else{
  let prev=new Int16Array(cap+1);prev.fill(-32768);prev[0]=0;
  for(let i=0;i<n;i++){
   const cur=new Int16Array(cap+1),parent=new Int32Array(cap+1),deque=new Int32Array(cap+1);cur.fill(-32768);parent.fill(-1);let head=0,tail=0;
   // Exact cumulative shift s; one school may add at most limit. Sliding-window maximum.
   for(let s=0;s<=cap;s++){
    while(head<tail&&deque[head]<s-limit)head++;
    if(prev[s]!==-32768){
     while(head<tail&&prev[deque[tail-1]]<=prev[s])tail--;
     deque[tail++]=s;
    }
    if(head<tail){const arg=deque[head];cur[s]=prev[arg]+val(i,s);parent[s]=arg;}
   }
   parents.push(parent);prev=cur;
  }
  final=prev;
 }
 function trace(s){
  if(!Number.isInteger(s)||s<0||s>cap||final[s]===-32768)throw Error('선택한 경로가 탐색 범위를 벗어났습니다.');
  const totalExtra=s,by=new Array(n).fill(0);
  if(mode==='single')by[0]=s;else for(let i=n-1;i>=0;i--){const prev=parents[i][s];by[i]=s-prev;s=prev;}
  let pos=0,total=0;const steps=route.map((coord,i)=>{const extra=by[i],extraLabels=labels.slice(pos,pos+extra).join('');pos+=extra;const c=catchAt(draws,pos);const step={coord,extra,extraLabels,menu:c.menu,values:c.values,counts:c.counts,start:CURSOR(state)+pos,end:CURSOR(state)+pos+6};pos+=6;total+=c.counts['3093'];return step;});
  return {total,totalExtra,steps,consumed:pos};
 }
 const frontier=[];let high=-1;
 for(let s=0;s<=cap;s++)if(final[s]>high){high=final[s];frontier.push({total:high,extra:s});}
 const best=trace(frontier.at(-1).extra),goals=[];
 for(let goal=0;goal<=best.total;goal++){const fit=frontier.find(x=>x.total>=goal);goals.push({goal,total:fit.total,extra:fit.extra});}
 return {mode,cap,requestedCap,perCap:limit,baseline:trace(0),best,frontier,goals,select:trace};
}
// Reacquire same TW223 stream after untracked draws. Only forward candidates are possible.
function recover(state,seq,cap=512){
 if(typeof seq!=='string'||!/^[1-5]{1,64}$/.test(seq)||!Number.isInteger(cap)||cap<0||cap>4096)throw Error('재동기화 입력 오류');
 const r=seek(state.seed,CURSOR(state)),labels=prepare(r,cap+seq.length+2).map(u=>boatLabel(pick(u,1,5015),BOAT)).join(''),out=[];
 for(let i=0;i<=cap;i++)if(labels.slice(i,i+seq.length)===seq)out.push({seed:state.seed,offset:CURSOR(state)+i,observed:seq.length,order:BOAT.order,next:labels.slice(i+seq.length,i+seq.length+2),hidden:i});
 return out;
}
function nextMenu(state){return boatLabel(pick(seek(state.seed,CURSOR(state)).next(),1,5015),BOAT);}
function advance(state,n){if(!Number.isInteger(n)||n<0)throw Error('난수 진행값 오류');return {...state,observed:state.observed+n};}
api.optimize=optimize;api.recover=recover;api.nextMenu=nextMenu;api.advance=advance;api.countFish=countFish;api.catchAt=catchAt;

return api;})();

'use strict';
const $=id=>root.querySelector('#ef-'+id),E=FishEngine;
const LABELS=['외로이 항해','갈매기 떼','겹겹의 파도','주인의 부름','바닷바람'];
const MAPS={guiyun_1:'귀운도',guiyun_4:'정사도',eastsea_2:'해경주',eastsea_3:'무명섬',eastsea_4:'서협도',eastsea_6:'완연도',eastsea_7:'설섬',eastsea_11:'동해'};
const IDS=['3091','3092','3093','3095'],names=['준치','가자미','구이덕','민어'];
let state=null,candidate=null,verifyDigits='',candidateSeq='',verifyMode='initial',recoveryBase=null,route=[],planned=null,chosen=null,live=null,records=[],history=[],knownUsed=new Set(),busy=false,epoch=0;
function label(n){return n+' · '+LABELS[n-1];}
function name(coord){const a=coord.split('_'),y=a.pop(),x=a.pop(),map=a.join('_');return (MAPS[map]||map)+' ('+x+', '+y+')';}
function status(id,msg,kind=''){const e=$(id);e.textContent=msg;e.className='status'+(kind?' '+kind:'');}
function show(id,v){$(id).hidden=!v;}
function timeNow(){return new Date(Date.now()+9*3600000).toISOString().slice(0,19);}
function log(action,obj={}){history.push({action,at:new Date().toISOString(),...obj});}
function makeButtons(id,cb){const root=$(id);root.replaceChildren();for(let n=1;n<=5;n++){const b=document.createElement('button'),a=document.createElement('b'),t=document.createElement('span');b.type='button';b.className='btn';a.textContent=n;t.textContent=LABELS[n-1];b.append(a,t);b.onclick=()=>cb(n);root.append(b);}}
function clean(id){$(id).value=$(id).value.replace(/[^1-5]/g,'').slice(0,64);}
function setInput(id,n){$(id).value=($(id).value+n).slice(0,64);}
function remaining(){return E.school.all.filter(x=>!knownUsed.has(x));}
function currentIndex(s=state){return s.offset+s.observed;}
function hidePlan(){planned=null;chosen=null;show('results',false);}
function lockIdentify(v){for(const id of ['time','radius','skip','obs','undo','clear'])$(id).disabled=v;for(const b of $('obsButtons').querySelectorAll('button'))b.disabled=v;}
function resetIdentification(reason='대사 입력 즉시 자동 탐색 · 후보 1개가 되면 추가 2회 확인') {
 epoch++;busy=false;state=null;candidate=null;verifyDigits='';verifyMode='initial';recoveryBase=null;live=null;hidePlan();show('identifySection',true);show('recoverSection',false);show('planSection',false);show('liveSection',false);show('liveForecast',false);lockIdentify(false);status('identifyStatus',reason);
}
function restart(){if(live?.phase==='catch'){status('liveStatus','이미 미끼를 사용했다면 획득량을 입력해야 합니다. 사용하지 않았으면 “미끼를 쓰지 못함”을 선택하세요.','warn');return;}log('restart-request');resetIdentification('게임을 완전히 종료 후 재실행하고 새 시각과 대사를 입력하세요. 이전 실측 기록은 유지됩니다.');$('obs').value='';$('time').value=timeNow();}
function queueLocate(mode='initial'){
 if(state||live)return;
 epoch++;busy=false;candidate=null;candidateSeq='';verifyDigits='';verifyMode=mode;
 const recovering=mode==='recover',id=recovering?'recoverObs':'obs',sid=recovering?'recoverStatus':'identifyStatus',n=$(id).value.length;
 if(!n){status(sid,'대사를 입력하면 자동 탐색합니다.');return;}
 beginLocate(mode);
}
function inputChanged(mode){
 if(state||live)return;
 const id=mode==='recover'?'recoverObs':'obs',raw=$(id).value;
 if(candidate&&!busy&&verifyMode===mode){
  const prefix=candidateSeq+verifyDigits;
  if(raw===prefix)return;
  if(raw.startsWith(prefix)&&raw.length-prefix.length<=2-verifyDigits.length){
   for(const d of raw.slice(prefix.length)){
    if(!candidate||busy){$(id).value=raw;queueLocate(mode);return;}
    verify(+d);
   }
   return;
  }
 }
 queueLocate(mode);
}
function observationClick(mode,n){
 if(state||live)return;
 if(candidate&&!busy&&verifyMode===mode){verify(n);return;}
 setInput(mode==='recover'?'recoverObs':'obs',n);queueLocate(mode);
}
function verifyPrompt(){const sid=verifyMode==='recover'?'recoverStatus':'identifyStatus';status(sid,'후보 1개 · 추가 검증 '+verifyDigits.length+'/2 일치 · 다음 예상: '+label(Number(candidate.next[verifyDigits.length]))+' · 위 대사 버튼으로 입력하세요.','ok');}
function beginLocate(mode){
 if(busy||live)return;const isRecovery=mode==='recover',seq=$(isRecovery?'recoverObs':'obs').value.trim(),outId=isRecovery?'recoverStatus':'identifyStatus';
 if(!/^[1-5]{1,64}$/.test(seq)){status(outId,'관측 범위를 확인하세요.','warn');return;}
 const localEpoch=++epoch;busy=true;candidate=null;verifyDigits='';verifyMode=mode;status(outId,'탐색 중…');
 setTimeout(()=>{try{if(localEpoch!==epoch)return;if($(isRecovery?'recoverObs':'obs').value.trim()!==seq){status(outId,'관측값이 변경되었습니다. 다시 식별하세요.','warn');return;}let arr;
 if(isRecovery){if(!recoveryBase)throw Error('재동기화 기준 없음');arr=E.recover(recoveryBase,seq,+$('recoverCap').value);}
 else{const t=Date.parse($('time').value+'+09:00')/1000;if(!Number.isSafeInteger(t))throw Error('재실행 시각을 입력하세요.');arr=E.locateBoat(t,+$('radius').value,+$('skip').value,seq);}
 log('locate',{mode,seq,time:mode==='initial'?$('time').value:null,radius:mode==='initial'?+$('radius').value:null,skip:mode==='initial'?+$('skip').value:null,recoveryCap:isRecovery?+$('recoverCap').value:null,candidates:arr.length,unique:arr.length===1?arr[0]:null});
 if(arr.length!==1){status(outId,arr.length?'관측 '+seq.length+'회 · 후보 '+arr.length+'개. 연속 대사를 더 입력하세요.':'후보 없음. '+(isRecovery?'범위를 늘리거나 게임 재실행으로 식별하세요.':'재실행 시각·대사·탐색 범위를 확인하세요.'),'warn');return;}
 candidate=arr[0];candidateSeq=seq;status(outId,'후보 1개 · 추가 대사 2회 확인','ok');verifyPrompt();
 }catch(e){status(outId,e.message,'warn');}finally{if(localEpoch===epoch){busy=false;}}},0);
}
function verify(n){if(!candidate||busy||verifyDigits.length>=2)return;const expected=Number(candidate.next[verifyDigits.length]),mode=verifyMode,id=mode==='recover'?'recoverObs':'obs';log('verify',{mode,expected,actual:n});
 $(id).value=candidateSeq+verifyDigits+n;
 if(n!==expected){queueLocate(mode);return;}
 verifyDigits+=n;if(verifyDigits.length<2){verifyPrompt();return;}
 state=E.advance(candidate,2);candidate=null;verifyDigits='';recoveryBase=null;show('recoverSection',false);lockIdentify(true);status('identifyStatus','난수 식별 및 추가 2회 확인 완료. 마지막 메뉴를 닫고 진행하세요.','ok');log('identified',{mode:verifyMode,state});
 show('planSection',true);route=route.filter(x=>!knownUsed.has(x));if(!route.length)route=remaining().slice(0,8);renderRoute();updateLog();status('planStatus','예측 범위와 변경 방식을 선택하세요.');calculate();
}
function invalidateChoice(){hidePlan();if(state)status('planStatus','변경된 조건으로 다시 계산하세요.');}
function routeChanged(){renderRoute();invalidateChoice();if(state&&!live&&route.length)calculate();}
function selectRoute(n){route=remaining().slice(0,n);routeChanged();}
function renderRoute(){
 const root=$('route');root.replaceChildren();
 for(const coord of [...route,...remaining().filter(x=>!route.includes(x))]){
  const i=route.indexOf(coord),el=document.createElement('label'),cb=document.createElement('input'),t=document.createElement('span');cb.type='checkbox';cb.checked=i>=0;cb.onchange=()=>{if(cb.checked)route.push(coord);else route=route.filter(x=>x!==coord);routeChanged();};t.className='route-name';t.textContent=(i>=0?(i+1)+'. ':'')+name(coord);el.append(cb,t);
  if(i>=0)for(const [txt,k] of [['↑',-1],['↓',1]]){const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=txt;b.disabled=i+k<0||i+k>=route.length;b.onclick=e=>{e.preventDefault();[route[i],route[i+k]]=[route[i+k],route[i]];routeChanged();};el.append(b);}root.append(el);
 }
 $('routeSummary').textContent=route.length+'곳 · 미끼 '+route.length*5+'개';
}
function updateLog(){
 const totals=Object.fromEntries(IDS.map(id=>[id,records.reduce((a,r)=>a+(r.counts?.[id]||0),0)]));
 $('all').textContent='남은 전체 ('+remaining().length+'곳)';
 $('dayStatus').textContent='현재 기록: '+records.length+'곳 / 남은 후보 '+remaining().length+'곳 / 구이덕 '+totals['3093']+'마리';
 $('catchLog').replaceChildren();for(const row of records){const tr=document.createElement('tr');for(const v of [name(row.coord),String(row.expected['3093']),String(row.counts?.['3093']??'미확인'),row.exception?'예외':row.match?'일치':'불일치']){const td=document.createElement('td');td.textContent=v;tr.append(td);}$('catchLog').append(tr);}
}
function calculate(){if(!state||live||busy)return;try{
 if(!route.length)throw Error('어군을 선택하세요.');const cap=+$('cap').value,mode=$('mode').value||'spread',limit=$('perCap').value||'10',perCap=limit==='unlimited'?10000:Number(limit);planned=E.optimize(state,route.slice(),{cap,mode,perCap});$('target').replaceChildren();for(const f of planned.goals){const o=document.createElement('option');o.value=String(f.goal);o.textContent='구이덕 '+f.goal+'마리 이상 · 최소 추가 '+f.extra+'회'+(f.total>f.goal?' (실제 예상 '+f.total+'마리)':'');$('target').append(o);}
 $('target').value=String(planned.best.total);show('liveForecast',false);show('results',true);status('planStatus','탐색 완료 · '+route.length+'곳, 미끼 '+route.length*5+'개 · 최대 '+planned.best.total+'마리','ok');choose();
 }catch(e){hidePlan();status('planStatus',e.message,'warn');}}
function choose(){if(!planned)return;const f=planned.goals.find(x=>String(x.goal)===$('target').value);if(!f)return;chosen=planned.select(f.extra);
 $('before').textContent=planned.baseline.total+'마리';$('after').textContent=chosen.total+'마리';$('shift').textContent=chosen.totalExtra+'회';$('planDetail').textContent='선택 목표에 필요한 최소 추가 대사 수 · '+(planned.mode==='single'?'처음에만 변경':'어군마다 분산 변경 · 한 어군 최대 '+Math.max(...chosen.steps.map(s=>s.extra))+'회')+' · 각 어군의 기본 메뉴 1회는 별도입니다.';
 const root=$('schoolTable');root.replaceChildren();for(const row of chosen.steps){const tr=document.createElement('tr');for(const v of [name(row.coord),row.extra+'회',label(row.menu),row.counts['3093']+'마리']){const td=document.createElement('td');td.textContent=v;tr.append(td);}root.append(tr);}
}
function renderLiveForecast(steps,at,phase='active'){
 const root=$('liveForecastTable');root.replaceChildren();
 $('forecastStatus').textContent=(phase==='stale'?'재동기화 전 예측 · 남은 수량은 유효하지 않을 수 있습니다.':phase==='complete'?'선택한 어군 검증 완료':'진행 중 · 최초 예측 유지')+' · '+steps.length+'곳 · 구이덕 '+steps.reduce((n,s)=>n+s.counts['3093'],0)+'마리';
 for(let i=0;i<steps.length;i++){const row=steps[i],rec=records.find(r=>r.coord===row.coord),tr=document.createElement('tr');const progress=rec?(rec.exception?'예외':rec.match?'일치':'불일치'):phase==='active'&&i===at?'진행 중':phase==='stale'?'미진행':'예정';for(const v of [name(row.coord),row.extra+'회',label(row.menu),row.counts['3093']+'마리',progress]){const td=document.createElement('td');td.textContent=v;tr.append(td);}root.append(tr);}
 show('liveForecast',true);
}
function startPlan(){if(!state||!chosen||live)return;const steps=chosen.steps;live={steps,at:0,done:0,phase:steps[0].extra?'shift':'menu',start:{...state},remainingCap:chosen.totalExtra};log('plan-start',{mode:planned.mode,total:chosen.total,extra:chosen.totalExtra,steps});show('planSection',false);show('liveSection',true);renderLiveForecast(steps,0);renderLive();}
function renderLive(){
 if(!live)return;const s=live.steps[live.at],shift=live.phase==='shift',menu=live.phase==='menu',catching=live.phase==='catch';
 $('liveProgress').textContent='어군 '+(live.at+1)+' / '+live.steps.length+' · 오늘 실측 '+records.length+'곳';
 $('liveCoord').textContent=name(s.coord);
 $('liveInstruction').textContent=shift?'선박 메뉴를 열고 실제 대사를 입력한 뒤 떠나기를 누르세요.':menu?'이 어군 위치에서 선박 메뉴를 열고 실제 대사를 입력하세요. 맞으면 열린 메뉴로 건져냅니다.':'일반 어군 미끼 5개 사용 후 네 어종 실제 증가량을 입력하세요.';
 $('liveExpected').textContent=shift?'추가 메뉴 '+live.done+'/'+s.extra+' · 다음: '+label(+s.extraLabels[live.done]):menu?'어군 메뉴 예상: '+label(s.menu):'메뉴 일치 · 예상 구이덕 '+s.counts['3093']+'마리';
 show('liveButtons',!catching);show('bulkBox',shift);show('catchBox',catching);
 if(shift){$('liveSequence').textContent=s.extraLabels.slice(live.done);$('bulkN').value='';$('bulkTail').value='';}
 if(catching){for(const id of IDS)$('fish'+id).value='0';$('exceptionConfirm').checked=false;}
 status('liveStatus',catching?'미끼를 쓰기 전에 게임 내 낮 시간·일반 어군을 반드시 확인하세요.':'실제 대사를 입력하면 난수 위치를 자동으로 갱신합니다.');
}
function recoverFrom(reason,base,first=''){
 log('desync',{reason,base,first});if(live)renderLiveForecast(live.steps,live.at,'stale');recoveryBase={...base};state=null;candidate=null;verifyDigits='';live=null;hidePlan();route=route.filter(x=>!knownUsed.has(x));
 show('liveSection',false);show('planSection',false);show('recoverSection',true);show('identifySection',false);$('recoverObs').value=first;$('recoverCap').value='512';status('recoverReason',reason,'warn');status('recoverStatus','대사를 입력하면 자동 탐색합니다.');if(first)queueLocate('recover');
}
function liveClick(n){
 if(!live||live.phase==='catch')return;
 const s=live.steps[live.at],expected=live.phase==='shift'?Number(s.extraLabels[live.done]):s.menu,before={...state};
 log('menu',{coord:s.coord,phase:live.phase,index:currentIndex(),expected,actual:n});
 if(n!==expected){recoverFrom('선박 대사 불일치. 이번 메뉴를 떠나기로 닫고 미끼를 사용하지 마세요.',before,String(n));return;}
 state=E.advance(state,1);
 if(live.phase==='shift'){live.done++;if(live.done===s.extra)live.phase='menu';}
 else live.phase='catch';
 renderLive();
}
function bulk(){
 if(!live||live.phase!=='shift')return;const s=live.steps[live.at],rest=s.extraLabels.slice(live.done),n=+$('bulkN').value,tail=$('bulkTail').value.trim();
 if(!Number.isInteger(n)||n!==rest.length||!tail||tail.length!==Math.min(4,rest.length)||!/^[1-5]+$/.test(tail)){status('liveStatus','실제 남은 추가 메뉴 전체 횟수와 마지막 '+Math.min(4,rest.length)+'개를 입력하세요.','warn');return;}
 log('bulk',{coord:s.coord,n,actualTail:tail,expectedTail:rest.slice(-4),index:currentIndex()});
 if(tail!==rest.slice(-4)){recoverFrom('추가 메뉴 일괄 확인 불일치. 새로 연 메뉴 대사로 재동기화하세요.',E.advance(state,n),'');return;}
 state=E.advance(state,n);live.done=s.extra;live.phase='menu';renderLive();
}
function recordCatch(){
 if(!live||live.phase!=='catch')return;const s=live.steps[live.at],counts={};
 for(const id of IDS){const e=$('fish'+id),v=+e.value;if(e.value===''||!Number.isInteger(v)||v<0||v>5){status('liveStatus','각 어종은 0~5 사이의 정수여야 합니다.','warn');return;}counts[id]=v;}
 if(Object.values(counts).reduce((a,b)=>a+b,0)!==5){status('liveStatus','일반 어군 네 어종 합계가 5개여야 합니다. 특수 어군이나 미끼 미사용이면 일반 어군으로 기록하지 마세요.','warn');return;}
 const match=IDS.every(id=>counts[id]===s.counts[id]);const rec={coord:s.coord,expected:s.counts,counts,match,menu:s.menu,draws:s.values,expectedIndex:s.start};records.push(rec);knownUsed.add(s.coord);route=route.filter(x=>x!==s.coord);state=E.advance(state,5);log('catch',rec);updateLog();
 if(!match){recoverFrom('어획 수량 불일치. 이번 어군은 소모 처리했습니다. 남은 미끼를 사용하기 전에 재동기화하세요.',state);return;}
 live.at++;
 if(live.at>=live.steps.length){renderLiveForecast(live.steps,live.at,'complete');live=null;hidePlan();show('liveSection',false);show('planSection',true);renderRoute();status('planStatus','선택한 어군 실측 완료. 모든 어종 수량이 일치했습니다.','ok');return;}
 live.done=0;live.phase=live.steps[live.at].extra?'shift':'menu';renderLiveForecast(live.steps,live.at);renderLive();status('liveStatus','직전 어군 네 어종 모두 일치. 다음 어군으로 이동하세요.','ok');
}
function manualDesync(){if(!live)return;if(live.phase==='catch'){status('liveStatus','미끼를 이미 사용했으면 획득량을 입력하세요. 사용하지 않았으면 “미끼를 쓰지 못함”을 선택하세요.','warn');return;}recoverFrom('사용자가 예측을 중단했습니다. 남은 어군은 유지합니다.',state);}
function cancelCatch(){if(!live||live.phase!=='catch')return;log('catch-cancel',{coord:live.steps[live.at].coord});recoverFrom('미끼를 쓰지 못한 것으로 기록했습니다. 이번 어군은 미획득으로 유지합니다. 열린 메뉴를 닫고 재동기화하세요.',state);}
function exceptionCatch(){if(!live||live.phase!=='catch')return;const s=live.steps[live.at];if(!$('exceptionConfirm').checked){status('liveStatus','미끼 5개가 실제 소비되었고 일반 어획이 아니었는지 확인란을 선택하세요.','warn');return;}const rec={coord:s.coord,expected:s.counts,counts:null,match:false,exception:true,menu:s.menu};records.push(rec);knownUsed.add(s.coord);route=route.filter(x=>x!==s.coord);log('catch-exception',rec);updateLog();recoverFrom('미끼 소모 예외로 기록했습니다. 실제 판정 횟수 미확인으로 현재 위치부터 재동기화합니다.',state);}
$('time').value=timeNow();$('mode').value='spread';$('perCap').value='10';
$('now').onclick=restart;for(const id of ['time','radius','skip'])$(id).onchange=()=>queueLocate('initial');
$('obs').oninput=()=>{clean('obs');inputChanged('initial');};$('undo').onclick=()=>{$('obs').value=$('obs').value.slice(0,-1);queueLocate('initial');};$('clear').onclick=()=>{$('obs').value='';queueLocate('initial');};makeButtons('obsButtons',n=>observationClick('initial',n));
$('recoverObs').oninput=()=>{clean('recoverObs');inputChanged('recover');};makeButtons('recoverButtons',n=>observationClick('recover',n));$('recoverCap').onchange=()=>queueLocate('recover');$('recoverRestart').onclick=restart;
$('eight').onclick=()=>selectRoute(8);$('eightTotal').onclick=()=>selectRoute(Math.max(0,8-records.length));$('all').onclick=()=>selectRoute(remaining().length);$('empty').onclick=()=>selectRoute(0);function settingsChanged(){$('perCap').disabled=$('mode').value==='single';invalidateChoice();if(state&&!live&&route.length)calculate();}
$('cap').onchange=settingsChanged;$('mode').onchange=settingsChanged;$('perCap').onchange=settingsChanged;$('calculate').onclick=calculate;$('target').onchange=choose;$('startPlan').onclick=startPlan;
makeButtons('liveButtons',liveClick);$('bulkGo').onclick=bulk;$('catchSave').onclick=recordCatch;$('catchCancel').onclick=cancelCatch;$('catchException').onclick=exceptionCatch;$('livePause').onclick=manualDesync;$('liveDesync').onclick=manualDesync;updateLog();

 const controller=Object.freeze({});host.eastseaFish=controller;return controller;
}
global.NangmanEastseaFish=Object.freeze({mount});
})(window);
