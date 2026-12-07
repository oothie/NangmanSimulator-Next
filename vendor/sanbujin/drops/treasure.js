(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const engine = window.SBJTreasureDrop;
  const form = $('treasureForm'), result = $('treasureResult'), view = $('treasureView');
  const onlyHits = $('treasureOnlyHits');
  const TEST_DISABLED = true; // Do not run unverified treasure predictions.
  let input, settings, rows;

  function clear() {
    settings = rows = null;
    $('treasureOutput').hidden = true;
    $('treasureTable').hidden = true;
    $('treasureResults').replaceChildren();
    const comparison=$('treasureRegions');if(comparison)comparison.replaceChildren();
    result.textContent = '';
  }

  function refreshSave() {
    clear();
    let save;
    try { save = window.loadShareStore?.()?.data; } catch (_) { }
    input = engine.open(save);
    const hasSeed = window.SBJWildDrop.usable(input.seed);
    let hint = '';
    if (!save) hint = '세이브를 불러오면 보물찾기 드랍을 예측할 수 있습니다.';
    else if (input.level < 30) hint = '주인공이 30레벨 이상이어야 보물찾기가 발동합니다.';
    else if (!hasSeed) hint = '현재 세이브에 보물찾기 순서가 없습니다. 게임에서 필드 사냥을 한 번 진행한 뒤 세이브를 다시 추출하세요.';
    else if (input.status === 5) hint = '현재 진행 중인 보물찾기를 완료한 뒤 새북·십방집의 다음 순서를 계산하세요.';
    else if (input.status === 1 || input.checked >= 10 && !input.status) hint = '오늘의 단서 판정이 종료되었습니다. 다음 일일 초기화(표의 1일 후)부터 계산합니다.';
    else if (input.status > 1) hint = '진행 중인 보물찾기가 있습니다. 먼저 완료한 뒤 다음 일일 초기화를 기다리세요.';
    $('treasureHint').textContent = hint;
    $('treasureHint').hidden = !hint;
    $('treasureRun').disabled = TEST_DISABLED || !hasSeed || input.level < 30 || input.status === 5;
  }

  function render() {
    const hits = rows.filter(row => row.drop === 'clue');
    const shown = onlyHits.checked ? hits : rows;
    const end = rows[rows.length - 1];
    const summary = hits.length ? '비단/경문/책장 단서 ' + hits.length + '개' : '이 범위에서 드랍이 예측되지 않았습니다';
    const cost = end ? ' · 사냥 판정 ' + end.fight + '회 · ' + (end.day ? end.day + '일 후까지' : '현재 일일 구간') : '';
    result.textContent = summary + cost;
    $('treasureTable').hidden = !shown.length;
    $('treasureResults').replaceChildren(...shown.map(row => {
      const tr = document.createElement('tr');
      tr.classList.toggle('treasure-hit', Boolean(row.drop));
      const day = row.day ? row.day + '일 후' : '현재';
      const drop = row.drop === 'clue' ? '비단/경문/책장 단서' : '드랍 없음';
      for (const label of [row.fight, day, window.SBJ_KOREAN?.translate?.(engine.sites[row.site]) || engine.sites[row.site], drop]) {
        const td = document.createElement('td');
        td.textContent = label;
        tr.append(td);
      }
      return tr;
    }));
  }

  function showRoute() {
    if (TEST_DISABLED || !settings) return;
    const selected = view.value;
    try {
      const regions=['shifang','saibei'];
      const summaries=regions.map(site=>{
        const route=engine.predict(input,{...settings,site,optimize:true,oil:false});
        const found=route.filter(x=>x.drop==='clue').length;
        return {site,found,route};
      });
      const comparison=$('treasureRegions');
      if(comparison){
        comparison.replaceChildren(...summaries.map(entry=>{
          const button=document.createElement('button');
          button.type='button';button.className='treasure-region-card';
          button.setAttribute('aria-pressed',String(selected===entry.site+'-best'));
          button.textContent=(entry.site==='shifang'?'십방집':'새북')+' · 예상 '+entry.found+'개';
          button.addEventListener('click',()=>{view.value=entry.site+'-best';showRoute()});
          return button;
        }));
      }
      const site=selected.startsWith('saibei')?'saibei':'shifang';
      const cached=summaries.find(x=>x.site===site);
      rows=selected.endsWith('-best')&&cached?cached.route:engine.predict(input,{
        ...settings,site,optimize:false
      });
      render();
    } catch (error) {
      rows = null;
      $('treasureTable').hidden = true;
      $('treasureResults').replaceChildren();
      result.textContent = error.message;
    }
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (TEST_DISABLED) return;
    settings = {count: $('treasureCount').valueAsNumber, refreshes: $('treasureRefreshes').valueAsNumber};
    view.value = 'shifang-best';
    $('treasureOutput').hidden = false;
    showRoute();
  });
  form.addEventListener('input', clear);
  view.addEventListener('change', showRoute);
  onlyHits.addEventListener('change', () => { if (rows) render(); });
  document.addEventListener('yyjh-save', refreshSave);
  refreshSave();
})();
