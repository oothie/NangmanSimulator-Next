/* Independent research model. No game access, network or save data. */
'use strict';
const M=(1n<<48n)-1n,A=0x5deece66dn,C=11n,MAX=2047483645n;
const step=s=>(s*A+C)&M;
const back=s=>((s-C)*246154705703781n)&M;
const fromTime=t=>((BigInt(t)<<16n)|0x330en)&M;
const roll=s=>Number((s>>17n)%3n)+1;
const out=s=>Number((s>>17n)%MAX+1n);
function jump(s,n){let a=A,b=C;while(n>0){if(n%2)s=(a*s+b)&M;b=(a*b+b)&M;a=(a*a)&M;n=Math.floor(n/2)}return s}
const PERMS=[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]];
const STATE_CAP=1000000, SCAN_CAP=3000000, WORK_CAP=12000000;
function validate(c){
 for(const k of ['minTime','maxTime','maxDraw','minGap','maxGap'])if(!Number.isSafeInteger(c[k]))throw Error('정수 범위를 확인하세요.');
 if(c.minTime<0||c.maxTime<c.minTime||c.maxDraw<1||c.minGap<1||c.maxGap<c.minGap||c.maxGap>20)throw Error('탐색 범위가 잘못되었습니다.');
 const scan=(c.maxTime-c.minTime+1)*c.maxDraw;
 if(scan>SCAN_CAP)throw Error('초기 탐색 범위가 너무 큽니다. 최대 300만 개입니다.');
 if(!['auto','fixed'].includes(c.mapping))throw Error('동작 대응 설정 오류');
 return scan;
}
class Finder {
 constructor(c){this.c={...c};this.scan=validate(c);this.perms=c.mapping==='auto'?PERMS:[PERMS[0]];this.rows=this.perms.map(()=>new Set());this.n=0;this.skipped=0;this.failed=null;}
 get count(){return this.rows.reduce((n,a)=>n+a.size,0)}
 get mappings(){return this.rows.flatMap((r,i)=>r.size?[this.perms[i]]:[])}
 fail(reason){this.rows=this.perms.map(()=>new Set());this.failed=reason;return this.summary()}
 add(label){
  if(![1,2,3].includes(label))throw Error('동작 번호는 1~3만 가능합니다.');
  if(this.failed)return this.summary();
  this.n++;
  const c=this.c,next=this.perms.map(()=>new Set());let total=0;
  if(this.n===1){
   for(let t=c.minTime;t<=c.maxTime;t++){let s=fromTime(t);for(let n=1;n<=c.maxDraw;n++){
    s=step(s);const v=roll(s);
    for(let i=0;i<this.perms.length;i++)if(this.perms[i][label-1]===v&&!next[i].has(s)){
      next[i].add(s);if(++total>STATE_CAP)return this.fail('후보 상한 초과: 시간 또는 호출 범위를 줄여 다시 시작하세요.');
    }
   }}
  }else{
   if(this.count*c.maxGap>WORK_CAP)return this.fail('연산 상한 초과: 호출 간격 또는 시간 범위를 줄이세요.');
   for(let i=0;i<this.perms.length;i++){
    const goal=this.perms[i][label-1],nn=next[i];
    for(const s of this.rows[i]){let v=s;for(let g=1;g<=c.maxGap;g++){v=step(v);if(g<c.minGap||roll(v)!==goal||nn.has(v))continue;nn.add(v);if(++total>STATE_CAP)return this.fail('후보 상한 초과: 탐색 범위를 줄이세요.')}}
   }
  }
  this.rows=next;return this.summary();
 }
 forecast(){
  if(this.failed||!this.n||!this.count)return [];
  const labels=new Set();
  for(let i=0;i<this.rows.length;i++)for(const s of this.rows[i]){let v=s;for(let g=1;g<=this.c.maxGap;g++){v=step(v);if(g>=this.c.minGap)labels.add(this.perms[i].indexOf(roll(v))+1);if(labels.size===3)return [1,2,3]}}
  return [...labels].sort();
 }
 pair(){
  if(this.failed||this.n<7||!this.count)return [];
  if(this.count*this.c.maxGap*this.c.maxGap>WORK_CAP)return [];
  let answer=null;
  for(let i=0;i<this.rows.length;i++)for(const s of this.rows[i]){
   let a=s;for(let g=1;g<=this.c.maxGap;g++){a=step(a);if(g<this.c.minGap)continue;
    const x=this.perms[i].indexOf(roll(a))+1;let b=a;
    for(let h=1;h<=this.c.maxGap;h++){b=step(b);if(h<this.c.minGap)continue;
     const y=this.perms[i].indexOf(roll(b))+1;
     if(!answer)answer=[x,y];else if(answer[0]!==x||answer[1]!==y)return [];
    }
   }
  }
  return answer||[];
 }
 origins(){
  const c=this.c;
  if(this.failed||this.count!==1||c.minGap!==c.maxGap||c.maxDraw>5000)return [];
  let v=[...this.rows.find(r=>r.size)][0];
  for(let i=1;i<this.n+this.skipped;i++)for(let g=0;g<c.minGap;g++)v=back(v);
  const result=[];
  for(let i=1;i<=c.maxDraw;i++){
   v=back(v);
   if((v&65535n)!==0x330en)continue;
   const time=Number(v>>16n);
   if(time>=c.minTime&&time<=c.maxTime)result.push({time,firstDraw:i,currentDraw:i+(this.n-1+this.skipped)*c.minGap});
  }
  return result;
 }
 summary(){return {count:this.count,mappings:this.mappings,observed:this.n,scan:this.scan,failed:this.failed,next:this.forecast(),pair:this.pair(),origins:this.origins()}}
 purchase(min,max){
  if(!Number.isSafeInteger(min)||!Number.isSafeInteger(max)||min<0||max<min||max>5000)throw Error('추가 호출 범위는 0~5000입니다.');
  return this.purchaseOffsets(Array.from({length:max-min+1},(_,i)=>min+i));
 }
 purchaseOffsets(offsets){
  if(!Array.isArray(offsets)||!offsets.length||offsets.length>5001||offsets.some(k=>!Number.isSafeInteger(k)||k<0||k>5000))throw Error('추가 호출 후보 오류');
  if(this.failed||!this.n||!this.count)return {status:'unavailable'};
  if(this.count*offsets.length>WORK_CAP)return {status:'budget'};
  let first=null;
  for(const r of this.rows)for(const s of r)for(const k of offsets){
   const role=jump(s,8+k),born=jump(role,133),v=[out(role),out(born)];
   if(!first)first=v;else if(first[0]!==v[0]||first[1]!==v[1])return {status:'ambiguous'};
  }
  return first?{status:'conditional',role:first[0],born:first[1]}:{status:'unavailable'};
 }
}
// One unobserved letter poll may consume exactly 2 or 3 draws.
function mailOffsets(shopOpens,mailMin,mailMax,draws=0){
 if(![shopOpens,mailMin,mailMax].every(Number.isSafeInteger)||shopOpens<0||shopOpens>20||mailMin<0||mailMax<mailMin||mailMax>20)throw Error('상점·편지 횟수 오류');
 if(![0,2,3].includes(draws))throw Error("편지 호출량 설정 오류");
 const a=new Set();for(let n=mailMin;n<=mailMax;n++)for(let k=(draws||2)*n;k<=(draws||3)*n;k++)a.add(shopOpens+k);
 return [...a].sort((a,b)=>a-b);
}
class MailFinder extends Finder{
 constructor(c){
  super(c);
  if(c.mapping!=='fixed'||c.minGap!==1||c.maxGap!==1||c.maxDraw>3000)throw Error('편지 조회 진단은 간격 1, 첫 호출 최대 3000 및 원본 번호 고정에서만 가능합니다.');
  this.layers=[new Set(),new Set(),new Set()];
 }
 transitions(s,i){const v=step(s);return i===0?[[v,0],...(this.c.mailDraws===3?[]:[[step(step(v)),1]]),...(this.c.mailDraws===2?[]:[[step(step(step(v))),2]])]:[[v,i]]}
 add(label){
  if(![1,2,3].includes(label))throw Error('동작 번호는 1~3만 가능합니다.');
  if(this.failed)return this.summary();this.n++;
  const a=[new Set(),new Set(),new Set()];
  if(this.n===1){for(let t=this.c.minTime;t<=this.c.maxTime;t++){let origin=fromTime(t);for(let n=1;n<=this.c.maxDraw;n++){for(const [v,j] of this.transitions(origin,0))if(roll(v)===label)a[j].add(v);origin=step(origin)}
    if(a.reduce((n,r)=>n+r.size,0)>STATE_CAP)return this.fail('후보 상한 초과');
  }}
  else for(let i=0;i<3;i++)for(const s of this.layers[i])for(const [v,j] of this.transitions(s,i))if(roll(v)===label)a[j].add(v);
  if(a.reduce((n,r)=>n+r.size,0)>STATE_CAP)return this.fail('후보 상한 초과');
  this.layers=a;this.rows=[new Set(a.flatMap(r=>[...r]))];return this.summary();
 }
 forecast(){
  if(this.failed||!this.n)return [];
  const a=new Set();for(let i=0;i<3;i++)for(const s of this.layers[i])for(const [v] of this.transitions(s,i)){a.add(roll(v));if(a.size===3)return [1,2,3]}return [...a].sort();
 }
 pair(){
  if(this.failed||this.n<7||!this.count)return [];
  let a=null;
  for(let i=0;i<3;i++)for(const s of this.layers[i])for(const [v,j] of this.transitions(s,i))for(const [w] of this.transitions(v,j)){
   const q=[roll(v),roll(w)];if(!a)a=q;else if(a[0]!==q[0]||a[1]!==q[1])return [];
  }return a||[];
 }
 origins(){
  if(this.failed||this.count!==1)return [];
  const a=[];for(let i=0;i<3;i++)for(const s of this.layers[i]){
   const n=this.n+[0,2,3][i];let v=s;for(let j=0;j<n-1;j++)v=back(v);
   for(let first=1;first<=this.c.maxDraw;first++){v=back(v);if((v&65535n)!==0x330en)continue;const time=Number(v>>16n);
   if(time>=this.c.minTime&&time<=this.c.maxTime)a.push({time,firstDraw:i?null:first,currentDraw:n+first-1,mailDraws:[0,2,3][i]});}
  }return a;
 }
 summary(){return {...super.summary(),mailUsed:this.layers.map((r,i)=>r.size?[0,2,3][i]:null).filter(x=>x!==null)}}
}
// Enumerate prospective purchase hypotheses without seeing the post-purchase save.
function purchaseHypotheses(finder,offsets){
 if(!finder||finder.failed||finder.n<9||finder.count!==1)throw Error('9회 이상 관측하고 단일 상태를 확보하세요.');
 if(!Array.isArray(offsets)||!offsets.length||offsets.length>81||offsets.some(k=>!Number.isSafeInteger(k)||k<0||k>5000))throw Error('실측 후보는 최대 81개입니다.');
 const s=[...finder.rows.find(r=>r.size)][0];
 return [...new Set(offsets)].sort((a,b)=>a-b).map(extra=>{
  const r=jump(s,8+extra),b=jump(r,133);
  return {extra,roleOffset:8+extra,bornOffset:141+extra,role:out(r),born:out(b)};
 });
}
// Research only. Paths can include multiple hidden draw bursts, constrained
// by a total budget. A fit is not a prediction nor a proof of the cause.
class InterferenceFinder extends Finder {
 constructor(c){
  super(c);
  if(c.mapping!=='fixed'||c.minGap!==1||c.maxGap>10||!Number.isSafeInteger(c.extraBudget)||c.extraBudget<0||c.extraBudget>30)throw Error('간섭 진단 설정 오류');
  this.cost=new Map();
 }
 fail(reason){this.cost.clear();return super.fail(reason)}
 add(label){
  if(![1,2,3].includes(label))throw Error('동작 번호는 1~3만 가능합니다.');
  if(this.failed)return this.summary();
  this.n++;const next=new Map(),c=this.c,limit=c.extraBudget;
  if(this.n===1){
   for(let t=c.minTime;t<=c.maxTime;t++){let s=fromTime(t);for(let i=1;i<=c.maxDraw;i++){s=step(s);if(roll(s)===label)next.set(s,0)}}
  }else{
   if(this.cost.size*c.maxGap>WORK_CAP)return this.fail('간섭 진단 연산 한도 초과 (미판정)');
   for(const [s,n] of this.cost){
    let v=s;
    for(let extra=0;extra<=Math.min(c.maxGap-1,limit-n);extra++){
     v=step(v);if(roll(v)!==label)continue;
     const k=n+extra,old=next.get(v);
     if(old===undefined||old>k)next.set(v,k);
    }
   }
  }
  if(next.size>STATE_CAP)return this.fail('간섭 진단 후보 한도 초과 (미판정)');
  this.cost=next;this.rows=[new Set(next.keys())];
  return this.summary();
 }
 forecast(){return []}
 pair(){return []}
 origins(){return []}
 purchase(){return {status:'unavailable'}}
 purchaseOffsets(){return {status:'unavailable'}}
 summary(){
  let min=null;for(const c of this.cost.values())if(min===null||c<min)min=c;
  return {...super.summary(),interference:true,minExtra:min,extraBudget:this.c.extraBudget};
 }
}

