/* Korean treasure forecast UI; continuous 60-day scenario. */
(function(){
'use strict';
const $=id=>document.getElementById(id),engine=window.SBJTreasureV7,form=$('treasureForm'),out=$('treasureOutput'),body=$('treasureResults'),message=$('treasureResult');
let save=null;
function clear(){out.hidden=true;body.replaceChildren();message.textContent='';}
function refreshSave(){clear();save=null;const hint=$('treasureHint');try{const raw=window.loadShareStore?.()?.data;if(!raw){hint.textContent='세이브를 불러오세요.';return;}const info=engine.loadSave(raw);save=raw;const now=new Date(Date.now()+4*3600000).toISOString().slice(0,10);hint.textContent=info.base&&info.base===now?'':'최신 세이브를 사용하세요. 저장 이후 사냥·갱신은 반영되지 않습니다.';}catch(_){hint.textContent='세이브 파일을 확인하세요.';}finally{hint.hidden=!hint.textContent;$('treasureRun').disabled=!save;}}
function day(p){return p.date||(p.day===0?'당일':p.day+'일 후');}
function gen(p){return p?day(p)+' · '+p.round+'회차':'이미 생성';}
function addRow(values,ok){
 const tr=document.createElement('tr');tr.classList.toggle('treasure-hit',ok);
 for(const value of values){const td=document.createElement('td');td.textContent=value;tr.append(td);}
 body.append(tr);
}
form.addEventListener('submit',event=>{
 event.preventDefault();clear();if(!save)return;
 try{
  const r=engine.forecastSeries(save,{today:Number($('treasureToday').value),daily:Number($('treasureDaily').value),days:60});
  message.textContent='60일 연속 예측 · 당일 추가 '+r.today+'회 · 이후 하루 '+r.daily+'회 · 단서 지급 당일 완료 가정';
  for(const [name,p] of Object.entries(r.results)){
   p.rows.forEach((x,i)=>addRow([name,String(i+1),gen(x.generation),x.payout?day(x.payout):'60일 이내 미지급',x.payout?x.payout.round+'회차':'—'],Boolean(x.payout)));
   if(p.note)addRow([name,'—','—',p.note,'—'],false);
  }
  out.hidden=false;
 }catch(e){message.textContent=e.message;out.hidden=false;}
});
for(const id of ['treasureToday','treasureDaily'])$(id).addEventListener('input',clear);
document.addEventListener('yyjh-save',refreshSave);
refreshSave();
})();
