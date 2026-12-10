/* Korean treasure forecast UI; v7 original-based model. */
(function(){
'use strict';
const $=id=>document.getElementById(id),engine=window.SBJTreasureV7,form=$('treasureForm'),out=$('treasureOutput'),body=$('treasureResults'),message=$('treasureResult');
let save=null;
function clear(){out.hidden=true;body.replaceChildren();message.textContent='';}
function refreshSave(){clear();save=null;const hint=$('treasureHint');try{const raw=window.loadShareStore?.()?.data;if(!raw){hint.textContent='세이브를 불러오세요.';return;}const info=engine.loadSave(raw);save=raw;const now=new Date(Date.now()+4*3600000).toISOString().slice(0,10);hint.textContent=info.base&&info.base===now?'':'최신 세이브를 사용하세요. 저장 이후 사냥·갱신은 반영되지 않습니다.';}catch(_){hint.textContent='세이브 파일을 확인하세요.';}finally{hint.hidden=!hint.textContent;$('treasureRun').disabled=!save;}}
form.addEventListener('input',clear);
form.addEventListener('submit',event=>{event.preventDefault();clear();if(!save)return;try{const today=$('treasureToday').valueAsNumber,daily=$('treasureDaily').valueAsNumber,days=$('treasureRefreshes').valueAsNumber;if(!Number.isInteger(today)||today<0||today>100||!Number.isInteger(daily)||daily<1||daily>100||!Number.isInteger(days)||days<1||days>365)throw Error('사냥 횟수와 예측 기간을 확인하세요.');const route=n=>n?[{region:'target',repeat:n}]:[];const r=engine.forecast(save,{today:route(today),daily:route(daily),days});message.textContent=r.base_date?'세이브 기준일: '+r.base_date:'';for(const [name,p] of Object.entries(r.results)){const tr=document.createElement('tr');const ok=p.day_offset!==undefined;tr.classList.toggle('treasure-hit',ok);const vals=[name,ok?(p.day_offset===0?'기준일':p.day_offset+'일 후')+(p.date?' ('+p.date+')':''):p.result,ok?p.target_daily_hunt+'회차':'—',ok?p.target_total_hunts+'회':'—',ok?(p.item==='일반 보물 단서'?'비단/경문/책장':p.item):'—'];for(const value of vals){const td=document.createElement('td');td.textContent=value;tr.append(td);}body.append(tr);}out.hidden=false;}catch(e){message.textContent=e.message;out.hidden=false;}});
document.addEventListener('yyjh-save',refreshSave);
refreshSave();
})();
