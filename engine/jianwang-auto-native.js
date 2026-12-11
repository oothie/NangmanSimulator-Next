/* Native UI; calculation uses the unchanged local JianwangAutoOptimizer and SequenceRules. */
let enginePromise=null;
function getEngine(){
 if(!enginePromise)enginePromise=(async()=>{
  await import('../vendor/sanbujin/shared/sequence_rules.js');
  await import('../vendor/sanbujin/shared/jianwang_auto_optimizer.js');
  const engine=globalThis.JianwangAutoOptimizer;
  if(!engine||!globalThis.SequenceRules)throw Error('검왕각 원본 계산 모듈을 읽지 못했습니다.');
  engine.setFirstSwordProvider(engine.redSeedFirstSwordProvider);
  return engine;
 })().catch(err=>{enginePromise=null;throw err;});
 return enginePromise;
}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>Number(v||0).toLocaleString('ko-KR');
const actionNames={grow:'성장',reforge:'재주조',shatter:'쇄검',ascend:'승련',build:'검배 생성'};
const propNames={atk_add:'공격',hit_add:'명중',def_add:'방어',hp_add:'기혈',speed_add:'속도',dodge_add:'회피',parry_add:'막기',def_ign:'관통',unarmed_add:'권법',sword_add:'검법',blade_add:'도법',stick_add:'창곤',hp_back:'기혈 회복',mp_back:'집기',mp_f:'진원',dmg_off:'피해면역',dmg_ref:'피해반사',blood:'흡혈',renxing:'인성',po_parry:'막기파기',po_dodge:'회피파기',atk_extend:'공격범위',xx_prob:'치명타 확률',xx_crit:'치명타 피해'};
export async function createJianwangAutoView(host,equipData){
 const engine=await getEngine();
 host.innerHTML="<div id=\"autoJianwangModePanel\" class=\"auto-mode-panel jianwang-auto-panel\" >\n                    <p class=\"jw-intro\">모의 계산만 진행하며 실제 세이브와 가방은 변경하지 않습니다.</p>\n\n                    <div class=\"jianwang-auto-config-grid\">\n                        <label>시작 검\n                            <select id=\"jwaStart\">\n                                <option value=\"\">세이브를 불러오면 표시됩니다</option>\n                            </select>\n                        </label>\n                        <label>90레벨 진파 경로\n                            <select id=\"jwaRoute\">\n                                <option value=\"\">선택하세요</option>\n                            </select>\n                        </label>\n                        <label>목표 옵션\n                            <select id=\"jwaProp\">\n                                <option value=\"\">먼저 진파 경로를 선택하세요.</option>\n                            </select>\n                        </label>\n                        <label>동일 옵션 목표\n                            <select id=\"jwaCount\">\n                                <option value=\"3\">동일 옵션 3개</option>\n                                <option value=\"4\" selected>동일 옵션 4개</option>\n                            </select>\n                        </label>\n                        <label>최대 신규 검 시뮬레이션 수\n                            <input type=\"number\" id=\"jwaMax\" min=\"1\" max=\"100000\" value=\"500\">\n                        </label>\n                    </div>\n\n                    <details class=\"jw-fold\"><summary>현재 검 단계별 진행 방식</summary><p id=\"autoJianwangStartHint\" class=\"equip-auto-help\">현재 검의 단계에 따라 진행합니다. 60~80레벨은 승급하고, 90레벨은 같은 경로라면 끝까지 재주조하며 다른 경로라면 바로 검을 파괴합니다. 100레벨은 바로 신병을 파괴합니다.</p></details>\n                    <div id=\"jwaStatus\" class=\"ai-selection-message\" aria-live=\"polite\"></div>\n                    <div class=\"ai-search-actions\">\n                        <button id=\"jwaRun\" class=\"btn btn-ai-predict\" type=\"button\">검왕각 자동 시뮬레이션 시작</button>\n                        <button id=\"jwaCancel\" class=\"btn btn-reset\" type=\"button\" hidden>계산 취소</button>\n                    </div>\n                    <div id=\"autoJianwangProgress\" class=\"ai-search-progress\" hidden aria-live=\"polite\">\n                        <div class=\"ai-progress-head\">\n                            <span id=\"autoJianwangProgressText\">계산 준비 중…</span>\n                            <b id=\"autoJianwangProgressPercent\">0%</b>\n                        </div>\n                        <div class=\"ai-progress-track\"><div id=\"autoJianwangProgressFill\" class=\"ai-progress-fill\"></div></div>\n                    </div>\n                    <div id=\"jwaResults\" class=\"ai-prediction-results jianwang-auto-results\" aria-live=\"polite\">\n                        <div class=\"ai-result-empty\">시작 검, 진파 경로, 목표 옵션과 동일 옵션 목표, 최대 시뮬레이션 횟수를 지정해 검색을 시작하세요.</div>\n                    </div>\n                </div>";
 const q=id=>host.querySelector('#'+id),start=q('jwaStart'),route=q('jwaRoute'),prop=q('jwaProp'),count=q('jwaCount'),max=q('jwaMax'),run=q('jwaRun'),stop=q('jwaCancel'),status=q('jwaStatus'),out=q('jwaResults');
 let save=null,epoch=0,busy=false,disposed=false,result=null,page=0;
 const name=id=>equipData.equipment?.[String(id)]?.name||'검왕각 장비';
 const propName=p=>propNames[p]||equipData.propNames?.[p]||'추가 옵션';
 const opts=xs=>xs.map(x=>'<option value="'+esc(x.value)+'">'+esc(x.label)+'</option>').join('');
 const formatValue=(p,v)=>{const n=Number(v);if(!Number.isFinite(n))return '—';return Math.abs(n)<1&&n!==0?(n*100).toFixed(2).replace(/\.?0+$/,'')+'%':String(n);};
 const ext=xs=>(xs||[]).map(x=>'<span class="jianwang-prop-token">'+esc(propName(x.prop))+' +'+esc(formatValue(x.prop,x.value))+'</span>').join(' ')||'없음';
 route.innerHTML=opts(engine.routeOptions(equipData).map(x=>({value:x.id,label:name(x.id)})));
 function updateProps(){const prev=prop.value;const ps=engine.targetPropertiesForRoute(equipData,Number(route.value));prop.innerHTML=opts(ps.map(p=>({value:p,label:propName(p)})));if(ps.includes(prev))prop.value=prev;}
 function progress(done,total,visible=true){const panel=q('autoJianwangProgress');panel.hidden=!visible;const pct=Math.min(100,Math.round(100*done/Math.max(1,total)));q('autoJianwangProgressPercent').textContent=pct+'%';q('autoJianwangProgressFill').style.width=pct+'%';q('autoJianwangProgressText').textContent=num(done)+' / '+num(total)+'개 검';}
 function lock(){for(const el of [start,route,prop,count,max])el.disabled=busy;run.disabled=busy||!save||!start.value||!prop.value;stop.hidden=!busy;}
 function cancel(){if(!busy)return;epoch++;busy=false;status.textContent='탐색 중단 · 완료되지 않은 결과는 표시하지 않습니다.';progress(0,1,false);lock();}
 function apply(next){if(disposed||next===save&&start.options.length)return;cancel();save=next;result=null;page=0;out.replaceChildren();const swords=next?engine.collectSwords(next,equipData):[];start.innerHTML=opts(swords.map(x=>({value:x.key,label:(x._source==='背包'?'가방':x._source||'보유 장비')+' · '+name(x.id)})));if(next&&!swords.length&&engine.extractRedSeed(next)>0)start.innerHTML=opts([{value:'__provider__',label:'가상 첫 검'}]);status.textContent=!next?'먼저 공통 세이브를 불러오세요.':!start.value?'보유 검 또는 첫 검 생성 데이터가 없습니다.':'조건을 선택하고 탐색하세요.';updateProps();lock();}
 route.onchange=()=>{updateProps();lock();};start.onchange=lock;
 const metric=(label,value)=>'<div><b>'+num(value)+'</b><span>'+esc(label)+'</span></div>';
 const materialName=id=>({2000:'청금석',2020:'운철',3024:'설은',3025:'자금',6516:'검심',6517:'검심',6518:'검배'}[id]||equipData.itemNames?.[id]||'재료 '+id);
 function resources(r){if(!r)return '';const keys=[...new Set([...Object.keys(r.spent||{}),...Object.keys(r.returned||{}),...Object.keys(r.netMaterials||{})])];return '<details class="jianwang-resources-wrap" open><summary><strong>재료 및 자원 순소모</strong></summary><div class="jianwang-auto-metrics">'+metric('공헌도',r.contribution)+metric('검의',r.swordIntent)+metric('진기',r.qi)+'</div><table class="preview-table"><thead><tr><th>재료</th><th>소모</th><th>반환</th><th>순소모</th></tr></thead><tbody>'+keys.map(id=>'<tr><td>'+esc(materialName(id))+'</td><td>'+num(r.spent?.[id])+'</td><td>'+num(r.returned?.[id])+'</td><td><strong>'+num(r.netMaterials?.[id]??((r.spent?.[id]||0)-(r.returned?.[id]||0)))+'</strong></td></tr>').join('')+'</tbody></table><p class="meta-text">반환분을 제외한 순소모량입니다. 사전 성장·재주조용 여유 재료는 별도 준비하세요.</p></details>';}
 const stepLabel=p=>p.type==='blank'?'쇄검 후 검배 생성':p.type==='reforge'?'재주조 '+num(p.reforgeAttempt)+'회':(p.fromId?name(p.fromId):'시작')+' → '+name(p.toId);
 function pathHtml(x){return '<ol class="jianwang-auto-path">'+(x.path?.length?x.path.map((p,k)=>'<li class="jianwang-auto-path-step"><div class="jianwang-auto-step-head"><b>'+num(k+1)+'. '+esc(stepLabel(p))+'</b><span>'+(p.kept?ext([p.kept])+' 보존':'유지 안 함')+'</span></div><div class="jianwang-auto-step-exts">'+ext(p.exts)+'</div></li>').join(''):'<li class="jianwang-auto-path-step">시작 상태에서 목표 달성 또는 상세 경로 없음</li>')+'</ol>';}
 let attachPromise=null;
 async function attachEngine(){if(!attachPromise)attachPromise=import('../vendor/sanbujin/shared/equip_auto_optimizer.js').then(()=>globalThis.EquipmentAutoOptimizer).catch(e=>{attachPromise=null;throw e;});return attachPromise;}
 function attachHtml(x,k){return Number(x.finalEquip?.MJSeed)>0?'<details class="jianwang-attach-wrap" data-jwa-attach="'+k+'"><summary><strong>100급 이후 · 망정 추가 옵션 순서</strong></summary><div class="jwa-attach-body"><p>펼치면 재료 목록을 불러옵니다.</p></div></details>':'';}
 function attachBind(rows){
  for(const d of out.querySelectorAll('[data-jwa-attach]'))d.addEventListener('toggle',async()=>{
   if(!d.open||d.dataset.loaded)return;d.dataset.loaded='1';const box=d.querySelector('.jwa-attach-body');try{
    const opt=await attachEngine(),raw=rows[Number(d.dataset.jwaAttach)].finalEquip,mapped=({5710:5714,5711:5715,5712:5716,5713:5717})[raw.id],equip={...raw,...(mapped?{id:mapped,need_lv:100}:{})},materials=opt.specialMaterialsForEquip(equipData,equip);
    if(!materials.length){box.textContent='사용 가능한 특수재료 없음';return;}
    box.innerHTML='<div class="jianwang-attach-controls"><label>추가 재료<select>'+opts(materials.map(m=>({value:m.id,label:m.name})))+'</select></label><label>미리보기 횟수<input type="number" min="1" max="200" value="100"></label><button type="button">추가 옵션 순서 생성</button></div><div class="jianwang-attach-result"></div>';
    const sel=box.querySelector('select'),input=box.querySelector('input'),r=box.querySelector('.jianwang-attach-result');if(materials.some(m=>Number(m.id)===2021))sel.value='2021';
    box.querySelector('button').onclick=()=>{try{const n=Math.max(1,Math.min(200,Math.floor(Number(input.value)||100))),a=opt.predictSpecialAttachSequence(equip,equipData.special[sel.value],n);input.value=n;let p=0;const paint=()=>{r.innerHTML='<table class="preview-table"><thead><tr><th>회차</th><th>추가 옵션</th><th>품질</th><th>최고</th></tr></thead><tbody>'+a.items.slice(p*20,p*20+20).map(z=>'<tr><td>'+num(z.index)+'</td><td>'+ext([z])+'</td><td>'+num(z.factor)+'%</td><td>'+(a.bestIndexes.includes(z.index)?'최고':'')+'</td></tr>').join('')+'</tbody></table><div class="jw-result-actions"><button '+(p===0?'disabled':'')+'>이전</button><span>'+num(p+1)+' / '+num(Math.ceil(a.items.length/20))+'</span><button '+((p+1)*20>=a.items.length?'disabled':'')+'>다음</button></div>';const bs=r.querySelectorAll('button');bs[0].onclick=()=>{p--;paint();};bs[1].onclick=()=>{p++;paint();};};paint();}catch(e){r.textContent=String(e?.message||e);}};
   }catch(e){box.textContent=String(e?.message||e);delete d.dataset.loaded;}
  });
 }
 function draw(){
  if(!result)return;
  const rows=Array.isArray(result.matches)?result.matches:result.finalEquip?[result]:[],per=10,pages=Math.max(1,Math.ceil(rows.length/per)),m=result.metrics||{};page=Math.max(0,Math.min(page,pages-1));
  const goal=name(result.routeId||Number(route.value))+' · '+propName(result.targetProp||prop.value)+' '+num(result.targetCount||count.value)+'개';
  out.innerHTML='<div class="jianwang-auto-summary '+(!rows.length?'is-limit':'')+'"><div><span class="ai-route-strength">'+(rows.length?'결과 발견':'탐색 종료')+'</span><strong>'+esc(goal)+'</strong></div><p>'+esc(result.reason||(rows.length?'목표 달성 '+num(rows.length)+'건':'탐색 범위 내 결과 없음'))+'</p></div><div class="jianwang-auto-metrics">'+metric('새 검 수량',m.newSwords)+metric('90급 쇄검',m.shatter90)+metric('100급 쇄검',m.shatter100)+metric('성장',m.grows)+metric('재주조',m.reforges)+metric('보존',m.keeps)+'</div>'+resources(result.resources);
  const items=rows.slice(page*per,(page+1)*per);
  out.insertAdjacentHTML('beforeend',items.map((x,j)=>'<details class="jianwang-auto-path-wrap" '+(j===0?'open':'')+'><summary><strong>목표 달성 '+num(page*per+j+1)+'번째</strong> · '+(x.startedFromCurrent?'현재 시작 검':num(x.swordOrdinal)+'번째 새 검')+' · '+esc(x.finalAction||'')+'</summary><div class="jianwang-auto-final"><strong>최종 옵션</strong><span>'+ext(x.finalEquip?.exts)+'</span></div>'+attachHtml(x,j)+'<h3>성공한 검의 상세 경로</h3>'+pathHtml(x)+'</details>').join(''));attachBind(items);
  if(pages>1){const bar=document.createElement('div');bar.className='jw-result-actions';bar.innerHTML='<button type="button" '+(page===0?'disabled':'')+'>이전</button><span>'+num(page+1)+' / '+num(pages)+'</span><button type="button" '+(page===pages-1?'disabled':'')+'>다음</button>';bar.children[0].onclick=()=>{page--;draw();};bar.children[2].onclick=()=>{page++;draw();};out.prepend(bar);}
 }
 run.onclick=async()=>{
  if(busy||!save||!start.value||!prop.value)return;
  const job=++epoch;busy=true;result=null;page=0;out.replaceChildren();lock();const n=Math.max(1,Math.min(engine.MAX_SIMULATED_SWORDS,Math.floor(Number(max.value)||500)));max.value=String(n);
  status.textContent='검왕각 탐색 중…';progress(0,n);
  try{const answer=await engine.searchAsync({saveData:save,equipData,startSwordKey:start.value==='__provider__'?null:start.value,routeId:Number(route.value),targetProp:prop.value,targetCount:Number(count.value),maxSwords:n,batchSize:10,shouldCancel:()=>job!==epoch||disposed,onProgress:p=>{if(job===epoch){progress(p.done,p.total);status.textContent=num(p.matches)+'건 발견';}}});
   if(job!==epoch||disposed||answer.status==='cancelled')return;result=answer;draw();status.textContent='탐색 완료';
  }catch(err){if(job===epoch&&!disposed)status.textContent='탐색 실패: '+String(err?.message||err);}
  finally{if(job===epoch){busy=false;progress(0,1,false);lock();}}
 };
 stop.onclick=cancel;updateProps();lock();
 return {apply,cancel,dispose(){cancel();disposed=true;save=null;result=null;host.replaceChildren();}};
}
