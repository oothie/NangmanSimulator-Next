(function(global){
'use strict';
function mount(host){
 if(host.eastseaFish)return host.eastseaFish;
 const root=host.shadowRoot||host.attachShadow({mode:'open'});
 root.innerHTML="<style>\n:host{color-scheme:light;--ink:#162f34;--muted:#587076;--accent:#006d77;--line:#d6e2df;--paper:#f3f7f6;--white:#fff;--warn:#865119}*{box-sizing:border-box}:host{display:block;margin:0;font:15px/1.55 system-ui,-apple-system,'Malgun Gothic',sans-serif;background:var(--paper);color:var(--ink)}main{max-width:900px;margin:auto;padding:22px 16px 48px}header{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin:6px 0 20px}h1{font-size:clamp(25px,5vw,36px);line-height:1.2;margin:0 0 8px;letter-spacing:-.06em}h2{font-size:19px;margin:0 0 10px;letter-spacing:-.04em}p{margin:6px 0}small,.muted{font-size:13px;color:var(--muted)}.section{background:var(--white);border:1px solid var(--line);padding:18px;border-radius:14px;margin:12px 0;box-shadow:0 2px 8px #153b3b08}.row{display:flex;gap:8px;flex-wrap:wrap;align-items:end}.row>*{min-width:0}label{display:grid;gap:4px;flex:1;min-width:115px;font-size:13px;font-weight:700}input,select,textarea,button{font:inherit}input,select,textarea{width:100%;min-width:0;border:1px solid #b8cbc9;background:#fff;border-radius:8px;padding:10px;color:var(--ink)}button{cursor:pointer;border:1px solid #b8cbc9;border-radius:9px;padding:10px 14px;background:#fff;color:var(--ink);font-weight:700}button:disabled{cursor:not-allowed;opacity:.45}button.primary{background:var(--accent);color:white;border-color:var(--accent)}button:hover:not(:disabled){filter:brightness(.97)}.dialogues{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin:12px 0}.dialogues button{padding:10px 4px;display:grid;gap:2px;line-height:1.25;font-size:13px;min-height:68px}.dialogues b{font-size:23px;font-weight:800;color:var(--accent)}.sequence{word-break:break-all;background:#eef6f4;border:1px solid #d8e8e4;border-radius:9px;padding:12px;margin:8px 0;font-variant-numeric:tabular-nums;letter-spacing:.12em}.status{padding:10px 12px;background:#edf5f4;border-radius:9px;white-space:pre-line;margin:9px 0}.warn{color:#784615;background:#fff2de}.ok{background:#e6f6ed;color:#165b42}.route{display:grid;gap:6px;margin-top:10px}.route label{display:flex;align-items:center;justify-content:space-between;gap:6px;font-weight:500;border:1px solid var(--line);border-radius:8px;padding:8px 10px}.route input{width:18px;height:18px;accent-color:var(--accent)}.route button{padding:5px 9px;font-size:12px}.route .route-name{flex:1}.checks{display:flex;gap:16px;flex-wrap:wrap;margin-top:8px}.checks label{display:flex;flex:0 1 auto;align-items:center;gap:6px}.checks input{width:18px;height:18px;accent-color:var(--accent)}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}.stat{background:#eef6f4;border-radius:10px;padding:12px}.stat strong{font-size:25px;display:block;letter-spacing:-.04em}.stat span{font-size:12px;color:var(--muted)}table{width:100%;border-collapse:collapse;font-size:13px}th,td{text-align:left;padding:9px 5px;border-bottom:1px solid var(--line);vertical-align:top}th{color:var(--muted);font-weight:600}.actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.pill{padding:5px 9px;background:#e5efed;border-radius:999px;color:var(--muted);font-size:12px;white-space:nowrap}.hidden,[hidden]{display:none!important}details{margin:10px 0}summary{cursor:pointer;font-weight:700}.count-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.count-grid label{min-width:0}.count-grid input{text-align:center}@media(max-width:480px){main{padding:16px 10px 40px}.section{padding:14px}.dialogues{grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}.dialogues button{font-size:11px;min-height:60px}.dialogues b{font-size:20px}.stats{gap:5px}.stat{padding:9px}.stat strong{font-size:21px}.row label{min-width:125px}header{flex-direction:column}.pill{align-self:flex-start}table{font-size:12px}} \n\n.stepbox{border:2px solid var(--accent);border-radius:11px;padding:12px;margin:12px 0}.sequence{max-height:160px;overflow:auto;white-space:pre-wrap}.mini{font-size:12px}.live-title{font-size:23px;font-weight:800;margin:2px 0}.num{font-variant-numeric:tabular-nums}.route input{flex-shrink:0}.dialogues button[disabled]{opacity:.45}.stat strong{overflow-wrap:anywhere}.muted{overflow-wrap:anywhere}\n:host{min-width:0;--paper:var(--nangman-paper,#f3f7f6)}:host([hidden]){display:none!important}main{padding:8px 0 24px}header{margin-bottom:12px}h1{font-size:23px}.sequence{max-height:none;overflow:visible}table{table-layout:fixed;overflow-wrap:anywhere}input,select,button{max-width:100%}\n:host-context([data-theme=ink]){color-scheme:dark;--ink:#e9e3d9;--muted:#aba59c;--accent:#76bb8c;--line:#44454d;--paper:#1d2027;--white:#252830;--warn:#e9bd83}:host-context([data-theme=ink]) input,:host-context([data-theme=ink]) select,:host-context([data-theme=ink]) button{background:var(--white);border-color:var(--line);color:var(--ink)}:host-context([data-theme=ink]) button.primary{background:#336f52;color:#fff}:host-context([data-theme=ink]) .status,:host-context([data-theme=ink]) .sequence,:host-context([data-theme=ink]) .stat{background:#27352e;border-color:var(--line)}:host-context([data-theme=ink]) .warn{background:#4a3825;color:#ffdcaa}:host-context([data-theme=ink]) .ok{background:#263f31;color:#b5e5c6}:host-context([data-theme=ink]) .pill{background:#27352e;color:var(--ink)}\n</style><main><header><div><h1>동해 구이덕 (테스트)</h1><div class=\"muted\">선박 메뉴로 난수를 찾고, 어군별 획득까지 확인합니다.</div></div></header>\n<div class=\"status warn\"><strong>묘시~술시 전 (게임 05:00~19:00 미만)만 낚시하세요.</strong><p>해파리·코끼리문어 표시가 사라진 일반 어군에서, 배가 온전하거나 경미하게 파손된 상태로 사용하세요. 그물을 미리 설치하세요.</p></div>\n<section class=\"section\" id=\"identifySection\"><h2>1. 선박 난수 식별</h2><p class=\"muted\">배가 준비된 상태에서 게임을 완전히 종료 후 재실행하세요. 재실행 시각을 기록하고 선박 메뉴를 열어 대사를 읽은 다음 매번 ‘떠나기’를 누릅니다. 게임을 백그라운드로 전환하거나 다른 행동을 한 경우 다시 확인하세요.</p>\n<div class=\"row\"><label style=\"flex:2\">재실행 시각 (한국 시간)<input id=\"time\" type=\"datetime-local\" step=\"1\"></label><button id=\"now\">현재 시각</button></div><details><summary>탐색 설정</summary><div class=\"row\"><label>시각 오차 (초)<input type=\"number\" min=\"0\" max=\"3600\" id=\"radius\" value=\"60\"></label><label>최대 선행 호출<input type=\"number\" min=\"0\" max=\"4096\" id=\"skip\" value=\"128\"></label></div></details><div class=\"dialogues\" id=\"obsButtons\"></div>\n<label>대사 순서<input id=\"obs\" inputmode=\"numeric\" placeholder=\"예: 1234553214\" maxlength=\"64\"></label><div class=\"actions\"><button id=\"undo\">한 번 취소</button><button id=\"clear\">대사 초기화</button><button id=\"locate\" class=\"primary\">난수 식별</button></div><div id=\"identifyStatus\" class=\"status\" role=\"status\">대사 10~12회 입력 후 식별을 권장합니다.</div>\n</section>\n<section class=\"section\" id=\"recoverSection\" hidden><h2>난수 재동기화</h2><div id=\"recoverReason\" class=\"status warn\"></div><p class=\"muted\">미끼를 추가로 사용하지 마세요. 열린 메뉴는 떠나기로 닫고, 새로 열어 대사를 추가합니다. 기존 난수에서 앞으로 진행한 후보를 찾습니다. 이미 획득한 어군은 그대로 유지됩니다.</p>\n<label>재동기화 대사 (8회 이상 권장)<input id=\"recoverObs\" inputmode=\"numeric\" maxlength=\"64\"></label><div class=\"dialogues\" id=\"recoverButtons\"></div><div class=\"row\"><label>숨은 난수 소비 최대<input id=\"recoverCap\" type=\"number\" value=\"512\" min=\"0\" max=\"4096\"></label><button id=\"recoverGo\" class=\"primary\">다시 식별</button><button id=\"recoverRestart\">재실행으로 식별</button></div><div id=\"recoverStatus\" class=\"status\"></div></section>\n<section class=\"section\" id=\"verification\" hidden><h2>난수 추가 확인</h2><p id=\"verifyPrompt\"></p><div class=\"dialogues\" id=\"verifyButtons\"></div><p class=\"muted\">확인한 메뉴도 매번 닫습니다. 두 번 모두 일치하면 예측할 수 있습니다.</p></section>\n<section class=\"section\" id=\"planSection\" hidden><h2>2. 어군 예측</h2><div class=\"status ok\">일반 어군 보상 순서 복원 완료: 구이덕 1~2 · 가자미 3~22 · 준치 23~42 · 민어 43~62</div>\n<p id=\"dayStatus\"></p><div class=\"actions\"><button id=\"eight\" class=\"primary\">8곳 (미끼 40개)</button><button id=\"eightTotal\">이미 낚은 것 포함 8곳</button><button id=\"all\">남은 전체</button><button id=\"empty\">선택 해제</button></div><details><summary>낚시할 좌표 및 순서 <span id=\"routeSummary\"></span></summary><p class=\"muted\">어종 판정은 일반 어군에서 동일합니다. 실제 낚을 위치에 맞게 순서를 바꾸세요. 기본은 원본 등록 순서이며 최단 항로가 아닙니다.</p><div id=\"route\" class=\"route\"></div></details>\n<div class=\"row\" style=\"margin-top:12px\"><label>난수 변경 방식<select id=\"mode\"><option value=\"single\">처음에만 변경</option><option value=\"spread\">어군마다 변경 (최대 수량)</option></select></label><label>추가 메뉴 총 상한<input id=\"cap\" type=\"number\" min=\"0\" max=\"10000\" value=\"1000\"></label><button id=\"calculate\" class=\"primary\">예측</button></div><div id=\"planStatus\" class=\"status\"></div>\n<div id=\"results\" hidden><div class=\"stats\"><div class=\"stat\"><strong id=\"before\">—</strong><span>변경 전 구이덕</span></div><div class=\"stat\"><strong id=\"after\">—</strong><span>선택한 예상량</span></div><div class=\"stat\"><strong id=\"shift\">—</strong><span>추가 메뉴 총 횟수</span></div></div>\n<label>획득 목표별 최소 추가 메뉴 횟수<select id=\"target\"></select></label><p id=\"planDetail\" class=\"muted\"></p>\n<details><summary>어군별 예측 (네 어종)</summary><table><thead><tr><th>어군</th><th>추가 메뉴</th><th>대사</th><th>준치/가자미/구이덕/민어</th></tr></thead><tbody id=\"schoolTable\"></tbody></table></details><div class=\"actions\"><button id=\"startPlan\" class=\"primary\">실제 낚시 시작</button></div></div></section>\n<section id=\"liveSection\" class=\"section\" hidden><h2>3. 실시간 낚시 검증</h2><div id=\"liveProgress\" class=\"muted\"></div><div class=\"stepbox\"><div id=\"liveCoord\" class=\"live-title\"></div><p id=\"liveInstruction\"></p><p id=\"liveExpected\" class=\"status\"></p><div class=\"dialogues\" id=\"liveButtons\"></div>\n<div id=\"bulkBox\" hidden><details><summary>추가 메뉴 일괄 확인</summary><p class=\"muted\">예정된 모든 남은 추가 메뉴를 실제로 열고 닫으세요. 직접 센 횟수와 마지막 4개 대사를 확인합니다. 중간 대사는 검사하지 않습니다.</p><div class=\"row\"><label>실제 추가 메뉴 수<input id=\"bulkN\" type=\"number\" min=\"0\"></label><label>마지막 대사 최대 4개<input id=\"bulkTail\" inputmode=\"numeric\" maxlength=\"4\"></label><button id=\"bulkGo\">확인</button></div></details><details><summary>예정 추가 대사 순서</summary><div class=\"sequence\" id=\"liveSequence\"></div></details></div>\n<div id=\"catchBox\" hidden><p class=\"muted\">현재 메뉴를 닫지 말고 ‘건져내기 → 미끼 뿌리기’를 선택합니다. 미끼 5개 사용 후 실제 증가량을 입력하세요.</p><div class=\"count-grid\"><label>준치<input type=\"number\" id=\"fish3091\" min=\"0\" max=\"5\" value=\"0\"></label><label>가자미<input type=\"number\" id=\"fish3092\" min=\"0\" max=\"5\" value=\"0\"></label><label>구이덕<input type=\"number\" id=\"fish3093\" min=\"0\" max=\"5\" value=\"0\"></label><label>민어<input type=\"number\" id=\"fish3095\" min=\"0\" max=\"5\" value=\"0\"></label></div><div class=\"actions\"><button id=\"catchSave\" class=\"primary\">실제 획득량 확인</button><button id=\"catchCancel\">미끼를 쓰지 못함</button></div><details><summary>미끼는 사용했으나 특수 어군·예외 발생</summary><label class=\"checks\"><input type=\"checkbox\" id=\"exceptionConfirm\"> 미끼 5개 소비 및 일반 어획 아님을 확인</label><button id=\"catchException\">예외 소모 처리</button></details></div><div id=\"liveStatus\" class=\"status\"></div></div>\n<div class=\"actions\"><button id=\"liveDesync\">다른 행동을 했거나 대사가 달라짐</button><button id=\"livePause\">계획 중단·재동기화</button></div></section>\n<section class=\"section\"><h2>실측 기록</h2><div id=\"logSummary\" class=\"status\">아직 실측 기록 없음</div><details><summary>어군별 실측 내역</summary><table><thead><tr><th>어군</th><th>예상 구이덕</th><th>실제 구이덕</th><th>검증</th></tr></thead><tbody id=\"catchLog\"></tbody></table></details><div class=\"actions\"><button id=\"export\">검증 기록 JSON 저장</button><button id=\"restart\">게임 재실행 후 재식별</button></div><details><summary>같은 날 저장한 실측 기록 불러오기</summary><label>저장한 JSON 파일<input id=\"importFile\" type=\"file\" accept=\".json,application/json\"></label><p class=\"muted\">어군 소모 기록만 복원합니다. 난수는 새로 식별해야 합니다. 새 날에는 이전 기록을 불러오지 마세요.</p><p id=\"importStatus\" class=\"muted\"></p></details><p class=\"muted\">기록은 파일로 저장 가능하며 계정과 세이브를 요구하지 않습니다. 현재 탭을 닫으면 난수 진행 상태가 사라집니다. 실측 기록을 중간 저장하면 같은 날의 소모 어군은 복구할 수 있습니다. 게임 원본의 일반 어군 규칙과 TW223 난수 복원 기준이며, 실제 동해 항해 중 자동 이벤트 및 최종 보상 일치는 게임에서 검증해야 합니다.</p></section>\n</main>";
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
function optimize(state,route,{cap=1000,mode='single'}={}){
 routeKinds(route);
 if(!Number.isInteger(cap)||cap<0||cap>10000||!['single','spread'].includes(mode)||!Number.isSafeInteger(CURSOR(state))||CURSOR(state)<0)throw Error('탐색 설정 오류');
 const n=route.length,r=seek(state.seed,CURSOR(state)),draws=prepare(r,cap+n*6);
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
   const cur=new Int16Array(cap+1),parent=new Int32Array(cap+1);let best=prev[0],arg=0;
   for(let s=0;s<=cap;s++){
    if(prev[s]>best){best=prev[s];arg=s;}
    cur[s]=best+val(i,s);parent[s]=arg;
   }
   parents.push(parent);prev=cur;
  }
  final=prev;
 }
 function trace(s){
  const totalExtra=s,by=new Array(n).fill(0);
  if(mode==='single')by[0]=s;else for(let i=n-1;i>=0;i--){const prev=parents[i][s];by[i]=s-prev;s=prev;}
  let pos=0,total=0;const steps=route.map((coord,i)=>{const extra=by[i],extraLabels=labels.slice(pos,pos+extra).join('');pos+=extra;const c=catchAt(draws,pos);const step={coord,extra,extraLabels,menu:c.menu,values:c.values,counts:c.counts,start:CURSOR(state)+pos,end:CURSOR(state)+pos+6};pos+=6;total+=c.counts['3093'];return step;});
  return {total,totalExtra,steps,consumed:pos};
 }
 const frontier=[];let high=-1;
 for(let s=0;s<=cap;s++)if(final[s]>high){high=final[s];frontier.push({total:high,extra:s});}
 return {mode,cap,baseline:trace(0),best:trace(frontier.at(-1).extra),frontier,select:trace};
}
// Reacquire same TW223 stream after untracked draws. Only forward candidates are possible.
function recover(state,seq,cap=512){
 if(typeof seq!=='string'||!/^[1-5]{4,64}$/.test(seq)||!Number.isInteger(cap)||cap<0||cap>4096)throw Error('재동기화 입력 오류');
 const r=seek(state.seed,CURSOR(state)),labels=prepare(r,cap+seq.length+2).map(u=>boatLabel(pick(u,1,5015),BOAT)).join(''),out=[];
 for(let i=0;i<=cap;i++)if(labels.slice(i,i+seq.length)===seq)out.push({seed:state.seed,offset:CURSOR(state)+i,observed:seq.length,order:BOAT.order,next:labels.slice(i+seq.length,i+seq.length+2),hidden:i});
 return out;
}
function nextMenu(state){return boatLabel(pick(seek(state.seed,CURSOR(state)).next(),1,5015),BOAT);}
function advance(state,n){if(!Number.isInteger(n)||n<0)throw Error('난수 진행값 오류');return {...state,observed:state.observed+n};}
api.optimize=optimize;api.recover=recover;api.nextMenu=nextMenu;api.advance=advance;api.countFish=countFish;api.catchAt=catchAt;

return api;})();

