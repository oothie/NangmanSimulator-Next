/* Korean 60014 original player martial records: presentation only. */
(function(root){
'use strict';
const labels={atk:'공격력',def:'방어력',hp:'기혈',hp_back:'기혈 회복',mp_back:'집기',mp_f:'진원',hit:'명중',speed:'속도',dodge:'회피',parry:'막기',atk_rate:'공격 보정',pro:'발동 확률 설정',buff_pro:'상태효과 발동 확률 설정',dmg_transfer:'천상',ngj_rate:'내기 발동률 설정',ngj_times:'내기 횟수',dmg_off:'피해면역',dmg_off80:'피해면역 보정',dmg_ref:'피해 반사',cost:'소모 진원',cool:'재사용 대기',def_ign:'방어 관통',po_dodge:'회피파기',po_parry:'막기파기',renxing:'인내',blood:'흡혈',map_move:'이동 보정',distance:'이동 거리',xx:'배율',xx_prob:'발동 확률 설정',unarmed_add:'권각 피해 보정',sword_add:'검법 피해 보정',blade_add:'도법 피해 보정',stick_add:'창곤 피해 보정',lj_add:'연격 보정',fj_add:'반격 보정',zj_dmg:'추격 피해 보정',otherfj_dmg:'반격 피해 보정',roledmgoff:'피해 감소',rolehit:'명중 보정',roledodge:'회피 보정',red_cool:'재사용 대기 감소',dex:'신법',atk_monster2:'몬스터 대상 공격 보정',gangqi:'강기',gangqiper:'강기 보정',neij:'내경',kang_debuff:'상태이상 저항',cure:'치료',cure_sj:'치료 보정'};
const ratios=new Set(['atk_rate','pro','buff_pro','ngj_rate','dmg_off','dmg_off80','dmg_ref','def_ign','po_dodge','po_parry','blood','map_move','xx_prob','unarmed_add','sword_add','blade_add','stick_add','lj_add','fj_add','zj_dmg','otherfj_dmg','roledmgoff','rolehit','roledodge','atk_monster2','gangqiper','kang_debuff','cure_sj']);
const attrs={str:'완력',dex:'신법',con:'근골',int:'내식'};
const number=n=>Number.isFinite(n)?String(Math.round(n*1000000)/1000000):'';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function value(key,v,kind){
 if(typeof v==='number'&&Number.isFinite(v)){
  if((key==='hit'||key==='speed')&&kind==='외공')return number(v/10000)+'%';
  if(ratios.has(key))return number(v*100)+'%';
  if(key==='xx')return number(v)+'배';
  return number(v)+(key==='cool'||key==='red_cool'?'턴':'');
 }
 if(Array.isArray(v)){
  if(key==='dmg_transfer'&&typeof v[1]==='number')return number(v[1]*100)+'% (대상 조건은 설명 참조)';
  if(typeof v[0]==='number'&&attrs[v[1]]&&typeof v[2]==='number')return number(v[0])+' · '+attrs[v[1]]+' 연동 (계수 '+number(v[2])+')';
  return '조건에 따른 수치';
 }
 return '';
}
function cleanDesc(text,fields,kind,clean){
 return clean(String(text||'')).replace(/\{([a-zA-Z0-9_]+)\}(%?)/g,(_,key,unit)=>{
  const v=Object.prototype.hasOwnProperty.call(fields,key)?value(key,fields[key],kind):'';
  return v?(v.endsWith('%')?v:v+unit):'조건에 따른 수치';
 });
}
function refs(raw,lookup){
 const ids=[];
 const add=n=>{if(Number.isInteger(n)&&n>=100&&lookup(n)&&!ids.includes(n))ids.push(n);};
 if(Number.isInteger(raw))add(raw);
 else if(Array.isArray(raw)){
  if(raw.every(v=>Number.isInteger(v)&&v>=100&&lookup(v)))raw.forEach(add);
  else raw.filter(Array.isArray).forEach(v=>add(v[0]));
 }
 return ids;
}
function stats(fields,kind){
 return Object.entries(fields||{}).filter(([k,v])=>labels[k]&&v!==null&&v!==undefined&&v!==0).map(([k,v])=>{
  const label=kind==='외공'&&typeof v==='number'&&k==='hit'?'회피파기':kind==='외공'&&typeof v==='number'&&k==='speed'?'막기파기':labels[k];
  return [label,value(k,v,kind)];
 }).filter(([,v])=>v);
}
function searchText(row){
 return [row.n,row.desc,row.kind,row.clan,row.group,...[...(row.moves||[]),...(row.variants||[]),...(row.upgrades||[])].flatMap(m=>[m.name,m.desc])].filter(Boolean).join(' ');
}
function render(row,opts={}){
 const e=opts.escape||esc, clean=opts.clean||String, lookup=opts.buffLookup||(()=>null), icon=opts.icon||(()=>''), kind=row.kind;
 const grid=entries=>entries.length?'<div class="wiki-move-effect-grid">'+entries.map(([k,v])=>'<div class="wiki-field"><span>'+e(k)+'</span><b>'+e(v)+'</b></div>').join('')+'</div>':'';
 const buffs=raw=>refs(raw,lookup).map(id=>{
  const b=lookup(id);
  return '<div class="wiki-move-buff"><button type="button" class="wiki-link" data-wiki-link="'+e(b.key)+'">'+e(b.name)+'</button>'+(b.effect?'<span>'+e(b.effect)+'</span>':'')+'</div>';
 }).join('');
 const moveCard=m=>{
  const f=m.fields||{},desc=cleanDesc(m.desc,f,kind,clean),entries=stats(f,kind),links=buffs(f.buff);
  return '<article class="wiki-move-card"><div class="wiki-move-head">'+icon(m)+'<div><strong>'+e(m.name||'이름 미확인')+'</strong>'+(m.layer>0?'<small>'+e(m.layer)+'중</small>':'')+'</div></div>'+(desc?'<p class="wiki-move-desc">'+e(desc)+'</p>':'')+grid(entries)+(links?'<div class="wiki-move-links"><small>연결 상태효과</small>'+links+'</div>':'')+'</article>';
 };
 const sortMoves=arr=>[...(arr||[])].sort((a,b)=>(Number(a.layer)||0)-(Number(b.layer)||0)||a.id-b.id);
 const baseKeys=['atk','parry','hp','mp_back','dodge','speed','distance','wxxw','atk_monster2'];
 const baseLabels={atk:'공격력',parry:'막기',hp:'기혈',mp_back:'집기',dodge:'회피',speed:'속도',distance:'이동 거리',wxxw:'무학 수양',atk_monster2:'몬스터 대상 공격 보정'};
 const base=baseKeys.filter(k=>typeof row[k]==='number'&&row[k]!==0).map(k=>[baseLabels[k],k==='atk_monster2'?number(row[k]*100)+'%':number(row[k])]);
 const moves=sortMoves(row.moves),variants=sortMoves(row.variants);
 const upgrade=(row.upgrades||[]).map(u=>'<article class="wiki-move-card"><strong>'+e(u.name||'승급 효과')+'</strong>'+(u.desc?'<p class="wiki-move-desc">'+e(cleanDesc(u.desc,u.fields||{},kind,clean))+'</p>':'')+grid(stats(u.fields||{},kind))+'</article>').join('');
 return '<section class="wiki-equip-section"><h3>무학 정보</h3>'+grid([['분류',kind],['소속',row.clan||row.group],...base].filter(([,v])=>v))+'</section><section class="wiki-equip-section"><h3>초식 ('+moves.length+')</h3>'+(moves.map(moveCard).join('')||'<p class="micro">원본에 확인 가능한 초식 설명이 없습니다.</p>')+(variants.length?'<details class="wiki-move-more"><summary>추가·변형 초식 ('+variants.length+')</summary>'+variants.map(moveCard).join('')+'</details>':'')+'</section>'+(upgrade?'<section class="wiki-equip-section"><details class="wiki-move-more"><summary>승급·정진 효과 ('+row.upgrades.length+')</summary>'+upgrade+'</details></section>':'');
}
root.NangmanWikiMartial={render,searchText,value,refs,stats};
})(typeof window!=='undefined'?window:globalThis);