// Track only continuous, exact one-draw observation suffixes after a possible
// time reseed. A newly started candidate is never a confirmed prediction.
class ResetFinder extends Finder {
 constructor(c){super(c);this.paths=[];this.best=[];this.lastAt=null;this.run=0;this.frozen=false}
 add(label,at){
  if(![1,2,3].includes(label))throw Error('동작 번호는 1~3만 가능합니다.');
  if(this.failed)return this.summary();
  // Free shop comparison advances the already-frozen state, not the
  // reseed search. Conditional tables require a completed shop probe.
  if(at===undefined||this.frozen){
   if(!this.frozen)throw Error('재초기화 관측 시각이 필요합니다.');
   const a=super.add(label);
   if(!this.count)this.best=[];
   return this.summary();
  }
  const stamp=Math.floor(Date.parse(at)/1000);
  if(!Number.isSafeInteger(stamp)||stamp<0)throw Error('경공 관측 시각 오류');
  const start=this.n++;const next=[];
  for(const p of this.paths){const state=step(p.state);if(roll(state)===label)next.push({...p,state})}
  // First observation uses the normal anchor. Later candidate reseeds must
  // occur near the preceding observation or before the present input.
  let lo,hi,firstMax;
  if(start===0){lo=this.c.anchorTime-30;hi=this.c.anchorTime+30;firstMax=128}
  else {lo=this.lastAt-3;hi=stamp+1;firstMax=8;if(hi-lo>24||hi<lo){lo=stamp-6;hi=stamp+1}}
  for(let t=Math.max(0,lo);t<=hi;t++){
   let state=fromTime(t);
   for(let firstDraw=1;firstDraw<=firstMax;firstDraw++){
    state=step(state);
    if(roll(state)===label)next.push({start,time:t,firstDraw,state});
   }
  }
  this.lastAt=stamp;
  this.paths=next;
  this.run=next.length?this.n-Math.min(...next.map(p=>p.start)):0;
  this.best=this.run>=7?next.filter(p=>this.n-p.start===this.run):[];
  this.rows=[new Set(this.best.map(p=>p.state))];
  return this.summary();
 }
 origins(){
  if(!this.best.length||!this.count)return [];
  return this.best.map(p=>({time:p.time,firstDraw:p.firstDraw,start:p.start+1,currentDraw:p.firstDraw+this.n-p.start-1+(this.skipped||0)}));
 }
 summary(){
  const a=super.summary(),p=this.best.length===1&&this.count===1?this.best[0]:null;
  return {...a,resetAware:true,resetRun:this.frozen&&p?this.n-p.start:this.run,resetKey:p?p.time+':'+p.firstDraw+':'+p.start:null};
 }
 freeze(){if(this.count!==1||this.best.length!==1)throw Error('재초기화 단일 후보가 필요합니다.');this.frozen=true}
 purchase(min,max){return this.probeVerified?super.purchase(min,max):{status:'unavailable'}}
 purchaseOffsets(offsets){return this.frozen&&this.probeVerified?super.purchaseOffsets(offsets):{status:'unavailable'}}
}

function createFinder(c){return c.resetAware===true?new ResetFinder(c):c.interference===true?new InterferenceFinder(c):c.mailRecovery===true?new MailFinder(c):new Finder(c)}
if(typeof module!=='undefined')module.exports={Finder,MailFinder,InterferenceFinder,ResetFinder,createFinder,mailOffsets,purchaseHypotheses,fromTime,step,jump,roll,out,PERMS,validate};

