/* Integrated field-drop and treasure views; the original read-only cores own all calculations. */
(function(root){'use strict';
const names=Object.freeze({30233:['남양도','불량배'],30234:['남양도','두목'],30824:['태안진','산적 두목'],30884:['고소','녹림 두목'],30764:['화산','흑의 악당 두목'],34114:['남령','우두머리'],32769:['천주','복면 대도'],32954:['청성산','두목'],32554:['대설산','설원 도적 두목'],41786:['설원','정예 패잔병'],51180:['차마고도','유랑 도적 두목'],32224:['십방집','사막 도적 두목'],32299:['새북','도망친 배신 승려'],35256:['제릉','거령 병용']});
const style=':host{display:block;min-width:0;max-width:100%;color:var(--text);font:inherit}:host([hidden]),[hidden]{display:none!important}*{box-sizing:border-box}section.panel{border:1px solid var(--border);border-radius:8px;background:var(--panel);padding:16px;min-width:0}h2{font-size:18px;margin:0 0 14px}h3{font-size:15px;margin:16px 0 8px}p{line-height:1.7;margin:9px 0;font-size:13px;overflow-wrap:anywhere}.note{color:var(--sub)}p:empty{display:none}form,.fields,.summary{display:grid;gap:12px;min-width:0}.fields{grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));align-items:end}.fields label{display:grid;gap:5px;color:var(--sub);font-size:13px;min-width:0}input,select,button{font:inherit;color:var(--text);min-width:0;max-width:100%;border:1px solid var(--border);border-radius:6px;padding:9px 11px;background:var(--paper);min-height:40px}input,select{width:100%}button{cursor:pointer;white-space:normal}button.primary{background:#805d2e;color:#fffdf7;font-weight:700;border-color:#805d2e}:host([data-theme=ink]) button.primary{background:var(--gold);color:var(--paper);border-color:var(--gold)}button:disabled{opacity:.55;cursor:not-allowed}button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--gold);outline-offset:2px}.results{display:grid;gap:7px;padding:0;list-style:none}.drop-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;border:1px solid var(--border);border-radius:7px;background:var(--paper);padding:10px;min-width:0}.round{color:var(--sub);font-size:12px}.drop-row strong{flex:1;min-width:0;overflow-wrap:anywhere}.quality{border:1px solid currentColor;border-radius:5px;padding:3px 8px;font-size:12px;font-weight:750}.grade-1{color:#545963;background:#e8eaed}.grade-2{color:#206b37;background:#e5f4e9}.grade-3{color:#1c589a;background:#e5efff}.grade-4{color:#7644a3;background:#f4e9ff}:host([data-theme=ink]) .grade-1{color:#e5e7eb;background:#414752}:host([data-theme=ink]) .grade-2{color:#92e2a2;background:#21472c}:host([data-theme=ink]) .grade-3{color:#9bc4ff;background:#243b60}:host([data-theme=ink]) .grade-4{color:#dab6ff;background:#49305f}.pages{display:flex;align-items:center;justify-content:space-between;gap:7px;flex-wrap:wrap;margin:12px 0}.pages span{font-size:12px;color:var(--sub)}.summary{grid-template-columns:repeat(3,minmax(0,1fr))}.summary>div{min-width:0;padding:10px;border:1px solid var(--border);border-radius:6px;background:var(--paper)}.summary span,.summary strong{display:block;overflow-wrap:anywhere}.summary span{font-size:12px;color:var(--sub)}.summary strong{font-size:14px;margin-top:4px}.region{margin:15px 0;border-top:1px solid var(--border)}table{width:100%;table-layout:fixed;border-collapse:collapse;font-size:12px}th,td{padding:8px 5px;border-bottom:1px solid var(--border);text-align:left;vertical-align:top;overflow-wrap:anywhere}th:first-child{width:12%}th{color:var(--sub)}@media(max-width:600px){section.panel{padding:10px}.summary{grid-template-columns:minmax(0,1fr)}.summary>div{display:flex;justify-content:space-between;gap:8px;align-items:center}.summary strong{margin:0;text-align:right}.fields{grid-template-columns:minmax(0,1fr)}.drop-row strong{flex:1 1 42%}table,tbody{display:block;width:100%}thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border:1px solid var(--border);border-radius:6px;padding:7px;margin:6px 0}td{display:block;border:0;padding:4px}td:first-child,td:last-child{grid-column:1/-1}td::before{content:attr(data-label);display:block;font-size:11px;color:var(--sub)}}@media(max-width:760px){section.panel{padding:9px}h2{margin:0 0 8px}form,.fields{gap:7px}input,select{font-size:16px;min-height:44px}.drop-row{padding:7px;gap:5px}.pages button{min-height:44px}p{margin:5px 0;line-height:1.5}}';
const el=(tag,text,cls)=>{const x=document.createElement(tag);if(text!=null)x.textContent=text;if(cls)x.className=cls;return x;};
function shell(markup){const node=el('section',null,'native-drop-host');const shadow=node.attachShadow({mode:'open'});shadow.innerHTML='<style>'+style+'</style>'+markup;return {node,shadow,$:id=>shadow.getElementById(id)};}
function createWild(){
 const {node,$}=shell('<section class="panel"><h2>필드 드랍</h2><form id="wildForm"><div class="fields"><label>사냥 대상<select id="wildTarget"></select></label><label><span id="wildPadLabel">선행 사냥 횟수</span><input id="wildPad" type="number" min="0" max="2000" value="0" required></label><label><span id="wildCountLabel">예측 횟수</span><input id="wildCount" type="number" min="1" max="2000" value="30" required></label></div><details id="wildTiming" hidden><summary>옵션 판정 시간</summary><div class="fields"><label>첫 사냥 판정 시각(중국 표준시)<input id="wildTime" type="datetime-local" step="1"></label><label>사냥 간격(초)<input id="wildInterval" type="number" min="1" max="86400" value="30"></label></div><p class="note">일부 저레벨 장비의 옵션 판정에만 사용합니다.</p></details><p id="wildHint" class="note" role="status"></p><button class="primary" id="wildRun" type="submit" disabled>드랍 예측</button></form><p id="wildStatus" role="status"></p><ol id="wildResults" class="results"></ol><div class="pages" id="wildPages" hidden><button id="wildPrev" type="button">이전</button><span id="wildPageText"></span><button id="wildNext" type="button">다음</button></div></section>');
 const targets=root.SBJWildCatalog,engine=root.SBJWildDrop,tomb=root.SBJTombDrop;
 const picker=$('wildTarget'),equipment=root.EQUIP_DATA?.equipment||{},pageSize=100;
 let archive=null,prepared=null,input=null,version=-1,shown=[],page=0;
 const open=target=>target.kind==='tomb'?tomb.openPrepared(prepared):engine.openPrepared(prepared,target);
 const ready=(target,s)=>target.kind==='tomb'?tomb.ready(s):engine.usable(s.seed)&&(!target.encounter||engine.usable(s.encounterSeed)&&Number.isFinite(s.encounterScore)&&Number.isFinite(s.encounterBoost));
 const current=()=>targets[Number(picker.value)]||targets[0];
 function reset(){shown=[];page=0;$('wildResults').replaceChildren();$('wildStatus').textContent='';$('wildPages').hidden=true;}
 function configure(){
  reset();const target=current(),story=target.kind==='story'&&!target.encounter,timed=false;
  input=open(target);const valid=!!archive&&ready(target,input);
  $('wildPadLabel').textContent=story?'선행 특수몹 보상 호출':'선행 사냥 횟수';
  $('wildCountLabel').textContent=story?'특수몹 보상 예측 횟수':target.encounter?'일반 사냥 횟수':'예측 횟수';
  $('wildTiming').hidden=!timed;$('wildTime').disabled=$('wildInterval').disabled=!timed;
  $('wildRun').disabled=!valid;
  $('wildHint').textContent=!archive?'세이브를 불러오세요.':!valid?'지역 예측 정보 없음. 사냥 후 최신 세이브를 불러오세요.':target.kind==='tomb'?'제릉 거령 병용 · 90급 장비':story?'회차는 특수몹 보상 호출 기준(일반 사냥 횟수 아님).':target.encounter?'일반 사냥 기준 · 특수몹 등장 및 장비 드랍':'';
 }
 function refresh(){const previous=picker.value;picker.replaceChildren();let first=null,previousAvailable=false,previousExists=false;targets.forEach((target,i)=>{
  const available=!!archive&&ready(target,open(target));if(available&&first===null)first=i;
  if(String(i)===previous){previousAvailable=available;previousExists=true;}
  const n=names[target.npcId]||['지역 미확인','몬스터'];picker.add(new Option(n.join(' · ')+(available?'':' · '+(archive?'예측 정보 없음':'세이브 필요')),String(i)));
 });picker.value=previousAvailable?previous:first!==null?String(first):previousExists?previous:'0';configure();}
 function paint(){
  const count=shown.length,pages=Math.max(1,Math.ceil(count/pageSize));page=Math.min(Math.max(page,0),pages-1);
  const target=current(),label=target.kind==='story'&&!target.encounter?'회 호출':'회 사냥',qualities=['','백색','녹색','청색','자색'];
  const rows=shown.slice(page*pageSize,(page+1)*pageSize).map(row=>{const item=el('li',null,'drop-row');item.append(el('span',String(row.serial)+label,'round'),el('strong',equipment[row.itemId]?.koName||'장비 '+row.itemId),el('span',qualities[row.color],'quality grade-'+row.color));return item;});
  $('wildResults').replaceChildren(...(rows.length?rows:[el('li','장비 드랍 없음','note')]));
  $('wildPages').hidden=pages<=1;$('wildPrev').disabled=page===0;$('wildNext').disabled=page>=pages-1;$('wildPageText').textContent=(page+1)+' / '+pages+' 페이지 · '+count+'개';
 }
 $('wildTime').value=new Date(Date.now()+28800000).toISOString().slice(0,19);picker.onchange=configure;
 for(const id of ['wildPad','wildCount','wildTime','wildInterval'])$(id).oninput=reset;
 $('wildPrev').onclick=()=>{page--;paint()};$('wildNext').onclick=()=>{page++;paint()};
 $('wildForm').onsubmit=e=>{e.preventDefault();reset();if(!archive)return;const target=current(),pad=Number($('wildPad').value),count=Number($('wildCount').value),interval=Number($('wildInterval').value),time=Math.floor(Date.parse($('wildTime').value+'+08:00')/1000);
  if(!Number.isInteger(pad)||pad<0||!Number.isInteger(count)||count<1||pad+count>2000){$('wildStatus').textContent='선행 사냥과 예측 횟수의 합계는 최대 2000회입니다.';return;}
  try{
   const rows=target.kind==='tomb'?tomb.predict(input,{pad,count,order:'verified',equipment,includeAffixes:false}):engine.predict(input,target,{pad,count,interval,bait:'normal',time,includeAffixes:false},equipment);
   let played=0,spawns=0;shown=[];for(const row of rows){if(row.padding)continue;played++;if(row.spawn)spawns++;if(row.itemId&&Number(row.color)>=1&&Number(row.color)<=4)shown.push({serial:row.serial,itemId:row.itemId,color:row.color});}
   $('wildStatus').textContent=target.encounter?played+'회 일반 사냥 · 특수몹 '+spawns+'회 · 장비 '+shown.length+'개':target.kind==='story'?'특수몹 보상 함수 '+played+'회 호출 · 장비 '+shown.length+'개':played+'회 사냥 · 장비 '+shown.length+'개';paint();
  }catch(error){$('wildStatus').textContent=String(error?.message||'드랍 계산 오류');}
 };
 refresh();
 return {node,apply(data,nextVersion,theme){node.dataset.theme=theme==='ink'?'ink':'paper';if(version===nextVersion)return;version=nextVersion;archive=data||null;prepared=engine.prepare(archive);refresh();},dispose(){archive=null;prepared=null;input=null;reset();node.remove();}};
}
const treasureSeedKeys=['rollenemy_mobei','rollenemy_sfj','rollenemy_tomb','battle_cbt_Adventure'];
const treasureFlagKeys=['treasure_hunting_cbt','advbox_mode','day_cbt_out','normal_Adventure03','eat_2659','rollenemy_mobei2','rollenemy_sfj2','rollenemy_tomb2','hawk_out','plq_sfj','cbs_xiong','cbs_bz_cs','get_reward_byj'];
const treasureBranchKeys=['cl_dragonspear','sfj_byjpre','cl_plq','cbs_bz','gyq_hx'];
const pick=(data,keys)=>Object.fromEntries(keys.filter(k=>data&&Object.hasOwn(data,k)).map(k=>[k,data[k]]));
function projectTreasure(raw){
 const flags=raw.globalVariable??raw.GlobalVariable;
 const globalVariable=Array.isArray(flags)?flags.filter(x=>treasureFlagKeys.includes(x?.Key??x?.key)):pick(flags,treasureFlagKeys);
 return {MainRole:{Level:raw.MainRole?.Level},Rnds:{Sds:pick(raw.Rnds?.Sds,treasureSeedKeys)},globalVariable,Branch:pick(raw.Branch,treasureBranchKeys),RealTime:raw.RealTime};
}
function createTreasure(){
 const {node,$}=shell('<section class="panel"><h2>보물지도</h2><div class="summary" aria-live="polite"><div><span>보물찾기 상태</span><strong id="treasureState">세이브 불러오기</strong></div><div><span>보물 종류</span><strong id="treasureType">—</strong></div><div><span>오늘 생성 판정</span><strong id="treasureChecks">—</strong></div></div><p id="treasureStateDetail" class="note"></p><p id="treasureTombGate" class="note"></p><form id="treasureForm"><div class="fields"><label>당일 추가 사냥 횟수<input id="treasureToday" type="number" min="0" max="10000" step="1" value="100" required></label><label>다음날부터 하루 사냥 횟수<input id="treasureDaily" type="number" min="1" max="10000" step="1" value="100" required></label></div><p class="note">60일 연속 예측 · 지역별 단독 사냥 · 단서 획득 당일 보물찾기 완료 가정. 신규 생성 판정은 하루 10회(05시 초기화), 특수몹 판정은 이후에도 계속됩니다. 곰·호랑이 및 다른 지역 혼합 사냥은 결과에 영향을 줄 수 있습니다.</p><p id="treasureHint" class="note"></p><button type="submit" id="treasureRun" class="primary" disabled>계산</button></form><section id="treasureOutput" hidden><p id="treasureResult" role="status"></p><div id="treasureResults"></div></section></section>');
 let state=null,version=-1,worker=null,request=0;
 const release=()=>{const previous=worker;worker=null;if(previous){previous.onmessage=previous.onerror=previous.onmessageerror=null;previous.terminate();}$('treasureRun').disabled=!state;$('treasureRun').textContent='계산';};
 const cancel=()=>{request++;release();};
 function clear(){cancel();$('treasureOutput').hidden=true;$('treasureResults').replaceChildren();$('treasureResult').textContent='';}
 function refresh(data){
  state=null;clear();$('treasureState').textContent='세이브 불러오기';$('treasureType').textContent='—';$('treasureChecks').textContent='—';$('treasureStateDetail').textContent='';$('treasureTombGate').textContent='';
  if(!data){$('treasureHint').textContent='세이브를 불러오세요.';return;}
  try{const info=root.SBJTreasureV7.inspect(data);state=projectTreasure(data);
   $('treasureState').textContent=info.status+' · '+info.label;$('treasureType').textContent=info.mode==null?'미확인':info.mode+' · '+info.modeLabel;$('treasureChecks').textContent=info.checked+' / 10회';$('treasureStateDetail').textContent=info.detail;$('treasureTombGate').textContent=info.tombGate;
   const now=new Date(Date.now()+4*3600000).toISOString().slice(0,10);$('treasureHint').textContent=info.base&&info.base===now?'':'최신 세이브를 사용하세요. 저장 이후 사냥·갱신은 반영되지 않습니다.';
  }catch(e){$('treasureHint').textContent=String(e?.message||'세이브를 확인하세요.');}
  $('treasureRun').disabled=!state;
 }
 const point=p=>p?(p.date||(p.day===0?'당일':p.day+'일 후'))+' · '+p.round+'회차':'이미 생성';
 function renderRegion(name,p){
  const section=el('section',null,'region');section.append(el('h3',name));
  if(name==='제릉'){section.append(el('strong','서버 제한으로 미개방 상태'),el('p','신규 유지 생성 예측은 비활성화했습니다. 기존 상태 5의 유지 지급만 별도 계산합니다.','note'));}
  if(p.rows.length){const labels=['순서','예상 생성','예상 지급','단서'],table=el('table'),head=el('thead'),hr=el('tr'),body=el('tbody');for(const label of labels)hr.append(el('th',label));head.append(hr);for(const [i,x] of p.rows.entries()){const row=el('tr');[i+1,point(x.generation),x.payout?point(x.payout):'기간 내 미지급',x.item||'일반 보물 단서'].forEach((value,j)=>{const td=el('td',String(value));td.dataset.label=labels[j];row.append(td);});body.append(row);}table.append(head,body);section.append(table);}
  if(p.note)section.append(el('p',p.note,'note'));$('treasureResults').append(section);
 }
 $('treasureForm').onsubmit=e=>{
  e.preventDefault();clear();if(!state)return;const id=++request;
  $('treasureOutput').hidden=false;$('treasureRun').disabled=true;$('treasureRun').textContent='계산 중…';$('treasureResult').textContent='60일 예측을 계산하고 있습니다.';
  let current=null;
  const active=()=>id===request&&worker===current;
  const finish=()=>{if(active())release();};
  const fail=message=>{if(!active())return;$('treasureResults').replaceChildren();$('treasureResult').textContent=message;finish();};
  try{
   current=new Worker(new URL('./engine/treasure-native-worker.js?rev=1',document.baseURI));worker=current;
   current.onmessage=e=>{if(!active()||e.data?.id!==id)return;try{
    if(e.data.error)throw Error(e.data.error);
    const r=e.data.result;if(!r||!r.results||typeof r.results!=='object')throw Error('보물지도 계산 결과 형식 오류');
    $('treasureResult').textContent='당일 추가 '+r.today+'회 · 이후 하루 '+r.daily+'회 · 60일 예측';for(const [name,p] of Object.entries(r.results))renderRegion(name,p);
   }catch(error){fail(String(error?.message||'계산 오류'));}finally{finish();}};
   current.onerror=()=>fail('보물지도 계산 엔진을 불러오지 못했습니다.');
   current.onmessageerror=()=>fail('보물지도 계산 결과를 읽지 못했습니다.');
   current.postMessage({id,save:state,today:Number($('treasureToday').value),daily:Number($('treasureDaily').value)});
  }catch{fail('보물지도 계산을 시작하지 못했습니다.');}
 };
 for(const id of ['treasureToday','treasureDaily'])$(id).oninput=clear;
 refresh(null);
 return {node,apply(data,nextVersion,theme){node.dataset.theme=theme==='ink'?'ink':'paper';if(version===nextVersion)return;version=nextVersion;refresh(data);},dispose(){state=null;clear();node.remove();}};
}
root.NangmanNativeDrop=Object.freeze({createWild,createTreasure});
})(window);