'use strict';
const $=id=>root.getElementById(id),E=FishEngine;
const LABELS=['외로이 항해','갈매기 떼','겹겹의 파도','주인의 부름','바닷바람'];
const MAPS={guiyun_1:'귀운도',guiyun_4:'정사도',eastsea_2:'해경주',eastsea_3:'무명섬',eastsea_4:'서협도',eastsea_6:'완연도',eastsea_7:'설섬',eastsea_11:'동해'};
const IDS=['3091','3092','3093','3095'],names=['준치','가자미','구이덕','민어'];
let state=null,candidate=null,verifyDigits='',verifyMode='initial',recoveryBase=null,route=[],planned=null,chosen=null,live=null,records=[],history=[],knownUsed=new Set(),busy=false,epoch=0;
function label(n){return n+' · '+LABELS[n-1];}
function name(coord){const a=coord.split('_'),y=a.pop(),x=a.pop(),map=a.join('_');return (MAPS[map]||map)+' ('+x+', '+y+')';}
function status(id,msg,kind=''){const e=$(id);e.textContent=msg;e.className='status'+(kind?' '+kind:'');}
function show(id,v){$(id).hidden=!v;}
function timeNow(){return new Date(Date.now()+9*3600000).toISOString().slice(0,19);}
function log(action,obj={}){history.push({action,at:new Date().toISOString(),...obj});}
function makeButtons(id,cb){const root=$(id);root.replaceChildren();for(let n=1;n<=5;n++){const b=document.createElement('button'),a=document.createElement('b'),t=document.createElement('span');b.type='button';a.textContent=n;t.textContent=LABELS[n-1];b.append(a,t);b.onclick=()=>cb(n);root.append(b);}}
function clean(id){$(id).value=$(id).value.replace(/[^1-5]/g,'').slice(0,64);}
function setInput(id,n){$(id).value=($(id).value+n).slice(0,64);}
function remaining(){return E.school.all.filter(x=>!knownUsed.has(x));}
function currentIndex(s=state){return s.offset+s.observed;}
function hidePlan(){planned=null;chosen=null;show('results',false);}
function lockIdentify(v){for(const id of ['time','now','radius','skip','obs','undo','clear','locate'])$(id).disabled=v;for(const b of $('obsButtons').querySelectorAll('button'))b.disabled=v;}
function resetIdentification(reason='대사 10~12회 입력 후 식별을 권장합니다.') {
 epoch++;busy=false;state=null;candidate=null;verifyDigits='';verifyMode='initial';recoveryBase=null;live=null;hidePlan();show('identifySection',true);show('verification',false);show('recoverSection',false);show('planSection',false);show('liveSection',false);lockIdentify(false);status('identifyStatus',reason);
}
function restart(){if(live?.phase==='catch'){status('liveStatus','이미 미끼를 사용했다면 획득량을 입력해야 합니다. 사용하지 않았으면 “미끼를 쓰지 못함”을 선택하세요.','warn');return;}log('restart-request');resetIdentification('게임을 완전히 종료 후 재실행하고 새 시각과 대사를 입력하세요. 이전 실측 기록은 유지됩니다.');$('obs').value='';$('time').value=timeNow();}
function observeChange(){if(state||live||busy)return;candidate=null;verifyDigits='';show('verification',false);status('identifyStatus','관측 '+$('obs').value.length+'회 · 10~12회 권장');}
function verifyPrompt(){show('identifySection',verifyMode==='initial');show('verification',true);$('verifyPrompt').textContent='추가 확인 '+(verifyDigits.length+1)+'/2 · 예상: '+label(Number(candidate.next[verifyDigits.length]));}
function beginLocate(mode){
 if(busy||live)return;const isRecovery=mode==='recover',seq=$(isRecovery?'recoverObs':'obs').value.trim(),outId=isRecovery?'recoverStatus':'identifyStatus';
 if(!/^[1-5]{8,64}$/.test(seq)){status(outId,'연속 대사 8~64개를 입력하세요.','warn');return;}
 const localEpoch=++epoch;busy=true;candidate=null;verifyDigits='';verifyMode=mode;show('verification',false);status(outId,'탐색 중…');$('locate').disabled=true;$('recoverGo').disabled=true;
 setTimeout(()=>{try{if(localEpoch!==epoch)return;if($(isRecovery?'recoverObs':'obs').value.trim()!==seq){status(outId,'관측값이 변경되었습니다. 다시 식별하세요.','warn');return;}let arr;
 if(isRecovery){if(!recoveryBase)throw Error('재동기화 기준 없음');arr=E.recover(recoveryBase,seq,+$('recoverCap').value);}
 else{const t=Date.parse($('time').value+'+09:00')/1000;if(!Number.isSafeInteger(t))throw Error('재실행 시각을 입력하세요.');arr=E.locateBoat(t,+$('radius').value,+$('skip').value,seq);}
 log('locate',{mode,seq,time:mode==='initial'?$('time').value:null,radius:mode==='initial'?+$('radius').value:null,skip:mode==='initial'?+$('skip').value:null,recoveryCap:isRecovery?+$('recoverCap').value:null,candidates:arr.length,unique:arr.length===1?arr[0]:null});
 if(arr.length!==1){status(outId,arr.length?'후보 '+arr.length+'개. 연속 대사를 더 입력하세요.':'후보 없음. '+(isRecovery?'범위를 늘리거나 게임 재실행으로 식별하세요.':'재실행 시각·대사·탐색 범위를 확인하세요.'),'warn');return;}
 candidate=arr[0];status(outId,'후보 1개 · 추가 대사 2회 확인','ok');verifyPrompt();
 }catch(e){status(outId,e.message,'warn');}finally{if(localEpoch===epoch){busy=false;$('locate').disabled=false;$('recoverGo').disabled=false;}}},0);
}
function verify(n){if(!candidate||busy||verifyDigits.length>=2)return;const expected=Number(candidate.next[verifyDigits.length]);log('verify',{mode:verifyMode,expected,actual:n});if(n!==expected){
 const id=verifyMode==='recover'?'recoverObs':'obs',sid=verifyMode==='recover'?'recoverStatus':'identifyStatus';$(id).value=($(id).value+verifyDigits+n).slice(0,64);candidate=null;verifyDigits='';show('verification',false);status(sid,'불일치 · 실제 대사를 반영했습니다. 추가 입력 후 다시 식별하세요.','warn');return;}
 verifyDigits+=n;if(verifyDigits.length<2){verifyPrompt();return;}
 state=E.advance(candidate,2);candidate=null;verifyDigits='';recoveryBase=null;show('verification',false);show('recoverSection',false);lockIdentify(true);status('identifyStatus','난수 식별 및 추가 2회 확인 완료. 마지막 메뉴를 닫고 진행하세요.','ok');log('identified',{mode:verifyMode,state});
 show('planSection',true);route=route.filter(x=>!knownUsed.has(x));if(!route.length)route=remaining().slice(0,8);renderRoute();updateLog();status('planStatus','예측 범위와 변경 방식을 선택하세요.');
}
function invalidateChoice(){hidePlan();if(state)status('planStatus','변경된 조건으로 다시 계산하세요.');}
function selectRoute(n){route=remaining().slice(0,n);renderRoute();invalidateChoice();}
function renderRoute(){
 const root=$('route');root.replaceChildren();
 for(const coord of [...route,...remaining().filter(x=>!route.includes(x))]){
  const i=route.indexOf(coord),el=document.createElement('label'),cb=document.createElement('input'),t=document.createElement('span');cb.type='checkbox';cb.checked=i>=0;cb.onchange=()=>{if(cb.checked)route.push(coord);else route=route.filter(x=>x!==coord);renderRoute();invalidateChoice();};t.className='route-name';t.textContent=(i>=0?(i+1)+'. ':'')+name(coord);el.append(cb,t);
  if(i>=0)for(const [txt,k] of [['↑',-1],['↓',1]]){const b=document.createElement('button');b.type='button';b.textContent=txt;b.disabled=i+k<0||i+k>=route.length;b.onclick=e=>{e.preventDefault();[route[i],route[i+k]]=[route[i+k],route[i]];renderRoute();invalidateChoice();};el.append(b);}root.append(el);
 }
 $('routeSummary').textContent=route.length+'곳 · 미끼 '+route.length*5+'개';
}
function updateLog(){
 const totals=Object.fromEntries(IDS.map(id=>[id,records.reduce((a,r)=>a+(r.counts?.[id]||0),0)])),ok=records.filter(r=>r.match).length,unknown=records.filter(r=>r.exception).length;
 $('logSummary').textContent='실측 '+records.length+'곳 · 미끼 '+records.length*5+'개 · 구이덕 '+totals['3093']+'마리 · 일치 '+ok+'곳 / 불일치 '+(records.length-ok-unknown)+'곳 / 예외 '+unknown+'곳';
 $('dayStatus').textContent='현재 기록: '+records.length+'곳 / 남은 후보 '+remaining().length+'곳 / 구이덕 '+totals['3093']+'마리';
 $('catchLog').replaceChildren();for(const row of records){const tr=document.createElement('tr');for(const v of [name(row.coord),String(row.expected['3093']),String(row.counts?.['3093']??'미확인'),row.exception?'예외':row.match?'일치':'불일치']){const td=document.createElement('td');td.textContent=v;tr.append(td);}$('catchLog').append(tr);}
}
function calculate(){if(!state||live||busy)return;try{
 if(!route.length)throw Error('어군을 선택하세요.');const cap=+$('cap').value,mode=$('mode').value||'single';planned=E.optimize(state,route.slice(),{cap,mode});$('target').replaceChildren();for(const f of planned.frontier){const o=document.createElement('option');o.value=String(f.extra);o.textContent='구이덕 '+f.total+'마리 · 추가 '+f.extra+'회';$('target').append(o);}
 $('target').value=String(planned.best.totalExtra);show('results',true);status('planStatus','탐색 완료 · '+route.length+'곳, 미끼 '+route.length*5+'개','ok');choose();
 }catch(e){hidePlan();status('planStatus',e.message,'warn');}}
