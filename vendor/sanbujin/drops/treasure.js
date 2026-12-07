/* Korean UI for the original Sanbujin treasure-core algorithm. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const engine = window.SBJTreasureDrop;
  const form = $('treasureForm'), result = $('treasureResult'), view = $('treasureView');
  const tombRule = $('treasureTombRule'), onlyHits = $('treasureOnlyHits');
  let input, settings, rows;

  function clear() {
    settings = rows = null;
    $('treasureOutput').hidden = true;
    $('treasureTable').hidden = true;
    $('treasureResults').replaceChildren();
    result.textContent = '';
  }

  function refreshSave() {
    clear();
    let save;
    try { save = window.loadShareStore?.()?.data; } catch (_) {}
    input = engine.open(save);
    const hasSeed = window.SBJWildDrop.usable(input.seed);
    let hint = '';
    if (!save) hint = '세이브를 불러오면 보물찾기 드랍을 예측할 수 있습니다.';
    else if (input.level < 30) hint = '주인공이 30레벨 이상이어야 보물찾기가 발동합니다.';
    else if (!hasSeed) hint = '현재 세이브에 보물찾기 단서 난수 순서가 없습니다. 필드 사냥 이후 다시 추출하세요.';
    else if (input.status === 5) hint = '원본 계산기 기준 제릉 외전 기름종이 획득 대기 상태입니다. 제릉 외전은 한국 서버 미출시·미검증입니다.';
    else if (input.status === 1 || input.checked >= 10 && !input.status) hint = '원본 계산기 기준 오늘 단서 판정이 종료되었습니다. 다음 일일 초기화부터 예측합니다.';
    else if (input.status > 1) hint = '세이브에 보물찾기 상태 기록이 있습니다. 원본 계산기는 다음 일일 초기화부터 예측하지만 실제 진행 중인 임무가 있다는 뜻은 아닙니다.';
    $('treasureHint').textContent = hint;
    $('treasureHint').hidden = !hint;
    $('treasureRun').disabled = !hasSeed || input.level < 30;
  }

  function render() {
    const hits = rows.filter(row => row.drop);
    const shown = onlyHits.checked ? hits : rows;
    const end = rows[rows.length - 1];
    const summary = hits.length ? '보물찾기 단서/기름종이 ' + hits.length + '개 예상' : '이 범위에서 드랍이 예측되지 않았습니다';
    const cost = end ? ' · 사냥 판정 ' + end.fight + '회 · ' + (end.day ? end.day + '일 후까지' : '현재 일일 구간') : '';
    const pending = rows.reduce((waiting, row) => row.pending || waiting && row.drop !== 'oil', input.status === 5);
    result.textContent = summary + cost + (pending
      ? ' · 제릉 외전 기름종이 획득 대기 판정이 남았습니다.'
      : hits.length ? ' · 단서 획득 후에는 보물찾기 완료를 전제로 다음 일일 구간을 계산합니다.'
      : ' · 검색 사냥 횟수나 일일 초기화 횟수를 늘려 확인할 수 있습니다.');
    $('treasureTable').hidden = !shown.length;
    $('treasureResults').replaceChildren(...shown.map(row => {
      const tr = document.createElement('tr');
      tr.classList.toggle('treasure-hit', Boolean(row.drop));
      const day = row.day ? row.day + '일 후' : '현재';
      const drop = row.drop === 'oil' ? '낡은 기름종이 (한국 서버 검증 전)'
        : row.drop === 'clue' ? '비단/경문/책장 단서'
        : row.pending ? '단서 발동 · 기름종이 획득 대기' : '드랍 없음';
      for (const label of [row.fight, day, engine.sites[row.site] || row.site, drop]) {
        const td = document.createElement('td');
        td.textContent = label;
        tr.append(td);
      }
      return tr;
    }));
  }

  function showRoute() {
    if (!settings) return;
    const selected = view.value;
    $('treasureTombField').hidden = selected !== 'tomb';
    try {
      rows = engine.predict(input, {
        ...settings,
        site: selected === 'best' ? 'shifang' : selected,
        optimize: selected === 'best',
        oil: tombRule.value === 'oil'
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
    settings = {count: $('treasureCount').valueAsNumber, refreshes: $('treasureRefreshes').valueAsNumber};
    view.value = 'best';
    $('treasureOutput').hidden = false;
    showRoute();
  });
  form.addEventListener('input', clear);
  view.addEventListener('change', showRoute);
  tombRule.addEventListener('change', showRoute);
  onlyHits.addEventListener('change', () => { if (rows) render(); });
  document.addEventListener('yyjh-save', refreshSave);
  refreshSave();
})();
