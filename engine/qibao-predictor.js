'use strict';
// Native, isolated mounted calculator. The worker and fallback retain the tested standalone engine.
(()=>{
window.NangmanQibao={mount(host){
 if(host.shadowRoot)return;
 const root=host.attachShadow({mode:'open'});
 root.innerHTML="<style>\n:host{display:block;min-width:0;--q-soft:color-mix(in srgb,var(--gold) 10%,var(--panel));--warn:var(--gold)}:host([hidden]){display:none!important}*{box-sizing:border-box}main{min-width:0;margin:0;padding:0 8px 10px;color:var(--text);font:inherit}header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px}h1{margin:0;font-size:27px;letter-spacing:-1px}h2{margin:0 0 12px;font-size:19px;letter-spacing:-.5px}p{margin:6px 0;color:var(--sub)}section{background:var(--panel);border:1px solid var(--border);border-radius:12px;padding:20px;margin:0 0 12px}.row{display:flex;gap:9px;align-items:center;flex-wrap:wrap}.between{justify-content:space-between}.fields{display:grid;grid-template-columns:2fr 1fr 1fr;gap:14px;align-items:end}.field{display:flex;flex-direction:column;gap:5px;min-width:0}label{font-size:13px;color:var(--sub)}button,input,select{font:inherit;color:inherit;border:1px solid var(--border);border-radius:7px;background:var(--paper);padding:9px 12px;min-width:0}input,select{width:100%}button{cursor:pointer;font-weight:680;white-space:normal}button:hover:not(:disabled){border-color:var(--gold)}button:disabled{opacity:.42;cursor:default}.primary,.mode.active{background:var(--gold);color:white;border-color:var(--gold)}.muted{color:var(--sub);font-size:13px}.choices{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin:14px 0}.choices button{background:var(--q-soft);min-height:108px;text-align:left;display:flex;align-items:flex-start;flex-direction:column;gap:8px;color:var(--gold);font-size:14px;white-space:normal}.choices b{font-size:18px;border:1px solid var(--border);background:var(--panel);padding:1px 9px;border-radius:5px}.slots{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:5px;margin:12px 0}.slot{text-align:center;background:var(--paper);border:1px solid var(--border);border-radius:6px;padding:6px 0}.slot small{display:block;color:var(--sub);font-size:11px}.slot strong{font-size:21px}.slot.hold{background:var(--q-soft)}.slot.good{background:color-mix(in srgb,var(--green) 15%,var(--panel));color:var(--green)}.slot.bad{background:color-mix(in srgb,#c34b39 14%,var(--panel));color:var(--text)}.status{background:var(--q-soft);border-left:4px solid #789184;padding:10px 12px;margin-top:12px;overflow-wrap:anywhere}.status.good{background:color-mix(in srgb,var(--green) 12%,var(--panel));border-color:#168151;color:var(--green)}.status.bad{background:color-mix(in srgb,#c34b39 12%,var(--panel));border-color:#c34b39;color:var(--text)}.status.warn{background:var(--q-soft);border-color:#c99032;color:var(--text)}.modes{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));margin-bottom:12px}.modes button{min-height:44px}.tablewrap{overflow:auto;border:1px solid var(--border);border-radius:8px;margin-top:12px}table{width:100%;border-collapse:collapse;white-space:nowrap;font-variant-numeric:tabular-nums}th,td{padding:11px 12px;text-align:center;border-bottom:1px solid var(--border)}th{background:var(--gold);color:var(--panel);font-size:13px}tbody tr:nth-child(2n){background:var(--paper)}tfoot{background:var(--q-soft);font-weight:750}.max{color:var(--green);font-weight:780}.count{background:var(--q-soft);color:var(--warn);border-color:var(--border);padding:6px 10px}.mono{font-family:ui-monospace,Consolas,monospace;letter-spacing:1px;overflow-wrap:anywhere}.subfield{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px}.hidden{display:none!important}details summary{cursor:pointer;color:var(--gold);font-weight:650}details{margin-top:10px}.detail{background:var(--paper);border:1px solid var(--border);padding:13px;border-radius:8px;margin-top:12px}pre{font-size:14px;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere}footer{text-align:center;font-size:12px;color:var(--sub);padding:8px}#seq{max-width:290px;letter-spacing:3px;font-family:monospace}#total{font-weight:700;color:var(--gold)}.testflag{color:#8a5a0d;background:#fff2d2;border-radius:20px;padding:4px 11px;font-size:12px}\n@media(max-width:640px){main{padding:12px 9px 23px}section{padding:13px}h1{font-size:22px}h2{font-size:17px}.fields{grid-template-columns:1fr 1fr}.fields>.field:first-child{grid-column:span 2}.choices{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.choices button{min-height:86px;font-size:13px}.slots{gap:3px}.slot small{font-size:9px}.slot strong{font-size:17px}th,td{padding:7px 8px;font-size:12px}.subfield{grid-template-columns:1fr 1fr}.row button{font-size:13px}.modes{grid-template-columns:repeat(2,minmax(0,1fr))}.modes button[data-mode=\"max\"]{grid-column:1/-1}}\n.time-row{padding:12px 0;border-bottom:1px solid var(--border);display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center}.time-row>div{flex:1;min-width:200px}.time-row strong{color:var(--gold)}.time-row small{display:block;color:var(--sub);overflow-wrap:anywhere}.time-row button{flex:none}.time-row:first-child{background:var(--q-soft);padding:12px;border-radius:8px}\n\nsection{border-radius:7px;padding:16px;margin-bottom:10px}\nbutton,input,select{border-radius:5px;max-width:100%;min-height:37px}\n.primary,.mode.active{background:var(--gold);color:var(--panel);border-color:var(--gold)}\nth{color:var(--panel)}\n.choices button{color:var(--text);min-width:0;overflow-wrap:anywhere}\n.choices b{color:var(--gold)}\n.time-row>div{min-width:0;overflow-wrap:anywhere}\n.field>.row input{flex:1;width:0;min-width:0}\n.field>.row button{flex:none}\n#seq{min-width:0;max-width:100%}\n.slots{grid-template-columns:repeat(10,minmax(0,1fr))}\n@media(max-width:640px){\n main{padding:0 0 8px}section{padding:11px}\n .fields,.subfield{gap:8px}.field{min-width:0}input,select{font-size:16px}\n .slots{grid-template-columns:repeat(6,minmax(0,1fr))}\n .modes{gap:5px}.modes button{padding:8px 5px}\n .tablewrap{overflow:visible}table,tbody,tfoot{display:block;width:100%;white-space:normal}\n thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}\n tbody tr,tfoot tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-bottom:1px solid var(--border);padding:7px;gap:2px}\n td{display:flex;justify-content:space-between;align-items:center;border:0;padding:6px;gap:6px;min-width:0;overflow-wrap:anywhere}\n td:nth-child(1),td:nth-child(7){grid-column:1/-1}\n td:nth-child(2){grid-column:1/-1}\n td:nth-child(2)::before{content:'추가 대화'}\n td:nth-child(3)::before{content:'인내'}td:nth-child(4)::before{content:'기혈'}\n td:nth-child(5)::before{content:'회피'}td:nth-child(6)::before{content:'속도'}\n tbody td:nth-child(7)::before{content:'끝 대사 번호'}\n td::before{color:var(--sub);font-size:12px;font-weight:400}\n .time-row>div{flex-basis:100%}\n}\n</style><main>\n\n<section><h2>게임 시작 시각</h2><p>기련산 (26, 7) 가갈 앞에서 복용할 인물을 준비하고 게임을 완전히 종료하세요. 재실행 순간에 시각을 기록합니다.</p><div class=\"fields\"><div class=\"field\"><label for=\"anchor\">게임 실행 시각</label><div class=\"row\" style=\"flex-wrap:nowrap\"><input id=\"anchor\" type=\"datetime-local\" step=\"1\"><button id=\"now\" class=\"primary\">지금 기록</button></div></div><div class=\"field\"><label for=\"start\">복용 시작</label><select id=\"start\"></select></div><div class=\"field\"><label for=\"end\">이번 복용 종료</label><select id=\"end\"></select></div></div>\n<details><summary>탐색 범위</summary><div class=\"subfield\"><div class=\"field\"><label for=\"tz\">기기 시간대</label><select id=\"tz\"><option value=\"9\">한국 (UTC+9)</option><option value=\"8\">중국 (UTC+8)</option><option value=\"0\">UTC</option></select></div><div class=\"field\"><label for=\"radius\">시각 오차 ±초</label><input id=\"radius\" type=\"number\" value=\"60\" min=\"0\" max=\"3600\"></div><div class=\"field\"><label for=\"skip\">첫 대사 이전 최대 호출</label><input id=\"skip\" type=\"number\" value=\"128\" min=\"0\" max=\"4096\"></div></div></details>\n<div class=\"row\" style=\"margin-top:10px\"><button id=\"reset\">새 관측</button><button id=\"cancel\" disabled>계산 중단</button></div></section>\n<section><div class=\"row between\"><h2>가갈의 첫 대사 기록</h2><span id=\"obsCount\" class=\"muted\">0 / 10</span></div><p>대화를 열 때 처음 나오는 일반 대사만 기록하고 닫았다가 다시 여세요. 같은 대사도 매번 기록합니다. 임무 대사가 나오면 재시작하세요.</p>\n<div class=\"choices\" id=\"choices\"></div><div class=\"slots\" id=\"slots\"></div><div class=\"row\"><input id=\"seq\" placeholder=\"첫 10개 번호 직접 입력\" inputmode=\"numeric\" maxlength=\"26\" aria-label=\"대화 관측 번호\"><button id=\"undo\">한 자리 취소</button><button id=\"locate\" class=\"primary\">위치 찾기</button></div><div class=\"status\" id=\"status\" aria-live=\"polite\">첫 대사 10개를 입력하면 자동 탐색합니다. 이후 검증 대사를 입력하세요.</div></section>\n<section><h2>다음 칠보현단 예측</h2><div id=\"previewStatus\" class=\"status\">첫 대사 10개를 기록하세요.</div><div id=\"preview\" class=\"subfield hidden\" style=\"grid-template-columns:repeat(4,minmax(0,1fr))\"><div class=\"slot\"><small>인내</small><strong id=\"preview0\">–</strong></div><div class=\"slot\"><small>기혈</small><strong id=\"preview1\">–</strong></div><div class=\"slot\"><small>회피</small><strong id=\"preview2\">–</strong></div><div class=\"slot\"><small>속도</small><strong id=\"preview3\">–</strong></div></div><p class=\"muted\">현재 대사 기록 직후 복용할 때의 결과입니다.</p></section>\n<section><div class=\"row between\"><h2>복용 경로</h2><span id=\"total\">검증 대기</span></div><div class=\"row modes\"><button data-mode=\"direct\" class=\"mode active\">즉시 복용</button><button data-mode=\"hp\" class=\"mode\">기혈 최대</button><button data-mode=\"hpRen\" class=\"mode\">기혈·인내 최대</button><button data-mode=\"hpRenSpeed\" class=\"mode\">기혈·인내·속도 최대</button><button data-mode=\"max\" class=\"mode\">4개 최대</button></div>\n<div class=\"row\"><button id=\"generate\" class=\"primary\" disabled>경로 계산</button><button id=\"save\" disabled>경로·관측 저장</button></div>\n<div id=\"routeStatus\" class=\"status\">대사 검증 대기</div><p class=\"muted\">끝 대사 번호 11은 1번 대사 두 번을 뜻합니다. 실제 복용 후에는 모드·회차를 바꿔 기존 상태의 경로를 재사용하지 말고, 저장 후 재실행하여 다시 위치를 찾으세요. 수치나 대사가 다르면 복용을 중단하세요.</p>\n<div class=\"tablewrap hidden\" id=\"tableWrap\"><table><thead><tr><th>회차</th><th>추가 대화</th><th>인내</th><th>기혈</th><th>회피</th><th>속도</th><th>끝 대사 번호</th></tr></thead><tbody id=\"rows\"></tbody><tfoot id=\"sum\"></tfoot></table></div>\n<div class=\"detail hidden\" id=\"detail\"><div class=\"row between\"><strong id=\"detailTitle\"></strong><button id=\"closeDetail\">닫기</button></div><p class=\"muted\">회차별 추가 대화에 이미 포함된 번호입니다. 100개 단위로 확인하세요.</p><pre id=\"detailDigits\"></pre><div class=\"row\"><button id=\"detailPrev\">이전</button><span id=\"detailPage\"></span><button id=\"detailNext\">다음</button><button id=\"detailCopy\">이 회차 번호 복사</button></div></div>\n</section>\n<section><h2>유리한 재실행 시각 후보 찾기</h2><p class=\"muted\">난수 초기화 시각은 1초 단위이므로 1~6회차 복용을 마친 후 마지막 7회차에서 시각 후보 찾기를 시도하는 것을 권장합니다.</p>\n<div class=\"subfield\"><div class=\"field\"><label for=\"timeAnchor\">검색 시작 초기화 시각</label><div class=\"row\" style=\"flex-wrap:nowrap\"><input id=\"timeAnchor\" type=\"datetime-local\" step=\"1\"><button id=\"timeNow\">1분 뒤</button></div></div><div class=\"field\"><label for=\"timeStart\">복용 시작</label><select id=\"timeStart\"></select></div><div class=\"field\"><label for=\"timeEnd\">복용 종료</label><select id=\"timeEnd\"></select></div></div>\n<div class=\"subfield\"><div class=\"field\"><label for=\"timeMode\">목표 능력치</label><select id=\"timeMode\"><option value=\"max\">4개 최대</option><option value=\"hp\">기혈 최대</option><option value=\"hpRen\">기혈·인내 최대</option><option value=\"hpRenSpeed\">기혈·인내·속도 최대</option></select></div><div class=\"field\"><label for=\"timeSeconds\">검색할 초 수 (최대 86,400)</label><input id=\"timeSeconds\" type=\"number\" min=\"1\" max=\"86400\" value=\"3600\"></div><div class=\"field\"><label for=\"timeCap\">총 추가 대화 상한</label><input id=\"timeCap\" type=\"number\" min=\"0\" max=\"2000000\" value=\"20000\"></div></div>\n<div class=\"row\" style=\"margin-top:8px\"><button id=\"timeUseRange\">현재 복용 설정 가져오기</button></div>\n\n<div class=\"row\" style=\"margin-top:12px\"><button id=\"timing\" class=\"primary\">최소 대화 시각 탐색</button><button id=\"timeCancel\" disabled>탐색 중단</button></div><div class=\"status\" id=\"timeStatus\" aria-live=\"polite\">대기</div><div id=\"timeSelected\" class=\"status hidden\"></div><div id=\"timeResults\"></div>\n<p class=\"muted\">게임을 완전히 종료·재실행한 후 대사를 다시 기록하고 검증하세요.</p></section>\n\n</main>";

const workerSource="'use strict';\n// Independently implemented LuaJIT TW223. Runtime input only.\nconst MASK=(1n<<64n)-1n, FRAC=(1n<<52n)-1n, TWO52=2**52;\nconst K=[63n,58n,55n,47n], Q=[31n,19n,24n,21n], S=[18n,28n,7n,8n];\nconst CUT=K.map(k=>(MASK<<(64n-k))&MASK);\nconst RANGES=[\n [[1,3],[10,20],[1,3],[1,2]],[[4,6],[35,45],[4,6],[3,4]],[[7,9],[50,60],[7,9],[5,6]],\n [[10,12],[65,75],[10,12],[7,8]],[[13,15],[80,90],[13,15],[9,10]],[[16,18],[95,110],[16,18],[11,12]],[[25,40],[180,220],[22,37],[25,38]]\n];\nconst TARGETS=Object.freeze({direct:Object.freeze([]),hp:Object.freeze([1]),hpRen:Object.freeze([0,1]),hpRenSpeed:Object.freeze([0,1,3]),max:Object.freeze([0,1,2,3])});\nconst NPC=['철혈단심, 협골위날.','오단인으로 태어나 오단인으로 죽겠습니다!','여기는 오단부족의 지역입니다!','상단은 이쪽에서 줄을 서시고 물건을 확인하고 상단보급은 저쪽에 작길을 찾아가세요.'];\nclass RNG{\n constructor(seed){\n  if(!Number.isSafeInteger(seed))throw Error('잘못된 시드.');\n  let d=seed;const b=new DataView(new ArrayBuffer(8));this.z=[];\n  for(let i=0;i<4;i++){d=d*Math.PI+Math.E;b.setFloat64(0,d,true);let u=b.getBigUint64(0,true),m=1n<<(64n-K[i]);if(u<m)u+=m;this.z.push(u);}\n  for(let i=0;i<10;i++)this.raw();\n }\n raw(){let r=0n;for(let i=0;i<4;i++){const z=this.z[i];const v=((((z<<Q[i])&MASK)^z)>>(K[i]-S[i]))^(((z&CUT[i])<<S[i])&MASK);this.z[i]=v;r^=v;}return r;}\n next(){return Number(this.raw()&FRAC)/TWO52;}\n clone(){const r=Object.create(RNG.prototype);r.z=this.z.slice();return r;}\n}\nfunction pick(u,a,b){return a+Math.floor(u*(b-a+1))}\nfunction dialogue(u){return pick(u,1,4)}\nfunction seek(seed,skip){const r=new RNG(seed);for(let i=0;i<skip;i++)r.next();return r}\nfunction locate(t,radius,skip,seq){\n if(typeof seq!=='string'||!/^[1-4]{10,24}$/.test(seq))throw Error('10~24개 연속 대사가 필요합니다.');\n if(!Number.isSafeInteger(t)||!Number.isInteger(radius)||radius<0||radius>3600||!Number.isInteger(skip)||skip<0||skip>4096||(radius*2+1)*(skip+seq.length+2)>3000000)throw Error('시각/초기 호출 탐색 범위를 줄이세요.');\n const matches=[],n=seq.length;\n for(let seed=t-radius;seed<=t+radius;seed++){\n  const r=new RNG(seed);let s='';for(let i=0;i<skip+n+2;i++)s+=dialogue(r.next());\n  for(let j=0;j<=skip;j++)if(s.slice(j,j+n)===seq)matches.push({seed,skip:j,pair:s.slice(j+n,j+n+2)});\n }\n return matches;\n}\nfunction plan(seed,skip,start,end,mode,cap=2000000,observed=10){\n if(![start,end].every(Number.isInteger)||start<1||end>7||start>end||!Object.hasOwn(TARGETS,mode)||!Number.isInteger(observed)||observed<10||observed>26||!Number.isInteger(skip)||skip<0||skip>4096||!Number.isInteger(cap)||cap<0||cap>5000000)throw Error('복용 범위 오류.');\n const targets=TARGETS[mode];const rng=seek(seed,skip+observed);const previewRng=rng.clone();const immediate=RANGES[start-1].map(range=>pick(previewRng.next(),...range));let remaining=cap,total=0,rows=[],complete=true;\n for(let i=start;i<=end;i++){\n  const ranges=RANGES[i-1],buf=[rng.next(),rng.next(),rng.next(),rng.next()],digits=[];\n  let n=0;\n  if(targets.length){\n   while(!targets.every(j=>pick(buf[j],...ranges[j])===ranges[j][1])){\n    if(remaining===0){complete=false;break}\n    digits.push(dialogue(buf.shift()));buf.push(rng.next());n++;remaining--;\n   }\n  }\n  if(!complete)break;\n  const values=buf.map((u,j)=>pick(u,...ranges[j]));total+=n;\n  rows.push({pill:i,count:n,values,attack:i===7?50:0,tail:digits.slice(-8).join(''),digits:digits.join('')});\n }\n const sums=[0,0,0,0];for(const r of rows)r.values.forEach((v,j)=>sums[j]+=v);\n return {rows,total,sums,attack:rows.reduce((n,r)=>n+r.attack,0),complete,cap,observed,immediate,mode,targets};\n}\n// Count-only traversal: exactly the same RNG window and draw order as plan,\n// but does not build conversation strings for discarded time candidates.\nfunction countRoute(seed,skip,start,end,mode,cap,observed){\n const rng=seek(seed,skip+observed),targets=TARGETS[mode],counts=[],values=[];let total=0;\n for(let i=start;i<=end;i++){\n  const ranges=RANGES[i-1];let b=[rng.next(),rng.next(),rng.next(),rng.next()],n=0;\n  while(!targets.every(j=>pick(b[j],...ranges[j])===ranges[j][1])){\n   if(total+n===cap)return null;\n   b[0]=b[1];b[1]=b[2];b[2]=b[3];b[3]=rng.next();n++;\n  }\n  total+=n;counts.push(n);values.push(b.map((u,j)=>pick(u,...ranges[j])));\n }\n return {seed,total,counts,values};\n}\n// A later legal consumption cannot improve the earliest feasible finish:\n// every pill consumes exactly four draws, and waiting is always allowed.\nfunction createTimingSearch(opts){\n const {t,seconds,start,end,mode,cap,skip,observed}=opts;\n if(!Number.isSafeInteger(t)||!Number.isSafeInteger(t+seconds-1)||!Number.isInteger(seconds)||seconds<1||seconds>86400||\n  !Number.isInteger(start)||!Number.isInteger(end)||start<1||end>7||start>end||!Object.hasOwn(TARGETS,mode)||mode==='direct'||\n  !Number.isInteger(cap)||cap<0||cap>2000000||!Number.isInteger(skip)||skip<0||skip>4096||\n  !Number.isInteger(observed)||observed<12||observed>26)throw Error('시각 탐색 설정을 확인하세요.');\n const top=[],limit=10;let tested=0,pruned=0,bestTies=0;\n function snapshot(){\n  return {rows:top.slice(),tested,seconds,pruned,bestTies,complete:tested===seconds,cap,skip,observed,start,end,mode,t};\n }\n function step(maxSeeds=64,maxMs=80){\n  const deadline=Date.now()+maxMs;let count=0;\n  while(tested<seconds&&count<maxSeeds&&(count===0||Date.now()<deadline)){\n   const upper=top.length===limit?Math.min(cap,top[top.length-1].total):cap;\n   const r=countRoute(t+tested,skip,start,end,mode,upper,observed);\n   tested++;count++;\n   if(!r){pruned++;continue}\n   if(!top.length||r.total<top[0].total)bestTies=1;\n   else if(r.total===top[0].total)bestTies++;\n   top.push(r);top.sort((a,b)=>a.total-b.total||a.seed-b.seed);\n   if(top.length>limit)top.pop();\n  }\n  return snapshot();\n }\n return {step,snapshot};\n}\nfunction timingSearch(opts,onProgress=()=>{}){\n const s=createTimingSearch(opts);let r=s.snapshot();\n while(!r.complete){r=s.step();onProgress(r)}\n return r;\n}\nconst api={RNG,RANGES,TARGETS,NPC,pick,dialogue,seek,locate,plan,countRoute,createTimingSearch,timingSearch};\nif(typeof module!=='undefined')module.exports=api;\n\nself.onmessage=({data:m})=>{try{\n let result;\n if(m.kind==='locate')result=locate(m.t,m.radius,m.skip,m.seq);\n else if(m.kind==='plan')result=plan(m.seed,m.skip,m.start,m.end,m.mode,m.cap,m.observed);\n else if(m.kind==='timing')result=timingSearch(m,p=>{if(!p.complete)self.postMessage({id:m.id,progress:p})}); else throw Error('잘못된 작업');\n self.postMessage({id:m.id,result});\n}catch(e){self.postMessage({id:m.id,error:String(e.message||e)})}};\n";
const localDispatch=(()=>{const self={};
'use strict';
// Independently implemented LuaJIT TW223. Runtime input only.
const MASK=(1n<<64n)-1n, FRAC=(1n<<52n)-1n, TWO52=2**52;
const K=[63n,58n,55n,47n], Q=[31n,19n,24n,21n], S=[18n,28n,7n,8n];
const CUT=K.map(k=>(MASK<<(64n-k))&MASK);
const RANGES=[
 [[1,3],[10,20],[1,3],[1,2]],[[4,6],[35,45],[4,6],[3,4]],[[7,9],[50,60],[7,9],[5,6]],
 [[10,12],[65,75],[10,12],[7,8]],[[13,15],[80,90],[13,15],[9,10]],[[16,18],[95,110],[16,18],[11,12]],[[25,40],[180,220],[22,37],[25,38]]
];
const TARGETS=Object.freeze({direct:Object.freeze([]),hp:Object.freeze([1]),hpRen:Object.freeze([0,1]),hpRenSpeed:Object.freeze([0,1,3]),max:Object.freeze([0,1,2,3])});
const NPC=['철혈단심, 협골위날.','오단인으로 태어나 오단인으로 죽겠습니다!','여기는 오단부족의 지역입니다!','상단은 이쪽에서 줄을 서시고 물건을 확인하고 상단보급은 저쪽에 작길을 찾아가세요.'];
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
function dialogue(u){return pick(u,1,4)}
function seek(seed,skip){const r=new RNG(seed);for(let i=0;i<skip;i++)r.next();return r}
function locate(t,radius,skip,seq){
 if(typeof seq!=='string'||!/^[1-4]{10,24}$/.test(seq))throw Error('10~24개 연속 대사가 필요합니다.');
 if(!Number.isSafeInteger(t)||!Number.isInteger(radius)||radius<0||radius>3600||!Number.isInteger(skip)||skip<0||skip>4096||(radius*2+1)*(skip+seq.length+2)>3000000)throw Error('시각/초기 호출 탐색 범위를 줄이세요.');
 const matches=[],n=seq.length;
 for(let seed=t-radius;seed<=t+radius;seed++){
  const r=new RNG(seed);let s='';for(let i=0;i<skip+n+2;i++)s+=dialogue(r.next());
  for(let j=0;j<=skip;j++)if(s.slice(j,j+n)===seq)matches.push({seed,skip:j,pair:s.slice(j+n,j+n+2)});
 }
 return matches;
}
function plan(seed,skip,start,end,mode,cap=2000000,observed=10){
 if(![start,end].every(Number.isInteger)||start<1||end>7||start>end||!Object.hasOwn(TARGETS,mode)||!Number.isInteger(observed)||observed<10||observed>26||!Number.isInteger(skip)||skip<0||skip>4096||!Number.isInteger(cap)||cap<0||cap>5000000)throw Error('복용 범위 오류.');
 const targets=TARGETS[mode];const rng=seek(seed,skip+observed);const previewRng=rng.clone();const immediate=RANGES[start-1].map(range=>pick(previewRng.next(),...range));let remaining=cap,total=0,rows=[],complete=true;
 for(let i=start;i<=end;i++){
  const ranges=RANGES[i-1],buf=[rng.next(),rng.next(),rng.next(),rng.next()],digits=[];
  let n=0;
  if(targets.length){
   while(!targets.every(j=>pick(buf[j],...ranges[j])===ranges[j][1])){
    if(remaining===0){complete=false;break}
    digits.push(dialogue(buf.shift()));buf.push(rng.next());n++;remaining--;
   }
  }
  if(!complete)break;
  const values=buf.map((u,j)=>pick(u,...ranges[j]));total+=n;
  rows.push({pill:i,count:n,values,attack:i===7?50:0,tail:digits.slice(-8).join(''),digits:digits.join('')});
 }
 const sums=[0,0,0,0];for(const r of rows)r.values.forEach((v,j)=>sums[j]+=v);
 return {rows,total,sums,attack:rows.reduce((n,r)=>n+r.attack,0),complete,cap,observed,immediate,mode,targets};
}
// Count-only traversal: exactly the same RNG window and draw order as plan,
// but does not build conversation strings for discarded time candidates.
function countRoute(seed,skip,start,end,mode,cap,observed){
 const rng=seek(seed,skip+observed),targets=TARGETS[mode],counts=[],values=[];let total=0;
 for(let i=start;i<=end;i++){
  const ranges=RANGES[i-1];let b=[rng.next(),rng.next(),rng.next(),rng.next()],n=0;
  while(!targets.every(j=>pick(b[j],...ranges[j])===ranges[j][1])){
   if(total+n===cap)return null;
   b[0]=b[1];b[1]=b[2];b[2]=b[3];b[3]=rng.next();n++;
  }
  total+=n;counts.push(n);values.push(b.map((u,j)=>pick(u,...ranges[j])));
 }
 return {seed,total,counts,values};
}
// A later legal consumption cannot improve the earliest feasible finish:
// every pill consumes exactly four draws, and waiting is always allowed.
function createTimingSearch(opts){
 const {t,seconds,start,end,mode,cap,skip,observed}=opts;
 if(!Number.isSafeInteger(t)||!Number.isSafeInteger(t+seconds-1)||!Number.isInteger(seconds)||seconds<1||seconds>86400||
  !Number.isInteger(start)||!Number.isInteger(end)||start<1||end>7||start>end||!Object.hasOwn(TARGETS,mode)||mode==='direct'||
  !Number.isInteger(cap)||cap<0||cap>2000000||!Number.isInteger(skip)||skip<0||skip>4096||
  !Number.isInteger(observed)||observed<12||observed>26)throw Error('시각 탐색 설정을 확인하세요.');
 const top=[],limit=10;let tested=0,pruned=0,bestTies=0;
 function snapshot(){
  return {rows:top.slice(),tested,seconds,pruned,bestTies,complete:tested===seconds,cap,skip,observed,start,end,mode,t};
 }
 function step(maxSeeds=64,maxMs=80){
  const deadline=Date.now()+maxMs;let count=0;
  while(tested<seconds&&count<maxSeeds&&(count===0||Date.now()<deadline)){
   const upper=top.length===limit?Math.min(cap,top[top.length-1].total):cap;
   const r=countRoute(t+tested,skip,start,end,mode,upper,observed);
   tested++;count++;
   if(!r){pruned++;continue}
   if(!top.length||r.total<top[0].total)bestTies=1;
   else if(r.total===top[0].total)bestTies++;
   top.push(r);top.sort((a,b)=>a.total-b.total||a.seed-b.seed);
   if(top.length>limit)top.pop();
  }
  return snapshot();
 }
 return {step,snapshot};
}
function timingSearch(opts,onProgress=()=>{}){
 const s=createTimingSearch(opts);let r=s.snapshot();
 while(!r.complete){r=s.step();onProgress(r)}
 return r;
}
const api={RNG,RANGES,TARGETS,NPC,pick,dialogue,seek,locate,plan,countRoute,createTimingSearch,timingSearch};
if(typeof module!=='undefined')module.exports=api;

self.onmessage=({data:m})=>{try{
 let result;
 if(m.kind==='locate')result=locate(m.t,m.radius,m.skip,m.seq);
 else if(m.kind==='plan')result=plan(m.seed,m.skip,m.start,m.end,m.mode,m.cap,m.observed);
 else if(m.kind==='timing')result=timingSearch(m,p=>{if(!p.complete)self.postMessage({id:m.id,progress:p})}); else throw Error('잘못된 작업');
 self.postMessage({id:m.id,result});
}catch(e){self.postMessage({id:m.id,error:String(e.message||e)})}};

return {dispatch:m=>{let response;self.postMessage=x=>{response=x};self.onmessage({data:m});return response},createTiming:createTimingSearch};})();
const NPC=['철혈단심, 협골위날.','오단인으로 태어나 오단인으로 죽겠습니다!','여기는 오단부족의 지역입니다!','상단은 이쪽에서 줄을 서시고 물건을 확인하고 상단보급은 저쪽에 작길을 찾아가세요.'];
const MAX=[[3,20,3,2],[6,45,6,4],[9,60,9,6],[12,75,12,8],[15,90,15,10],[18,110,18,12],[40,220,37,38]];
const $=id=>root.getElementById(id), fmt=n=>n.toLocaleString('ko-KR');
let seq='',locked=null,lockAt=0,verified=false,candidates=null,mode='direct',route=null,worker=null,busy=false,job=null,serial=0,detail=null,page=0;
function stamp(ms=Date.now()){return new Date(ms+Number($('tz').value)*3600000).toISOString().slice(0,19)}
function epoch(id='anchor'){const z=Number($('tz').value);return Date.parse($(id).value+'+'+String(z).padStart(2,'0')+':00')/1000}
const MODE_LABELS={direct:'즉시 복용',hp:'기혈 최대',hpRen:'기혈·인내 최대',hpRenSpeed:'기혈·인내·속도 최대',max:'4개 최대'};
let timingLatest=null,timingCfg=null,selectedTime=null;
function msg(id,s,k=''){const e=$(id);e.textContent=s;e.className='status '+k}
function hidePreview(s='첫 대사 10개를 기록하세요.'){ $('preview').classList.add('hidden');msg('previewStatus',s)}
function setRouteNull(){route=null;detail=null;$('detail').classList.add('hidden');$('tableWrap').classList.add('hidden');$('total').textContent='검증 대기';$('save').disabled=true}
function invalidate(){locked=null;lockAt=0;verified=false;candidates=null;setRouteNull();hidePreview();msg('status','첫 대사 10개를 기록한 뒤 위치를 찾으세요.');msg('routeStatus','대사 검증 대기')}
function stop(){worker?.terminate();worker=null;busy=false;job=null;serial++;render()}
function reset(){stop();seq='';invalidate();render()}
function limit(){return locked?lockAt+2:candidates===0?12:candidates>1?24:Math.max(10,seq.length)}
function render(){
 const expected=locked?lockAt+2:seq.length>=10?Math.max(12,Math.min(24,seq.length+1)):10;
 $('obsCount').textContent=seq.length+' / '+expected;$('seq').value=seq;$('slots').replaceChildren();
 for(let i=0;i<expected;i++){let item=document.createElement('div');item.className='slot'+(i>=10?' hold':'');const sm=document.createElement('small'),st=document.createElement('strong');sm.textContent=i+1;st.textContent=seq[i]||'–';if(locked&&i>=lockAt&&seq[i])item.classList.add(seq[i]===locked.pair[i-lockAt]?'good':'bad');item.append(sm,st);$('slots').append(item)}
 const canInput=!busy&&seq.length<limit();
 for(const b of $('choices').children)b.disabled=!canInput;
 $('undo').disabled=busy||!seq.length;$('locate').disabled=busy||seq.length<10||seq.length>24||!!locked;
 $('seq').disabled=busy;$('seq').maxLength=limit();$('generate').disabled=busy||!verified;$('save').disabled=busy||!route;
 $('cancel').disabled=!busy;$('now').disabled=busy;$('timing').disabled=busy;$('timeCancel').disabled=job?.kind!=='timing';
 for(const id of ['timeAnchor','timeNow','timeStart','timeEnd','timeMode','timeSeconds','timeCap','timeUseRange'])$(id).disabled=busy;
 for(const b of root.querySelectorAll('[data-mode]')){b.classList.toggle('active',b.dataset.mode===mode);b.disabled=busy}
}
function send(kind,params,onDone){
 if(busy)return;busy=true;const id=++serial,message={kind,id,...params};job={id,kind,onDone};const target=kind==='locate'?'status':kind==='timing'?'timeStatus':'routeStatus';
 function finish(m){if(m.id!==job?.id)return;if(m.progress){timingLatest=m.progress;timingProgress(m.progress);return}const cb=job.onDone;worker?.terminate();worker=null;job=null;busy=false;if(m.error){msg(target,m.error,'bad');if(kind==='locate'){candidates=0;hidePreview('탐색 범위 또는 시작 시각을 확인하세요.')}}else cb(m.result);render()}
 let fallbackStarted=false;
 function fallback(){
  if(fallbackStarted||job?.id!==id)return;fallbackStarted=true;worker?.terminate();worker=null;render();
  if(kind==='timing'){
   let search;try{search=localDispatch.createTiming(message)}catch(e){finish({id,error:String(e.message||e)});return}
   function chunk(){if(job?.id!==id)return;try{const r=search.step(16,50);if(r.complete)finish({id,result:r});else{finish({id,progress:r});setTimeout(chunk,0)}}catch(e){finish({id,error:String(e.message||e)})}}
   setTimeout(chunk,0);
  }else setTimeout(()=>{if(job?.id!==id)return;try{finish(localDispatch.dispatch(message))}catch(e){finish({id,error:String(e.message||e)})}},0);
 }
 render();let url;
 try{url=URL.createObjectURL(new Blob([workerSource],{type:'text/javascript'}));worker=new Worker(url);worker.onmessage=({data:m})=>finish(m);worker.onerror=()=>fallback();worker.postMessage(message)}
 catch(e){fallback()}
 finally{if(url)URL.revokeObjectURL(url)}
}
function locateNow(){if(seq.length<10||seq.length>24||busy||locked)return;const t=epoch(),radius=Number($('radius').value),skip=Number($('skip').value);msg('status','시간·호출 후보 탐색 중…');hidePreview('후보를 찾는 중입니다.');send('locate',{t,radius,skip,seq},matches=>{
 candidates=matches.length;
 if(matches.length===0){msg('status','일치 후보 없음. '+(seq.length<12?'11·12번째 대사를 추가로 기록할 수 있습니다. ':'')+'실행 시각·번호·탐색 범위를 확인하세요. 예측은 표시하지 않습니다.','bad');hidePreview('일치 후보 없음');return}
 if(matches.length>1){msg('status','후보 '+fmt(matches.length)+'개. '+(seq.length>=24?'관측 상한에 도달했습니다. 새 실행에서 다시 관측하세요.':'다음 실제 대사를 입력해 계속 좁히세요. (최대 24개, 확정 후 추가 2개)'),'warn');hidePreview('후보가 여러 개이므로 단일 복용 결과를 확정할 수 없습니다.');return}
 locked=matches[0];lockAt=seq.length;msg('status','후보 1개 · 초기화 '+stamp(locked.seed*1000).replace('T',' ')+' · 선행 '+locked.skip+'회. '+(lockAt+1)+'·'+(lockAt+2)+'번째 사전 예측: '+locked.pair.split('').join(' → ')+' · 실제 대사 두 개를 입력하세요.','warn');previewNow();
 })}
function validateRange(){const start=Number($('start').value),end=Number($('end').value);if(!Number.isInteger(start)||!Number.isInteger(end)||start<1||end>7||start>end){msg('routeStatus','복용 회차를 확인하세요.','bad');return null}return {start,end}}
function showPreview(r){
 for(let i=0;i<4;i++)$('preview'+i).textContent='+'+r.immediate[i];
 $('preview').classList.remove('hidden');
 msg('previewStatus',(verified?'추가 검증 2회 일치':'유일 후보 · 추가 검증 전 잠정값')+' · 대사 '+r.observed+'회 직후 · '+$('start').value+'번째 복용'+(Number($('start').value)===7?' · 공격 +50':''),verified?'good':'warn');
}
function previewNow(){if(!locked||busy||!locked.pair.startsWith(seq.slice(lockAt)))return;const range=validateRange();if(!range)return;send('plan',{start:range.start,end:range.start,seed:locked.seed,skip:locked.skip,observed:seq.length,mode:'direct',cap:0},showPreview)}
function check(){
 if(locked){
  const actual=seq.slice(lockAt),match=locked.pair.startsWith(actual);verified=match&&actual.length===2;
  if(!match){msg('status','불일치: 사전 예측 '+locked.pair+' / 실제 '+actual+'. 복용 예측 차단. 번호 수정 또는 재시작하세요.','bad');hidePreview('검증 불일치');setRouteNull();msg('routeStatus','복용 예측 차단','bad')}
  else if(verified){msg('status','사전 예측 두 번 모두 일치 · '+locked.pair.split('').join(' → ')+' · 현재 관측 '+seq.length+'회','good');generate()}
  else{msg('status','사전 예측 '+locked.pair.split('').join(' → ')+' · '+actual.length+' / 2 일치. 남은 실제 대사를 입력하세요.','warn');previewNow()}
 }else if(seq.length>=10)locateNow();
 render();
}
function add(n){if(busy||seq.length>=limit())return;seq+=n;setRouteNull();hidePreview('현재 관측 위치 재계산 중');check()}
function edit(next){if(busy)return;const n=next.replace(/[^1-4]/g,'').slice(0,limit());if(n===seq)return;const old=seq;seq=n;setRouteNull();hidePreview('현재 관측 위치 재계산 중');if(!locked||n.length<lockAt||n.slice(0,lockAt)!==old.slice(0,lockAt)){invalidate();}else verified=false;check()}
function generate(){if(!verified||!locked||busy)return;const range=validateRange();if(!range)return;setRouteNull();msg('routeStatus','현재 난수 위치에서 복용 순서 계산 중…');send('plan',{...range,seed:locked.seed,skip:locked.skip,observed:seq.length,mode,cap:2000000},r=>{route=r;showPreview(r);showRoute();compareSelectedTime(r)})}

function cell(tr,v,cl){const td=document.createElement('td');if(v instanceof HTMLElement)td.append(v);else td.textContent=v;if(cl)td.className=cl;tr.append(td)}
function showRoute(){const r=route;if(!r)return;$('rows').replaceChildren();$('sum').replaceChildren();for(const x of r.rows){const tr=document.createElement('tr');cell(tr,x.pill+'번째');const b=document.createElement('button');b.className='count';b.textContent=x.count?fmt(x.count)+'회':'바로 복용';b.onclick=()=>showDetail(x);cell(tr,b);x.values.forEach((v,j)=>cell(tr,'+'+v,v===MAX[x.pill-1][j]?'max':''));cell(tr,x.tail||'—','mono');$('rows').append(tr)}
 const tr=document.createElement('tr');cell(tr,'합계');cell(tr,fmt(r.total)+'회');r.sums.forEach(v=>cell(tr,'+'+v));cell(tr,r.attack?'공격 +'+r.attack:'—');$('sum').append(tr);$('tableWrap').classList.remove('hidden');$('total').textContent='추가 대화 '+fmt(r.total)+'회';msg('routeStatus',!r.complete?'상한 200만 회 내에 선택 목표의 전체 경로 미발견. 표시된 행까지만 계산됨.':'대사 검증 일치 · 현재 관측 '+r.observed+'회 + 추가 '+fmt(r.total)+'회. 각 행에서 대화 횟수는 새로 계산하며, 복용 전에 마지막 번호를 대조하세요.',r.complete?'good':'warn')}
function showDetail(x,p=0){detail=x;page=Math.min(Math.max(0,p),Math.max(0,Math.ceil(x.digits.length/100)-1));$('detail').classList.remove('hidden');$('detailTitle').textContent=x.pill+'번째 · '+fmt(x.count)+'회';const s=x.digits.slice(page*100,page*100+100);$('detailDigits').textContent=s?Array.from({length:Math.ceil(s.length/10)},(_,i)=>String(page*100+i*10+1).padStart(6,' ')+'  '+s.slice(i*10,i*10+10)).join('\n'):'추가 대화 없음';$('detailPage').textContent=(page+1)+' / '+Math.max(1,Math.ceil(x.digits.length/100));$('detailPrev').disabled=page===0;$('detailNext').disabled=(page+1)*100>=x.digits.length}
function save(){
 if(!route||!locked)return;
 const range=validateRange(),r=route,z=Number($('tz').value);
 if(!range)return;
 const stats=(v)=>'인내 +'+v[0]+' / 기혈 +'+v[1]+' / 회피 +'+v[2]+' / 속도 +'+v[3];
 const lines=['칠보현단 복용 경로 및 관측 기록','',
  '게임 실행 시각: '+$('anchor').value.replace('T',' ')+' (UTC+'+z+')',
  '난수 초기화 시각: '+timeFormat(locked.seed)+' (UTC+'+z+')',
  '초기화 시드: '+locked.seed,
  '실행 시각 대비 초기화 차이: '+(locked.seed-epoch())+'초',
  '시각 탐색 범위: ±'+$('radius').value+'초 / 최대 선행 호출 '+$('skip').value+'회',
  '선행 호출: '+locked.skip+'회',
  '관측 대사: '+seq.slice(0,lockAt),
  '검증 대사: '+seq.slice(lockAt)+' (예측: '+locked.pair+')',
  '총 관측: '+r.observed+'회','',
  '복용 회차: '+range.start+'~'+range.end+'번째',
  '목표: '+MODE_LABELS[mode],
  '총 추가 대화: '+r.total+'회',
  '합계: '+stats(r.sums)+(r.attack?' / 공격 +'+r.attack:''),
  '상태: '+(r.complete?'전체 경로 계산 완료':'탐색 상한 도달 · 표시된 회차까지만 계산'),''];
 for(const x of r.rows){
  lines.push('['+x.pill+'번째 복용]','추가 대화: '+x.count+'회',stats(x.values)+(x.attack?' / 공격 +'+x.attack:''),'끝 대사 번호: '+(x.tail||'없음'),'전체 추가 대사 번호:');
  if(x.digits){for(let i=0;i<x.digits.length;i+=100)lines.push(x.digits.slice(i,i+100));}
  else lines.push('없음');
  lines.push('');
 }
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob(['\uFEFF',lines.join('\r\n')],{type:'text/plain;charset=utf-8'}));
 a.href=u;a.download='qibao-route-'+Date.now()+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
}
for(let i=1;i<=7;i++){for(const id of ['start','end','timeStart','timeEnd']){const o=document.createElement('option');o.value=i;o.textContent=i+'번째';$(id).append(o)}}
$('end').value=1;$('anchor').value=stamp();$('timeStart').value=1;$('timeEnd').value=7;$('timeMode').value='max';$('timeAnchor').value=stamp(Date.now()+60000);
NPC.forEach((s,i)=>{const b=document.createElement('button'),n=document.createElement('b'),txt=document.createElement('span');n.textContent=i+1;txt.textContent=s;b.append(n,txt);b.onclick=()=>add(String(i+1));$('choices').append(b)});
$('seq').oninput=e=>edit(e.target.value);$('undo').onclick=()=>edit(seq.slice(0,-1));$('locate').onclick=locateNow;
$('now').onclick=()=>{reset();$('anchor').value=stamp();};$('reset').onclick=()=>reset();$('cancel').onclick=()=>{if(job?.kind==='timing'){cancelTiming();return}stop();msg('status','계산을 중단했습니다.');msg('routeStatus','계산 중단')};
for(const id of ['anchor','tz','radius','skip'])$(id).onchange=()=>{reset();};
for(const id of ['start','end'])$(id).onchange=()=>{stop();if(id==='start'&&Number($('end').value)<Number($('start').value))$('end').value=$('start').value;setRouteNull();if(verified)generate();else if(locked)previewNow()};
$('generate').onclick=generate;$('save').onclick=save;
for(const b of root.querySelectorAll('[data-mode]'))b.onclick=()=>{mode=b.dataset.mode;setRouteNull();if(verified)generate();else if(locked)previewNow();render()};
$('closeDetail').onclick=()=>{$('detail').classList.add('hidden');detail=null};$('detailPrev').onclick=()=>detail&&showDetail(detail,page-1);$('detailNext').onclick=()=>detail&&showDetail(detail,page+1);$('detailCopy').onclick=async()=>{if(detail){try{await navigator.clipboard.writeText(detail.digits);$('detailCopy').textContent='복사됨'}catch{$('detailCopy').textContent='복사 실패 · TXT 저장 이용'}}};
function timeCfg(){
 const keys=['start','end','seconds','cap'];const c={t:epoch('timeAnchor'),mode:$('timeMode').value,skip:0,observed:12,delay:0};
 for(const k of keys)c[k]=Number($('time'+k[0].toUpperCase()+k.slice(1)).value);
 if(!Number.isSafeInteger(c.t)||!keys.every(k=>Number.isInteger(c[k]))||c.start<1||c.end>7||c.start>c.end||
 c.seconds<1||c.seconds>86400||c.cap<0||c.cap>2000000||c.skip<0||c.skip>4096||c.observed<12||c.observed>26||Math.abs(c.delay)>3600||!['hp','hpRen','hpRenSpeed','max'].includes(c.mode))return null;
 return c;
}
function timeFormat(t){return stamp(t*1000).replace('T',' ')}
function timingProgress(r){msg('timeStatus','탐색 중 '+fmt(r.tested)+' / '+fmt(r.seconds)+'초 · '+(r.rows.length?'현재 최소 '+fmt(r.rows[0].total)+'회':'아직 상한 내 후보 없음'),'warn')}
function clearTiming(){if(busy)return;timingLatest=null;timingCfg=null;$('timeResults').replaceChildren();msg('timeStatus','설정 변경 · 다시 탐색하세요.')}
function prepareTime(x,c){
 if(busy)return;
 if(x.seed-c.delay<Math.floor(Date.now()/1000)){msg('timeStatus','선택한 실행 시각이 지났습니다. 1분 뒤부터 다시 탐색하세요.','warn');return}
 reset();selectedTime={...c,row:x};
 $('start').value=String(c.start);$('end').value=String(c.end);mode=c.mode;
 $('anchor').value=stamp((x.seed-c.delay)*1000);
 $('timeSelected').classList.remove('hidden');
 msg('timeSelected','선택: '+timeFormat(x.seed)+' 초기화 · '+c.start+'~'+c.end+'번째 · '+MODE_LABELS[c.mode]+' · 예상 추가 '+fmt(x.total)+'회. 게임 완전 종료 후 실제 실행 순간에 지금 기록을 누르고 대사를 다시 관측하세요.','warn');
 render();
}
function compareSelectedTime(r){
 if(!selectedTime||!locked)return;
 const c=selectedTime;
 if(c.start!==Number($('start').value)||c.end!==Number($('end').value)||c.mode!==mode)return;
 const same=c.row.seed===locked.seed&&c.skip===locked.skip&&c.observed===seq.length;
 msg('timeSelected',(same?'선택한 난수 위치와 실제 검증 위치 일치.':'선택 후보와 실제 난수 위치가 다릅니다. 실제 관측으로 경로를 다시 계산했습니다.')+' · 예상 '+fmt(c.row.total)+'회 / 실제 관측 기준 '+fmt(r.total)+'회'+(r.complete?'':' (미완료)'),same&&r.complete?'good':'warn');
}
function showTiming(r,c){
 timingLatest=r;
 $('timeResults').replaceChildren();
 const prefix=c.start+'~'+c.end+'번째 · '+MODE_LABELS[c.mode]+' · ';
 if(!r.rows.length){msg('timeStatus',prefix+(r.complete?'전체 '+fmt(r.tested)+'초 탐색 완료. 상한 '+fmt(c.cap)+'회 내 후보 없음.':'탐색 중단 · 검사 '+fmt(r.tested)+'초 · 후보 없음.'),'warn');return}
 msg('timeStatus',prefix+(r.complete?'전체 '+fmt(r.tested)+'초 검사 완료 · 범위 내 최소 ':'중단 · '+fmt(r.tested)+'초 검사 · 잠정 최소 ')+fmt(r.rows[0].total)+'회 · 최소 동률 '+fmt(r.bestTies)+'개 · 선행 '+c.skip+'회 / 관측 '+c.observed+'회',r.complete?'good':'warn');
 for(const [i,x] of r.rows.entries()){
  const row=document.createElement('div');row.className='time-row';const info=document.createElement('div');
  const title=document.createElement('strong');title.textContent=(i===0?'최소 후보 · ':'')+'추가 '+fmt(x.total)+'회';
  const seed=document.createElement('small');seed.textContent='목표 초기화 '+timeFormat(x.seed);
  const launch=document.createElement('small');launch.textContent='권장 실행 '+timeFormat(x.seed-c.delay)+(x.seed-c.delay<Math.floor(Date.now()/1000)?' · 지난 시각':'');
  const counts=document.createElement('small');counts.textContent=x.counts.map((n,j)=>(c.start+j)+'회차 '+fmt(n)+'회').join(' · ');
  const sums=document.createElement('small'),sum=[0,1,2,3].map(j=>x.values.reduce((n,v)=>n+v[j],0));
  sums.textContent='인내 +'+sum[0]+' · 기혈 +'+sum[1]+' · 회피 +'+sum[2]+' · 속도 +'+sum[3]+(c.end===7?' · 공격 +50':'');
  info.append(title,seed,launch,counts,sums);const b=document.createElement('button');b.textContent='새 관측 준비';b.onclick=()=>prepareTime(x,c);row.append(info,b);$('timeResults').append(row);
 }
}
function cancelTiming(){if(job?.kind!=='timing')return;const r=timingLatest,c=timingCfg;stop();if(r&&c)showTiming(r,c);else msg('timeStatus','탐색 중단 · 후보 없음','warn')}
$('timeNow').onclick=()=>{$('timeAnchor').value=stamp(Date.now()+60000);clearTiming()};
$('timeUseRange').onclick=()=>{$('timeStart').value=$('start').value;$('timeEnd').value=$('end').value;$('timeMode').value=mode==='direct'?'max':mode;clearTiming()};
for(const id of ['timeAnchor','timeStart','timeEnd','timeMode','timeSeconds','timeCap'])$(id).onchange=()=>{if(id==='timeStart'&&Number($('timeEnd').value)<Number($('timeStart').value))$('timeEnd').value=$('timeStart').value;clearTiming()};
$('timeCancel').onclick=cancelTiming;
$('timing').onclick=()=>{
 const c=timeCfg();if(!c){msg('timeStatus','검색 설정을 확인하세요.','bad');return}
 timingCfg=c;timingLatest=null;$('timeResults').replaceChildren();msg('timeStatus','설정 범위의 모든 초기화 시각을 탐색 중…');
 send('timing',c,r=>showTiming(r,c));
};

document.addEventListener('keydown',e=>{if(host.hidden||e.repeat||e.ctrlKey||e.altKey||e.metaKey||['INPUT','SELECT','TEXTAREA'].includes((root.activeElement||document.activeElement)?.tagName))return;if(/^[1-4]$/.test(e.key)){e.preventDefault();add(e.key)}});
render();

}};
})();