// Every lane is an explicit bounded hypothesis. A diagnostic result never
// becomes a proof of a purchase path. Fixed normal map jumps are preferred.
const RECOVERY_LANES=[
 {radius:30,maxDraw:128,minGap:1,maxGap:1,mapping:'fixed',mailRecovery:false,description:'기본 · 전후 30초 / 최초 1~128회'},
 {radius:120,maxDraw:3000,minGap:1,maxGap:1,mapping:'fixed',mailRecovery:false,description:'첫 호출 확대 · 전후 120초 / 최초 1~3,000회'},
 {radius:120,maxDraw:3000,minGap:1,maxGap:1,mapping:'fixed',mailRecovery:true,mailDraws:0,description:'첫 호출 지연 + 자동편지조회 1회 (2/3회 소비)'},
 {radius:600,maxDraw:128,minGap:1,maxGap:1,mapping:'fixed',mailRecovery:false,description:'기기 시각 차이 · 전후 10분 / 최초 1~128회'},
 {radius:30,maxDraw:128,minGap:1,maxGap:8,mapping:'fixed',mailRecovery:false,interference:true,extraBudget:18,description:'반복 주변 이벤트·자동편지 소비 진단 (총 추가 18회 / 간격 최대 8회)'},
 {radius:30,maxDraw:3000,minGap:1,maxGap:1,mapping:'auto',mailRecovery:false,description:'초기 계산기 · 동작 번호 대응 6종 / 최초 1~3,000회'},
 {radius:30,maxDraw:3000,minGap:1,maxGap:2,mapping:'auto',mailRecovery:false,description:'초기 계산기 · 동작 간 호출 1~2회 / 번호 대응 6종'}
];
function recoveryConfig(base,level){
 const x=RECOVERY_LANES[level];if(!x)throw Error('진단 범위가 없습니다.');
 const center=Number.isSafeInteger(base.anchorTime)?base.anchorTime:Math.floor((base.minTime+base.maxTime)/2);
 const {radius,description,...rest}=x;
 return {...base,resetAware:false,interference:false,extraBudget:0,mailDraws:0,...rest,anchorTime:center,minTime:center-radius,maxTime:center+radius,diagnostic:level,diagnosticDescription:description};
}
function resetRecoveryConfig(base){return {...recoveryConfig(base,0),resetAware:true,diagnostic:7,diagnosticDescription:'입력 시각 기반 재초기화 탐색'};}
if(typeof module!=='undefined')module.exports={RECOVERY_LANES,recoveryConfig,resetRecoveryConfig};

