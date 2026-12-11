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
 host.innerHTML='<section class="jw-card"><h3>검왕각 자동 시뮬레이션</h3><div class="jw-grid"><label>시작 검<select id="jwaStart"></select></label><label>90급 경로<select id="jwaRoute"></select></label><label>목표 옵션<select id="jwaProp"></select></label><label>동일 옵션 개수<select id="jwaCount"><option value="3">3개</option><option value="4" selected>4개</option></select></label><label>최대 검 탐색 수<input id="jwaMax" type="number" min="1" max="100000" value="500"></label></div><div class="jw-actions"><button id="jwaRun" type="button">자동 탐색 시작</button><button id="jwaCancel" type="button" hidden>계산 중단</button></div><p id="jwaStatus" role="status" aria-live="polite"></p></section><div id="jwaResults"></div>';
 const q=id=>host.querySelector('#'+id),start=q('jwaStart'),route=q('jwaRoute'),prop=q('jwaProp'),count=q('jwaCount'),max=q('jwaMax'),run=q('jwaRun'),stop=q('jwaCancel'),status=q('jwaStatus'),out=q('jwaResults');
 let save=null,epoch=0,busy=false,disposed=false,result=null,page=0;
 const name=id=>equipData.equipment?.[String(id)]?.name||'검왕각 장비';
 const propName=p=>propNames[p]||equipData.propNames?.[p]||'추가 옵션';
 const opts=xs=>xs.map(x=>'<option value="'+esc(x.value)+'">'+esc(x.label)+'</option>').join('');
 const ext=xs=>(xs||[]).map(x=>esc(propName(x.prop))+' '+esc(Number.isInteger(x.value)?x.value:((Number(x.value)*100).toFixed(2).replace(/\.?0+$/,'')+'%'))).join(' · ');
 route.innerHTML=opts(engine.routeOptions(equipData).map(x=>({value:x.id,label:name(x.id)})));
 function updateProps(){const prev=prop.value;const ps=engine.targetPropertiesForRoute(equipData,Number(route.value));prop.innerHTML=opts(ps.map(p=>({value:p,label:propName(p)})));if(ps.includes(prev))prop.value=prev;}
 function lock(){for(const el of [start,route,prop,count,max])el.disabled=busy;run.disabled=busy||!save||!start.value||!prop.value;stop.hidden=!busy;}
 function cancel(){if(!busy)return;epoch++;busy=false;status.textContent='탐색 중단 · 완료되지 않은 결과는 표시하지 않습니다.';lock();}
 function apply(next){if(disposed||next===save&&start.options.length)return;cancel();save=next;result=null;page=0;out.replaceChildren();const swords=next?engine.collectSwords(next,equipData):[];start.innerHTML=opts(swords.map(x=>({value:x.key,label:(x._source==='背包'?'가방':x._source||'보유 장비')+' · '+name(x.id)})));if(next&&!swords.length&&engine.extractRedSeed(next)>0)start.innerHTML=opts([{value:'__provider__',label:'가상 첫 검'}]);status.textContent=!next?'먼저 공통 세이브를 불러오세요.':!start.value?'보유 검 또는 첫 검 생성 데이터가 없습니다.':'조건을 선택하고 탐색하세요.';updateProps();lock();}
 route.onchange=()=>{updateProps();lock();};start.onchange=lock;
 function resources(r){if(!r)return '';const entries=Object.entries(r.netMaterials||{}).map(([id,n])=>esc(equipData.itemNames?.[id]||({2000:'청금석',2020:'운철',3024:'설은',3025:'자금',6516:'검심',6517:'검심',6518:'검배'}[id])||'재료 '+id)+' '+num(n));return '<p>공헌 '+num(r.contribution)+' · 검의 '+num(r.swordIntent)+' · 기운 '+num(r.qi)+'</p>'+(entries.length?'<p>순소모 재료: '+entries.join(' · ')+'</p>':'');}
 function draw(){
  if(!result)return;
  const rows=Array.isArray(result.matches)?result.matches:result.finalEquip?[result]:[],per=10,pages=Math.max(1,Math.ceil(rows.length/per));page=Math.max(0,Math.min(page,pages-1));
  out.innerHTML='<section class="jw-card"><h3>탐색 결과 · '+num(rows.length)+'건</h3><p>'+esc(result.reason||({success:'목표 달성','multi-success':'탐색 결과 발견',limit:'탐색 범위 내 결과 없음',unreachable:'현재 조건에서는 달성할 수 없습니다.'}[result.status]||'탐색 완료'))+'</p><p>새 검 '+num(result.metrics?.newSwords)+' · 쇄검 '+num(result.metrics?.shatters)+' · 재주조 '+num(result.metrics?.reforges)+'</p>'+(!rows.length?resources(result.resources):'')+'</section>';
  if(rows.length){const list=document.createElement('div');list.innerHTML=rows.slice(page*per,(page+1)*per).map((x,j)=>'<section class="jw-card"><h3>'+num(page*per+j+1)+'. '+(x.startedFromCurrent?'현재 시작 검':num(x.swordOrdinal)+'번째 새 검')+'</h3><p>'+esc(name(x.finalEquip?.id))+' · '+esc(x.finalAction||'')+'</p><p>'+ext(x.finalEquip?.exts)+'</p>'+resources(x.resources)+(x.path?.length?'<details><summary>성장·재주조 상세 경로 ('+num(x.path.length)+'단계)</summary><ol>'+x.path.map(p=>'<li>'+esc(actionNames[p.type]||p.type)+' · '+esc(p.fromId?name(p.fromId):'시작')+' → '+esc(name(p.toId))+(p.kept?' · 보존: '+esc(propName(p.kept.prop)):'')+'<p>'+ext(p.exts)+'</p></li>').join('')+'</ol></details>':'')+'</section>').join('');out.append(list);}
  if(pages>1){const bar=document.createElement('div');bar.className='jw-result-actions';bar.innerHTML='<button type="button" '+(page===0?'disabled':'')+'>이전</button><span>'+num(page+1)+' / '+num(pages)+'</span><button type="button" '+(page===pages-1?'disabled':'')+'>다음</button>';bar.children[0].onclick=()=>{page--;draw();};bar.children[2].onclick=()=>{page++;draw();};out.prepend(bar);}
 }
 run.onclick=async()=>{
  if(busy||!save||!start.value||!prop.value)return;
  const job=++epoch;busy=true;result=null;page=0;out.replaceChildren();lock();const n=Math.max(1,Math.min(engine.MAX_SIMULATED_SWORDS,Math.floor(Number(max.value)||500)));max.value=String(n);
  status.textContent='검왕각 탐색 중…';
  try{const answer=await engine.searchAsync({saveData:save,equipData,startSwordKey:start.value==='__provider__'?null:start.value,routeId:Number(route.value),targetProp:prop.value,targetCount:Number(count.value),maxSwords:n,batchSize:10,shouldCancel:()=>job!==epoch||disposed,onProgress:p=>{if(job===epoch)status.textContent=num(p.done)+' / '+num(p.total)+'개 검 · '+num(p.matches)+'건 발견';}});
   if(job!==epoch||disposed||answer.status==='cancelled')return;result=answer;draw();status.textContent='탐색 완료';
  }catch(err){if(job===epoch&&!disposed)status.textContent='탐색 실패: '+String(err?.message||err);}
  finally{if(job===epoch){busy=false;lock();}}
 };
 stop.onclick=cancel;updateProps();lock();
 return {apply,cancel,dispose(){cancel();disposed=true;save=null;result=null;host.replaceChildren();}};
}
