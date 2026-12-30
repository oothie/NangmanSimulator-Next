(function(global){
'use strict';
function mount(host){
 if(host.eastseaFish)return host.eastseaFish;
 const root=host;
 root.innerHTML="<div class=\"notice warn\"><strong>해파리, 코끼리문어 어군만 묘시~술시 전 (게임 05:00~19:00 미만)에 낚시하세요.</strong><p>해파리·코끼리문어 표시가 사라진 일반 어군에서, 배가 온전하거나 경미하게 파손된 상태로 사용하세요. 그물을 미리 설치하세요.</p><p><strong>선박 메뉴에 들어갈 때마다 난수가 1회 진행됩니다.</strong> 조개를 줍기 위해 선박 메뉴를 열고 정선해도 난수가 바뀌므로, 예측 중에는 안내된 횟수 외에 선박 메뉴를 열지 마세요. 추가로 열었다면 게임을 재실행하고 난수를 다시 식별하세요.</p><p><strong>일반 어군은 좌표와 이동 순서에 관계없이 어종 판정 방식이 동일합니다.</strong> 실제 어군은 이동하기 편한 순서대로 낚아도 됩니다. 아래 예측표의 회차별 추가 메뉴 횟수와 건져내기 순서만 지켜주세요.</p></div>\n<div class=\"native-predict-layout fish-layout\"><div class=\"predict-col\"><section class=\"card\" id=\"ef-identifySection\"><h3>1. 선박 난수 식별</h3><p class=\"muted\">배가 준비된 상태에서 게임을 완전히 종료 후 재실행하세요. 재실행 시각을 기록하고 선박 메뉴를 열어 대사를 읽은 다음 매번 ‘떠나기’를 누릅니다. 게임을 백그라운드로 전환하거나 다른 행동을 한 경우 다시 확인하세요.</p>\n<div class=\"row\"><label style=\"flex:2\">재실행 시각 (한국 시간)<input id=\"ef-time\" type=\"datetime-local\" step=\"1\"></label><button id=\"ef-now\" class=\"btn primary\" type=\"button\">지금 기록</button></div><details><summary>탐색 설정</summary><div class=\"row\"><label>시각 오차 (초)<input type=\"number\" min=\"0\" max=\"3600\" id=\"ef-radius\" value=\"60\"></label><label>최대 선행 호출<input type=\"number\" min=\"0\" max=\"4096\" id=\"ef-skip\" value=\"128\"></label></div></details><div class=\"dialogues\" id=\"ef-obsButtons\"></div>\n<label>대사 순서<input id=\"ef-obs\" inputmode=\"numeric\" placeholder=\"예: 1234553214\" maxlength=\"64\"></label><div class=\"actions\"><button id=\"ef-undo\" class=\"btn\" type=\"button\">한 번 취소</button><button id=\"ef-clear\" class=\"btn\" type=\"button\">대사 초기화</button></div><div id=\"ef-identifyStatus\" class=\"status\" role=\"status\">대사 입력 즉시 자동 탐색 · 후보 1개가 되면 추가 2회 확인</div>\n</section>\n<section class=\"card\" id=\"ef-planSection\" hidden><h3>2. 어군 예측</h3>\n<div class=\"actions\"><button id=\"ef-eight\" class=\"btn primary\" type=\"button\">8곳 (미끼 40개)</button><button id=\"ef-all\" class=\"btn\" type=\"button\">전체 28곳</button><label>낚시할 어군 수<input id=\"ef-count\" type=\"number\" min=\"1\" max=\"28\" value=\"8\"></label></div>\n<div class=\"row\" style=\"margin-top:12px\"><label>난수 변경 방식<select id=\"ef-mode\"><option value=\"spread\">어군마다 변경 (최대 수량)</option><option value=\"single\">처음에만 변경</option></select></label><label>어군별 추가 메뉴 상한<select id=\"ef-perCap\"><option value=\"5\">5회</option><option value=\"10\" selected>10회</option><option value=\"20\">20회</option><option value=\"50\">50회</option><option value=\"unlimited\">제한 없음</option></select></label><label>추가 메뉴 총 상한<input id=\"ef-cap\" type=\"number\" min=\"0\" max=\"10000\" value=\"1000\"></label><button id=\"ef-calculate\" class=\"btn primary\" type=\"button\">예측</button></div><div id=\"ef-planStatus\" class=\"status\"></div>\n<div id=\"ef-results\" hidden><div class=\"stats\"><div class=\"stat\"><strong id=\"ef-before\">—</strong><span>변경 전 구이덕</span></div><div class=\"stat\"><strong id=\"ef-after\">—</strong><span>선택한 예상량</span></div><div class=\"stat\"><strong id=\"ef-shift\">—</strong><span>추가 메뉴 총 횟수</span></div></div>\n<label>획득 목표별 최소 추가 메뉴 횟수<select id=\"ef-target\"></select></label><p id=\"ef-planDetail\" class=\"muted\"></p>\n<h4>어군별 예측</h4><p class=\"muted\">회차를 누르면 예상 대사 번호가 펼쳐집니다.</p><table class=\"module-table\"><thead><tr><th>회차</th><th>추가 메뉴</th><th>구이덕</th></tr></thead><tbody id=\"ef-schoolTable\"></tbody></table></div></section>\n</div></div>";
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
let state=null,candidate=null,candidateSeq='',verifyDigits='',planned=null,busy=false,epoch=0;
function label(n){return n+' · '+LABELS[n-1];}
function status(id,msg,kind=''){const e=$(id);e.textContent=msg;e.className='status'+(kind?' '+kind:'');}
function show(id,v){$(id).hidden=!v;}
function timeNow(){return new Date(Date.now()+9*3600000).toISOString().slice(0,19);}
function makeButtons(id,cb){const root=$(id);root.replaceChildren();for(let n=1;n<=5;n++){const b=document.createElement('button'),a=document.createElement('b'),t=document.createElement('span');b.type='button';b.className='btn';a.textContent=n;t.textContent=LABELS[n-1];b.append(a,t);b.onclick=()=>cb(n);root.append(b);}}
function lockIdentify(v){for(const id of ['time','radius','skip','obs','undo','clear'])$(id).disabled=v;for(const b of $('obsButtons').querySelectorAll('button'))b.disabled=v;}
function hidePlan(){planned=null;show('results',false);}
function restart(){epoch++;busy=false;state=null;candidate=null;candidateSeq='';verifyDigits='';hidePlan();show('planSection',false);lockIdentify(false);$('obs').value='';$('time').value=timeNow();status('identifyStatus','게임을 완전히 종료 후 재실행하고 시각과 대사를 입력하세요.');}
function queueLocate(){
 if(state)return;
 const localEpoch=++epoch;busy=false;candidate=null;candidateSeq='';verifyDigits='';
 const seq=$('obs').value.trim();
 if(!seq){status('identifyStatus','대사를 입력하면 자동 탐색합니다.');return;}
 if(!/^[1-5]{1,64}$/.test(seq)){status('identifyStatus','관측 범위를 확인하세요.','warn');return;}
 busy=true;status('identifyStatus','탐색 중…');
 setTimeout(()=>{if(localEpoch!==epoch)return;try{
  const t=Date.parse($('time').value+'+09:00')/1000;if(!Number.isSafeInteger(t))throw Error('재실행 시각을 입력하세요.');
  const arr=E.locateBoat(t,+$('radius').value,+$('skip').value,seq);
  if(arr.length!==1){status('identifyStatus',arr.length?'관측 '+seq.length+'회 · 후보 '+arr.length+'개. 연속 대사를 더 입력하세요.':'후보 없음. 재실행 시각·대사·탐색 범위를 확인하세요.','warn');return;}
  candidate=arr[0];candidateSeq=seq;verifyPrompt();
 }catch(e){status('identifyStatus',e.message,'warn');}finally{if(localEpoch===epoch)busy=false;}},0);
}
function verifyPrompt(){status('identifyStatus','후보 1개 · 추가 검증 '+verifyDigits.length+'/2 일치 · 다음 예상: '+label(Number(candidate.next[verifyDigits.length]))+' · 위 대사 버튼으로 입력하세요.','ok');}
function verify(n){
 if(!candidate||busy||verifyDigits.length>=2)return;
 const expected=Number(candidate.next[verifyDigits.length]);$('obs').value=candidateSeq+verifyDigits+n;
 if(n!==expected){queueLocate();return;}
 verifyDigits+=n;if(verifyDigits.length<2){verifyPrompt();return;}
 state=E.advance(candidate,2);candidate=null;verifyDigits='';lockIdentify(true);status('identifyStatus','난수 식별 및 추가 2회 확인 완료. 마지막 메뉴를 닫고 진행하세요.','ok');show('planSection',true);calculate();
}
function inputChanged(){
 if(state)return;const raw=$('obs').value;
 if(candidate&&!busy){
  const prefix=candidateSeq+verifyDigits;
  if(raw===prefix)return;
  if(raw.startsWith(prefix)&&raw.length-prefix.length<=2-verifyDigits.length){
   for(const d of raw.slice(prefix.length)){
    if(!candidate||busy){$('obs').value=raw;queueLocate();return;}verify(+d);
   }
   return;
  }
 }
 queueLocate();
}
function observationClick(n){if(state)return;if(candidate&&!busy){verify(n);return;}$('obs').value=($('obs').value+n).slice(0,64);queueLocate();}
function calculate(){if(!state||busy)return;try{
 const n=Number($('count').value);if(!Number.isInteger(n)||n<1||n>E.school.all.length)throw Error('어군 수는 1~'+E.school.all.length+'곳으로 입력하세요.');
 const cap=+$('cap').value,mode=$('mode').value||'spread',limit=$('perCap').value||'10',perCap=limit==='unlimited'?10000:Number(limit);
 planned=E.optimize(state,E.school.all.slice(0,n),{cap,mode,perCap});$('target').replaceChildren();
 for(const f of planned.goals){const o=document.createElement('option');o.value=String(f.goal);o.textContent='구이덕 '+f.goal+'마리 이상 · 최소 추가 '+f.extra+'회'+(f.total>f.goal?' (실제 예상 '+f.total+'마리)':'');$('target').append(o);}
 $('target').value=String(planned.best.total);show('results',true);status('planStatus','탐색 완료 · '+n+'곳, 미끼 '+n*5+'개 · 최대 '+planned.best.total+'마리','ok');choose();
 }catch(e){hidePlan();status('planStatus',e.message,'warn');}}
function choose(){
 if(!planned)return;const f=planned.goals.find(x=>String(x.goal)===$('target').value);if(!f)return;const chosen=planned.select(f.extra);
 $('before').textContent=planned.baseline.total+'마리';$('after').textContent=chosen.total+'마리';$('shift').textContent=chosen.totalExtra+'회';$('planDetail').textContent='선택 목표에 필요한 최소 추가 대사 수 · '+(planned.mode==='single'?'처음에만 변경':'어군마다 분산 변경 · 한 어군 최대 '+Math.max(...chosen.steps.map(s=>s.extra))+'회')+' · 건져내기용 메뉴 1회는 별도입니다.';
 const root=$('schoolTable');root.replaceChildren();
 for(const [i,row] of chosen.steps.entries()){
  const tr=document.createElement('tr'),head=document.createElement('td'),b=document.createElement('button'),detail=document.createElement('tr'),cell=document.createElement('td');
  b.type='button';b.className='btn';b.textContent=(i+1)+'번';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','ef-step-'+(i+1));head.append(b);tr.append(head);
  for(const v of [row.extra+'회',row.counts['3093']+'마리']){const td=document.createElement('td');td.textContent=v;tr.append(td);}
  cell.colSpan=3;cell.style.whiteSpace='normal';cell.style.overflowWrap='anywhere';const extra=document.createElement('div'),last=document.createElement('div');extra.textContent='추가 메뉴 대사 ('+row.extra+'회): '+(row.extraLabels?row.extraLabels.split('').join(' → '):'없음');last.textContent='건져내기 메뉴 대사: '+row.menu;extra.style.marginBottom='6px';cell.append(extra,last);detail.append(cell);detail.id='ef-step-'+(i+1);detail.hidden=true;
  const toggle=()=>{detail.hidden=!detail.hidden;b.setAttribute('aria-expanded',String(!detail.hidden));};b.onclick=e=>{e.stopPropagation();toggle();};tr.onclick=toggle;tr.style.cursor='pointer';root.append(tr,detail);
 }
}
$('time').value=timeNow();$('mode').value='spread';$('perCap').value='10';$('count').value='8';
$('now').onclick=restart;for(const id of ['time','radius','skip'])$(id).onchange=queueLocate;
$('obs').oninput=()=>{$('obs').value=$('obs').value.replace(/[^1-5]/g,'').slice(0,64);inputChanged();};$('undo').onclick=()=>{$('obs').value=$('obs').value.slice(0,-1);queueLocate();};$('clear').onclick=()=>{$('obs').value='';queueLocate();};makeButtons('obsButtons',observationClick);
$('eight').onclick=()=>{$('count').value='8';calculate();};$('all').onclick=()=>{$('count').value=String(E.school.all.length);calculate();};
function settingsChanged(){$('perCap').disabled=$('mode').value==='single';calculate();}
for(const id of ['count','cap','mode','perCap'])$(id).onchange=settingsChanged;
$('calculate').onclick=calculate;$('target').onchange=choose;
const controller=Object.freeze({});host.eastseaFish=controller;return controller;
}
global.NangmanEastseaFish=Object.freeze({mount});
})(window);