/* Wash kernel extracted from the existing Nangman manual engine; no account data. */
const TABLES={"source":"v2.0.7 bundled talent snapshot","order":"apk pairs() order as resolved by reference wash_source_engine.js","quality_weights":{"1":560,"2":374,"3":64,"4":2},"talents":[{"id":401,"name":"月峰倩影","name_ko":"월봉청영","weight":2,"type":184,"limits":{"char_limit":101,"par_limit":["talent_LingYue",1],"zz_limit":[151,152,153,154]}},{"id":418,"name":"备用天赋","name_ko":"备用天赋","weight":4,"type":418,"limits":{"sex_limit":9}},{"id":408,"name":"百毒难侵","name_ko":"백독난침","weight":2,"type":408,"limits":{"char_limit":101,"par_limit":["nlliandu_tf",1],"zz_limit":[151,152,153,154]}},{"id":264,"name":"枪棍绝伦","name_ko":"창곤 절륜","weight":4,"type":183,"limits":{"zz_limit":[151,152,153,154]}},{"id":192,"name":"八面玲珑","name_ko":"팔면영롱","weight":2,"type":178,"limits":{}},{"id":245,"name":"麒麟臂","name_ko":"麒麟臂","weight":3,"type":245,"limits":{"char_limit":101,"par_limit":["talent_QiLingBi",1]},"hidden":true},{"id":400,"name":"道心剑胆","name_ko":"도심검담","weight":2,"type":184,"limits":{"char_limit":101,"par_limit":["taiyi_tf1",1],"zz_limit":[152,153,154]}},{"id":267,"name":"天人合一","name_ko":"천인합일","weight":4,"type":170,"limits":{"zz_limit":[151,152,153,154]}},{"id":193,"name":"虎背熊腰","name_ko":"거대한 체구","weight":2,"type":179,"limits":{"sex_limit":1}},{"id":207,"name":"神龙马壮","name_ko":"신룡마장","weight":3,"type":179,"limits":{}},{"id":407,"name":"备用天赋","name_ko":"备用天赋","weight":2,"type":407,"limits":{"sex_limit":9}},{"id":244,"name":"练气期","name_ko":"练气期","weight":3,"type":244,"limits":{"char_limit":101,"par_limit":["study_2736",100],"zz_limit":[153,154]},"hidden":true},{"id":189,"name":"火眼金睛","name_ko":"화안금정","weight":2,"type":175,"limits":{}},{"id":190,"name":"初生牛犊","name_ko":"하룻 강아지","weight":2,"type":176,"limits":{}},{"id":406,"name":"备用天赋","name_ko":"备用天赋","weight":2,"type":406,"limits":{"sex_limit":9}},{"id":243,"name":"缩阳入腹","name_ko":"축양입복","weight":2,"type":243,"limits":{"sex_limit":1}},{"id":188,"name":"不动如山","name_ko":"부동여산","weight":2,"type":174,"limits":{}},{"id":206,"name":"梵我合一","name_ko":"범아합일","weight":3,"type":178,"limits":{}},{"id":191,"name":"铜筋铁骨","name_ko":"동근철골","weight":3,"type":177,"limits":{}},{"id":278,"name":"梅花六步","name_ko":"매화 6보","weight":2,"type":172,"limits":{"char_limit":101,"par_limit":["mh_tianfu_401",1],"zz_limit":[151,152,153,154]}},{"id":178,"name":"逢凶化吉","name_ko":"전화위복","weight":1,"type":178,"limits":{}},{"id":268,"name":"天生神力","name_ko":"천생신력","weight":4,"type":171,"limits":{"zz_limit":[151,152,153,154]}},{"id":405,"name":"备用天赋","name_ko":"备用天赋","weight":2,"type":405,"limits":{"sex_limit":9}},{"id":242,"name":"目光如炬","name_ko":"밝은 눈빛","weight":1,"type":242,"limits":{"char_limit":101}},{"id":196,"name":"刀法高手","name_ko":"도법 고수","weight":2,"type":182,"limits":{}},{"id":404,"name":"备用天赋","name_ko":"备用天赋","weight":1,"type":404,"limits":{"sex_limit":9}},{"id":260,"name":"两仪相合","name_ko":"양의삼합","weight":3,"type":258,"limits":{"vip_limit":1,"char_limit":101}},{"id":179,"name":"体壮如牛","name_ko":"건강한 몸","weight":1,"type":179,"limits":{}},{"id":241,"name":"猫眼","name_ko":"고양이 눈","weight":2,"type":241,"limits":{"char_limit":101}},{"id":258,"name":"兄弟齐心","name_ko":"한마음의 형제","weight":2,"type":258,"limits":{"vip_limit":1,"sex_limit":1,"char_limit":101}},{"id":263,"name":"刀法绝伦","name_ko":"도법 절륜","weight":4,"type":182,"limits":{"zz_limit":[151,152,153,154]}},{"id":197,"name":"枪棍高手","name_ko":"창곤 고수","weight":2,"type":183,"limits":{}},{"id":240,"name":"过目不忘","name_ko":"대단한 기억력","weight":2,"type":240,"limits":{}},{"id":412,"name":"备用天赋","name_ko":"备用天赋","weight":3,"type":412,"limits":{"sex_limit":9}},{"id":259,"name":"姐妹同心","name_ko":"한마음 한뜻의 자매","weight":2,"type":258,"limits":{"vip_limit":1,"sex_limit":2,"char_limit":101}},{"id":230,"name":"味同鸡肋","name_ko":"계륵","weight":1,"type":230,"limits":{}},{"id":262,"name":"剑术无双","name_ko":"검술 무쌍","weight":4,"type":181,"limits":{"zz_limit":[151,152,153,154]}},{"id":413,"name":"备用天赋","name_ko":"备用天赋","weight":3,"type":413,"limits":{"sex_limit":9}},{"id":256,"name":"生死至交","name_ko":"生死至交","weight":3,"type":256,"limits":{"vip_limit":1,"sex_limit":9,"zz_limit":[153,154]}},{"id":195,"name":"剑术高手","name_ko":"검술 고수","weight":2,"type":181,"limits":{}},{"id":274,"name":"生机盎然","name_ko":"생기충만","weight":2,"type":273,"limits":{}},{"id":231,"name":"风流倜傥","name_ko":"호방","weight":1,"type":231,"limits":{"sex_limit":1}},{"id":209,"name":"剑术宗师","name_ko":"검술 종사","weight":3,"type":181,"limits":{}},{"id":257,"name":"百战百胜","name_ko":"백전백승","weight":3,"type":257,"limits":{"char_limit":101,"par_limit":["talent_BaiSheng",1]}},{"id":210,"name":"刀法宗师","name_ko":"도법 종사","weight":3,"type":182,"limits":{}},{"id":410,"name":"备用天赋","name_ko":"备用天赋","weight":3,"type":410,"limits":{"sex_limit":9}},{"id":183,"name":"枪棍好手","name_ko":"창곤 명인","weight":1,"type":183,"limits":{}},{"id":419,"name":"备用天赋","name_ko":"备用天赋","weight":4,"type":419,"limits":{"sex_limit":9}},{"id":275,"name":"龙腾虎跃","name_ko":"용등호약","weight":3,"type":273,"limits":{}},{"id":208,"name":"拳脚宗师","name_ko":"권각 종사","weight":3,"type":180,"limits":{}},{"id":211,"name":"枪棍宗师","name_ko":"창곤 종사","weight":3,"type":183,"limits":{}},{"id":182,"name":"刀法好手","name_ko":"도법 명인","weight":1,"type":182,"limits":{}},{"id":254,"name":"六斗米论","name_ko":"육두미론","weight":2,"type":254,"limits":{"char_limit":101,"par_limit":["talent_LiuDouMi",100],"zz_limit":[151,152,153,154]}},{"id":176,"name":"浑身是胆","name_ko":"대담무쌍","weight":1,"type":176,"limits":{}},{"id":276,"name":"不灭肉身","name_ko":"불멸육신","weight":4,"type":273,"limits":{"zz_limit":[151,152,153,154]}},{"id":174,"name":"固若金汤","name_ko":"난공불락","weight":1,"type":174,"limits":{}},{"id":416,"name":"备用天赋","name_ko":"备用天赋","weight":4,"type":416,"limits":{"sex_limit":9}},{"id":255,"name":"飞蝗石","name_ko":"飞蝗石","weight":2,"type":255,"limits":{"sex_limit":9}},{"id":232,"name":"一目十行","name_ko":"일목십행","weight":1,"type":232,"limits":{}},{"id":201,"name":"骨骼精奇","name_ko":"골격정기","weight":3,"type":173,"limits":{}},{"id":234,"name":"两肋插刀","name_ko":"친구의리","weight":2,"type":234,"limits":{}},{"id":277,"name":"赴汤蹈火","name_ko":"赴汤蹈火","weight":4,"type":234,"limits":{"sex_limit":9,"vip_limit":2,"zz_limit":[152,153,154]}},{"id":177,"name":"皮糙肉厚","name_ko":"두꺼운 살","weight":1,"type":177,"limits":{}},{"id":198,"name":"返璞归真","name_ko":"반박귀진","weight":3,"type":170,"limits":{}},{"id":417,"name":"备用天赋","name_ko":"备用天赋","weight":4,"type":417,"limits":{"sex_limit":9}},{"id":280,"name":"","name_ko":"","weight":4,"type":280,"limits":{"sex_limit":9}},{"id":199,"name":"拔山扛鼎","name_ko":"발산강정","weight":3,"type":171,"limits":{}},{"id":270,"name":"鹤骨龙筋","name_ko":"학골용근","weight":4,"type":173,"limits":{"zz_limit":[151,152,153,154]}},{"id":170,"name":"精气旺盛","name_ko":"정기왕성","weight":1,"type":170,"limits":{}},{"id":248,"name":"九阴鬼脉","name_ko":"구음귀맥","weight":4,"type":248,"limits":{"vip_limit":1,"zz_limit":[152,153,154]}},{"id":269,"name":"飘忽若神","name_ko":"표홀약신","weight":4,"type":172,"limits":{"zz_limit":[151,152,153,154]}},{"id":414,"name":"备用天赋","name_ko":"备用天赋","weight":4,"type":414,"limits":{"sex_limit":9}},{"id":236,"name":"阴阳之体","name_ko":"阴阳之体","weight":3,"type":236,"limits":{"sex_limit":3,"char_limit":101}},{"id":253,"name":"千里眼","name_ko":"천리안","weight":2,"type":253,"limits":{"char_limit":101}},{"id":185,"name":"臂力过人","name_ko":"강한팔힘","weight":2,"type":171,"limits":{}},{"id":204,"name":"一夫当关","name_ko":"일부당관","weight":3,"type":176,"limits":{}},{"id":181,"name":"剑术好手","name_ko":"검술 명인","weight":1,"type":181,"limits":{}},{"id":171,"name":"孔武有力","name_ko":"뛰어난힘","weight":1,"type":171,"limits":{}},{"id":415,"name":"备用天赋","name_ko":"备用天赋","weight":4,"type":415,"limits":{"sex_limit":9}},{"id":271,"name":"转世金仙","name_ko":"환생금선","weight":4,"type":177,"limits":{"zz_limit":[151,152,153,154]}},{"id":249,"name":"玄阳神脉","name_ko":"현양신맥","weight":4,"type":248,"limits":{"vip_limit":1,"zz_limit":[152,153,154]}},{"id":411,"name":"备用天赋","name_ko":"备用天赋","weight":3,"type":411,"limits":{"sex_limit":9}},{"id":186,"name":"健步如飞","name_ko":"건보여비","weight":2,"type":172,"limits":{}},{"id":250,"name":"混元奇脉","name_ko":"혼원기맥","weight":4,"type":248,"limits":{"vip_limit":1,"zz_limit":[152,153,154]}},{"id":200,"name":"轻如鸿毛","name_ko":"가벼운 깃털","weight":3,"type":172,"limits":{}},{"id":194,"name":"拳脚高手","name_ko":"권각 고수","weight":2,"type":180,"limits":{}},{"id":237,"name":"疯疯癫癫","name_ko":"실성","weight":2,"type":237,"limits":{}},{"id":180,"name":"拳脚好手","name_ko":"권각 명인","weight":1,"type":180,"limits":{}},{"id":252,"name":"青龙白虎","name_ko":"청룡백호","weight":2,"type":252,"limits":{"sex_limit":1,"char_limit":101,"par_limit":["talent_MuRenYinJi",1]}},{"id":272,"name":"岿然顶天","name_ko":"귀연정천","weight":4,"type":179,"limits":{"zz_limit":[151,152,153,154]}},{"id":203,"name":"阴阳双瞳","name_ko":"음양쌍목","weight":3,"type":175,"limits":{}},{"id":403,"name":"备用天赋","name_ko":"备用天赋","weight":1,"type":403,"limits":{"sex_limit":9}},{"id":279,"name":"血源铸体","name_ko":"혈원주체","weight":2,"type":279,"limits":{"char_limit":101,"par_limit":["xc_bathe_tf",1],"zz_limit":[151,152,153,154]}},{"id":172,"name":"身轻如燕","name_ko":"신경여연","weight":1,"type":172,"limits":{}},{"id":266,"name":"术绍岐黄","name_ko":"술소기황","weight":4,"type":265,"limits":{"zz_limit":[151,152,153,154]}},{"id":251,"name":"一心两用","name_ko":"일심겸용","weight":4,"type":251,"limits":{"vip_limit":1,"zz_limit":[153,154]}},{"id":175,"name":"洞若观火","name_ko":"동약관화","weight":1,"type":175,"limits":{}},{"id":202,"name":"四两拨千斤","name_ko":"사량발천근","weight":3,"type":174,"limits":{}},{"id":238,"name":"红尘作伴","name_ko":"속세의 동료","weight":3,"type":238,"limits":{"char_limit":101}},{"id":205,"name":"金刚不坏","name_ko":"금강불괴","weight":3,"type":177,"limits":{}},{"id":187,"name":"筋骨坚实","name_ko":"튼튼한 근골","weight":2,"type":173,"limits":{}},{"id":273,"name":"朝气蓬勃","name_ko":"생기발랄","weight":1,"type":273,"limits":{}},{"id":173,"name":"根骨略优","name_ko":"근골우세","weight":1,"type":173,"limits":{}},{"id":233,"name":"义冲云霄","name_ko":"의충운소","weight":1,"type":233,"limits":{"char_limit":101}},{"id":402,"name":"备用天赋","name_ko":"备用天赋","weight":1,"type":402,"limits":{"sex_limit":9}},{"id":247,"name":"一闻千悟","name_ko":"일문천오","weight":3,"type":247,"limits":{}},{"id":235,"name":"壮骨酒","name_ko":"장골주","weight":1,"type":235,"limits":{"par_limit":["num_ZhuangGu",10]}},{"id":184,"name":"气息浑厚","name_ko":"짙은기운","weight":2,"type":170,"limits":{}},{"id":261,"name":"拳脚无双","name_ko":"권각 무쌍","weight":4,"type":180,"limits":{"zz_limit":[151,152,153,154]}},{"id":420,"name":"备用天赋","name_ko":"备用天赋","weight":4,"type":420,"limits":{"sex_limit":9}},{"id":265,"name":"精通医理","name_ko":"의학정통","weight":2,"type":265,"limits":{}},{"id":409,"name":"备用天赋","name_ko":"备用天赋","weight":3,"type":409,"limits":{"sex_limit":9}},{"id":246,"name":"翩若惊鸿","name_ko":"편약경홍","weight":3,"type":246,"limits":{"char_limit":101}},{"id":239,"name":"五蕴皆空","name_ko":"오온개공","weight":2,"type":239,"limits":{"char_limit":101,"sx_limit":["con",60]}}],"qualifications":{"150":{"slots":0,"base_pity":0},"151":{"slots":1,"base_pity":700},"152":{"slots":2,"base_pity":800},"153":{"slots":3,"base_pity":850},"154":{"slots":4,"base_pity":900}}};
const ALL_TALENTS=TABLES.talents;
const TALENTS=ALL_TALENTS.filter(t=>!t.hidden); // UI/허용 후보용
const BYID=new Map(ALL_TALENTS.map(t=>[+t.id,t]));
const KO_NAME_OVERRIDE={"271":"환생금선","272":"귀연정천","250":"혼원기맥","249":"현양신맥","268":"천생신력","260":"양의상합","269":"표홀약신","251":"일심겸용","263":"도법 절륜","264":"창곤 절륜","267":"천인합일","262":"검술 무쌍","276":"불멸육신","270":"학골용근","248":"구음귀맥","266":"술소기황","261":"권각 무쌍"};
function koName(id){
 const t=BYID.get(+id);
 if(!t)return "ID "+id;
 const ov=KO_NAME_OVERRIDE[+id];
 if(ov)return ov;
 return t.name_ko||t.name||("ID "+id);
}
const FULL_IDS=ALL_TALENTS.map(t=>+t.id);
const QW=Object.fromEntries(Object.entries(TABLES.quality_weights).map(([k,v])=>[+k,+v]));
const FULL_W=ALL_TALENTS.map(t=>QW[+t.weight]);
const PURPLES=ALL_TALENTS.filter(t=>+t.weight===4), PURPLE_IDS=PURPLES.map(t=>+t.id), PURPLE_W=PURPLES.map(_=>2);
const QUAL=TABLES.qualifications;
const COST={1:{0:1},2:{0:2,1:3},3:{0:3,1:4,2:6},4:{0:5,1:6,2:8,3:10}};
const MASK48=(1n<<48n)-1n,MULT=0x5DEECE66Dn,INC=0xBn,MAX_RANDOM=2047483645n;

