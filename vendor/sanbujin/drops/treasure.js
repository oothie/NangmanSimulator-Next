/* Original 60-day treasure forecast; read-only same-origin save relay. */
(function(){
'use strict';
const $=id=>document.getElementById(id),engine=window.SBJTreasureV7,form=$('treasureForm'),out=$('treasureOutput'),body=$('treasureResults'),message=$('treasureResult');
let save=null;
function clear(){out.hidden=true;body.replaceChildren();message.textContent='';}
function refreshSave(){
 clear();save=null;
 const hint=$('treasureHint');
 $('treasureState').textContent='세이브 불러오기';$('treasureType').textContent='—';$('treasureChecks').textContent='—';
 $('treasureStateDetail').textContent='';$('treasureTombGate').textContent='';
 try{
  const raw=window.loadShareStore?.()?.data;if(!raw){hint.textContent='세이브를 불러오세요.';return;}
  const info=engine.inspect(raw);save=raw;
  $('treasureState').textContent=info.status+' · '+info.label;
  $('treasureType').textContent=info.mode==null?'미확인':info.mode+' · '+info.modeLabel;
  $('treasureChecks').textContent=info.checked+' / 10회';
  $('treasureStateDetail').textContent=info.detail;
  $('treasureTombGate').textContent=info.tombGate;
  const now=new Date(Date.now()+4*3600000).toISOString().slice(0,10);
  hint.textContent=info.base&&info.base===now?'':'최신 세이브를 사용하세요. 저장 이후 사냥·갱신은 반영되지 않습니다.';
 }catch(e){hint.textContent=e.message||'세이브 파일을 확인하세요.';}
 finally{hint.hidden=!hint.textContent;$('treasureRun').disabled=!save;}
}
function day(p){return p.date||(p.day===0?'당일':p.day+'일 후');}
function point(p){return p?day(p)+' · '+p.round+'회차':'이미 생성';}
function el(tag,value,cls){const e=document.createElement(tag);if(value!=null)e.textContent=value;if(cls)e.className=cls;return e;}
function renderRegion(name,p){
 const section=el('section',null,'treasure-region');section.append(el('h3',name));
 if(name==='제릉'){
  section.append(el('strong','서버 제한으로 미개방 상태'));
  section.append(el('p','2026-11-29 한국 서버 설정 확인 기준 · 신규 유지 생성 예측은 비활성화했습니다. 기존 상태 5의 유지 지급만 별도 계산합니다.','treasure-note'));
 }
 if(p.rows.length){
  const wrap=el('div',null,'treasure-scroll'),table=el('table',null,'treasure-table'),head=el('thead'),hr=el('tr');
  for(const label of ['순서','예상 생성','예상 지급','단서'])hr.append(el('th',label));head.append(hr);table.append(head);
  const rows=el('tbody');p.rows.forEach((x,i)=>{
   const tr=el('tr');
   for(const value of [String(i+1),point(x.generation),x.payout?point(x.payout):'기간 내 미지급',x.item||'일반 보물 단서'])tr.append(el('td',value));
   rows.append(tr);
  });table.append(rows);wrap.append(table);section.append(wrap);
 }
 if(p.note)section.append(el('p',p.note,'treasure-note'));
 body.append(section);
}
form.addEventListener('submit',event=>{
 event.preventDefault();clear();if(!save)return;
 try{
  const r=engine.forecastSeries(save,{today:Number($('treasureToday').value),daily:Number($('treasureDaily').value),days:60,tombEnabled:false});
  message.textContent='당일 추가 '+r.today+'회 · 이후 하루 '+r.daily+'회 · 60일 예측';
  for(const [name,p] of Object.entries(r.results))renderRegion(name,p);
  out.hidden=false;
 }catch(e){message.textContent=e.message;out.hidden=false;}
});
for(const id of ['treasureToday','treasureDaily'])$(id).addEventListener('input',clear);
document.addEventListener('yyjh-save',refreshSave);refreshSave();
})();
