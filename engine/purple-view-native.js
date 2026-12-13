/* Native purple drop view: only the selected target and ordinal page are rendered. */
import {createPurpleForecast} from './purple-forecast-native.js?rev=20261212-compact-route';
import {forecastGateEquipment} from './dungeon-test.js?rev=20261212-gate-projection';
const gates=['연왕부','창옥','벽유교','유씨별원'],fields=['제릉','새북','십방집'],places=[...gates,...fields];
const colors=['백색','녹색','청색','자색'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pct=new Set(['def_ign','unarmed_add','sword_add','blade_add','stick_add','dmg_off','dmg_ref','blood','po_parry','po_dodge','atk_extend','xx_prob','xx_crit']);
function format(key,v){if(!Number.isFinite(v))return String(v);if(pct.has(String(key))||v<1)return Number((Math.floor(v*1000+.001)/10).toFixed(1))+'%';return v.toLocaleString('ko-KR',{maximumFractionDigits:4});}
// Group only dated gate events into days. Field events have no calendar
// schedule; do not infer dates from total hunt counts.
function forecastTimeline(model,gateNames,fieldNames){
 const days=Array.from({length:model.days},(_,i)=>({day:i+1,places:[]}));
 const gatesByDay=days.map(()=>new Map()),fieldsByPlace=new Map(),gateSet=new Set(gateNames),fieldSet=new Set(fieldNames);
 for(const e of model.all){
  const bucket=e.kind==='gate'&&gateSet.has(e.place)&&Number.isInteger(e.day)?gatesByDay[e.day-1]:
   e.kind==='field'&&fieldSet.has(e.place)?fieldsByPlace:null;
  if(!bucket)continue;
  if(!bucket.has(e.place))bucket.set(e.place,[]);
  bucket.get(e.place).push(e);
 }
 for(const d of days)for(const place of gateNames){
  const rows=gatesByDay[d.day-1].get(place);
  if(rows?.length)d.places.push({place,rows:rows.sort((a,b)=>a.dayTurn-b.dayTurn||a._seq-b._seq)});
 }
 const fields=[];
 for(const place of fieldNames){
  const rows=fieldsByPlace.get(place);
  if(rows?.length)fields.push({place,rows:rows.sort((a,b)=>a.turn-b.turn||a._seq-b._seq)});
 }
 return {days,fields};
}
// Cache only the current target's last four route pages. The model and
// save identity are checked by the caller; no persistent storage is used.
function createRoutePageReader(engine,target,items,min,pageSize){
 const pages=new Map();
 return ordinal=>{
  const start=min+Math.floor((ordinal-min)/pageSize)*pageSize;
  if(!Number.isInteger(ordinal)||ordinal<min||ordinal>items.length)return null;
  let batch=pages.get(start);
  if(!batch)batch=engine.planPage(target,start,Math.min(items.length,start+pageSize-1),items,true);
  pages.delete(start);pages.set(start,batch);
  while(pages.size>4)pages.delete(pages.keys().next().value);
  return batch.get(ordinal)||null;
 };
}
// Retain one 100-row display page plus a small neighbor margin, so returning
// from equipment detail does not recompute an already-rendered list.
// Use the same bounded prediction snapshot for list cards and detail navigation.
// A route can be feasible while its item-specific Eds/options are unavailable.
function createPurpleDetailReader(engine,equipmentData,target,readRoute,min,max){
 const cache=new Map();
 return ordinal=>{
  if(!Number.isInteger(ordinal)||ordinal<min)return null;
  if(cache.has(ordinal)){const hit=cache.get(ordinal);cache.delete(ordinal);cache.set(ordinal,hit);return hit;}
  const route=readRoute(ordinal);
  let seed=null,op=null,item=null,error=null;
  if(route?.ok){
   try{seed=engine.eds(target.id,ordinal);if(seed)op=engine.options(target.id,seed.value);}
   catch(e){error=String(e?.message||e);}
   const c=equipmentData?.equipment?.[String(target.id)];
   const exts=(Array.isArray(op?.slots)?op.slots:[]).slice(0,3).map(x=>({prop:x?.key,value:x?.value==null||x.value===''?NaN:Number(x.value)}));
   if(!error&&ordinal<=max&&seed&&Number.isSafeInteger(seed.cz)&&seed.cz>0&&Number.isSafeInteger(seed.mj)&&seed.mj>0&&c&&exts.length===3&&exts.every(x=>x.prop&&Number.isFinite(x.value))){
    item={id:target.id,only_id:990900000+target.id*100+ordinal,name:engine.itemName(target.id),need_lv:Number(c.lv||90),typ:Number(c.type||0),color:4,level:0,lv_prop:0,S:op.equipmentS,MJSeed:seed.mj,CZSeed:seed.cz,XLLevel:0,XLNumber:0,base:{...(op?.base||{})},exts,specials:[],xilian_marks:[],_edsConditional:true,_edsStrengthKnown:Number.isSafeInteger(op.equipmentS)&&op.equipmentS>0,_edsPosition:ordinal};
   }
  }
  const result={route,seed,op,item,error};
  cache.set(ordinal,result);while(cache.size>128)cache.delete(cache.keys().next().value);
  return result;
 };
}
export function createPurpleView(equipmentData,onDetail){
 const node=document.createElement('section');node.className='native-purple-view';
 const shadow=node.attachShadow({mode:'open'}),engine=createPurpleForecast(equipmentData,forecastGateEquipment);
 shadow.innerHTML=`<style>
 :host{display:block;min-width:0;max-width:100%;color:var(--text);font:inherit;container-type:inline-size;container-name:purple}
 :host([hidden]),[hidden]{display:none!important}*{box-sizing:border-box}
 .panel{border:1px solid var(--border);border-radius:9px;background:var(--panel);padding:14px;margin:0 0 12px;min-width:0}
 h2,h3{margin:0 0 10px;font-size:16px}h3{font-size:14px}p{font-size:13px;line-height:1.6;margin:6px 0}.muted,small{color:var(--sub)}
 .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:8px 0 12px}
 label{display:grid;gap:5px;font-size:13px;min-width:0}
 button,input,select{font:inherit;color:var(--text);background:var(--paper);border:1px solid var(--border);border-radius:7px;min-height:40px;padding:7px;max-width:100%;min-width:0}
 input,select{width:100%}button{cursor:pointer;white-space:normal}button:disabled{opacity:.5;cursor:not-allowed}
 .primary{background:#805d2e;color:#fffdf7;font-weight:700;border-color:#805d2e}:host-context(html[data-theme=ink]) .primary{background:var(--gold);color:var(--paper);border-color:var(--gold)}
 .actions,.pager,.summary{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:10px}
 .summary{grid-template-columns:repeat(4,minmax(0,1fr))}.summary>div{background:var(--paper);border:1px solid var(--border);border-radius:6px;padding:8px;min-width:0}.summary b{display:block;font-size:17px}
 details{border-top:1px solid var(--border);padding-top:10px;margin-top:10px}summary{cursor:pointer;font-size:13px;font-weight:650}
 table{width:100%;table-layout:fixed;border-collapse:collapse;margin-top:8px;font-size:12px}td,th{padding:7px 3px;border-bottom:1px solid var(--border);text-align:center;overflow-wrap:anywhere}th:first-child{text-align:left;width:31%}
 .purple{color:#7644a3;font-weight:700}:host-context(html[data-theme=ink]) .purple{color:#d4a8f1}.groups{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:7px}
 .groups button{text-align:left}.groups button.active{border-color:var(--gold);box-shadow:inset 0 0 0 1px var(--gold)}.groups small{display:block;font-size:12px}
 .route{border:1px solid var(--border);border-radius:8px;padding:10px;margin:8px 0;background:var(--paper);overflow-wrap:anywhere}.route h3{margin:0 0 6px}.route button{width:100%;margin-top:6px}.unavailable{opacity:.78}.pager{grid-template-columns:minmax(0,1fr) minmax(0,1.4fr) minmax(0,1fr);align-items:center;text-align:center;font-size:12px}
 .timeline-day{border:1px solid var(--border);border-radius:7px;padding:10px;margin:7px 0;background:var(--paper)}.timeline-day summary{font-size:14px;overflow-wrap:anywhere}.timeline-place{margin:12px 0 4px}.timeline-place table{margin-top:4px}.timeline-place th:first-child{width:22%}.timeline-place td{text-align:left}.timeline-place .grade1{color:var(--text)}.timeline-place .grade2{color:#206b37}.timeline-place .grade3{color:#1c589a}:host-context(html[data-theme=ink]) .timeline-place .grade2{color:#9ad49d}:host-context(html[data-theme=ink]) .timeline-place .grade3{color:#9fcaff}.timeline-place .grade4{color:#7644a3;font-weight:700}:host-context(html[data-theme=ink]) .timeline-place .grade4{color:#d4a8f1}.timeline-pager{display:grid;grid-template-columns:1fr 1fr 1fr;align-items:center;gap:6px;text-align:center;margin-top:6px;font-size:12px}.timeline-pager button{min-height:40px}
 @container purple (max-width:550px){.panel{padding:8px;margin-bottom:8px}.summary{grid-template-columns:repeat(2,minmax(0,1fr))}.groups{grid-template-columns:repeat(2,minmax(0,1fr))}input,select{font-size:16px;min-height:44px}button{min-height:42px}.grid{gap:7px}.summary b{font-size:16px}.route{padding:7px}.timeline-day{padding:7px}.timeline-day summary{min-height:40px;display:flex;align-items:center}.timeline-place{margin:8px 0 4px}p:empty{display:none}}
 </style>
 <section class="panel"><h2>예측 조건</h2><p class="muted">장비 옵션은 실제 획득 전 예상값입니다.</p>
 <h3>관문 · 하루 진행 횟수</h3><div id="gateInputs" class="grid"></div><p id="gateTotal" class="muted"></p>
 <h3>필드 · 총 사냥 횟수</h3><div id="fieldInputs" class="grid"></div><div class="actions"><button id="run" type="button" class="primary">드랍 예측</button><button id="reset" type="button">횟수 초기화</button></div><p id="status" role="status" aria-live="polite"></p></section>
 <section class="panel" id="results" hidden><h2>예측 결과</h2><div id="summary" class="summary"></div><details id="countDetails"><summary>예측 장비 전체 수량</summary><div id="countTable"></div></details><details id="notes" hidden><summary>예측 참고사항</summary><p id="warnings" class="muted"></p></details></section>
 <section class="panel" id="timelinePanel" hidden><h2>일차별 드랍 목록</h2><div id="timeline"></div></section>
 <section class="panel" id="groupsPanel" hidden><h2>자색 장비 선택</h2><div id="groups" class="groups"></div></section>
 <section class="panel" id="routesPanel" hidden><h2 id="targetTitle"></h2><label>예상 획득처<select id="target"></select></label><p class="muted" id="targetMeta"></p><div id="routes"></div><div class="pager"><button id="prev" type="button">이전</button><span id="pageInfo"></span><button id="next" type="button">다음</button></div></section>`;
 const $=id=>shadow.getElementById(id),cfg=Object.fromEntries(places.map(g=>[g,0]));let days=1,saveRef=null,model=null,groupId=null,targetIndex=0,page=1,disposed=false,routeReader=null,countRenderedModel=null,detailReturn=null;const pageSize=100;
 function gateTotal(){return gates.reduce((sum,g)=>sum+cfg[g],0);}
 function invalidatePlan(){clearResult();if(saveRef)$('status').textContent='횟수가 변경되었습니다. 드랍 예측을 다시 실행하세요.';}
 function renderInputs(){
  $('gateInputs').innerHTML=gates.map(g=>`<label>${g}<select data-gate="${g}">${[0,1,2,3].map(n=>`<option value="${n}" ${cfg[g]===n?'selected':''}>${n}회</option>`).join('')}</select></label>`).join('')+`<label>반복 일수<select id="days">${Array.from({length:7},(_,i)=>i+1).map(n=>`<option value="${n}" ${n===days?'selected':''}>${n}일</option>`).join('')}</select></label>`;
  $('fieldInputs').innerHTML=fields.map(g=>`<label>${g}<input type="number" inputmode="numeric" data-field="${g}" min="0" max="2000" value="${cfg[g]}"></label>`).join('');
  function refresh(){const total=gateTotal();$('gateTotal').textContent='하루 '+total+' / 6회 · 총 '+(total*days)+'회';for(const el of shadow.querySelectorAll('[data-gate]')){const g=el.dataset.gate;for(const op of el.options)op.disabled=Number(op.value)>Math.min(3,6-(total-cfg[g]));el.value=String(cfg[g]);}}
  for(const el of shadow.querySelectorAll('[data-gate]'))el.onchange=()=>{const n=Number(el.value),g=el.dataset.gate;if(Number.isInteger(n)&&n>=0&&n<=3&&gateTotal()-cfg[g]+n<=6&&cfg[g]!==n){cfg[g]=n;invalidatePlan();}refresh();};
  for(const el of shadow.querySelectorAll('[data-field]')){const change=()=>{const g=el.dataset.field,n=Math.max(0,Math.min(2000,Math.floor(Number(el.value)||0)));if(cfg[g]!==n){cfg[g]=n;invalidatePlan();}};el.oninput=change;el.onchange=()=>{change();el.value=String(cfg[el.dataset.field]);};}
  $('days').onchange=e=>{const n=Number(e.target.value);if(n!==days){days=n;invalidatePlan();}refresh()};refresh();
 }
 function clearResult(){detailReturn=null;routeReader=null;countRenderedModel=null;model=null;groupId=null;targetIndex=0;page=1;for(const id of ['results','timelinePanel','groupsPanel','routesPanel'])$(id).hidden=true;for(const id of ['summary','timeline','groups','routes','countTable'])$(id).replaceChildren();}
 function renderCounts(){
  if(!model||!$('countDetails').open||countRenderedModel===model)return;
  const by=new Map(),totals=[0,0,0,0];for(const e of model.all){if(!by.has(e.id))by.set(e.id,[0,0,0,0]);by.get(e.id)[e.grade-1]++;totals[e.grade-1]++;}
  $('countTable').innerHTML='<table><thead><tr><th>장비</th>'+colors.map(x=>'<th>'+x+'</th>').join('')+'<th>합계</th></tr></thead><tbody>'+[...by].sort((a,b)=>a[0]-b[0]).map(([id,a])=>'<tr><th>'+esc(engine.itemName(id))+'</th>'+a.map((n,i)=>'<td class="'+(i===3?'purple':'')+'">'+(n||'—')+'</td>').join('')+'<td>'+a.reduce((x,y)=>x+y,0)+'</td></tr>').join('')+'</tbody><tfoot><tr><th>합계</th>'+colors.map((_,i)=>'<td>'+totals[i]+'</td>').join('')+'<td>'+model.all.length+'</td></tr></tfoot></table>';
  countRenderedModel=model;
 }
 function renderTimeline(){
  if(!model)return;
  const data=forecastTimeline(model,gates,fields),host=$('timeline');
  host.replaceChildren();
  const snapshot=model,el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=String(text);return n};
  function section(title,groups){
   const details=el('details','timeline-day'),all=groups.flatMap(g=>g.rows),purple=all.filter(x=>x.grade===4).length;
   details.append(el('summary','',title+' · '+all.length+'개 · 자색 '+purple+'개'));
   const body=el('div','');details.append(body);host.append(details);
   details.addEventListener('toggle',()=>{
    if(!details.open||model!==snapshot||body.childNodes.length)return;
    if(!groups.length){body.append(el('p','muted','예상 장비 드랍 없음'));return;}
    for(const g of groups){
     const block=el('section','timeline-place');block.append(el('h3','',g.place));
     const table=el('table',''),head=el('thead',''),tr=el('tr','');
     for(const title of ['회차','장비','등급'])tr.append(el('th','',title));
     head.append(tr);table.append(head);const tbody=el('tbody','');table.append(tbody);block.append(table);
     const nav=el('div','timeline-pager'),prev=el('button','','이전'),info=el('span',''),next=el('button','','다음');prev.type=next.type='button';nav.append(prev,info,next);block.append(nav);
     const size=100,pages=Math.max(1,Math.ceil(g.rows.length/size));let page=0;
     function paint(){
      if(model!==snapshot)return;
      tbody.replaceChildren();
      for(const e of g.rows.slice(page*size,(page+1)*size)){
       const row=el('tr',''),name=el('td','');
       row.append(el('td','',e.kind==='gate'?e.dayTurn:e.turn));
       if(e.grade===4&&model.groups.has(e.id)){
        const button=el('button','grade4',engine.itemName(e.id));button.type='button';button.style.cssText='min-height:36px;padding:4px;width:100%;text-align:left';
        button.onclick=()=>{if(model!==snapshot)return;const index=model.groups.get(e.id).indexOf(e);if(index<0)return;selectGroup(e.id,index);$('routesPanel').scrollIntoView({block:'start'});};
        name.append(button);
       }else name.textContent=engine.itemName(e.id);
       if(e.boss)name.append(el('small','muted',' · '+e.boss));
       row.append(name,el('td','grade'+e.grade,colors[e.grade-1]||'미확인'));tbody.append(row);
      }
      info.textContent=(page+1)+' / '+pages;prev.disabled=page===0;next.disabled=page>=pages-1;nav.hidden=pages<=1;
     }
     prev.onclick=()=>{page=Math.max(0,page-1);paint()};next.onclick=()=>{page=Math.min(pages-1,page+1);paint()};paint();body.append(block);
    }
   });
  }
  const gateSelected=gateTotal()>0;
  if(gateSelected)for(const d of data.days)section(d.day+'일차 관문',d.places);
  if(fields.some(g=>cfg[g]>0)){
   host.append(el('p','muted','필드 사냥은 총 회차 기준이며 날짜는 지정되지 않습니다.'));
   section('필드 누적 사냥',data.fields);
  }
  $('timelinePanel').hidden=!gateSelected&&!fields.some(g=>cfg[g]>0);
 }
 function selectGroup(id,index=0){detailReturn=null;groupId=id;targetIndex=index;page=1;renderGroups();renderTargets();}
 function renderGroups(){
  $('groupsPanel').hidden=!model.groups.size;
  $('groups').innerHTML=[...model.groups].map(([id,targets])=>`<button type="button" class="${id===groupId?'active':''}" data-group="${id}" aria-pressed="${id===groupId}"><b>${esc(engine.itemName(id))}</b><small>자색 ${targets.length}개 · 동일 ID ${model.allById.get(id).length}개</small></button>`).join('');
  for(const b of shadow.querySelectorAll('[data-group]'))b.onclick=()=>selectGroup(Number(b.dataset.group));
 }
 function renderTargets(){
  const targets=model?.groups.get(groupId);$('routesPanel').hidden=!targets?.length;if(!targets?.length)return;
  $('targetTitle').textContent=engine.itemName(groupId)+' · 획득 경로';
  $('target').innerHTML=targets.map((t,i)=>`<option value="${i}" ${i===targetIndex?'selected':''}>${esc(engine.placeRound(t))}${t.boss?' · '+esc(t.boss):''}</option>`).join('');
  $('target').onchange=e=>{detailReturn=null;targetIndex=Number(e.target.value);page=1;renderRoutes()};renderRoutes();
 }
 function renderRoutes(){
  const target=model?.groups.get(groupId)?.[targetIndex];if(!target)return;
  const items=model.allById.get(groupId);
  if(routeReader?.target!==target){
   let forced=0,extra=0;
   for(const e of items){if(e.place===target.place){if(e.turn<target.turn||(e.turn===target.turn&&e._seq<target._seq))forced++;}else if(!(target.kind==='gate'&&target.day&&e.kind==='gate'&&e.day>target.day))extra++;}
   const min=forced+1,max=Math.min(items.length,min+extra);
   const read=createRoutePageReader(engine,target,items,min,12);
   routeReader={target,min,max,read,detail:createPurpleDetailReader(engine,equipmentData,target,read,min,max)};
  }
  const {min,max,detail:readDetail}=routeReader;
  const total=Math.max(0,items.length-min+1),pages=Math.max(1,Math.ceil(total/pageSize));page=Math.max(1,Math.min(page,pages));
  const start=min+(page-1)*pageSize,end=Math.min(items.length,start+pageSize-1);
  $('targetMeta').textContent='동일 장비 '+items.length+'개 · '+min+'~'+items.length+'번째 획득';
  const cards=[];
  for(let k=start;k<=end;k++){
   const {route,op,item,error}=readDetail(k)||{};
   const slots=Array.isArray(op?.slots)?op.slots.filter(x=>x?.key&&x.value!=null&&x.value!==''&&Number.isFinite(Number(x.value))):[];
   const line=error?'옵션 예측 실패: '+esc(error):slots.length?slots.map(x=>'옵션 '+x.position+' '+esc(x.name)+' '+esc(format(x.key,Number(x.value)))).join(' · ')+(item?'':' · 상세 계산 불가'):'옵션 후보 계산 불가';
   cards.push(`<article class="route ${route?.ok?'':'unavailable'}"><h3>${k}번째 획득</h3><p>${esc(route?.ok?route.ops.join(model.days>1?' / ':' → '):(route?.why||'획득 경로 계산 불가'))}</p>${route?.ok?`<p class="muted">${line}</p><button type="button" data-ordinal="${k}" ${item?'':'disabled'}>장비 상세</button>`:''}</article>`);
  }
  $('routes').innerHTML=cards.join('');$('pageInfo').textContent=page+' / '+pages+' 페이지';$('prev').disabled=page<=1;$('next').disabled=page>=pages;
  // Navigation stays within the current forecast target, across all ordinal pages.
  const snapshot=model,sourceSave=saveRef;
  const valid=()=>!disposed&&model===snapshot&&saveRef===sourceSave&&model?.groups.get(groupId)?.[targetIndex]===target;
  function detailAt(ordinal){
   if(!valid()||!Number.isInteger(ordinal)||ordinal<min||ordinal>max)return null;
   return readDetail(ordinal)?.item||null;
  }
  function neighbor(ordinal,step){
   for(let k=ordinal+step;k>=min&&k<=max;k+=step)if(detailAt(k))return k;
   return null;
  }
  function openOrdinal(ordinal){
   if(!valid())return false;
   const item=detailAt(ordinal);
   if(!item){$('status').textContent='장비 옵션 예측 정보가 불완전합니다.';return false;}
   const previous=neighbor(ordinal,-1),next=neighbor(ordinal,1);
   const destPage=Math.floor((ordinal-min)/pageSize)+1;
   if(destPage!==page){page=destPage;renderRoutes();}
   detailReturn={snapshot,target,ordinal};
   onDetail?.(item,engine.placeRound(target),{ordinal,min,max,previous,next,move(step){
    if(!valid()||![-1,1].includes(step))return false;
    const dest=step<0?previous:next;return dest!=null&&openOrdinal(dest);
   }});
   return true;
  }
  for(const b of shadow.querySelectorAll('[data-ordinal]'))b.onclick=()=>openOrdinal(Number(b.dataset.ordinal));
 }
 function run(){
  clearResult();
  if(!saveRef){$('status').textContent='오늘의 사냥·관문 시작 전 최신 세이브를 불러오세요.';return;}
  try{model=engine.forecast(cfg,days);$('status').textContent='계산 완료';$('results').hidden=false;
   $('summary').innerHTML=[['관문',model.days+'일 · '+gateTotal()*days+'회'],['예측 장비',model.all.length+'개'],['자색',model.purple.length+'개'],['장비 종류',model.allById.size+'종']].map(([l,v])=>'<div><small>'+l+'</small><b>'+v+'</b></div>').join('');
   $('notes').hidden=!model.warnings.length;$('warnings').textContent=model.warnings.join(' · ');renderCounts();renderTimeline();
   if(model.groups.size){groupId=model.groups.keys().next().value;renderGroups();renderTargets();}else $('status').textContent='지정한 범위에 자색 장비가 예측되지 않았습니다.';
  }catch(error){clearResult();$('status').textContent='드랍 계산 실패: '+String(error?.message||error);}
 }
 $('run').onclick=run;$('reset').onclick=()=>{for(const g of places)cfg[g]=0;days=1;renderInputs();run();};$('countDetails').ontoggle=renderCounts;$('prev').onclick=()=>{page--;renderRoutes();};$('next').onclick=()=>{page++;renderRoutes();};
 renderInputs();run();
 function restoreListPosition(){
  const entry=detailReturn;detailReturn=null;
  if(!entry||disposed||model!==entry.snapshot||model?.groups.get(groupId)?.[targetIndex]!==entry.target)return false;
  const button=shadow.querySelector('[data-ordinal="'+entry.ordinal+'"]');
  if(!button?.isConnected||button.disabled)return false;
  button.scrollIntoView({block:'center',inline:'nearest'});return true;
 }
 let forecastDirty=false;
 return {node,restoreListPosition,apply(save,active=true){
  if(disposed)return;
  const next=save||null;
  if(next!==saveRef){saveRef=next;engine.setSave(saveRef);clearResult();forecastDirty=true;$('status').textContent=saveRef?'최신 세이브 적용 · 예측 대기':'오늘의 사냥·관문 시작 전 최신 세이브를 불러오세요.';}
  if(active&&forecastDirty){forecastDirty=false;run();}
 },dispose(){disposed=true;forecastDirty=false;engine.clear();saveRef=null;clearResult();node.remove();}};
}