let SAVE=null,ENGINE_CACHE=new Map();
const SPECIAL_RULES=[
 {key:"owon",label:"오온개공",kind:"mainCon60",mainOnly:true},
 {key:"talent_LingYue",label:"월봉청영",kind:"var",var:"talent_LingYue",value:1,mainOnly:true},
 {key:"nlliandu_tf",label:"백독난침",kind:"var",var:"nlliandu_tf",value:1,mainOnly:true,note:"독초/독물 재료를 가방에서 반복 정제(提炼)하다 자기중독을 겪은 뒤 해금 · 정확 횟수는 미확인"},
 {key:"taiyi_tf1",label:"도심검담",kind:"var",var:"taiyi_tf1",value:1,mainOnly:true},
 {key:"mh_tianfu_401",label:"매화 6보",kind:"var",var:"mh_tianfu_401",value:1,mainOnly:true},
 {key:"talent_BaiSheng",label:"백전백승",kind:"var",var:"talent_BaiSheng",value:1,mainOnly:true},
 {key:"talent_LiuDouMi",label:"육두미론",kind:"var",var:"talent_LiuDouMi",value:100,mainOnly:true},
 {key:"talent_MuRenYinJi",label:"청룡백호",kind:"var",var:"talent_MuRenYinJi",value:1,mainOnly:true},
 {key:"xc_bathe_tf",label:"혈원주체",kind:"var",var:"xc_bathe_tf",value:1,mainOnly:true},
 {key:"num_ZhuangGu",label:"장골주",kind:"var",var:"num_ZhuangGu",value:10,note:"주인공·동료 공통 · 장골주 10개 이상 복용 시 세수풀에 추가될 수 있음"}
];
const SPECIAL_STATE={};

function dc(x){return structuredClone(x)}
function recs(v){return Array.isArray(v)?v:(v&&typeof v==="object"?Object.values(v):[])}
function rolesOf(save){
 const a=[];if(!save)return a;if(save.MainRole&&save.MainRole.ID!=null)a.push(["주인공",save.MainRole]);
 for(const [f,n] of [["Roles","동료"],["Leavers","이탈 동료"]])for(const r of recs(save[f]))if(r&&r.ID!=null)a.push([n,r]);
 return a;
}

function isMainRole(role){return !!(SAVE?.MainRole&&role&&+SAVE.MainRole.ID===+role.ID)}
function luaRandom(seed,upper){
 let st=((BigInt(seed>>>0)<<16n)|0x330En)&MASK48;st=(st*MULT+INC)&MASK48;return Number((st>>17n)%BigInt(upper)+1n)
}
function stat(role,key){return Math.floor((+(role[key]||0)+ +(role["Born"+key]||0))*(1+0.00006*+(role[key+"Gift"]||0)))}

function eligible(t,c){
 if(!specialAllowedOverride(t,c))return false;
 const L=t.limits||{};
 if((L.vip_limit||0)>c.vip)return false;
 if(L.char_limit!=null && +L.char_limit!==c.roleId && !(+L.char_limit===101&&c.roleId===1))return false;
 if(L.sex_limit!=null && +L.sex_limit!==c.sex)return false;
 if(L.zz_limit!=null){const a=Array.isArray(L.zz_limit)?L.zz_limit:[L.zz_limit];if(!a.map(Number).includes(c.z))return false}
 if(L.par_limit!=null && c.vars[String(L.par_limit[0])]!==L.par_limit[1])return false;
 if(L.lv_limit!=null && c.level>+L.lv_limit)return false;
 if(L.sx_limit!=null && +(c.stats[String(L.sx_limit[0])]||0)<+L.sx_limit[1])return false;
 return true;
}
function engineFor(state){
 const gv=state.global_vars||{};
 const key=[state.role_id,state.zizhi,state.sex,state.vip,state.role_level,
            state.role_stats.str_val,state.role_stats.dex,state.role_stats.con,state.role_stats.int_val,
            gv.talent_LingYue,gv.nlliandu_tf,gv.taiyi_tf1,gv.mh_tianfu_401,gv.talent_BaiSheng,gv.talent_LiuDouMi,
            gv.talent_MuRenYinJi,gv.xc_bathe_tf,gv.num_ZhuangGu].join("|");
 if(ENGINE_CACHE.has(key))return ENGINE_CACHE.get(key);
 const c={roleId:state.role_id,salt:state.salt,z:state.zizhi,sex:state.sex,vip:state.vip,level:state.role_level,
 stats:{str:state.role_stats.str_val,dex:state.role_stats.dex,con:state.role_stats.con,int:state.role_stats.int_val},vars:gv};
 const allowed=new Set(TALENTS.filter(t=>eligible(t,c)).map(t=>+t.id));
 const e={c,allowed};ENGINE_CACHE.set(key,e);return e;
}
function draw(seed,ids,weights,c,saltOffset=0){
 const total=weights.reduce((a,b)=>a+b,0),ns=luaRandom(+seed+total+c.roleId+c.salt + +saltOffset,Number(MAX_RANDOM));
 let p=ns%total+1;for(let i=0;i<ids.length;i++){p-=weights[i];if(p<=0)return [ids[i],ns]}throw Error("draw exhausted")
}
function rawNormal(seed,eng,off=0){return draw(seed,FULL_IDS,FULL_W,eng.c,off)}
function rawPurple(seed,eng){return draw(seed,PURPLE_IDS,PURPLE_W,eng.c,0)}


