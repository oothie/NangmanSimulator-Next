/* Hide CSV export actions without touching unrelated controls or rescanning the page. */
(function(){
'use strict';
const ids=['washHistoryExport','washPreviewExport','washPathExport','downloadAccountCultivation',
 'questBranchExport','questExportCsv','tombForecastCsv','wildExport','dungeonExport',
 'dungeonAllExport','dungeonSequenceExport','sharedExport','btnExportTable','btnExportFavorites'];
const needle=/\.csv\b|CSV|표 내보내기|전체 진행 기록 내보내기/i;
const known=new Set(ids),selector='button,a[download],input[type="button"],'+ids.map(x=>'#'+x).join(',');
function cleanControl(e){
 if(!e||(!known.has(e.id)&&!needle.test((e.textContent||'')+' '+(e.getAttribute('download')||''))))return;
 if(!e.hidden)e.hidden=true;
 if(!e.disabled)e.disabled=true;
 if(e.getAttribute('aria-hidden')!=='true')e.setAttribute('aria-hidden','true');
}
function scan(node){
 if(node?.nodeType!==1||!node.isConnected)return;
 if(node.matches(selector))cleanControl(node);
 for(const e of node.querySelectorAll(selector))cleanControl(e);
}
const style=document.createElement('style');style.textContent=ids.map(x=>'#'+x).join(',')+'{display:none!important} [hidden][aria-hidden="true"]{display:none!important}';
(document.head||document.documentElement).append(style);
const init=()=>scan(document.documentElement);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
new MutationObserver(records=>{
 const scopes=new Set(),controls=new Set();
 for(const rec of records){
  const target=rec.target.nodeType===1?rec.target:rec.target.parentElement;
  if(target?.isConnected){const owner=target.closest(selector);if(owner)controls.add(owner);}
  if(rec.type==='childList')for(const n of rec.addedNodes)if(n.nodeType===1&&n.isConnected)scopes.add(n);
 }
 for(const scope of scopes){let covered=false;for(let p=scope.parentElement;p;p=p.parentElement)if(scopes.has(p)){covered=true;break;}if(!covered)scan(scope);}
 for(const e of controls)if(e.isConnected)cleanControl(e);
}).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['download','id','type']});
})();