function choose(){if(!planned)return;const f=planned.frontier.find(x=>String(x.extra)===$('target').value);if(!f)return;chosen=planned.select(f.extra);
 $('before').textContent=planned.baseline.total+'마리';$('after').textContent=chosen.total+'마리';$('shift').textContent=chosen.totalExtra+'회';$('planDetail').textContent='선택 목표에 필요한 최소 추가 대사 수 · '+(planned.mode==='single'?'처음에만 변경':'어군마다 분산 변경')+' · 각 어군의 기본 메뉴 1회는 별도입니다.';
 const root=$('schoolTable');root.replaceChildren();for(const row of chosen.steps){const tr=document.createElement('tr');for(const v of [name(row.coord),row.extra+'회',label(row.menu),IDS.map(id=>row.counts[id]).join(' / ')]){const td=document.createElement('td');td.textContent=v;tr.append(td);}root.append(tr);}
}
function startPlan(){if(!state||!chosen||live)return;const steps=chosen.steps;live={steps,at:0,done:0,phase:steps[0].extra?'shift':'menu',start:{...state},remainingCap:chosen.totalExtra};log('plan-start',{mode:planned.mode,total:chosen.total,extra:chosen.totalExtra,steps});show('planSection',false);show('liveSection',true);renderLive();}
function renderLive(){
 if(!live)return;const s=live.steps[live.at],shift=live.phase==='shift',menu=live.phase==='menu',catching=live.phase==='catch';
 $('liveProgress').textContent='어군 '+(live.at+1)+' / '+live.steps.length+' · 오늘 실측 '+records.length+'곳';
 $('liveCoord').textContent=name(s.coord);
 $('liveInstruction').textContent=shift?'선박 메뉴를 열고 실제 대사를 입력한 뒤 떠나기를 누르세요.':menu?'이 어군 위치에서 선박 메뉴를 열고 실제 대사를 입력하세요. 맞으면 열린 메뉴로 건져냅니다.':'일반 어군 미끼 5개 사용 후 네 어종 실제 증가량을 입력하세요.';
 $('liveExpected').textContent=shift?'추가 메뉴 '+live.done+'/'+s.extra+' · 다음: '+label(+s.extraLabels[live.done]):menu?'어군 메뉴 예상: '+label(s.menu):'메뉴 일치 · 예상 구이덕 '+s.counts['3093']+'마리 (준치/가자미/구이덕/민어 '+IDS.map(id=>s.counts[id]).join('/')+')';
 show('liveButtons',!catching);show('bulkBox',shift);show('catchBox',catching);
 if(shift){$('liveSequence').textContent=s.extraLabels.slice(live.done);$('bulkN').value='';$('bulkTail').value='';}
 if(catching){for(const id of IDS)$('fish'+id).value='0';$('exceptionConfirm').checked=false;}
 status('liveStatus',catching?'미끼를 쓰기 전에 게임 내 낮 시간·일반 어군을 반드시 확인하세요.':'실제 대사를 입력하면 난수 위치를 자동으로 갱신합니다.');
}
function recoverFrom(reason,base,first=''){
 log('desync',{reason,base,first});recoveryBase={...base};state=null;candidate=null;verifyDigits='';live=null;hidePlan();route=route.filter(x=>!knownUsed.has(x));
 show('liveSection',false);show('planSection',false);show('verification',false);show('recoverSection',true);show('identifySection',false);$('recoverObs').value=first;$('recoverCap').value='512';status('recoverReason',reason,'warn');status('recoverStatus','추가 대사 8회 이상을 연속 관측하세요.');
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
 if(live.at>=live.steps.length){live=null;hidePlan();show('liveSection',false);show('planSection',true);renderRoute();status('planStatus','선택한 어군 실측 완료. 모든 어종 수량이 일치했습니다.','ok');return;}
 live.done=0;live.phase=live.steps[live.at].extra?'shift':'menu';renderLive();status('liveStatus','직전 어군 네 어종 모두 일치. 다음 어군으로 이동하세요.','ok');
}
function manualDesync(){if(!live)return;if(live.phase==='catch'){status('liveStatus','미끼를 이미 사용했으면 획득량을 입력하세요. 사용하지 않았으면 “미끼를 쓰지 못함”을 선택하세요.','warn');return;}recoverFrom('사용자가 예측을 중단했습니다. 남은 어군은 유지합니다.',state);}
function cancelCatch(){if(!live||live.phase!=='catch')return;log('catch-cancel',{coord:live.steps[live.at].coord});recoverFrom('미끼를 쓰지 못한 것으로 기록했습니다. 이번 어군은 미획득으로 유지합니다. 열린 메뉴를 닫고 재동기화하세요.',state);}
function exceptionCatch(){if(!live||live.phase!=='catch')return;const s=live.steps[live.at];if(!$('exceptionConfirm').checked){status('liveStatus','미끼 5개가 실제 소비되었고 일반 어획이 아니었는지 확인란을 선택하세요.','warn');return;}const rec={coord:s.coord,expected:s.counts,counts:null,match:false,exception:true,menu:s.menu};records.push(rec);knownUsed.add(s.coord);route=route.filter(x=>x!==s.coord);log('catch-exception',rec);updateLog();recoverFrom('미끼 소모 예외로 기록했습니다. 실제 판정 횟수 미확인으로 현재 위치부터 재동기화합니다.',state);}
function localDay(iso){return new Date(Date.parse(iso)+9*3600000).toISOString().slice(0,10);}
function importData(data){if(records.length||live)throw Error('이미 진행하고 있는 기록이 있습니다. 새 탭에서 불러오세요.');if(data.version!=='0.3'||!Array.isArray(data.records)||data.records.length>28||!data.saved)throw Error('v0.3 기록 형식이 아닙니다.');if(localDay(data.saved)!==timeNow().slice(0,10))throw Error('한국 날짜가 다른 기록입니다. 새 날에 이전 소모 어군을 불러올 수 없습니다.');const seen=new Set();const validCounts=c=>c&&IDS.every(id=>Number.isInteger(c[id])&&c[id]>=0&&c[id]<=5)&&IDS.reduce((a,id)=>a+c[id],0)===5;for(const rec of data.records){if(!E.school.all.includes(rec.coord)||seen.has(rec.coord)||!validCounts(rec.expected)||(!rec.exception&&!validCounts(rec.counts)))throw Error('기록 내 어군 또는 수량이 유효하지 않습니다.');seen.add(rec.coord);}records=data.records.map(r=>({...r,match:!r.exception&&IDS.every(id=>r.counts[id]===r.expected[id])}));knownUsed=seen;route=[];log('import-records',{count:records.length,previousHistory:Array.isArray(data.history)?data.history:[]});resetIdentification('실측 기록을 불러왔습니다. 게임을 완전히 종료 후 재실행하고 새 난수를 식별하세요.');$('obs').value='';$('time').value=timeNow();updateLog();}
function download(){const data={version:'0.3',saved:new Date().toISOString(),records,history,selected:route,current:state,recoveryBase,live:live&&{at:live.at,done:live.done,phase:live.phase,steps:live.steps},observations:$('obs').value,recoveryObservations:$('recoverObs').value};const b=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download='구이덕_실측기록.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
$('time').value=timeNow();$('mode').value='single';
$('now').onclick=()=>{$('time').value=timeNow();observeChange();};for(const id of ['time','radius','skip'])$(id).onchange=observeChange;
$('obs').oninput=()=>{clean('obs');observeChange();};$('undo').onclick=()=>{$('obs').value=$('obs').value.slice(0,-1);observeChange();};$('clear').onclick=()=>{$('obs').value='';observeChange();};$('locate').onclick=()=>beginLocate('initial');makeButtons('obsButtons',n=>{if(busy||state||live)return;setInput('obs',n);observeChange();});makeButtons('verifyButtons',verify);
$('recoverObs').oninput=()=>{clean('recoverObs');candidate=null;show('verification',false);};makeButtons('recoverButtons',n=>{setInput('recoverObs',n);candidate=null;show('verification',false);});$('recoverGo').onclick=()=>beginLocate('recover');$('recoverRestart').onclick=restart;
$('eight').onclick=()=>selectRoute(8);$('eightTotal').onclick=()=>selectRoute(Math.max(0,8-records.length));$('all').onclick=()=>selectRoute(28);$('empty').onclick=()=>selectRoute(0);$('cap').onchange=invalidateChoice;$('mode').onchange=invalidateChoice;$('calculate').onclick=calculate;$('target').onchange=choose;$('startPlan').onclick=startPlan;
makeButtons('liveButtons',liveClick);$('bulkGo').onclick=bulk;$('catchSave').onclick=recordCatch;$('catchCancel').onclick=cancelCatch;$('catchException').onclick=exceptionCatch;$('livePause').onclick=manualDesync;$('liveDesync').onclick=manualDesync;$('restart').onclick=restart;$('export').onclick=download;$('importFile').onchange=async()=>{try{const f=$('importFile').files?.[0];if(!f)return;if(f.size>5_000_000)throw Error('기록 파일이 너무 큽니다.');importData(JSON.parse(await f.text()));$('importStatus').textContent='기록 '+records.length+'곳 복원 완료. 새 난수를 식별하세요.';}catch(e){$('importStatus').textContent='불러오기 실패: '+e.message;}};updateLog();

 const controller=Object.freeze({});host.eastseaFish=controller;return controller;
}
global.NangmanEastseaFish=Object.freeze({mount});
})(window);