function applySpecialVars(baseVars,role){
 const v={...(baseVars||{})};
 for(const r of SPECIAL_RULES){
   const on=!!SPECIAL_STATE[r.key]&&(!r.mainOnly||isMainRole(role));
   if(r.kind==="var")v[r.var]=on?r.value:0;
 }
 // 오온개공은 원본 조건 char_limit=101 + 근골60에 더해 명시 체크가 필요.
 v.__owon_enabled=isMainRole(role)&&!!SPECIAL_STATE.owon;
 return v;
}
function specialAllowedOverride(t,c){
 // 주인공 전용 특수자질만 별도 제한. 장골주(id 235)는 num_ZhuangGu>=10 조건만 적용되어 동료도 가능.
 const mainOnlySpecialIds=new Set([401,408,400,278,257,254,252,279]);
 if(mainOnlySpecialIds.has(+t.id) && +c.roleId!==1)return false;
 // 오온개공: ID가 명확하지 않아 테이블 조건(char_limit 101 + sx_limit con>=60)을 이용.
 const L=t.limits||{};
 const looksOwon=(+L.char_limit===101 && Array.isArray(L.sx_limit) && String(L.sx_limit[0])==="con" && +L.sx_limit[1]>=60);
 if(looksOwon && !c.vars.__owon_enabled)return false;
 return true;
}

function stateFromSave(save,role,vip=1,zOverride=null){
 const born=role.BornTalent||{},luck=role.LuckTalent||{};
 const talents=[];for(const x of recs(role.Talents)){const id=x?.ID??x?.id;if(id!=null&&+id>0)talents.push({id:+id,locked:!!(x.Lock??x.lock)})}
 const pills=recs(save.Items).filter(x=>x&&+x.ID===2601).reduce((a,x)=>a+(+x.Num||0),0);
 const st={mode:"seed",zizhi:+(zOverride||role.ZiZhi||153),sex:+(role.Sex||1),vip:+vip,seed:+(born.S||0),
 luck_seed:+(luck.S||0),luck_seed_inited:luck.S!=null,role_id:+role.ID,salt:+(save.CenterID||278440)%1000000,
 talents,tal_lucky:+(role.TalLucky||0),total_wash:0,total_talent_bars:0,total_pills:0,bag_pills:pills,has_bag_pills:true,
 gold_count:0,pity_count:0,quality_counts:{"1":0,"2":0,"3":0,"4":0},last_purple_total_pills:null,exchange_count:0,
 role_level:+(role.Level||90),role_stats:{str_val:stat(role,"Str"),dex:stat(role,"Dex"),con:stat(role,"Con"),int_val:stat(role,"Int")},
 global_vars:applySpecialVars(save.globalVariable||{},role)};
 if(Object.prototype.hasOwnProperty.call(born,"RC")){st.born_talent_rc=+(born.RC||0);st.international_wash=true}
 return st;
}
function washOnce(before){
 const s=dc(before),eng=engineFor(s),q=+s.zizhi,slots=+QUAL[String(q)].slots;
 const kept=s.talents.filter(t=>t.locked).map(dc),locks=kept.length;if(locks>=slots)throw Error("모든 슬롯 잠금");
 const cost=COST[slots][locks];let seed=+s.seed,rc=+(s.born_talent_rc||0),luck=+(s.luck_seed||0),linit=!!s.luck_seed_inited;
 const intl=!!s.international_wash,pityArmed=+s.tal_lucky>=+QUAL[String(q)].base_pity;let pityActive=pityArmed;
 let talents=kept,seen=new Set(kept.map(t=>+t.id)),purplePage=false,pityTriggered=false,draws=0;
 const quals={"1":+(s.quality_counts?.["1"]||0),"2":+(s.quality_counts?.["2"]||0),"3":+(s.quality_counts?.["3"]||0),"4":+(s.quality_counts?.["4"]||0)};
 while(talents.length<slots){
   let c;if(pityActive){if(!linit){luck=seed;linit=true}[c,luck]=rawPurple(luck,eng)}
   else{[c,seed]=rawNormal(seed,eng,intl?rc:0);if(intl)rc++}
   if(++draws>100000)throw Error("wash draw did not converge");
   if(!eng.allowed.has(c)||seen.has(c))continue;
   const w=+BYID.get(c).weight;if(w===4&&purplePage)continue;
   talents.push({id:c,locked:false});seen.add(c);quals[String(w)]++;
   if(w===4){purplePage=true;pityTriggered=pityActive;pityActive=false}
 }
 const washNo=+s.total_wash+1,pills=+s.total_pills+cost,prev=s.last_purple_total_pills;
 const gap=!purplePage?null:pills-(prev||0),wasFirst=purplePage&&+s.gold_count===0;
 Object.assign(s,{seed,luck_seed:luck,luck_seed_inited:linit,talents,tal_lucky:purplePage?0:+s.tal_lucky+slots-locks,
 total_wash:washNo,total_talent_bars:+s.total_talent_bars+slots-locks,total_pills:pills,bag_pills:Math.max(0,+s.bag_pills-cost),
 gold_count:+s.gold_count+(purplePage?1:0),pity_count:+s.pity_count+(pityTriggered?1:0),quality_counts:quals});
 if(intl)s.born_talent_rc=rc;if(purplePage)s.last_purple_total_pills=pills;
 return {state:s,result:{wash_no:washNo,talents:dc(talents),got_gold:purplePage,pills_used:cost,total_pills:pills,was_pity:pityTriggered,
 pity_armed:pityArmed,tal_lucky:s.tal_lucky,purple_gap_pills:gap,is_first_purple:wasFirst,raw_draws:draws}};
}

