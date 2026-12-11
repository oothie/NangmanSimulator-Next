/* Native tiger search worker: only necessary runtime state is passed from the host. */
'use strict';
self.window=self;
importScripts('../vendor/sanbujin/drops/wild-core.js?rev=tiger-original-20261207','./tiger-sbj-adapter.js?rev=tiger-original-20261207');
const BONE_ID=3065,EXACT_TARGET_LIMIT=20,ROLLING_CHUNK_SIZE=10,SEARCH_LIMIT=120000;
let progress=()=>{},busy=false;
    function integer(value, fallback) {
        var number = Number(value);
        return Number.isFinite(number) ? Math.trunc(number) : fallback;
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
            bait: bait,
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
            var best=seen[stateKey(node)];
            if(best&&(best.steps<node.steps||(best.steps===node.steps&&best.tigerUses<node.tigerUses)))continue;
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
                progress((progressLabel || '혼합 경로 탐색 중') + ' · 검사 상태 ' + explored.toLocaleString() + '개…');
                await new Promise(function (resolve) { window.setTimeout(resolve, 0); });
            }
        }
        throw new Error('실행 가능한 호골 경로를 찾지 못했습니다');
    }
    async function buildRoute(target, saveState) {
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
            progress('완료 ' + completed + ' / ' + target + '개 호골 구간별 최적화 완료');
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

function publicRun(run){
 return {items:(run.items||[]).map(({id,name,quantity})=>({id,name,quantity})),encounter:{tiger:run.encounter?.tiger},audit:{boneMissesBefore:run.audit?.boneMissesBefore,boneMissesAfter:run.audit?.boneMissesAfter}};
}
self.onmessage=async e=>{
 const {id,op,state,target,count}=e.data||{};
 if(busy)return;
 busy=true;progress=message=>self.postMessage({id,progress:message});
 try{
  if(!state?.seeds||!state?.values)throw Error('계산에 필요한 저장 상태가 없습니다.');
  if(op==='route'){
   const result=await buildRoute(Math.max(1,Math.min(200,integer(target,5))),state);
   self.postMessage({id,result:{route:result.route.map(n=>({bait:n.bait,run:publicRun(n.run)})),explored:result.explored,exact:result.exact}});
  }else if(op==='preview'){
   const tables=[];
   for(const bait of ['raw_meat','tiger_meat']){
    const response=await NangmanTigerEngine.wildPreview({target:'tiger',bait,count:Math.max(1,Math.min(200,integer(count,30))),seeds:state.seeds,values:state.values});
    if(!response||response.ok===false)throw Error('드랍표 계산 오류');
    tables.push({bait,runs:response.value.runs.map(publicRun)});
   }
   self.postMessage({id,result:tables});
  }else throw Error('지원하지 않는 계산입니다.');
 }catch(error){self.postMessage({id,error:String(error?.message||'호골 계산 오류')});}
 finally{busy=false;progress=()=>{};}
};
