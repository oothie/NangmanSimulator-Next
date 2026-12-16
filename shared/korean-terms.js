/* v0.8.3: Korean player-facing game terminology.
   Patches text nodes and descriptive attributes only. Never changes IDs, seeds,
   numeric values, input selections, serialized files, or game formula keys. */
(function(){
'use strict';
const rules=[
 [/외공/g,'무공'],
 [/완력/g,'팔힘'],
 // Character descriptions from original yy-sim must use Korean in-game labels.
 [/江湖中人/g,'강호인'],
 [/劫镖劫匪/g,'표차 습격 도적'],
 [/초식\s*방어\s*무시/g,'막기파기'],
 [/초식\s*방어\s*파기/g,'막기파기'],
 [/회피\s*무시/g,'회피파기'],
 [/범위\s*피해/g,'천상'],
 [/기\s*모으기/g,'집기'],
 [/기\s*회복/g,'집기'],
 [/초식\s*방어/g,'막기'],
 [/창\s*곤법/g,'창곤'],
 [/창·곤법/g,'창곤']
];
function convert(v){let x=String(v||'');if(!/(?:江|劫|초식|회피|범위|기|창|외공|완력)/.test(x))return x;for(const [a,b] of rules)x=x.replace(a,b);return x}
const SKIP=new Set(['SCRIPT','STYLE','NOSCRIPT','TEXTAREA','CODE','PRE']);
function convertText(node){
 if(node.nodeType!==Node.TEXT_NODE||SKIP.has(node.parentElement?.tagName))return;
 const old=node.nodeValue,change=convert(old);if(old!==change)node.nodeValue=change;
}
function convertAttrs(el){
 if(!(el instanceof Element))return;
 for(const key of ['placeholder','title','aria-label','data-mobile-label']){
  if(!el.hasAttribute(key))continue;const old=el.getAttribute(key),after=convert(old);
  if(after!==old)el.setAttribute(key,after);
 }
}
function scan(root){
 if(root.nodeType===Node.TEXT_NODE){convertText(root);return}
 if(root.nodeType!==Node.ELEMENT_NODE||SKIP.has(root.tagName))return;
 convertAttrs(root);
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
 for(let node=walker.nextNode();node;node=walker.nextNode()){
  if(node.nodeType===Node.TEXT_NODE)convertText(node);else convertAttrs(node);
 }
}
function init(){
 scan(document.body);
 const observer=new MutationObserver(entries=>{
  const added=new Set(),changed=new Set(),attrs=new Set();
  for(const rec of entries){
   if(rec.type==='characterData'){changed.add(rec.target);continue}
   if(rec.type==='attributes'){attrs.add(rec.target);continue}
   for(const n of rec.addedNodes)if(n.isConnected)added.add(n);
  }
  const covered=node=>{for(let p=node.parentElement;p;p=p.parentElement)if(added.has(p))return true;return false;};
  for(const n of added)if(n.isConnected&&!covered(n))scan(n);
  for(const n of changed)if(n.isConnected&&!added.has(n)&&!covered(n))convertText(n);
  for(const el of attrs)if(el.isConnected&&!added.has(el)&&!covered(el))convertAttrs(el);
 });
 observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label','data-mobile-label']});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();