const SHOP_DATA={"10029":{"id":10029,"name":"月蓉","lv":1,"sex":2,"sl":"江湖中人","zz":[150,190,200,180,200],"str":9,"dex":12,"con":9,"int":10,"talent":316},"10030":{"id":10030,"name":"李一尘","lv":1,"sex":1,"sl":"江湖中人","zz":[150,195,200,180,200],"str":10,"dex":10,"con":9,"int":10,"talent":318},"10031":{"id":10031,"name":"商昊乾","lv":1,"sex":1,"sl":"商家堡","zz":[150,210,170,190,180],"str":12,"dex":8,"con":10,"int":8,"talent":319},"10032":{"id":10032,"name":"秦无双","lv":1,"sex":2,"sl":"江湖中人","zz":[150,190,185,195,190],"str":9,"dex":10,"con":9,"int":10,"talent":320},"10034":{"id":10034,"name":"凌烟","lv":1,"sex":2,"sl":"听雪楼","zz":[150,180,200,190,210],"str":9,"dex":10,"con":9,"int":11,"talent":324},"10038":{"id":10038,"name":"杨延轩","lv":1,"sex":1,"sl":"淮中杨家","zz":[150,210,180,200,180],"str":11,"dex":9,"con":11,"int":9,"talent":326},"10042":{"id":10042,"name":"巫灵儿","lv":1,"sex":2,"sl":"苗疆","zz":[150,180,205,190,175],"str":8,"dex":11,"con":10,"int":9,"talent":315},"10044":{"id":10044,"name":"火工老僧","lv":1,"sex":1,"sl":"江湖中人","zz":[150,210,180,200,180],"str":10,"dex":8,"con":12,"int":10,"talent":331},"10045":{"id":10045,"name":"丐武圣","lv":1,"sex":1,"sl":"江湖中人","zz":[150,200,185,190,195],"str":9,"dex":11,"con":9,"int":10,"talent":333},"10046":{"id":10046,"name":"萧佩吟","lv":1,"sex":2,"sl":"百弦宫","zz":[150,180,200,190,210],"str":10,"dex":8,"con":9,"int":12,"talent":334},"10048":{"id":10048,"name":"杜月寒","lv":1,"sex":1,"sl":"江湖中人","zz":[150,185,200,190,205],"str":10,"dex":11,"con":10,"int":9,"talent":336}};
'use strict';
const DIRECT_NAMES={10029:'월영',10030:'이일진',10031:'상호건',10032:'진무쌍',10034:'능연',10038:'양연현',10042:'우영이',10044:'화공노승',10045:'개무성',10046:'소패음',10048:'두월한'};
function accountContext(save){
 if(!save?.MainRole||!Number.isSafeInteger(Number(save.CenterID))||Number(save.CenterID)<=0)throw Error('한국판 복호화 JSON 세이브가 필요합니다.');
 const owned=[...recs(save.Roles),...recs(save.Leavers)].map(r=>+r.ID);
 return {CenterID:+save.CenterID,globalVariable:{num_ZhuangGu:+save.globalVariable?.num_ZhuangGu||0},owned};
}
function shopRole(id,born){
 const r=SHOP_DATA[id];if(!r||!Number.isSafeInteger(born)||born<1||born>2047483645)throw Error('구매 동료 또는 원시맥 시드 오류');
 const z=r.zz;
 return {ID:id,Name:DIRECT_NAMES[id],Level:r.lv||1,Sex:r.sex,ZiZhi:z[0],StrGift:z[1],DexGift:z[2],ConGift:z[3],IntGift:z[4],BornStr:r.str,BornDex:r.dex,BornCon:r.con,BornInt:r.int,Str:0,Dex:0,Con:0,Int:0,TalLucky:0,Talents:[],BornTalent:{S:born,RC:0}};
}
function washTable(account,role,slots,count,vip){
 if(![1,2,3,4].includes(slots)||!Number.isSafeInteger(count)||count<1||count>2000||!Number.isSafeInteger(vip)||vip<0||vip>5)throw Error('세수 표 설정 범위 오류');
 SAVE=account;ENGINE_CACHE.clear();for(const r of SPECIAL_RULES)if(r.kind==='var')SPECIAL_STATE[r.key]=+account.globalVariable?.[r.var]===+r.value;
 let st=stateFromSave(account,role,vip,150+slots);st.bag_pills=99999999;
 const rows=[],purples=[];
 for(let i=0;i<count;i++){
  const w=washOnce(st);st=w.state;
  const cells=st.talents.map(t=>({id:t.id,name:koName(t.id),quality:+BYID.get(t.id).weight}));
  const row={wash:i+1,rawFrom:st.total_talent_bars-slots+1,rawTo:st.total_talent_bars,pills:st.total_pills,cells,pity:w.result.was_pity};
  rows.push(row);
  cells.forEach((c,j)=>{if(c.quality===4)purples.push({name:c.name,raw:row.rawFrom+j,wash:i+1,pills:row.pills,pity:row.pity})});
 }
 return {rows,purples};
}
function shopTable(account,id,born,slots,count,vip){
 if(!account||!Number.isSafeInteger(account.CenterID)||account.CenterID<=0)throw Error('구매 전 세이브를 먼저 불러오세요.');
 if(account.owned.includes(id))throw Error('이미 보유하거나 이탈한 동료입니다.');
 return washTable(account,shopRole(id,born),slots,count,vip);
}
// The displayed 원시맥 is the accepted, unlocked talent sequence (the same
// numbering as the existing manual wash engine), not rejected RNG draws.
function shopViews(account,id,born,count,vip){
 if(!Number.isSafeInteger(count)||count<1||count>2000)throw Error("자맥 조회 범위 오류");
 const views={};
 for(const slots of [1,2,3,4]){
  const full=shopTable(account,id,born,slots,Math.max(count,Math.ceil(500/slots)),vip);
  const raw=[];
  for(const row of full.rows){
   for(let i=0;i<row.cells.length&&raw.length<500;i++){
    const c=row.cells[i];raw.push({...c,raw:row.rawFrom+i,wash:row.wash,slot:i+1,pity:row.pity&&c.quality===4});
   }
   if(raw.length===500)break;
  }
  let prevPills=0,prevWash=0;
  const purples=full.purples.filter(x=>x.wash<=count).map((x,i)=>{
   const r={...x,event:i+1,gapPills:x.pills-prevPills,gapWashes:x.wash-prevWash};
   prevPills=x.pills;prevWash=x.wash;return r;
  });
  views[slots]={slots,count,raw,purples};
 }
 return views;
}
// Reconstruct possible exact RNG states from both stored outputs, then look
// backwards for a state already retained by the live jump observations.
function calibration(finder,roleSeed,bornSeed,max=5000,latest=null){
 if(!finder||!Number.isSafeInteger(roleSeed)||roleSeed<1||roleSeed>2047483645||!Number.isSafeInteger(bornSeed)||bornSeed<1||bornSeed>2047483645)throw Error('관측 및 구매 후 초기 시드가 필요합니다.');
 const inv=246154705703781n; // inverse of 0x5deece66d modulo 2^48
 const back=s=>((s-C)*inv)&M;
 const exact=[];
 const a=jump(1n,133)-jump(0n,133),b=jump(0n,133);
 for(const q of [BigInt(roleSeed-1),BigInt(roleSeed-1)+MAX]){
  if(q>=1n<<31n)continue;
  for(let lo=0;lo<131072;lo++){const s=(q<<17n)|BigInt(lo);if(out((a*s+b)&M)===bornSeed)exact.push(s)}
 }
 const gaps=new Set(),anchors=[];let matched=0;
 for(const s of exact){let v=s;for(let k=0;k<=max+8;k++){if(k>=8&&finder.rows.some(r=>r.has(v))){gaps.add(k-8);matched++}v=back(v)}}
 // If no connection, locate plausible recent reset anchors independently.
 if(Number.isSafeInteger(latest))for(const s of exact){let v=s;for(let n=1;n<=10000;n++){v=back(v);if((v&65535n)!==0x330en)continue;const t=Number(v>>16n);if(t<=latest&&t>=latest-600)anchors.push({time:t,roleDraw:n,bornDraw:n+133,inWindow:t>=finder.c.minTime&&t<=finder.c.maxTime})}}
 return {exact:exact.length,gaps:[...gaps].sort((a,b)=>a-b),matched,anchors};
}
if(typeof module!=='undefined')module.exports={accountContext,shopRole,shopTable,shopViews,washTable,calibration,DIRECT_NAMES};

'use strict';
const PERIOD=300000;
const finite=n=>Number.isFinite(n);
function phaseList(ref){
 if(ref==null)return Array.from({length:300},(_,i)=>i*1000);
 if(!finite(ref))throw Error('자동 우편 기준 시각 오류');
 return [((ref%PERIOD)+PERIOD)%PERIOD];
}
function mailN(phase,a,b,first=null){if(!finite(a)||!finite(b)||b<a)throw Error('관측 시각 순서 오류');
 if(first!=null){const count=t=>Math.max(0,1+Math.floor((t-first)/PERIOD));return count(b)-count(a)}
 return Math.floor((b-phase)/PERIOD)-Math.floor((a-phase)/PERIOD)}
function launchPhases(at){if(!finite(at))throw Error('접속 시각 오류');return Array.from({length:21},(_,i)=>{const first=at+PERIOD+(i-20)*1000;return {phase:((first%PERIOD)+PERIOD)%PERIOD,first}})}
function nextFor(p,at){const next=p.phase+(Math.floor((at-p.phase)/PERIOD)+1)*PERIOD;return p.first==null?next:Math.max(p.first,next)}
function boundaryFor(p,at,n){if(p.first==null)return p.phase+(Math.floor((at-p.phase)/PERIOD)+n)*PERIOD;const count=Math.max(0,1+Math.floor((at-p.first)/PERIOD));return p.first+(count+n-1)*PERIOD}

function tracker(state,at,ref,draws){if(typeof state!=='bigint'||![0,2,3].includes(draws))throw Error('난수 상태 오류');return {at,paths:(ref&&typeof ref==='object'?launchPhases(ref.launchAt):phaseList(ref).map(phase=>({phase}))).flatMap(p=>(draws?[draws]:[2,3]).map(d=>({...p,d,state}))) }}
function track(t,label,at){const paths=[];for(const p of t.paths){const n=mailN(p.phase,t.at,at,p.first);const state=jump(p.state,n*p.d+1);if(roll(state)===label)paths.push({...p,state})}return {at,paths}}
function forecasts(t,at){return [...new Set(t.paths.map(p=>roll(jump(p.state,mailN(p.phase,t.at,at,p.first)*p.d+1))))].sort()}
function timedPlan(t,now,max,spacing,checkout){if(!t.paths.length)throw Error('난수 불일치: 새 관측이 필요합니다.');if(!Number.isInteger(max)||max<0||max>30||now<t.at)throw Error('경공 횟수 또는 시각 오류');
 const rows=[];for(let j=0;j<=max;j++){const choices=new Map();const openAt=now+j*spacing;const end=openAt+checkout;
 for(const p of t.paths){const n0=mailN(p.phase,t.at,openAt,p.first),n1=mailN(p.phase,t.at,end,p.first);for(let n=n0;n<=n1;n++){const s=jump(p.state,j+1+n*p.d),role=out(jump(s,8)),born=out(jump(s,141));const key=role+':'+born;let r=choices.get(key);if(!r){r={j,role,born,mailDraws:[],mailCounts:[]};choices.set(key,r)}if(!r.mailDraws.includes(n*p.d))r.mailDraws.push(n*p.d);if(!r.mailCounts.includes(n))r.mailCounts.push(n)}}
 rows.push({j,openAt,end,choices:[...choices.values()],unique:choices.size===1});}return rows;
}
function nextMailRange(t,now){const next=t.paths.map(p=>nextFor(p,now));return next.length?[Math.min(...next),Math.max(...next)]:[]}
if(typeof module!=='undefined')module.exports={phaseList,mailN,tracker,track,forecasts,timedPlan,nextMailRange};

