/* Native manual wash module. Calculation code retained from v350; scoped DOM and direct save input. */
export function createManualWash(){
 const node=document.createElement('section');node.className='native-manual-wash';
 const shadow=node.attachShadow({mode:'open'});
 shadow.innerHTML="<style>:host{display:block;width:100%;min-width:0;max-width:100%;container-type:inline-size;container-name:nw-manual}:host([hidden]){display:none!important}.nw-document{min-width:0;max-width:100%;box-sizing:border-box}.nw-document *{box-sizing:border-box}\n\n.nw-document{font-family:Arial,\"Malgun Gothic\",sans-serif;background:#f4f6f8;color:#20242a;margin:0}\nmain{max-width:1500px;margin:auto;padding:18px}.card{background:#fff;border:1px solid #d4d9df;border-radius:12px;padding:14px;margin:12px 0}\nh1{margin:0 0 4px;font-size:24px}h2{font-size:18px;margin:0 0 10px}.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}\n.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px}\nselect,input,button{font:inherit;padding:8px;border:1px solid #bfc6ce;border-radius:7px;background:white}\nbutton{cursor:pointer}button.primary{background:#355f9a;color:white;border-color:#355f9a;font-weight:700}\n.small{font-size:12px;color:#69717b}.good{background:#e4f5e7;border:1px solid #9ac9a0;padding:9px;border-radius:8px}\n.warn{background:#fff1bd;border:1px solid #dfc166;padding:9px;border-radius:8px}.bad{background:#ffe2df;border:1px solid #d89a93;padding:9px;border-radius:8px}\n.scroll{overflow:auto;border:1px solid #ccd1d7;border-radius:8px;max-height:70vh}table{border-collapse:collapse;white-space:nowrap;width:max-content;min-width:100%;font-size:12px}\nth,td{border:1px solid #ccd1d7;padding:5px 7px}th{position:sticky;top:0;background:#eef1f4;z-index:2}\n.q1{background:#fff}.q2{background:#dff2df}.q3{background:#dceaff}.q4{background:#eadcff}\n.badge{display:inline-block;padding:2px 7px;border:1px solid #aeb5bd;border-radius:999px;margin:1px}.num{text-align:right;background:#f7f8fa}\n.tabs{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:9px}.tabs button.active{background:#e8eef7;font-weight:700}.pane{display:none}.pane.active{display:block}\n\n#simPane.active{height:calc(100vh - 185px);overflow:hidden}\n.sim-workspace{display:grid;grid-template-columns:minmax(560px,1.05fr) minmax(520px,.95fr);gap:10px;height:100%;min-height:0}\n.sim-left,.sim-right{min-height:0;overflow:hidden;border:1px solid #d4d9df;border-radius:10px;background:#fff;padding:10px}\n.sim-left{display:grid;grid-template-rows:minmax(0,1fr) minmax(0,1fr);gap:8px}\n.sim-right{display:grid;grid-template-rows:36px 64px 72px 286px 40px 64px 116px;gap:7px;align-content:start}\n.sim-right>.sim-compact-row{min-height:0}\n.sim-right>.card{min-height:0;box-sizing:border-box;overflow:hidden}\n.sim-left-top,.sim-left-log{min-height:0;overflow:hidden;display:flex;flex-direction:column}.sim-left-top{border-bottom:1px solid #e0e4e8;padding-bottom:8px}.sim-left-log{padding-top:2px}\n.sim-left table,.sim-right table{font-size:11px}.sim-left th,.sim-left td,.sim-right th,.sim-right td{padding:4px 5px}\n.sim-compact-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.sim-compact-row button,.sim-compact-row input,.sim-compact-row select{padding:5px 7px;font-size:12px}.sim-inline-run{display:inline-flex;align-items:center;gap:4px;white-space:nowrap;flex:0 0 auto}.sim-inline-run label{display:inline-flex;align-items:center;gap:4px;white-space:nowrap;margin:0}\n#simSlots{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;grid-auto-rows:minmax(112px,auto)}#simSlots>div{min-height:112px!important;padding:7px!important;box-sizing:border-box}\n#simSummary{margin:0!important;padding:7px;font-size:12px;height:64px;box-sizing:border-box;overflow:auto;white-space:normal;overflow-wrap:anywhere}\n#simExchangePreview{margin:0!important;height:64px;max-height:none;box-sizing:border-box;overflow:auto;white-space:normal;overflow-wrap:anywhere;padding:4px 2px}\n#simSlots{max-height:none;overflow:visible;align-content:start}\n#simFindTalentResult{display:block;flex:1 1 100%;min-width:0;max-height:54px;overflow:auto;white-space:normal;overflow-wrap:anywhere;line-height:1.45;padding-right:3px}\n#simRecentLog{font-size:12px;line-height:1.5;flex:1;min-height:0;overflow:auto;border:1px solid #d7dce2;border-radius:8px;background:#fafbfc;padding:6px}#simRecentLog>div{padding:5px 6px;border-bottom:1px solid #e4e7eb}#simRecentLog>div:last-child{border-bottom:0}\n.sim-cost-badge{display:inline-block;padding:2px 6px;border-radius:999px;background:#eef3f8;border:1px solid #c9d4df;font-size:11px}\n@container nw-manual (max-width:1100px){#simPane.active{height:auto;overflow:visible}.sim-workspace{grid-template-columns:1fr;height:auto}.sim-left,.sim-right{overflow:visible}.sim-right{display:flex;flex-direction:column}.sim-right>.card{overflow:visible}#simSummary,#simExchangePreview{height:auto;max-height:96px}#simSlots{max-height:none;overflow:visible}#simFindTalentResult{max-height:96px}}\n\n.sim-exchange-icon{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;margin-left:5px;vertical-align:middle;border-radius:50%;background:#d62828;box-shadow:0 0 0 2px rgba(214,40,40,.16);flex:0 0 auto}.sim-exchange-icon svg{width:15px;height:15px;display:block}.sim-exchange-icon path{fill:none;stroke:#fff;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}\n\n.n-subtabs{display:flex;gap:6px;margin:0 0 10px;flex-wrap:wrap}\n.n-subtabs button.active{font-weight:800;border-color:#555;background:#eef1f5}\n.n-subpane{display:none}.n-subpane.active{display:block}\n\n.module-switch{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0}\n.module-switch button{padding:9px 14px}\n.module-switch button.active{background:#355f9a;color:#fff;border-color:#355f9a;font-weight:700}\n.module-pane{display:none}\n.module-pane.active{display:block}\n#equipmentModule{margin-top:8px}\n#equipmentFrame{\n  display:block;width:100%;height:760px;min-height:760px;\n  border:0;border-radius:0;background:#f4f6f8;overflow:hidden\n}\n.integrated-subtitle{font-size:12px;color:#69717b;margin:0 0 6px}\n\n\n\n#washModule input[type=\"file\"]{display:none!important}\n#washModule label[for*=\"file\"],#washModule label[for*=\"File\"]{display:none!important}\n#equipmentFrame{background:#f4f6f8!important}\n\n\n#saveFile,#loadFileBtn{display:none!important}\n#washModule .card:first-of-type .row{align-items:center}\n#sharedSaveCard{margin-bottom:8px}\n\n\n.shared-save-bar{\n  display:flex;\n  align-items:center;\n  gap:8px;\n  flex-wrap:wrap;\n  margin:4px 0 8px;\n  padding:6px 8px;\n  background:#fff;\n  border:1px solid #d4d9df;\n  border-radius:8px;\n}\n.shared-save-btn{\n  display:inline-block;\n  padding:7px 12px;\n  border:1px solid #355f9a;\n  border-radius:7px;\n  background:#355f9a;\n  color:#fff;\n  cursor:pointer;\n  font-weight:700;\n}\n.shared-save-btn:hover{background:#2d5183}\n.shared-save-name{font-size:12px;color:#69717b}\n.shared-save-status{font-size:12px;color:#69717b}\n#sharedSaveBar.loaded{display:none!important}\n\n\n\n.character-shell{margin-top:8px}\n.character-role-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:7px;margin:8px 0 12px}\n.character-role-btn{background:#fff;border:1px solid #d4d9df;border-radius:9px;padding:9px 10px;text-align:left;cursor:pointer}\n.character-role-btn:hover{background:#f5f7fa}.character-role-btn.active{background:#eef4fb;border-color:#355f9a;outline:1px solid #b8cbe3}\n.character-role-name{font-weight:700;font-size:13px}.character-role-meta{font-size:11px;color:#69717b;margin-top:3px}\n.character-sections{display:grid;grid-template-columns:repeat(auto-fit,minmax(360px,1fr));gap:8px;align-items:start}\n.character-card{background:#fff;border:1px solid #d4d9df;border-radius:10px;padding:10px;min-width:0}\n.character-card h3{margin:0 0 8px;font-size:14px}.character-kv{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px 10px;font-size:12px}\n.character-kv>div{padding:4px 0;border-bottom:1px solid #eef0f2}.character-kv b{display:inline-block;min-width:72px}\n.character-table{width:100%;border-collapse:collapse;font-size:12px}.character-table th,.character-table td{border-bottom:1px solid #e1e4e8;padding:6px;text-align:left;vertical-align:top}.character-table th{background:#eef1f4}\n.char-pill{display:inline-block;border:1px solid #ccd2d8;border-radius:999px;background:#fff;padding:2px 7px;margin:2px;font-size:11px}\n.char-active{font-weight:700;color:#245d96}.char-muted{color:#69717b;font-size:11px}.char-full{grid-column:1/-1}\n.character-overview{display:grid;gap:10px}.character-overview h3{margin:0 0 7px;font-size:14px}.character-table-wrap{width:100%;overflow-x:auto;border:1px solid #e2e6ea;border-radius:8px}.character-table-wrap .character-table{margin:0;min-width:max-content}.character-table .num{text-align:right;font-variant-numeric:tabular-nums}.character-table .main-row td{background:#f8fbff}.character-source-note{margin-top:7px;padding:7px 9px;background:#f6f8fa;border:1px solid #e2e6ea;border-radius:7px;font-size:11px;line-height:1.55}.character-section-gap{margin-top:10px}\n@container nw-manual (max-width:760px){.character-sections{grid-template-columns:1fr}.character-kv{grid-template-columns:1fr}}\n\n\n\n#characterModule .card{padding:9px 11px!important}\n.character-overview{gap:6px!important;margin-top:6px!important}\n.character-overview>section,.character-card{border:1px solid #dde2e7!important;border-radius:7px!important;background:#fff!important;margin:0!important;padding:0!important;overflow:hidden}\n.character-overview>section>h3,.character-card>h3{margin:0!important;padding:7px 10px!important;font-size:12px!important;line-height:1.35!important;background:#f5f7f9!important;cursor:pointer!important;user-select:none;display:flex;align-items:center;justify-content:space-between;gap:8px}\n.character-overview>section>h3::after,.character-card>h3::after{content:'▾';font-size:11px;color:#7b838c}\n.character-overview>section.char-fold-collapsed>h3::after,.character-card.char-fold-collapsed>h3::after{content:'▸'}\n.character-overview>section>*:not(h3),.character-card>*:not(h3){margin-left:8px!important;margin-right:8px!important}\n.character-overview>section>*:last-child,.character-card>*:last-child{margin-bottom:8px!important}\n.char-fold-collapsed>*:not(h3){display:none!important}\n.character-table-wrap{max-width:100%!important;max-height:300px!important;overflow:auto!important;border-radius:6px!important}\n.character-table{font-size:10.5px!important;width:max-content!important;min-width:100%!important}\n.character-table th,.character-table td{padding:3px 5px!important;line-height:1.25!important;white-space:nowrap!important}\n.character-table th:first-child,.character-table td:first-child{position:sticky;left:0;z-index:2;background:#fff!important}\n.character-table th:first-child{background:#eef1f4!important;z-index:3}\n.character-source-note{padding:5px 7px!important;margin-top:5px!important;font-size:10.5px!important;line-height:1.4!important}\n.character-role-grid{display:grid!important;grid-template-columns:repeat(auto-fill,minmax(145px,1fr))!important;gap:5px!important;margin-top:7px!important}\n.character-role-btn{padding:6px 8px!important;min-height:0!important}\n.character-role-name{font-size:11px!important}.character-role-meta{font-size:9.5px!important;margin-top:2px!important}\n.character-sections{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important;margin-top:7px!important}\n.character-card.char-full{grid-column:1/-1!important}\n.character-kv{gap:4px!important;padding-top:6px!important}.character-kv>div{padding:4px 6px!important;font-size:10.5px!important}\n.character-fold-tools{display:flex;gap:5px;flex-wrap:wrap;margin-top:6px}\n.character-fold-tools button{padding:4px 8px;font-size:10.5px;border:1px solid #cbd1d7;border-radius:6px;background:#fff;cursor:pointer}\n@container nw-manual (max-width:760px){.character-sections{grid-template-columns:1fr!important}.character-card.char-full{grid-column:auto!important}.character-table-wrap{max-height:260px!important}}\n\n\n/* 상태 시뮬레이터: Roboking식 단일 흐름/밀도. 데이터 로직은 기존 확장 기능을 그대로 사용. */\n#characterModule{--rk-line:#d9dde2;--rk-bg:#f6f7f8;--rk-text:#25292e;--rk-muted:#6b7280;--rk-accent:#315d8a}\n#characterModule .rk-character-page{max-width:1180px;margin:0 auto;padding:0 2px 16px}\n#characterModule .rk-char-toolbar{display:flex;justify-content:flex-end;align-items:center;min-height:30px;margin:0 0 6px}\n#characterModule .rk-char-box{border:1px solid var(--rk-line);border-radius:8px;background:#fff;margin:0 0 8px;overflow:hidden}\n#characterModule .rk-char-box>summary{list-style:none;cursor:pointer;font-weight:700;font-size:13px;padding:8px 10px;background:var(--rk-bg);display:flex;align-items:center;gap:6px;user-select:none}\n#characterModule .rk-char-box>summary::-webkit-details-marker{display:none}\n#characterModule .rk-char-box>summary::before{content:'▾';font-size:11px;color:var(--rk-muted)}\n#characterModule .rk-char-box:not([open])>summary::before{content:'▸'}\n#characterModule .rk-char-box>#characterOverview,#characterModule .rk-char-box>#characterRoleGrid,#characterModule .rk-char-box>#characterDetail{margin:0}\n#characterModule .character-overview{display:block!important;padding:7px!important}\n#characterModule .character-overview>section{margin:0 0 6px!important}\n#characterModule .character-overview>section:last-child{margin-bottom:0!important}\n#characterModule .character-overview>section>h3,#characterModule .character-card>h3{background:#fff!important;border-bottom:1px solid #e7e9ec!important;padding:7px 9px!important;font-size:12px!important}\n#characterModule .character-overview>section,.character-card{border:1px solid var(--rk-line)!important;border-radius:7px!important;box-shadow:none!important}\n#characterModule .character-role-grid{display:flex!important;flex-wrap:wrap!important;gap:5px!important;margin:0!important;padding:8px 8px 6px!important;border-bottom:1px solid #eceef0}\n#characterModule .character-role-btn{display:inline-flex!important;align-items:center!important;gap:6px!important;width:auto!important;min-width:0!important;min-height:0!important;padding:5px 9px!important;border:1px solid #cfd4da!important;border-radius:999px!important;background:#fff!important;white-space:nowrap}\n#characterModule .character-role-btn:hover{background:#f5f7f9!important}\n#characterModule .character-role-btn.active{background:#edf3f9!important;border-color:var(--rk-accent)!important;outline:0!important;box-shadow:inset 0 0 0 1px rgba(49,93,138,.10)}\n#characterModule .character-role-name{font-size:11.5px!important;line-height:1.2}\n#characterModule .character-role-meta{font-size:10px!important;line-height:1.2!important;margin:0!important;color:var(--rk-muted)}\n#characterModule #characterDetail{padding:7px}\n#characterModule .character-sections{display:block!important;margin:0!important}\n#characterModule .character-card{margin:0 0 6px!important;padding:0!important;overflow:hidden}\n#characterModule .character-card:last-child{margin-bottom:0!important}\n#characterModule .character-card.char-full{grid-column:auto!important}\n#characterModule .character-kv{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:0!important;padding:4px 7px 7px!important}\n#characterModule .character-kv>div{padding:5px 7px!important;border-bottom:1px solid #eef0f2!important;font-size:11px!important;min-width:0}\n#characterModule .character-kv b{display:block!important;min-width:0!important;margin-bottom:2px;color:var(--rk-muted);font-size:10px;font-weight:600}\n#characterModule .character-table-wrap{margin:6px 7px 7px!important;max-height:none!important;overflow-x:auto!important;overflow-y:visible!important;border:1px solid #e3e6e9!important;border-radius:6px!important}\n#characterModule .character-table{font-size:10.5px!important;width:100%!important;min-width:0!important;table-layout:auto!important}\n#characterModule .character-table th,#characterModule .character-table td{padding:4px 6px!important;line-height:1.3!important;white-space:normal!important;overflow-wrap:anywhere!important;word-break:keep-all!important}\n#characterModule .character-table th{background:#f4f5f6!important;font-weight:650}\n#characterModule .character-table th:first-child,#characterModule .character-table td:first-child{position:static!important}\n#characterModule .character-source-note{margin:5px 7px 7px!important;padding:5px 7px!important;background:#fafafa!important;border:1px solid #e8eaed!important;border-radius:5px!important;font-size:10px!important;line-height:1.45!important;color:#5f6670}\n#characterModule .char-pill{border-radius:5px!important;padding:3px 6px!important;margin:2px!important;font-size:10.5px!important;background:#f8f9fa!important}\n#characterModule .character-fold-tools{margin:0!important;gap:4px!important}\n#characterModule .character-fold-tools button{padding:4px 8px!important;border-radius:999px!important;background:#fff!important;font-size:10px!important}\n#characterModule .char-muted{font-size:10px!important;color:var(--rk-muted)}\n#characterModule .character-overview>.warn,#characterModule #characterRoleGrid>.warn{margin:8px}\n@container nw-manual (max-width:900px){#characterModule .character-kv{grid-template-columns:repeat(2,minmax(0,1fr))!important}}\n@container nw-manual (max-width:560px){#characterModule .character-kv{grid-template-columns:1fr!important}#characterModule .rk-char-toolbar{justify-content:flex-start}}\n\n\n/* v2.64: wide-table and folding fixes */\n#characterModule, #characterModule .character-overview, #characterModule .character-sections,\n#characterModule .character-card, #characterModule section { min-width:0!important; max-width:100%!important; box-sizing:border-box!important; }\n#characterModule .character-table-wrap{\n  width:100%!important; max-width:100%!important; overflow-x:auto!important; overflow-y:visible!important;\n  -webkit-overflow-scrolling:touch!important; scrollbar-gutter:stable both-edges!important;\n}\n#characterModule .character-table{\n  width:max-content!important; min-width:100%!important; max-width:none!important; table-layout:auto!important;\n}\n#characterModule .character-table th,#characterModule .character-table td{\n  white-space:nowrap!important; overflow-wrap:normal!important; word-break:keep-all!important;\n}\n#characterModule .character-table th{max-width:180px; white-space:normal!important;}\n#characterModule .character-table td.num,\n#characterModule .character-table td[data-now],\n#characterModule .character-table td[data-cap]{white-space:nowrap!important; word-break:normal!important;}\n#characterModule .character-overview>section>h3,\n#characterModule .character-card>h3{cursor:pointer;user-select:none}\n#characterModule .character-overview>section>h3::after,\n#characterModule .character-card>h3::after{content:'▾';float:right;color:#8a929a;font-weight:400}\n#characterModule .character-overview>section.char-fold-collapsed>h3::after,\n#characterModule .character-card.char-fold-collapsed>h3::after{content:'▸'}\n@container nw-manual (max-width:760px){\n  #characterModule .character-table{font-size:10px!important}\n  #characterModule .character-table th,#characterModule .character-table td{padding:4px 5px!important}\n}\n\n\nmain{max-width:1800px!important;width:100%!important;box-sizing:border-box!important}\n#characterModule{width:100%!important;max-width:none!important}\n#characterModule .rk-character-page,#characterModule .character-shell{max-width:none!important;width:100%!important;margin:0!important}\n#characterModule .character-sections{width:100%!important}\n#characterModule .character-table-wrap{max-width:100%!important;width:100%!important;overflow-x:auto!important}\n\n\n/* v2.64 final character-status table pass: remove legacy margin+100% clipping collision. */\n#characterModule .rk-character-page{\n  width:100%!important;max-width:none!important;padding-left:0!important;padding-right:0!important;box-sizing:border-box!important;\n}\n#characterModule .rk-char-box,#characterModule .character-overview>section,#characterModule .character-card{\n  width:100%!important;max-width:100%!important;box-sizing:border-box!important;overflow:visible!important;\n}\n/* Old v2.16 rule added 8px side margins to every card child. Cancel it globally. */\n#characterModule .character-overview>section>*:not(h3),\n#characterModule .character-card>*:not(h3){\n  margin-left:0!important;margin-right:0!important;box-sizing:border-box!important;\n}\n#characterModule .character-table-wrap{\n  display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;\n  margin:8px 0 10px!important;padding:0!important;box-sizing:border-box!important;\n  overflow-x:auto!important;overflow-y:visible!important;scrollbar-gutter:auto!important;\n  -webkit-overflow-scrolling:touch!important;\n}\n#characterModule .character-table{\n  width:max-content!important;min-width:100%!important;max-width:none!important;\n  table-layout:auto!important;border-collapse:collapse!important;\n  font-size:13px!important;line-height:1.45!important;\n}\n#characterModule .character-table th,#characterModule .character-table td{\n  box-sizing:border-box!important;padding:7px 10px!important;\n  text-align:center!important;vertical-align:middle!important;\n  font-size:13px!important;line-height:1.45!important;\n  overflow:visible!important;text-overflow:clip!important;\n}\n#characterModule .character-table th{\n  min-width:82px!important;max-width:none!important;white-space:normal!important;\n  overflow-wrap:normal!important;word-break:keep-all!important;font-weight:700!important;\n}\n#characterModule .character-table td{\n  white-space:nowrap!important;word-break:normal!important;overflow-wrap:normal!important;\n}\n#characterModule .character-table .num,#characterModule .character-table td.num{\n  text-align:center!important;font-variant-numeric:tabular-nums!important;white-space:nowrap!important;\n}\n#characterModule .character-table th:first-child,#characterModule .character-table td:first-child{\n  text-align:center!important;white-space:nowrap!important;min-width:86px!important;\n}\n#characterModule .character-overview>section>h3,#characterModule .character-card>h3{\n  font-size:14px!important;line-height:1.45!important;text-align:left!important;padding:9px 11px!important;\n}\n#characterModule .character-kv>div{font-size:13px!important;text-align:center!important;padding:7px 8px!important}\n#characterModule .character-kv b{font-size:12px!important;text-align:center!important}\n#characterModule .character-role-name{font-size:13px!important}\n#characterModule .character-role-meta{font-size:11.5px!important}\n#characterModule .character-source-note,#characterModule .char-muted{font-size:12px!important}\n#characterModule .char-pill{font-size:12px!important}\n@container nw-manual (max-width:760px){\n  #characterModule .character-table{font-size:12.5px!important}\n  #characterModule .character-table th,#characterModule .character-table td{font-size:12.5px!important;padding:6px 8px!important}\n}\n\n/* v2.64 fold interaction hardening */\n#characterModule .character-overview>section>h3,\n#characterModule .character-sections>section>h3,\n#characterModule #characterAccountRecord>section>h3{\n  cursor:pointer!important;pointer-events:auto!important;position:relative!important;z-index:2!important;\n}\n#characterModule .character-overview>section>h3 *,\n#characterModule .character-sections>section>h3 *,\n#characterModule #characterAccountRecord>section>h3 *{pointer-events:none!important;}\n\n\n/* v2.64: collapsed sections must override all table/wrapper display rules. */\n#characterModule .character-overview>section.char-fold-collapsed>*:not(h3),\n#characterModule #characterAccountRecord>section.char-fold-collapsed>*:not(h3),\n#characterModule .character-sections>section.char-fold-collapsed>*:not(h3),\n#characterModule .character-card.char-fold-collapsed>*:not(h3){\n  display:none!important;\n}\n#characterModule .character-overview>section.char-fold-collapsed,\n#characterModule #characterAccountRecord>section.char-fold-collapsed,\n#characterModule .character-sections>section.char-fold-collapsed,\n#characterModule .character-card.char-fold-collapsed{\n  overflow:hidden!important;\n}\n\n\n/* v3.50 mobile shell. No desktop layout changes. */\n@container nw-manual (max-width: 760px){\n  .nw-document,.nw-document{width:100%;max-width:100%;overflow-x:hidden;-webkit-text-size-adjust:100%}\n  main{width:100%!important;max-width:100%!important;box-sizing:border-box!important;padding:8px!important;margin:0!important}\n  h1{font-size:20px!important;line-height:1.25!important;margin-bottom:3px!important}\n  h2{font-size:16px!important}\n  .integrated-subtitle{font-size:11px!important;line-height:1.4!important}\n  .card{max-width:100%!important;min-width:0!important;box-sizing:border-box!important;padding:10px!important;margin:8px 0!important;border-radius:9px!important}\n  .module-switch{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:4px!important;margin:8px 0!important}\n  .module-switch button{min-width:0!important;min-height:44px!important;padding:7px 4px!important;font-size:12px!important;line-height:1.25!important;white-space:normal!important;touch-action:manipulation}\n  .shared-save-bar{display:grid!important;grid-template-columns:1fr!important;gap:6px!important;padding:7px!important}\n  .shared-save-btn{width:100%!important;min-height:42px!important;box-sizing:border-box!important;text-align:center!important}\n  .row{max-width:100%!important;min-width:0!important;gap:6px!important;flex-wrap:wrap!important}\n  .row>*,label,select,input,button{max-width:100%!important;box-sizing:border-box!important}\n  select,input,textarea{font-size:16px!important}\n  button{min-height:40px;touch-action:manipulation}\n  #washModule>.card>.tabs,.tabs,.n-subtabs{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto!important;overflow-y:hidden!important;gap:4px!important;padding-bottom:3px!important;-webkit-overflow-scrolling:touch!important;scrollbar-width:none!important}\n  #washModule>.card>.tabs::-webkit-scrollbar,.tabs::-webkit-scrollbar,.n-subtabs::-webkit-scrollbar{display:none}\n  .tabs button,.n-subtabs button{flex:0 0 auto!important;min-height:40px!important;white-space:nowrap!important;padding:7px 10px!important}\n  .scroll,.character-table-wrap{max-width:100%!important;width:100%!important;overflow-x:auto!important;-webkit-overflow-scrolling:touch!important}\n  #simPane.active{height:auto!important;overflow:visible!important}\n  .sim-workspace{grid-template-columns:1fr!important;height:auto!important;gap:7px!important}\n  .sim-left,.sim-right{overflow:visible!important;min-width:0!important;padding:7px!important}\n  #characterModule .rk-character-page,#characterModule .character-overview,#characterModule .character-sections{width:100%!important;max-width:100%!important;min-width:0!important}\n  #equipmentModule{width:100%!important;max-width:100%!important;margin-top:4px!important;overflow:hidden!important}\n  #equipmentFrame{display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;min-height:620px!important;border:0!important}\n}\n@container nw-manual (max-width: 430px){\n  main{padding:6px!important}\n  h1{font-size:18px!important}\n  .module-switch button{font-size:11.5px!important;padding:6px 3px!important}\n  .card{padding:8px!important}\n}\n\n\n#daoExchangeWindowResult tr.dao-default-pity>td{background:#fff3b0!important;border-top:3px solid #8a5a00!important;border-bottom:3px solid #8a5a00!important;font-weight:800}\n#daoExchangeWindowResult tr.dao-default-pity>td:first-child{border-left:3px solid #8a5a00!important}\n#daoExchangeWindowResult tr.dao-default-pity>td:last-child{border-right:3px solid #8a5a00!important}\n.dao-default-pity-badge{display:inline-block;margin-left:6px;padding:3px 8px;border-radius:999px;background:#8a5a00;color:#fff;font-size:11px;font-weight:800}\n\n\n.nw-document,.nw-document{width:100%;min-height:100%;margin:0;padding:0;overflow-x:hidden}\n.nw-document{background:#f8f4eb;color:#231e17}\nmain{width:100%;max-width:none!important;margin:0!important;padding:8px!important}\n.nw-document>main>h1,.integrated-subtitle,#moduleSwitch,#sharedSaveBar,#characterModule,#equipmentModule{display:none!important}\n#washModule{display:block!important;margin:0!important;max-width:none!important}\n#v350EmbeddedSave{display:none}\n\n\n.nw-document{--site-bg:#f3eee3;--site-paper:#f8f4eb;--site-panel:#fffdf7;--site-text:#231e17;--site-muted:#776e60;--site-line:#d6caba;--site-accent:#9c7941}\n.nw-document[data-theme=\"ink\"]{--site-bg:#131419;--site-paper:#1d2027;--site-panel:#252830;--site-text:#e9e3d9;--site-muted:#aba59c;--site-line:#44454d;--site-accent:#cca76b;color-scheme:dark}\n.nw-document,.nw-document{background:var(--site-bg)!important;color:var(--site-text)!important;font-family:system-ui,\"Malgun Gothic\",sans-serif!important;font-size:14px;line-height:1.5}\nmain{padding:0!important}\n#washModule>.card,#washModule>details.card{background:var(--site-panel)!important;color:var(--site-text)!important;border:1px solid var(--site-line)!important;border-radius:9px!important;padding:15px!important;margin:0 0 13px!important;box-shadow:none!important}\n#washModule .card,#washModule .sim-left,#washModule .sim-right,#washModule .scroll{background:var(--site-panel)!important;color:var(--site-text)!important;border-color:var(--site-line)!important;box-shadow:none!important}\n#washModule h2{font-size:18px;color:var(--site-text);margin:0 0 11px}\n#washModule .small{color:var(--site-muted)!important;font-size:13px}\n#washModule input,#washModule select,#washModule button{font-family:inherit!important;font-size:14px;color:var(--site-text)!important;background:var(--site-paper)!important;border:1px solid var(--site-line)!important;border-radius:7px!important}\n#washModule button{min-height:38px;padding:8px 12px;transition:background .15s,border-color .15s}\n#washModule button:hover:not(:disabled){border-color:var(--site-accent)!important}\n#washModule button.primary,#washModule .tabs button.active,#washModule .n-subtabs button.active{background:var(--site-accent)!important;border-color:var(--site-accent)!important;color:#fff!important;font-weight:700}\n.nw-document[data-theme=ink] #washModule button.primary,.nw-document[data-theme=ink] #washModule .tabs button.active,.nw-document[data-theme=ink] #washModule .n-subtabs button.active{color:#17191e!important}\n#washModule .tabs{gap:8px;margin-bottom:14px}\n#washModule .tabs button{min-height:44px;padding:10px 15px;font-size:15px!important}\n#washModule .good,#washModule .warn,#washModule .bad{background:var(--site-paper)!important;border:1px solid var(--site-line)!important;color:var(--site-text)!important}\n#washModule .scroll,#washModule #simRecentLog{border-color:var(--site-line)!important;background:var(--site-paper)!important}\n#washModule th,#washModule td{border-color:var(--site-line)!important;color:var(--site-text)}\n#washModule th{background:var(--site-paper)!important}\n#washModule td.num{background:var(--site-panel)!important}\n#washModule .q1{background:var(--site-panel)!important}\n#washModule .q2{background:color-mix(in srgb,#34875b 17%,var(--site-panel))!important}\n#washModule .q3{background:color-mix(in srgb,#3976bb 17%,var(--site-panel))!important}\n#washModule .q4{background:color-mix(in srgb,#9b65b3 18%,var(--site-panel))!important}\n#washModule #roleSel{display:none!important}\n#washModule .v350-role-controls{gap:12px}\n#washModule #roleInfo{font-size:14px!important;color:var(--site-text)!important;margin-top:7px}\n#washModule #specialCard>summary{font-size:16px!important}\n#washModule .sim-right>.card{border-radius:8px!important}\n#washModule .sim-cost-badge,#washModule .badge{background:var(--site-paper)!important;border-color:var(--site-line)!important;color:var(--site-text)!important}\n@container nw-manual (max-width:1100px){#simPane.active{height:auto!important;overflow:visible!important}}\n@container nw-manual (max-width:700px){#washModule>.card,#washModule>details.card{padding:10px!important}#washModule .tabs button{font-size:14px!important;flex:1 1 auto}#washModule button{min-height:40px}}\n\n\n.nw-document[data-theme=ink]{background:#17191e!important;color:#e9e3d9!important}\n.nw-document[data-theme=ink] .card,.nw-document[data-theme=ink] .good,.nw-document[data-theme=ink] .warn,\n.nw-document[data-theme=ink] .bad,.nw-document[data-theme=ink] .sim-left,.nw-document[data-theme=ink] .sim-right,\n.nw-document[data-theme=ink] details,.nw-document[data-theme=ink] .scroll{\n background:#252830!important;color:#e9e3d9!important;border-color:#454750!important}\n.nw-document[data-theme=ink] input,.nw-document[data-theme=ink] button,\n.nw-document[data-theme=ink] select,.nw-document[data-theme=ink] textarea,\n.nw-document[data-theme=ink] table,.nw-document[data-theme=ink] th,.nw-document[data-theme=ink] td{\n background-color:#242730!important;color:#ece6dd!important;border-color:#52545b!important}\n.nw-document[data-theme=ink] button.primary{background:var(--site-accent)!important;color:#17191e!important}\n\n\n/* The embedded simulator inherits the current site palette immediately.\n   Keep grade colors distinct without making text unreadable in ink mode. */\n.nw-document[data-theme=\"ink\"]{\n --wash-card:#252830;--wash-elevated:#20242c;--wash-ink:#f0ece5;\n --wash-muted:#c3bdb4;--wash-line:#555964;--wash-accent:#cca76b;\n --wash-soft-gold:#3a3024;color-scheme:dark;\n}\n.nw-document:not([data-theme=\"ink\"]){\n --wash-card:#fffdf7;--wash-elevated:#f8f4eb;--wash-ink:#231e17;\n --wash-muted:#655d53;--wash-line:#d6caba;--wash-accent:#9c7941;\n --wash-soft-gold:#f3e6cd;color-scheme:light;\n}\n.nw-document,.nw-document{background:var(--wash-elevated)!important;color:var(--wash-ink)!important}\n/* A global .active rule previously colored the entire raw-result pane brown. */\n.nw-document[data-theme=\"ink\"] #washModule :is(.pane.active,#rawPane.active,#simPane.active,#nPane.active,#pityPane.active){\n background:var(--wash-elevated)!important;color:var(--wash-ink)!important;\n}\n.nw-document[data-theme=\"ink\"] #washModule .tabs button.active,\n.nw-document[data-theme=\"ink\"] #washModule button.primary{background:var(--wash-accent)!important;color:#17191e!important}\n\n#washModule .card,#washModule details,#washModule .sim-left,\n#washModule .sim-right,#washModule .scroll,#washModule .sim-right>.card{\n background:var(--wash-card)!important;color:var(--wash-ink)!important;\n border-color:var(--wash-line)!important;\n}\n#washModule input,#washModule select,#washModule textarea,\n#washModule button:not(.primary):not(.active){\n color:var(--wash-ink)!important;background:var(--wash-elevated)!important;\n border-color:var(--wash-line)!important;\n}\n#washModule input:focus-visible,#washModule select:focus-visible,\n#washModule button:focus-visible{\n outline:2px solid var(--wash-accent)!important;outline-offset:2px;\n}\n#washModule button.primary,#washModule .tabs button.active,\n#washModule .n-subtabs button.active{\n background:var(--wash-accent)!important;border-color:var(--wash-accent)!important;\n color:#161719!important;font-weight:750;\n}\n.nw-document:not([data-theme=\"ink\"]) #washModule button.primary,\n.nw-document:not([data-theme=\"ink\"]) #washModule .tabs button.active,\n.nw-document:not([data-theme=\"ink\"]) #washModule .n-subtabs button.active{\n color:#ffffff!important;\n}\n#washModule button:disabled{opacity:.48!important}\n#washModule .small,#washModule small,#washModule .muted{\n color:var(--wash-muted)!important;\n}\n#washModule table,#washModule th,#washModule td{\n color:var(--wash-ink)!important;border-color:var(--wash-line)!important;\n}\n#washModule th{background:var(--wash-elevated)!important}\n#washModule td.num,#washModule .badge,\n#washModule .sim-cost-badge,#washModule #simRecentLog{\n background:var(--wash-elevated)!important;color:var(--wash-ink)!important;\n border-color:var(--wash-line)!important;\n}\n#washModule .q1{background:var(--wash-card)!important;color:var(--wash-ink)!important}\n#washModule .q2{background:color-mix(in srgb,#39976b 23%,var(--wash-card))!important;color:var(--wash-ink)!important}\n#washModule .q3{background:color-mix(in srgb,#4688d3 25%,var(--wash-card))!important;color:var(--wash-ink)!important}\n#washModule .q4{background:color-mix(in srgb,#ae77cb 29%,var(--wash-card))!important;color:var(--wash-ink)!important}\n#washModule .good{border-color:#46976b!important;background:color-mix(in srgb,#46976b 18%,var(--wash-card))!important}\n#washModule .warn{border-color:#c59e44!important;background:color-mix(in srgb,#c59e44 19%,var(--wash-card))!important}\n#washModule .bad{border-color:#b75b5b!important;background:color-mix(in srgb,#b75b5b 19%,var(--wash-card))!important}\n#washModule .good,#washModule .warn,#washModule .bad{color:var(--wash-ink)!important}\n\n\n/* 수동 모의 세수작 전용: 뷰포트 고정 높이와 고정 행 높이로 인한 겹침 방지 */\n#simPane.active {\n  height: auto !important;\n  min-height: 1150px;\n  overflow: visible !important;\n}\n#simPane .sim-workspace {\n  height: auto !important;\n  min-height: 1150px;\n  min-width: 0;\n  grid-template-columns: minmax(0, 1.05fr) minmax(0, .95fr);\n  align-items: stretch;\n}\n#simPane .sim-left,\n#simPane .sim-right {\n  min-width: 0;\n  min-height: 0;\n  overflow: visible !important;\n}\n#simPane .sim-left {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n#simPane .sim-left-top {\n  flex: 0 0 auto;\n  min-height: 300px;\n}\n#simPane .sim-left-top > div[style*=\"overflow:hidden\"] {\n  flex: 0 0 auto !important;\n  overflow-x: auto !important;\n  overflow-y: visible !important;\n  min-width: 0;\n}\n#simPane .sim-left-log {\n  flex: 1 1 auto;\n  min-height: 300px;\n}\n#simPane #simRecentLog {\n  flex: 1 1 auto;\n  min-height: 180px;\n  max-height: none;\n}\n#simPane .sim-right {\n  display: flex !important;\n  flex-direction: column;\n  gap: 12px;\n  align-content: normal;\n}\n#simPane .sim-right > * {\n  flex-shrink: 0;\n  min-width: 0;\n}\n#simPane .sim-right > .sim-compact-row {\n  height: auto;\n  min-height: 0;\n  align-items: center;\n}\n#simPane .sim-right > .card {\n  min-height: 0;\n  height: auto;\n  overflow: visible !important;\n}\n#simPane #simSummary,\n#simPane #simExchangePreview {\n  height: auto !important;\n  min-height: 64px;\n  max-height: none !important;\n  overflow: visible !important;\n  line-height: 1.55;\n  overflow-wrap: anywhere;\n}\n#simPane #simFindTalentResult {\n  flex: 1 1 100%;\n  max-height: none !important;\n  overflow: visible !important;\n}\n#simPane #simSlots {\n  min-width: 0;\n  max-height: none;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n}\n#simPane .sim-compact-row {\n  height: auto;\n  min-height: 0;\n  row-gap: 8px;\n}\n@container nw-manual (max-width: 1100px) {\n  #simPane .sim-workspace { grid-template-columns: minmax(0, 1fr); }\n  #simPane .sim-left, #simPane .sim-right { width: 100%; box-sizing: border-box; }\n}\n\n\n.nw-document[data-theme=\"ink\"]{\n --wash-card:#282c33;--wash-elevated:#20242b;--wash-ink:#e2ded6;\n --wash-muted:#b5ada4;--wash-line:#626873;--wash-accent:#c5a777;\n}\n.nw-document[data-theme=\"ink\"] #washModule :is(\n .card,.sim-left,.sim-right,.sim-summary,.character-sections,\n .character-card,.sim-compact-row,.sim-left-log,.sim-left-top,.scroll,\n .good,.warn,.bad,.sim-cost-badge,.badge\n){color:var(--wash-ink)!important;border-color:var(--wash-line)!important;}\n.nw-document[data-theme=\"ink\"] #washModule :is(\n .card,.sim-left,.sim-right,.character-card,.scroll\n){background:var(--wash-card)!important;}\n.nw-document[data-theme=\"ink\"] #washModule :is(\n .card,.sim-left,.sim-right,.character-card,.sim-left-log,.sim-left-top\n) :is(h1,h2,h3,h4,p,label,summary,strong,th,td){\n color:var(--wash-ink)!important;\n}\n.nw-document[data-theme=\"ink\"] #washModule :is(.tabs,.n-subtabs,.row,.sim-compact-row)\n button:not(.active):not(.primary){\n color:var(--wash-ink)!important;background:var(--wash-elevated)!important;\n border-color:var(--wash-line)!important;\n}\n.nw-document[data-theme=\"ink\"] #washModule :is(input,select,option,optgroup,textarea){\n background:var(--wash-elevated)!important;color:var(--wash-ink)!important;\n border-color:var(--wash-line)!important;color-scheme:dark;\n}\n.nw-document[data-theme=\"ink\"] #washModule :is(.small,.muted,.sim-help,small){\n color:var(--wash-muted)!important;\n}\n@container nw-manual (max-width:760px){\n #washModule,#washModule main,#washModule .card,\n #simPane.active,#simPane .sim-workspace,#simPane .sim-left,\n #simPane .sim-right{min-width:0!important;max-width:100%!important;box-sizing:border-box!important;}\n #simPane .sim-workspace{grid-template-columns:minmax(0,1fr)!important;}\n #washModule .scroll,#simPane .scroll,#washModule .character-table-wrap{\n  width:100%!important;max-width:100%!important;overflow-x:auto!important;\n  -webkit-overflow-scrolling:touch;\n }\n #washModule .tabs,#washModule .n-subtabs{\n  display:flex;flex-wrap:nowrap!important;overflow-x:auto!important;\n  max-width:100%!important;-webkit-overflow-scrolling:touch;\n }\n #washModule .tabs button,#washModule .n-subtabs button{\n  flex:0 0 auto!important;white-space:nowrap;\n }\n #simPane .sim-right>.card{min-width:0!important;max-width:100%!important;}\n}\n\n\n#washModule,#washModule *{box-sizing:border-box}\n#washModule .card{min-width:0;max-width:100%}\n#washModule .tabs{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;overflow:visible!important}\n#washModule .tabs button{min-width:0;white-space:normal!important;min-height:42px;line-height:1.3}\n#washModule .log-page{justify-content:center;padding:8px 0}\n#washModule .log-page button{min-height:38px}\n#washModule #pityPane{display:none!important}\n#simPane.active,#simPane .sim-workspace{height:auto!important;min-height:0!important;overflow:visible!important}\n#simPane .sim-workspace{display:flex!important;flex-direction:column;gap:12px;min-width:0}\n#simPane .sim-right{order:0;display:flex!important;flex-direction:column;gap:10px;padding:10px;min-width:0}\n#simPane .sim-left{order:1;min-height:0!important;padding:10px}\n#simPane .sim-start{order:0}\n#simPane #simSummary{order:1;min-height:0!important;height:auto!important}\n#simPane .sim-slot-card{order:2}\n#simPane .sim-actions{order:3;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch;gap:6px}\n#simPane .sim-actions button{white-space:normal;min-height:42px;line-height:1.25}\n#simPane .sim-actions .sim-inline-run{grid-column:1/-1;display:flex;flex-wrap:wrap;justify-content:flex-start}\n#simPane .sim-exchange-actions{order:4}\n#simPane #simExchangePreview{order:5;min-height:0!important}\n#simPane .sim-advanced{order:6}\n#simPane .sim-advanced summary,#simPane .sim-left-log summary{cursor:pointer;font-weight:700;padding:8px 0}\n#simPane .sim-left-top,#simPane .sim-left-log,#simPane #simRecentLog{min-height:0!important;height:auto!important;max-height:none!important;overflow:visible!important}\n#simPane .sim-left-log:not([open]){display:block}\n#simPane .sim-left-log:not([open])>:not(summary){display:none}\n#simPane .sim-left-top>div[style*=\"overflow:hidden\"]{overflow:visible!important}\n#simPane .sim-compact-row>*{min-width:0;max-width:100%}\n#simPane .sim-compact-row label{white-space:normal;max-width:100%}\n#washModule select{max-width:100%;min-width:0}\n#simPane #simSlots{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:auto!important}\n#simPane #simSlots>div{min-height:0!important;min-width:0;overflow-wrap:anywhere}\n#simPane #simSlots>div>div:first-child{flex-wrap:wrap}\n#simPane #simSlots button{min-height:38px}\n#washModule .scroll{max-height:none!important;overflow:visible!important}\n#washModule :is(#rawPane,#nPane,#simPane) table:not([style*=\"display:none\"]){width:100%!important;min-width:0!important;white-space:normal!important;table-layout:fixed}\n#washModule #nPane .n-subtabs{display:none!important}\n#washModule #nPane table,#washModule #nPane tbody{display:block}\n#washModule #nPane thead{display:none}\n#washModule #nPane tbody tr{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;padding:8px;border-bottom:1px solid var(--site-line,#ccd1d7)}\n#washModule #nPane tbody td{min-width:0;overflow-wrap:anywhere;white-space:normal;text-align:center;border-radius:5px;padding:6px 3px}\n#washModule #nPane tbody td:nth-child(1){grid-column:span 2;font-weight:700}\n#washModule #nPane tbody td:nth-child(2){grid-column:span 3;font-weight:700}\n#washModule #nPane tbody td:nth-child(1)::before{content:\"N = \"}\n#washModule #nPane tbody td:nth-child(2)::before{content:\"소모 \"}\n#washModule #nPane tbody td:nth-child(n+3)::before{display:block;font-size:10px;opacity:.85;content:\"치환 \" counter(exchange)}\n#washModule #nPane tbody tr{counter-reset:exchange}\n#washModule #nPane tbody td:nth-child(n+3){counter-increment:exchange}\n@container nw-manual (max-width:760px){\n #washModule :is(#rawPane,#simPane) table:not([style*=\"display:none\"]),#washModule :is(#rawPane,#simPane) tbody:not(#simLogBody){display:block}\n #washModule :is(#rawPane,#simPane) thead{display:none}\n #washModule :is(#rawBody,#simRawBody) tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;padding:8px;border-bottom:1px solid var(--site-line,#ccd1d7)}\n #washModule :is(#rawBody,#simRawBody) td{min-width:0;text-align:left;overflow-wrap:anywhere;white-space:normal;border-radius:4px}\n #washModule :is(#rawBody,#simRawBody) td[colspan]{grid-column:1/-1}\n #washModule :is(#rawBody,#simRawBody) td:not([colspan])::before{display:block;font-size:10px;opacity:.8;content:\"\"}\n #rawBody td:nth-child(1)::before{content:\"원시 순번\"!important}\n #rawBody td:nth-child(2)::before{content:\"소모 세수단\"!important}\n #rawBody td:nth-child(3)::before{content:\"자맥\"!important}\n #rawBody td:nth-child(4)::before{content:\"천장\"!important}\n #rawBody td:nth-child(5)::before{content:\"충돌맥\"!important}\n #rawBody td:nth-child(6)::before{content:\"충돌맥 순번\"!important}\n #rawBody td:nth-child(7)::before{content:\"무한교체\"!important}\n #simRawBody td:nth-child(1)::before{content:\"상태\"!important}\n #simRawBody td:nth-child(2)::before{content:\"원시 순번\"!important}\n #simRawBody td:nth-child(3)::before{content:\"현재 필요량\"!important}\n #simRawBody td:nth-child(4)::before{content:\"누적 / 남은 세수단\"!important}\n #simRawBody td:nth-child(5)::before{content:\"자맥\"!important}\n #simRawBody td:nth-child(6)::before{content:\"천장\"!important}\n #simRawBody td:nth-child(7)::before{content:\"충돌맥\"!important}\n #simRawBody td:nth-child(8)::before{content:\"무한교체\"!important}\n #washModule #nPane tbody tr{grid-template-columns:repeat(3,minmax(0,1fr))}\n #washModule #nPane tbody td:nth-child(1){grid-column:span 1}\n #washModule #nPane tbody td:nth-child(2){grid-column:span 2}\n #simPane .sim-actions{grid-template-columns:repeat(2,minmax(0,1fr))}\n #simPane .sim-exchange-actions label{flex:1 1 100%}\n #simPane .sim-exchange-actions select{width:100%}\n}\n\n.nw-document{background:transparent!important;min-height:0!important}.nw-document main{width:100%;min-width:0;max-width:100%;padding:0!important}.nw-document [hidden]{display:none!important}</style><div class=\"nw-document\" data-theme=\"paper\"><main><input type=\"file\" id=\"saveFile\" accept=\".json,application/json\" style=\"display:none\">\n<button id=\"loadFileBtn\" type=\"button\" style=\"display:none\">불러오기</button>\n\n\n\n  <section id=\"washModule\" class=\"module-pane active\">\n<div class=\"card\">\n<h2>현재 캐릭터</h2>\n<div class=\"row v350-role-controls\">\n<select id=\"roleSel\" hidden aria-hidden=\"true\" tabindex=\"-1\"></select>\n<label>VIP <select id=\"vipSel\"><option>0</option><option selected>1</option></select></label>\n\n</div>\n<div id=\"roleInfo\" class=\"small\" style=\"margin-top:8px\"></div>\n<div id=\"status\" style=\"margin-top:8px\"></div>\n<div style=\"height:9px;background:#e3e6e9;border-radius:999px;overflow:hidden;margin-top:7px\"><div id=\"calcProgress\" style=\"height:100%;width:0;background:#7188a5\"></div></div>\n</div>\n\n<details class=\"card\" id=\"specialCard\">\n<summary style=\"cursor:pointer;font-size:18px;font-weight:700;user-select:none\">특수맥 조건</summary>\n<div style=\"margin-top:10px\">\n<div class=\"small\" style=\"margin-bottom:8px\">주인공/캐릭터 조건에 따라 출현 가능한 특수맥을 직접 켜고 끌 수 있습니다. 체크값은 모의 세수작·원시맥·무한교체 계산에 동일하게 적용됩니다.<br>특수맥이 해금될 때마다 원시맥 테이블의 후보가 늘어나 전체 세수단 소모량이 증가할 수 있습니다. 세수단 소모량을 줄이는 것이 목적이라면 불필요한 특수맥은 적을수록 유리합니다.</div>\n<div id=\"specialChecks\" class=\"grid\"></div>\n</div>\n</details>\n\n<div class=\"card\">\n<div class=\"tabs\">\n<button class=\"active primary\" data-pane=\"simPane\" aria-pressed=\"true\">모의 세수작</button>\n<button data-pane=\"rawPane\" aria-pressed=\"false\">원시맥 보기</button>\n<button data-pane=\"nPane\" aria-pressed=\"false\">무한교체 N표</button>\n\n</div>\n\n<div id=\"rawPane\" class=\"pane\">\n<div class=\"row\" style=\"margin-bottom:8px\">\n<label>표시 자맥 수 <select id=\"rawCount\"><option selected>30</option><option>60</option><option>100</option></select></label>\n<label>원시 계산 개방 칸 <select id=\"rawSlots\"><option value=\"0\">0칸</option><option value=\"1\">1칸</option><option value=\"2\">2칸</option><option value=\"3\">3칸</option><option value=\"4\">4칸</option></select></label>\n<button id=\"rawSlotPlus\">칸 +1 개방</button>\n<button id=\"rawSlotReset\">세이브 칸으로 복원</button>\n<button class=\"primary\" id=\"calcBtn\">원시맥 계산</button>\n<span id=\"rawSlotInfo\" class=\"small\"></span>\n</div>\n<div class=\"small\" style=\"margin-bottom:8px\">세이브가 0칸이어도 이곳에서 원시 자맥 계산용 칸을 직접 개방할 수 있습니다. 이 설정은 <b>원시 자맥·무한교체 N표·치환맥·모의 세수작의 계산용 열린 칸 수</b>로 공통 적용되며 실제 세이브 데이터 자체는 변경하지 않습니다. 첫 열은 전체 원시맥 흐름 기준 원시 순번입니다. ‘소모 세수단’은 직전 자맥 이후부터 이 자맥까지 든 세수단입니다. <b>첫 천장이 한 번이라도 발생하면 이후 모든 자맥은 신규 무한교체 시작 불가</b>로 표시합니다.</div>\n<div class=\"scroll\"><table><thead><tr>\n<th>원시 순번</th><th>소모 세수단</th><th>자맥</th><th>천장</th><th>가장 가까운 충돌맥</th><th>충돌맥 원시순번</th><th>무한교체 시작 가능</th>\n</tr></thead><tbody id=\"rawBody\"></tbody></table></div><div class=\"row log-page\"><button id=\"rawPrev\" type=\"button\">이전</button><span id=\"rawPageLabel\" class=\"small\">1 / 1</span><button id=\"rawNext\" type=\"button\">다음</button></div>\n</div>\n\n<div id=\"simPane\" class=\"pane active\">\n<div class=\"sim-workspace\">\n  <section class=\"sim-left\" aria-label=\"원시 자맥 예측 및 동작 기록\">\n    <div class=\"sim-left-top\">\n      <div class=\"sim-compact-row\" style=\"margin-bottom:6px\">\n        <b>앞으로의 원시 자맥 7개</b><button type=\"button\" id=\"simCalcRawBtn\">예측 계산</button>\n        <label class=\"small\" style=\"margin-left:auto\">현재 보유 세수단 <input id=\"simPillStock\" type=\"number\" min=\"0\" step=\"1\" value=\"0\" style=\"width:90px\" title=\"0이면 소모량 표시, 1 이상이면 각 자맥 도달 후 남은 세수단 표시\"></label>\n        <span id=\"simCostInfo\" class=\"small\"></span>\n      </div>\n      <div class=\"small\" style=\"margin-bottom:6px\">완료된 원시맥은 숨기고 현재 위치 이후 7개만 표시합니다. 잠금 수가 바뀌면 필요량과 전체 소모량을 즉시 다시 계산합니다.</div>\n      <div style=\"flex:1;min-height:0;overflow:hidden\"><table><thead><tr>\n        <th>상태</th><th>원시 #</th><th>현재 상태 기준 필요량</th><th id=\"simTotalPillsHead\">전체 소모량</th><th>자맥</th><th>천장</th><th>가장 가까운 충돌맥</th><th>무한교체</th>\n      </tr></thead><tbody id=\"simRawBody\"></tbody></table></div>\n    </div>\n    <details class=\"sim-left-log\"><summary>최근 동작 기록</summary>\n      <div class=\"sim-compact-row\" style=\"margin-bottom:6px\"><span class=\"small\">최근 기록부터 30개씩 표시</span><span style=\"margin-left:auto\"></span><button id=\"simExportPracticalBtn\">실전 로그 내보내기</button></div>\n      <div id=\"simRecentLog\" class=\"small\">동작 기록 없음</div><div class=\"row log-page\"><button type=\"button\" id=\"simLogPrev\">이전</button><span id=\"simLogPageLabel\" class=\"small\">1 / 1</span><button type=\"button\" id=\"simLogNext\">다음</button></div>\n    </details>\n  </section>\n  <section class=\"sim-right\" aria-label=\"모의 세수작 조작\">\n    <div class=\"sim-compact-row sim-start\"><button id=\"simStartBtn\" class=\"primary\">현재 세이브 상태로 시작</button><span class=\"small\">실제 세이브는 변경되지 않습니다.</span></div>\n    <div id=\"simSummary\" class=\"good\">시뮬레이션을 시작하세요.</div>\n    <div class=\"sim-compact-row sim-actions\">\n      <button id=\"simWash1\" class=\"primary\">세수 1회</button><button id=\"simWash5\">5회</button><button id=\"simWash10\">10회</button>\n      <button id=\"simWashPurple\">다음 자맥까지</button><button id=\"simWashPair\">다음 자맥+충돌맥</button>\n      <button id=\"simWashDualAnchor\">다음 자맥 전 2충돌맥</button>\n      <button id=\"simWashNextExchangeAnchor\">다음 치환맥+충돌맥</button>\n      <span class=\"sim-inline-run\"><label>반복 <input id=\"simWashCustomN\" type=\"number\" min=\"1\" max=\"5000\" value=\"20\" style=\"width:70px\"></label><button id=\"simWashCustom\">실행</button></span>\n    </div>\n    <div class=\"card sim-slot-card\" style=\"padding:7px;margin:0\"><div class=\"sim-compact-row\"><b>현재 재능 · 잠금</b><button id=\"simUnlockAllBtn\">전체 해제</button><span style=\"margin-left:auto\"></span><button id=\"simBackBtn\">← 뒤로</button><button id=\"simResetBtn\">초기화</button><button id=\"simExpandBtn\">칸 +1</button></div><div id=\"simSlots\" class=\"grid\" style=\"margin-top:6px\"></div></div>\n    <div class=\"sim-compact-row sim-exchange-actions\">\n      <label>충돌/치환 대상 <select id=\"simExchangeSel\"></select></label><button id=\"simExchangeBtn\">선택 자맥 치환</button><button id=\"simPreviewExchangeBtn\">현재 치환열 15개 보기</button>\n    </div>\n    <div id=\"simExchangePreview\" class=\"small\"></div>\n    <details class=\"card sim-advanced\" style=\"padding:7px;margin:0\"><summary>충돌맥 준비</summary>\n      <div class=\"sim-compact-row\">\n        <label>준비할 자맥 <select id=\"simFindTalentSel\" style=\"max-width:190px\"></select></label>\n        <button id=\"simFindTalentBtn\">가장 가까운 하위맥 찾기</button>\n        <button id=\"simFindAndLockBtn\">찾아서 이동·잠금</button>\n      </div>\n      <div class=\"sim-compact-row\" style=\"margin-top:5px\">\n        <span id=\"simFindTalentResult\" class=\"small\">준비할 자맥만 선택하세요. 다음 원시 자맥 전 구간에서 같은 계열의 백·녹·파맥 중 가장 가까운 충돌맥을 자동으로 찾습니다.</span>\n      </div>\n    </details>\n    <table style=\"display:none\"><tbody id=\"simLogBody\"></tbody></table>\n  </section>\n</div>\n</div>\n\n<div id=\"nPane\" class=\"pane\">\n<div class=\"n-subtabs\">\n<button class=\"active\" data-nsub=\"nTableSub\">N표</button>\n\n</div>\n<div id=\"nTableSub\" class=\"n-subpane active\">\n<div class=\"row\" style=\"margin-bottom:8px\">\n<label>원시 자맥 <select id=\"candidateSel\"></select></label>\n<label>N 최대 <select id=\"nMax\"><option>15</option><option selected>30</option><option>60</option><option>100</option><option>150</option><option>200</option></select></label>\n<button id=\"nCalc\">N별 15개 치환맥 계산</button>\n<span class=\"small\">다음 자맥이 뜨기 직전 N까지만 표시</span>\n</div>\n<div id=\"nMsg\" class=\"small\" style=\"margin-bottom:8px\"></div>\n<div class=\"scroll\"><table><thead><tr>\n<th>N</th><th>기준상태에서 N회 소모</th>\n<th>치환1</th><th>치환2</th><th>치환3</th><th>치환4</th><th>치환5</th>\n<th>치환6</th><th>치환7</th><th>치환8</th><th>치환9</th><th>치환10</th>\n<th>치환11</th><th>치환12</th><th>치환13</th><th>치환14</th><th>치환15</th>\n</tr></thead><tbody id=\"nBody\"></tbody></table></div><div class=\"row log-page\"><button id=\"nPrev\" type=\"button\">이전</button><span id=\"nPageLabel\" class=\"small\">1 / 1</span><button id=\"nNext\" type=\"button\">다음</button></div>\n</div>\n\n\n</div>\n\n<div id=\"pityPane\" class=\"pane\" hidden inert aria-hidden=\"true\">\n<div class=\"row\" style=\"margin-bottom:8px\">\n<button id=\"daoRawBeforeBtn\">1. 천장 전 모든 원시맥 보기</button>\n<button id=\"daoExchangeWindowBtn\"> 2. 원시 #600~천장 이후 6개 교체맥 보기</button>\n</div>\n<div class=\"small\" style=\"margin-bottom:10px\">첫 원시 자맥이 천장인 경우만 계산합니다. 1번은 첫 천장 직전까지의 모든 원시맥을 그대로 표시하고, 2번은 원시 #700부터 천장 직전까지 유지하고 천장 이후 일반 원시맥 100개를 추가해 각 원시맥 직후 seed 기준 천장 자맥과 교체맥 15개를 검증할 수 있게 표시합니다. 표의 원시맥을 누르면 교체맥 15개는 모두 표시하고, 최소 세수단 경로는 원하는 원시맥을 눌렀을 때만 가까운 중복부터 순차 계산합니다.</div>\n<div id=\"daoRawBeforeResult\"></div>\n<div id=\"daoExchangeWindowResult\" style=\"margin-top:12px\"></div>\n<div id=\"pityResult\" hidden></div><div id=\"daoFirstResult\" hidden></div><div id=\"rawFullSummary\" hidden></div><table hidden><tbody id=\"rawFullBody\"></tbody></table>\n</div>\n\n\n</div>\n\n  </section></main></div>";
 const wrapper=shadow.querySelector('.nw-document');
 const scopedDocument={getElementById:id=>shadow.getElementById(id),querySelector:s=>shadow.querySelector(s),querySelectorAll:s=>shadow.querySelectorAll(s),createElement:tag=>document.createElement(tag),body:wrapper};
 const saveFile=shadow.getElementById("saveFile"),
 loadFileBtn=shadow.getElementById("loadFileBtn"),
 washModule=shadow.getElementById("washModule"),
 roleSel=shadow.getElementById("roleSel"),
 vipSel=shadow.getElementById("vipSel"),
 roleInfo=shadow.getElementById("roleInfo"),
 status=shadow.getElementById("status"),
 calcProgress=shadow.getElementById("calcProgress"),
 specialCard=shadow.getElementById("specialCard"),
 specialChecks=shadow.getElementById("specialChecks"),
 rawPane=shadow.getElementById("rawPane"),
 rawCount=shadow.getElementById("rawCount"),
 rawSlots=shadow.getElementById("rawSlots"),
 rawSlotPlus=shadow.getElementById("rawSlotPlus"),
 rawSlotReset=shadow.getElementById("rawSlotReset"),
 calcBtn=shadow.getElementById("calcBtn"),
 rawSlotInfo=shadow.getElementById("rawSlotInfo"),
 rawBody=shadow.getElementById("rawBody"),
 rawPrev=shadow.getElementById("rawPrev"),
 rawPageLabel=shadow.getElementById("rawPageLabel"),
 rawNext=shadow.getElementById("rawNext"),
 simPane=shadow.getElementById("simPane"),
 simCalcRawBtn=shadow.getElementById("simCalcRawBtn"),
 simCostInfo=shadow.getElementById("simCostInfo"),
 simTotalPillsHead=shadow.getElementById("simTotalPillsHead"),
 simRawBody=shadow.getElementById("simRawBody"),
 simExportPracticalBtn=shadow.getElementById("simExportPracticalBtn"),
 simRecentLog=shadow.getElementById("simRecentLog"),
 simLogPrev=shadow.getElementById("simLogPrev"),
 simLogPageLabel=shadow.getElementById("simLogPageLabel"),
 simLogNext=shadow.getElementById("simLogNext"),
 simStartBtn=shadow.getElementById("simStartBtn"),
 simSummary=shadow.getElementById("simSummary"),
 simWash1=shadow.getElementById("simWash1"),
 simWash5=shadow.getElementById("simWash5"),
 simWash10=shadow.getElementById("simWash10"),
 simWashPurple=shadow.getElementById("simWashPurple"),
 simWashPair=shadow.getElementById("simWashPair"),
 simWashDualAnchor=shadow.getElementById("simWashDualAnchor"),
 simWashNextExchangeAnchor=shadow.getElementById("simWashNextExchangeAnchor"),
 simWashCustomN=shadow.getElementById("simWashCustomN"),
 simWashCustom=shadow.getElementById("simWashCustom"),
 simUnlockAllBtn=shadow.getElementById("simUnlockAllBtn"),
 simBackBtn=shadow.getElementById("simBackBtn"),
 simResetBtn=shadow.getElementById("simResetBtn"),
 simExpandBtn=shadow.getElementById("simExpandBtn"),
 simSlots=shadow.getElementById("simSlots"),
 simExchangeSel=shadow.getElementById("simExchangeSel"),
 simExchangeBtn=shadow.getElementById("simExchangeBtn"),
 simPreviewExchangeBtn=shadow.getElementById("simPreviewExchangeBtn"),
 simExchangePreview=shadow.getElementById("simExchangePreview"),
 simFindTalentSel=shadow.getElementById("simFindTalentSel"),
 simFindTalentBtn=shadow.getElementById("simFindTalentBtn"),
 simFindAndLockBtn=shadow.getElementById("simFindAndLockBtn"),
 simFindTalentResult=shadow.getElementById("simFindTalentResult"),
 simLogBody=shadow.getElementById("simLogBody"),
 nPane=shadow.getElementById("nPane"),
 nTableSub=shadow.getElementById("nTableSub"),
 candidateSel=shadow.getElementById("candidateSel"),
 nMax=shadow.getElementById("nMax"),
 nCalc=shadow.getElementById("nCalc"),
 nMsg=shadow.getElementById("nMsg"),
 nBody=shadow.getElementById("nBody"),
 nPrev=shadow.getElementById("nPrev"),
 nPageLabel=shadow.getElementById("nPageLabel"),
 nNext=shadow.getElementById("nNext"),
 pityPane=shadow.getElementById("pityPane"),
 daoRawBeforeBtn=shadow.getElementById("daoRawBeforeBtn"),
 daoExchangeWindowBtn=shadow.getElementById("daoExchangeWindowBtn"),
 daoRawBeforeResult=shadow.getElementById("daoRawBeforeResult"),
 daoExchangeWindowResult=shadow.getElementById("daoExchangeWindowResult"),
 pityResult=shadow.getElementById("pityResult"),
 daoFirstResult=shadow.getElementById("daoFirstResult"),
 rawFullSummary=shadow.getElementById("rawFullSummary"),
 rawFullBody=shadow.getElementById("rawFullBody");
 
const PACK={"tables":{"source":"v2.0.7 bundled talent snapshot","order":"apk pairs() order as resolved by reference wash_source_engine.js","quality_weights":{"1":560,"2":374,"3":64,"4":2},"talents":[{"id":401,"name":"月峰倩影","name_ko":"월봉청영","weight":2,"type":184,"limits":{"char_limit":101,"par_limit":["talent_LingYue",1],"zz_limit":[151,152,153,154]}},{"id":418,"name":"备用天赋","name_ko":"备用天赋","weight":4,"type":418,"limits":{"sex_limit":9}},{"id":408,"name":"百毒难侵","name_ko":"백독난침","weight":2,"type":408,"limits":{"char_limit":101,"par_limit":["nlliandu_tf",1],"zz_limit":[151,152,153,154]}},{"id":264,"name":"枪棍绝伦","name_ko":"창곤 절륜","weight":4,"type":183,"limits":{"zz_limit":[151,152,153,154]}},{"id":192,"name":"八面玲珑","name_ko":"팔면영롱","weight":2,"type":178,"limits":{}},{"id":245,"name":"麒麟臂","name_ko":"麒麟臂","weight":3,"type":245,"limits":{"char_limit":101,"par_limit":["talent_QiLingBi",1]},"hidden":true},{"id":400,"name":"道心剑胆","name_ko":"도심검담","weight":2,"type":184,"limits":{"char_limit":101,"par_limit":["taiyi_tf1",1],"zz_limit":[152,153,154]}},{"id":267,"name":"天人合一","name_ko":"천인합일","weight":4,"type":170,"limits":{"zz_limit":[151,152,153,154]}},{"id":193,"name":"虎背熊腰","name_ko":"거대한 체구","weight":2,"type":179,"limits":{"sex_limit":1}},{"id":207,"name":"神龙马壮","name_ko":"신룡마장","weight":3,"type":179,"limits":{}},{"id":407,"name":"备用天赋","name_ko":"备用天赋","weight":2,"type":407,"limits":{"sex_limit":9}},{"id":244,"name":"练气期","name_ko":"练气期","weight":3,"type":244,"limits":{"char_limit":101,"par_limit":["study_2736",100],"zz_limit":[153,154]},"hidden":true},{"id":189,"name":"火眼金睛","name_ko":"화안금정","weight":2,"type":175,"limits":{}},{"id":190,"name":"初生牛犊","name_ko":"하룻 강아지","weight":2,"type":176,"limits":{}},{"id":406,"name":"备用天赋","name_ko":"备用天赋","weight":2,"type":406,"limits":{"sex_limit":9}},{"id":243,"name":"缩阳入腹","name_ko":"축양입복","weight":2,"type":243,"limits":{"sex_limit":1}},{"id":188,"name":"不动如山","name_ko":"부동여산","weight":2,"type":174,"limits":{}},{"id":206,"name":"梵我合一","name_ko":"범아합일","weight":3,"type":178,"limits":{}},{"id":191,"name":"铜筋铁骨","name_ko":"동근철골","weight":3,"type":177,"limits":{}},{"id":278,"name":"梅花六步","name_ko":"매화 6보","weight":2,"type":172,"limits":{"char_limit":101,"par_limit":["mh_tianfu_401",1],"zz_limit":[151,152,153,154]}},{"id":178,"name":"逢凶化吉","name_ko":"전화위복","weight":1,"type":178,"limits":{}},{"id":268,"name":"天生神力","name_ko":"천생신력","weight":4,"type":171,"limits":{"zz_limit":[151,152,153,154]}},{"id":405,"name":"备用天赋","name_ko":"备用天赋","weight":2,"type":405,"limits":{"sex_limit":9}},{"id":242,"name":"目光如炬","name_ko":"밝은 눈빛","weight":1,"type":242,"limits":{"char_limit":101}},{"id":196,"name":"刀法高手","name_ko":"도법 고수","weight":2,"type":182,"limits":{}},{"id":404,"name":"备用天赋","name_ko":"备用天赋","weight":1,"type":404,"limits":{"sex_limit":9}},{"id":260,"name":"两仪相合","name_ko":"양의삼합","weight":3,"type":258,"limits":{"vip_limit":1,"char_limit":101}},{"id":179,"name":"体壮如牛","name_ko":"건강한 몸","weight":1,"type":179,"limits":{}},{"id":241,"name":"猫眼","name_ko":"고양이 눈","weight":2,"type":241,"limits":{"char_limit":101}},{"id":258,"name":"兄弟齐心","name_ko":"한마음의 형제","weight":2,"type":258,"limits":{"vip_limit":1,"sex_limit":1,"char_limit":101}},{"id":263,"name":"刀法绝伦","name_ko":"도법 절륜","weight":4,"type":182,"limits":{"zz_limit":[151,152,153,154]}},{"id":197,"name":"枪棍高手","name_ko":"창곤 고수","weight":2,"type":183,"limits":{}},{"id":240,"name":"过目不忘","name_ko":"대단한 기억력","weight":2,"type":240,"limits":{}},{"id":412,"name":"备用天赋","name_ko":"备用天赋","weight":3,"type":412,"limits":{"sex_limit":9}},{"id":259,"name":"姐妹同心","name_ko":"한마음 한뜻의 자매","weight":2,"type":258,"limits":{"vip_limit":1,"sex_limit":2,"char_limit":101}},{"id":230,"name":"味同鸡肋","name_ko":"계륵","weight":1,"type":230,"limits":{}},{"id":262,"name":"剑术无双","name_ko":"검술 무쌍","weight":4,"type":181,"limits":{"zz_limit":[151,152,153,154]}},{"id":413,"name":"备用天赋","name_ko":"备用天赋","weight":3,"type":413,"limits":{"sex_limit":9}},{"id":256,"name":"生死至交","name_ko":"生死至交","weight":3,"type":256,"limits":{"vip_limit":1,"sex_limit":9,"zz_limit":[153,154]}},{"id":195,"name":"剑术高手","name_ko":"검술 고수","weight":2,"type":181,"limits":{}},{"id":274,"name":"生机盎然","name_ko":"생기충만","weight":2,"type":273,"limits":{}},{"id":231,"name":"风流倜傥","name_ko":"호방","weight":1,"type":231,"limits":{"sex_limit":1}},{"id":209,"name":"剑术宗师","name_ko":"검술 종사","weight":3,"type":181,"limits":{}},{"id":257,"name":"百战百胜","name_ko":"백전백승","weight":3,"type":257,"limits":{"char_limit":101,"par_limit":["talent_BaiSheng",1]}},{"id":210,"name":"刀法宗师","name_ko":"도법 종사","weight":3,"type":182,"limits":{}},{"id":410,"name":"备用天赋","name_ko":"备用天赋","weight":3,"type":410,"limits":{"sex_limit":9}},{"id":183,"name":"枪棍好手","name_ko":"창곤 명인","weight":1,"type":183,"limits":{}},{"id":419,"name":"备用天赋","name_ko":"备用天赋","weight":4,"type":419,"limits":{"sex_limit":9}},{"id":275,"name":"龙腾虎跃","name_ko":"용등호약","weight":3,"type":273,"limits":{}},{"id":208,"name":"拳脚宗师","name_ko":"권각 종사","weight":3,"type":180,"limits":{}},{"id":211,"name":"枪棍宗师","name_ko":"창곤 종사","weight":3,"type":183,"limits":{}},{"id":182,"name":"刀法好手","name_ko":"도법 명인","weight":1,"type":182,"limits":{}},{"id":254,"name":"六斗米论","name_ko":"육두미론","weight":2,"type":254,"limits":{"char_limit":101,"par_limit":["talent_LiuDouMi",100],"zz_limit":[151,152,153,154]}},{"id":176,"name":"浑身是胆","name_ko":"대담무쌍","weight":1,"type":176,"limits":{}},{"id":276,"name":"不灭肉身","name_ko":"불멸육신","weight":4,"type":273,"limits":{"zz_limit":[151,152,153,154]}},{"id":174,"name":"固若金汤","name_ko":"난공불락","weight":1,"type":174,"limits":{}},{"id":416,"name":"备用天赋","name_ko":"备用天赋","weight":4,"type":416,"limits":{"sex_limit":9}},{"id":255,"name":"飞蝗石","name_ko":"飞蝗石","weight":2,"type":255,"limits":{"sex_limit":9}},{"id":232,"name":"一目十行","name_ko":"일목십행","weight":1,"type":232,"limits":{}},{"id":201,"name":"骨骼精奇","name_ko":"골격정기","weight":3,"type":173,"limits":{}},{"id":234,"name":"两肋插刀","name_ko":"친구의리","weight":2,"type":234,"limits":{}},{"id":277,"name":"赴汤蹈火","name_ko":"赴汤蹈火","weight":4,"type":234,"limits":{"sex_limit":9,"vip_limit":2,"zz_limit":[152,153,154]}},{"id":177,"name":"皮糙肉厚","name_ko":"두꺼운 살","weight":1,"type":177,"limits":{}},{"id":198,"name":"返璞归真","name_ko":"반박귀진","weight":3,"type":170,"limits":{}},{"id":417,"name":"备用天赋","name_ko":"备用天赋","weight":4,"type":417,"limits":{"sex_limit":9}},{"id":280,"name":"","name_ko":"","weight":4,"type":280,"limits":{"sex_limit":9}},{"id":199,"name":"拔山扛鼎","name_ko":"발산강정","weight":3,"type":171,"limits":{}},{"id":270,"name":"鹤骨龙筋","name_ko":"학골용근","weight":4,"type":173,"limits":{"zz_limit":[151,152,153,154]}},{"id":170,"name":"精气旺盛","name_ko":"정기왕성","weight":1,"type":170,"limits":{}},{"id":248,"name":"九阴鬼脉","name_ko":"구음귀맥","weight":4,"type":248,"limits":{"vip_limit":1,"zz_limit":[152,153,154]}},{"id":269,"name":"飘忽若神","name_ko":"표홀약신","weight":4,"type":172,"limits":{"zz_limit":[151,152,153,154]}},{"id":414,"name":"备用天赋","name_ko":"备用天赋","weight":4,"type":414,"limits":{"sex_limit":9}},{"id":236,"name":"阴阳之体","name_ko":"阴阳之体","weight":3,"type":236,"limits":{"sex_limit":3,"char_limit":101}},{"id":253,"name":"千里眼","name_ko":"천리안","weight":2,"type":253,"limits":{"char_limit":101}},{"id":185,"name":"臂力过人","name_ko":"강한팔힘","weight":2,"type":171,"limits":{}},{"id":204,"name":"一夫当关","name_ko":"일부당관","weight":3,"type":176,"limits":{}},{"id":181,"name":"剑术好手","name_ko":"검술 명인","weight":1,"type":181,"limits":{}},{"id":171,"name":"孔武有力","name_ko":"뛰어난힘","weight":1,"type":171,"limits":{}},{"id":415,"name":"备用天赋","name_ko":"备用天赋","weight":4,"type":415,"limits":{"sex_limit":9}},{"id":271,"name":"转世金仙","name_ko":"환생금선","weight":4,"type":177,"limits":{"zz_limit":[151,152,153,154]}},{"id":249,"name":"玄阳神脉","name_ko":"현양신맥","weight":4,"type":248,"limits":{"vip_limit":1,"zz_limit":[152,153,154]}},{"id":411,"name":"备用天赋","name_ko":"备用天赋","weight":3,"type":411,"limits":{"sex_limit":9}},{"id":186,"name":"健步如飞","name_ko":"건보여비","weight":2,"type":172,"limits":{}},{"id":250,"name":"混元奇脉","name_ko":"혼원기맥","weight":4,"type":248,"limits":{"vip_limit":1,"zz_limit":[152,153,154]}},{"id":200,"name":"轻如鸿毛","name_ko":"가벼운 깃털","weight":3,"type":172,"limits":{}},{"id":194,"name":"拳脚高手","name_ko":"권각 고수","weight":2,"type":180,"limits":{}},{"id":237,"name":"疯疯癫癫","name_ko":"실성","weight":2,"type":237,"limits":{}},{"id":180,"name":"拳脚好手","name_ko":"권각 명인","weight":1,"type":180,"limits":{}},{"id":252,"name":"青龙白虎","name_ko":"청룡백호","weight":2,"type":252,"limits":{"sex_limit":1,"char_limit":101,"par_limit":["talent_MuRenYinJi",1]}},{"id":272,"name":"岿然顶天","name_ko":"귀연정천","weight":4,"type":179,"limits":{"zz_limit":[151,152,153,154]}},{"id":203,"name":"阴阳双瞳","name_ko":"음양쌍목","weight":3,"type":175,"limits":{}},{"id":403,"name":"备用天赋","name_ko":"备用天赋","weight":1,"type":403,"limits":{"sex_limit":9}},{"id":279,"name":"血源铸体","name_ko":"혈원주체","weight":2,"type":279,"limits":{"char_limit":101,"par_limit":["xc_bathe_tf",1],"zz_limit":[151,152,153,154]}},{"id":172,"name":"身轻如燕","name_ko":"신경여연","weight":1,"type":172,"limits":{}},{"id":266,"name":"术绍岐黄","name_ko":"술소기황","weight":4,"type":265,"limits":{"zz_limit":[151,152,153,154]}},{"id":251,"name":"一心两用","name_ko":"일심겸용","weight":4,"type":251,"limits":{"vip_limit":1,"zz_limit":[153,154]}},{"id":175,"name":"洞若观火","name_ko":"동약관화","weight":1,"type":175,"limits":{}},{"id":202,"name":"四两拨千斤","name_ko":"사량발천근","weight":3,"type":174,"limits":{}},{"id":238,"name":"红尘作伴","name_ko":"속세의 동료","weight":3,"type":238,"limits":{"char_limit":101}},{"id":205,"name":"金刚不坏","name_ko":"금강불괴","weight":3,"type":177,"limits":{}},{"id":187,"name":"筋骨坚实","name_ko":"튼튼한 근골","weight":2,"type":173,"limits":{}},{"id":273,"name":"朝气蓬勃","name_ko":"생기발랄","weight":1,"type":273,"limits":{}},{"id":173,"name":"根骨略优","name_ko":"근골우세","weight":1,"type":173,"limits":{}},{"id":233,"name":"义冲云霄","name_ko":"의충운소","weight":1,"type":233,"limits":{"char_limit":101}},{"id":402,"name":"备用天赋","name_ko":"备用天赋","weight":1,"type":402,"limits":{"sex_limit":9}},{"id":247,"name":"一闻千悟","name_ko":"일문천오","weight":3,"type":247,"limits":{}},{"id":235,"name":"壮骨酒","name_ko":"장골주","weight":1,"type":235,"limits":{"par_limit":["num_ZhuangGu",10]}},{"id":184,"name":"气息浑厚","name_ko":"짙은기운","weight":2,"type":170,"limits":{}},{"id":261,"name":"拳脚无双","name_ko":"권각 무쌍","weight":4,"type":180,"limits":{"zz_limit":[151,152,153,154]}},{"id":420,"name":"备用天赋","name_ko":"备用天赋","weight":4,"type":420,"limits":{"sex_limit":9}},{"id":265,"name":"精通医理","name_ko":"의학정통","weight":2,"type":265,"limits":{}},{"id":409,"name":"备用天赋","name_ko":"备用天赋","weight":3,"type":409,"limits":{"sex_limit":9}},{"id":246,"name":"翩若惊鸿","name_ko":"편약경홍","weight":3,"type":246,"limits":{"char_limit":101}},{"id":239,"name":"五蕴皆空","name_ko":"오온개공","weight":2,"type":239,"limits":{"char_limit":101,"sx_limit":["con",60]}}],"qualifications":{"150":{"slots":0,"base_pity":0},"151":{"slots":1,"base_pity":700},"152":{"slots":2,"base_pity":800},"153":{"slots":3,"base_pity":850},"154":{"slots":4,"base_pity":900}}}};
const TABLES=PACK.tables;
// 중요: RNG 원본 추첨 풀과 실제 출현 허용 풀을 분리한다.
// 숨김/조건불충족 천부도 원본 RNG에서는 한 번 뽑힌 뒤 탈락하면서 seed/RC를 소비하므로
// FULL/PURPLE draw pool에서 제거하면 전체 원시맥이 틀어진다.
const ALL_TALENTS=TABLES.talents;
const TALENTS=ALL_TALENTS.filter(t=>!t.hidden); // UI/허용 후보용
const BYID=new Map(ALL_TALENTS.map(t=>[+t.id,t]));
const KO_NAME_OVERRIDE={"271":"환생금선","272":"귀연정천","250":"혼원기맥","249":"현양신맥","268":"천생신력","260":"양의상합","269":"표홀약신","251":"일심겸용","263":"도법 절륜","264":"창곤 절륜","267":"천인합일","262":"검술 무쌍","276":"불멸육신","270":"학골용근","248":"구음귀맥","266":"술소기황","261":"권각 무쌍"};
function koName(id){
 const t=BYID.get(+id);
 if(!t)return "ID "+id;
 const ov=KO_NAME_OVERRIDE[+id];
 if(ov)return ov;
 return t.name_ko||t.name||("ID "+id);
}
const FULL_IDS=ALL_TALENTS.map(t=>+t.id);
const QW=Object.fromEntries(Object.entries(TABLES.quality_weights).map(([k,v])=>[+k,+v]));
const FULL_W=ALL_TALENTS.map(t=>QW[+t.weight]);
const PURPLES=ALL_TALENTS.filter(t=>+t.weight===4), PURPLE_IDS=PURPLES.map(t=>+t.id), PURPLE_W=PURPLES.map(_=>2);
const QUAL=TABLES.qualifications;
const COST={1:{0:1},2:{0:2,1:3},3:{0:3,1:4,2:6},4:{0:5,1:6,2:8,3:10}};
const MASK48=(1n<<48n)-1n,MULT=0x5DEECE66Dn,INC=0xBn,MAX_RANDOM=2047483645n;
let SAVE=null, RAW=[], CANDS=[], ENGINE_CACHE=new Map(), SIM=null, SIM_BASE=null, SIM_LOG=[], SIM_ROLE_NAME="", SIM_HISTORY=[], LAST_CAND_KEY="";
let SIM_EPOCH=0;
let SIM_FIND_STATE={key:"",rank:0,hit:null};
function simCancelRunning(){SIM_EPOCH++;}
function simEpochAlive(epoch){return epoch===SIM_EPOCH;}
const SPECIAL_RULES=[
 {key:"owon",label:"오온개공",kind:"mainCon60",mainOnly:true},
 {key:"talent_LingYue",label:"월봉청영",kind:"var",var:"talent_LingYue",value:1,mainOnly:true},
 {key:"nlliandu_tf",label:"백독난침",kind:"var",var:"nlliandu_tf",value:1,mainOnly:true,note:"독초/독물 재료를 가방에서 반복 정제(提炼)하다 자기중독을 겪은 뒤 해금 · 정확 횟수는 미확인"},
 {key:"taiyi_tf1",label:"도심검담",kind:"var",var:"taiyi_tf1",value:1,mainOnly:true},
 {key:"mh_tianfu_401",label:"매화 6보",kind:"var",var:"mh_tianfu_401",value:1,mainOnly:true},
 {key:"talent_BaiSheng",label:"백전백승",kind:"var",var:"talent_BaiSheng",value:1,mainOnly:true},
 {key:"talent_LiuDouMi",label:"육두미론",kind:"var",var:"talent_LiuDouMi",value:100,mainOnly:true},
 {key:"talent_MuRenYinJi",label:"청룡백호",kind:"var",var:"talent_MuRenYinJi",value:1,mainOnly:true},
 {key:"xc_bathe_tf",label:"혈원주체",kind:"var",var:"xc_bathe_tf",value:1,mainOnly:true},
 {key:"num_ZhuangGu",label:"장골주",kind:"var",var:"num_ZhuangGu",value:10,note:"주인공·동료 공통 · 장골주 10개 이상 복용 시 세수풀에 추가될 수 있음"}
];
const SPECIAL_STATE={};

function dc(x){return structuredClone(x)}
function recs(v){return Array.isArray(v)?v:(v&&typeof v==="object"?Object.values(v):[])}
function rolesOf(save){
 const a=[];if(!save)return a;if(save.MainRole&&save.MainRole.ID!=null)a.push(["주인공",save.MainRole]);
 for(const [f,n] of [["Roles","동료"],["Leavers","이탈 동료"]])for(const r of recs(save[f]))if(r&&r.ID!=null)a.push([n,r]);
 return a;
}
function roleObj(){if(!SAVE)return null;return rolesOf(SAVE).find(x=>+x[1].ID===+roleSel.value)?.[1]}
function isMainRole(role){return !!(SAVE?.MainRole&&role&&+SAVE.MainRole.ID===+role.ID)}
function luaRandom(seed,upper){
 let st=((BigInt(seed>>>0)<<16n)|0x330En)&MASK48;st=(st*MULT+INC)&MASK48;return Number((st>>17n)%BigInt(upper)+1n)
}
function stat(role,key){return Math.floor((+(role[key]||0)+ +(role["Born"+key]||0))*(1+0.00006*+(role[key+"Gift"]||0)))}
function ctx(role,z){
 return {roleId:+role.ID,salt:+(SAVE.CenterID||278440)%1000000,z:+z,sex:+(role.Sex||1),vip:+vipSel.value,level:+(role.Level||90),
 stats:{str:stat(role,"Str"),dex:stat(role,"Dex"),con:stat(role,"Con"),int:stat(role,"Int")},vars:SAVE.globalVariable||{}}
}
function eligible(t,c){
 if(!specialAllowedOverride(t,c))return false;
 const L=t.limits||{};
 if((L.vip_limit||0)>c.vip)return false;
 if(L.char_limit!=null && +L.char_limit!==c.roleId && !(+L.char_limit===101&&c.roleId===1))return false;
 if(L.sex_limit!=null && +L.sex_limit!==c.sex)return false;
 if(L.zz_limit!=null){const a=Array.isArray(L.zz_limit)?L.zz_limit:[L.zz_limit];if(!a.map(Number).includes(c.z))return false}
 if(L.par_limit!=null && c.vars[String(L.par_limit[0])]!==L.par_limit[1])return false;
 if(L.lv_limit!=null && c.level>+L.lv_limit)return false;
 if(L.sx_limit!=null && +(c.stats[String(L.sx_limit[0])]||0)<+L.sx_limit[1])return false;
 return true;
}
function engineFor(state){
 const gv=state.global_vars||{};
 const key=[state.role_id,state.zizhi,state.sex,state.vip,state.role_level,
            state.role_stats.str_val,state.role_stats.dex,state.role_stats.con,state.role_stats.int_val,
            gv.talent_LingYue,gv.nlliandu_tf,gv.taiyi_tf1,gv.mh_tianfu_401,gv.talent_BaiSheng,gv.talent_LiuDouMi,
            gv.talent_MuRenYinJi,gv.xc_bathe_tf,gv.num_ZhuangGu].join("|");
 if(ENGINE_CACHE.has(key))return ENGINE_CACHE.get(key);
 const c={roleId:state.role_id,salt:state.salt,z:state.zizhi,sex:state.sex,vip:state.vip,level:state.role_level,
 stats:{str:state.role_stats.str_val,dex:state.role_stats.dex,con:state.role_stats.con,int:state.role_stats.int_val},vars:gv};
 const allowed=new Set(TALENTS.filter(t=>eligible(t,c)).map(t=>+t.id));
 const e={c,allowed};ENGINE_CACHE.set(key,e);return e;
}
function draw(seed,ids,weights,c,saltOffset=0){
 const total=weights.reduce((a,b)=>a+b,0),ns=luaRandom(+seed+total+c.roleId+c.salt + +saltOffset,Number(MAX_RANDOM));
 let p=ns%total+1;for(let i=0;i<ids.length;i++){p-=weights[i];if(p<=0)return [ids[i],ns]}throw Error("draw exhausted")
}
function rawNormal(seed,eng,off=0){return draw(seed,FULL_IDS,FULL_W,eng.c,off)}
function rawPurple(seed,eng){return draw(seed,PURPLE_IDS,PURPLE_W,eng.c,0)}


function applySpecialVars(baseVars,role){
 const v={...(baseVars||{})};
 for(const r of SPECIAL_RULES){
   const on=!!SPECIAL_STATE[r.key]&&(!r.mainOnly||isMainRole(role));
   if(r.kind==="var")v[r.var]=on?r.value:0;
 }
 // 오온개공은 원본 조건 char_limit=101 + 근골60에 더해 명시 체크가 필요.
 v.__owon_enabled=isMainRole(role)&&!!SPECIAL_STATE.owon;
 return v;
}
function specialAllowedOverride(t,c){
 // 주인공 전용 특수자질만 별도 제한. 장골주(id 235)는 num_ZhuangGu>=10 조건만 적용되어 동료도 가능.
 const mainOnlySpecialIds=new Set([401,408,400,278,257,254,252,279]);
 if(mainOnlySpecialIds.has(+t.id) && +c.roleId!==1)return false;
 // 오온개공: ID가 명확하지 않아 테이블 조건(char_limit 101 + sx_limit con>=60)을 이용.
 const L=t.limits||{};
 const looksOwon=(+L.char_limit===101 && Array.isArray(L.sx_limit) && String(L.sx_limit[0])==="con" && +L.sx_limit[1]>=60);
 if(looksOwon && !c.vars.__owon_enabled)return false;
 return true;
}
function renderSpecialChecks(){
 const r=roleObj();
 if(!SAVE||!r){specialChecks.innerHTML='<div class="small">세이브와 캐릭터를 먼저 선택하세요.</div>';return}
 const isMain=isMainRole(r);
 const card=scopedDocument.getElementById('specialCard');
 if(card)card.open=isMain;
 const vars=SAVE.globalVariable||{};
 let h="";
 for(const x of SPECIAL_RULES){
   // Companion cards only contain genuinely companion-eligible conditions.
   if(!isMain&&x.mainOnly)continue;
   let checked=false,disabled=false,note="";
   if(x.kind==="mainCon60"){
     const con=stat(r,"Con");
     disabled=!isMain||con<60;
     checked=!disabled && (SPECIAL_STATE[x.key]??false);
     note=!isMain?"주인공 전용":(con<60?`근골 ${con} / 60 필요`:`근골 ${con}`);
   }else{
     const cur=vars[x.var];
     disabled=!!x.mainOnly && !isMain;
     if(SPECIAL_STATE[x.key]===undefined)SPECIAL_STATE[x.key]=(+cur===+x.value);
     checked=!disabled && !!SPECIAL_STATE[x.key];
     note=disabled?"주인공 전용":`조건값 ${x.var}=${x.value}${x.note?` · ${x.note}`:""}`;
   }
   const zhuangguWarn=x.key==="num_ZhuangGu"?`<br><span class="small">※ 장골주 자질을 원치 않으면 <b>장골주 10개 이상 복용 금지</b></span>`:"";
   const owonWarn=x.key==="owon"?`<br><span class="small">※ <b>주인공 + 근골 60 이상</b>에서만 등장</span>`:"";
   h+=`<label style="display:flex;gap:7px;align-items:flex-start;border:1px solid #d5d9de;border-radius:8px;padding:8px">
     <input type="checkbox" class="specialChk" data-key="${x.key}" ${checked?"checked":""} ${disabled?"disabled":""}>
     <span><b>${x.label}</b><br><span class="small">${note}</span>${owonWarn}${zhuangguWarn}</span>
   </label>`;
 }
 specialChecks.innerHTML=h;
 scopedDocument.querySelectorAll(".specialChk").forEach(el=>el.onchange=()=>{
   SPECIAL_STATE[el.dataset.key]=el.checked;
   cancelRawCalculation();LAST_N_ROWS=null;nPage=1;renderNPage();
   ENGINE_CACHE.clear(); DAO_V288_CACHE=null;DAO_V296_EXCHANGE_CACHE=null; RAW=[]; CANDS=[]; LAST_CAND_KEY=""; rawBody.innerHTML=""; rawFullBody.innerHTML=""; rawFullSummary.innerHTML=""; candidateSel.innerHTML="";  simRefresh();
   status.innerHTML='<div class="warn">특수맥 조건이 변경되었습니다. 다시 계산을 눌러주세요.</div>';
 });
}

function stateFromSave(save,role,vip=1,zOverride=null){
 const born=role.BornTalent||{},luck=role.LuckTalent||{};
 const talents=[];for(const x of recs(role.Talents)){const id=x?.ID??x?.id;if(id!=null&&+id>0)talents.push({id:+id,locked:!!(x.Lock??x.lock)})}
 const pills=recs(save.Items).filter(x=>x&&+x.ID===2601).reduce((a,x)=>a+(+x.Num||0),0);
 const st={mode:"seed",zizhi:+(zOverride||role.ZiZhi||153),sex:+(role.Sex||1),vip:+vip,seed:+(born.S||0),
 luck_seed:+(luck.S||0),luck_seed_inited:luck.S!=null,role_id:+role.ID,salt:+(save.CenterID||278440)%1000000,
 talents,tal_lucky:+(role.TalLucky||0),total_wash:0,total_talent_bars:0,total_pills:0,bag_pills:pills,has_bag_pills:true,
 gold_count:0,pity_count:0,quality_counts:{"1":0,"2":0,"3":0,"4":0},last_purple_total_pills:null,exchange_count:0,
 role_level:+(role.Level||90),role_stats:{str_val:stat(role,"Str"),dex:stat(role,"Dex"),con:stat(role,"Con"),int_val:stat(role,"Int")},
 global_vars:applySpecialVars(save.globalVariable||{},role)};
 if(Object.prototype.hasOwnProperty.call(born,"RC")){st.born_talent_rc=+(born.RC||0);st.international_wash=true}
 return st;
}
function washOnce(before){
 const s=dc(before),eng=engineFor(s),q=+s.zizhi,slots=+QUAL[String(q)].slots;
 const kept=s.talents.filter(t=>t.locked).map(dc),locks=kept.length;if(locks>=slots)throw Error("모든 슬롯 잠금");
 const cost=COST[slots][locks];let seed=+s.seed,rc=+(s.born_talent_rc||0),luck=+(s.luck_seed||0),linit=!!s.luck_seed_inited;
 const intl=!!s.international_wash,pityArmed=+s.tal_lucky>=+QUAL[String(q)].base_pity;let pityActive=pityArmed;
 let talents=kept,seen=new Set(kept.map(t=>+t.id)),purplePage=false,pityTriggered=false,draws=0;
 const quals={"1":+(s.quality_counts?.["1"]||0),"2":+(s.quality_counts?.["2"]||0),"3":+(s.quality_counts?.["3"]||0),"4":+(s.quality_counts?.["4"]||0)};
 while(talents.length<slots){
   let c;if(pityActive){if(!linit){luck=seed;linit=true}[c,luck]=rawPurple(luck,eng)}
   else{[c,seed]=rawNormal(seed,eng,intl?rc:0);if(intl)rc++}
   if(++draws>100000)throw Error("wash draw did not converge");
   if(!eng.allowed.has(c)||seen.has(c))continue;
   const w=+BYID.get(c).weight;if(w===4&&purplePage)continue;
   talents.push({id:c,locked:false});seen.add(c);quals[String(w)]++;
   if(w===4){purplePage=true;pityTriggered=pityActive;pityActive=false}
 }
 const washNo=+s.total_wash+1,pills=+s.total_pills+cost,prev=s.last_purple_total_pills;
 const gap=!purplePage?null:pills-(prev||0),wasFirst=purplePage&&+s.gold_count===0;
 Object.assign(s,{seed,luck_seed:luck,luck_seed_inited:linit,talents,tal_lucky:purplePage?0:+s.tal_lucky+slots-locks,
 total_wash:washNo,total_talent_bars:+s.total_talent_bars+slots-locks,total_pills:pills,bag_pills:Math.max(0,+s.bag_pills-cost),
 gold_count:+s.gold_count+(purplePage?1:0),pity_count:+s.pity_count+(pityTriggered?1:0),quality_counts:quals});
 if(intl)s.born_talent_rc=rc;if(purplePage)s.last_purple_total_pills=pills;
 return {state:s,result:{wash_no:washNo,talents:dc(talents),got_gold:purplePage,pills_used:cost,total_pills:pills,was_pity:pityTriggered,
 pity_armed:pityArmed,tal_lucky:s.tal_lucky,purple_gap_pills:gap,is_first_purple:wasFirst,raw_draws:draws}};
}
function scanPurples(base,maxWashes=10000,count=100){
 let s=dc(base);s.talents=s.talents.map(t=>({...t,locked:false}));const eng=engineFor(s),last=new Map(),out=[];let pities=0;
 for(const sl of s.talents){const it=BYID.get(+sl.id);if(it)last.set(+it.type,[0,0,it])}
 for(let z=0;z<maxWashes;z++){
   const beforeBar=+s.total_talent_bars,step=washOnce(s);s=step.state;
   const unlocked=step.result.talents.filter(t=>!t.locked);
   for(let off=0;off<unlocked.length;off++){
     const it=BYID.get(+unlocked[off].id),type=+it.type,bar=beforeBar+off+1;
     const earlier=+it.id===251?null:last.get(type);
     if(+it.weight===4){
       const priorPurple=!!earlier&&+earlier[2].weight===4,isShen=type===248;
       let can=false,reason=null;
       if(+it.id===251){can=false;reason="일심겸용은 동류 충돌맥 없음"}
       else if(isShen){can=true;reason=earlier?null:"첫 신맥: 이후 신맥 상호충돌 후보"}
       else if(!earlier){can=false;reason="동류 충돌맥 없음"}
       else if(priorPurple){can=false;reason="앞선 동류가 자맥뿐"}
       else can=true;
       out.push({wash_no:bar,wash_times:+s.total_wash,talent_id:+it.id,talent_name:it.name_ko||it.name,was_pity:!!step.result.was_pity,
       earlier_conflict_name:earlier?(earlier[2].name_ko||earlier[2].name):null,earlier_conflict_id:earlier?+earlier[2].id:null,
       earlier_conflict_wash_no:earlier?earlier[0]:null,earlier_conflict_wash_times:earlier?earlier[1]:null,
       earlier_conflict_gap:earlier?bar-earlier[0]:null,earlier_conflict_is_purple:priorPurple,can_exchange:can,block_reason:reason});
       if(step.result.was_pity)pities++;
     }
     last.set(type,[bar,+s.total_wash,it]);
   }
   if(out.length>=count)break;
 }
 return out;
}

async function scanPurplesAsync(base,maxWashes=10000,count=100,onProgress=null){
 const eng=engineFor(base),slots=+QUAL[String(base.zizhi)].slots,basePity=+QUAL[String(base.zizhi)].base_pity;
 let seed=+base.seed,rc=+(base.born_talent_rc||0),luck=+(base.luck_seed||0),linit=!!base.luck_seed_inited;
 const intl=!!base.international_wash;
 let talLucky=+base.tal_lucky,totalWash=0,totalBars=0,out=[],last=new Map();
 for(const sl of base.talents){const it=BYID.get(+sl.id);if(it)last.set(+it.type,[0,0,it])}
 for(let z=0;z<maxWashes && out.length<count;z++){
   totalWash++;
   let pityActive=talLucky>=basePity,pityTriggered=false,purplePage=false,accepted=0;
   const seen=new Set();
   while(accepted<slots){
     let id;
     if(pityActive){
       if(!linit){luck=seed;linit=true}
       [id,luck]=rawPurple(luck,eng);
     }else{
       [id,seed]=rawNormal(seed,eng,intl?rc:0); if(intl)rc++;
     }
     if(!eng.allowed.has(id)||seen.has(id))continue;
     const it=BYID.get(id); if(+it.weight===4&&purplePage)continue;
     seen.add(id);accepted++;totalBars++;
     const type=+it.type,earlier=+it.id===251?null:last.get(type);
     if(+it.weight===4){
       const priorPurple=!!earlier&&+earlier[2].weight===4,isShen=type===248;
       let can=false,reason=null;
       if(+it.id===251){can=false;reason="일심겸용은 동류 충돌맥 없음"}
       else if(isShen){can=false;reason="신맥 파트너는 전체 첫천장 전 원시 자맥에서 별도 판정"}
       else if(!earlier){can=false;reason="동류 충돌맥 없음"}
       else if(priorPurple){can=false;reason="앞선 동류가 자맥뿐"}
       else can=true;
       out.push({wash_no:totalBars,wash_times:totalWash,talent_id:+it.id,talent_name:it.name_ko||it.name,
         was_pity:!!pityActive,earlier_conflict_name:earlier?(earlier[2].name_ko||earlier[2].name):null,
         earlier_conflict_id:earlier?+earlier[2].id:null,earlier_conflict_wash_no:earlier?earlier[0]:null,
         earlier_conflict_wash_times:earlier?earlier[1]:null,earlier_conflict_gap:earlier?totalBars-earlier[0]:null,
         earlier_conflict_is_purple:priorPurple,can_exchange:can,block_reason:reason});
       purplePage=true;pityTriggered=!!pityActive;pityActive=false;
     }
     last.set(type,[totalBars,totalWash,it]);
   }
   talLucky=purplePage?0:talLucky+slots;
   if(z%150===149){if(onProgress)onProgress(totalWash,out.length);await new Promise(r=>setTimeout(r,0))}
 }
 // 신맥은 '첫 천장 전' 다른 신맥이 실제 원시 자맥에 존재해야 최초 무한교체 가능.
 const firstPityIdx=out.findIndex(x=>x.was_pity),pre=firstPityIdx<0?out:out.slice(0,firstPityIdx);
 for(const x of out){
   if(+BYID.get(x.talent_id)?.type!==248)continue;
   const partners=pre.filter(y=>y!==x && +BYID.get(y.talent_id)?.type===248 && y.talent_id!==x.talent_id);
   if(partners.length){
     partners.sort((a,b)=>Math.abs(a.wash_no-x.wash_no)-Math.abs(b.wash_no-x.wash_no));
     const p=partners[0];
     x.can_exchange=!x.was_pity && (firstPityIdx<0 || out.indexOf(x)<firstPityIdx);
     x.earlier_conflict_name=p.talent_name;
     x.earlier_conflict_id=p.talent_id;
     x.earlier_conflict_wash_no=p.wash_no;
     x.earlier_conflict_wash_times=p.wash_times;
     x.block_reason=null;
   }else{
     x.can_exchange=false;
     x.earlier_conflict_name=null;x.earlier_conflict_id=null;x.earlier_conflict_wash_no=null;x.earlier_conflict_wash_times=null;
     x.block_reason="첫 천장 전 다른 신맥 없음";
   }
 }

 // 절대 규칙: 첫 천장이 한 번이라도 나온 뒤의 모든 원시 자맥은 신규 무한교체 시작 불가.
 let pitySeen=false;
 for(const x of out){
   x.hasPriorPity=pitySeen;
   if(pitySeen){
     x.can_exchange=false;
     x.block_reason="앞에서 천장 발생 → 이후 무한교체 시작 불가";
   }
   if(x.was_pity){
     x.can_exchange=false;
     x.block_reason="천장 자맥 → 무한교체 시작 불가";
     pitySeen=true;
   }
 }
 return out;
}

function findExchangeCandidates(base,ps=null){
 ps=ps||scanPurples(base,10000,100);
 const fixed=!!base.luck_seed_inited,first=ps[0],directPity=!!(first&&first.was_pity&&!fixed),out=[];
 for(const r of ps){
   const sh=+BYID.get(r.talent_id)?.type===248;
   const conflictName=r.earlier_conflict_name||"";
   const conflictId=r.earlier_conflict_id??null;
   const conflictBar=+(r.earlier_conflict_wash_no||0),conflictWash=+(r.earlier_conflict_wash_times||0);
   const avail=!!(r.can_exchange&&conflictName)&&!r.was_pity&&!r.hasPriorPity;
   out.push({...r,conflictName,conflictId,conflictWashNo:conflictBar,conflictWashTimes:conflictWash,isShenmai:sh,
     isDirectPity:!!(directPity&&r===first),canInitialize:fixed||avail});
 }
 return out;
}
function exchangeSequence(luckSeed,state,count=15){
 const eng=engineFor(state),out=[];let seed=+luckSeed,draws=0;
 while(out.length<count){let id;[id,seed]=rawPurple(seed,eng);if(++draws>200000)throw Error("purple stream stop");if(eng.allowed.has(id))out.push({id,name:BYID.get(id).name_ko||BYID.get(id).name,seed})}
 return out;
}
function exchangeNRows(base,c,maxN=30,count=15){
 if(c.canInitialize===false)throw Error("이 자맥은 최초 무한교체를 시작할 수 없음");
 let s=dc(base);
 s.talents=s.talents.map(t=>({...t,locked:false}));
 s.bag_pills=999999999;s.has_bag_pills=true;

 const fixed=!!s.luck_seed_inited;
 if(fixed){
   return [{n:0,pills:0,luck:+s.luck_seed,draws:exchangeSequence(+s.luck_seed,s,count)}];
 }
 if(c.was_pity||c.hasPriorPity)throw Error("천장 또는 천장 이후 자맥은 신규 무한교체 불가");
 if(!c.conflictId)throw Error("가장 가까운 충돌맥이 없음");

 const target=+c.talent_id, conflict=+c.conflictId, conflictWash=+c.conflictWashTimes;
 if(!conflictWash)throw Error("가장 가까운 충돌맥 회차 정보 없음");

 // A. 원시표에 기록된 가장 가까운 충돌맥 회차까지 무잠금으로 정확히 재현.
 while(+s.total_wash<conflictWash)s=washOnce(s).state;
 if(+s.total_wash!==conflictWash)throw Error("충돌맥 회차 재현 실패");

 let ci=s.talents.findIndex(x=>+x.id===conflict);
 if(ci<0)throw Error(`가장 가까운 충돌맥 ${nm(conflict)}이 원시 회차 ${conflictWash} 페이지에 없음`);

 // B. 그 충돌맥만 즉시 잠금.
 s.talents=s.talents.map((x,i)=>({...x,locked:i===ci}));

 // C. 그 잠금을 유지한 채 선택한 자맥이 뜰 때까지 세수하고 자맥도 잠금.
 let ti=s.talents.findIndex(x=>+x.id===target);
 if(ti<0){
   let guard=30000;
   while(guard-->0){
     s=washOnce(s).state;
     ci=s.talents.findIndex(x=>+x.id===conflict);
     if(ci<0)throw Error(`잠근 충돌맥 ${nm(conflict)}이 유지되지 않음`);
     s.talents[ci].locked=true;
     ti=s.talents.findIndex(x=>+x.id===target);
     if(ti>=0)break;
   }
   if(ti<0)throw Error(`목표 자맥 ${nm(target)}을 찾지 못함`);
 }
 s.talents[ti].locked=true;

 const locked=s.talents.filter(x=>x.locked);
 const slots=+QUAL[String(s.zizhi)]?.slots||0;
 if(slots<2)throw Error(`현재 원시 계산 개방 칸은 ${slots}칸입니다. 무한교체/치환은 충돌맥+자맥 2칸이 필요하므로 최소 2칸을 개방하세요.`);
 if(locked.length!==2||!locked.some(x=>+x.id===conflict)||!locked.some(x=>+x.id===target))
   throw Error("기준상태가 '충돌맥+자맥 2칸 잠금'이 아님");

 // 이 prepared가 모든 N행의 동일한 기준상태. 원시 계산에서 선택한 슬롯 수를 그대로 사용한다.
 const prepared=dc(s), basePills=+prepared.total_pills, rows=[];

 let nextPurpleN=null, nextPurpleId=null;
 const effectiveMaxN=slots===2?0:maxN;
 for(let n=0;n<=effectiveMaxN;n++){
   // 중요: 이전 N행에서 이어가지 않는다. 매번 동일 prepared 상태에서 새로 시작.
   let branch=dc(prepared), invalid=false;
   for(let k=0;k<n;k++){
     const beforeIds=new Set(branch.talents.filter(x=>x.locked).map(x=>+x.id));
     const tr=washOnce(branch);
     branch=tr.state; // 2잠금 유지, 원시 계산에서 연 나머지 자유칸 전체를 세수
     const lc=branch.talents.filter(x=>x.locked);
     if(lc.length!==2||!lc.some(x=>+x.id===conflict)||!lc.some(x=>+x.id===target))
       throw Error(`N=${n} 진행 중 잠금쌍 유지 실패`);

     // 남은 자유칸에서 새로운 자맥이 뜨는 순간부터 무한교체 N 창 종료.
     const fresh=branch.talents.find(x=>!x.locked && +BYID.get(+x.id)?.weight===4);
     if(fresh){
       invalid=true;
       nextPurpleId=+fresh.id;
       nextPurpleN=k+1;
       break;
     }
   }
   if(invalid)break;

   const luck=+branch.seed;
   rows.push({
     n,
     pills:+branch.total_pills-basePills,
     luck,
     draws:exchangeSequence(luck,branch,count),
     preparedSeed:+prepared.seed,
     freeSlots:Math.max(0,slots-2),
     nextPurpleN
   });
 }
 rows.nextPurpleN=nextPurpleN;
 rows.nextPurpleId=nextPurpleId;
 rows.openSlots=slots;
 rows.freeSlots=Math.max(0,slots-2);
 return rows;
}
function nm(id){return koName(id)}
function qc(id){return "q"+(BYID.get(+id)?.weight||1)}


function uiYield(){return new Promise(r=>setTimeout(r,0))}
class MinHeap{
 constructor(){this.a=[]}
 get length(){return this.a.length}
 push(x){
   const a=this.a;a.push(x);let i=a.length-1;
   while(i>0){const p=(i-1)>>1;if(this.cmp(a[p],x)<=0)break;a[i]=a[p];i=p}a[i]=x;
 }
 pop(){
   const a=this.a;if(!a.length)return null;
   const root=a[0],last=a.pop();if(a.length){
     let i=0;
     while(true){
       let l=i*2+1,r=l+1;if(l>=a.length)break;
       let c=(r<a.length&&this.cmp(a[r],a[l])<0)?r:l;
       if(this.cmp(a[c],last)>=0)break;
       a[i]=a[c];i=c;
     }
     a[i]=last;
   }
   return root;
 }
 cmp(x,y){return x.cost-y.cost||x.serial-y.serial}
}

function unlockAll(st){
 const x=dc(st);x.talents=x.talents.map(t=>({...t,locked:false}));return x;
}
function heldGoals(st,goalSet){
 return st.talents.filter(t=>goalSet.has(+t.id)).map(t=>+t.id);
}
function lockIds(st,ids){
 const keep=new Set(ids),x=dc(st);
 x.talents=x.talents.map(t=>({...t,locked:keep.has(+t.id)}));
 return x;
}
function exchangeConflictsExact(st){
 const out=Array(st.talents.length).fill(null);
 for(let i=0;i<st.talents.length;i++){
   const cur=BYID.get(+st.talents[i].id);if(!cur)continue;
   for(let j=0;j<st.talents.length;j++){
     if(i===j)continue;
     const prev=BYID.get(+st.talents[j].id);
     if(!prev||+prev.type!==+cur.type)continue;
     const shen=+cur.type===248&&+cur.weight===4&&+prev.weight===4;
     if(j>i&&!shen)continue;
     const possible=shen||(+cur.weight===4&&+prev.weight<4);
     out[i]={index:i,earlier_index:j,can_exchange:possible};break;
   }
 }
 return out;
}
function exchangeOnceExact(before,index){
 const st=dc(before),conf=exchangeConflictsExact(st),match=index>=0&&index<st.talents.length&&conf[index];
 if(!match||!match.can_exchange)throw Error("충돌교체 조건 불충족");
 const removed=+st.talents[index].id;
 const remaining=st.talents.filter((_,i)=>i!==index).map(x=>({...x}));
 const existing=new Set(remaining.map(x=>+x.id));
 let luck=st.luck_seed_inited?+st.luck_seed:+st.seed,rep=null,guard=100000,eng=engineFor(st);
 while(guard-->0){
   [rep,luck]=rawPurple(luck,eng);
   if(eng.allowed.has(rep)&&!existing.has(rep))break;
 }
 if(rep==null)throw Error("치환 자맥 추첨 실패");
 remaining.push({id:+rep,locked:false});
 st.talents=remaining;st.luck_seed=luck;st.luck_seed_inited=true;st.tal_lucky=0;st.exchange_count=+(st.exchange_count||0)+1;
 return {state:st,from:removed,to:+rep};
}


function prepareFirstState(base,c){
 let st=unlockAll(base);st.bag_pills=999999999;st.has_bag_pills=true;
 const conflict=+c.conflictId,target=+c.talent_id,cw=+c.conflictWashTimes;
 if(!conflict||cw<0)throw Error("첫 무한교체 충돌맥 정보 없음");
 while(+st.total_wash<cw)st=washOnce(st).state;
 let ci=st.talents.findIndex(x=>+x.id===conflict);
 if(ci<0)throw Error(`첫 충돌맥 ${nm(conflict)} 재현 실패`);
 st.talents=st.talents.map((x,i)=>({...x,locked:i===ci}));
 let ti=st.talents.findIndex(x=>+x.id===target),guard=30000;
 while(ti<0&&guard-->0){
   st=washOnce(st).state;
   ci=st.talents.findIndex(x=>+x.id===conflict);if(ci<0)throw Error("첫 충돌맥 잠금 유실");
   st.talents[ci].locked=true;ti=st.talents.findIndex(x=>+x.id===target);
 }
 if(ti<0)throw Error("첫 자맥 재현 실패");
 st.talents[ti].locked=true;
 if(st.talents.filter(x=>x.locked).length>=+QUAL[String(st.zizhi)].slots)
   throw Error("무한교체 N을 돌릴 빈칸이 없음");
 return st;
}
function firstExchangeBranch(base,c,n){
 let st=prepareFirstState(base,c);
 for(let i=0;i<n;i++){
   const tr=washOnce(st);st=tr.state;
   const fresh=st.talents.find(x=>!x.locked && +BYID.get(+x.id)?.weight===4);
   if(fresh)throw Error(`N=${i+1}에서 다음 자맥 ${nm(fresh.id)} 등장 → 이 N부터 무한교체 불가`);
 }
 const idx=st.talents.findIndex(x=>+x.id===+c.talent_id);
 const ex=exchangeOnceExact(st,idx);
 return {state:unlockAll(ex.state),ex,preparedCost:+st.total_pills-(+base.total_pills||0)};
}
function stateKeyRoute(st){
 return [st.zizhi,st.seed,st.born_talent_rc||0,st.luck_seed||0,st.luck_seed_inited?1:0,st.tal_lucky,
   st.talents.map(x=>+x.id).join(","),st.exchange_count||0].join("|");
}

let DAO_V288_CACHE=null;
async function daoFirstPityWindowV288(){
 if(!SAVE)throw Error('세이브를 먼저 불러오세요.');
 const r=roleObj();if(!r)throw Error('캐릭터를 선택하세요.');
 let st=stateFromSave(SAVE,r,+vipSel.value,rawCalcZizhi());
 st=unlockAll(st);
 const rows=[];let firstPity=null,nextPurple=null,pityState=null,pityBeforeState=null,guard=10000;
 while(guard-->0 && !nextPurple){
   const beforeBars=+st.total_talent_bars;
   const beforeState=dc(st);
   const tr=washOnce(st);st=tr.state;
   const unlocked=tr.result.talents.filter(t=>!t.locked);
   const page=[];
   for(let i=0;i<unlocked.length;i++){
     const id=+unlocked[i].id,it=BYID.get(id);if(!it)continue;
     const rec={rawNo:beforeBars+i+1,wash:+st.total_wash,id,name:nm(id),weight:+it.weight,type:+it.type};
     rows.push(rec);page.push(rec);
   }
   const purple=page.find(x=>x.weight===4)||null;
   if(!firstPity){
     if(tr.result.got_gold && !tr.result.was_pity){
       throw Error(`첫 원시 자맥이 천장이 아닙니다. 원시 #${purple?.rawNo||'?'} ${purple?.name||''}`.trim());
     }
     if(tr.result.was_pity){
       if(!purple)throw Error('천장 자맥 행을 찾지 못했습니다.');
       firstPity=purple;pityState=dc(st);pityBeforeState=beforeState;
     }
   }else if(tr.result.got_gold && purple){
     nextPurple=purple;
   }
   if(st.total_wash%100===0)await uiYield();
 }
 if(!firstPity)throw Error('첫 천장을 찾지 못했습니다.');
 if(!nextPurple)throw Error('첫 천장 이후 다음 원시 자맥을 찾지 못했습니다.');
 return {rows,firstPity,nextPurple,pityState,pityBeforeState};
}
async function daoWindowCachedV288(){
 const key=[roleSel?.value||'',vipSel?.value||'',rawCalcZizhi(),JSON.stringify(SPECIAL_STATE||{})].join('|');
 if(DAO_V288_CACHE&&DAO_V288_CACHE.key===key)return DAO_V288_CACHE.data;
 const data=await daoFirstPityWindowV288();DAO_V288_CACHE={key,data};return data;
}
async function showDaoRawBeforeV288(){
 daoRawBeforeResult.innerHTML='<div class="warn">첫 천장 전 원시맥 계산 중...</div>';
 daoExchangeWindowResult.innerHTML='';
 try{
   const d=await daoWindowCachedV288();
   const rows=d.rows.filter(x=>x.rawNo<d.firstPity.rawNo);
   let h=`<div class="good"><b>첫 천장</b>: 원시 #${d.firstPity.rawNo} ${d.firstPity.name}<br><span class="small">아래 표는 천장 행을 제외한 직전까지의 모든 원시맥입니다. 실제 세수 3칸 단위처럼 <b>3행씩 굵은 구분선</b>으로 묶었습니다.</span></div>`;
   h+='<div class="scroll"><table class="dao-raw-v296"><thead><tr><th>원시 #</th><th>세수 회차</th><th>맥 이름</th><th>등급</th><th>계열(type)</th></tr></thead><tbody>';
   for(let i=0;i<rows.length;i++){
     const x=rows[i], group=Math.floor(i/3)+1;
     const top=(i%3===0)?' style="border-top:3px solid currentColor"':'';
     h+=`<tr${top} data-group="${group}"><td class="num">${x.rawNo}</td><td class="num">${x.wash}</td><td class="q${Math.max(1,Math.min(4,x.weight))}">${x.name}</td><td>${qualityLabel(x.weight)}</td><td>${x.type}</td></tr>`;
   }
   h+='</tbody></table></div>';
   daoRawBeforeResult.innerHTML=h;
 }catch(e){daoRawBeforeResult.innerHTML=`<div class="warn">${e.message||e}</div>`}
}
let DAO_V290_ROUTE_ROWS=[];
let DAO_V290_WINDOW=null;
let DAO_V296_EXCHANGE_CACHE=null;
function daoDeleteCandidatesV295(d){
 const pre=d.rows.filter(x=>x.rawNo<d.firstPity.rawNo && x.weight<4);
 const by=new Map();
 for(const x of pre){if(!by.has(x.id))by.set(x.id,[]);by.get(x.id).push(x)}
 const slots=+QUAL[String(d.pityState.zizhi)]?.slots||0;
 const oneLockCost=(COST?.[slots]?.[1]??0);
 const out=[];
 for(const arr of by.values()){
   for(let j=1;j<arr.length;j++){
     const prev=arr[j-1], del=arr[j];
     // Only accept the article's directly verifiable case:
     // previous copy is in the immediately preceding wash/table and is held for one roll.
     if(+del.wash!==+prev.wash+1)continue;
     out.push({id:del.id,name:del.name,lockRaw:prev.rawNo,lockWash:prev.wash,deleteRaw:del.rawNo,deleteWash:del.wash,washes:1,pills:oneLockCost});
   }
 }
 // User preference: nearest deletable duplicate to pity first; pill cost is identical for one-lock/one-roll candidates.
 return out.sort((a,b)=>b.deleteRaw-a.deleteRaw || a.pills-b.pills);
}
async function showDaoPullRouteV290(targetName,sourceRaw,sourceName,sourceCol){
 const box=scopedDocument.getElementById('daoPullRouteV290');if(!box)return;
 const d=DAO_V290_WINDOW;if(!d){box.innerHTML='<div class="warn">먼저 자맥 구간별 교체맥 표를 계산하세요.</div>';return}
 const row=DAO_V290_ROUTE_ROWS.find(x=>+x.rawNo===+sourceRaw);
 if(!row){box.innerHTML='<div class="warn">선택한 원시맥 행을 찾지 못했습니다.</div>';return}
 if(!SAVE||!roleObj()){box.innerHTML='<div class="warn">세이브와 캐릭터를 먼저 선택하세요.</div>';return}
 const targetSeed=+(row.luckStart??row.seedAfter??0);
 if(!targetSeed){box.innerHTML='<div class="warn">선택 행의 목표 seed를 찾지 못했습니다.</div>';return}
 function daoCurrentPillsValue(){
   const inputs=[...scopedDocument.querySelectorAll('input[type="number"],input:not([type])')];
   for(const el of inputs){
     const id=String(el.id||'').toLowerCase(),nm0=String(el.name||'').toLowerCase(),ph=String(el.placeholder||'');
     let label='';
     try{
       const lab=el.id?scopedDocument.querySelector(`label[for="${CSS.escape(el.id)}"]`):null;
       label=(lab?.textContent||'')+' '+(el.closest('label')?.textContent||'')+' '+(el.parentElement?.textContent||'');
     }catch(e){label=(el.parentElement?.textContent||'')}
     const sig=(label+' '+ph+' '+id+' '+nm0).replace(/\s+/g,' ');
     if(/현재\s*세수단|보유\s*세수단/.test(sig)){
       const v=Number(el.value);if(Number.isFinite(v)&&v>=0)return v;
     }
   }
   return 0;
 }
 const daoCurrentPills=daoCurrentPillsValue();

 let base=unlockAll(stateFromSave(SAVE,roleObj(),+vipSel.value,rawCalcZizhi()));
 base.bag_pills=999999999;base.has_bag_pills=true;
 const slots=+QUAL[String(base.zizhi)]?.slots||0;
 const pityAt=+QUAL[String(base.zizhi)]?.base_pity||0;
 if(slots<=0){box.innerHTML='<div class="warn">열린 슬롯이 없습니다.</div>';return}

 box.innerHTML=`<div class="warn"><b>${sourceName}</b> 목표 seed <b>${targetSeed}</b> 빠른 최소비용 탐색 중...<br><span class="small">가까운 순서가 아니라 <b>추가 세수단 비용이 싼 순서</b>로 검사합니다. 같은 비용에서는 천장에 가까운 후보부터 봅니다.</span></div>`;
 await uiYield();

 function unlocked(st){const x=dc(st);x.talents=(x.talents||[]).map(t=>({...t,locked:false}));return x}
 function probeKey(st){return [st.seed,st.born_talent_rc||0,st.tal_lucky,st.luck_seed||0,st.luck_seed_inited?1:0,st.gold_count||0,st.pity_count||0].join('|')}
 const probeCache=new Map();
 function probePitySeed(st){
   const u=unlocked(st),key=probeKey(u);if(probeCache.has(key))return probeCache.get(key);
   let s=u;const need=Math.max(0,pityAt-(+s.tal_lucky||0));const normalPages=Math.ceil(need/slots);const max=Math.min(48,normalPages+3);
   let out=null;
   for(let i=0;i<max;i++){
     const before=dc(s),tr=washOnce(before);s=tr.state;
     if(tr.result?.was_pity){out={seed:+before.seed,state:dc(s),washes:i+1};break}
     if(tr.result?.got_gold){out=null;break}
   }
   probeCache.set(key,out);return out;
 }

 // Baseline pages once. Attach exact original raw numbers to every slot.
 const pages=[];let scan=unlocked(base),guard=3000;
 while(guard-->0){const tr=washOnce(scan);scan=tr.state;if(tr.result?.got_gold)break;pages.push(unlocked(scan));}
 if(guard<=0){box.innerHTML='<div class="warn">기본 천장 이전 상태 재현 한도를 초과했습니다.</div>';return}
 const rawByNo=new Map();
 for(let i=0;i<pages.length;i++){
   const distFromPityPage=pages.length-1-i;
   const rawEnd=(+d.firstPity.rawNo)-1-distFromPityPage*slots;
   const rawStart=rawEnd-slots+1;
   const rs=(pages[i].talents||[]).slice(0,slots).map((t,j)=>({rawNo:rawStart+j,id:+t.id,name:nm(t.id)}));
   pages[i].__daoRawStart=rawStart;pages[i].__daoRawEnd=rawEnd;pages[i].__daoRawSlots=rs;
   for(const x of rs)rawByNo.set(+x.rawNo,x);
 }
 function traceEpisode(pg,lockIds,holdCount){
   let cursor=+pg.__daoRawEnd+1;const washes=[];
   for(let w=1;w<=holdCount;w++){
     const seen=new Set(lockIds.map(Number)),accepted=[],skipped=[];
     while(accepted.length<slots-lockIds.length && cursor<+d.firstPity.rawNo){
       const x=rawByNo.get(cursor);cursor++;
       if(!x)continue;
       if(seen.has(+x.id)){skipped.push(x);continue}
       seen.add(+x.id);accepted.push(x);
     }
     washes.push({accepted,skipped,cursorAfter:cursor});
   }
   return {washes,cursor};
 }
 function traceFreePage(startCursor){
   let cursor=startCursor,seen=new Set(),accepted=[],skipped=[];
   while(accepted.length<slots && cursor<+d.firstPity.rawNo){
     const x=rawByNo.get(cursor);cursor++;
     if(!x)continue;
     if(seen.has(+x.id)){skipped.push(x);continue}
     seen.add(+x.id);accepted.push(x);
   }
   return {accepted,skipped,cursorAfter:cursor};
 }
 function estimatedSkipCount(pg,lockIds,holdCount){
   try{
     const tr=traceEpisode(pg,lockIds,holdCount);
     return (tr.washes||[]).reduce((n,w)=>n+(w.skipped||[]).length,0);
   }catch(e){return 0}
 }

 // Build candidate operation shapes and order by ACTUAL pill cost first.
 // For a fixed lock count the per-wash cost is constant, so cost = unitCost * hold.
 const shapes=[];
 for(let lockCount=1;lockCount<slots;lockCount++){
   const unit=+(COST?.[slots]?.[lockCount]??0);if(unit<=0)continue;
   for(let hold=1;hold<=12;hold++)shapes.push({lockCount,hold,cost:unit*hold,unit});
 }
 shapes.sort((a,b)=>a.cost-b.cost || a.lockCount-b.lockCount || a.hold-b.hold);

 let best=null,checked=0,probes=0,lastCost=-1;

 function exactNearCandidate(pg,dist,lockIds,hold,win,label){
   let st=dc(pg),path=[],cost=0,ok=true;
   st.talents=st.talents.map(t=>({...t,locked:lockIds.includes(+t.id)}));
   if(st.talents.filter(t=>t.locked).length!==lockIds.length)return null;
   for(let h=1;h<=hold;h++){
     const before=dc(st);let tr;try{tr=washOnce(before)}catch(e){ok=false;break}
     st=tr.state;checked++;cost+=+tr.result.pills_used||0;
     path.push({locks:lockIds.map(id=>({id,name:nm(id)})),pills:+tr.result.pills_used||0,beforeSeed:+before.seed,afterSeed:+st.seed,talents:(tr.result.talents||[]).map(t=>nm(t.id))});
     if(tr.result?.got_gold){ok=false;break}
     st.talents=st.talents.map(t=>({...t,locked:lockIds.includes(+t.id)}));
   }
   if(!ok)return null;
   const probe=probePitySeed(st);probes++;
   if(!probe||+probe.seed!==targetSeed)return null;
   const rawSlots=dc(pg.__daoRawSlots||[]);
   const lockRawSlots=rawSlots.filter(x=>lockIds.includes(+x.id));
   const trace=traceEpisode(pg,lockIds,hold);
   const firstFree=traceFreePage(trace.cursor);
   return {cost,dist,hold,lockIds:dc(lockIds),path:dc(path),probe,checked,probes,win,
     rawStart:+pg.__daoRawStart,rawEnd:+pg.__daoRawEnd,rawSlots,lockRawSlots,trace,firstFree,label};
 }

 // DIRECT verification of the user's observed pattern:
 // within the 4 pages immediately before pity, try every 1-lock and 2-lock choice,
 // especially hold=1 then unlock and continue normally to pity. This catches routes such as
 // "two talents locked one wash -> unlock -> one normal wash -> pity" without relying on generic ordering.
 const direct=[];
 let directChecked=0;
 const nearLimit=Math.min(4,pages.length);
 for(let dist=0;dist<nearLimit;dist++){
   const pg=pages[pages.length-1-dist];if(!pg)continue;
   const n=Math.min(slots,(pg.talents||[]).length);
   for(let lockCount=1;lockCount<=Math.min(2,slots-1);lockCount++){
     for(let m=1;m<(1<<n);m++){
       let c=0;for(let i=0;i<n;i++)if(m&(1<<i))c++;
       if(c!==lockCount)continue;
       const lockIds=[];for(let i=0;i<n;i++)if(m&(1<<i))lockIds.push(+pg.talents[i].id);
       for(let hold=1;hold<=3;hold++){
         directChecked++;
         if(directChecked===1 || directChecked%6===0){
           box.innerHTML=`<div class="warn"><b>최소비용 탐색 중</b> · 천장 직전 직접검증<br>`+
             `현재 검색 <b>#${directChecked}</b> · 페이지 ${dist+1}/${nearLimit} · 잠금 ${lockCount}개 · 유지 ${hold}회 · 누적 잠금 ${checked.toLocaleString()}회 · probe ${probes.toLocaleString()}회</div>`;
           await uiYield();
         }
         const cand=exactNearCandidate(pg,dist,lockIds,hold,nearLimit,'천장 직전 직접검증');
         if(cand)direct.push(cand);
       }
     }
   }
 }
 if(direct.length){
   direct.sort((x,y)=>x.cost-y.cost || x.dist-y.dist || x.hold-y.hold || x.lockIds.length-y.lockIds.length);
   best=direct[0];
 }

 // Generic cost-first search: each page is tested ONCE per operation shape.
 // row.shift is only a search heuristic; success is still exact target Born seed equality.
 const targetShift=Math.max(0,Number(row.shift)||0);
 const dynamicMax=Math.min(Math.max(0,pages.length-1), Math.max(40, targetShift>0 ? targetShift*12+24 : 40));
 function buildDistOrder(maxDist,shift){
   const out=[],seen=new Set();
   const add=(d)=>{d=Math.max(0,Math.min(maxDist,Math.round(d)));if(!seen.has(d)){seen.add(d);out.push(d)}};
   const band=(center,radius)=>{
     center=Math.max(0,Math.min(maxDist,Math.round(center)));
     add(center);
     for(let k=1;k<=radius;k++){add(center-k);add(center+k)}
   };
   if(shift>=8){
     band(Math.min(maxDist,shift*12),12);
     band(Math.min(maxDist,shift*9),10);
     band(Math.min(maxDist,shift*6),8);
   }
   band(Math.min(maxDist,40),8);
   band(Math.min(maxDist,20),6);
   band(0,4);
   if(shift>=8){for(let d=maxDist;d>=0;d--)add(d)}else{for(let d=0;d<=maxDist;d++)add(d)}
   return out;
 }
 const distOrder=buildDistOrder(dynamicMax,targetShift);
 let lastUiChecked=-1;
 outer:{
 // v3.50 target-seed-directed daomai/kamek search.
 // First resolve the clicked Born seed to its raw RNG position, then search only states whose unlocked-pity seed approaches it.
 const requestedSkip=Math.max(0,targetShift);
 const baselineCost=requestedSkip>0?requestedSkip*4:0;
 const SLICE_MS=4,UI_MS=80,BRANCH_KEEP=3;
 const seedToRaw=new Map();
 for(const [rn,x] of rawByNo.entries()){
   if(x&&Number.isFinite(+x.seedAfter))seedToRaw.set(+x.seedAfter,+rn);
   if(x&&Number.isFinite(+x.seedBefore)&&!seedToRaw.has(+x.seedBefore))seedToRaw.set(+x.seedBefore,+rn-1);
 }
 const targetRaw=seedToRaw.has(+targetSeed)?seedToRaw.get(+targetSeed):null;

 function stateSig(st){
   if(typeof stateKeyRoute==='function')return stateKeyRoute(st);
   return [st.seed,st.born_talent_rc||0,st.luck_seed||0,st.luck_seed_inited?1:0,st.tal_lucky,(st.talents||[]).map(x=>+x.id).join(',')].join('|');
 }
 function heapCmp(a,b){return a.score-b.score||a.need-b.need||a.cost-b.cost||a.stall-b.stall||b.startIndex-a.startIndex||a.depth-b.depth}
 function heapPush(h,x){h.push(x);let i=h.length-1;while(i>0){let p=(i-1)>>1;if(heapCmp(h[p],x)<=0)break;h[i]=h[p];i=p}h[i]=x}
 function heapPop(h){if(!h.length)return null;const root=h[0],last=h.pop();if(!h.length)return root;let i=0;while(true){let l=i*2+1,r=l+1;if(l>=h.length)break;let c=(r<h.length&&heapCmp(h[r],h[l])<0)?r:l;if(heapCmp(last,h[c])<=0)break;h[i]=h[c];i=c}h[i]=last;return root}
 function unlockedCopy(st){const x=dc(st);x.talents=(x.talents||[]).map(t=>({...t,locked:false}));return x}
 function tryWash(st,lockIds){
   let x=unlockedCopy(st);const set=new Set(lockIds||[]);x.talents=(x.talents||[]).map(t=>({...t,locked:set.has(+t.id)}));
   let tr;try{tr=washOnce(x)}catch(_){return null}
   if(tr.result?.got_gold||tr.result?.was_pity)return null;
   return {state:unlockedCopy(tr.state),result:tr.result,before:x};
 }
 function pityInfo(st){
   let p=null;try{p=probePitySeed(unlockedCopy(st))}catch(_){return null}
   if(!p)return null;
   const r=seedToRaw.has(+p.seed)?seedToRaw.get(+p.seed):null;
   return {probe:p,raw:r};
 }
 function actionRecord(kind,lockIds,tr){return {kind,lockIds:(lockIds||[]).slice(),pills:+tr.result.pills_used||0,beforeSeed:+tr.before.seed,afterSeed:+tr.state.seed,talents:(tr.result.talents||[]).map(t=>({id:+t.id,name:nm(t.id)}))}}
 function collectActions(node){const rev=[];let n=node;while(n&&n.action){rev.push(n.action);n=n.parent}rev.reverse();return rev}
 function groupedEpisodes(actions,startPg){
   const out=[];let cur=null;
   for(const a of actions){
     if(a.kind==='free'){cur=null;continue}
     const key=a.lockIds.slice().sort((x,y)=>x-y).join(',');
     if(cur&&cur.key===key){cur.episode.hold++;cur.episode.cost+=a.pills;cur.steps.push({beforeSeed:a.beforeSeed,afterSeed:a.afterSeed,pills:a.pills,talents:a.talents.map(x=>x.name)});continue}
     cur={key,episode:{pg:startPg,lockIds:a.lockIds.slice(),hold:1,skip:0,cost:a.pills,kind:a.lockIds.length===1?'1잠금 실제상태':'2잠금 실제상태'},steps:[{beforeSeed:a.beforeSeed,afterSeed:a.afterSeed,pills:a.pills,talents:a.talents.map(x=>x.name)}]};out.push(cur)
   }
   return out;
 }
 function nowMs(){return (typeof performance!=='undefined'&&performance.now)?performance.now():Date.now()}

 // Resolve the actual raw distance from the default unlocked pity to the clicked target seed.
 let baseInfo=null;
 for(let i=pages.length-1;i>=0&&!baseInfo;i--)baseInfo=pityInfo(pages[i]);
 const baseRaw=baseInfo&&baseInfo.raw!=null?baseInfo.raw:null;
 const derivedNeed=(targetRaw!=null&&baseRaw!=null)?(+targetRaw-+baseRaw):requestedSkip;
 const goalNeed=Math.max(0,Number.isFinite(derivedNeed)?derivedNeed:requestedSkip);
 const solutionCostFloor=Math.max(0,goalNeed*4);
 const maxExtraCost=Math.max(24,solutionCostFloor+32);
 const maxNodes=Math.max(1200,Math.min(3600,1200+goalNeed*120));
 const needSlack=Math.max(2,Math.min(5,Math.ceil(goalNeed/7)));
 const BEAM_PER_CELL=8;
 const cellSeen=new Map();
 function scoreOf(cost,need){return cost+Math.max(0,need)*4}
 function admitCell(cost,need,startIndex){
   const layer=Math.floor(cost/4),key=layer+'|'+need;
   let a=cellSeen.get(key);if(!a){a=[];cellSeen.set(key,a)}
   const q={cost,need,startIndex};a.push(q);a.sort((x,y)=>y.startIndex-x.startIndex||x.cost-y.cost);
   if(a.length>BEAM_PER_CELL)a.length=BEAM_PER_CELL;
   return a.includes(q);
 }

 const heap=[],seen=new Map();
 for(let i=0;i<pages.length;i++){
   const st=unlockedCopy(pages[i]),pi=pityInfo(st);if(!pi)continue;
   const need=(targetRaw!=null&&pi.raw!=null)?(+targetRaw-+pi.raw):goalNeed;
   if(need<0||need>goalNeed+needSlack)continue;
   const n={st,cost:0,need,score:scoreOf(0,need),stall:0,startIndex:i,depth:0,parent:null,action:null,startPg:pages[i],probe:pi.probe,hasLock:false};
   const k=stateSig(st),ov=seen.get(k);if(!ov||i>ov.startIndex){seen.set(k,{cost:0,need,startIndex:i});heapPush(heap,n)}
 }
 let expanded=0,sliceStart=nowMs(),lastUi=0;
 while(heap.length&&expanded<maxNodes){
   const cur=heapPop(heap);expanded++;
   const sig=stateSig(cur.st),sv=seen.get(sig);
   if(sv&&(cur.cost>sv.cost||(cur.cost===sv.cost&&cur.need>sv.need)))continue;

   if(cur.cost>=solutionCostFloor&&cur.need===0&&cur.hasLock&&cur.probe&&+cur.probe.seed===+targetSeed){
     probes++;
     const actions=collectActions(cur),eps=groupedEpisodes(actions,cur.startPg),firstLock=actions.find(a=>a.kind!=='free');
     const first=eps[0]?.episode||{pg:cur.startPg,lockIds:firstLock?.lockIds||[],hold:1};
     const rawSlots=dc(cur.startPg.__daoRawSlots||[]),lockRawSlots=rawSlots.filter(x=>(first.lockIds||[]).includes(+x.id));
     best={cost:cur.cost,dist:pages.length-1-cur.startIndex,hold:first.hold||1,lockIds:(first.lockIds||[]).slice(),path:eps[0]?.steps||[],probe:cur.probe,checked:expanded,probes,win:pages.length,
       rawStart:+cur.startPg.__daoRawStart,rawEnd:+cur.startPg.__daoRawEnd,rawSlots,lockRawSlots,trace:null,firstFree:null,label:'목표 seed 역산 · 비용하한 '+solutionCostFloor+'단부터 실제 washOnce 검증',
       estimatedSkips:goalNeed,baselineCost:goalNeed*4,multiEpisodes:eps,episodeCount:eps.length,expandedNodes:expanded,targetRaw,baseRaw};
     break;
   }
   if(cur.cost>maxExtraCost)continue;

   const visible=(cur.st.talents||[]).map(t=>+t.id),ops=[{kind:'free',ids:[]}];
   for(const id of visible)ops.push({kind:'lock',ids:[id]});
   for(let i=0;i<visible.length;i++)for(let j=i+1;j<visible.length;j++)ops.push({kind:'lock',ids:[visible[i],visible[j]]});
   const nexts=[];
   let opNo=0,lastOpLabel='무잠금';
   for(const op of ops){
     opNo++;
     lastOpLabel=op.kind==='free'?'무잠금':op.ids.map(id=>nm(id)).join(' + ')+' 잠금';
     const tr=tryWash(cur.st,op.ids);if(!tr)continue;
     const edge=op.kind==='free'?0:(+tr.result.pills_used||0),nc=cur.cost+edge;if(nc>maxExtraCost)continue;
     const pi=pityInfo(tr.state);if(!pi)continue;
     const need=(targetRaw!=null&&pi.raw!=null)?(+targetRaw-+pi.raw):cur.need;
     if(need<0||need>goalNeed+needSlack)continue;
     const improved=need<cur.need;
     const stall=improved?0:(cur.stall+1);
     if(!improved&&op.kind!=='free'&&stall>1)continue;
     if(!improved&&op.kind==='free'&&stall>4)continue;
     const nn={st:tr.state,cost:nc,need,score:scoreOf(nc,need),stall,startIndex:cur.startIndex,depth:cur.depth+1,parent:cur,action:actionRecord(op.kind,op.ids,tr),startPg:cur.startPg,probe:pi.probe,hasLock:cur.hasLock||op.kind!=='free'};
     nexts.push({nn,op,improved,delta:cur.need-need});
     // Long per-state loops were the main freeze. Yield even inside one state's 7 operation checks.
     if(opNo%2===0){
       const tt=nowMs();
       if(tt-lastUi>=UI_MS){lastUi=tt;box.innerHTML=`<div class="warn"><b>목표 seed 역산 탐색 중</b><br>`+
         `1. 목표 seed 확정: <b>${targetSeed}</b>${targetRaw!=null?` · raw #${targetRaw}`:''}<br>`+
         `2. 기본 천장 raw: ${baseRaw!=null?'#'+baseRaw:'확인불가'} → 필요한 추가 소비 <b>${goalNeed}</b>개 · 정답 최소비용 <b>${solutionCostFloor}단</b><br>`+
         `3. 현재 상태: ${expanded.toLocaleString()}/${maxNodes.toLocaleString()} · 대기 ${heap.length.toLocaleString()} · 남은 raw <b>${cur.need}</b> · 비용 ${cur.cost}단${cur.cost<solutionCostFloor?' (연결 단계 · 후보검증 안 함)':''}<br>`+
         `4. 현재 동작 검사: <b>${opNo}/${ops.length}</b> · ${lastOpLabel}<br>`+
         `5. 이 상태에서 유효 후보: ${nexts.length}개</div>`}
       await uiYield();sliceStart=nowMs();
     }
   }
   // Keep only the few moves that most directly approach the already-fixed target seed.
   nexts.sort((a,b)=>a.nn.score-b.nn.score||(b.improved-a.improved)||b.delta-a.delta||a.nn.cost-b.nn.cost||a.nn.stall-b.nn.stall);
   for(const {nn} of nexts.slice(0,BRANCH_KEEP)){
     // Same cost-layer / remaining-raw cell keeps only a small beam. This prevents 10k+ equivalent candidates.
     if(!admitCell(nn.cost,nn.need,nn.startIndex))continue;
     const k=stateSig(nn.st),ov=seen.get(k);
     if(ov&&(ov.cost<nn.cost||(ov.cost===nn.cost&&ov.need<=nn.need&&ov.startIndex>=nn.startIndex)))continue;
     seen.set(k,{cost:nn.cost,need:nn.need,startIndex:nn.startIndex});heapPush(heap,nn);
   }

   const t=nowMs();if(t-sliceStart>=SLICE_MS||expanded%20===0){
     if(t-lastUi>=UI_MS||expanded%20===0){lastUi=t;box.innerHTML=`<div class="warn"><b>목표 seed 역산 탐색 중</b><br>`+
       `1. 목표 seed: <b>${targetSeed}</b>${targetRaw!=null?` · raw #${targetRaw}`:''}<br>`+
       `2. 기본 천장 raw: ${baseRaw!=null?'#'+baseRaw:'확인불가'} → 필요한 추가 소비 <b>${goalNeed}</b>개 · 정답 최소비용 <b>${solutionCostFloor}단</b><br>`+
       `3. 진행: 상태 ${expanded.toLocaleString()}/${maxNodes.toLocaleString()} · 대기 ${heap.length.toLocaleString()}<br>`+
       `4. 현재: 남은 raw <b>${cur.need}</b> · 추가비용 ${cur.cost}단${cur.cost<solutionCostFloor?' (연결 단계)':''} · 시작점 천장 ${pages.length-1-cur.startIndex}회차 앞<br>`+
       `5. 다음 후보: ${nexts.length}개 중 상위 ${Math.min(BRANCH_KEEP,nexts.length)}개만 계속 탐색</div>`}
     await uiYield();sliceStart=nowMs();
   }
 }
 }





 if(!best){
   box.innerHTML=`<div class="warn"><b>${sourceName}</b> 목표 seed ${targetSeed}에 대해 비용 우선 탐색을 했지만 경로를 찾지 못했습니다.<br>`+
     `목표 거리 기반 동적 탐색 · 잠금 후보 ${checked.toLocaleString()}회 · probe ${probes.toLocaleString()}회 · 캐시 ${probeCache.size.toLocaleString()}상태</div>`;
   return;
 }

 if(best.multiEpisodes&&best.multiEpisodes.length){
   let h=`<div class="good"><b>목표 seed 도달 잡맥 최소경로</b> · 목표 seed <b>${targetSeed}</b> · 추가 잠금 소모 <b>${best.cost.toLocaleString()}단</b></div>`+
     `<div class="small" style="line-height:1.8;margin:6px 0">예상/구성 생략: <b>${best.estimatedSkips}</b> · 잠금 에피소드 <b>${best.multiEpisodes.length}개</b><br>`+
     `경로 검증: <b>${best.label}</b></div><div class="card" style="padding:10px"><b>실제 실행 순서</b><ol style="margin:7px 0 0 20px;padding:0">`;
   for(const m of best.multiEpisodes){
     const e=m.episode,names=e.lockIds.map(id=>nm(id)).join(' + ');
     h+=`<li><b>${names}</b> 잠금 → 세수 <b>${e.hold}회</b> (${m.steps.reduce((s,x)=>s+x.pills,0)}단) → <b>즉시 잠금 해제</b>`+
        `<br><span class="small">이 에피소드 예상 잡맥 ${e.skip}개 · 시작 원시 #${e.pg.__daoRawStart}~#${e.pg.__daoRawEnd}</span></li>`;
   }
   h+=`<li>마지막 잠금 해제 후 무잠금 세수를 계속하여 천장 직전 Born seed <b>${best.probe.seed}</b> 확인</li></ol></div>`;
   box.innerHTML=h;return;
 }
 const lockNames=best.lockRawSlots.length?best.lockRawSlots.map(x=>`#${x.rawNo} ${x.name}`).join(' + '):best.lockIds.map(id=>nm(id)).join(' + ');
 const pageText=(best.rawSlots||[]).map(x=>`#${x.rawNo} ${x.name}`).join(' · ');
 const remainAfterExtra=daoCurrentPills>0?Math.max(0,daoCurrentPills-best.cost):null;
 const pillBalanceHtml=daoCurrentPills>0
   ? `<div class="good" style="margin-top:6px"><b>현재 세수단 ${daoCurrentPills.toLocaleString()}개</b> · 잡맥 추가 소모 ${best.cost.toLocaleString()}개 · <b>잡맥 적용 후 남음 ${remainAfterExtra.toLocaleString()}개</b></div>`
   : `<div class="small" style="margin-top:6px">모의 세수작의 <b>현재 세수단</b>에 값을 입력하면 이 경로 적용 후 남은 세수단을 함께 표시합니다.</div>`;
 let h=`<div class="good"><b>목표 seed 도달 최소비용 경로</b> · 목표 seed <b>${targetSeed}</b> · 추가 잠금 세수 소모 <b>${best.cost.toLocaleString()}단</b></div>`+pillBalanceHtml+
   `<div class="small" style="line-height:1.8;margin:6px 0">시작 페이지: <b>원시 #${best.rawStart}~#${best.rawEnd}</b> · 천장에서 ${best.dist}회차 앞<br>`+
   `시작 3칸: <b>${pageText}</b><br>잠금 대상: <b>${lockNames}</b> · 유지 ${best.hold}회<br>`+
   `검사: 잠금 ${checked.toLocaleString()}회 · probe ${probes.toLocaleString()}회 · 탐색범위 ${best.win}회차 앞까지<br>`+
   `경로 검증: <b>${best.label||'비용우선 탐색'}</b>${best.baselineCost!=null?` · 위치/생략 기준비용 ${best.baselineCost}단`:''}${best.estimatedSkips!=null?` · 실제 추적 스킵 ${best.estimatedSkips}`:''}${best.planKind?` · ${best.planKind}`:''}${best.generatedPlans!=null?` · 생성후보 ${best.generatedPlans}`:''}</div>`;
 h+='<div class="card" style="padding:10px"><b>실제 실행 순서</b><ol style="margin:7px 0 0 20px;padding:0">';
 h+=`<li><b>${lockNames}</b>을 잠급니다.<br><span class="small">이때 화면 3칸: ${pageText}</span></li>`;
 for(let i=0;i<best.path.length;i++){
   const p=best.path[i],tr=best.trace?.washes?.[i]||{accepted:[],skipped:[]};
   const accepted=tr.accepted.map(x=>`#${x.rawNo} ${x.name}`).join(' · ')||'-';
   const skipped=tr.skipped.map(x=>`#${x.rawNo} ${x.name}`).join(' · ');
   h+=`<li><b>잠금 유지 ${i+1}회 세수</b> · ${p.pills}단<br>`+
      `<span class="small">새로 채워진 원시맥: <b>${accepted}</b>${skipped?`<br>잠금 중복으로 스킵: <b>${skipped}</b>`:''}<br>`+
      `세수 결과 3칸: ${p.talents.join(' · ')}</span></li>`;
 }
 const ff=best.firstFree||{accepted:[],skipped:[]};
 const ffAcc=ff.accepted.map(x=>`#${x.rawNo} ${x.name}`).join(' · ')||'-';
 const ffSkip=ff.skipped.map(x=>`#${x.rawNo} ${x.name}`).join(' · ');
 h+=`<li><b>여기서 즉시 잠금 해제</b>합니다. 잠금 세수는 더 하지 않습니다.</li>`;
 h+=`<li>잠금 해제 후 첫 무잠금 세수의 원시 순서: <b>${ffAcc}</b>${ffSkip?`<br><span class="small">같은 페이지 중복 스킵: ${ffSkip}</span>`:''}</li>`;
 h+=`<li>그 뒤 무잠금 세수를 계속해서, 총 <b>${best.probe.washes}회</b>의 무잠금 세수 후 천장 발생 직전 Born seed <b>${best.probe.seed}</b>에 도달합니다.</li>`;
 h+='</ol></div>';
 box.innerHTML=h;
}
function daoV296Key(){
 const role=scopedDocument.getElementById('roleSel');
 const vip=scopedDocument.getElementById('vipSel');
 return [role?.value||'',vip?.value||'',rawCalcZizhi(),JSON.stringify(SPECIAL_STATE||{})].join('|');
}
function renderDaoExchangeV296(pack){
 const out=scopedDocument.getElementById('daoExchangeWindowResult');
 if(!out)throw new Error('daoExchangeWindowResult not found');
 DAO_V290_WINDOW=pack.window;
 DAO_V290_ROUTE_ROWS=(pack.routeRows||[]).map(x=>({...x,draws:(x.draws||[]).map(y=>({...y}))}));
 out.innerHTML=pack.html||'';
 out.onclick=(ev)=>{
   const btn=ev.target.closest?.('.dao-pull-v295');
   if(!btn)return;
   ev.preventDefault();
   const source=decodeURIComponent(btn.dataset.source||'');
   const raw=Number(btn.dataset.raw||0);
   const row=DAO_V290_ROUTE_ROWS.find(x=>+x.rawNo===raw);
   Promise.resolve(showDaoPullRouteV290(row?.firstDraw||'',raw,source,1)).catch(e=>{
     const box=scopedDocument.getElementById('daoPullRouteV290');
     if(box)box.innerHTML='<div class="warn">최소루트 계산 오류: '+String(e&&e.message||e)+'</div>';
     console.error(e);
   });
 };
}
async function showDaoExchangeWindowV288(){
 const daoRawBeforeResult=scopedDocument.getElementById('daoRawBeforeResult');
 const daoExchangeWindowResult=scopedDocument.getElementById('daoExchangeWindowResult');
 if(!daoExchangeWindowResult){console.error('daoExchangeWindowResult not found');return;}
 if(daoRawBeforeResult)daoRawBeforeResult.innerHTML='';
 const cacheKey=daoV296Key()+'|raw600-post6-v322';
 if(DAO_V296_EXCHANGE_CACHE&&DAO_V296_EXCHANGE_CACHE.key===cacheKey){
   renderDaoExchangeV296(DAO_V296_EXCHANGE_CACHE.pack);return;
 }
 daoExchangeWindowResult.innerHTML='<div class="warn">원시 #600부터 천장 이후 실제 일반 원시맥 6개까지 천장/교체맥 15개 계산 중...</div>';
 try{
   const d=await daoWindowCachedV288();DAO_V290_WINDOW=d;
   const base=stateFromSave(SAVE,roleObj(),+scopedDocument.getElementById('vipSel').value,rawCalcZizhi());
   const slots=+QUAL[String(base.zizhi)]?.slots||0;
   const pityAt=+QUAL[String(base.zizhi)]?.base_pity||0;
   if(slots<=0)throw Error('원시 자맥 탭에서 계산용 칸을 1칸 이상 개방하세요.');
   if(!pityAt)throw Error('현재 개방 칸에는 천장 기준이 없습니다.');
   const eng=engineFor(base);
   let seed=+base.seed,rc=+(base.born_talent_rc||0),intl=!!base.international_wash;
   let talLucky=+base.tal_lucky||0,rawNo=0,washNo=0,guard=200000;
   const preCandidates=[];
   const minRaw=600;

   // Exact pre-pity normal stream, beginning at raw #600.
   while(talLucky<pityAt&&guard-->0){
     washNo++;
     const seen=new Set();let accepted=0;
     while(accepted<slots&&guard-->0){
       let id;[id,seed]=rawNormal(seed,eng,intl?rc:0);if(intl)rc++;
       if(!eng.allowed.has(id)||seen.has(id))continue;
       const it=BYID.get(id);if(!it)continue;
       if(+it.weight===4)throw Error(`원시 #${rawNo+1}에서 자연 자맥 ${nm(id)}이 천장보다 먼저 나옵니다. 첫 자맥=천장 도맥법 분기 대상이 아닙니다.`);
       seen.add(id);accepted++;rawNo++;
       if(rawNo>=minRaw)preCandidates.push({rawNo,wash:washNo,id,name:nm(id),seedAfter:+seed,rcAfter:+rc,side:'pre'});
     }
     talLucky+=slots;
     if(washNo%80===0)await uiYield();
   }
   if(guard<=0)throw Error('원시 #600 이후 천장 흐름 계산 한도를 초과했습니다.');

   const pre=d.rows.filter(x=>x.rawNo<d.firstPity.rawNo&&x.weight<4);
   const currentPrev=pre[pre.length-1]||null;
   if(!currentPrev)throw Error('현재 천장 직전 일반 자질을 찾지 못했습니다.');
   const preUsable=preCandidates.filter(x=>+x.rawNo<=+currentPrev.rawNo);

   // Take ONLY the first six actual normal raws after pity. d.rows is authoritative visible order.
   const postActual=d.rows.filter(x=>+x.rawNo>+d.firstPity.rawNo&&+x.weight<4).slice(0,6);
   if(postActual.length<6)throw Error(`천장 이후 일반 원시맥을 6개 찾지 못했습니다. 현재 ${postActual.length}개만 확인됩니다.`);
   const postCandidates=[];

   // Same-pity-wash trailing normals: replay from exact state immediately before pity.
   const same=postActual.filter(x=>+x.wash===+d.firstPity.wash);
   if(same.length){
     if(!d.pityBeforeState)throw Error('천장 직전 상태가 없어 천장 동일 회차 후속 원시맥 seed를 복원할 수 없습니다.');
     const st=dc(d.pityBeforeState),e=engineFor(st);
     let s=+st.seed,r=+(st.born_talent_rc||0),ii=!!st.international_wash;
     const seen=new Set([+d.firstPity.id]);
     for(const want of same){
       let ok=false,g=100000;
       while(g-->0){
         let id;[id,s]=rawNormal(s,e,ii?r:0);if(ii)r++;
         if(!e.allowed.has(id)||seen.has(id))continue;
         const it=BYID.get(id);if(!it||+it.weight===4)continue;
         seen.add(id);
         if(+id!==+want.id)throw Error(`천장 동일 회차 원시맥 재현 불일치: #${want.rawNo} ${want.name} / 재현 ${nm(id)}.`);
         postCandidates.push({rawNo:+want.rawNo,wash:+want.wash,id:+want.id,name:want.name,seedAfter:+s,rcAfter:+r,side:'post'});
         ok=true;break;
       }
       if(!ok)throw Error(`#${want.rawNo} ${want.name} seed 복원 한도를 초과했습니다.`);
     }
   }

   // Later washes: pityState is exact state after the pity wash (including same-page trailing raws).
   const later=postActual.filter(x=>+x.wash>+d.firstPity.wash);
   if(later.length){
     const st=dc(d.pityState),e=engineFor(st);
     let s=+st.seed,r=+(st.born_talent_rc||0),ii=!!st.international_wash;
     let p=0,g=200000,currentWash=null,seen=new Set();
     while(p<later.length&&g-->0){
       const want=later[p];
       if(currentWash!==+want.wash){currentWash=+want.wash;seen=new Set();}
       let id;[id,s]=rawNormal(s,e,ii?r:0);if(ii)r++;
       if(!e.allowed.has(id)||seen.has(id))continue;
       const it=BYID.get(id);if(!it)continue;
       if(+it.weight===4)continue;
       seen.add(id);
       if(+id!==+want.id)throw Error(`천장 이후 원시 흐름 재현 불일치: #${want.rawNo} ${want.name} / 재현 ${nm(id)}.`);
       postCandidates.push({rawNo:+want.rawNo,wash:+want.wash,id:+want.id,name:want.name,seedAfter:+s,rcAfter:+r,side:'post'});
       p++;
     }
     if(p<later.length)throw Error('천장 이후 원시 흐름 seed 복원 한도를 초과했습니다.');
   }
   postCandidates.sort((x,y)=>x.rawNo-y.rawNo);
   if(postCandidates.length!==6)throw Error(`천장 이후 seed 복원 결과가 6개가 아닙니다: ${postCandidates.length}개.`);

   function purpleFromSeed(startSeed,count){
     let luck=+startSeed,out=[],spins=0;
     while(out.length<count&&spins++<200000){
       let id;[id,luck]=rawPurple(luck,eng);if(!eng.allowed.has(id))continue;
       out.push({id,name:nm(id),seedAfter:+luck});
     }
     return {rows:out,lastSeed:+luck};
   }

   // Show closest pre-pity raws first, then the six verified post-pity raws.
   const usable=[...preUsable.sort((x,y)=>x.rawNo-y.rawNo),...postCandidates];
   if(!usable.length)throw Error('표시 가능한 원시맥 후보가 없습니다.');
   const rows=[];
   for(let i=0;i<usable.length;i++){
     const c=usable[i],p=purpleFromSeed(c.seedAfter,16);
     if(p.rows.length<1)continue;
     rows.push({...c,kind:'원시',pity:p.rows[0],draws:p.rows.slice(1,16),luckStart:+c.seedAfter});
     if(i%120===119)await uiYield();
   }
   if(!rows.length)throw Error('표시 가능한 천장/교체맥 결과가 없습니다.');

   const routeRows=rows.map(r=>({
     ...r,firstDraw:r.pity?.name||'',
     shift:r.side==='pre'?Math.max(0,(+currentPrev.rawNo)-(+r.rawNo)):(+r.rawNo)-(+d.firstPity.rawNo),
     shiftText:r.side==='pre'?String(Math.max(0,(+currentPrev.rawNo)-(+r.rawNo))):`천장 후 +${(+r.rawNo)-(+d.firstPity.rawNo)}`
   }));

   let h=`<div class="good"><b>원시 #600 ~ 천장 이후 일반 원시맥 6개</b><br>`+
     `<span class="small">천장 전은 #600부터 직전 일반맥까지, 천장 후는 <b>washOnce() 실제 흐름으로 검증된 일반 원시맥 6개</b>만 표시합니다. 각 행은 해당 원시맥 직후 seed 기준의 <b>자맥 후보 + 교체 1~15</b>입니다.</span></div>`;
   h+='<div class="scroll"><table><thead><tr><th>원시 #</th><th>세수 회차</th><th>위치/생략</th><th>원시맥</th><th>자맥 후보</th>';
   for(let i=1;i<=15;i++)h+=`<th>교체 ${i}</th>`;
   h+='</tr></thead><tbody>';
   let postDivider=false;
   for(const r of rows){
     const rr=routeRows.find(x=>+x.rawNo===+r.rawNo);
     const divider=(r.side==='post'&&!postDivider);if(divider)postDivider=true;
     h+=`<tr${divider?' style="border-top:4px solid currentColor"':''}><td class="num">${r.rawNo}</td><td class="num">${r.wash}</td><td class="num">${rr?.shiftText??'-'}</td>`+
       `<td><button type="button" class="linkBtn dao-pull-v295" data-raw="${r.rawNo}" data-source="${encodeURIComponent(r.name)}"><b>${r.name}</b></button></td>`+
       `<td class="q4"><b>${r.pity?.name||'-'}</b></td>`;
     for(let i=0;i<15;i++)h+=`<td class="q4">${r.draws[i]?.name||'-'}</td>`;
     h+='</tr>';
   }
   h+='</tbody></table></div>';
   h+='<div class="small" style="margin-top:7px">굵은 구분선 아래가 천장 이후 6개입니다. 천장 이후도 실제 원시 순서와 seed를 재현해 계산하며 추정값은 표시하지 않습니다.</div>';
   h+='<section id="daoPullRouteBoxV298" class="card" style="margin-top:14px;padding:12px">'+
      '<div style="font-weight:800;margin-bottom:8px">잡맥법 최소 세수단 경로</div>'+
      '<div id="daoPullRouteV290" class="small">위 표에서 원하는 <b>원시맥</b>을 누르면 해당 seed를 목표로 기존 최소비용 탐색을 실행합니다.</div>'+
      '</section>';
   const pack={window:d,routeRows,html:h};
   DAO_V296_EXCHANGE_CACHE={key:cacheKey,pack};renderDaoExchangeV296(pack);
 }catch(e){daoExchangeWindowResult.innerHTML=`<div class="warn">${e.message||e}</div>`}
}

async function analyzeFirstPityDaomai(){
 if(!SAVE){daoFirstResult.innerHTML='<div class="warn">세이브를 먼저 불러오세요.</div>';return}
 const base=stateFromSave(SAVE,roleObj(),+vipSel.value,rawCalcZizhi());
 const slots=+QUAL[String(base.zizhi)]?.slots||0;
 if(slots<=0){daoFirstResult.innerHTML='<div class="warn">원시 자맥 탭에서 계산용 칸을 1칸 이상 개방하세요.</div>';return}
 const pityAt=+QUAL[String(base.zizhi)]?.base_pity||0;
 if(!pityAt){daoFirstResult.innerHTML='<div class="warn">현재 개방 칸에는 천장 기준이 없습니다.</div>';return}

 daoFirstResult.innerHTML='<div class="warn">원시 #600 이후 천장 직전 일반맥별 seed → 교체맥 15개 계산 중...</div>';
 await uiYield();

 // v22.16: 도맥 제거 경로를 후보마다 다시 세수하지 않는다.
 // 천장 직전으로 당겨질 수 있는 일반맥의 핵심 값은 그 일반맥이 채택된 직후의 BornTalent seed다.
 // 한 번의 원시 normal stream 스캔으로 #600 이후 후보와 seed를 모은 뒤,
 // 각 seed에서 천장 자맥 1개를 뽑고 그 뒤 Luck/교체 자맥 15개를 바로 계산한다.
 const eng=engineFor(base);
 let seed=+base.seed, rc=+(base.born_talent_rc||0), intl=!!base.international_wash;
 let talLucky=+base.tal_lucky||0, rawNo=0, washNo=0;
 const candidates=[];
 const minRaw=600;
 const maxGuard=200000;
 let guard=maxGuard;

 // 잠금 없는 계산용 원시 흐름. 한 페이지 내 중복만 삼킨다.
 while(talLucky<pityAt && guard-->0){
   washNo++;
   const seen=new Set();
   let accepted=0;
   while(accepted<slots && guard-->0){
     let id;
     [id,seed]=rawNormal(seed,eng,intl?rc:0);
     if(intl)rc++;
     if(!eng.allowed.has(id)||seen.has(id))continue;
     const it=BYID.get(id);
     if(!it)continue;
     // 첫 자맥=천장 분기만 다루므로 자연 자맥이 먼저 나오면 이 도맥표 대상이 아니다.
     if(+it.weight===4){
       daoFirstResult.innerHTML=`<div class="warn">원시 #${rawNo+1}에서 자연 자맥 <b>${nm(id)}</b>이 천장보다 먼저 나옵니다. 첫 자맥=천장 도맥법 분기 대상이 아닙니다.</div>`;
       return;
     }
     seen.add(id); accepted++; rawNo++;
     if(rawNo>=minRaw){
       candidates.push({rawNo,washNo,id,name:nm(id),seedAfter:+seed,rcAfter:+rc});
     }
   }
   talLucky+=slots;
   if(washNo%80===0)await uiYield();
 }
 if(guard<=0){daoFirstResult.innerHTML='<div class="bad">원시 흐름 스캔 한도를 초과했습니다.</div>';return}
 if(!candidates.length){daoFirstResult.innerHTML='<div class="warn">원시 #700 이후 천장 직전 후보 일반맥이 없습니다.</div>';return}

 // 후보 일반맥 직후 seed가 바로 다음 천장 삽입의 Luck seed 시작점이라고 보고,
 // 그 seed에서 허용되는 첫 자맥을 천장 자맥으로, 이후 15개를 교체맥으로 뽑는다.
 function purpleFromSeed(startSeed,count){
   let luck=+startSeed, out=[], spins=0;
   while(out.length<count && spins++<200000){
     let id;[id,luck]=rawPurple(luck,eng);
     if(!eng.allowed.has(id))continue;
     out.push({id,name:nm(id),seedAfter:+luck});
   }
   return {rows:out,lastSeed:+luck};
 }

 const rows=[];
 for(let i=0;i<candidates.length;i++){
   const c=candidates[i];
   const p=purpleFromSeed(c.seedAfter,16); // 1개 천장 + 뒤 15개 교체
   if(!p.rows.length)continue;
   rows.push({
     ...c,
     pity:p.rows[0],
     seq:p.rows.slice(1,16),
     luckStart:+c.seedAfter
   });
   if(i%120===119)await uiYield();
 }

 let h=`<div class="good"><b>천장 도맥 seed 표 · 원시 #600 이후</b><br>
 <span class="small">계산용 열린 칸 <b>${slots}칸</b> · 천장 기준 ${pityAt}. 도맥법으로 중복 일반맥을 제거해 천장 직전 일반맥을 바꾸면, 그 일반맥 직후의 <b>BornTalent seed</b>가 달라지고 그 seed에서 천장 자맥과 이후 교체맥 서열이 달라집니다. 후보별 전체 도맥 경로 재시뮬레이션은 하지 않아 속도를 줄였습니다.</span></div>`;
 h+='<div class="scroll"><table><thead><tr><th>직전 원시 #</th><th>천장 직전 일반 자질</th><th>직전 seed</th><th>천장 자맥</th>';
 for(let i=1;i<=15;i++)h+=`<th>교체 ${i}</th>`;
 h+='</tr></thead><tbody>';
 for(const r of rows){
   h+=`<tr><td class="num">${r.rawNo}</td><td>${r.name}</td><td class="num">${r.luckStart}</td><td class="q4">${r.pity.name}</td>`;
   for(let i=0;i<15;i++)h+=`<td class="q4">${r.seq[i]?.name||'-'}</td>`;
   h+='</tr>';
 }
 h+='</tbody></table></div>';
 h+=`<div class="small">표는 #600부터 기본 천장 직전까지의 일반맥을 후보로 봅니다. 같은 이름의 일반 자질이라도 원시 위치가 다르면 seed가 다를 수 있으므로 원시 #별로 따로 표시합니다.</div>`;
 daoFirstResult.innerHTML=h;
}

async function analyzePityShift(){
 if(!SAVE){pityResult.innerHTML='<div class="warn">세이브를 먼저 불러오세요.</div>';return}
 pityResult.innerHTML='<div class="warn">첫 천장과 1종 카맥 후보 분석 중...</div>';
 await uiYield();
 const base=stateFromSave(SAVE,roleObj(),+vipSel.value),slots=+QUAL[String(base.zizhi)].slots;
 let st=unlockAll(base),eng=engineFor(st),occ=new Map(),firstPity=null,history=[];
 for(let w=1;w<=1200;w++){
   st=washOnce(st).state;history.push(dc(st));
   const generated=st.talents.filter(t=>!t.locked);
   for(const t of generated){
     const it=BYID.get(+t.id);if(!it||+it.weight===4)continue;
     if(!occ.has(+t.id))occ.set(+t.id,[]);
     occ.get(+t.id).push({w,state:dc(st)});
   }
   if(st.pity_count>(base.pity_count||0)){firstPity={w,state:dc(st)};break}
   if(w%100===0)await uiYield();
 }
 if(!firstPity){pityResult.innerHTML='<div class="warn">1200회 안에 첫 천장이 없습니다.</div>';return}
 const basePurple=firstPity.state.talents.find(t=>+BYID.get(+t.id)?.weight===4);
 let rows=[];
 const candidates=[...occ.entries()].filter(([id,a])=>a.length>=2).sort((a,b)=>b[1].length-a[1].length).slice(0,16);
 for(const [id,arr] of candidates){
   const first=arr[0];
   let x=dc(first.state);
   x=lockIds(x,new Set([+id]));
   let result=null;
   for(let k=0;k<1200;k++){
     x=washOnce(x).state;
     if(x.pity_count>(base.pity_count||0)){
       const p=x.talents.find(t=>+BYID.get(+t.id)?.weight===4);
       result={w:+x.total_wash,id:p?+p.id:0,bars:+x.total_talent_bars};break;
     }
   }
   if(result)rows.push({lock:+id,count:arr.length,pity:result.id,w:result.w,bars:result.bars});
   await uiYield();
 }
 let h=`<div class="good">기본 첫 천장: ${basePurple?nm(basePurple.id):"-"} · 세수 ${firstPity.w}회</div>`;
 h+='<div class="scroll"><table><thead><tr><th>잠글 맥</th><th>천장 전 반복횟수</th><th>변경 천장</th><th>세수회차</th><th>원시누적</th></tr></thead><tbody>';
 for(const r of rows)h+=`<tr><td>${nm(r.lock)}</td><td>${r.count}</td><td class="q4">${nm(r.pity)}</td><td>${r.w}</td><td>${r.bars}</td></tr>`;
 h+='</tbody></table></div><div class="small">한 종류의 반복맥을 잠가 뒤의 동일맥을 삼키는 카맥을 실제 RNG로 재생한 결과입니다. </div>';
 pityResult.innerHTML=h;
}


function qualityLabel(w){
 if(+w===4)return "자맥";
 if(+w===3)return "파맥";
 if(+w===2)return "녹맥";
 return "백맥";
}
function isConflictLowerFor(purpleId,candidateId){
 const p=BYID.get(+purpleId),a=BYID.get(+candidateId);
 if(!p||!a||+p.weight!==4)return false;
 if(+purpleId===251)return false;
 if(+p.type===248){
   return +a.type===248 && +a.weight===4 && +a.id!==+purpleId;
 }
 return +a.type===+p.type && +a.weight<4;
}
async function analyzeRawUntilSecondPurple(){
 if(!SAVE){rawFullSummary.innerHTML='<div class="warn">세이브를 먼저 불러오세요.</div>';return}
 const r=roleObj();if(!r){rawFullSummary.innerHTML='<div class="warn">캐릭터를 선택하세요.</div>';return}
 rawFullSummary.innerHTML='<div class="warn">원시맥 #1부터 두 번째 자맥까지 계산 중...</div>';
 rawFullBody.innerHTML="";
 await uiYield();

 let st=stateFromSave(SAVE,r,+vipSel.value);
 st=unlockAll(st);
 let rows=[],purpleRows=[],guard=10000;

 while(guard-->0 && purpleRows.length<2){
   const beforeBars=+st.total_talent_bars;
   const tr=washOnce(st);
   st=tr.state;
   const unlocked=tr.result.talents.filter(t=>!t.locked);

   for(let i=0;i<unlocked.length;i++){
     const id=+unlocked[i].id;
     const it=BYID.get(id);
     if(!it)continue;
     const rec={
       rawNo:beforeBars+i+1,
       wash:+st.total_wash,
       id,
       name:nm(id),
       weight:+it.weight,
       type:+it.type
     };
     rows.push(rec);
     if(+it.weight===4){
       purpleRows.push(rec);
       if(purpleRows.length>=2)break;
     }
   }
   if(st.total_wash%80===0){
     rawFullSummary.innerHTML=`<div class="warn">계산 중 · 세수 ${st.total_wash.toLocaleString()}회 · 원시 #${st.total_talent_bars.toLocaleString()} · 자맥 ${purpleRows.length}/2</div>`;
     await uiYield();
   }
 }

 if(purpleRows.length<2){
   rawFullSummary.innerHTML='<div class="bad">두 번째 자맥까지 찾지 못했습니다.</div>';
   return;
 }

 const p1=purpleRows[0],p2=purpleRows[1];
 let h="";
 for(const x of rows){
   const c1=isConflictLowerFor(p1.id,x.id);
   const c2=isConflictLowerFor(p2.id,x.id);
   h+=`<tr>
     <td class="num">${x.rawNo}</td>
     <td class="num">${x.wash}</td>
     <td class="q${Math.max(1,Math.min(4,x.weight))}">${x.name}</td>
     <td>${qualityLabel(x.weight)}</td>
     <td>${x.type}</td>
     <td>${c1?'<b>● 가능</b>':"-"}</td>
     <td>${c2?'<b>● 가능</b>':"-"}</td>
   </tr>`;
 }
 rawFullBody.innerHTML=h;

 const beforeP1=rows.filter(x=>x.rawNo<p1.rawNo && isConflictLowerFor(p1.id,x.id));
 const beforeP2=rows.filter(x=>x.rawNo<p2.rawNo && isConflictLowerFor(p2.id,x.id));
 const near1=beforeP1.length?beforeP1[beforeP1.length-1]:null;
 const near2=beforeP2.length?beforeP2[beforeP2.length-1]:null;

 rawFullSummary.innerHTML=`<div class="good">
 <b>1번 자맥</b>: 원시 #${p1.rawNo} ${p1.name}
 · 가장 가까운 충돌맥: ${near1?`${near1.name} (#${near1.rawNo})`:"없음"}<br>
 <b>2번 자맥</b>: 원시 #${p2.rawNo} ${p2.name}
 · 가장 가까운 충돌맥: ${near2?`${near2.name} (#${near2.rawNo})`:"없음"}<br>
 <span class="small">원시 #1부터 두 번째 자맥이 나온 행까지 전부 표시합니다. 교체 N=18 검토 시 1·2번 자맥 전에 필요한 하위맥이 실제로 존재하는지 확인할 수 있습니다.</span>
 </div>`;
}



function simPushHistory(label=""){
 if(!SIM)return;
 SIM_HISTORY.push({
   state:dc(SIM),
   log:dc(SIM_LOG),
   role:SIM_ROLE_NAME,
   label
 });
 if(SIM_HISTORY.length>2000)SIM_HISTORY.shift();
}
function simBack(){
 if(!SIM_HISTORY.length){
   simSummary.innerHTML='<div class="warn">더 이상 뒤로 갈 상태가 없습니다.</div>';
   return;
 }
 const h=SIM_HISTORY.pop();
 SIM=dc(h.state);
 SIM_LOG=dc(h.log);
 SIM_ROLE_NAME=h.role||SIM_ROLE_NAME;
 simRefresh();
 simSummary.innerHTML=`<div class="good">한 단계 되돌렸습니다${h.label?` · ${h.label} 이전`:""}.</div>`;
}

function simReady(){
 if(!SIM){simSummary.innerHTML='<div class="warn">먼저 현재 세이브 상태로 시뮬레이션을 시작하세요.</div>';return false}
 return true;
}
function simTalentText(slot){
 const t=BYID.get(+slot.id);
 return `${nm(slot.id)} · ${qualityLabel(t?.weight||1)}`;
}
function simLog(action,result=""){
 if(!SIM)return;
 SIM_LOG.push({
   n:SIM_LOG.length+1,
   action,
   wash:+SIM.total_wash,
   pills:+SIM.total_pills,
   lucky:+SIM.tal_lucky,
   luck:SIM.luck_seed_inited?+SIM.luck_seed:"-",
   result
 });
}
function simLogPillStatus(pills){
 const el=scopedDocument.getElementById("simPillStock");
 const stock=Math.max(0,Math.floor(+(el?.value||0)));
 const used=Math.max(0,+pills||0);
 if(stock>0){
   const remain=stock-used;
   return remain>=0?`남은 ${remain.toLocaleString()}단`:`<span class="bad">부족 ${Math.abs(remain).toLocaleString()}단</span>`;
 }
 return `누적 ${used.toLocaleString()}단`;
}
function simPracticalPillText(pills){
 const el=scopedDocument.getElementById("simPillStock");
 const stock=Math.max(0,Math.floor(+(el?.value||0)));
 const used=Math.max(0,+pills||0);
 if(stock>0){
   const remain=stock-used;
   return remain>=0?`남은 ${remain.toLocaleString()}단`:`부족 ${Math.abs(remain).toLocaleString()}단`;
 }
 return `누적 ${used.toLocaleString()}단`;
}
function simPracticalKind(action=""){
 const a=String(action||"");
 if(/잠금 해제|전체 잠금 해제/.test(a))return "잠금 해제";
 if(/잠금/.test(a))return "잠금";
 if(/치환/.test(a))return "치환";
 if(/칸 개방|칸 \+1/.test(a))return "칸 개방";
 if(/다음 자맥|세수|반복|이동/.test(a))return "세수 진행";
 if(/시뮬레이션 시작|초기 상태/.test(a))return "시작";
 return "기타";
}
function simBuildPracticalExport(){
 if(!SIM_LOG.length)return "";
 const stock=Math.max(0,Math.floor(+(scopedDocument.getElementById("simPillStock")?.value||0)));
 const last=SIM_LOG[SIM_LOG.length-1]||{};
 const lines=[];
 lines.push("[낭만강호 세수작 실전 로그]");
 lines.push(`캐릭터: ${SIM_ROLE_NAME||"-"}`);
 lines.push(`시작 세수단: ${stock>0?stock.toLocaleString()+"단":"미입력"}`);
 lines.push(`예상 총소모: ${(+last.pills||0).toLocaleString()}단`);
 if(stock>0){
   const remain=stock-(+last.pills||0);
   lines.push(`예상 최종: ${remain>=0?"남은 "+remain.toLocaleString()+"단":"부족 "+Math.abs(remain).toLocaleString()+"단"}`);
 }
 lines.push("");
 lines.push("[전체 진행 순서]");
 SIM_LOG.forEach(x=>{
   const kind=simPracticalKind(x.action);
   const res=x.result?` | ${String(x.result).replace(/<[^>]+>/g,"")}`:"";
   lines.push(`#${x.n} | ${simPracticalPillText(x.pills)} | ${kind} | ${x.action}${res}`);
 });
 lines.push("");
 lines.push("※ 실제 세수작에서는 '남은 세수단'을 기준으로 다음 잠금/해제/치환 시점을 확인하세요.");
 return lines.join("\r\n");
}
function simExportPracticalLog(){
 if(!SIM_LOG.length){
   simSummary.innerHTML='<div class="warn">내보낼 모의 세수작 로그가 없습니다.</div>';
   return;
 }
 const txt=simBuildPracticalExport();
 const blob=new Blob(["\ufeff",txt],{type:"text/plain;charset=utf-8"});
 const url=URL.createObjectURL(blob);
 const a=scopedDocument.createElement("a");
 const role=(SIM_ROLE_NAME||"character").replace(/[\\/:*?"<>|]+/g,"_");
 a.href=url;
 a.download=`세수작_실전로그_${role}.txt`;
 scopedDocument.body.appendChild(a);
 a.click();
 a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
 simSummary.innerHTML='<div class="good">실전용 요약 로그를 TXT로 내보냈습니다.</div>';
}
function simConflictRows(){
 if(!SIM)return [];
 const conf=exchangeConflictsExact(SIM),out=[];
 for(let i=0;i<conf.length;i++){
   const r=conf[i];
   if(!r?.can_exchange)continue;
   out.push({
     idx:i,
     source:+SIM.talents[i].id,
     anchor:+SIM.talents[r.earlier_index].id
   });
 }
 return out;
}

function simOpenSlots(st){
 const z=+st.zizhi||0;
 if(z>=154)return 4;
 if(z>=153)return 3;
 if(z>=152)return 2;
 if(z>=151)return 1;
 return 0;
}
function simZizhiForSlots(n){
 if(n<=0)return 150;
 if(n===1)return 151;
 if(n===2)return 152;
 if(n===3)return 153;
 return 154;
}


function simPopulateFindTalentOptions(){
 const sel=scopedDocument.getElementById("simFindTalentSel");
 if(!sel)return;
 const prev=sel.value;
 if(!SIM){sel.innerHTML='<option value="">시뮬레이션 시작 후 선택</option>';return}
 const eng=engineFor(SIM);
 const rows=[...eng.allowed].map(id=>BYID.get(+id)).filter(Boolean)
   .filter(t=>+t.weight===4)
   .sort((a,b)=>String(nm(a.id)).localeCompare(String(nm(b.id)),'ko'));
 sel.innerHTML=rows.map(t=>`<option value="${t.id}">${nm(t.id)}</option>`).join("");
 if(prev && rows.some(t=>String(t.id)===String(prev)))sel.value=prev;
 sel.onchange=()=>{SIM_FIND_STATE={key:"",rank:0,hit:null};};
}

function isLowerConflictForPurple(purpleId,candidateId){
 const p=BYID.get(+purpleId),a=BYID.get(+candidateId);
 if(!p||!a||+p.weight!==4||+a.weight>=4)return false;
 // 신맥(type 248)은 다른 신맥 자맥끼리 충돌하므로 백·녹·파 하위 충돌맥은 없다.
 if(+p.type===248)return false;
 if(+purpleId===251)return false;
 return +a.type===+p.type;
}

function simScanBeforeNextPurple(start,matcher,maxWash=20000){
 let st=dc(start),hits=[];
 const startBars=+st.total_talent_bars||0,startWash=+st.total_wash||0,startPills=+st.total_pills||0;
 for(let step=1;step<=maxWash;step++){
   const beforeBars=+st.total_talent_bars||0;
   const tr=washOnce(st);st=tr.state;
   const fresh=tr.result.talents.filter(t=>!t.locked);
   const purpleIdx=fresh.findIndex(t=>+BYID.get(+t.id)?.weight===4);
   // 자맥이 뜨는 같은 세수 페이지에서는 중간 잠금이 불가능하므로 검색 범위에서 제외.
   if(purpleIdx>=0){
     return {hit:hits.length?hits[hits.length-1]:null,hits,nextPurple:{id:+fresh[purpleIdx].id,name:nm(fresh[purpleIdx].id),wash:+st.total_wash,rawNo:beforeBars+purpleIdx+1},
       washes:(+st.total_wash||0)-startWash,pills:(+st.total_pills||0)-startPills};
   }
   for(let i=0;i<fresh.length;i++){
     const id=+fresh[i].id;
     if(matcher(id))hits.push({id,name:nm(id),wash:+st.total_wash,rawNo:beforeBars+i+1,
       washesFromStart:(+st.total_wash||0)-startWash,pillsFromStart:(+st.total_pills||0)-startPills});
   }
 }
 return {hit:hits.length?hits[hits.length-1]:null,hits,nextPurple:null,washes:(+st.total_wash||0)-startWash,pills:(+st.total_pills||0)-startPills};
}

function simMoveToAndLockHit(hit,label="검색 자질"){
 if(!hit)return false;
 const start=dc(SIM);
 simPushHistory(`${label} 이동·잠금`);
 let st=dc(start),guard=25000,locked=false;
 while(guard-->0){
   const tr=washOnce(st);st=tr.state;
   if(+st.total_talent_bars>=+hit.rawNo){
     const idx=st.talents.findIndex(t=>!t.locked&&+t.id===+hit.id);
     if(idx>=0){
       const slots=simOpenSlots(st),lockedNow=st.talents.filter(t=>t.locked).length;
       if(lockedNow>=slots-1){
         SIM_HISTORY.pop();
         simSummary.innerHTML='<div class="warn">목표 자질은 찾았지만 잠글 자유 슬롯이 없습니다. 기존 잠금을 하나 해제하세요.</div>';
         return false;
       }
       st.talents[idx].locked=true;locked=true;break;
     }
   }
 }
 if(!locked){SIM_HISTORY.pop();return false}
 SIM=st;
 simLog(`${label} 잠금`,`${hit.name} · 원시 #${hit.rawNo}`);
 simRefresh();
 return true;
}

function simFindTalent(moveAndLock=false){
 if(!simReady())return;
 const sel=scopedDocument.getElementById("simFindTalentSel"),out=scopedDocument.getElementById("simFindTalentResult");
 const purpleId=+(sel?.value||0);
 if(!purpleId){if(out)out.innerHTML='<span class="warn">준비할 자맥을 선택하세요.</span>';return}
 const p=BYID.get(purpleId);
 if(!p||+p.weight!==4){if(out)out.innerHTML='<span class="warn">자맥을 선택하세요.</span>';return}
 if(+p.type===248||+purpleId===251){
   if(out)out.innerHTML=`<span class="warn"><b>${nm(purpleId)}</b>은(는) 백·녹·파 하위 충돌맥이 없습니다.</span>`;
   return;
 }
 let r;
 try{r=simScanBeforeNextPurple(SIM,x=>isLowerConflictForPurple(purpleId,x))}
 catch(e){if(out)out.innerHTML=`<span class="bad">검색 실패: ${e.message}</span>`;return}
 if(!r.nextPurple){if(out)out.innerHTML='<span class="warn">다음 원시 자맥을 찾지 못했습니다.</span>';return}
 const hits=r.hits||[];
 if(!hits.length){
   SIM_FIND_STATE={key:"",rank:0,hit:null};
   if(out)out.innerHTML=`<span class="warn">다음 원시 자맥 <b>${r.nextPurple.name}</b> 전에는 <b>${nm(purpleId)}</b>의 백·녹·파 하위 충돌맥이 나오지 않습니다.</span>`;
   return;
 }
 const stateKey=[purpleId,+SIM.total_wash||0,+SIM.total_pills||0,+SIM.seed||0,+SIM.luck_seed||0,SIM.talents.map(t=>`${+t.id}:${t.locked?1:0}`).join(',')].join('|');
 let rank;
 if(moveAndLock){
   rank=(SIM_FIND_STATE.key===stateKey&&SIM_FIND_STATE.rank>0)?SIM_FIND_STATE.rank:1;
 }else{
   rank=(SIM_FIND_STATE.key===stateKey)?SIM_FIND_STATE.rank+1:1;
   if(rank>hits.length)rank=1;
 }
 const hit=hits[hits.length-rank];
 SIM_FIND_STATE={key:stateKey,rank,hit:dc(hit)};
 const hitQ=qualityLabel(BYID.get(+hit.id)?.weight||1);
 const rankText=rank===1?'가장 가까운':`${rank}번째로 가까운`;
 if(out)out.innerHTML=`준비 자맥 <b>${nm(purpleId)}</b> → <b>${rankText}</b> 하위 충돌맥 <b>${hit.name}</b> (${hitQ}) · 원시 #${hit.rawNo} · 현재부터 ${hit.washesFromStart}회 / ${hit.pillsFromStart}단 · 다음 자맥 <b>${r.nextPurple.name}</b> #${r.nextPurple.rawNo} · 후보 ${rank}/${hits.length}`;
 if(moveAndLock){
   if(simMoveToAndLockHit(hit,`${nm(purpleId)} ${rankText} 하위 충돌맥`)){
     if(out)out.innerHTML=`<span class="good">준비 자맥 <b>${nm(purpleId)}</b>의 <b>${rankText}</b> 하위 충돌맥 <b>${hit.name}</b> (${hitQ}) · 원시 #${hit.rawNo}까지 이동해 잠갔습니다. 다음 자맥은 ${r.nextPurple.name} #${r.nextPurple.rawNo}.</span>`;
     SIM_FIND_STATE={key:"",rank:0,hit:null};
   }
 }
}

function simPrelockFirstExchangeAnchor(){
 if(!simReady())return;
 const out=scopedDocument.getElementById("simFindTalentResult");
 if(SIM.luck_seed_inited){
   if(out)out.innerHTML='<span class="warn">이미 최초 치환이 끝났습니다. 이후 치환은 기존 ‘다음 치환맥+충돌맥’ 기능을 사용하세요.</span>';
   return;
 }
 let seq=[];try{seq=exchangeSequence(+SIM.seed,SIM,1)}catch(e){}
 if(!seq.length){if(out)out.innerHTML='<span class="bad">첫 치환맥을 계산하지 못했습니다.</span>';return}
 const first=+seq[0].id,firstName=nm(first);
 const p=BYID.get(first);
 if(!p){return}
 if(+first===251){if(out)out.innerHTML=`<span class="warn">첫 치환 예상값 ${firstName}은 일반 충돌맥이 없어 미리 잠글 수 없습니다.</span>`;return}
 const r=simScanBeforeNextPurple(SIM,id=>isConflictLowerFor(first,id));
 if(!r.nextPurple){if(out)out.innerHTML='<span class="warn">다음 원시 자맥을 찾지 못했습니다.</span>';return}
 if(!r.hit){if(out)out.innerHTML=`<span class="warn">첫 치환 예상값 <b>${firstName}</b>의 충돌맥이 다음 원시 자맥 ${r.nextPurple.name} 전에는 나오지 않습니다.</span>`;return}
 if(simMoveToAndLockHit(r.hit,"첫 치환맥 충돌맥")){
   if(out)out.innerHTML=`<span class="good"><b>첫 치환 예상값 ${firstName}</b> · 가장 가까운 충돌맥 <b>${r.hit.name}</b> 원시 #${r.hit.rawNo}까지 이동해 미리 잠갔습니다. 이제 현재 원시 자맥을 확보한 뒤 최초 치환하면 연쇄 치환 준비가 됩니다.</span>`;
 }
}

function simUpdateExchangePreview(){
 if(!SIM){simExchangePreview.innerHTML="";return}
 try{
   const seed=SIM.luck_seed_inited?+SIM.luck_seed:+SIM.seed;
   const seq=exchangeSequence(seed,SIM,15);
   simExchangePreview.innerHTML=`<b>${SIM.luck_seed_inited?"현재 고정 치환열 · 다음 치환맥부터":"현재 최초치환 기준 예상열"}</b><br>${seq.map((x,i)=>`${i+1}. ${x.name}`).join(" → ")}`;
 }catch(e){simExchangePreview.innerHTML=`<span class="bad">${e.message}</span>`}
}

function simRenderRawTable(){
 const body=scopedDocument.getElementById("simRawBody");
 const info=scopedDocument.getElementById("simCostInfo");
 const stockEl=scopedDocument.getElementById("simPillStock");
 const totalHead=scopedDocument.getElementById("simTotalPillsHead");
 const pillStock=Math.max(0,Math.floor(+(stockEl?.value||0)));
 const stockMode=pillStock>0;
 if(totalHead)totalHead.textContent=stockMode?"남은 세수단":"전체 소모량";
 if(!body)return;
 if(!RAW.length){
   body.innerHTML='<tr><td colspan="8" class="small">예측 계산 버튼을 누르면 앞으로의 원시 자맥을 표시합니다.</td></tr>';
   if(info)info.textContent="";
   return;
 }
 const curRaw=SIM?(+SIM.total_talent_bars||0):0;
 const curPills=SIM?(+SIM.total_pills||0):0;
 const slots=SIM?simOpenSlots(SIM):Math.max(0,rawCalcSlots());
 const locked=SIM?SIM.talents.filter(t=>t.locked).length:0;
 const free=Math.max(0,slots-locked);
 const washCost=(slots>0&&locked<slots)?COST[slots][locked]:0;
 if(info){
   info.innerHTML=SIM?`<span class="sim-cost-badge">열린 ${slots} · 잠금 ${locked} · 자유 ${free}칸</span> <span class="sim-cost-badge">1회 ${washCost||"-"}단</span> ${stockMode?`<span class="sim-cost-badge">보유 ${pillStock.toLocaleString()}단 · 남은량 표시</span>`:`<span class="sim-cost-badge">현재 누적 ${curPills.toLocaleString()}단 · 소모량 표시</span>`}`:"";
 }
 let nextIdx=RAW.findIndex(x=>+x.wash_no>curRaw);
 if(nextIdx<0)nextIdx=RAW.length;
 const from=nextIdx,to=Math.min(RAW.length,nextIdx+7);
 let h="";
 for(let i=from;i<to;i++){
   const x=RAW[i];
   let state=i===nextIdx?"▶ 다음":"예정",rowStyle=i===nextIdx?' style="font-weight:700;background:#fff7d6"':"";
   let need="-",total="-";
   if(SIM){
     if(free<=0){
       need='<span class="bad" style="padding:2px 5px">자유칸 없음</span>';
       total="-";
     }else{
       const rawNeed=Math.max(0,+x.wash_no-curRaw);
       const washes=Math.ceil(rawNeed/free);
       const pills=washes*washCost;
       need=`<b>${washes}회 / ${pills}단</b><br><span class="small">원시 ${rawNeed}칸</span>`;
       if(stockMode){
         const totalUsed=curPills+pills;
         const remain=pillStock-totalUsed;
         total=remain>=0?`<b>${remain.toLocaleString()}단</b><br><span class="small">누적 사용 ${totalUsed.toLocaleString()}단 · 추가 ${pills.toLocaleString()}단</span>`:`<span class="bad" style="padding:2px 5px"><b>부족 ${Math.abs(remain).toLocaleString()}단</b></span><br><span class="small">누적 필요 ${totalUsed.toLocaleString()}단 · 추가 ${pills.toLocaleString()}단</span>`;
       }else{
         total=`<b>${(curPills+pills).toLocaleString()}단</b>`;
       }
     }
   }else{
     const baseCost=stSlotsCostBase();
     const washes=+x.wash_times||0;
     const pills=washes*baseCost;
     need=`${x.segment_pills??"-"}단`;
     if(stockMode){
       const remain=pillStock-pills;
       total=remain>=0?`${remain.toLocaleString()}단`:`<span class="bad">부족 ${Math.abs(remain).toLocaleString()}단</span>`;
     }else total=`${pills.toLocaleString()}단`;
   }
   const conf=x.earlier_conflict_name?`<b>${x.earlier_conflict_name}</b>`:"없음";
   h+=`<tr${rowStyle}><td>${state}</td><td class="num">${x.wash_no}</td><td class="num">${need}</td><td class="num">${total}</td><td class="q4">${x.talent_name}</td><td>${x.was_pity?"★":"-"}</td><td>${conf}${x.earlier_conflict_wash_no!=null?` <span class="small">#${x.earlier_conflict_wash_no}</span>`:""}</td><td>${x.can_exchange&&!x.was_pity&&!x.hasPriorPity?"가능":"불가"}</td></tr>`;
 }
 body.innerHTML=h||'<tr><td colspan="8">현재 위치 이후 표시할 원시 자맥이 없습니다.</td></tr>';
}

let simLogPage=1;
function renderSimRecentLog(){
 const recent=scopedDocument.getElementById("simRecentLog"),prev=scopedDocument.getElementById("simLogPrev"),next=scopedDocument.getElementById("simLogNext"),label=scopedDocument.getElementById("simLogPageLabel");
 if(!recent)return;
 const size=30, count=SIM?SIM_LOG.length:0,pages=Math.max(1,Math.ceil(count/size));
 simLogPage=Math.max(1,Math.min(pages,simLogPage));
 const end=count-(simLogPage-1)*size;
 const items=count?SIM_LOG.slice(Math.max(0,end-size),end).reverse():[];
 recent.innerHTML=items.map(x=>`<div><b>#${x.n} ${x.action}</b><br><span class="small">세수 ${x.wash}회 · ${simLogPillStatus(x.pills)} · 천장 ${x.lucky}</span>${x.result?`<br>${x.result}`:""}</div>`).join("")||"동작 기록 없음";
 if(label)label.textContent=simLogPage+" / "+pages;
 if(prev)prev.disabled=simLogPage<=1;
 if(next)next.disabled=simLogPage>=pages;
}
function simRefresh(){
 if(!SIM){
   simSlots.innerHTML="";
   simExchangeSel.innerHTML="";
   simSummary.innerHTML="시뮬레이션을 시작하세요.";
   simExchangePreview.innerHTML="";
   simPopulateFindTalentOptions();
   const fr=scopedDocument.getElementById("simFindTalentResult");if(fr)fr.textContent="준비할 자맥만 선택하세요. 다음 원시 자맥 전 구간에서 같은 계열의 백·녹·파맥 중 가장 가까운 충돌맥을 자동으로 찾습니다.";
   simLogBody.innerHTML="";
   simLogPage=1;renderSimRecentLog();
   simRenderRawTable();
   return;
 }
 const slots=simOpenSlots(SIM);
 const locked=SIM.talents.filter(t=>t.locked).length;
 simSummary.innerHTML=`<b>${SIM_ROLE_NAME||"캐릭터"}</b> · <b>열린 슬롯 ${slots}칸</b> · 현재 맥 ${SIM.talents.length}개 · 잠금 ${locked}개 · 세수 ${SIM.total_wash}회 · 누적 ${SIM.total_pills}단 · 천장 ${SIM.tal_lucky}`;

 const slotConflictRows=exchangeConflictsExact(SIM);
 let sh="";
 for(let i=0;i<4;i++){
   const opened=i<slots;
   const sl=opened?(SIM.talents[i]||null):null;
   if(!opened){
     sh+=`<div style="border:1px dashed #c9ced4;border-radius:8px;padding:10px;min-height:86px;opacity:.7">
       <b>슬롯 ${i+1}</b><br>
       <span class="small">미개방</span>
     </div>`;
     continue;
   }
   if(!sl){
     sh+=`<div style="border:1px dashed #b8bec6;border-radius:8px;padding:10px;min-height:86px">
       <b>슬롯 ${i+1}</b><br>
       <span class="small">열림 · 빈칸</span><br>
       <button type="button" disabled style="margin-top:8px">잠금 불가</button>
     </div>`;
     continue;
   }
   const t=BYID.get(+sl.id);
   const canExchange=!!(slotConflictRows[i]?.can_exchange && +t?.weight===4);
   const exchangeIcon=canExchange?`<span class="sim-exchange-icon" title="충돌교체 가능" aria-label="충돌교체 가능"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7h10l-2.6-2.6M17 17H7l2.6 2.6M18.5 7.5A7 7 0 0 1 19 10M5 14a7 7 0 0 1 .5-2.5"/></svg></span>`:"";
   sh+=`<div style="border:1px solid #ccd1d7;border-radius:8px;padding:10px;min-height:86px">
     <div style="display:flex;align-items:center;gap:2px"><b>슬롯 ${i+1}</b> · <span class="q${Math.max(1,Math.min(4,+t?.weight||1))}">${nm(sl.id)}</span>${exchangeIcon}</div>
     <div class="small">${qualityLabel(t?.weight||1)} · type ${t?.type??"-"}</div>
     <div style="margin-top:8px">
       ${sl.locked?'<span class="badge">🔒 잠금됨</span>':""}
       <button type="button" class="simLockBtn" data-idx="${i}" data-act="${sl.locked?"unlock":"lock"}">${sl.locked?"잠금 해제":"잠금"}</button>
     </div>
   </div>`;
 }
 simSlots.innerHTML=sh;
 scopedDocument.querySelectorAll(".simLockBtn").forEach(el=>el.onclick=()=>{
   const idx=+el.dataset.idx,act=el.dataset.act,slots=simOpenSlots(SIM);
   const sl=SIM.talents[idx];
   if(!sl)return;
   if(act==="lock"){
     const lockedNow=SIM.talents.filter(t=>t.locked).length;
     if(lockedNow>=slots-1){
       // 마지막 자유칸 잠금은, 그 결과 즉시 충돌치환 가능한 쌍이 생기는 경우 허용.
       const test=dc(SIM);
       test.talents[idx].locked=true;
       const canImmediate=exchangeConflictsExact(test).some(r=>r?.can_exchange);
       if(!canImmediate){
         simSummary.innerHTML='<div class="warn">마지막 자유칸은 즉시 충돌치환 가능한 상태일 때만 잠글 수 있습니다.</div>';
         return;
       }
     }
     simPushHistory(`슬롯 ${idx+1} 잠금`);
     SIM.talents[idx].locked=true;
     simLog(`슬롯 ${idx+1} 잠금`,nm(sl.id));
   }else{
     simPushHistory(`슬롯 ${idx+1} 잠금 해제`);
     SIM.talents[idx].locked=false;
     simLog(`슬롯 ${idx+1} 잠금 해제`,nm(sl.id));
   }
   simRefresh();
 });

 simPopulateFindTalentOptions();
 const rows=simConflictRows();
 simExchangeSel.innerHTML=rows.length
   ? rows.map(x=>`<option value="${x.idx}">${nm(x.source)} ← 충돌맥 ${nm(x.anchor)}</option>`).join("")
   : '<option value="">현재 치환 가능 충돌쌍 없음</option>';

 // 치환열은 버튼을 다시 누르지 않아도 현재 상태에 맞춰 자동 갱신한다.
 // 실제 치환 성공 시 luck_seed가 다음 항목으로 진행되므로 다음 치환맥부터 즉시 표시된다.
 simUpdateExchangePreview();

 simLogPage=1;renderSimRecentLog();
 simRenderRawTable();
}
function simStart(){
 simCancelRunning();
 if(!SAVE||!roleObj()){simSummary.innerHTML='<div class="warn">세이브와 캐릭터를 먼저 선택하세요.</div>';return}
 SIM=stateFromSave(SAVE,roleObj(),+vipSel.value,rawCalcZizhi());
 SIM_ROLE_NAME=roleObj()?.Name||"캐릭터";
 SIM.bag_pills=999999999;SIM.has_bag_pills=true;
 SIM_BASE=dc(SIM);SIM_LOG=[];SIM_HISTORY=[];SIM_FIND_STATE={key:"",rank:0,hit:null};
 simLog("시뮬레이션 시작",SIM.talents.map((t,i)=>`슬롯${i+1} ${nm(t.id)}${t.locked?"[잠금]":""}`).join(" / "));
 simRefresh();
}
function simReset(){
 simCancelRunning();
 if(!SIM_BASE){simSummary.innerHTML='<div class="warn">먼저 시뮬레이션을 시작하세요.</div>';return}
 simPushHistory("초기화");
 SIM=dc(SIM_BASE);SIM_LOG=[];SIM_FIND_STATE={key:"",rank:0,hit:null};
 simLog("초기 상태로 복원",SIM.talents.map(t=>nm(t.id)).join(" / "));
 simRefresh();
}
async function simWashTimes(n,label=null){
 const epoch=SIM_EPOCH;
 if(!simReady())return;
 if(simOpenSlots(SIM)<=0){simSummary.innerHTML='<div class="warn">세수하려면 먼저 1칸 이상 개방하세요.</div>';return}
 n=Math.max(1,Math.min(5000,+n||1));
 simPushHistory(label||`세수 ${n}번`);
 for(let i=0;i<n;i++){
   if(!simEpochAlive(epoch))return;
   SIM=washOnce(SIM).state;
   if(i%100===99){simSummary.innerHTML=`<div class="warn">${label||"세수"} 진행 중 · ${i+1}/${n}</div>`;await uiYield();if(!simEpochAlive(epoch))return;}
 }
 simLog(label||`세수 ${n}번`,SIM.talents.map(t=>nm(t.id)).join(" / "));
 simRefresh();
}
async function simWashToPurple(){
 const epoch=SIM_EPOCH;
 if(!simReady())return;
 if(simOpenSlots(SIM)<=0){simSummary.innerHTML='<div class="warn">세수하려면 먼저 1칸 이상 개방하세요.</div>';return}
 simPushHistory("다음 자맥까지");
 let guard=10000;
 while(guard-->0){
   if(!simEpochAlive(epoch))return;
   SIM=washOnce(SIM).state;
   const p=SIM.talents.find(t=>!t.locked&&+BYID.get(+t.id)?.weight===4);
   if(p){
     simLog("다음 자맥까지",`${nm(p.id)} 등장`);
     simRefresh();return;
   }
   if(guard%100===0){simSummary.innerHTML=`<div class="warn">다음 자맥 탐색 중 · 세수 ${SIM.total_wash}회</div>`;await uiYield();if(!simEpochAlive(epoch))return;}
 }
 simSummary.innerHTML='<div class="bad">다음 자맥을 찾지 못했습니다.</div>';
}
function simIsAnchorCandidate(id){
 const t=BYID.get(+id);
 if(!t)return false;
 if(+t.weight<4)return true;
 return +t.type===248 && +t.weight===4;
}
async function simWashToPair(){
 const epoch=SIM_EPOCH;
 if(!simReady())return;
 const slots=simOpenSlots(SIM);
 if(slots<=0){
   simSummary.innerHTML='<div class="warn">먼저 최소 1칸을 개방하세요.</div>';
   return;
 }

 simPushHistory("다음 원시 자맥 + 직전 충돌맥까지");

 // 정확한 의미:
 // "다음 원시 자맥 + 그 자맥보다 앞에 실제로 나온 가장 가까운 충돌맥"
 // 현재 시뮬 상태를 기준으로 미래 원시열을 먼저 스캔한다.
 // 충돌맥을 임의로 선잠금하지 않는다.
 const start=dc(SIM);
 let probe=dc(SIM);
 let rawBeforePurple=[];
 let targetPurple=null;
 let guard=20000,steps=0;

 while(guard-->0){
   if(!simEpochAlive(epoch))return;
   const beforeBars=+probe.total_talent_bars;
   const tr=washOnce(probe);
   probe=tr.state;
   steps++;

   const generated=tr.result.talents.filter(t=>!t.locked);
   for(let i=0;i<generated.length;i++){
     const id=+generated[i].id;
     const it=BYID.get(id);
     if(!it)continue;
     const rec={
       id,
       name:nm(id),
       weight:+it.weight,
       type:+it.type,
       rawNo:beforeBars+i+1,
       wash:+probe.total_wash
     };

     if(+it.weight===4){
       targetPurple=rec;
       break;
     }
     rawBeforePurple.push(rec);
   }
   if(targetPurple)break;

   if(steps%100===0){
     simSummary.innerHTML=`<div class="warn">다음 원시 자맥 탐색 중 · ${steps}회 진행 · 원시 ${probe.total_talent_bars}</div>`;
     await uiYield();if(!simEpochAlive(epoch))return;;
   }
 }

 if(!targetPurple){
   simSummary.innerHTML='<div class="bad">다음 원시 자맥을 찾지 못했습니다.</div>';
   return;
 }

 // 다음 자맥 기준으로 그 전에 나온 "가장 가까운" 실제 충돌맥을 역순 검색.
 let anchor=null;
 for(let i=rawBeforePurple.length-1;i>=0;i--){
   const r=rawBeforePurple[i];
   if(isConflictLowerFor(targetPurple.id,r.id)){
     anchor=r;
     break;
   }
 }

 if(!anchor){
   simSummary.innerHTML=`<div class="warn">다음 원시 자맥은 <b>${targetPurple.name}</b> (#${targetPurple.rawNo})이지만, 그 전에 유효한 충돌맥이 없습니다.</div>`;
   simLog("다음 자맥+충돌쌍 탐색",`${targetPurple.name} · 앞선 충돌맥 없음`);
   return;
 }

 // 실제 조작 가능 상태를 만들기 위해:
 // 시작 상태로 되돌아가 anchor가 등장하는 지점까지 진행 → anchor 잠금 →
 // 같은 원시 흐름을 계속 진행해 target purple이 실제로 나타날 때 정지.
 SIM=dc(start);
 let anchorLocked=false,finalPurple=null,run=0,guard2=25000;

 while(guard2-->0){
   const beforeBars=+SIM.total_talent_bars;
   const tr=washOnce(SIM);
   SIM=tr.state;
   run++;

   // anchor 원시 순번에 도달하면 해당 맥을 실제 슬롯에서 잠금.
   if(!anchorLocked && +SIM.total_talent_bars>=anchor.rawNo){
     const ai=SIM.talents.findIndex(t=>!t.locked && +t.id===+anchor.id);
     if(ai>=0){
       // 최소 한 자유칸은 남겨야 함.
       if(SIM.talents.filter(t=>t.locked).length < slots-1){
         SIM.talents[ai].locked=true;
         anchorLocked=true;
         simLog("충돌맥 잠금",`${anchor.name} · 원시 #${anchor.rawNo}`);
       }
     }
   }

   if(anchorLocked){
     const rows=simConflictRows();
     const hit=rows.find(x=>+x.source===+targetPurple.id && +x.anchor===+anchor.id);
     if(hit){
       finalPurple=hit;
       break;
     }
   }

   if(run%100===0){
     simSummary.innerHTML=`<div class="warn">충돌쌍 실제 재현 중 · ${run}회 진행 · ${anchorLocked?`충돌맥 ${anchor.name} 잠금됨`:`충돌맥 ${anchor.name} 대기`}</div>`;
     await uiYield();if(!simEpochAlive(epoch))return;;
   }
 }

 if(!anchorLocked){
   SIM=dc(start);
   simSummary.innerHTML=`<div class="bad">원시 #${anchor.rawNo} ${anchor.name}을 실제 슬롯에서 잠그지 못했습니다.</div>`;
   return;
 }
 if(!finalPurple){
   simSummary.innerHTML=`<div class="bad">${anchor.name}을 잠갔지만 다음 원시 자맥 ${targetPurple.name}과 실제 충돌 상태를 재현하지 못했습니다.</div>`;
   return;
 }

 simLog(
   "다음 자맥+충돌쌍까지",
   `${anchor.name} (#${anchor.rawNo}) + ${targetPurple.name} (#${targetPurple.rawNo})`
 );
 simRefresh();
 simSummary.innerHTML=`<div class="good">
   <b>다음 원시 자맥:</b> ${targetPurple.name} (원시 #${targetPurple.rawNo})<br>
   <b>그 전 가장 가까운 충돌맥:</b> ${anchor.name} (원시 #${anchor.rawNo})<br>
   실제 시뮬 상태도 이 충돌맥을 잠근 뒤 ${targetPurple.name}이 나온 시점으로 이동했습니다.
 </div>`;
}

function simUnlockAll(){
 if(!simReady())return;
 simPushHistory("전체 잠금 해제");
 let changed=0;
 for(const t of SIM.talents){
   if(t.locked){t.locked=false;changed++}
 }
 simLog("전체 잠금 해제",`${changed}개 잠금 해제`);
 simRefresh();
}

function simExpand(){
 if(!simReady())return;
 const cur=simOpenSlots(SIM);
 if(cur>=4){simSummary.innerHTML='<div class="warn">이미 4칸이 모두 개방되어 있습니다.</div>';return}
 const next=cur+1;
 simPushHistory("칸 개방");
 SIM.zizhi=simZizhiForSlots(next);
 simLog("칸 개방",`${cur}칸 → ${next}칸`);
 simRefresh();
}
function simExchange(){
 if(!simReady())return;
 const idx=Number(simExchangeSel.value);
 if(!Number.isInteger(idx)){simSummary.innerHTML='<div class="warn">현재 치환 가능한 충돌쌍이 없습니다.</div>';return}
 try{
   simPushHistory("치환");
   const before=+SIM.talents[idx].id;
   const ex=exchangeOnceExact(SIM,idx);
   SIM=ex.state;
   simLog("치환",`${nm(before)} → ${nm(ex.to)}`);
   simRefresh();
 }catch(e){simSummary.innerHTML=`<div class="bad">치환 실패: ${e.message}</div>`}
}


function simPreparedExchangeTarget(st){
 if(!st?.luck_seed_inited)return null;
 const slots=simOpenSlots(st);
 let seq=[];
 try{seq=exchangeSequence(+st.luck_seed,st,Math.max(8,slots+4))}catch(e){}
 if(!seq.length)return null;
 const lockedNow=st.talents.map((t,i)=>({t,i})).filter(x=>x.t.locked);
 const usedLocked=new Set();
 let prepared=0;
 for(let qi=0;qi<seq.length;qi++){
   const target=+seq[qi].id;
   const hit=lockedNow.find(x=>!usedLocked.has(x.i) && isConflictLowerFor(target,+x.t.id));
   if(!hit)break;
   usedLocked.add(hit.i);prepared++;
 }
 if(prepared>=seq.length)return null;
 return {id:+seq[prepared].id,name:nm(seq[prepared].id),order:prepared+1};
}
function simFirstFuturePurple(st,maxWash=2000){
 let p=dc(st);
 for(let w=1;w<=maxWash;w++){
   const beforeBars=+p.total_talent_bars;
   const tr=washOnce(p);p=tr.state;
   const generated=tr.result.talents.filter(t=>!t.locked);
   for(let i=0;i<generated.length;i++){
     const id=+generated[i].id,it=BYID.get(id);
     if(it&&+it.weight===4)return {id,name:nm(id),rawNo:beforeBars+i+1,wash:+p.total_wash,pills:+p.total_pills};
   }
 }
 return null;
}
function simHasLowerLock(st,purpleId){
 return st.talents.some(t=>t.locked&&isConflictLowerFor(purpleId,+t.id));
}
function simDualAnchorSig(st){
 return [
   +st.seed||0,+st.luck_seed||0,+st.tal_lucky||0,+st.total_wash||0,+st.total_talent_bars||0,
   st.talents.map(t=>`${+t.id}:${t.locked?1:0}`).join(',')
 ].join('|');
}
async function simWashToDualAnchorBeforePurple(){
 const epoch=SIM_EPOCH;
 if(!simReady())return;
 if(!SIM.luck_seed_inited){
   simSummary.innerHTML='<div class="warn">아직 치환표가 고정되지 않았습니다. 먼저 최초 치환을 실행하세요.</div>';
   return;
 }
 const start=dc(SIM),slots=simOpenSlots(start);
 if(slots<2){simSummary.innerHTML='<div class="warn">충돌맥 2개를 준비하려면 슬롯이 더 필요합니다.</div>';return}
 const exTarget=simPreparedExchangeTarget(start);
 if(!exTarget){simSummary.innerHTML='<div class="warn">다음 치환 자맥을 계산하지 못했습니다.</div>';return}
 const rawTarget=simFirstFuturePurple(start,2500);
 if(!rawTarget){simSummary.innerHTML='<div class="warn">다음 원시 자맥을 계산하지 못했습니다.</div>';return}

 const startPills=+start.total_pills||0;
 const maxExtraWashes=1200;
 const nodeLimit=12000;
 let queue=[{st:start,locks:[],steps:0}],seen=new Map(),best=null,expanded=0;
 const existingRaw=simHasLowerLock(start,rawTarget.id),existingEx=simHasLowerLock(start,exTarget.id);

 while(queue.length&&expanded<nodeLimit){
   if(!simEpochAlive(epoch))return;
   queue.sort((a,b)=>(+a.st.total_pills)-(+b.st.total_pills)||a.steps-b.steps);
   const cur=queue.shift();expanded++;
   if(cur.steps>=maxExtraWashes)continue;
   if(best && +cur.st.total_pills>=+best.st.total_pills)continue;
   const sig=simDualAnchorSig(cur.st),prev=seen.get(sig);
   if(prev!=null&&prev<=+cur.st.total_pills)continue;
   seen.set(sig,+cur.st.total_pills);

   const beforeBars=+cur.st.total_talent_bars;
   let tr;
   try{tr=washOnce(cur.st)}catch(e){continue}
   const next=tr.state;
   const generated=tr.result.talents.filter(t=>!t.locked);
   const purples=[];
   for(let i=0;i<generated.length;i++){
     const id=+generated[i].id,it=BYID.get(id);
     if(it&&+it.weight===4)purples.push({id,idx:i,rawNo:beforeBars+i+1});
   }
   if(purples.length){
     const hit=purples.find(x=>x.id===+rawTarget.id);
     if(hit && simHasLowerLock(next,rawTarget.id) && simHasLowerLock(next,exTarget.id)){
       const cand={st:next,locks:cur.locks,purple:hit,steps:cur.steps+1};
       if(!best || +cand.st.total_pills<+best.st.total_pills)best=cand;
     }
     // 다음 자맥 전에 두 충돌맥을 준비하는 기능이므로 자맥이 한 번 뜬 분기는 여기서 종료.
     continue;
   }

   const relevant=[];
   for(let i=0;i<next.talents.length;i++){
     const t=next.talents[i];
     if(t.locked)continue;
     const id=+t.id;
     const forRaw=isConflictLowerFor(rawTarget.id,id),forEx=isConflictLowerFor(exTarget.id,id);
     if(forRaw||forEx)relevant.push({i,id,forRaw,forEx,name:nm(id),rawNo:null});
   }

   // 아무것도 잠그지 않고 계속 가는 분기.
   queue.push({st:next,locks:cur.locks,steps:cur.steps+1});

   const lockedCount=next.talents.filter(t=>t.locked).length;
   const maxNew=Math.max(0,slots-1-lockedCount); // 다음 자맥이 나올 자유칸 1개는 반드시 남김.
   if(maxNew>0 && relevant.length){
     // 관련 후보가 여러 개 같은 페이지에 있으면 1개 또는 2개 동시 잠금도 허용.
     const subsets=[];
     for(let i=0;i<relevant.length;i++)subsets.push([relevant[i]]);
     if(maxNew>=2){
       for(let i=0;i<relevant.length;i++)for(let j=i+1;j<relevant.length;j++)subsets.push([relevant[i],relevant[j]]);
     }
     for(const sub of subsets){
       if(sub.length>maxNew)continue;
       let ns=dc(next),newLocks=[...cur.locks],ok=true;
       for(const r of sub){
         if(ns.talents[r.i]?.locked){ok=false;break}
         ns.talents[r.i].locked=true;
         newLocks.push({id:r.id,name:r.name,forRaw:r.forRaw,forEx:r.forEx,wash:+ns.total_wash,pills:+ns.total_pills});
       }
       if(ok)queue.push({st:ns,locks:newLocks,steps:cur.steps+1});
     }
   }
   if(expanded%150===0){
     simSummary.innerHTML=`<div class="warn">다음 자맥 전 2충돌맥 경로 탐색 중 · 상태 ${expanded}개 · ${rawTarget.name} / ${exTarget.name}</div>`;
     await uiYield();if(!simEpochAlive(epoch))return;if(!simEpochAlive(epoch))return;;
   }
 }

 if(!best){
   simSummary.innerHTML=`<div class="warn"><b>${rawTarget.name}</b>이 나오기 전에 <b>${rawTarget.name}용 하위맥</b>과 <b>${exTarget.name}용 하위맥</b>을 둘 다 잠글 수 있는 경로를 찾지 못했습니다.</div>`;
   return;
 }
 simPushHistory('다음 자맥 전 2충돌맥');
 SIM=dc(best.st);
 const rawLock=SIM.talents.find(t=>t.locked&&isConflictLowerFor(rawTarget.id,+t.id));
 const exLock=SIM.talents.find(t=>t.locked&&isConflictLowerFor(exTarget.id,+t.id));
 const extra=(+SIM.total_pills||0)-startPills;
 simLog('다음 자맥 전 2충돌맥',`${rawTarget.name}용 ${rawLock?nm(rawLock.id):'-'} + ${exTarget.name}용 ${exLock?nm(exLock.id):'-'} → ${rawTarget.name} 등장 · 추가 ${extra}단`);
 simRefresh();
 simSummary.innerHTML=`<div class="good">
   <b>1번 경로 자동 탐색 완료</b><br>
   다음 원시 자맥: <b>${rawTarget.name}</b><br>
   원시 자맥용 하위맥: <b>${rawLock?nm(rawLock.id):'-'}</b><br>
   다음 치환 자맥: <b>${exTarget.name}</b><br>
   치환 자맥용 하위맥: <b>${exLock?nm(exLock.id):'-'}</b><br>
   두 충돌맥을 모두 잠근 뒤 ${rawTarget.name}이 실제로 나온 상태까지 이동했습니다.<br>
   추가 소모: <b>${extra.toLocaleString()}단</b> · 탐색 상태 ${expanded.toLocaleString()}개
 </div>`;
}

async function simWashToNextExchangeAnchor(){
 const epoch=SIM_EPOCH;
 if(!simReady())return;
 if(!SIM.luck_seed_inited){
   simSummary.innerHTML='<div class="warn">아직 치환표가 고정되지 않았습니다. 먼저 최초 치환을 실행하세요.</div>';
   return;
 }
 const slots=simOpenSlots(SIM);
 if(slots<=0){
   simSummary.innerHTML='<div class="warn">먼저 슬롯을 개방하세요.</div>';
   return;
 }

 // 현재 Luck seed에서 미래 치환열을 넉넉히 확인.
 // 이미 잠긴 충돌맥이 앞쪽 치환 결과용으로 준비되어 있으면 그만큼 건너뛰어
 // 버튼을 다시 누를 때 다음 → 다다음 → 다다다음 치환맥용 충돌맥을 차례로 준비한다.
 let seq=[];
 try{seq=exchangeSequence(+SIM.luck_seed,SIM,Math.max(8,slots+4))}catch(e){}
 if(!seq.length){
   simSummary.innerHTML='<div class="bad">미래 치환맥을 계산하지 못했습니다.</div>';
   return;
 }

 const lockedNow=SIM.talents.map((t,i)=>({t,i})).filter(x=>x.t.locked);
 const usedLocked=new Set();
 let prepared=0;
 for(let qi=0;qi<seq.length;qi++){
   const target=+seq[qi].id;
   const hit=lockedNow.find(x=>!usedLocked.has(x.i) && isConflictLowerFor(target,+x.t.id));
   if(!hit)break;
   usedLocked.add(hit.i);
   prepared++;
 }
 if(prepared>=seq.length){
   simSummary.innerHTML='<div class="warn">현재 잠금만으로 준비된 치환 단계가 계산 가능한 미래 치환열 범위를 모두 사용했습니다.</div>';
   return;
 }
 const targetIndex=prepared;
 const nextTarget=+seq[targetIndex].id;
 const targetName=nm(nextTarget);
 const targetOrder=targetIndex+1;
 const targetLabel=targetOrder===1?'다음':(targetOrder===2?'다다음':`${targetOrder}번째 미래`);

 // 이 버튼의 의미:
 // 이미 잠가둔 미래 치환용 충돌맥은 그대로 유지하고,
 // 아직 준비되지 않은 가장 앞의 치환 결과에 필요한 충돌맥을 찾아 추가 잠금한다.
 const start=dc(SIM);
 let probe=dc(SIM),cands=[],foundAnchor=null,guard=20000,steps=0;

 while(simEpochAlive(epoch) && guard-->0){
   if(!simEpochAlive(epoch))return;
   const beforeBars=+probe.total_talent_bars;
   const tr=washOnce(probe);
   probe=tr.state;steps++;

   const generated=tr.result.talents.filter(t=>!t.locked);
   for(let i=0;i<generated.length;i++){
     const id=+generated[i].id;
     const it=BYID.get(id);if(!it)continue;
     const rec={id,name:nm(id),rawNo:beforeBars+i+1,wash:+probe.total_wash};
     if(isConflictLowerFor(nextTarget,id)){
       foundAnchor=rec;
       break;
     }
   }
   if(foundAnchor)break;

   if(steps%100===0){
     simSummary.innerHTML=`<div class="warn">${targetLabel} 치환맥 ${targetName}의 충돌맥 탐색 중 · ${steps}회 진행</div>`;
     await uiYield();if(!simEpochAlive(epoch))return;;if(!simEpochAlive(epoch))return;;
   }
 }

 if(!foundAnchor){
   simSummary.innerHTML=`<div class="warn">${targetLabel} 치환맥 <b>${targetName}</b>의 충돌맥을 앞으로 찾지 못했습니다.</div>`;
   return;
 }

 // 이제 실제 SIM을 같은 시작점에서 재생하여 해당 충돌맥 등장 시 잠금.
 simPushHistory(`${targetLabel} 치환맥 ${targetName}의 충돌맥까지`);
 SIM=dc(start);
 let locked=false,run=0,guard2=25000;

 while(guard2-->0){
   const tr=washOnce(SIM);SIM=tr.state;run++;
   if(+SIM.total_talent_bars>=foundAnchor.rawNo){
     const ai=SIM.talents.findIndex(t=>!t.locked&&+t.id===+foundAnchor.id);
     if(ai>=0){
       // 이 기능의 목적지는 "다음 치환맥용 충돌맥이 실제로 나온 순간"이다.
       // 따라서 4칸에서 이미 3칸이 잠겨 있어도 마지막 1칸에 목표 충돌맥이 뜨면
       // 4번째까지 잠가 4잠금 상태로 멈추는 것이 맞다. 이후 즉시 충돌치환을 실행할 수 있다.
       // 일반 세수에서는 자유칸이 필요하지만, 이 자동진행의 종착점에서는 예외로 허용.
       SIM.talents[ai].locked=true;
       locked=true;
       simLog(`${targetLabel} 치환맥 충돌맥 잠금`,`${targetName}용 ${foundAnchor.name} · 원시 #${foundAnchor.rawNo}`);
       break;
     }
   }
   if(run%100===0){
     simSummary.innerHTML=`<div class="warn">${targetLabel} ${targetName}용 충돌맥 ${foundAnchor.name} 재현 중 · ${run}회 진행</div>`;
     await uiYield();if(!simEpochAlive(epoch))return;;if(!simEpochAlive(epoch))return;;
   }
 }

 if(!locked){
   SIM=dc(start);
   SIM_HISTORY.pop();
   simSummary.innerHTML=`<div class="bad">${foundAnchor.name}을 실제 슬롯에 재현하지 못했습니다.</div>`;
   return;
 }

 simRefresh();
 simSummary.innerHTML=`<div class="good">
 <b>${targetLabel} 치환맥:</b> ${targetName}<br>
 <b>그 치환맥의 가장 가까운 미래 충돌맥:</b> ${foundAnchor.name} (원시 #${foundAnchor.rawNo})<br>
 해당 충돌맥이 실제 슬롯에 나온 시점까지 세수하고 잠근 상태로 멈췄습니다.<br>
 ${SIM.talents.filter(t=>t.locked).length===simOpenSlots(SIM)?'<b>현재 모든 슬롯 잠금 상태입니다. 세수는 못 하지만 바로 충돌치환은 가능합니다.</b>':""}
 </div>`;
}

function simPreviewExchange(){
 if(!simReady())return;
 simUpdateExchangePreview();
 simRenderRawTable();
}

function populateRoles(){
 if(!SAVE){roleSel.innerHTML='<option value="">세이브를 먼저 불러오세요</option>';return}
 roleSel.innerHTML=rolesOf(SAVE).map(([k,r])=>`<option value="${r.ID}">${k==="주인공"?"★ ":""}${r.Name||("ID "+r.ID)} · ${Math.max(0,+(r.ZiZhi||150)-150)}칸</option>`).join("");
}
function saveRoleSlots(){
 const r=roleObj();
 return r?Math.max(0,Math.min(4,+(r.ZiZhi||150)-150)):0;
}
function syncRawSlots(reset=false){
 const base=saveRoleSlots();
 if(reset || rawSlots.dataset.userSet!=="1") rawSlots.value=String(base);
 rawSlotInfo.textContent=`세이브 ${base}칸 · 원시 계산 ${+rawSlots.value}칸`;
}
function rawCalcZizhi(){ return 150 + Math.max(0,Math.min(4,+rawSlots.value||0)); }
let rawCalculationEpoch=0;
function cancelRawCalculation(){
 rawCalculationEpoch++;
 calcBtn.disabled=false;
 const btn=scopedDocument.getElementById("simCalcRawBtn");if(btn)btn.disabled=false;
}
async function compute(){
 if(!SAVE){status.innerHTML='<div class="warn">먼저 세이브 JSON을 불러오세요.</div>';return}
 const r=roleObj();if(!r){status.innerHTML='<div class="warn">캐릭터를 선택하세요.</div>';return}
 const epoch=++rawCalculationEpoch,active=()=>epoch===rawCalculationEpoch;
 const t0=performance.now(),wanted=+rawCount.value;
 calcBtn.disabled=true;scopedDocument.getElementById("simCalcRawBtn").disabled=true;
 status.innerHTML='<div class="warn">원시 자맥 계산 시작...</div>';
 calcProgress.style.width="2%";
 await new Promise(res=>setTimeout(res,0));
 try{
   if(!active())return;
   const rawSlotN=+rawSlots.value||0;
   if(rawSlotN<=0){
     status.innerHTML='<div class="warn">현재 원시 계산 개방 칸이 0칸입니다. 원시 자맥 탭에서 ‘칸 +1 개방’으로 1~4칸을 직접 개방한 뒤 계산하세요.</div>';
     calcProgress.style.width="0%";
     return;
   }
   const st=stateFromSave(SAVE,r,+vipSel.value,rawCalcZizhi());
   roleInfo.textContent=`${r.Name||("캐릭터 "+r.ID)} · 보유 ${saveRoleSlots()}칸 · 계산 ${rawSlotN}칸`;
   const rawResult=await scanPurplesAsync(st,10000,wanted,(w,p)=>{
     if(!active())throw Error("취소");
     const pct=Math.min(88,5+p/Math.max(1,wanted)*82);
     calcProgress.style.width=pct+"%";
     status.innerHTML=`<div class="warn">계산 중 · 세수 ${w.toLocaleString()}회 · 자맥 ${p}/${wanted}</div>`;
   });
   if(!active())return;
   calcProgress.style.width="92%";
   status.innerHTML='<div class="warn">충돌맥 분석 중...</div>';
   await new Promise(res=>setTimeout(res,0));
   if(!active())return;
   RAW=rawResult;CANDS=findExchangeCandidates(st,RAW);LAST_N_ROWS=null;nPage=1;renderNPage(); // 재스캔 금지
   rawPage=1;renderRaw();renderCandidates(LAST_CAND_KEY);
   calcProgress.style.width="100%";
   if(!status.innerHTML.includes("FAIL"))status.innerHTML=`<div class="good">계산 완료 · 자맥 ${RAW.length}개 · ${((performance.now()-t0)/1000).toFixed(2)}초</div>`;
 }catch(e){
   if(active()){calcProgress.style.width="0%";status.innerHTML=`<div class="bad">계산 오류: ${e.message}</div>`;}
 }finally{if(active()){calcBtn.disabled=false;scopedDocument.getElementById("simCalcRawBtn").disabled=false;}}
}
let rawPage=1,nPage=1;
function pageBounds(page,total,size,prefix){const pages=Math.max(1,Math.ceil(total/size));page=Math.max(1,Math.min(page,pages));scopedDocument.getElementById(prefix+"PageLabel").textContent=page+" / "+pages;scopedDocument.getElementById(prefix+"Prev").disabled=page<=1;scopedDocument.getElementById(prefix+"Next").disabled=page>=pages;return {page,from:(page-1)*size,to:Math.min(total,page*size)};}
function renderRaw(){
 let h="",prevWash=0;const bounds=pageBounds(rawPage,RAW.length,15,"raw");rawPage=bounds.page;
 const baseCost=stSlotsCostBase();
 for(let i=bounds.from;i<bounds.to;i++){
   const x=RAW[i],prev=i?RAW[i-1].wash_times:0,seg=(x.wash_times-prev)*baseCost;
   const conf=x.earlier_conflict_name
     ? `<b>${x.earlier_conflict_name}</b>`
     : "없음";
   h+=`<tr><td class="num">${x.wash_no}</td><td class="num">${seg}단</td><td class="q4">${x.talent_name}</td><td>${x.was_pity?"★":"-"}</td>
   <td>${conf}</td><td>${x.earlier_conflict_wash_no??"-"}</td>
   <td>${x.can_exchange&&!x.was_pity&&!x.hasPriorPity?"가능":"불가"}${x.block_reason?`<br><span class="small">${x.block_reason}</span>`:""}</td></tr>`;
 }
 rawBody.innerHTML=h;
 simRenderRawTable();
}
function stSlotsCostBase(){const z=rawCalcZizhi(),n=+QUAL[String(z)]?.slots;return COST[n]?.[0]??0}
function candidateKey(c){
 return [+(c.wash_no||0),+(c.talent_id||0),+(c.conflictId||0),+(c.conflictWashNo||0),+(c.conflictWashTimes||0)].join("|");
}
function renderCandidates(preferredKey=""){
 const rows=CANDS.filter(c=>c.canInitialize);
 const keep=String(preferredKey||LAST_CAND_KEY||candidateSel.value||"");
 candidateSel.innerHTML=rows.map(c=>`<option value="${candidateKey(c)}">원시 #${c.wash_no} · ${c.talent_name} · 가장 가까운 충돌 ${c.conflictName||"-"} (#${c.conflictWashNo||"-"})</option>`).join("");
 if(rows.length){
   const keys=new Set(rows.map(candidateKey));
   const use=keys.has(keep)?keep:candidateKey(rows[0]);
   candidateSel.value=use;
   LAST_CAND_KEY=use;
 }
 nMsg.textContent=rows.length?`원시 계산에서 연 ${+rawSlots.value||0}칸을 그대로 사용합니다. 충돌맥+자맥 2칸을 잠근 뒤 남은 ${Math.max(0,(+rawSlots.value||0)-2)}칸을 N회 세수하고 치환열을 계산합니다.`:"무한교체 시작 후보 없음";
}
function resolveCandidateForN(){
 const rows=CANDS.filter(c=>c.canInitialize);
 if(!rows.length)return null;
 let key=String(candidateSel.value||LAST_CAND_KEY||"");
 let c=rows.find(x=>candidateKey(x)===key);
 if(!c && LAST_CAND_KEY)c=rows.find(x=>candidateKey(x)===LAST_CAND_KEY);
 if(!c)c=rows[0];
 const use=candidateKey(c);
 if(!candidateSel.options.length || !Array.from(candidateSel.options).some(o=>String(o.value)===use))renderCandidates(use);
 candidateSel.value=use;
 LAST_CAND_KEY=use;
 return c;
}
let LAST_N_ROWS=null;
function renderNPage(){const rows=LAST_N_ROWS||[],bounds=pageBounds(nPage,rows.length,10,"n");nPage=bounds.page;nBody.innerHTML=rows.slice(bounds.from,bounds.to).map(r=>`<tr><td>${r.n}</td><td>${r.pills}단</td>${r.draws.map(d=>`<td class="q4">${d.name}</td>`).join("")}</tr>`).join("");}
function calcN(){
 if(!SAVE){nMsg.innerHTML='<span class="warn">먼저 세이브를 불러오세요.</span>';return}
 const c=resolveCandidateForN();
 if(!c){
   nMsg.innerHTML='<span class="warn">무한교체 시작 가능한 원시맥 후보가 없습니다.</span>';
   nBody.innerHTML="";
   return;
 }
 try{
   // 원시맥 계산에서 저장된 후보를 자동 복원한다. UI 선택이 어긋나도 같은 CANDS 후보로 자동 재연결.
   const opt=candidateSel.options[candidateSel.selectedIndex];
   if(!opt || String(opt.value)!==candidateKey(c)){renderCandidates(candidateKey(c));candidateSel.value=candidateKey(c);}

   const st=stateFromSave(SAVE,roleObj(),+vipSel.value,rawCalcZizhi()),rows=exchangeNRows(st,c,+nMax.value,15);
   LAST_N_ROWS=rows;nPage=1;renderNPage();

   const cutoff=rows.nextPurpleN;
   nMsg.innerHTML=`선택 원시 #${c.wash_no} · <b>${c.talent_name}</b> /
   가장 가까운 충돌맥 <b>${c.conflictName}</b> (원시 #${c.conflictWashNo}) /
   기준: ${rows.openSlots}칸 중 2칸 잠금 + 자유 ${rows.freeSlots}칸
   ${cutoff!=null?` / <b>다음 자맥 ${nm(rows.nextPurpleId)}이 N=${cutoff}에서 등장 → 무한교체 유효 N은 0~${cutoff-1}</b>`:""}`;
 }catch(e){nMsg.innerHTML=`<span class="bad">${e.message}</span>`;nBody.innerHTML=""}
}
function applyManualSave(parsed,label,roleId=null){
 if(!parsed||typeof parsed!=="object")throw Error("세이브 형식 오류");
 simCancelRunning();cancelRawCalculation();
 SAVE=parsed;
 ENGINE_CACHE.clear();DAO_V288_CACHE=null;DAO_V296_EXCHANGE_CACHE=null;
 RAW=[];CANDS=[];LAST_CAND_KEY="";LAST_N_ROWS=null;
 SIM=null;SIM_BASE=null;SIM_LOG=[];SIM_HISTORY=[];SIM_ROLE_NAME="";
 rawBody.innerHTML="";rawFullBody.innerHTML="";rawFullSummary.innerHTML="";nBody.innerHTML="";candidateSel.innerHTML="";
 populateRoles();
 if(roleId!=null){
  const match=[...roleSel.options].find(x=>String(x.value)===String(roleId));
  if(!match)throw Error("선택된 캐릭터를 세이브에서 찾을 수 없습니다.");
  roleSel.value=match.value;
 }
 rawSlots.dataset.userSet="0";syncRawSlots(true);renderSpecialChecks();
 rawPage=1;nPage=1;renderRaw();renderNPage();simRefresh();
 calcProgress.style.width="0%";
 roleInfo.textContent=roleObj()?.Name?roleObj().Name+" · 세수 계산 대상":label+" · 캐릭터 "+roleSel.options.length+"명";
 status.innerHTML='<div class="good">세이브가 연결되었습니다. 현재 세이브 상태로 모의 세수를 시작할 수 있습니다.</div>';
}
async function loadSelectedSave(){
 const f=saveFile.files&&saveFile.files[0];
 if(!f){
   status.innerHTML='<div class="warn">먼저 세이브 JSON 파일을 선택하세요.</div>';
   return;
 }
 loadFileBtn.disabled=true;
 status.innerHTML=`<div class="warn">${f.name} 불러오는 중...</div>`;
 calcProgress.style.width="15%";
 try{
   const txt=await f.text();
   calcProgress.style.width="45%";
   const parsed=JSON.parse(txt);
   if(!parsed||typeof parsed!=="object")throw new Error("JSON 최상위 구조가 올바르지 않습니다.");

   applyManualSave(parsed,f.name);
 }catch(e){
   SAVE=null;
   populateRoles();renderSpecialChecks();
   calcProgress.style.width="0%";
   status.innerHTML=`<div class="bad">세이브 불러오기 실패: ${String(e&&e.message||e)}</div>`;
 }finally{
   loadFileBtn.disabled=false;
 }
}

function setupTabs(){
 scopedDocument.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>{
   scopedDocument.querySelectorAll(".tabs button").forEach(x=>{x.classList.remove("active","primary");x.setAttribute("aria-pressed","false");});
   scopedDocument.querySelectorAll(".pane").forEach(x=>x.classList.remove("active"));
   b.classList.add("active","primary");b.setAttribute("aria-pressed","true");
   scopedDocument.getElementById(b.dataset.pane).classList.add("active");

   // 탭 전환은 상태를 바꾸지 않는다.
   // 모의 세수작으로 돌아오면 메모리에 남아 있는 SIM 상태만 다시 렌더링.
   if(b.dataset.pane==="simPane")simRefresh();
   if(b.dataset.pane==="rawPane")renderRaw();
   if(b.dataset.pane==="nPane"){if(CANDS.length)renderCandidates(LAST_CAND_KEY);renderNPage();}
 });
};
loadFileBtn.onclick=loadSelectedSave;
saveFile.onchange=()=>{
 const f=saveFile.files&&saveFile.files[0];
 status.innerHTML=f?`<div class="warn">선택됨: ${f.name} · ‘선택한 파일 불러오기’를 누르세요.</div>`:'<div class="warn">세이브가 아직 선택되지 않았습니다.</div>';
};
calcBtn.onclick=compute;
scopedDocument.getElementById("simCalcRawBtn").onclick=compute;
roleSel.onchange=()=>{
 cancelRawCalculation();RAW=[];CANDS=[];LAST_CAND_KEY="";LAST_N_ROWS=null;rawPage=1;nPage=1;renderRaw();renderNPage();candidateSel.innerHTML="";
 roleInfo.textContent=(roleObj()?.Name||'선택된 캐릭터')+' · 세수 계산 대상';
 rawSlots.dataset.userSet="0"; syncRawSlots(true);
 renderSpecialChecks();
 if(SIM)status.innerHTML='<div class="warn">모의 세수작은 기존 캐릭터 상태를 유지 중입니다. 새 캐릭터로 바꾸려면 모의 세수작 탭에서 ‘현재 세이브 상태로 시작’을 다시 누르세요.</div>';
};
vipSel.onchange=()=>{
 cancelRawCalculation();RAW=[];CANDS=[];LAST_CAND_KEY="";LAST_N_ROWS=null;rawPage=1;nPage=1;renderRaw();renderNPage();candidateSel.innerHTML="";
 renderSpecialChecks();
 if(SIM)status.innerHTML='<div class="warn">모의 세수작은 시작 당시 조건을 유지 중입니다. 변경된 조건으로 다시 시작하려면 모의 세수작 탭에서 시작 버튼을 다시 누르세요.</div>';
};
rawCount.onchange=()=>{};
rawSlots.onchange=()=>{
 rawSlots.dataset.userSet="1"; syncRawSlots(false);
 simCancelRunning();cancelRawCalculation();DAO_V288_CACHE=null;DAO_V296_EXCHANGE_CACHE=null;RAW=[];CANDS=[];LAST_CAND_KEY="";LAST_N_ROWS=null;rawBody.innerHTML="";candidateSel.innerHTML="";SIM=null;SIM_BASE=null;SIM_HISTORY=[];simRefresh();
 status.innerHTML='<div class="warn">계산용 열린 칸이 변경되었습니다. 원시맥을 다시 계산하면 N표·치환맥·모의 세수작에도 같은 칸 수가 적용됩니다.</div>';
};
rawSlotPlus.onclick=()=>{
 const n=Math.min(4,(+rawSlots.value||0)+1);
 rawSlots.value=String(n); rawSlots.dataset.userSet="1"; syncRawSlots(false);
 simCancelRunning();cancelRawCalculation();DAO_V288_CACHE=null;DAO_V296_EXCHANGE_CACHE=null;RAW=[];CANDS=[];LAST_CAND_KEY="";LAST_N_ROWS=null;rawBody.innerHTML="";candidateSel.innerHTML="";SIM=null;SIM_BASE=null;SIM_HISTORY=[];simRefresh();
 status.innerHTML=`<div class="good">계산용으로 ${n}칸 개방했습니다. 원시맥·N표·치환맥·모의 세수작에 동일 적용됩니다.</div>`;
};
rawSlotReset.onclick=()=>{
 rawSlots.dataset.userSet="0"; syncRawSlots(true);
 simCancelRunning();cancelRawCalculation();DAO_V288_CACHE=null;DAO_V296_EXCHANGE_CACHE=null;RAW=[];CANDS=[];LAST_CAND_KEY="";LAST_N_ROWS=null;rawBody.innerHTML="";candidateSel.innerHTML="";SIM=null;SIM_BASE=null;SIM_HISTORY=[];simRefresh();
 status.innerHTML='<div class="warn">계산용 칸을 현재 세이브 칸 수로 복원했습니다.</div>';
};
const simPillStock=scopedDocument.getElementById("simPillStock");
if(simPillStock)simPillStock.oninput=()=>{if(SIM)simRefresh();else simRenderRawTable();};

simStartBtn.onclick=simStart;
scopedDocument.getElementById("simLogPrev").onclick=()=>{simLogPage--;renderSimRecentLog();};
scopedDocument.getElementById("simLogNext").onclick=()=>{simLogPage++;renderSimRecentLog();};
const simExportPracticalBtnEl=scopedDocument.getElementById("simExportPracticalBtn");
if(simExportPracticalBtnEl)simExportPracticalBtnEl.onclick=simExportPracticalLog;
simBackBtn.onclick=simBack;
simResetBtn.onclick=simReset;
simExpandBtn.onclick=simExpand;
simUnlockAllBtn.onclick=simUnlockAll;
simWash1.onclick=()=>simWashTimes(1,"세수 1번");
simWash5.onclick=()=>simWashTimes(5,"세수 5번");
simWash10.onclick=()=>simWashTimes(10,"세수 10번");
simWashPurple.onclick=simWashToPurple;
simWashPair.onclick=simWashToPair;
simWashDualAnchor.onclick=simWashToDualAnchorBeforePurple;
simWashNextExchangeAnchor.onclick=simWashToNextExchangeAnchor;
simFindTalentBtn.onclick=()=>simFindTalent(false);
simFindAndLockBtn.onclick=()=>simFindTalent(true);
simWashCustom.onclick=()=>simWashTimes(+simWashCustomN.value,"지정 세수");
simExchangeBtn.onclick=simExchange;
simPreviewExchangeBtn.onclick=simPreviewExchange;
scopedDocument.querySelectorAll(".n-subtabs button").forEach(b=>b.onclick=()=>{
 scopedDocument.querySelectorAll(".n-subtabs button").forEach(x=>x.classList.remove("active"));
 scopedDocument.querySelectorAll(".n-subpane").forEach(x=>x.classList.remove("active"));
 b.classList.add("active");scopedDocument.getElementById(b.dataset.nsub).classList.add("active");
});
scopedDocument.getElementById("rawPrev").onclick=()=>{rawPage--;renderRaw();};
scopedDocument.getElementById("rawNext").onclick=()=>{rawPage++;renderRaw();};
scopedDocument.getElementById("nPrev").onclick=()=>{nPage--;renderNPage();};
scopedDocument.getElementById("nNext").onclick=()=>{nPage++;renderNPage();};
nCalc.onclick=calcN;(()=>{
 const b1=scopedDocument.getElementById('daoRawBeforeBtn');
 const b2=scopedDocument.getElementById('daoExchangeWindowBtn');
 if(b1)b1.onclick=showDaoRawBeforeV288;
 if(b2)b2.onclick=()=>Promise.resolve().then(()=>showDaoExchangeWindowV288()).catch(e=>{
   console.error('daomai exchange click failed',e);
   const out=scopedDocument.getElementById('daoExchangeWindowResult');
   if(out)out.innerHTML='<div class="warn">교체맥 계산 오류: '+String(e&&e.message||e)+'</div>';
 });
})();
setupTabs();populateRoles();renderSpecialChecks();syncRawSlots(true);
roleInfo.textContent="세이브 JSON을 불러오면 캐릭터 목록이 표시됩니다.";
status.innerHTML='<div class="warn">세이브가 아직 불러와지지 않았습니다.</div>';
rawBody.innerHTML=""; nBody.innerHTML=""; candidateSel.innerHTML=""; 

 let currentSave=null,currentRole=null,disposed=false;
 return {node,apply(save,roleId,theme){
  if(disposed)return;
  wrapper.dataset.theme=theme==='ink'?'ink':'paper';
  if(!save||roleId==null)return;
  if(save===currentSave&&String(roleId)===String(currentRole))return;
  applyManualSave(save,'세이브',roleId);
  currentSave=save;currentRole=roleId;
 },pause(){simCancelRunning();cancelRawCalculation();},dispose(){disposed=true;simCancelRunning();cancelRawCalculation();SAVE=null;SIM=null;SIM_BASE=null;SIM_HISTORY=[];SIM_LOG=[];RAW=[];CANDS=[];LAST_N_ROWS=null;currentSave=null;ENGINE_CACHE.clear();node.remove();}};
}
