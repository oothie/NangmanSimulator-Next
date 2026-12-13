/* Korean 60014 original player martial records: presentation only. */
(function(root){
'use strict';
const labels={hitFlat:'명중',defProbability:'발동 확률 설정',weapon:'무기 피해 보정',xineinum:'진원 탈취',ref_buff:'상태효과 반사 확률',str:'팔힘',int:'내식',con:'근골',mp:'진원',atk:'공격력',def:'방어력',hp:'기혈',hp_back:'기혈 회복',mp_back:'집기',mp_f:'진원',hit:'명중',speed:'속도',dodge:'회피',parry:'막기',atk_rate:'피해 배율',pro:'발동 확률 설정',buff_pro:'상태효과 발동 확률 설정',dmg_transfer:'천상',ngj_rate:'내기 피해 보정',ngj_times:'내기 횟수',dmg_off:'피해면역',dmg_off80:'피해면역 보정',dmg_ref:'피해 반사',cost:'소모 진원',cool:'재사용 대기',def_ign:'방어 관통',po_dodge:'회피파기',po_parry:'막기파기',renxing:'인내',blood:'흡혈',bloodSpecial:'처단 관련 설정',map_move:'이동 보정',distance:'이동 거리',xx:'배율',xx_prob:'발동 확률 설정',unarmed_add:'권각 피해 보정',sword_add:'검법 피해 보정',blade_add:'도법 피해 보정',stick_add:'창곤 피해 보정',lj_add:'연격 보정',fj_add:'반격 보정',zj_dmg:'추격 피해 보정',otherfj_dmg:'반격 피해 보정',roledmgoff:'피해 감소',rolehit:'명중 보정',roledodge:'회피 보정',red_cool:'재사용 대기 감소',dex:'신법',atk_monster2:'몬스터 대상 공격 보정',gangqi:'강기',gangqiper:'강기 보정',neij:'내경',kang_debuff:'상태이상 저항',cure:'치료',cure_sj:'치료 보정'};
const ratios=new Set(['defProbability','weapon','ref_buff','atk_rate','pro','buff_pro','ngj_rate','dmg_off','dmg_off80','dmg_ref','def_ign','po_dodge','po_parry','blood','map_move','xx_prob','unarmed_add','sword_add','blade_add','stick_add','lj_add','fj_add','zj_dmg','otherfj_dmg','roledmgoff','rolehit','roledodge','atk_monster2','gangqiper','kang_debuff','cure_sj']);
const attrs={str:'팔힘',dex:'신법',con:'근골',int:'내식'};
// Exact skill table names and v615-martial-semantic formula in the Korean V6.24 reference.
const skillNames=Object.freeze({303:'서법',305:'불법',306:'도학',307:'유학',325:'빙심결',331:'경락학',353:'한인술',394:'쉬독술',600:'음혈제흉'});
const skillFields=new Set(['atk','def','dodge','hit','parry','renxing','buff_pro']);
function skillLinked(key,v){
 return skillFields.has(key)&&Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)&&Object.prototype.hasOwnProperty.call(skillNames,v[1]);
}
function skillLevel(v,inputs){
 const n=Number(inputs?.['skill'+v[1]]??300);
 return Number.isFinite(n)&&n>=0?n:0;
}
function skillCalc(key,v,inputs){
 if(!skillLinked(key,v))return null;
 const x=v[0]*(1+(v[2]-1)*skillLevel(v,inputs)/320);
 return x<-1||x>1?Math.floor(x+0.000001):x;
}
function skillInputs(row){
 const ids=new Set();
 for(const m of [...(row?.moves||[]),...(row?.variants||[]),...(row?.upgrades||[])])for(const [k,v] of Object.entries(m.fields||{}))if(skillLinked(k,v))ids.add(v[1]);
 return [...ids].sort((a,b)=>a-b).map(id=>['skill'+id,skillNames[id]]);
}
const number=n=>Number.isFinite(n)?String(Math.round(n*1000000)/1000000):'';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function attrCalc(v,inputs){
 if(!Array.isArray(v)||v.length!==3||!Number.isFinite(v[0])||!Object.prototype.hasOwnProperty.call(attrs,v[1])||!Number.isFinite(v[2]))return null;
 let a=Number(inputs?.[v[1]]??200);if(!Number.isFinite(a)||a<0)a=0;
 const x=v[0]*(1+(v[2]-1)*2.2*a/(400+a));
 return x<-1||x>1?Math.floor(x+0.000001):x;
}
function attrText(key,v){
 if(ratios.has(key)&&Math.abs(v)<=10)return number(v*100)+'%';
 return number(v)+(key==='xx'?'배':key==='cool'||key==='red_cool'?'턴':'');
}
function value(key,v,kind,moveNames=new Map(),inputs=null){
 if(typeof v==='number'&&Number.isFinite(v)){
  if((key==='hit'||key==='speed')&&(kind==='외공'||kind==='경공'))return v===-9999999?'특수 판정':number(v/10000)+'%';
  if(ratios.has(key)&&Math.abs(v)<=10)return number(v*100)+'%';
  if(key==='bloodSpecial'&&v===-1)return '특수 판정 (설명 참조)';
  if(key==='xx')return number(v)+'배';
  return number(v)+(key==='cool'||key==='red_cool'?'턴':'');
 }
 if(Array.isArray(v)){
  if(key==='red_cool'&&v.length===2&&v.every(Number.isFinite)){
   const target=v[0]===0?'대상 미지정':(moveNames.get(String(v[0]))||'연결 초식 #'+v[0]);
   return target+' · '+number(v[1])+'턴 감소';
  }
  if(key==='dmg_transfer'&&typeof v[1]==='number')return number(v[1]*100)+'% (대상 조건은 설명 참조)';
  if(skillLinked(key,v)){
   const n=skillCalc(key,v,inputs);
   return attrText(key,n)+' ('+skillNames[v[1]]+' '+number(skillLevel(v,inputs))+' 기준)';
  }
  if(typeof v[0]==='number'&&attrs[v[1]]&&typeof v[2]==='number'){
   if(inputs){const n=attrCalc(v,inputs);if(n!=null)return attrText(key,n)+' ('+attrs[v[1]]+' '+number(Number(inputs[v[1]]??200))+' 기준)';}
   const a=attrs[v[1]],base=ratios.has(key)?number(v[0]*100)+'%':number(v[0]);
   return base+' × [1 + ('+number(v[2])+'−1) × 2.2 × '+a+' ÷ (400+'+a+')]';
  }
  if((key==='pro'||key==='buff_pro')&&v.every(x=>typeof x==='number'&&Math.abs(x)<=1))return v.map(x=>number(x*100)+'%').join(' / ')+' (조건별 설정)';
  if(v.length===2&&v.every(x=>typeof x==='number'))return '기본 '+value(key,v[0],kind)+' · 포인트당 '+value(key,v[1],kind);
  return '조건에 따른 수치';
 }
 return '';
}
// Exact Korean source descriptions confirm these overloaded fields.
const probabilityDefMoves=new Set([20397,21753,21754]);
function moveDisplayFields(m){
 const fields={...(m.fields||{})};
 if(probabilityDefMoves.has(m.id)&&fields.def!=null){fields.defProbability=fields.def;delete fields.def;}
 // 대량검전 협객행 uses a sentinel for its documented execution branch, not negative lifesteal.
 if(m.id===21834&&fields.blood===-1){fields.bloodSpecial=fields.blood;delete fields.blood;}
 // 검린각투 original Korean description says increased accuracy, not penetration.
 if(m.id===21841&&fields.hit===1500){fields.hitFlat=fields.hit;delete fields.hit;}
 return fields;
}
function sourceMoveReference(m,names){
 const a=m.fields?.req1;
 if(!Array.isArray(a)||a.length!==2||a[0]!==1||!Number.isInteger(a[1])||a[1]===m.id)return '';
 return names.get(String(a[1]))||'';
}
// These exact source tuples were cross-checked against the Korean buff table.
// Do not interpret the third number as a stack count: 40915 demonstrates a conflict.
const conditionStatusRefs={"20397":[45,2370,50],"20404":[49,2404,1],"20405":[49,2415,1],"20407":[45,2404,1],"20565":[49,2090,4],"21578":[45,470,4],"21579":[45,470,6],"21684":[73,2602,5],"21743":[49,2804,1],"21744":[49,2805,1],"21745":[49,2806,1],"21753":[45,3361,9],"21754":[45,3357,9],"21864":[45,1505,2],"21865":[45,1505,3],"40915":[45,1740,1]};
// Additional exact two-element references verified in original 60014
// kongfu_zs_data/ngf_data/dodgef_data and kongfu_buff.
// Code 50 on 20406 is not included: its description conflicts with target 471.
const twoPartConditionStatusRefs={"20204":[13,294],"20385":[12,241],"20514":[13,831],"20595":[13,452],"20675":[12,1016],"21127":[12,340],"21195":[13,370],"21235":[12,336],"21707":[12,539],"21755":[12,3351],"21756":[12,3346],"21758":[12,3347],"21759":[12,3346],"22267":[12,869],"22286":[12,350],"22296":[12,417],"24945":[12,4011],"30155":[48,2334],"40945":[12,3040],"40947":[12,3040]};
// Explicit req2 references to existing original move records, not buff IDs.
// These references identify a related move only; they do not establish
// equipped-martial requirements, trigger order or guaranteed activation.
const relatedMoveConditionRefs={20466:[3,22221],20469:[3,22221],20486:[3,22051],20632:[3,20631],20666:[3,22281],22206:[3,20565],22229:[3,20461],22226:[3,20461],24376:[3,20664],22365:[31,22364]};
function sourceRelatedMoveReference(m){
 const a=m.fields?.req2,expected=relatedMoveConditionRefs[m.id];
 return expected&&Array.isArray(a)&&a.length===2&&a.every((v,j)=>v===expected[j])?expected[1]:null;
}
function sourceStatusReference(m){
 const a=m.fields?.req2,expected=conditionStatusRefs[m.id]||twoPartConditionStatusRefs[m.id];
 return expected&&Array.isArray(a)&&a.length===expected.length&&a.every((v,j)=>v===expected[j])?expected[1]:null;
}
// Literal health thresholds cross-checked against the original req2 tuple.
// Do not infer a strict threshold from 0 (death/revival), .99 or vague
// missing-health descriptions. One row explicitly uses 이하 instead of 미만.
const literalHealthConditions={20354:[0.4,'미만'],20355:[0.4,'미만'],20575:[0.5,'미만'],20585:[0.5,'미만'],20643:[0.8,'미만'],20644:[0.6,'미만'],20645:[0.3,'미만'],21685:[0.6,'미만'],22196:[0.5,'미만'],22205:[0.5,'미만'],22315:[0.4,'미만'],22364:[0.4,'미만'],24334:[0.4,'미만'],54185:[0.3,'이하'],54945:[0.4,'미만']};
// Source kang_type codes 2 and 998 agree with these exact Korean descriptions.
// Code 3 on 삼음최심공 is not interpreted from an ambiguous poison description.
const verifiedResistanceFields={22334:[998,0.5,'제어 효과 저항 설정'],24355:[2,0.1,'기절 저항 설정'],24395:[998,0.1,'제어 효과 저항 설정'],24414:[2,0.08,'기절 저항 설정'],26625:[2,0.15,'기절 저항 설정']};
function sourceResistance(m){
 const v=m.fields?.kang_type,e=verifiedResistanceFields[m.id];
 if(!e||!Array.isArray(v)||v.length!==2||v[0]!==e[0]||v[1]!==e[1])return null;
 return [e[2],number(v[1]*100)+'%'];
}
// Exact Korean V6.24 player tuples, corroborated by the original descriptions.
// 22256 explicitly gives 50 attack per turn; 22255 and 22257 share its
// martial and the same round_inf tuple. Do not infer the cap or turn formula.
const verifiedRoundFields={
 22255:[[1,'atk',50,1000],'회차별 공격력 증가','매 턴 50점 (관련 초식 설명 기준)'],
 22257:[[1,'atk',50,1000],'회차별 공격력 증가','매 턴 50점 (관련 초식 설명 기준)'],
 22375:[[1,'atk',30,600],'회차별 공격력 증가','증가 (정확한 적용 수치 미확인)'],
 23224:[[1,'hp_back',5,40],'회차별 기혈 회복량','증가 (정확한 적용 수치 미확인)'],
 23234:[[1,'hp_back',8,80],'회차별 기혈 회복량','증가 (정확한 적용 수치 미확인)'],
 53067:[[1,'atk',100,1000],'회차별 공격력 증가','회합 시작 시 증가 (정확한 적용 수치 미확인)']
};
const verifiedInvalidFields={
 23244:[[7,1200],'음한 내기 저항','저항력 증가 (정확한 적용 수치 미확인)'],
 23424:[[4,200],'지체상잔 저항','면역 능력 증가 (정확한 적용 수치 미확인)'],
 23434:[[4,800],'지체상잔 저항','면역 능력 증가 (정확한 적용 수치 미확인)'],
 23444:[[4,1500],'신체 손상 저항','면역 효과 (정확한 적용 수치 미확인)']
};
function sourceRoundEffect(m){
 const r=verifiedRoundFields[m.id],v=m.fields?.round_inf;
 return r&&Array.isArray(v)&&v.length===r[0].length&&v.every((x,i)=>x===r[0][i])?r.slice(1):null;
}
function sourceInvalidEffect(m){
 const r=verifiedInvalidFields[m.id],v=m.fields?.buff_invalid;
 return r&&Array.isArray(v)&&v.length===r[0].length&&v.every((x,i)=>x===r[0][i])?r.slice(1):null;
}
function sourceHealthCondition(m){
 const raw=m.fields?.req2,desc=String(m.desc||''),placeholder=moveConditionText('req2',raw,desc);
 if(placeholder)return '기혈 '+placeholder+' 미만';
 const expected=literalHealthConditions[m.id];
 if(!expected||!Array.isArray(raw)||raw.length!==2||raw[0]!==1||raw[1]!==expected[0])return '';
 return '기혈 '+number(expected[0]*100)+'% '+expected[1]+' (설명 기준)';
}
function moveConditionText(key,v,description){
 if(key==='req2'&&Array.isArray(v)&&v.length===2&&v[0]===1&&Number.isFinite(v[1])&&v[1]>=0&&v[1]<=1&&/(기혈|체력)이 \{req2\} 미만/.test(description))return number(v[1]*100)+'%';
 return '';
}
function cleanDesc(text,fields,kind,clean,inputs=null){
 return clean(String(text||'')).replace(/\{([a-zA-Z0-9_]+)\}(%|배|점|턴)?/g,(_,key,unit)=>{
  if(key==='def'&&fields.defProbability!=null)key='defProbability';
  const raw=fields[key],condition=moveConditionText(key,raw,String(text||''));
  if(condition)return condition;
  if(key==='red_cool'&&Array.isArray(raw)&&raw.length===2&&raw.every(Number.isFinite))return number(raw[1])+(unit||'');
  const v=Object.prototype.hasOwnProperty.call(fields,key)?value(key,raw,kind):'';
  if(Array.isArray(raw)){
   const n=skillLinked(key,raw)?skillCalc(key,raw,inputs):inputs?attrCalc(raw,inputs):null;
   if(n!=null){const s=attrText(key,n);return /[%배턴]$/.test(s)?s:s+(unit||'');}
   if((key==='pro'||key==='buff_pro')&&raw.every(n=>typeof n==='number'&&Math.abs(n)<=1))return raw.map(n=>number(n*100)+'%').join(' / ')+' (조건별 설정)';
   return attrs[raw[1]]?attrs[raw[1]]+' 연동 수치':'조건에 따른 수치';
  }
  return v?(v.endsWith('%')||v.endsWith('배')||v.endsWith('턴')?v:v+(unit||'')):'수치 미확인';
 });
}
function refs(raw,lookup,upgrade=false){
 const ids=[];
 const add=n=>{if(Number.isInteger(n)&&n>=100&&lookup(n)&&!ids.includes(n))ids.push(n);};
 if(Number.isInteger(raw))add(raw);
 else if(Array.isArray(raw)){
  // Move buffs are flat ID lists; upgrade buffs are ID/parameter tuples or mixed tuple/ID lists.
  if(upgrade&&raw.length===3&&raw.every(Number.isInteger))add(raw[0]);
  else if(upgrade)raw.forEach(v=>add(Array.isArray(v)?v[0]:v));
  else raw.forEach(add);
 }
 return ids;
}
function stats(fields,kind,moveNames,inputs=null){
 return Object.entries(fields||{}).filter(([k,v])=>labels[k]&&v!==null&&v!==undefined&&v!==0).map(([k,v])=>{
  const pen=(kind==='외공'||kind==='경공')&&typeof v==='number';
  const label=pen&&k==='hit'?'회피파기':pen&&k==='speed'?'막기파기':labels[k];
  return [label,value(k,v,kind,moveNames,inputs)];
 }).filter(([,v])=>v);
}
const kindLabel=kind=>kind==='외공'?'무공':kind;
function searchText(row){
 return [row.n,row.desc,row.kind,kindLabel(row.kind),row.clan,row.group,...[...(row.moves||[]),...(row.variants||[]),...(row.upgrades||[])].flatMap(m=>[m.name,m.desc])].filter(Boolean).join(' ');
}

const upLabels={...labels,hpmax:'최대 기혈',hprec_boost:'받는 치료 효과',hpback_boost:'기혈 회복량',zhenqi:'집기',fj_damage:'반격 피해',blue_cool:'상대 조식 보정',dmg_ref_ign:'피해 반사 무시',replace_proadd:'변초 발동 보정',gangqi_ign:'강기 무시',killmore_cond:'처단 상한 보정'};
const upPct=new Set(['lj_add','hpmax','renxing','speed','dodge','hit','map_move','po_parry','po_dodge','atk','def','dmg_off','dmg_ref','hprec_boost','zhenqi','ngj_rate','fj_damage','fj_add','zj_dmg','otherfj_dmg','buff_pro','pro','parry','def_ign','dmg_ref_ign','replace_proadd','gangqi_ign','killmore_cond','blood','cure']);
function upFormat(k,v){
 return upPct.has(k)&&Math.abs(v)<=10?number(v*100)+'%':number(v);
}
function upBoostPairs(raw){
 if(!Array.isArray(raw))return [];
 const pairs=typeof raw[0]==='string'?[raw]:raw;
 return pairs.filter(x=>Array.isArray(x)&&typeof x[0]==='string'&&Number.isFinite(x[1]));
}
function upScalar(raw,p){
 if(Number.isFinite(raw))return raw;
 if(Array.isArray(raw)&&raw.length===2&&raw.every(Number.isFinite))return raw[0]+raw[1]*p;
 return null;
}
function upSetting(k,v,p,names=new Map()){
 if(k==='red_cool'&&Array.isArray(v)&&v.every(a=>Array.isArray(a)&&a.length===2&&a.every(Number.isFinite))){
  return v.map(([id,n])=>(names.get(String(id))||'초식 #'+id)+' '+number(n)+'턴').join(' · ');
 }
 const n=upScalar(v,p);
 if(n!==null)return upFormat(k,n);
 if(k==='buff_pro'&&Array.isArray(v)&&v.length&&v.every(a=>upScalar(a,p)!==null))return v.map(a=>upFormat(k,upScalar(a,p))).join(' / ')+' (조건별 설정)';
 return '';
}
function upBoostText(u,p){
 const pairs=upBoostPairs(u.fields?.boost);
 return pairs.map(([k,step])=>{
  // Several generic internal keys (parry/map_move/dex) are reused for unrelated effects.
  // Keep the source Korean description as the semantic authority.
  if(k==='map_move'&&u.id===218603)return number(step*p);
  if(k==='map_move'||k==='parry')return number(step*p*100)+'%';
  return upFormat(k,step*p);
 }).filter(Boolean).join(' / ');
}
function upgradeDescription(u,p,clean=String,names=new Map()){
 const f=u.fields||{};
 return clean(String(u.desc||'')).replace(/\{(\w+)\}(%|배|점|턴)?/g,(_,k,unit)=>{
  const raw=f[k];
  // A shared numeric cooldown reduction belongs in the sentence; explicit
  // target names remain in the separate original setting row.
  if(k==='red_cool'&&Array.isArray(raw)&&raw.length&&raw.every(a=>Array.isArray(a)&&a.length===2&&Number.isFinite(a[1])&&a[1]===raw[0][1]))return number(raw[0][1])+(unit||'');
  const v=k==='boost'?upBoostText(u,p):upSetting(k,raw,p,names);
  return v?(/[%배턴]$/.test(v)||v.includes('조건별 설정')||k==='red_cool'&&Array.isArray(f[k])?v:v+(unit||'')):'수치 미확인';
 });
}
function upgradeValues(u,p,names){
 const f=u.fields||{},out=[];
 for(const [k,v] of Object.entries(f)){
  if(k==='boost'){
   const text=upBoostText(u,p);
   if(text)out.push(['승급 보정 (설명 기준)',text]);
  }else if(upLabels[k]&&!['ngj_open','hit_focus'].includes(k)){
   const text=upSetting(k,v,p,names);if(text)out.push([upLabels[k],text]);
  }
 }
 return out;
}
function render(row,opts={}){
 const e=opts.escape||esc, clean=opts.clean||String, lookup=opts.buffLookup||(()=>null), icon=opts.icon||(()=>''), kind=row.kind,inputs=opts.attrs||null;
 const grid=entries=>entries.length?'<div class="wiki-move-effect-grid">'+entries.map(([k,v])=>'<div class="wiki-field"><span>'+e(k)+'</span><b>'+e(v)+'</b></div>').join('')+'</div>':'';
 const buffs=(raw,upgrade=false)=>refs(raw,lookup,upgrade).map(id=>{
  const b=lookup(id);
  return '<div class="wiki-move-buff"><div class="wiki-effect-head">'+(b.icon||'')+'<button type="button" class="wiki-link" data-wiki-link="'+e(b.key)+'">'+e(b.name)+'</button></div>'+(b.description?'<p class="wiki-linked-desc">'+e(b.description)+'</p>':'')+(b.effect&&b.effect!==b.description?'<p class="wiki-linked-values">'+e(b.effect)+'</p>':'')+'</div>';
 }).join('');
 const moveCard=m=>{
  const f=moveDisplayFields(m),description=m.id===22074&&f.mp_back===1&&f.buff_pro==null?String(m.desc||'').replace('{buff_pro}','{mp_back}점'):m.desc;
  const desc=cleanDesc(description,f,kind,clean,inputs),entries=stats(f,kind,moveNames,inputs),links=buffs(f.buff),conditionLinks=buffs(sourceStatusReference(m));
  const condition=sourceHealthCondition(m);if(condition)entries.push(['발동 조건',condition]);
  const resistance=sourceResistance(m);if(resistance)entries.push(resistance);
  const round=sourceRoundEffect(m);if(round)entries.push(round);
  const invalid=sourceInvalidEffect(m);if(invalid)entries.push(invalid);
  const reference=sourceMoveReference(m,moveNames);if(reference)entries.push(['연결 초식',reference]);
  const relatedId=sourceRelatedMoveReference(m),related=relatedId!=null?opts.moveLookup?.(relatedId):null;
  const relatedMarkup=related?'<div class="wiki-move-links"><small>원본 조건 관련 초식</small><button type="button" class="wiki-link" data-wiki-link="'+e(related.key)+'">'+e(related.parent+' · '+related.name)+'</button></div>':'';
  return '<article class="wiki-move-card"><div class="wiki-move-head">'+icon(m)+'<div><strong>'+e(m.name||'이름 미확인')+'</strong>'+(m.layer>0?'<small>'+e(m.layer)+'중</small>':'')+'</div></div>'+(desc?'<p class="wiki-move-desc">'+e(desc)+'</p>':'')+grid(entries)+relatedMarkup+(conditionLinks?'<div class="wiki-move-links"><small>발동 조건 관련 상태효과</small>'+conditionLinks+'</div>':'')+(links?'<div class="wiki-move-links"><small>연결 상태효과</small>'+links+'</div>':'')+'</article>';
 };
 const sortMoves=arr=>[...(arr||[])].sort((a,b)=>(Number(a.layer)||0)-(Number(b.layer)||0)||a.id-b.id);
 const baseKeys=['atk','parry','hp','mp_back','dodge','speed','distance','wxxw','atk_monster2'];
 const baseLabels={atk:'공격력',parry:'막기',hp:'기혈',mp_back:'집기',dodge:'회피',speed:'속도',distance:'이동 거리',wxxw:'무학 수양',atk_monster2:'몬스터 대상 공격 보정'};
 const base=baseKeys.filter(k=>typeof row[k]==='number'&&row[k]!==0).map(k=>[baseLabels[k],k==='atk_monster2'?number(row[k]*100)+'%':number(row[k])]);
 const moves=sortMoves(row.moves),variants=sortMoves(row.variants);
 const moveNames=new Map([...moves,...variants].map(m=>[String(m.id),m.name]));
 const upgrade=(row.upgrades||[]).map(u=>{
  const f=u.fields||{},applied=(Array.isArray(u.moveIds)?u.moveIds:[u.moveIds]).map(id=>moveNames.get(String(id))).filter(Boolean);
  const pointRows=[1,5,10].map(p=>{
   const description=upgradeDescription(u,p,clean,moveNames),values=upgradeValues(u,p,moveNames);
   return [p+'점',[description,values.map(([k,v])=>k+' '+v).join(' · ')].filter(Boolean).join(' · ')];
  }).filter(([,v])=>v);
  const links=buffs(u.buff,true);
  return '<article class="wiki-move-card"><strong>'+e(u.name||'승급 효과')+'</strong>'+(applied.length?'<p class="micro">적용 초식: '+e(applied.join(' · '))+'</p>':'')+grid(pointRows)+(links?'<div class="wiki-move-links"><small>연결 상태효과</small>'+links+'</div>':'')+'</article>';
 }).join('');
 return '<section class="wiki-equip-section"><h3>무학 정보</h3>'+grid([['분류',kindLabel(kind)],['등급',({1:'기초',2:'일반',3:'진급',4:'상승',5:'진파'})[row.grade]],['소속',row.clan||row.group],...base].filter(([,v])=>v))+'</section><section class="wiki-equip-section"><h3>초식 ('+moves.length+')</h3>'+(moves.map(moveCard).join('')||'<p class="micro">원본에 확인 가능한 초식 설명이 없습니다.</p>')+(variants.length?'<details class="wiki-move-more"><summary>추가·변형 초식 ('+variants.length+')</summary>'+variants.map(moveCard).join('')+'</details>':'')+'</section>'+(upgrade?'<section class="wiki-equip-section"><details class="wiki-move-more"><summary>승급·정진 효과 ('+row.upgrades.length+')</summary>'+upgrade+'</details></section>':'');
}

const innerLabels={hp:'기혈',mp:'진원',gangqi:'강기',atk:'공격력',atk_hp:'일반 공격 추가 피해',mp_back:'집기',dmg_off:'피해면역',neij:'내경',manaburn:'진원 비례 기혈 소실',hp_noratk:'일반 공격 시 기혈 소실',hp_atk12:'일반 공격 변초 시 기혈 소실',wenluan:'내기 효과 봉쇄',no_njeffect:'부정적 내기 해제·내기 면역',jinghuarand_6:'이로운 효과 무작위 제거',wgcd:'능동 초식 재사용 대기 증가',hpboom:'천상 피해',cure_sj:'받는 치료 효과',cure:'치료 효과',blood:'흡혈',kang_debuff:'상태이상 저항'};
function innerCalc(v,n){
 if(typeof v==='number')return v;
 if(!Array.isArray(v)||v.length!==3||v[1]!=='neij'||!Number.isFinite(v[0])||!Number.isFinite(v[2])||!Number.isFinite(n)||n<0)return null;
 const x=v[0]*(1+(v[2]-1)*3*n/(4000+n));
 return x < -1||x > 1?Math.floor(x+0.000001):x;
}
function innerValue(code,x){
 if(!Number.isFinite(x))return '';
 const pct=code==='pro'||code==='enter'||(Math.abs(x)>0&&Math.abs(x)<1);
 return number(pct?x*100:x)+(pct?'%':code==='wgcd'?'턴':'');
}
function innerDetails(r,neij=null){
 const out=[];
 const item=(code,v,label)=>{
  if(v==null){if(label)out.push(label);return;}
  const base=innerValue(code,Array.isArray(v)?v[0]:v);
  if(Array.isArray(v)){
   const one=innerValue(code,innerCalc(v,1000)),two=innerValue(code,innerCalc(v,1450));
   if(Number.isFinite(neij)&&neij>=0)out.push(label+' '+innerValue(code,innerCalc(v,neij))+' (내경 '+number(neij)+': '+innerValue(code,innerCalc(v,neij))+' · 기본 '+base+' · 연동계수 '+number(v[2])+')');
   else out.push(label+' '+base+' (연동계수 '+number(v[2])+' · 내경 1000: '+one+' / 1450: '+two+')');
  }else out.push(label+' '+base);
 };
 for(const [code,v] of r.effects||[])item(code,v,innerLabels[code]||'내기 효과');
 if(r.pro!=null)item('pro',r.pro,'효과 처리 확률 설정');
 if(r.enter!=null)item('enter',r.enter,'부여 확률 설정');
 if(r.round!=null)out.push('지속 '+(r.round<0?'특수·지속형':r.round+'턴'));
 if(r.stack>1)out.push('최대 '+r.stack+'중첩 설정');
 if(r.target===100||r.target===200)out.push('대상 '+(r.target===100?'자신':'상대'));
 return out;
}
function innerDescription(r){
 return r.desc||(r.uncertain?'원본 설명 및 발동 조건이 불완전하여 정확한 효과를 확인하지 못했습니다.':'원본에 상세 효과 설명이 없습니다.');
}
function innerMarkup(r,escape=esc,neij=null){
 const e=escape,lines=innerDetails(r,neij);
 const formula=(r.effects||[]).some(([,v])=>Array.isArray(v))||Array.isArray(r.pro)||Array.isArray(r.enter);
 return '<div class="wiki-inner-details">'+(lines.length?'<div class="wiki-move-effect-grid">'+lines.map(s=>'<div class="wiki-field"><span>'+e(s)+'</span></div>').join('')+'</div>':'')+(formula?'<p class="micro">내경 연동: 기본값 × [1 + (계수−1) × 3 × 내경 ÷ (4000+내경)] · 원본 정리 자료 기준</p>':'')+(r.uncertain&&lines.length?'<p class="micro">원본 수치는 확인되지만 정확한 발동 조건 및 해석은 미확인입니다.</p>':'')+'</div>';
}
root.NangmanWikiMartial={render,searchText,value,refs,stats,kindLabel,attrCalc,skillNames,skillLinked,skillCalc,skillInputs,sourceMoveReference,sourceRelatedMoveReference,sourceStatusReference,sourceHealthCondition,sourceResistance,sourceRoundEffect,sourceInvalidEffect,upgradeDescription,upgradeValues,innerCalc,innerValue,innerDetails,innerDescription,innerMarkup};
})(typeof window!=='undefined'?window:globalThis);
