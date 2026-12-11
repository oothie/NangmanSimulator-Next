/* Mobile tables: only decorate changed tables, never re-scan the full document on each progress update. */
(function(root){'use strict';
const observed=new WeakMap(),frames=new WeakSet();
function candidates(scope){
 if(!scope?.querySelectorAll)return [];
 const tables=new Set(scope.matches?.('table')?[scope]:scope.querySelectorAll('table'));
 const owner=scope.closest?.('table');if(owner)tables.add(owner);
 return tables;
}
function decorateTable(table){
 if(!table?.isConnected||table.closest('table table')||table.dataset.mobileOptout==='true'||table.closest('#washModule'))return;
 const rows=Array.from(table.rows),header=table.tHead?.rows.length===1?table.tHead.rows[0]:!table.tHead&&rows[0]&&Array.from(rows[0].cells).every(c=>c.tagName==='TH')?rows[0]:null;
 const reset=()=>{if(table.classList.contains('responsive-rows')){table.classList.remove('responsive-rows');for(const el of table.querySelectorAll('[data-mobile-header],[data-mobile-label],[data-mobile-span]')){delete el.dataset.mobileHeader;delete el.dataset.mobileLabel;delete el.dataset.mobileSpan;}}};
 if(!header||header.cells.length<5||Array.from(header.cells).some(c=>c.colSpan!==1||c.rowSpan!==1)){reset();return;}
 const labels=Array.from(header.cells,c=>c.textContent.trim().replace(/\s+/g,' '));
 if(labels.some(x=>!x)){reset();return;}
 const bodyRows=rows.filter(r=>r!==header);
 if(bodyRows.some(r=>Array.from(r.cells).some(c=>c.rowSpan!==1)||r.cells.length!==labels.length&&!(r.cells.length===1&&r.cells[0].colSpan===labels.length)||r.cells.length===labels.length&&Array.from(r.cells).some(c=>c.colSpan!==1))){reset();return;}
 table.classList.add('responsive-rows');header.dataset.mobileHeader='';
 for(const row of bodyRows){
  if(row.cells.length===1){row.cells[0].dataset.mobileSpan='';continue;}
  Array.from(row.cells).forEach((cell,i)=>{if(cell.tagName==='TD'&&cell.dataset.mobileLabel!==labels[i])cell.dataset.mobileLabel=labels[i]});
 }
}
function decorate(scope){for(const t of candidates(scope))decorateTable(t);}
function observe(scope){
 if(!scope||observed.has(scope))return;
 const win=scope.ownerDocument?.defaultView||root;
 const media=win.matchMedia?.('(max-width:760px)');
 const mobile=()=>!media||media.matches;
 if(mobile())decorate(scope);
 if(typeof MutationObserver!=='function')return;
 const pending=new Set();let scheduled=false;
 const flush=()=>{scheduled=false;if(mobile())for(const t of pending)decorateTable(t);pending.clear();};
 const observer=new MutationObserver(records=>{
  if(!mobile())return;
  for(const r of records){
   const owner=r.target.closest?.('table');if(owner)pending.add(owner);
   for(const n of r.addedNodes)if(n.nodeType===1)for(const t of candidates(n))pending.add(t);
  }
  if(!pending.size||scheduled)return;
  scheduled=true;if(typeof requestAnimationFrame==='function')requestAnimationFrame(flush);else setTimeout(flush,0);
 });
 observer.observe(scope,{childList:true,subtree:true});observed.set(scope,observer);
 media?.addEventListener?.('change',e=>{if(e.matches)decorate(scope)});
}
function attachFrame(frame){
 if(!frame||frames.has(frame))return;
 frames.add(frame);
 const install=()=>{
  try{
   const doc=frame.contentDocument;if(!doc?.head||!doc.body||doc.URL==='about:blank')return;
   if(!doc.getElementById('nangman-responsive-legacy')){
    const link=doc.createElement('link');link.id='nangman-responsive-legacy';link.rel='stylesheet';link.href=new URL('./shared/responsive-layout.css?rev=2',document.baseURI).href;doc.head.append(link);
   }
   observe(doc.body);
  }catch{/* Same-origin engines only. */}
 };
 frame.addEventListener('load',install);
 if(frame.contentDocument?.readyState==='complete')install();
}
root.NangmanResponsive=Object.freeze({decorate,observe,attachFrame});
})(window);
