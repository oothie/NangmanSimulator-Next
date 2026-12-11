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
import {autoMarkup} from './jianwang-legacy-markup.js?rev=1';
let attachModulePromise=null;
function getAttachModule(){if(!attachModulePromise)attachModulePromise=import('../vendor/sanbujin/shared/equip_auto_optimizer.js').then(()=>globalThis.EquipmentAutoOptimizer).catch(e=>{attachModulePromise=null;throw e;});return attachModulePromise;}
export async function createJianwangAutoView(host,EQUIP_DATA){
 const engine=await getEngine();
 host.innerHTML='<section id="aiPredictionPanel" class="ai-prediction-panel auto-simulator-only">'+autoMarkup+'</section>';
 const q=id=>host.querySelector('#'+id),start=q('autoJianwangStartSword'),route=q('autoJianwangRoute'),prop=q('autoJianwangTargetProp'),count=q('autoJianwangTargetCount'),max=q('autoJianwangMaxSwords'),run=q('btnAutoJianwangPredict'),stop=q('btnAutoJianwangCancel'),status=q('autoJianwangSelectionMessage'),out=q('autoJianwangResults');
 const escapeAiHtml=esc,nangmanAutoDisplay=x=>String(x??'');
 const ITEM_NAMES=EQUIP_DATA.itemNames||{};
 const JIANWANG_ATTACH_100_TARGETS={5710:5714,5711:5715,5712:5716,5713:5717};
 let jianwangAttachEquips={},EquipmentAutoOptimizer=null,save=null,epoch=0,busy=false,disposed=false;
 const opts=xs=>xs.map(x=>'<option value="'+esc(x.value)+'">'+esc(x.label)+'</option>').join('');
 const propName=p=>propNames[p]||EQUIP_DATA.propNames?.[p]||p;
 route.innerHTML=opts(engine.routeOptions(EQUIP_DATA).map(x=>({value:x.id,label:x.name})));
 function updateProps(){const prev=prop.value,ps=engine.targetPropertiesForRoute(EQUIP_DATA,Number(route.value));prop.innerHTML=opts(ps.map(p=>({value:p,label:propName(p)})));if(ps.includes(prev))prop.value=prev;}
 function lock(){for(const el of [start,route,prop,count,max])el.disabled=busy;run.disabled=busy||!save||!start.value||!prop.value;stop.hidden=!busy;}
 function progress(done,total,message,visible=true){q('autoJianwangProgress').hidden=!visible;const pct=Math.min(100,Math.round(done*100/Math.max(1,total)));q('autoJianwangProgressPercent').textContent=pct+'%';q('autoJianwangProgressFill').style.width=pct+'%';q('autoJianwangProgressText').textContent=message||num(done)+' / '+num(total)+'개 검';}
 function cancel(){if(!busy)return;epoch++;busy=false;status.textContent='계산 취소';progress(0,1,'',false);lock();}
 function apply(next){if(disposed||next===save&&start.options.length)return;cancel();save=next;jianwangAttachEquips={};out.innerHTML='<div class="ai-result-empty">시작 검, 진파 경로, 목표 옵션과 동일 옵션 목표, 최대 시뮬레이션 횟수를 지정해 검색을 시작하세요.</div>';const swords=next?engine.collectSwords(next,EQUIP_DATA):[];start.innerHTML=opts(swords.map(x=>({value:x.key,label:(x._source==='背包'?'가방':x._source||'보유 장비')+' · '+(EQUIP_DATA.equipment?.[String(x.id)]?.name||x.name)})));if(next&&!swords.length&&engine.extractRedSeed(next)>0)start.innerHTML=opts([{value:'__provider__',label:'가상 첫 검'}]);if(!start.options.length)start.innerHTML='<option value="">세이브를 불러오면 표시됩니다</option>';status.textContent=!next?'먼저 세이브를 불러오세요.':!start.value?'보유 검 또는 첫 검 생성 데이터가 없습니다.':'';updateProps();lock();}
 route.onchange=()=>{updateProps();lock();};start.onchange=lock;
function equipAutoUsesPercentFormat(prop, value) {
    const number = Number(value);
    return Number.isFinite(number) && (number < 1 || prop === 'atk_extend');
}

function equipAutoTruncateDecimal(value, decimals = 1) {
    const number = Number(value);
    if (!Number.isFinite(number)) return number;
    const factor = 10 ** decimals;
    return Math.floor(number * factor + 1e-8) / factor;
}

function equipAutoFormatDecimal(value, decimals = 1) {
    const truncated = equipAutoTruncateDecimal(value, decimals);
    if (!Number.isFinite(truncated)) return String(value);
    return Number(truncated.toFixed(decimals)).toString();
}

function equipAutoPercentagePoints(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return 0;
    return equipAutoTruncateDecimal(number * 100);
}

function equipAutoFormatPercentagePoints(value) {
    return equipAutoFormatDecimal(value);
}

function equipAutoFormatPropValue(prop, value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return String(value);
    if (equipAutoUsesPercentFormat(prop, number)) return `${equipAutoFormatPercentagePoints(equipAutoPercentagePoints(number))}%`;
    return equipAutoFormatDecimal(number);
}

function jianwangAutoFormatExt(ext) {
    if (!ext) return '';
    const label = nangmanAutoDisplay(EQUIP_DATA?.propNames?.[ext.prop] || ext.prop || '알 수 없는 옵션');
    return `${escapeAiHtml(label)}+${escapeAiHtml(equipAutoFormatPropValue(ext.prop, ext.value))}`;
}

function jianwangAutoFormatExts(exts) {
    if (!Array.isArray(exts) || !exts.length) return '없음';
    return exts.slice(0, 4).map(jianwangAutoFormatExt).join('、');
}

function jianwangAutoStepLabel(step) {
    if (step.type === 'blank') return `검 분해 후 ${nangmanAutoDisplay(step.toName || '60레벨 검 배아')} 생성`;
    if (step.type === 'reforge') return `재주조 제${Number(step.reforgeAttempt || 0)}회`;
    return `${nangmanAutoDisplay(step.fromName || step.fromId)} → ${nangmanAutoDisplay(step.toName || step.toId)}`;
}

function jianwangMaterialName(itemId) {
    try {
        if (typeof ITEM_NAMES !== 'undefined' && ITEM_NAMES[String(itemId)]) return nangmanAutoDisplay(ITEM_NAMES[String(itemId)]);
        if (typeof ITEM_NAMES !== 'undefined' && ITEM_NAMES[Number(itemId)]) return nangmanAutoDisplay(ITEM_NAMES[Number(itemId)]);
    } catch (error) { /* 忽略 */ }
    return `아이템 ${itemId}`;
}

function jianwangResourcesHtml(resources) {
    if (!resources) return '';
    const netEntries = Object.entries(resources.netMaterials || {}).filter(([, count]) => Number(count) > 0);
    const spentEntries = Object.entries(resources.spent || {}).filter(([id]) => !netEntries.some(([netId]) => netId === id));
    const netRows = netEntries.map(([id, count]) => {
        const returned = Number(resources.returned?.[id]) || 0;
        const spent = Number(resources.spent?.[id]) || 0;
        return `<tr><td>${escapeAiHtml(jianwangMaterialName(id))}</td><td>${spent.toLocaleString()}</td><td>${returned.toLocaleString()}</td><td><strong>${count.toLocaleString()}</strong></td></tr>`;
    }).join('');
    const onlyReturnedRows = Object.entries(resources.returned || {})
        .filter(([id, count]) => Number(count) > 0 && !(Number(resources.spent?.[id]) > 0))
        .map(([id, count]) => `<tr><td>${escapeAiHtml(jianwangMaterialName(id))}</td><td>0</td><td>${Number(count).toLocaleString()}</td><td><strong>−${Number(count).toLocaleString()}(남은 재료 반환)</strong></td></tr>`)
        .join('');
    const bodyRows = netRows + onlyReturnedRows
        || '<tr><td colspan="4" class="empty-row">이 경로에서 소모한 재료는 없습니다.</td></tr>';
    return `<details class="jianwang-resources-wrap" open>
        <summary><strong>재료 및 자원 순소모</strong>(검 분해 반환분을 제외한 값입니다. 사전 성장과 재주조용 여유 재료는 별도로 준비하세요)</summary>
        <div class="jianwang-auto-metrics">
            <div><b>${Number(resources.contribution || 0).toLocaleString()}</b><span>공헌도</span></div>
            <div><b>${Number(resources.swordIntent || 0).toLocaleString()}</b><span>검의</span></div>
            <div><b>${Number(resources.qi || 0).toLocaleString()}</b><span>진기</span></div>
        </div>
        <table class="preview-table jianwang-resources-table">
            <thead><tr><th>재료</th><th>소모</th><th>반환</th><th>순소모</th></tr></thead>
            <tbody>${bodyRows}</tbody>
        </table>
        <p class="meta-text">최초 제작에 넣는 재료와 100레벨 이후 망정 추가 옵션은 별개입니다. 망정은 회당 망정 10개와 선택한 재료 1개가 필요합니다. 망정 화면에서 따로 확인하세요. 일반 제작 재료와 은냥은 이 표에 포함하지 않습니다.</p>
    </details>`;
}

function jianwangAttachEquipFor(equip) {
    if (!equip) return null;
    const targetId = JIANWANG_ATTACH_100_TARGETS[Number(equip.id)];
    return Object.assign({}, equip, targetId ? { id: targetId, need_lv: 100 } : {});
}

function jianwangAttachPanelHtml(equip, key) {
    const normalized = jianwangAttachEquipFor(equip);
    if (!normalized || !Number.isSafeInteger(Number(normalized.MJSeed)) || Number(normalized.MJSeed) <= 0) {
        return '<p class="meta-text">이 검에는 망정 진행도가 없어 추가 옵션을 예측할 수 없습니다.</p>';
    }
    jianwangAttachEquips[key] = normalized;
    const mod = typeof EquipmentAutoOptimizer !== 'undefined' ? EquipmentAutoOptimizer : null;
    const materials = mod && typeof mod.specialMaterialsForEquip === 'function' && typeof EQUIP_DATA !== 'undefined'
        ? mod.specialMaterialsForEquip(EQUIP_DATA, normalized) : [];
    if (!materials.length) return '<p class="meta-text">이 검에 사용할 수 있는 특수 재료가 없습니다.</p>';
    const options = materials.map(material => {
        const isDefault = String(material.name || '') === '龙骨' || Number(material.id) === 2021;
        return '<option value="' + material.id + '"' + (isDefault ? ' selected' : '') + '>' + escapeAiHtml(nangmanAutoDisplay(material.name)) + '</option>';
    }).join('');
    return '<details class="jianwang-attach-wrap" open>'
        + '<summary><strong>100레벨 이후 · 망정 추가 옵션 순서</strong> (매회 망정×10 + 선택 재료×1 소모 기준 · 조회 전용으로 게임 진행도 변경 없음）</summary>'
        + '<div class="jianwang-attach-controls">'
        + '<label>추가 재료 <select data-jw-attach-material="' + key + '">' + options + '</select></label>'
        + '<label>미리보기 횟수 <input type="number" min="1" max="200" value="100" data-jw-attach-count="' + key + '"></label>'
        + '<button type="button" class="btn btn-ai-predict" data-jw-attach-run="' + key + '">추가 옵션 순서 생성</button>'
        + '</div>'
        + '<div class="jianwang-attach-result" data-jw-attach-result="' + key + '"></div>'
        + '</details>';
}

function renderJianwangAttachResult(key) {
    const equip = jianwangAttachEquips[key];
    const box = host.querySelector('[data-jw-attach-result="' + key + '"]');
    if (!box) return;
    if (!equip) { box.innerHTML = '<p class="meta-text">사용할 수 있는 검이 없습니다.</p>'; return; }
    const select = host.querySelector('[data-jw-attach-material="' + key + '"]');
    const countInput = host.querySelector('[data-jw-attach-count="' + key + '"]');
    const materialId = Number(select && select.value);
    const count = Math.max(1, Math.min(200, Number(countInput && countInput.value) || 100));
    const mod = typeof EquipmentAutoOptimizer !== 'undefined' ? EquipmentAutoOptimizer : null;
    const material = typeof EQUIP_DATA !== 'undefined' ? EQUIP_DATA.special[String(materialId)] : null;
    if (!mod || !material) { box.innerHTML = '<p class="meta-text">재료 데이터를 사용할 수 없습니다.</p>'; return; }
    let result;
    try {
        result = mod.predictSpecialAttachSequence(equip, material, count);
    } catch (error) {
        box.innerHTML = '<p class="meta-text">' + escapeAiHtml(error && error.message ? error.message : error) + '</p>';
        return;
    }
    const rows = result.items.map(item => {
        const best = result.bestIndexes.indexOf(item.index) >= 0;
        return '<tr class="' + (best ? 'jianwang-best' : '') + '">'
            + '<td>' + item.index + '</td>'
            + '<td>' + jianwangAutoFormatExt({ prop: item.prop, value: item.value }) + '</td>'
            + '<td>' + item.factor + '% · 범위 ' + item.valueMinimum + '–' + item.valueMaximum + '</td>'
            + '<td>' + item.seedBefore + ' → ' + item.seedAfter + '</td>'
            + '<td>' + (best ? '최고' : '') + '</td>'
            + '</tr>';
    }).join('');
    const maxima = result.maxima.filter(item => item.recommendedIndex != null)
        .map(item => jianwangAutoFormatExt({ prop: item.prop, value: item.value }) + '(제 ' + item.recommendedIndex + '회)')
        .join(' · ');
    box.innerHTML = '<p class="meta-text">' + escapeAiHtml(nangmanAutoDisplay(result.materialName)) + ' · ' + count + '회 · 최고 계수 '
        + result.bestFactor + '%(제 ' + result.bestIndexes.join('、') + '회) · 권장 종료 회차: ' + result.recommendedIndex + '회</p>'
        + '<table class="preview-table"><thead><tr><th>#</th><th>능력치</th><th>품질</th><th>망정 순서 번호</th><th></th></tr></thead><tbody>'
        + rows + '</tbody></table>'
        + (maxima ? '<p class="meta-text">각 능력치 최고 수치: ' + maxima + '</p>' : '');
}

function renderJianwangAutoResult(result) {
    const container = q('autoJianwangResults');
    if (!container) return;
    if (!result) {
        container.innerHTML = '<div class="ai-result-empty">결과가 없습니다.</div>';
        return;
    }
    if (result.status === 'cancelled') {
        const foundText = Number(result.successCount || 0) > 0 ? ` · 동일 옵션 3개 결과 ${Number(result.successCount).toLocaleString()}회 발견` : '';
        container.innerHTML = `<div class="ai-result-empty">계산을 취소했습니다. 새 검 ${Number(result.metrics?.newSwords || 0).toLocaleString()}자루와 재주조 ${Number(result.metrics?.reforges || 0).toLocaleString()}회를 계산했습니다${foundText}.</div>`;
        return;
    }
    if (result.status === 'unreachable') {
        container.innerHTML = `<div class="ai-result-error">${escapeAiHtml(result.reason || '현재 순서에서는 선택한 목표를 달성할 수 없습니다.')}</div>`;
        return;
    }
    if (result.status === 'multi-success') {
        const metrics = result.metrics || {};
        const matches = Array.isArray(result.matches) ? result.matches : [];
        const cards = matches.map((match, matchIndex) => {
            const swordText = match.startedFromCurrent ? '현재 시작 검' : `새 검 제${Number(match.swordOrdinal || 0).toLocaleString()}자루`;
            const path = Array.isArray(match.path) ? match.path : [];
            const steps = path.length ? path.map((step, index) => {
                const keepText = step.kept ? `${jianwangAutoFormatExt(step.kept)} 보존` : '유지 안 함';
                const seedText = step.type === 'blank'
                    ? `검 분해 후 검 배아 순서 진행 완료 · 새 검 배아를 성장하거나 재주조할 수 있습니다.`
                    : `재주조 순서 번호 ${Number(step.seedBefore || 0)} → ${Number(step.seedAfter || 0)}`;
                return `<li class="jianwang-auto-path-step">
                    <div class="jianwang-auto-step-head"><b>${index + 1}. ${escapeAiHtml(jianwangAutoStepLabel(step))}</b><span>${keepText}</span></div>
                    <div class="jianwang-auto-step-meta">${escapeAiHtml(seedText)}</div>
                    <div class="jianwang-auto-step-exts">${jianwangAutoFormatExts(step.exts)}</div>
                </li>`;
            }).join('') : '<li class="jianwang-auto-path-step"><div class="jianwang-auto-step-head"><b>시작 상태에서 이미 목표 달성</b></div></li>';
            return `<details class="jianwang-auto-path-wrap" ${matchIndex === 0 ? 'open' : ''}>
                <summary><strong>동일 옵션 3개 달성 ${matchIndex + 1}번째</strong> · ${escapeAiHtml(swordText)} · ${escapeAiHtml(match.finalAction || '')}</summary>
                <div class="jianwang-auto-final"><strong>옵션</strong><span>${jianwangAutoFormatExts(match.finalEquip?.exts || [])}</span></div>
                ${jianwangAttachPanelHtml(match.finalEquip, 'm' + matchIndex)}
                <ol class="jianwang-auto-path">${steps}</ol>
            </details>`;
        }).join('');
        container.innerHTML = `<div class="jianwang-auto-summary">
            <div><span class="ai-route-strength">동일 옵션 3개 결과</span><strong>${escapeAiHtml(nangmanAutoDisplay(result.routeName || ''))} · ${escapeAiHtml(nangmanAutoDisplay(result.targetName || ''))}</strong></div>
            <p>${escapeAiHtml(result.reason || `동일 옵션 3개 결과 ${matches.length}회 발견`)}</p>
            <p class="jianwang-auto-start-line">시작점: ${escapeAiHtml(result.startSwordLabel || '')}</p>
        </div>
        <div class="jianwang-auto-metrics">
            <div><b>${Number(matches.length).toLocaleString()}</b><span>동일 옵션 3개 결과</span></div>
            <div><b>${Number(metrics.newSwords || 0).toLocaleString()}</b><span>새 검 수량</span></div>
            <div><b>${Number(metrics.shatter90 || 0).toLocaleString()}</b><span>90레벨 검 분해</span></div>
            <div><b>${Number(metrics.shatter100 || 0).toLocaleString()}</b><span>100레벨 검 분해</span></div>
            <div><b>${Number(metrics.grows || 0).toLocaleString()}</b><span>승급</span></div>
            <div><b>${Number(metrics.reforges || 0).toLocaleString()}</b><span>재주조</span></div>
            <div><b>${Number(metrics.keeps || 0).toLocaleString()}</b><span>보존</span></div>
        </div>
        <div class="jianwang-auto-path-wrap"><h3>동일 옵션 3개 달성 기록 (최대 ${Number(result.successLimit || 10)}회)</h3></div>
        ${jianwangResourcesHtml(result.resources)}
        ${cards}`;
        return;
    }
    if (result.status === 'limit') {
        const metrics = result.metrics || {};
        container.innerHTML = `<div class="jianwang-auto-summary is-limit">
            <strong>${escapeAiHtml(result.reason || '최대 계산 횟수에 도달했습니다.')}</strong>
            <span>90레벨 검 분해：${Number(metrics.shatter90 || 0).toLocaleString()} · 100레벨 검 분해：${Number(metrics.shatter100 || 0).toLocaleString()} · 승급：${Number(metrics.grows || 0).toLocaleString()} · 재주조: ${Number(metrics.reforges || 0).toLocaleString()} · 보존: ${Number(metrics.keeps || 0).toLocaleString()}</span>
        </div>`;
        return;
    }
    if (result.status !== 'success') {
        container.innerHTML = `<div class="ai-result-error">${escapeAiHtml(result.reason || '계산에서 사용 가능한 결과를 반환하지 않았습니다.')}</div>`;
        return;
    }
    const metrics = result.metrics || {};
    const targetCount = Number(result.targetCount || 4) === 3 ? 3 : 4;
    const swordText = result.startedFromCurrent ? '현재 시작 검' : `새 검 제${Number(result.swordOrdinal || 0).toLocaleString()}자루`;
    const finalExts = jianwangAutoFormatExts(result.finalEquip?.exts || []);
    const path = Array.isArray(result.path) ? result.path : [];
    const steps = path.length ? path.map((step, index) => {
        const keepText = step.kept
            ? `${jianwangAutoFormatExt(step.kept)} 보존`
            : '유지 안 함';
        const seedText = step.type === 'blank'
            ? `검 분해 후 검 배아 순서 진행 완료 · 새 검 배아를 성장하거나 재주조할 수 있습니다.`
            : `재주조 순서 번호 ${Number(step.seedBefore || 0)} → ${Number(step.seedAfter || 0)}`;
        return `<li class="jianwang-auto-path-step">
            <div class="jianwang-auto-step-head"><b>${index + 1}. ${escapeAiHtml(jianwangAutoStepLabel(step))}</b><span>${keepText}</span></div>
            <div class="jianwang-auto-step-meta">${escapeAiHtml(seedText)}</div>
            <div class="jianwang-auto-step-exts">${jianwangAutoFormatExts(step.exts)}</div>
        </li>`;
    }).join('') : '<li class="jianwang-auto-path-step"><div class="jianwang-auto-step-head"><b>시작 상태에서 이미 목표 달성</b></div></li>';
    container.innerHTML = `<div class="jianwang-auto-summary">
        <div><span class="ai-route-strength">결과 발견</span><strong>${escapeAiHtml(nangmanAutoDisplay(result.routeName || ''))} · 목표 ${targetCount}개${escapeAiHtml(nangmanAutoDisplay(result.targetName || ''))}</strong></div>
        <p>${escapeAiHtml(swordText)}달성 · ${escapeAiHtml(result.finalAction || '')}</p>
        <p class="jianwang-auto-start-line">시작점: ${escapeAiHtml(result.startSwordLabel || '')}</p>
    </div>
    <div class="jianwang-auto-metrics">
        <div><b>${Number(metrics.newSwords || 0).toLocaleString()}</b><span>새 검 수량</span></div>
        <div><b>${Number(metrics.shatter90 || 0).toLocaleString()}</b><span>90레벨 검 분해</span></div>
        <div><b>${Number(metrics.shatter100 || 0).toLocaleString()}</b><span>100레벨 검 분해</span></div>
        <div><b>${Number(metrics.grows || 0).toLocaleString()}</b><span>승급</span></div>
        <div><b>${Number(metrics.reforges || 0).toLocaleString()}</b><span>재주조</span></div>
        <div><b>${Number(metrics.keeps || 0).toLocaleString()}</b><span>보존</span></div>
    </div>
    <div class="jianwang-auto-final"><strong>최종 옵션</strong><span>${finalExts}</span></div>
    ${jianwangResourcesHtml(result.resources)}
    ${jianwangAttachPanelHtml(result.finalEquip, 'single')}
    <div class="jianwang-auto-path-wrap">
        <h3>성공한 검의 상세 경로</h3>
        <ol class="jianwang-auto-path">${steps}</ol>
    </div>`;
}
 out.addEventListener('click',e=>{const b=e.target.closest('[data-jw-attach-run]');if(b)renderJianwangAttachResult(b.dataset.jwAttachRun);});
 run.onclick=async()=>{
  if(busy||!save||!start.value||!prop.value)return;const job=++epoch;busy=true;jianwangAttachEquips={};lock();run.textContent='탐색 중…';const n=Math.max(1,Math.min(engine.MAX_SIMULATED_SWORDS,Math.floor(Number(max.value)||500)));max.value=String(n);status.textContent='';progress(0,n,'시작 검을 확인하고 탐색 준비 중…');out.innerHTML='<div class="ai-result-empty">현재 기기에서 예측 중입니다.</div>';
  try{const answer=await engine.searchAsync({saveData:save,equipData:EQUIP_DATA,startSwordKey:start.value==='__provider__'?null:start.value,routeId:Number(route.value),targetProp:prop.value,targetCount:Number(count.value),maxSwords:n,batchSize:10,shouldCancel:()=>job!==epoch||disposed,onProgress:p=>{if(job===epoch)progress(p.done,p.total,p.message);}});if(job!==epoch||disposed)return;if(answer.status==='success'||answer.status==='multi-success'){try{EquipmentAutoOptimizer=await getAttachModule();}catch(_){EquipmentAutoOptimizer=null;}}if(job!==epoch||disposed)return;renderJianwangAutoResult(answer);}
  catch(err){if(job===epoch&&!disposed){out.innerHTML='<div class="ai-result-error">'+esc(err?.message||err)+'</div>';}}
  finally{if(job===epoch){busy=false;progress(0,1,'',false);run.textContent='검왕각 자동 시뮬레이션 다시 시작';lock();}}
 };
 stop.onclick=()=>{cancel();run.textContent='검왕각 자동 시뮬레이션 다시 시작';out.innerHTML='<div class="ai-result-empty">계산을 취소했습니다.</div>';};updateProps();lock();
 return {apply,cancel,dispose(){cancel();disposed=true;save=null;jianwangAttachEquips={};host.replaceChildren();}};
}
