(function () {
    'use strict';

    var TEST_DISABLED = true; // Keep native tiger predictions unavailable until verified.
    // 2026-12-07 Korean in-game pork observation follows the WASM
    // tiger_meat table. Map the user-visible meat to the opposite native
    // branch in both route search and preview, pending a tiger-meat holdout.
    function nativeBait(displayBait) {
        if (displayBait === 'raw_meat') return 'tiger_meat';
        if (displayBait === 'tiger_meat') return 'raw_meat';
        return displayBait;
    }
    var BONE_ID = 3065;
    var TIGER_MEAT_NAME = '虎肉';
    var EXACT_TARGET_LIMIT = 20;
    var ROLLING_CHUNK_SIZE = 10;
    var SEARCH_LIMIT = 120000;
    var saveState = null;

    function $(id) { return document.getElementById(id); }
    function root(data) { return Array.isArray(data) ? data[0] : data; }
    function escapeHtml(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
            return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch];
        });
    }
    function integer(value, fallback) {
        var number = Number(value);
        return Number.isFinite(number) ? Math.trunc(number) : fallback;
    }
    function findNumber(source, key, depth, seen) {
        if (!source || typeof source !== 'object' || depth > 8 || seen.indexOf(source) >= 0) return null;
        seen.push(source);
        if (Object.prototype.hasOwnProperty.call(source, key)) {
            var value = Number(source[key]);
            if (Number.isFinite(value)) return Math.trunc(value);
        }
        var keys = Object.keys(source);
        for (var index = 0; index < keys.length; index += 1) {
            var found = findNumber(source[keys[index]], key, depth + 1, seen);
            if (found != null) return found;
        }
        return null;
    }
    function readValue(source, key, fallback) {
        var value = findNumber(source, key, 0, []);
        return value == null ? fallback : value;
    }
    function extractState(data) {
        var source = root(data);
        var sds = source && source.Rnds && source.Rnds.Sds;
        if (!sds || sds.seed_32601 == null || sds.seed_32600 == null) return null;
        var seeds = {
            seed_32601: integer(sds.seed_32601, 0),
            seed_32600: integer(sds.seed_32600, 0)
        };
        if (sds.seed_hssbz_tiger != null) seeds.seed_hssbz_tiger = integer(sds.seed_hssbz_tiger, 0);
        return {
            seeds: seeds,
            values: {
                no_drop_3065: readValue(source, 'no_drop_3065', 0),
                hss_bz_cf: readValue(source, 'hss_bz_cf', 0),
                read_2442: readValue(source, 'read_2442', 0),
                '2443_tiger': readValue(source, '2443_tiger', 0)
            }
        };
    }
    function tigerName(value) {
        const name=String(value==null?'':value).trim();
        return ({'猛虎':'맹호','白虎':'백호','맹호':'맹호','백호':'백호'})[name] || name.replace(/猛虎/g,'맹호').replace(/白虎/g,'백호') || '맹호';
    }
    function itemQuantity(items, predicate) {
        return (items || []).reduce(function (total, item) {
            return total + (predicate(item) ? Math.max(1, integer(item.quantity, 1)) : 0);
        }, 0);
    }
    function compareNodes(left, right) {
        if (left.estimate !== right.estimate) return left.estimate - right.estimate;
        if (left.tigerUses !== right.tigerUses) return left.tigerUses - right.tigerUses;
        if (left.steps !== right.steps) return left.steps - right.steps;
        return right.bones - left.bones;
    }
    function MinHeap() { this.items = []; }
    MinHeap.prototype.push = function (value) {
        var items = this.items;
        var index = items.push(value) - 1;
        while (index > 0) {
            var parent = Math.floor((index - 1) / 2);
            if (compareNodes(items[parent], value) <= 0) break;
            items[index] = items[parent];
            index = parent;
        }
        items[index] = value;
    };
    MinHeap.prototype.pop = function () {
        var items = this.items;
        if (!items.length) return null;
        var first = items[0];
        var last = items.pop();
        if (items.length) {
            var index = 0;
            while (true) {
                var left = index * 2 + 1;
                var right = left + 1;
                if (left >= items.length) break;
                var child = right < items.length && compareNodes(items[right], items[left]) < 0 ? right : left;
                if (compareNodes(items[child], last) >= 0) break;
                items[index] = items[child];
                index = child;
            }
            items[index] = last;
        }
        return first;
    };
    function stateKey(node) {
        var seeds = node.seeds || {};
        var values = node.values || {};
        return [seeds.seed_32601, seeds.seed_32600, seeds.seed_hssbz_tiger || 0,
            values.no_drop_3065 || 0, values.hss_bz_cf || 0, values.read_2442 || 0,
            values['2443_tiger'] || 0, node.bones].join(':');
    }
    async function previewOne(node, bait) {
        var response = await NangmanTigerEngine.wildPreview({
            target: 'tiger',
            bait: nativeBait(bait),
            count: 1,
            seeds: node.seeds,
            values: node.values
        });
        if (!response || response.ok === false) throw new Error(response && response.error || '호골계산 엔진 오류');
        var value = response.value != null ? response.value : response;
        var run = value.runs && value.runs[0];
        if (!run) throw new Error('호골먹이 주기 결과를 받지 못했습니다.');
        return { value: value, run: run };
    }
    async function findRoute(target, initialState, progressLabel) {
        var heap = new MinHeap();
        var seen = Object.create(null);
        var start = {
            seeds: initialState.seeds,
            values: initialState.values,
            bones: 0,
            steps: 0,
            tigerUses: 0,
            estimate: target,
            parent: null,
            bait: '',
            run: null
        };
        heap.push(start);
        seen[stateKey(start)] = { steps: 0, tigerUses: 0 };
        var explored = 0;
        while (heap.items.length) {
            var node = heap.pop();
            if (node.bones >= target) return { goal: node, explored: explored };
            if (++explored > SEARCH_LIMIT) throw new Error('탐색 분기가 너무 많습니다. 목표 호골 수를 줄여 다시 시도해 주세요.');
            var baits = ['raw_meat', 'tiger_meat'];
            for (var index = 0; index < baits.length; index += 1) {
                var bait = baits[index];
                var outcome = await previewOne(node, bait);
                var gained = itemQuantity(outcome.run.items, function (item) { return Number(item.id) === BONE_ID; });
                var child = {
                    seeds: outcome.value.nextSeeds,
                    values: outcome.value.nextValues,
                    bones: node.bones + gained,
                    steps: node.steps + 1,
                    tigerUses: node.tigerUses + (bait === 'tiger_meat' ? 1 : 0),
                    parent: node,
                    bait: bait,
                    run: outcome.run
                };
                child.estimate = child.steps + Math.max(0, target - child.bones);
                var key = stateKey(child);
                var previous = seen[key];
                if (previous && (previous.steps < child.steps
                    || (previous.steps === child.steps && previous.tigerUses <= child.tigerUses))) continue;
                seen[key] = { steps: child.steps, tigerUses: child.tigerUses };
                heap.push(child);
            }
            if (explored % 120 === 0) {
                $('searchMessage').textContent = (progressLabel || '혼합 경로 탐색 중') + '，검사 상태 ' + explored.toLocaleString() + '개…';
                await new Promise(function (resolve) { window.setTimeout(resolve, 0); });
            }
        }
        throw new Error('실행 가능한 호골 경로를 찾지 못했습니다');
    }
    async function buildRoute(target) {
        if (target <= EXACT_TARGET_LIMIT) {
            var exact = await findRoute(target, saveState, '전체 혼합 경로 탐색 중');
            return { route: reconstruct(exact.goal), explored: exact.explored, exact: true };
        }
        var state = { seeds: saveState.seeds, values: saveState.values };
        var route = [];
        var explored = 0;
        var completed = 0;
        while (completed < target) {
            var chunkTarget = Math.min(ROLLING_CHUNK_SIZE, target - completed);
            var label = '호골 순차 최적화 ' + (completed + 1) + '-' + (completed + chunkTarget) + '개 호골';
            var result = await findRoute(chunkTarget, state, label);
            var chunk = reconstruct(result.goal);
            route = route.concat(chunk);
            explored += result.explored;
            completed += result.goal.bones;
            state = { seeds: result.goal.seeds, values: result.goal.values };
            $('searchMessage').textContent = '완료 ' + completed + ' / ' + target + '개 호골 구간별 최적화 완료';
            await new Promise(function (resolve) { window.setTimeout(resolve, 0); });
        }
        return { route: route, explored: explored, exact: false };
    }
    function reconstruct(goal) {
        var route = [];
        var node = goal;
        while (node && node.parent) {
            route.push(node);
            node = node.parent;
        }
        return route.reverse();
    }
    function routeOverview(route) {
        var groups = [];
        route.forEach(function (node) {
            var label = node.bait === 'tiger_meat' ? '호랑이 고기' : '일반 생고기';
            var last = groups[groups.length - 1];
            if (last && last.label === label) last.count += 1;
            else groups.push({ label: label, count: 1 });
        });
        return groups.map(function (group) { return group.label + ' ×' + group.count; }).join(' → ');
    }
    function render(route, target, explored, exact) {
        var normalUses = route.filter(function (node) { return node.bait === 'raw_meat'; }).length;
        var tigerUses = route.length - normalUses;
        var tigerMeatDrops = 0;
        route.forEach(function (node) {
            tigerMeatDrops += itemQuantity(node.run.items, function (item) { return item && (item.name === TIGER_MEAT_NAME || item.name === '호랑이 고기'); });
        });
        var summaries = [
            ['탐색 방식', exact ? '전체 경로 최적화' : '구간별 최적화'],
            ['목표 호골', target + '개'],
            ['총 먹이 주기', route.length + '회'],
            ['일반 생고기', normalUses + '개'],
            ['호랑이 고기', tigerUses + '개'],
            ['진행 중 획득한 호랑이 고기', tigerMeatDrops + '개']
        ];
        $('summaryGrid').innerHTML = summaries.map(function (entry) {
            return '<div class="summary-item"><span>' + escapeHtml(entry[0]) + '</span><strong>' + escapeHtml(entry[1]) + '</strong></div>';
        }).join('');
        $('routeOverview').textContent = routeOverview(route);
        var cumulative = 0;
        $('resultList').innerHTML = route.map(function (node, index) {
            var run = node.run;
            var gained = itemQuantity(run.items, function (item) { return Number(item.id) === BONE_ID; });
            cumulative += gained;
            var items = (run.items || []).map(function (item) {
                return '<span class="drop-token' + (Number(item.id) === BONE_ID ? ' is-bone' : '') + '">' +
                    escapeHtml(localName(item)) + (Number(item.quantity) > 1 ? ' ×' + Number(item.quantity) : '') + '</span>';
            }).join('') || '<span class="drop-token is-empty">드랍 없음</span>';
            var encounter = run.encounter || {};
            var audit = run.audit || {};
            return '<article class="result-card">' +
                '<div class="result-index"><strong>제 ' + (index + 1) + '회</strong><span>' +
                (node.bait === 'tiger_meat' ? '호랑이 고기' : '일반 생고기') + '</span></div>' +
                '<div class="encounter"><strong>' + escapeHtml(tigerName(encounter.tiger)) + '</strong><span>' +
                '호골 천장 누적 ' + integer(audit.boneMissesBefore, 0) + ' → ' + integer(audit.boneMissesAfter, 0) + '</span></div>' +
                '<div class="drop-items">' + items + '</div>' +
                '<div class="bone-total">누적 <strong>' + cumulative + '</strong>개 호골</div>' +
                '</article>';
        }).join('');
        $('resultTitle').textContent = exact ? '최소 먹이 경로' : '추천 절약 경로';
        $('resultMeta').textContent = (exact ? '전체 경로 최적화 · ' : '구간별 최적화 · ') + '검사 상태 ' + explored.toLocaleString() + '개';
        $('resultEmpty').hidden = true;
        $('resultContent').hidden = false;
        $('searchMessage').textContent = exact
            ? '총 먹이 횟수를 최소화한 경로입니다. 횟수가 같다면 호랑이 고기를 덜 소비하는 경로를 우선합니다.'
            : '구간별 추천 경로입니다. 호골 20개를 초과하면 전체 최적 경로를 보장하지 않습니다.';
    }
    async function search() {
        if (TEST_DISABLED) return;
        if (!saveState) {
            $('searchMessage').textContent = '형산 호랑이 유인 계산에 필요한 세이브 상태가 없습니다. JSON 세이브를 불러오세요.';
            return;
        }
        var input = $('targetBones');
        var target = Math.max(1, Math.min(200, integer(input.value, 5)));
        input.value = target;
        var button = $('btnSearch');
        button.disabled = true;
        button.textContent = '탐색 중…';
        $('resultContent').hidden = true;
        $('resultEmpty').hidden = false;
        $('resultEmpty').textContent = '최소 먹이 경로를 탐색하고 있습니다.';
        $('resultMeta').textContent = '계산 중';
        $('searchMessage').textContent = '일반 생고기와 호랑이 고기의 혼합 경로를 확인하고 있습니다.';
        try {
            await NangmanTigerEngine.ensure();
            var result = await buildRoute(target);
            render(result.route, target, result.explored, result.exact);
        } catch (error) {
            console.error('[호골 드랍]', error);
            $('resultMeta').textContent = '탐색 실패';
            $('resultEmpty').hidden = false;
            $('resultEmpty').textContent = error && error.message ? error.message : String(error);
            $('searchMessage').textContent = '경로를 만들지 못했습니다. 세이브 상태 또는 목표 수량을 확인해 주세요.';
        } finally {
            button.disabled = TEST_DISABLED;
            button.textContent = TEST_DISABLED ? '검증 전 · 탐색 비활성화' : '최적 경로 찾기';
        }
    }

    let previewBusy=false;
    function localName(item){
      const id=Number(item && item.id);
      if(id===3065)return '호골';
      const name=String(item && item.name||('아이템 '+id));
      const terms={'虎肉':'호랑이 고기','虎骨':'호골','生肉':'생고기','虎皮':'호랑이 가죽','虎鞭':'호편','호피':'호랑이 가죽','호랑이 채찍':'호편','白虎':'백호'};
      return terms[name]||name;
    }
    async function previewTable(){
      if(TEST_DISABLED)return;
      if(!saveState){$('previewNotice').textContent='먼저 JSON 세이브를 연결해 주세요.';return;}
      if(previewBusy)return;
      previewBusy=true;
      $('btnPreview').disabled=true;
      const count=Math.max(1,Math.min(200,integer($('previewCount').value,30)));
      $('previewCount').value=count;
      $('previewNotice').textContent='일반 생고기와 호랑이 고기의 드랍표를 계산하고 있습니다.';
      $('previewResults').innerHTML='';
      try{
        await NangmanTigerEngine.ensure();
        for(const [bait,label] of [['raw_meat','일반 생고기'],['tiger_meat','호랑이 고기']]){
          const response=await NangmanTigerEngine.wildPreview({target:'tiger',bait:nativeBait(bait),count,seeds:saveState.seeds,values:saveState.values});
          if(!response||response.ok===false)throw new Error(response && response.error||'드랍표 계산 오류');
          const value=response.value!=null?response.value:response;
          const runs=value.runs||[];
          let bones=0;
          const rows=runs.map((run,i)=>{
            const acquired=itemQuantity(run.items,item=>Number(item.id)===3065); bones+=acquired;
            const encounter=run.encounter||{}, audit=run.audit||{};
            const items=(run.items||[]).map(item=>localName(item)+(Number(item.quantity)>1?' ×'+item.quantity:'')).join(' · ')||'드랍 없음';
            return '<tr><td>'+(i+1)+'</td><td>'+escapeHtml(tigerName(encounter.tiger))+'</td><td>'+escapeHtml(items)+'</td><td>'+integer(audit.boneMissesBefore,0)+' → '+integer(audit.boneMissesAfter,0)+'</td><td>'+bones+'</td></tr>';
          }).join('');
          const section=document.createElement('section');
          section.className='tiger-table-section';
          section.innerHTML='<h3>'+label+' · '+runs.length+'회 · 호골 '+bones+'개</h3><div class="tiger-table-scroll"><table><thead><tr><th>회차</th><th>등장</th><th>드랍 아이템</th><th>호골 천장</th><th>호골 누적</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
          $('previewResults').appendChild(section);
        }
        $('previewNotice').textContent='각 고기 종류만 연속 사용했을 때의 독립된 드랍표입니다. 실제로 섞어 사용하면 이후 결과가 달라집니다.';
      }catch(error){$('previewNotice').textContent='드랍표 계산 실패: '+String(error&&error.message||error)}
      finally{$('btnPreview').disabled=TEST_DISABLED;previewBusy=false;window.parent.postMessage({kind:'nangman-tiger-height',height:document.documentElement.scrollHeight},location.origin)}
    }
    function applySave(data){
      saveState=extractState(data);
      $('btnSearch').disabled=TEST_DISABLED||!saveState;
      $('btnPreview').disabled=TEST_DISABLED||!saveState;
      $('searchMessage').textContent=TEST_DISABLED?'테스트 중: 호골 드랍 계산 및 최적 경로의 인게임 검증 전까지 실행을 중단했습니다.':saveState?'형산 호랑이 유인 상태를 읽었습니다. 표시된 고기 종류와 순서를 지켜 주세요.':'형산 호랑이 유인 계산에 필요한 상태가 없습니다. JSON 세이브를 불러오세요.';
      $('previewNotice').textContent=TEST_DISABLED?'테스트 중: 드랍표 계산이 비활성화되었습니다.':saveState?'고기별 드랍표를 계산할 수 있습니다.':'세이브를 불러오면 드랍표를 확인할 수 있습니다.';
      $('resultContent').hidden=true;
      $('resultEmpty').hidden=false;
      $('resultEmpty').textContent=TEST_DISABLED?'호골 드랍은 테스트 중입니다. 검증 전까지 예측을 제공하지 않습니다.':'목표 호골 수량을 입력해 경로를 계산해 주세요.';
      $('previewResults').innerHTML='';
    }
    function init(){
      $('btnSearch').addEventListener('click',search);
      $('btnPreview').addEventListener('click',previewTable);
      $('targetBones').addEventListener('keydown',e=>{if(e.key==='Enter')search()});
      window.addEventListener('message',event=>{
        if(event.origin!==location.origin||event.source!==window.parent)return;
        if(event.data?.kind==='nangman-tiger-save')applySave(event.data.save||null);
        if(event.data?.kind==='nangman-tiger-theme')document.documentElement.dataset.theme=event.data.theme==='ink'?'ink':'paper';
      });
      const observer=new ResizeObserver(()=>window.parent.postMessage({kind:'nangman-tiger-height',height:document.documentElement.scrollHeight},location.origin));
      observer.observe(document.body);
      window.parent.postMessage({kind:'nangman-tiger-ready'},location.origin);
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();

})();
