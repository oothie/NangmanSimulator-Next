/* Korean treasure forecast UI; v7 original-based model. */
(function(){
'use strict';
const $=id=>document.getElementById(id),engine=window.SBJTreasureV7,form=$('treasureForm'),out=$('treasureOutput'),body=$('treasureResults'),message=$('treasureResult');
let save=null;
function clear(){out.hidden=true;body.replaceChildren();message.textContent='';}
function refreshSave(){clear();save=null;const hint=$('treasureHint');try{const raw=window.loadShareStore?.()?.data;if(!raw){hint.textContent='세이브를 불러오세요.';return;}const info=engine.loadSave(raw);save=raw;const now=new Date(Date.now()+4*3600000).toISOString().slice(0,10);hint.textContent=info.base&&info.base===now?'':'최신 세이브를 사용하세요. 저장 이후 사냥·갱신은 반영되지 않습니다.';}catch(_){hint.textContent='세이브 파일을 확인하세요.';}finally{hint.hidden=!hint.textContent;$('treasureRun').disabled=!save;}}

function labelDay(date,day){return date||(day===0?'당일':day+'일 후');}
function span(a,b){return a===b?a+'회차':a+'~'+b+'회차';}
function addRow(name,date,round,ok){
 const tr=document.createElement('tr');tr.classList.toggle('treasure-hit',ok);
 for(const value of [name,date,round]){const td=document.createElement('td');td.textContent=value;tr.append(td);}
 body.append(tr);
}
form.addEventListener('submit',event=>{
 event.preventDefault();clear();if(!save)return;
 try{
  const r=engine.forecastRange(save),g=r.generation;
  message.textContent=g.existing?'일반 보물 생성 완료':g.day!==undefined?'신규 보물 생성 예상: '+labelDay(g.date,g.day)+' · '+g.round+'회차':g.result;
  for(const [name,p] of Object.entries(r.results)){
   if(p.additional!==undefined){addRow(name,p.additional<=100?labelDay(r.base_date,0)+' (해당 회차까지 사냥 시)':'사냥 횟수에 따라 달라짐',p.additional+'회차 (저장 이후)',true);}
   else if(p.ranges){for(const x of p.ranges)addRow(name,labelDay(x.date,x.day),span(x.min,x.max),true);if(p.outside)addRow(name,'60일 이후 가능','—',false);}
   else addRow(name,p.result,'—',false);
  }
  out.hidden=false;
 }catch(e){message.textContent=e.message;out.hidden=false;}
});
document.addEventListener('yyjh-save',refreshSave);
refreshSave();
})();
