/* Decorate simple wide result tables with their existing column headings. */
(function(root){'use strict';
const observed=new WeakMap(),frames=new WeakSet();
function decorate(scope){
 if(!scope?.querySelectorAll)return;
 const tables=scope.matches?.('table')?[scope]:Array.from(scope.querySelectorAll('table'));
 for(const table of tables){
  if(table.closest('table table')||table.dataset.mobileOptout==='true')continue;
  const rows=Array.from(table.rows),header=table.tHead?.rows.length===1?table.tHead.rows[0]:!table.tHead&&rows[0]&&Array.from(rows[0].cells).every(c=>c.tagName==='TH')?rows[0]:null;
  if(!header||header.cells.length<5||Array.from(header.cells).some(c=>c.colSpan!==1||c.rowSpan!==1))continue;
  const labels=Array.from(header.cells,c=>c.textContent.trim().replace(/\s+/g,' '));
  if(labels.some(x=>!x))continue;
  const bodyRows=rows.filter(r=>r!==header);
  // Do not restructure complex merged comparison tables. Their widths
  // still wrap using the mobile stylesheet without dropping any cells.
  if(bodyRows.some(r=>Array.from(r.cells).some(c=>c.rowSpan!==1)||r.cells.length!==labels.length&&!(r.cells.length===1&&r.cells[0].colSpan===labels.length)||r.cells.length===labels.length&&Array.from(r.cells).some(c=>c.colSpan!==1)))continue;
  table.classList.add('responsive-rows');header.dataset.mobileHeader='';
  for(const row of bodyRows){
   if(row.cells.length===1){row.cells[0].dataset.mobileSpan='';continue;}
   Array.from(row.cells).forEach((cell,i)=>{if(cell.tagName==='TD')cell.dataset.mobileLabel=labels[i]});
  }
 }
}
function observe(scope){
 if(!scope||observed.has(scope))return;
 decorate(scope);
 if(typeof MutationObserver!=='function')return;
 let scheduled=false;
 const observer=new MutationObserver(records=>{
  if(scheduled||!records.some(r=>r.type==='childList'))return;scheduled=true;
  const run=()=>{scheduled=false;decorate(scope)};
  if(typeof requestAnimationFrame==='function')requestAnimationFrame(run);else setTimeout(run,0);
 });
 observer.observe(scope,{childList:true,subtree:true});observed.set(scope,observer);
}
function attachFrame(frame){
 if(!frame||frames.has(frame))return;
 frames.add(frame);
 const install=()=>{
  try{
   const doc=frame.contentDocument;if(!doc?.head||!doc.body)return;
   if(!doc.getElementById('nangman-responsive-legacy')){
    const link=doc.createElement('link');link.id='nangman-responsive-legacy';link.rel='stylesheet';link.href=new URL('./shared/responsive-layout.css?rev=1',document.baseURI).href;doc.head.append(link);
   }
   observe(doc.body);
  }catch{/* Only same-origin, visible engine documents are adapted. */}
 };
 frame.addEventListener('load',install);
 if(frame.contentDocument?.readyState==='complete')install();
}
root.NangmanResponsive=Object.freeze({decorate,observe,attachFrame});
})(window);
