/* Main-page tiger view. No iframe, document reload, or full-save postMessage. */
(function(root){'use strict';
const TEMPLATE="<div class=\"tiger-native-app\">\n        \n\n        <main class=\"drop-main\">\n            <section class=\"config-panel\" aria-labelledby=\"tigerConfigTitle\">\n                <div class=\"feature-section-head\">\n                    <div><span class=\"section-step\">01</span><div><small>호골 최적화</small><h2 id=\"tigerConfigTitle\">목표 설정</h2></div></div>\n                    <span class=\"local-badge\">브라우저 계산</span>\n                </div>\n                <div class=\"config-row tiger-config-row\">\n                    <div class=\"config-group target-count\">\n                        <label for=\"targetBones\">목표 호골 수량</label>\n                        <input id=\"targetBones\" type=\"number\" min=\"1\" max=\"200\" value=\"5\" inputmode=\"numeric\">\n                    </div>\n                    <div class=\"objective-copy\">\n                        <strong>최소 먹이 경로</strong>\n                        <span>1~20개는 전체 경로 탐색, 21~200개는 구간별 최적화 방식입니다.</span>\n                    </div>\n                    <div class=\"action-buttons\"><button id=\"btnSearch\" class=\"btn btn-primary\" type=\"button\">최적 경로 찾기</button></div>\n                </div>\n                <p id=\"searchMessage\" class=\"field-hint\" role=\"status\" aria-live=\"polite\">세이브를 불러오면 호골 드랍을 계산할 수 있습니다.</p>\n            </section>\n\n            <section id=\"resultPanel\" class=\"result-panel\" aria-labelledby=\"resultTitle\">\n                <div class=\"panel-header\"><div class=\"panel-title\"><span class=\"section-step\">02</span><h2 id=\"resultTitle\">고기 절약 경로</h2></div><span id=\"resultMeta\" class=\"result-meta\">계산 전</span></div>\n                <div id=\"resultEmpty\" class=\"result-empty\">목표 호골 수량을 입력한 후 최적 경로를 찾아 주세요.</div>\n                <div id=\"resultContent\" hidden>\n                    <div id=\"summaryGrid\" class=\"summary-grid\"></div>\n                    <div class=\"route-overview\"><span>실행 순서</span><strong id=\"routeOverview\"></strong></div>\n                    <div id=\"resultList\" class=\"result-list\" aria-live=\"polite\"></div>\n                </div>\n            </section>\n\n            <section class=\"precision-panel\" aria-labelledby=\"tigerTableTitle\"><div class=\"panel-title\"><span class=\"section-step\">03</span><h2 id=\"tigerTableTitle\">고기별 전체 드랍표</h2></div><p>일반 생고기만 연속 사용한 경우와 호랑이 고기만 연속 사용한 경우를 각각 계산합니다. 서로 독립적인 비교표입니다.</p><div class=\"config-row preview-controls\"><label>조회 회차 <input id=\"previewCount\" type=\"number\" min=\"1\" max=\"200\" value=\"30\"></label><button id=\"btnPreview\" class=\"btn btn-primary\" disabled type=\"button\">전체 드랍표 계산</button></div><p id=\"previewNotice\" class=\"field-hint\">JSON 세이브가 연결되면 계산할 수 있습니다.</p><div id=\"previewResults\"></div></section><section class=\"precision-panel\" aria-labelledby=\"precisionTitle\">\n                <div class=\"panel-title\"><span class=\"section-step\">04</span><h2 id=\"precisionTitle\">계산 기준</h2></div>\n                <p><strong>상태 반영:</strong> 고기를 줄 때마다 호랑이·백호 등장, 드랍 및 호골 천장 상태가 바뀝니다. 결과에 나온 먹이 종류와 순서를 따라야 합니다.</p>\n                <p><strong>최적화 범위:</strong> 목표 호골 20개 이하는 전체 혼합 경로를 탐색하며, 같은 길이에서는 호랑이 고기 소모가 적은 경로를 우선합니다. 21개 이상은 구간별 추천 경로로 전역 최적을 보장하지 않습니다.</p>\n                <p><strong>세이브 보호:</strong> 세이브를 읽어 계산만 수행하며 실제 세이브나 다른 시뮬레이터 상태를 수정하지 않습니다.</p>\n            </section>\n        </main>\n    </div>",STYLE="\n:host{\n --tiger-accent:#795b2e;--tiger-soft:color-mix(in srgb,var(--panel) 75%,var(--gold) 25%);\n color-scheme:light;font-family:system-ui,\"Malgun Gothic\",sans-serif;color:var(--text);\n}\n:host([data-theme=\"ink\"]){\n --tiger-accent:var(--gold);--tiger-soft:color-mix(in srgb,var(--panel) 75%,var(--gold) 25%);\n color-scheme:dark;\n}\n*{box-sizing:border-box}\n:host{margin:0;background:transparent;color:var(--text);font-size:14px;line-height:1.55}\nbutton,input{font:inherit;color:inherit}\nbutton{cursor:pointer}\nbutton:disabled{opacity:.52;cursor:not-allowed}\n.app-container,.drop-app{max-width:100%;margin:0;padding:0;min-width:0}\n.drop-main{display:grid;gap:14px;max-width:none;min-width:0}\n.drop-main>section{min-width:0;background:var(--panel);border:1px solid var(--border);border-radius:8px;padding:16px 18px}\n.feature-section-head,.panel-header,.panel-title{display:flex;align-items:center;gap:10px}\n.feature-section-head,.panel-header{justify-content:space-between}\n.feature-section-head{padding-bottom:12px;margin-bottom:14px;border-bottom:1px solid var(--border)}\n.feature-section-head>div{display:flex;align-items:center;gap:10px;min-width:0}\n.feature-section-head small{display:block;font-size:11px;color:var(--sub);letter-spacing:.02em}\n.feature-section-head h2,.panel-title h2{font-size:16px;line-height:1.35;color:var(--text);margin:0}\n.section-step{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;height:28px;width:28px;border-radius:6px;background:var(--tiger-soft);color:var(--tiger-accent);font-weight:750;font-size:12px}\n.local-badge,.result-meta{font-size:12px;color:var(--sub);background:var(--paper);border:1px solid var(--border);padding:5px 9px;border-radius:5px;white-space:normal}\n.config-row{display:flex;align-items:end;gap:12px;flex-wrap:wrap}\n.config-group{display:grid;gap:5px}\n.config-group label,.preview-controls label{font-size:13px;font-weight:600;color:var(--text)}\n.target-count{flex:0 0 150px}\ninput[type=\"number\"]{display:block;width:100%;max-width:180px;min-width:0;min-height:39px;padding:8px 10px;background:var(--paper);border:1px solid var(--border);border-radius:6px;outline:none}\ninput:focus-visible,button:focus-visible{outline:2px solid var(--gold);outline-offset:2px}\n.objective-copy{display:grid;flex:1 1 220px;gap:3px}\n.objective-copy strong{font-size:14px}\n.objective-copy span,.field-hint,.precision-panel p{font-size:13px;color:var(--sub);line-height:1.65}\n.action-buttons{display:flex;align-items:center}\n.btn{border:1px solid var(--border);background:var(--paper);color:var(--text);padding:9px 14px;border-radius:6px;min-height:39px;font-size:13px;font-weight:650}\n.btn-primary{background:#805d2e;border-color:#805d2e;color:#fffdf7}\n:host([data-theme=\"ink\"]) .btn-primary{background:var(--gold);border-color:var(--gold);color:#231e17}\n.btn:not(:disabled):hover{filter:brightness(.95)}\n.field-hint{margin:10px 0 0}\n.panel-header{margin-bottom:12px}\n.result-empty{background:var(--paper);border:1px dashed var(--border);border-radius:7px;padding:22px;text-align:center;color:var(--sub);min-height:90px;display:grid;place-items:center;font-size:13px}\n[hidden]{display:none!important}\n.summary-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin-bottom:12px}\n.summary-item{display:grid;gap:4px;min-width:0;padding:10px 12px;border:1px solid var(--border);border-radius:6px;background:var(--paper)}\n.summary-item span{font-size:12px;color:var(--sub)}\n.summary-item strong{font-size:15px;overflow-wrap:anywhere}\n.route-overview{display:grid;gap:5px;padding:11px 13px;border:1px solid var(--border);border-left:3px solid var(--gold);border-radius:6px;background:var(--tiger-soft);margin-bottom:12px}\n.route-overview span{font-size:12px;color:var(--sub);font-weight:650}\n.route-overview strong{font-size:13px;line-height:1.7;color:var(--text);overflow-wrap:anywhere}\n.result-list{display:grid;gap:9px}\n.result-card{display:grid;grid-template-columns:92px minmax(140px,1fr) minmax(0,1.7fr) 92px;align-items:center;gap:10px;min-width:0;background:var(--paper);border:1px solid var(--border);border-radius:7px;padding:11px 12px}\n.result-index strong,.encounter strong{display:block;font-size:13px}\n.result-index span{font-size:12px;color:var(--sub)}\n.encounter span{font-size:12px;color:var(--sub);line-height:1.55}\n.drop-items{display:flex;flex-wrap:wrap;gap:5px;min-width:0}\n.drop-token{display:inline-flex;padding:4px 7px;border-radius:5px;border:1px solid var(--border);background:var(--panel);color:var(--text);font-size:12px;overflow-wrap:anywhere}\n.drop-token.is-bone{background:var(--tiger-soft);border-color:var(--gold);color:var(--text);font-weight:750}\n.drop-token.is-empty{color:var(--sub)}\n.bone-total{font-size:12px;text-align:right;color:var(--sub)}\n.bone-total strong{font-size:16px;color:var(--tiger-accent)}\n.preview-controls{margin-top:12px}\n.preview-controls label{display:grid;gap:5px}\n.precision-panel p{margin:8px 0 0;padding:0}\n.tiger-table-section{margin:15px 0 0;min-width:0}\n.tiger-table-section h3{font-size:14px;margin:0 0 7px;color:var(--text)}\n.tiger-table-scroll{overflow:auto;max-height:520px;border:1px solid var(--border);border-radius:7px}\n.tiger-table-scroll table{border-collapse:collapse;width:100%;min-width:510px;font-size:12px;text-align:left}\n.tiger-table-scroll th,.tiger-table-scroll td{padding:10px 11px;border-bottom:1px solid var(--border);vertical-align:top;color:var(--text)}\n.tiger-table-scroll th{position:sticky;top:0;background:var(--paper);z-index:1;font-size:12px}\n.tiger-table-scroll tr:last-child td{border-bottom:0}\n.tiger-table-scroll tbody tr:nth-child(even){background:color-mix(in srgb,var(--paper) 60%,transparent)}\n@media(max-width:850px){\n .result-card{grid-template-columns:95px minmax(0,1fr) 80px}\n .drop-items{grid-column:1/-1;grid-row:2}\n .summary-grid{grid-template-columns:repeat(2,minmax(0,1fr))}\n}\n@media(max-width:560px){\n .drop-main>section{padding:13px 12px}\n .feature-section-head,.panel-header{align-items:flex-start}\n .config-row{align-items:stretch}\n .target-count{flex:1 1 100%}\n input[type=\"number\"]{max-width:none}\n .objective-copy{flex:1 1 100%}\n .action-buttons,.action-buttons .btn,.preview-controls button{width:100%}\n .summary-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}\n .summary-item{padding:9px}\n .result-card{grid-template-columns:1fr 1fr;gap:7px}\n .drop-items{grid-column:1/-1;grid-row:auto}\n .bone-total{grid-column:1/-1;text-align:left}\n .panel-header{flex-wrap:wrap}\n .feature-section-head h2,.panel-title h2{font-size:15px}\n}\n\n:host{display:block;min-width:0;max-width:100%;font:inherit}.tiger-table-scroll{max-height:none;overflow:visible}.tiger-table-scroll table{min-width:0;table-layout:fixed;overflow-wrap:anywhere}.tiger-table-scroll th{position:static}.tiger-table-scroll td,.tiger-table-scroll th{padding:8px 5px;white-space:normal}.result-card{grid-template-columns:minmax(0,92px) minmax(0,1fr) minmax(0,1.7fr) minmax(0,92px)}@media(max-width:700px){.result-card{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.drop-items,.bone-total{grid-column:1/-1;text-align:left}.tiger-table-scroll table,.tiger-table-scroll tbody{display:block;width:100%}.tiger-table-scroll thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.tiger-table-scroll tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));padding:8px;border-bottom:1px solid var(--border);gap:5px}.tiger-table-scroll td{display:block;min-width:0;border:0;padding:4px}.tiger-table-scroll td:nth-child(3){grid-column:1/-1}.tiger-table-scroll td::before{display:block;color:var(--sub);font-size:11px;content:attr(data-label)}.feature-section-head,.panel-title{flex-wrap:wrap}.summary-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}";
const BONE_ID=3065,TIGER_MEAT_NAME='虎肉';
function create(){
 const node=document.createElement('section');node.className='tiger-native-host';
 const view=node.attachShadow({mode:'open'});view.innerHTML='<style>'+STYLE+'</style>'+TEMPLATE;
 const $=id=>view.getElementById(id);let saveState=null,version=-1,worker=null,request=0,busy=false;
 const pageSize=100;
 function mountPages(host,rows,markup){
  let page=0;const pages=Math.max(1,Math.ceil(rows.length/pageSize));
  const content=document.createElement('div'),nav=document.createElement('div');
  nav.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:10px 0';
  const prev=document.createElement('button'),next=document.createElement('button'),status=document.createElement('span');
  for(const button of [prev,next]){button.type='button';button.className='btn';button.style.minHeight='42px';}
  prev.textContent='이전';next.textContent='다음';status.setAttribute('aria-live','polite');nav.append(prev,status,next);
  function paint(){content.innerHTML=markup(rows.slice(page*pageSize,(page+1)*pageSize));status.textContent=(page+1)+' / '+pages+' 페이지 · '+rows.length+'회';prev.disabled=page===0;next.disabled=page===pages-1;}
  prev.onclick=()=>{if(page>0){page--;paint();}};next.onclick=()=>{if(page+1<pages){page++;paint();}};
  host.replaceChildren(content);if(pages>1)host.append(nav);paint();
 }
 function releaseWorker(){const previous=worker;worker=null;if(previous){previous.onmessage=previous.onerror=previous.onmessageerror=null;previous.terminate();}}
    function root(data) { const seen=new Set();while(data&&typeof data==='object'&&!seen.has(data)){seen.add(data);if(Array.isArray(data)){data=data[0];continue;}if(data.Rnds)return data;if(data.data&&typeof data.data==='object'){data=data.data;continue;}break;}return data; }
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
        const cards = route.map(function (node, index) {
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
        });
        mountPages($('resultList'),cards,rows=>'<div class="result-list">'+rows.join('')+'</div>');
        $('resultTitle').textContent = exact ? '최소 먹이 경로' : '추천 절약 경로';
        $('resultMeta').textContent = (exact ? '전체 경로 최적화 · ' : '구간별 최적화 · ') + '검사 상태 ' + explored.toLocaleString() + '개';
        $('resultEmpty').hidden = true;
        $('resultContent').hidden = false;
        $('searchMessage').textContent = exact
            ? '총 먹이 횟수를 최소화한 경로입니다. 횟수가 같다면 호랑이 고기를 덜 소비하는 경로를 우선합니다.'
            : '구간별 추천 경로입니다. 호골 20개를 초과하면 전체 최적 경로를 보장하지 않습니다.';
    }

    function localName(item){
      const id=Number(item && item.id);
      if(id===3065)return '호골';
      const name=String(item && item.name||('아이템 '+id));
      const terms={'虎肉':'호랑이 고기','虎骨':'호골','生肉':'생고기','虎皮':'호랑이 가죽','虎鞭':'호편','호피':'호랑이 가죽','호랑이 채찍':'호편','白虎':'백호'};
      return terms[name]||name;
    }

 function setBusy(value){busy=value;$('btnSearch').disabled=value||!saveState;$('btnPreview').disabled=value||!saveState;$('btnSearch').textContent=value?'계산 중…':'최적 경로 찾기';}
 function reset(){
  releaseWorker();request++;setBusy(false);
  $('resultContent').hidden=true;$('resultEmpty').hidden=false;$('resultEmpty').textContent='목표 호골 수량을 입력해 경로를 계산해 주세요.';$('resultMeta').textContent='계산 전';$('resultList').replaceChildren();$('summaryGrid').replaceChildren();$('routeOverview').textContent='';$('previewResults').replaceChildren();
  $('searchMessage').textContent=saveState?'형산 호랑이 유인 상태를 읽었습니다.':'형산 호랑이 유인 계산에 필요한 상태가 없습니다. JSON 세이브를 불러오세요.';
  $('previewNotice').textContent=saveState?'고기별 드랍표를 계산할 수 있습니다.':'세이브를 불러오면 드랍표를 확인할 수 있습니다.';
 }
 function renderTables(tables){
  $('previewResults').replaceChildren();
  for(const {bait,runs} of tables){
   const label=bait==='raw_meat'?'일반 생고기':'호랑이 고기';let bones=0;
   const labels=['회차','등장','드랍 아이템','호골 천장','호골 누적'];
   const rows=runs.map((run,i)=>{bones+=itemQuantity(run.items,item=>Number(item.id)===BONE_ID);const audit=run.audit||{};const values=[i+1,tigerName(run.encounter?.tiger),(run.items||[]).map(item=>localName(item)+(Number(item.quantity)>1?' ×'+item.quantity:'')).join(' · ')||'드랍 없음',integer(audit.boneMissesBefore,0)+' → '+integer(audit.boneMissesAfter,0),bones];return '<tr>'+values.map((v,j)=>'<td data-label="'+labels[j]+'">'+escapeHtml(v)+'</td>').join('')+'</tr>'});
   const section=document.createElement('section');section.className='tiger-table-section';const heading=document.createElement('h3'),pages=document.createElement('div');heading.textContent=label+' · '+runs.length+'회 · 호골 '+bones+'개';section.append(heading,pages);mountPages(pages,rows,items=>'<div class="tiger-table-scroll"><table><thead><tr>'+labels.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+items.join('')+'</tbody></table></div>');$('previewResults').append(section);
  }
  $('previewNotice').textContent='각 고기 종류만 연속 사용했을 때의 독립된 드랍표입니다. 실제로 섞어 사용하면 이후 결과가 달라집니다.';
 }
 function calculate(op){
  if(busy||!saveState)return;
  const id=++request,target=Math.max(1,Math.min(200,integer($('targetBones').value,5))),count=Math.max(1,Math.min(200,integer($('previewCount').value,30)));
  $('targetBones').value=target;$('previewCount').value=count;
  setBusy(true);const notice=$(op==='route'?'searchMessage':'previewNotice');notice.textContent='계산 중입니다.';
  if(op==='route'){$('resultContent').hidden=true;$('resultEmpty').hidden=false;$('resultEmpty').textContent='최소 먹이 경로를 탐색하고 있습니다.';$('resultMeta').textContent='계산 중';}
  let current=null;
  const active=()=>id===request&&worker===current;
  const finish=()=>{if(!active())return;releaseWorker();setBusy(false);};
  const fail=message=>{if(!active())return;notice.textContent=message;if(op==='route'){$('resultMeta').textContent='탐색 실패';$('resultEmpty').textContent=message;}else $('previewResults').replaceChildren();finish();};
  try{
   if(!worker)worker=new Worker(new URL('./engine/tiger-native-worker.js?rev=1',document.baseURI));
   current=worker;
   current.onmessage=e=>{if(!active()||e.data?.id!==id)return;if(e.data.progress){notice.textContent=e.data.progress;return;}if(e.data.error){fail(e.data.error);return;}try{const result=e.data.result;if(op==='route')render(result.route,target,result.explored,result.exact);else renderTables(result);}catch{fail('계산 결과 표시 오류');}finally{finish();}};
   current.onerror=()=>fail('호골 계산 엔진을 불러오지 못했습니다.');
   current.onmessageerror=()=>fail('호골 계산 결과를 읽지 못했습니다.');
   current.postMessage({id,op,state:saveState,target,count});
  }catch{fail('호골 계산 엔진을 시작하지 못했습니다.');}
 }
 $('btnSearch').onclick=()=>calculate('route');$('btnPreview').onclick=()=>calculate('preview');$('targetBones').onkeydown=e=>{if(e.key==='Enter')calculate('route')};
 reset();
 return {node,apply(data,nextVersion,theme){node.dataset.theme=theme==='ink'?'ink':'paper';if(version===nextVersion)return;version=nextVersion;saveState=extractState(data);reset();},dispose(){saveState=null;reset();node.remove();}};
}
root.NangmanTigerNative=Object.freeze({create});
})(window);
