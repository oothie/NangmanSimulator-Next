/* Mobile tables: batch structural changes and keep generated labels in sync. */
(function(root){'use strict';
const observed=new WeakMap(),frames=new WeakMap();
function candidates(scope){
 if(!scope?.querySelectorAll)return [];
 const tables=new Set(scope.matches?.('table')?[scope]:scope.querySelectorAll('table'));
 const owner=scope.closest?.('table');if(owner)tables.add(owner);
 return tables;
}
function reset(table){
 table.classList.remove('responsive-rows');
 for(const el of table.querySelectorAll('[data-mobile-header],[data-mobile-label],[data-mobile-span]')){
  if(el.closest('table')!==table)continue;
  delete el.dataset.mobileHeader;delete el.dataset.mobileLabel;delete el.dataset.mobileSpan;
 }
}
function decorateTable(table){
 if(!table?.isConnected)return;
 if(table.closest('table table')||table.dataset.mobileOptout==='true'||table.closest('#washModule')){reset(table);return;}
 const rows=Array.from(table.rows),header=table.tHead?.rows.length===1?table.tHead.rows[0]:!table.tHead&&rows[0]&&Array.from(rows[0].cells).every(c=>c.tagName==='TH')?rows[0]:null;
 if(!header||header.cells.length<5||Array.from(header.cells).some(c=>c.colSpan!==1||c.rowSpan!==1)){reset(table);return;}
 const labels=Array.from(header.cells,c=>c.textContent.trim().replace(/\s+/g,' '));
 if(labels.some(x=>!x)){reset(table);return;}
 const bodyRows=rows.filter(r=>r!==header);
 if(bodyRows.some(r=>Array.from(r.cells).some(c=>c.rowSpan!==1)||r.cells.length!==labels.length&&!(r.cells.length===1&&r.cells[0].colSpan===labels.length)||r.cells.length===labels.length&&Array.from(r.cells).some(c=>c.colSpan!==1))){reset(table);return;}
 table.classList.add('responsive-rows');
 // A replaced or promoted header may leave generated metadata on old rows.
 for(const row of rows)if(row!==header&&row.hasAttribute('data-mobile-header'))delete row.dataset.mobileHeader;
 if(!header.hasAttribute('data-mobile-header'))header.dataset.mobileHeader='';
 for(const cell of header.cells){delete cell.dataset.mobileLabel;delete cell.dataset.mobileSpan;}
 for(const row of bodyRows){
  if(row.hasAttribute('data-mobile-header'))delete row.dataset.mobileHeader;
  if(row.cells.length===1){const cell=row.cells[0];delete cell.dataset.mobileLabel;if(!cell.hasAttribute('data-mobile-span'))cell.dataset.mobileSpan='';continue;}
  Array.from(row.cells).forEach((cell,i)=>{
   if(cell.hasAttribute('data-mobile-span'))delete cell.dataset.mobileSpan;
   if(cell.tagName==='TD'){if(cell.dataset.mobileLabel!==labels[i])cell.dataset.mobileLabel=labels[i];}
   else if(cell.hasAttribute('data-mobile-label'))delete cell.dataset.mobileLabel;
  });
 }
}
function decorate(scope){for(const t of candidates(scope))decorateTable(t);}
function observe(scope){
 if(!scope||observed.has(scope))return;
 const win=scope.ownerDocument?.defaultView||root;
 const media=win.matchMedia?.('(max-width:850px)');
 const mobile=()=>!media||media.matches;
 if(mobile())decorate(scope);
 if(typeof win.MutationObserver!=='function')return;
 const pending=new Set();let scheduled=false,disposed=false;
 const flush=()=>{scheduled=false;if(!disposed&&mobile())for(const t of pending)decorateTable(t);pending.clear();};
 const observer=new win.MutationObserver(records=>{
  if(disposed||!mobile())return;
  for(const r of records){
   const target=r.target.nodeType===1?r.target:r.target.parentElement;
   const owner=target?.closest('table');
   if(owner){
    // Body text changes do not change table labels or structure.
    if(r.type==='characterData'&&!target.closest('thead,th')&&!target.closest('tr')?.hasAttribute('data-mobile-header'))continue;
    if(r.type==='childList'&&target.closest('td')&&target.closest('tr')!==owner.tHead?.rows[0]&&!target.closest('tr')?.hasAttribute('data-mobile-header')&&[...r.addedNodes,...r.removedNodes].every(n=>n.nodeType!==1))continue;
    pending.add(owner);
    // A formerly top-level decorated table can be moved inside another
    // table. Recheck added descendants even when the mutation has an owner.
    if(r.type==='childList')for(const n of r.addedNodes)if(n.nodeType===1)for(const t of candidates(n))pending.add(t);
    continue;
   }
   for(const n of r.addedNodes)if(n.nodeType===1)for(const t of candidates(n))pending.add(t);
  }
  if(!pending.size||scheduled)return;
  scheduled=true;if(typeof win.requestAnimationFrame==='function')win.requestAnimationFrame(flush);else win.setTimeout(flush,0);
 });
 observer.observe(scope,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['colspan','rowspan','data-mobile-optout']});
 const onMedia=e=>{if(disposed)return;if(e.matches)decorate(scope);else{pending.clear();for(const table of candidates(scope))reset(table);}};media?.addEventListener?.('change',onMedia);
 observed.set(scope,()=>{disposed=true;observer.disconnect();media?.removeEventListener?.('change',onMedia);pending.clear();});
}
function unobserve(scope){const release=observed.get(scope);if(release){release();observed.delete(scope);}}
function detachFrame(frame){const entry=frames.get(frame);if(!entry)return;frame.removeEventListener('load',entry.install);if(entry.body)unobserve(entry.body);frames.delete(frame);}
function attachFrame(frame){
 if(!frame||frames.has(frame))return;
 const entry={body:null,install:null};frames.set(frame,entry);
 const install=()=>{
  try{
   const doc=frame.contentDocument;if(!doc?.head||!doc.body||doc.URL==='about:blank')return;
   if(!doc.getElementById('nangman-responsive-legacy')){
    const link=doc.createElement('link');link.id='nangman-responsive-legacy';link.rel='stylesheet';link.href=new URL('./shared/responsive-layout.css?rev=20261212-page-scroll',document.baseURI).href;doc.head.append(link);
   }
   if(entry.body!==doc.body){if(entry.body)unobserve(entry.body);entry.body=doc.body;}
   observe(doc.body);
  }catch{/* Same-origin engines only. */}
 };
 entry.install=install;frame.addEventListener('load',install);
 if(frame.contentDocument?.readyState==='complete')install();
}
root.NangmanResponsive=Object.freeze({decorate,observe,unobserve,attachFrame,detachFrame});
})(window);
