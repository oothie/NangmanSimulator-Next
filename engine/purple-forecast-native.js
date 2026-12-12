/* Native purple forecast. Source: existing v36 gate/field/Eds models; no legacy UI or duplicate equipment catalogue. */
export function createPurpleForecast(equipmentData,sharedGateForecast=null){
 const window={EQUIP_DATA:equipmentData};
 const R=2047483645n,MASK=2147483647n;
 const koEquipName=(id,fallback)=>equipmentData?.equipment?.[String(id)]?.koName||fallback;
 function step(n){if(!Number.isSafeInteger(n)||n<1||n>2147483647)throw Error('Eds 상태가 원본 범위를 벗어났습니다');const z=BigInt.asUintN(64,(BigInt(n)+99999999n)*M+A);const q=(z>>17n)&MASK;const newSeed=Number((q<R?q:q-R)+1n),value=newSeed%99999999+1;return{after:newSeed,value,mj:Math.floor(value/10)+123,cz:Math.floor(value/10)+456}}
 function validateKnown(){
  // Structural boundary check only; parity is tested separately against the source implementation.
  const z=step(1);return Number.isSafeInteger(z.after)&&z.after>0&&z.mj===Math.floor(z.value/10)+123&&z.cz===Math.floor(z.value/10)+456;
 }
 window.__edsLabDiagnostics__={step,validateKnown};
 
(()=>{'use strict';

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const P=2147483647n,L=2047483645n,M=245109059551232n,A=48083817484545n;
function raw(v){if(v&&typeof v==='object')v=v.S??v.s??v.Value??v.value??v.seed;const n=Number(v);return Number.isSafeInteger(n)?n:NaN}
function next(seed,bound){if(!Number.isSafeInteger(seed)||seed<1||!Number.isInteger(bound)||bound<1)throw Error('관문 시드/추첨 가중치 오류');const z=BigInt.asUintN(64,(BigInt(seed)+BigInt(bound))*M+A),q=(z>>17n)&P,s=Number(q<L?q+1n:q-L+1n);return [s,(s%bound)+1]}
const COLORS={1:'백색',2:'녹색',3:'청색',4:'자색'},
 NAMES={4009:'수라장갑',4209:'지수검',4409:'천운도',4609:'흑살곤',4809:'옥형 허리띠',5009:'자미아대',5209:'오잠보갑',5409:'청운반지',5609:'청운추'};
const GATES=['연왕부','창옥','벽유교','유씨별원'];
// Original 60014 JHEquipData.initWithID proto12 (source audit v37/v161):
// the Lua 1-based grade slot table is [nil,0,1,2,3,3].
// The original source has a conditional branch, hence only the normal
// equipment path is represented here. Do NOT infer actual option values.
const SOURCE_OPTION_SLOTS=Object.freeze({1:0,2:1,3:2,4:3,5:3});
const SOURCE_OPTION_PIPELINE=Object.freeze([
 {stage:'DROP-ONLY',action:'제작 옵션 생성기 사용 금지. 관문 보스 드랍 장비에 대한 battleResult 경로만 추적',dependency:'장비 ID별 드랍 획득 난수',reconstructed:true},
 {stage:'JHMainScene.battleResult',action:'getEquipRandBetween(id,1,99999999)',dependency:'Rnds.Eds[id]',reconstructed:true},
 {stage:'JHEquipData.initWithID',action:'기본 능력치 초기화 및 옵션 슬롯 반복',dependency:'장비 ID·등급·원본 분기',reconstructed:false},
 {stage:'JHEquipData.initWithID',action:'weightRand (PC561/583, 조건부)',dependency:'JHBaseData 객체 난수 상태',reconstructed:false},
 {stage:'JHEquipData.initWithID',action:'intRandBetween (PC588, 조건부)',dependency:'옵션 수치별 원본 범위 및 객체 난수 상태',reconstructed:false},
 {stage:'JHEquipData.addExtProps',action:'JHPropData 생성 및 Key/Value 지정 (PC636)',dependency:'선행 호출 결과',reconstructed:false},
 {stage:'JHBaseData.ctor',action:'math.random()로 각 옵션 객체 S 초기화',dependency:'전역 math RNG 및 os.time() 기반 재시드',reconstructed:false}
]);
function sourceOptionModel(color){const slotCount=SOURCE_OPTION_SLOTS[color];if(!Number.isInteger(slotCount))return {slotCount:null,slots:[],status:'원본 경로 확인 필요'};
 return {slotCount,slots:Array.from({length:slotCount},(_,i)=>({slot:i+1,key:null,value:null,S:null,source:'원본 옵션 RNG 미복원'})),status:'슬롯 수만 원본 확인 · 값 미확정'};
}

const Y_POOLS={이총관:[4209,4809,5009,5409,5609],하상:[4409,4809,5009,5209,5609],엽내관:[4009,4809,5009,5409,5609],연왕:[4009,4209,4409,4609,4809,5009,5209,5409,5609]};
const D_POOLS={40372:[4609,4809,5009,5409,5609],40373:[4009,4809,5009,5409,5609],40374:[4009,4809,5009,5409,5609]};
const B_POOLS={35219:[4409,4209,4009,4609],35214:[4809,5009,5209,5409],35221:[4009,4209,4409,4609,4809,5009,5209,5409,5609]};
const L_POOLS={윤무:[5609,5409,5009],고리:[4809,5209,5609,5409],이뢰운:[4609,4409,4209,4009]};
const GC=[[30,2],[5,4],[50,1],[15,3]], YC=[[40,2],[5,4],[40,1],[15,3]], LC=[[30,2],[5,4],[50,1],[15,3]], KING=[[5,4],[44,1],[16,3],[45,2]];
const yn=[8,0,5,2,7,4,1,9,6,3],yi=[2601,2602,2603,2604,2605,2606,2628,3735,3736],yc=[1000,100,5,5,5,5,100,5,1],yw=[300,150,25,25,25,25,100,120,30];
const dm={40372:[[2601,1000,1000],[2603,6,25],[2604,6,25],[2605,6,25],[2606,6,25],[2607,1000,1000],[2641,100,80]],40373:[[3025,1500,1000],[3029,500,500],[3030,500,500],[2000,100,50],[2001,100,50],[2002,100,50]]},dor={40372:[0,5,2,7,4,1,6,3],40373:[6,4,0,1,5,2,3]};
const lm=[[2601,800,300],[2602,150,150],[2603,4,30],[2604,4,30],[2605,4,30],[2606,4,30],[2617,3,30],[2618,3,30],[2619,3,30],[2620,3,30],[2627,2,80]],lo=[[6,2606],[3,2603],[8,2618],[5,2605],[2,2602],[11,2627],[1,2601],[7,2617],[4,2604],[9,2619],[10,2620]];
let save=null,rows=[],order=GATES.slice(),counts={'연왕부':0,'창옥':0,'벽유교':0,'유씨별원':0};
function root(o){if(Array.isArray(o))return root(o.find(v=>v&&typeof v==='object')||{});return o?.data?.Rnds?o.data:o?.save?.Rnds?o.save:o}
function name(id){const c=window.EQUIP_DATA?.equipment?.[String(id)];try{return typeof koEquipName==='function'?koEquipName(id,c?.name||NAMES[id]||String(id)):NAMES[id]||c?.name||String(id)}catch{return NAMES[id]||String(id)}}
function model(save){let sds={...(save.Rnds?.Sds||{})},gv={...(save.globalVariable||{})},items=Array.isArray(save.Items)?save.Items:[],keyQty=items.reduce((n,x)=>n+(raw(x.ID??x.id)===8915?Number(x.Num??x.num??x.Count??1)||0:0),0);
 const draw=(key,bound)=>{const [s,v]=next(raw(sds[key]),bound);sds[key]=s;return v};
 const wt=(key,pairs)=>{const total=pairs.reduce((n,p)=>n+p[0],0);if(total<1)throw Error('가중치 소진');let v=draw(key,total);for(const [w,id] of pairs){v-=w;if(v<=0)return id}throw Error('가중치 순회 실패')};
 const flag=(id,npc,yes)=>{const k='drop_'+id+'_'+npc;if(yes)gv[k]=1;else delete gv[k]};
 const rare=(id,npc,key,bound,condition,test)=>{if(!condition){flag(id,npc,false);return;}const hit=test(draw(key,bound))&&!Number(gv['drop_'+id+'_'+npc]||0);flag(id,npc,hit)};
 const accum=(id,npc,key,bound,limit,hitDelta,missDelta)=>{const k='roll_'+id+'_'+npc,old=Number(gv[k]||0),hit=draw(key,bound)-old<limit;gv[k]=old+(hit?hitDelta:missDelta);flag(id,npc,hit);return hit};
 const equip=(gate,boss,npc,pool,key,color,includeMissColor=false,mode='default')=>{const hit=wt(key,mode==='special'?[[50,true],[10,false],[40,false]]:[[50,true],[50,false]]);const slot=hit?draw(key,gate==='벽유교'?4:pool.length):0;const grade=(slot||includeMissColor)?wt(key,color):0;const id=slot?pool[slot-1]:null;return {gate,boss,npc,id,grade,color:COLORS[grade]||'',name:id?name(id):'미드랍'}};
 function playYan(){const out=[],win=Number(gv.win_ywf||0),key=n=>'seed_'+n;
 const rareY=(id,npc,bound,condition,test)=>rare(id,npc,key(npc),bound,condition,test);
 rareY(2364,33654,1000,win>=3,v=>v-win<=50);
 for(let i=0;i<yi.length;i++)gv['drop_33654_'+(i+1)]=Number(gv['num_'+yi[i]+'_33654']||0)>=yc[i]?0:yw[i];
 const sel=wt(key(33654),yn.map(i=>i===0?[200,null]:[Number(gv['drop_33654_'+i]||0),yi[i-1]]));
 if(sel!==null){gv['num_'+sel+'_33654']=Number(gv['num_'+sel+'_33654']||0)+1;gv.name_drop_33654=sel}else delete gv.name_drop_33654;
 out.push(equip('연왕부','이총관',33654,Y_POOLS.이총관,key(33654),GC));
 rareY(2364,33653,1000,win>=7,v=>v-win<=50);rareY(4422,33653,1000,win>=4,v=>v-win*2<=50);
 accum(2921,33653,key(33653),1000,400,-600,400);out.push(equip('연왕부','하상',33653,Y_POOLS.하상,key(33653),GC));
 rareY(2364,33652,1000,win>=12,v=>v-win<=50);accum(2918,33652,key(33652),1000,400,-600,400);rareY(5618,33652,1000,win>=10,v=>v-win*2<=50);
 out.push(equip('연왕부','엽내관',33652,Y_POOLS.엽내관,key(33652),GC,false,'special'));
 rareY(2364,33650,1000,win>=16,v=>v-win<=50);rareY(7081,33650,1000,win>=20,v=>v-win<=10);accum(2920,33650,key(33650),100,50,-50,50);rareY(5422,33650,1000,win>=12,v=>v-win*2<=40);
 out.push(equip('연왕부','연왕',33650,Y_POOLS.연왕,key(33650),KING));gv.win_ywf=win+1;return out}
 function playDcy(){const out=[],win=Number(gv.win_dcy||0),key=n=>'seed_dcy_'+n;
 const rareD=(n,id,offset,t)=>{const v=draw(key(n),1000);flag(id,n,v-offset<t&&!Number(gv['drop_'+id+'_'+n]||0))};
 const mat=n=>{const e=dm[n],weights=e.map(([id,cap,w])=>Number(gv['num_'+id+'_'+n]||0)<cap?w:0),pairs=dor[n].map(i=>i===0?[200,null]:[weights[i-1],e[i-1][0]]),id=wt(key(n),pairs);if(id!==null){gv['num_'+id+'_'+n]=Number(gv['num_'+id+'_'+n]||0)+1;gv['name_drop_'+n]=id}else delete gv['name_drop_'+n]};
 rareD(40372,4634,win*2,51);rareD(40372,9072,win,41);rareD(40372,3523,win,201);accum(2924,40372,key(40372),1000,400,-600,400);mat(40372);out.push(equip('창옥','무준신',40372,D_POOLS[40372],key(40372),GC));
 rareD(40373,4820,win*2,51);rareD(40373,9072,win,41);accum(2926,40373,key(40373),1000,300,-700,400);mat(40373);out.push(equip('창옥','이장',40373,D_POOLS[40373],key(40373),GC));
 for(const [id,offset,t] of [[5218,win*2,51],[9072,win,41],[8295,win,41],[7165,win,21]])rareD(40374,id,offset,t);
 accum(2925,40374,key(40374),1000,400,-600,400);out.push(equip('창옥','장정',40374,D_POOLS[40374],key(40374),GC));if(Number(gv.drop_3523_40372||0)===1)gv.drop_3523_40372=0;gv.win_dcy=win+1;return out}
 function playByj(){const out=[],win=Number(gv.win_byj||0),key='seed_byj';
 const unique=(npc,id,t,condition=true)=>rare(id,npc,key,1000,condition,v=>v-win<=t);
 unique(35219,7264,70,win>2);unique(35219,7265,70);out.push(equip('벽유교','독선생',35219,B_POOLS[35219],key,GC,true));
 accum(2922,35214,key,100,45,-55,45);unique(35214,7262,50,win>10);unique(35214,7263,50,win>10);out.push(equip('벽유교','미',35214,B_POOLS[35214],key,GC,true));
 accum(2923,35221,key,100,45,-55,45);unique(35221,7267,50,win>5);unique(35221,7266,100);
 const step=raw(save.Branch?.byj_bz?.step),eligible=win>=10&&!Number(gv.glm_open||0);
 if(eligible&&!Number.isFinite(step))throw Error('벽유교 임무 단계 없음');
 // Korean 60014 35227_1: key success subtracts 70; each boss draws slot 1..4.
 if(eligible&&step<0)accum(3970,35221,key,100,10,-70,10);
 out.push(equip('벽유교','불로선인',35221,B_POOLS[35221],key,GC,true));gv.win_byj=win+1;return out}
 function playLiu(){const out=[],win=Number(gv.win_lsby||0),key='seed_lsby';
 // Entry-scoped variables are reset for each successful clear.
 gv.fuben_lsby=1;gv.num_fuben=Number(gv.num_fuben||0)-1;gv.search_lsby=0;gv.open_mishilsby=0;
 for(const k of ['lsby_2001','lsby_2002','lsby_2003'])gv[k]=0;
 for(const k of ['lsby_boss1','lsby_boss2','lsby_boss3','round_lsby','quick_fuben','ambush_lsby'])delete gv[k];
 rare(5020,35260,key,1000,win>6,v=>v-win<=50);gv.drop_35260_rarematerial=1;
 out.push(equip('유씨별원','윤무',35260,L_POOLS.윤무,key,YC,true));
 if(win>12)accum(8913,35264,key,100,40,-60,40);else{gv.roll_8913_35264=Number(gv.roll_8913_35264||0)+40;flag(8913,35264,false);}
 rare(5628,35264,key,1000,win>8,v=>v-win<=50);
 const hasKey=keyQty>0;
 let keyHit=false;if(win>10&&!hasKey)keyHit=accum(8915,35264,key,100,20,-80,20);
 for(let i=0;i<lm.length;i++)gv['drop_lsby_'+(i+1)]=Number(gv['num_'+lm[i][0]+'_lsby']||0)>=lm[i][1]?0:lm[i][2];
 const a=wt(key,lo.map(([idx,id])=>[Number(gv['drop_lsby_'+idx]||0),id]));gv['num_'+a+'_lsby']=Number(gv['num_'+a+'_lsby']||0)+1;gv.name_drop_a=a;
 const b=wt(key,[[304,8805],[303,8804],[302,8803],[301,8802]]);gv.name_drop_b=b;
 const c=wt(key,[[200,3029],[200,3028],[201,3025],[200,3035],[200,3030]]);gv.name_drop_c=c;
 gv.name_drop_mishiloc=draw(key,3)+2000;
 out.push(equip('유씨별원','고리',35264,L_POOLS.고리,key,LC,true));
 if(win>20)accum(8914,35268,key,100,45,-55,45);else{gv.roll_8914_35268=Number(gv.roll_8914_35268||0)+45;flag(8914,35268,false);}
 if(win>12)accum(8917,35268,key,100,30,-70,30);else{gv.roll_8917_35268=Number(gv.roll_8917_35268||0)+30;flag(8917,35268,false);}
 const prior=Number(gv.roll_35268||0);if(prior<0||prior>120)throw Error('유씨별원 재료 누적값 범위 초과');
 const hit=wt(key,[[prior,true],[120-prior,false]]);gv.roll_35268=hit?0:prior+40;
 out.push(equip('유씨별원','이뢰운',35268,L_POOLS.이뢰운,key,LC,true));gv.win_lsby=win+1;
 if(keyHit)keyQty++;if(keyQty>0)keyQty=0; // 기본 시나리오: 고리 열쇠 획득 후 즉시 사용
 return out}
 return {play:g=>({연왕부:playYan,창옥:playDcy,벽유교:playByj,유씨별원:playLiu}[g])()};}
function edsFor(id,index){const val=raw(save?.Rnds?.Eds?.[String(id)]);if(!Number.isSafeInteger(val)||val<=0)return null;let current=val,r=null;const step=window.__edsLabDiagnostics__?.step;if(typeof step!=='function')return null;for(let k=0;k<index;k++){r=step(current);current=r.after}return r}
function forecast(days=1){if(!Number.isInteger(days)||days<1||days>7)throw Error('관문 예측은 1~7일만 가능합니다.');if(GATES.some(g=>!Number.isInteger(counts[g])||counts[g]<0||counts[g]>3)||GATES.reduce((n,g)=>n+counts[g],0)>6)throw Error('관문: 하루 한 곳 최대 3회·합계 최대 6회만 가능합니다.');if(!save?.Rnds?.Sds)throw Error('세이브 Rnds.Sds를 찾을 수 없습니다.');
 if(!window.__edsLabDiagnostics__?.validateKnown?.())throw Error('Eds 계산 검증 실패');
 const engine=model(save),events=[],warnings=[];
 // Keep one replay state across all days: boss streams, win counts,
 // material counters and the Liu key-use assumption must not restart.
 // Daily entry limits govern the plan, not the RNG. Native refresh parity
 // beyond the existing replay model remains conditional.
 for(let day=1;day<=days;day++)for(const g of order){const count=counts[g]||0;for(let t=1;t<=count;t++){
  const turn=(day-1)*count+t;
  try{const result=engine.play(g);for(const row of result)if(row.id)events.push({...row,turn,day,dayTurn:t})}
  catch(e){throw Error(`${day}일차 ${g} ${t}회차 원본 관문 RNG 계산 중단: ${e.message}`)}
 }}
 if(days>1)warnings.push('관문 다일 예측: 매일 같은 횟수·승리·고리 열쇠 즉시 사용 가정, 일일 갱신의 모든 원본 분기는 미검증입니다.');
 return {events,warnings};}

window.__purpleGateV6={setSaveForTests:s=>{save=root(s)},setCounts:obj=>{for(const g of GATES)counts[g]=Math.max(0,Math.min(3,Number(obj[g]||0)))},forecast};
})();
 
/* 60014 drop-only candidate model, ported from the public site's
 * vendor/sanbujin/drops/wild-core.js (generateAffixes).  NOT the crafting engine.
 * This predicts candidate Key/Value from Eds equipment draw; it does not claim
 * original JHEquipData/JHBaseData global RNG or JHPropData.S parity.
 */
(()=>{'use strict';
const M=245109059551232n,A=48083817484545n,MOD=2047483645n,MASK=2147483647n;
const PROP_ORDER='atk_add hit_add def_add hp_add speed_add dodge_add parry_add def_ign unarmed_add sword_add blade_add stick_add hp_back mp_back mp_f dmg_off dmg_ref blood renxing po_parry po_dodge atk_extend xx_prob xx_crit'.split(' ');
const RANGES=[[75,95],[95,110],[110,120],[120,125]];
const NAMES={atk_add:'공격',hit_add:'명중',def_add:'방어',hp_add:'기혈',speed_add:'속도',dodge_add:'회피',parry_add:'막기',def_ign:'막기파기',unarmed_add:'권각',sword_add:'검술',blade_add:'도술',stick_add:'창곤',hp_back:'기혈회복',mp_back:'내식회복',mp_f:'집기',dmg_off:'피해감소',dmg_ref:'반사',blood:'흡혈',renxing:'강인',po_parry:'막기파기',po_dodge:'회피파기',atk_extend:'공격범위',xx_prob:'확률',xx_crit:'치명'};
function draw(seed,bound){if(!Number.isSafeInteger(seed)||seed<=0||!Number.isInteger(bound)||bound<=0)throw Error('옵션 후보 난수 경계 오류');const state=BigInt.asUintN(64,(BigInt(seed)+BigInt(bound))*M+A),v=(state>>17n)&MASK;const after=Number((v<MOD?v:v-MOD)+1n);return {after,value:after%bound+1};}
function choose(seed,weights){const total=weights.reduce((a,b)=>a+b,0);if(total<=0)throw Error('장비 옵션 후보 가중치 없음');const r=draw(seed,total);let v=r.value;for(let i=0;i<weights.length;i++){v-=weights[i];if(v<=0)return {seed:r.after,index:i};}throw Error('옵션 가중치 선택 실패');}
// Korean 60014 JHEquipData.initWithID proto12: normal reward with explicit grade.
function generateDropEquipment(cfg,color,initial,roll){
 if(!cfg||!Number.isSafeInteger(initial)||initial<=0||![1,2,3,4].includes(color))return null;
 const keysInOrder='atk_add hit_add def_add hp_add speed_add dodge_add parry_add def_ign unarmed_add sword_add blade_add stick_add hp_back mp_back mp_f dmg_off dmg_ref blood renxing po_parry po_dodge atk_extend xx_prob xx_crit'.split(' ');
 const ranges=[[75,95],[95,110],[110,120],[120,125]],slotPct=[100,75,50],basePct=[0,100,102,105,108];
 let seed=initial;const trace=[],slots=[],base={};
 const next=(bound,kind,key)=>{const r=roll(seed,bound);seed=r.seed??r.after;trace.push({kind,key,bound,value:r.value});return r.value;};
 const pick=(weights,kind)=>{let v=next(weights.reduce((a,b)=>a+b,0),kind);for(let i=0;i<weights.length;i++)if((v-=weights[i])<=0)return i;throw Error('드랍 옵션 가중치 순회 오류');};
 pick([74,20,5,1],'grade'); // Explicit color remains unchanged; original consumes the draw.
 for(const key of ['atk','def','hit','hp','speed','dodge','parry','neijin','gangqi']){
  const aliases=key==='neijin'?['nj_base','neijin','neij']:key==='gangqi'?['gq_base','gangqi']:[key];
  const v=Number(aliases.map(k=>cfg.base?.[k]??cfg[k]).find(x=>x!=null)??0);
  if(v>0){next(1,'base',key);base[key]=Math.floor(v*basePct[color]/100);}
 }
 const keys=keysInOrder.filter(key=>Array.isArray(cfg.exts?.[key])),weights=keys.map(key=>Number(cfg.exts[key][1])||0);
 if(color>1&&!weights.some(w=>w>0))return null;
 for(let i=0;i<color-1;i++){
  const key=keys[pick(weights,'property')],v=Number(cfg.exts[key][0]);
  if(!Number.isFinite(v))throw Error('드랍 옵션 원본 수치 누락');
  const q=pick([70,25,4,1],'quality'),[lo,hi]=ranges[q],factor=lo+next(hi-lo+1,'factor',key)-1;
  const pct=factor*slotPct[i]/100; // PC593–594; multiply/divide again at PC615–616.
  const fixed=v>1&&v<2||v===1&&(key==='mp_f'||key==='mp_back');
  const val=fixed?v:v>1?Math.max(1,v*pct/100):v*pct/100;
  slots.push({position:i+1,key,value:val>1?Math.floor(val):val,quality:q+1,S:null});
 }
 // The parent __RandSeed is assigned by battleResult, then advanced by initWithID.
 // Child JHPropData constructors have independent state; their S remains unknown.
 return {base,slots,trace,seedAfter:seed,equipmentS:seed};
}
function preview(id,sourceRoll,color=4){
 const cfg=window.EQUIP_DATA?.equipment?.[String(id)];
 if(!cfg||Number(cfg.type)>=10||Number(cfg.lv)<90)return null;
 const result=generateDropEquipment(cfg,color,sourceRoll,draw);
 if(!result)return null;
 const slots=result.slots.map(x=>({...x,name:NAMES[x.key]||x.key,source:'60014-initWithID'}));
 return {id,color,sourceRoll,...result,slots,verified:false,source:'한국판 60014 원본 명령 기반 최초 옵션',limits:'정상 드랍 경로의 장비 S·Key/Value 계산 · 개별 옵션 객체 S 및 추가 실측 미확정'};
}
window.__purpleDropOptions=Object.freeze({preview,draw,choose,source:'60014 JHEquipData.initWithID / JHBaseData / JHConfig'});
})();

 
(()=>{'use strict';
 const M=245109059551232n,A=48083817484545n,MASK=2147483647n,MOD=2047483645n;
 const catalog={
  '새북':{npc:32299,enc:'rollenemy_mobei',score:'rollenemy_mobei2',gear:'seed_32299',label:'유망 반승',branches:[{weight:60,ids:[]},{weight:8,ids:[4009,4209,4409,4609]},{weight:32,ids:[4811,5015,5213,5420,5616]}]},
  '십방집':{npc:32224,enc:'rollenemy_sfj',score:'rollenemy_sfj2',gear:'seed_32224',label:'사비 두목',branches:[{weight:60,ids:[]},{weight:8,ids:[4009,4209,4409,4609]},{weight:32,ids:[4809,5009,5209,5409,5609]}]},
  '제릉':{npc:35256,enc:'rollenemy_tomb',score:'rollenemy_tomb2',gear:'seed_35256',label:'거령 병용'}
 };
 function readNumber(value){if(value&&typeof value==='object')value=value.Value??value.value??value.V??value.v??value.Num??value.num;const n=value==null||value===''?NaN:Number(value);return Number.isFinite(n)?n:NaN}
 function flags(save){const input=save.globalVariable??save.GlobalVariable??save.GlobalVars??{};return Array.isArray(input)?Object.fromEntries(input.map(x=>[String(x.Key??x.key),readNumber(x)])):input}
 function draw(seed,bound){if(!Number.isSafeInteger(seed)||seed<=0||!Number.isSafeInteger(bound)||bound<=0)throw Error('드랍 시드 또는 추첨 범위가 유효하지 않습니다');const u=BigInt.asUintN(64,(BigInt(seed)+BigInt(bound))*M+A);const n=Number((u>>17n)&MASK)%Number(MOD)+1;return {seed:n,value:n%bound+1}}
 function choose(state,entries){const total=entries.reduce((s,x)=>s+x.weight,0),r=draw(state.gear,total);state.gear=r.seed;let v=r.value;return entries.find(x=>(v-=x.weight)<=0)}
// 60014 sfj_enemy: the spear-training battle is selected AFTER the encounter roll.
// GetWuGongId uses the active Taolu; GetWeaponType uses the first equipped type 1..4.
function shifangTraining(role,equipment,remaining){
 if(remaining<=0)return 0;
 const list=v=>Array.isArray(v)?v:v&&typeof v==='object'?Object.values(v):null;
 const number=v=>Number(v?.Value??v?.value??v?.V??v?.v??v);
 const gong=number(role?.GongLi);
 if(Number.isFinite(gong)&&(gong<=0||gong>=80))return 0;
 const skills=list(role?.Taolus);
 if(skills){const active=skills.find(x=>x?.Active===true||x?.Active===1);if(number(active?.ID??0)!==21680)return 0;}
 const gear=list(role?.Equips);
 let weapon=0,unknown=!gear;
 for(const e of gear||[]){
  const type=number(equipment?.[String(e?.ID)]?.type);
  if(!Number.isFinite(type)){unknown=true;continue;}
  if(type>=1&&type<=4){weapon=type;break;}
 }
 if(weapon!==4&&!unknown)return 0;
 if(!skills||!Number.isFinite(gong)||unknown)throw Error('십방집 파랑창 수련 조건을 확인할 장착 무학·무기·공력 데이터가 없습니다.');
 return remaining;
}
 function forecast(name,save,count,trackStates=false){const target=catalog[name];if(!target)throw Error('지원하지 않는 필드');if(!Number.isInteger(count)||count<0||count>2000)throw Error('필드 회차 0~2000 범위');
  const sds=save?.Rnds?.Sds||{},global=flags(save),state={gear:readNumber(sds[target.gear]),enc:readNumber(sds[target.enc]),score:readNumber(global[target.score]),boost:global.eat_2659==null?0:readNumber(global.eat_2659)};
  const notes=[];for(const key of ['gear','enc','score','boost'])if(!Number.isFinite(state[key])||(['gear','enc'].includes(key)&&!Number.isSafeInteger(state[key])))throw Error(name+' 원본 필드 변수 '+key+' 누락 또는 값 이상');
  const step=key=>readNumber(save?.Branch?.[key]?.step??save?.Branch?.[key]?.Step);
  const shifang=name==='십방집',substitute=shifang&&step('sfj_byjpre')===20;
  const mayAdvance=(readNumber(global.get_reward_byj)||0)===0;
  let training=shifang&&step('cl_plq')===3?shifangTraining(save?.MainRole,window.EQUIP_DATA?.equipment,Math.max(0,3-(readNumber(global.plq_sfj)||0))):0;
  if(shifang&&readNumber(global.hawk_out)===5&&step('cl_dragonspear')===99)
   throw Error('십방집 특수 임무 전투가 진행 중입니다. 일반 사냥으로 복귀한 최신 세이브가 필요합니다.');
  if(training>0)notes.push('십방집: 파랑창 수련 '+Math.min(training,count)+'회는 장착 무학·무기와 공력 유지, 승리를 전제로 장비 추첨을 생략합니다.');
  const snapshots=trackStates?[{turn:0,enc:state.enc,gear:state.gear,score:state.score}]:null;
  const events=[],audit={name,source:'public wild-core/tomb-core rules, independently reimplemented',hunts:count,spawns:0,gear:0,white:0,green:0,blue:0,purple:0,missingEds:[],lastEncounterSeed:0,lastRewardSeed:0};
  // FightTo -> CloneTable -> cjson round-trip: native string-key grade order [500,10,3000,6490].
  const colors=[{color:3,weight:500},{color:4,weight:10},{color:2,weight:3000},{color:1,weight:6490}];
  const other=[{weight:6000},{weight:900},{weight:900},{weight:2000},{weight:200}];
  for(let turn=1;turn<=count;turn++){
   // Normal hunts are assumed to consume stamina; current 3007 does not cap forecasts.
   const hit=draw(state.enc,1000);state.enc=hit.seed;
   const spawn=hit.value-state.boost*10<=state.score;
   state.score+=spawn?(name==='제릉'?-200:-750):(name==='제릉'?100:250);
   if(training>0){training--;if(snapshots)snapshots.push({turn,enc:state.enc,gear:state.gear,score:state.score});continue;}
   if(!spawn){if(snapshots)snapshots.push({turn,enc:state.enc,gear:state.gear,score:state.score});continue;}
   if(substitute){
    if(mayAdvance&&turn<count)throw Error('십방집 임무 몬스터 출현 이후 임무 단계가 달라질 수 있습니다. 해당 사냥까지 예측하고 최신 세이브로 다시 계산하세요.');
    if(snapshots)snapshots.push({turn,enc:state.enc,gear:state.gear,score:state.score});
    continue;
   }
   audit.spawns++;
   let id=null,color=null;
   if(name==='제릉'){
    const reward=choose(state,[{kind:'other',weight:25},{kind:'equipment',weight:40},{kind:'none',weight:35}]);
    if(reward.kind==='equipment'){
     color=choose(state,colors).color;
     const pool=[4009,4209,4409,4609,4809,5009,5409,5609],r=draw(state.gear,pool.length);state.gear=r.seed;id=pool[r.value-1];
    }else if(reward.kind==='other')choose(state,other);
   }else{
    const branch=choose(state,target.branches);
    if(branch.ids.length){color=choose(state,colors).color;const r=draw(state.gear,branch.ids.length);state.gear=r.seed;id=branch.ids[r.value-1]}
   }
   if(id!=null){audit.gear++;audit[['','white','green','blue','purple'][color]]++;
    if(!Number.isSafeInteger(readNumber(save?.Rnds?.Eds?.[String(id)]))||readNumber(save?.Rnds?.Eds?.[String(id)])<=0)if(!audit.missingEds.includes(id))audit.missingEds.push(id);
    events.push({place:name,turn,boss:target.label,id,grade:color,kind:'field',key:name});
   }
   if(snapshots)snapshots.push({turn,enc:state.enc,gear:state.gear,score:state.score});
  }
  audit.lastEncounterSeed=state.enc;audit.lastRewardSeed=state.gear;
  if(audit.missingEds.length)notes.push(name+': '+audit.missingEds.length+'종 장비의 Eds가 없어 최초 옵션/정련·망정 예측은 불가합니다.');
  return {events,audit,notes,finalState:{enc:state.enc,gear:state.gear,score:state.score},snapshots};
 }
 window.__purpleV23FieldSource=Object.freeze({forecast,catalog});
})();

 const gates=['연왕부','창옥','벽유교','유씨별원'],places=['제릉','새북','십방집'];
const shortNames={4009:'수라장갑',4209:'지수검',4409:'천운도',4609:'흑살곤',4809:'옥형 허리띠',5009:'자미아대',5209:'오잠보갑',5409:'청운반지',5609:'청운추',4811:'길달허리띠',5015:'우스아대',5213:'호여목갑',5420:'소부반지',5616:'기목각추'};
const cfg={연왕부:0,창옥:0,벽유교:0,유씨별원:0,제릉:0,새북:0,십방집:0};
const order=[...gates,...places],limit={gate:3,gateDaily:6,field:2000,days:7};
let repeatDays=1;
let localSave=null, all=[], purple=[], groups=new Map(),warn=[];
const edsChainCache=new Map();
function resetEdsChain(){edsChainCache.clear()}
const P=2147483647n,L=2047483645n,M=245109059551232n,A=48083817484545n;
function num(v){if(v&&typeof v==='object')v=v.S??v.s??v.Value??v.value??v.Num??v.num;const n=Number(v);return Number.isFinite(n)?n:NaN}
function next(seed,bound){if(!Number.isSafeInteger(seed)||seed<1||!Number.isSafeInteger(bound)||bound<1)throw Error('드랍 난수 시드/범위 없음');const raw=BigInt.asUintN(64,(BigInt(seed)+BigInt(bound))*M+A),q=(raw>>17n)&P,st=Number(q<L?q+1n:q-L+1n);return {seed:st,value:st%bound+1}}
function choose(state,key,entries){const roll=next(state[key],entries.reduce((a,e)=>a+e[1],0));state[key]=roll.seed;let v=roll.value;for(const [item,w] of entries){v-=w;if(v<=0)return item}throw Error('드랍 가중치 이상')}
/* Normalize only known save representations, without inventing RNG state.
 * Keep the caller's object and nested collections unchanged. */
function normalizeDropSave(input){
 const candidates=[input?.data,input?.save,input].flatMap(v=>Array.isArray(v)?v:[v]);
 const isRecord=v=>v&&typeof v==='object'&&!Array.isArray(v);
 const findRnds=v=>v?.Rnds??v?.rnds??v?.m_tRands??v?.RandData??v?.randData;
 const source=candidates.find(v=>isRecord(v)&&isRecord(findRnds(v)));
 if(!source)return null;
 const unwrap=v=>isRecord(v)?v.Value??v.value??v.V??v.v??v.Num??v.num??v.S??v.s??v.seed:v;
 const scalar=v=>{const x=unwrap(v);return x==null||x===''?undefined:x;};
 const normalizeMap=v=>{
  if(!v||typeof v!=='object')return {};
  const entries=Array.isArray(v)?v.filter(isRecord).map(x=>[x.Key??x.key??x.Name??x.name,x]):Object.entries(v);
  return Object.fromEntries(entries.filter(([k])=>k!=null).map(([k,x])=>[String(k),scalar(x)]));
 };
 const rng=findRnds(source),sds=rng.Sds??rng.sds??rng.Seeds??rng.seeds,eds=rng.Eds??rng.eds;
 const global=source.globalVariable??source.GlobalVariable??source.GlobalVariables??source.GlobalVars;
 const items=source.Items;
 const branch=source.Branch;
 return {...source,Rnds:{...rng,Sds:normalizeMap(sds),Eds:normalizeMap(eds)},globalVariable:normalizeMap(global),
  ...(isRecord(items)?{Items:Object.values(items)}:{}),
  ...(isRecord(branch)?{Branch:Object.fromEntries(Object.entries(branch).map(([key,v])=>[key,isRecord(v)?{...v,step:scalar(v.step??v.Step)}:v]))}:{})};
}
function readSave(obj){return normalizeDropSave(obj)}
function itemName(id){return shortNames[id]||window.EQUIP_DATA?.equipment?.[String(id)]?.name||('장비 '+id)}
function gateTotal(){return gates.reduce((sum,g)=>sum+cfg[g],0)}
function validateDailyGates(){
 const total=gateTotal();
 if(gates.some(g=>!Number.isInteger(cfg[g])||cfg[g]<0||cfg[g]>3)||total>6)
  throw Error('관문은 한 곳당 최대 3회, 전체 합계 최대 6회까지 가능합니다. 현재 '+total+'회');
}

 function placeRound(e){return e.place+' '+(e.kind==='gate'&&e.day?e.day+'일차 '+e.dayTurn+'회차'+(e.day>1?' (누적 '+e.turn+'회차)':''):e.turn+'회차');}
function prefixPath(e){return `${placeRound(e)}${e.boss?' · '+e.boss:''} (${['','백색','녹색','청색','자색'][e.grade]})`}
function plan(target,k,items){
 // All drops from the target lane preceding the target are unavoidable.
 // From every other lane, only a chronological prefix is selectable: a later
 // same-ID item cannot be obtained without all earlier same-ID items there.
 const prior=items.filter(x=>x!==target&&x.place===target.place&&
   (x.turn<target.turn||(x.turn===target.turn&&x._seq<target._seq)))
   .sort((a,b)=>a.turn-b.turn||a._seq-b._seq);
 if(k<=prior.length)return {ok:false,why:`목표 장소에서 자색 이전에 같은 ID가 ${prior.length}개 먼저 나옵니다. 최소 ${prior.length+1}번째 획득입니다.`};
 const wanted=k-1-prior.length;
 const lanes=order.filter(place=>place!==target.place).map(place=>({
  // A later day's gate clear cannot precede a gate target on an
  // earlier day. Field totals have no calendar assignment in this UI.
  place,items:items.filter(e=>e.place===place&&!(target.kind==='gate'&&target.day&&e.kind==='gate'&&e.day>target.day)).sort((a,b)=>a.turn-b.turn||a._seq-b._seq)
 }));
 const possible=lanes.reduce((n,l)=>n+l.items.length,0);
 if(possible<wanted)return {ok:false,why:`지정한 범위의 다른 장소에서 획득 가능한 동일 ID가 ${possible}개뿐이므로 ${k}번째로 만들 수 없습니다.`};
 // Dynamic programming over exact previous-item count; minimizing the number
 // of total runs across lanes avoids misleading shortest-path claims.
 let states=new Map([[0,{cost:0,chosen:[],cutoffs:[]}]]);
 for(const lane of lanes){
  const nextStates=new Map();
  for(const [count,base] of states){
   const max=Math.min(lane.items.length,wanted-count);
   for(let n=0;n<=max;n++){
    const cost=base.cost+(n?lane.items[n-1].turn:0);
    const total=count+n,older=nextStates.get(total);
    if(!older||cost<older.cost){
     nextStates.set(total,{cost,chosen:n?base.chosen.concat(lane.items.slice(0,n)):base.chosen,
      cutoffs:n?base.cutoffs.concat([lane.items[n-1]]):base.cutoffs});
    }
   }
  }
  states=nextStates;
 }
 const best=states.get(wanted);
 if(!best)return {ok:false,why:`다른 장소의 선행 드랍 순서를 지키면서 ${k}번째 획득이 되는 조합을 찾지 못했습니다.`};
 const before=[...prior,...best.chosen];
 const ops=best.cutoffs.map(e=>placeRound(e)+'까지 먼저 진행');
 // Multi-day prefixes are parallel requirements within daily limits,
 // not a claim that one entire multi-day lane must precede another.
 if(target.kind==='gate'&&target.day>1)ops.push('목표 관문 이전 회차는 일차별로 진행');
 ops.push(`${placeRound(target)} · ${target.boss||'특수몹'}의 자색 획득`);
 return {ok:true,before,ops,ordinal:k,forced:prior.length,extra:best.chosen.length,cost:best.cost};
}
// One prefix dynamic-programming pass per displayed page. Store backpointers
// instead of repeatedly cloning every selected item array during transitions.
function planPage(target,first,last,items,compact=false){
 const prior=items.filter(x=>x!==target&&x.place===target.place&&
  (x.turn<target.turn||(x.turn===target.turn&&x._seq<target._seq))).sort((a,b)=>a.turn-b.turn||a._seq-b._seq);
 const lanes=order.filter(place=>place!==target.place).map(place=>({place,items:items.filter(e=>e.place===place&&!(target.kind==='gate'&&target.day&&e.kind==='gate'&&e.day>target.day)).sort((a,b)=>a.turn-b.turn||a._seq-b._seq)}));
 const possible=lanes.reduce((n,l)=>n+l.items.length,0),wantedMax=Math.max(0,Math.min(possible,last-1-prior.length));
 let states=new Map([[0,{cost:0,prev:null,n:0,lane:null}]]);
 for(const lane of lanes){
  const nextStates=new Map();
  for(const [count,base] of states){
   const max=Math.min(lane.items.length,wantedMax-count);
   for(let n=0;n<=max;n++){
    const cost=base.cost+(n?lane.items[n-1].turn:0),total=count+n,older=nextStates.get(total);
    if(!older||cost<older.cost)nextStates.set(total,{cost,prev:base,n,lane});
   }
  }
  states=nextStates;
 }
 const result=new Map();
 for(let k=first;k<=last;k++){
  if(k<=prior.length){result.set(k,{ok:false,why:`목표 장소에서 자색 이전에 같은 ID가 ${prior.length}개 먼저 나옵니다. 최소 ${prior.length+1}번째 획득입니다.`});continue;}
  const wanted=k-1-prior.length;
  if(possible<wanted){result.set(k,{ok:false,why:`지정한 범위의 다른 장소에서 획득 가능한 동일 ID가 ${possible}개뿐이므로 ${k}번째로 만들 수 없습니다.`});continue;}
  const best=states.get(wanted);
  if(!best){result.set(k,{ok:false,why:`다른 장소의 선행 드랍 순서를 지키면서 ${k}번째 획득이 되는 조합을 찾지 못했습니다.`});continue;}
  const path=[];for(let p=best;p?.prev;p=p.prev)if(p.n)path.push(p);path.reverse();
  const cutoffs=path.map(p=>p.lane.items[p.n-1]),ops=cutoffs.map(e=>placeRound(e)+'까지 먼저 진행');
  if(target.kind==='gate'&&target.day>1)ops.push('목표 관문 이전 회차는 일차별로 진행');
  ops.push(`${placeRound(target)} · ${target.boss||'특수몹'}의 자색 획득`);
  result.set(k,{ok:true,...(compact?{}:{before:[...prior,...path.flatMap(p=>p.lane.items.slice(0,p.n))]}),ops,ordinal:k,forced:prior.length,extra:wanted,cost:best.cost});
 }
 return result;
}
function eds(id,ordinal){
 const s=num(localSave?.Rnds?.Eds?.[String(id)]),step=window.__edsLabDiagnostics__?.step;
 if(!Number.isSafeInteger(s)||s<=0||typeof step!=='function'||!Number.isSafeInteger(ordinal)||ordinal<1||ordinal>10000)return null;
 const key=String(id),existing=edsChainCache.get(key);
 let chain=existing?.seed===s?existing:null;
 if(!chain){chain={seed:s,states:[],last:s};edsChainCache.set(key,chain)}
 while(chain.states.length<ordinal){
  const result=step(chain.last);
  if(!Number.isSafeInteger(result.after)||result.after<=0)throw Error('Eds 생성값 범위 오류');
  chain.last=result.after;
  chain.states.push({...result});
 }
 return {...chain.states[ordinal-1],before:s,ordinal};
}
function routeSeedAudit(target,k,occurrences){
 const result=plan(target,k,occurrences);
 if(!result.ok)return {ok:false,reason:result.why};
 const beginning=num(localSave?.Rnds?.Eds?.[String(target.id)]),step=window.__edsLabDiagnostics__?.step;
 if(!Number.isSafeInteger(beginning)||beginning<=0||typeof step!=='function')return {ok:false,reason:'이 장비 ID의 원본 Eds 값이 없어 경로 검증을 할 수 없습니다.'};
 // Each distinct piece of loot advances the SAME keyed Eds, irrespective of
 // source lane or quality. Compare the sequential replay to the random-access
 // ordinal routine, and never mutate the user save.
 const sorted=[...result.before].sort((a,b)=>(a.day||0)-(b.day||0)||a.turn-b.turn||a._seq-b._seq).concat(target);
 if(sorted.length!==k||new Set(sorted).size!==k)return {ok:false,reason:'경로 선행 아이템 수 또는 중복이 잘못되었습니다.'};
 const timeline=[];let state=beginning;
 try{
  for(let i=0;i<sorted.length;i++){
   const item=sorted[i],rolled=step(state),check=eds(target.id,i+1);
   if(rolled.after!==check?.after||rolled.value!==check?.value||rolled.cz!==check?.cz||rolled.mj!==check?.mj)
    return {ok:false,reason:'Eds 연속 소비와 순번별 계산이 일치하지 않습니다.'};
   const affixes=window.__purpleDropOptions?.preview(target.id,rolled.value,item.grade);
   const slotCount={1:0,2:1,3:2,4:3}[item.grade];
   const slots=Number.isInteger(slotCount)?(affixes?.slots||[]).slice(0,slotCount):[];
   timeline.push({at:i+1,place:item.place,turn:item.turn,day:item.day,dayTurn:item.dayTurn,kind:item.kind,boss:item.boss,grade:item.grade,
    id:item.id,seedBefore:state,seedAfter:rolled.after,sourceRoll:rolled.value,
    mj:rolled.mj,cz:rolled.cz,slots,source:item.kind});
   state=rolled.after;
  }
 }catch(error){return {ok:false,reason:'시드 실행 실패: '+String(error.message||error)}}
 const final=timeline[timeline.length-1];
 if(final.grade!==4||final.place!==target.place||final.turn!==target.turn||final.seedAfter!==state)
  return {ok:false,reason:'자색 목표와 최종 상태가 일치하지 않습니다.'};
 return {ok:true,targetId:target.id,ordinal:k,initial:beginning,final:state,entries:timeline,
  unchangedSave:num(localSave?.Rnds?.Eds?.[String(target.id)])===beginning,
  countByPlace:Object.fromEntries(order.map(x=>[x,timeline.filter(y=>y.place===x).length]).filter(x=>x[1]))};
}

 function setSave(save){localSave=readSave(save);resetEdsChain();all=[];purple=[];groups=new Map();warn=[];window.__purpleGateV6.setSaveForTests(localSave);}
 function forecast(input,days){
  for(const place of order)cfg[place]=Number(input[place]||0);
  repeatDays=days;
  if(!localSave)throw Error('오늘의 사냥·관문 시작 전 최신 세이브를 불러오세요.');
    validateDailyGates();
  const counts={};for(const g of gates)counts[g]=cfg[g];
  window.__purpleGateV6.setCounts(counts);
  // The production view injects the common gate replay. The independent
  // legacy model remains available for offline comparison tests only.
  const gate=sharedGateForecast?sharedGateForecast(localSave,counts,repeatDays):window.__purpleGateV6.forecast(repeatDays);warn=[...gate.warnings];
  all=gate.events.map((x,i)=>({place:x.gate,turn:x.turn,day:x.day,dayTurn:x.dayTurn,boss:x.boss,id:x.id,grade:x.grade,kind:'gate',_seq:i}));
  // The source-derived field replay is the sole selected field producer.
  // Keep candidate arithmetic for offline regression only, never as a fallback
  // that could turn a failed source forecast into apparently valid predictions.

  if(gates.some(g=>cfg[g]>0))warn.push('관문: 원본 일부 분기에서 재구성한 후보이며 관문별 모든 특수 보상·LuaJIT 순회는 미검증입니다.');
  if(cfg['제릉']>0)warn.push('제릉: 한국판 원본의 보상·색상 순회 순서를 적용합니다. 일반 사냥 및 승리 조건 기준입니다.');
  if(cfg['십방집']>0)warn.push('십방집: 특수몹 조우 난수 분기는 원본 전체 구간 검증 전인 잠정 모델입니다.');
  for(const g of places)if(cfg[g]){
   try{
    const reference=window.__purpleV23FieldSource?.forecast(g,localSave,cfg[g]);
    if(!reference||!Array.isArray(reference.events))
     throw Error('원본 기반 필드 재생 엔진이 없거나 응답 형식이 올바르지 않습니다.');
    if(reference.events.some(e=>e.place!==g||!Number.isInteger(e.turn)||e.turn<1||e.turn>cfg[g]||
      !Number.isSafeInteger(e.id)||e.id<=0||![1,2,3,4].includes(e.grade)))
     throw Error('필드 장비 회차·ID·색상 검증 실패');
    if(reference.notes?.length)warn.push(...reference.notes);
    // No partial state, second guess, or unmatched fallback after a failure.
    all.push(...reference.events.map((x,i)=>({...x,_seq:10000+i})));
   }catch(e){throw Error(g+' '+cfg[g]+'회 사냥 원본 필드 RNG 계산 중단: '+String(e.message||e))}
  }
  const edsMissing=[...new Set(all.map(e=>e.id))].filter(id=>{const v=num(localSave?.Rnds?.Eds?.[String(id)]);return !Number.isSafeInteger(v)||v<=0});
  if(edsMissing.length)warn.push('Eds 누락 장비 '+edsMissing.length+'종: 해당 ID의 미래 옵션·정련·망정은 계산하지 않습니다. 임의 시드를 생성하지 않습니다.');
  all=all.map((e,i)=>({...e,_global:i}));const allById=new Map();for(const e of all){if(!allById.has(e.id))allById.set(e.id,[]);allById.get(e.id).push(e)}
  purple=all.filter(x=>x.grade===4);groups=new Map();for(const x of purple){if(!groups.has(x.id))groups.set(x.id,[]);groups.get(x.id).push(x)}

  return {days:repeatDays,all,purple,groups,allById,warnings:warn};
 }
 return {setSave,forecast,plan,planPage,eds,options:(id,roll,color=4)=>window.__purpleDropOptions.preview(id,roll,color),placeRound,itemName,clear(){setSave(null)}};
}