// A wash table depends on the companion's born seed, not the route used to reach it.
function groupPlans(rows){
 const grouped=new Map();
 for(const row of rows)for(const c of row.choices){
  let g=grouped.get(c.born);
  if(!g){g={born:c.born,j:c.j,paths:[],uncertain:true,status:'대기'};grouped.set(c.born,g)}
  for(const d of c.mailDraws){
   if(!g.paths.some(p=>p.j===c.j&&p.mailDraws===d))g.paths.push({j:c.j,mailDraws:d,uncertain:!row.unique});
  }
  g.uncertain=g.uncertain&&!row.unique;g.j=Math.min(g.j,c.j);
 }
 return [...grouped.values()].sort((a,b)=>a.j-b.j||a.born-b.born);
}
if(typeof module!=='undefined')module.exports.groupPlans=groupPlans;

// Compare a fixed total-RNG horizon, including waiting for future automatic mail.
// The current transaction model remains unchanged: one shop-open draw + 141
// draws to BornTalent.S. Waiting alternatives are not claims of current availability.
function futurePlans(t,now,max,spacing,checkout){
 if(!t.paths.length)throw Error('난수 불일치: 새 관측이 필요합니다.');
 if(!Number.isInteger(max)||max<0||max>30||now<t.at)throw Error('비교 범위 오류');
 const base=Math.min(...t.paths.map(p=>mailN(p.phase,t.at,now,p.first)*p.d));
 const limit=base+max,groups=new Map(),byPath=new Map(),motionCache=new Map();
 // For waiting routes, all specified mail must finish before the displayed jumps.
 function motionsAfterMail(state,consumed,j){
  if(!j)return [];
  const key=state.toString()+':'+consumed;let moves=motionCache.get(key);
  if(!moves){let next=jump(state,consumed);moves=[];for(let k=0;k<max;k++){next=step(next);moves.push(roll(next))}motionCache.set(key,moves)}
  return moves.slice(0,j);
 }
 for(let index=0;index<t.paths.length;index++){
  const p=t.paths[index],cur=mailN(p.phase,t.at,now,p.first);
  for(let j=0;j<=max;j++){
   const openAt=now+j*spacing,end=openAt+checkout;
   const earliest=mailN(p.phase,t.at,openAt,p.first),latest=mailN(p.phase,t.at,end,p.first);
   for(let n=earliest;n<=Math.floor((limit-j)/p.d);n++){
    const consumed=n*p.d,total=j+consumed;
    const born=out(jump(p.state,total+142));const key=j+':'+consumed;
    let h=byPath.get(key);if(!h){h={states:new Set(),borns:new Set()};byPath.set(key,h)}
    h.states.add(index);h.borns.add(born);
    let g=groups.get(born);if(!g){g={born,j,total,paths:[],status:'대기',uncertain:true};groups.set(born,g)}
    let path=g.paths.find(x=>x.j===j&&x.mailDraws===consumed);
    const ready=n<=latest;const boundary=boundaryFor(p,t.at,n);const wait=ready?0:Math.max(0,boundary-now);
    if(!path){path={j,mailDraws:consumed,total,ready:false,waitMin:Infinity,waitMax:0,uncertain:false,motionVariants:[]};g.paths.push(path)}
    const moves=motionsAfterMail(p.state,consumed,j);if(!path.motionVariants.some(m=>m.join(',')===moves.join(',')))path.motionVariants.push(moves);
    path.ready||=ready;path.waitMin=Math.min(path.waitMin,wait);path.waitMax=Math.max(path.waitMax,wait);g.total=Math.min(g.total,total);
   }
  }
 }
 for(const g of groups.values()){
  for(const p of g.paths){const h=byPath.get(p.j+':'+p.mailDraws);p.uncertain=h.borns.size>1||h.states.size<t.paths.length;p.motions=p.motionVariants.length===1?p.motionVariants[0]:null;delete p.motionVariants;}
  g.paths.sort((a,b)=>a.total-b.total||a.mailDraws-b.mailDraws||a.j-b.j);
  g.j=g.paths[0].j;g.uncertain=g.paths.every(p=>p.uncertain);g.ready=g.paths.some(p=>p.ready);
 }
 return [...groups.values()].sort((a,b)=>a.total-b.total||a.paths[0].mailDraws-b.paths[0].mailDraws||a.born-b.born);
}
if(typeof module!=='undefined')module.exports.futurePlans=futurePlans;

let liveFinder=null, liveTrack=null, liveRecords=[], liveConfig=null, pair=null, pass=0, phaseRef=null, mailDraws=3, lockedMismatch=false;
function report(now){const stateCount=liveTrack?new Set(liveTrack.paths.map(p=>jump(p.state,mailN(p.phase,liveTrack.at,now,p.first)*p.d))).size:liveFinder?.count||0;const draws=liveTrack?liveTrack.paths.map(p=>mailN(p.phase,liveTrack.at,now,p.first)*p.d):[];return {count:lockedMismatch?0:stateCount,mailRange:draws.length?[Math.min(...draws),Math.max(...draws)]:[],n:liveRecords.length,verified:!lockedMismatch&&!!liveTrack&&!!liveTrack.paths.length,pass,pair,forecast:liveTrack?forecasts(liveTrack,now):liveFinder?.forecast()||[],phaseCount:liveTrack?.paths.length||0,nextMail:liveTrack?nextMailRange(liveTrack,now):[],failed:lockedMismatch||(liveTrack?!liveTrack.paths.length:!!liveFinder?.failed)}}
function replayLane(level){const f=createFinder(recoveryConfig(liveConfig,level));for(const r of liveRecords)f.add(r.label,r.at);return f}
self.onmessage=({data:m})=>{try{let result;
 if(m.type==='start'){liveConfig={anchorTime:Math.floor(m.at/1000),anchorKind:'puppet',noAdventure:true,received:true};liveFinder=replayLaneAfterReset();phaseRef=m.timerStart!=null?{launchAt:m.timerStart}:m.phase;mailDraws=m.draws;result=report(m.at)}
 else if(m.type==='add'){if(lockedMismatch)throw Error('불일치 · 처음부터 다시 관측하세요.');if(!liveFinder)throw Error('자원 수령부터 시작하세요.');if(liveRecords.length&&m.at<liveRecords.at(-1).at)throw Error('관측 시각 오류');
  if(liveTrack){liveTrack=track(liveTrack,m.label,m.at);liveRecords.push({label:m.label,at:m.at});}
  else {if(pair&&pair[pass]!==m.label){lockedMismatch=true;liveRecords.push({label:m.label,at:m.at});result=report(m.at);self.postMessage({id:m.id,result});return}liveRecords.push({label:m.label,at:m.at});liveFinder.add(m.label,m.at);
   if(!liveFinder.count&&liveRecords.length>=7){for(const level of [1,3]){const f=replayLane(level);if(f.count){liveFinder=f;pair=null;pass=0;break}}}
   if(pair){if(pair[pass]===m.label&&liveFinder.count===1)pass++;else{pair=null;pass=0}}
   if(pass===2&&liveFinder.count===1){const state=[...liveFinder.rows.find(r=>r.size)][0];liveTrack=tracker(state,m.at,phaseRef,mailDraws);liveTrack.paths=liveTrack.paths.filter(p=>mailN(p.phase,liveRecords[0].at,m.at,p.first)===0);}
   else if(!pair&&liveRecords.length>=7&&liveFinder.count===1){pair=liveFinder.pair();pass=0;}
  }
  result=report(m.at)
 }else if(m.type==='clock'){result=report(m.now);}
 else if(m.type==='plan'){if(!liveTrack)throw Error('경공 사전 검증 필요');const rows=timedPlan(liveTrack,m.now,m.max,m.spacing,m.checkout);result={rows,groups:futurePlans(liveTrack,m.now,m.max,m.spacing,m.checkout),summary:report(m.now),snapshot:m.now};}
 else if(m.type==='view'){result=shopViews(m.account,m.roleId,m.born,m.count,m.vip)}
 else if(m.type==='catalog'){result=ALL_TALENTS.filter(t=>!t.hidden).map(t=>({id:t.id,name:koName(t.id),quality:t.weight,type:t.type,charOnly:!!t.limits?.char_limit,disabled:t.limits?.sex_limit===9}));}
 else if(m.type==='role'){result=shopRole(m.roleId,m.born);result.BornTalent.ID=SHOP_DATA[m.roleId].talent}
 else throw Error('요청 오류');
 self.postMessage({id:m.id,result});
 }catch(e){self.postMessage({id:m.id,error:String(e.message||e)})}};
function replayLaneAfterReset(){liveRecords=[];liveTrack=null;pair=null;pass=0;lockedMismatch=false;return replayLane(0)}
