/* Korean treasure forecast UI; v7 original-based model. */
(function(){
'use strict';
const $=id=>document.getElementById(id),engine=window.SBJTreasureV7,form=$('treasureForm'),out=$('treasureOutput'),body=$('treasureResults'),message=$('treasureResult');
let save=null;
function clear(){out.hidden=true;body.replaceChildren();message.textContent='';}
function refreshSave(){clear();save=null;const hint=$('treasureHint');try{const raw=window.loadShareStore?.()?.data;if(!raw){hint.textContent='세이브를 불러오세요.';return;}const info=engine.loadSave(raw);save=raw;const now=new Date(Date.now()+4*3600000).toISOString().slice(0,10);hint.textContent=info.base&&info.base===now?'':'최신 세이브를 사용하세요. 저장 이후 사냥·갱신은 반영되지 않습니다.';}catch(_){hint.textContent='세이브 파일을 확인하세요.';}finally{hint.hidden=!hint.textContent;$('treasureRun').disabled=!save;}}
// Fixed schedule: finish the saved day's remaining ordinary checks, then ten hunts daily.
function planFor(state){
  const today=state.status===0?Math.max(0,10-state.checked):state.status===2?10:0;
  const route=n=>n?[{region:'target',repeat:n}]:[];
  return {today:route(today),daily:route(10),days:365};
}
form.addEventListener('submit',event=>{
  event.preventDefault();clear();if(!save)return;
  try{
    const {state}=engine.loadSave(save);
    const r=engine.forecast(save,planFor(state));
    for(const [name,p] of Object.entries(r.results)){
      const tr=document.createElement('tr'),ok=p.day_offset!==undefined;
      tr.classList.toggle('treasure-hit',ok);
      const date=ok?(p.date||(p.day_offset===0?'당일':p.day_offset+'일 후')):p.result;
      const round=ok?p.target_daily_hunt+'회차':'—';
      for(const value of [name,date,round]){const td=document.createElement('td');td.textContent=value;tr.append(td);}
      body.append(tr);
    }
    out.hidden=false;
  }catch(e){message.textContent=e.message;out.hidden=false;}
});
document.addEventListener('yyjh-save',refreshSave);
refreshSave();
})();
