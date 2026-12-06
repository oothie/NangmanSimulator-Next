'use strict';
/* Regression: inspect the exact renderer used for both quick and expanded
 * route cards with synthetic talents only, including the user's example. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const catalogSource=fs.readFileSync(path.join(root,'engine/yysim-target-catalog.js'),'utf8');
const sandbox={};sandbox.window=sandbox;
vm.runInNewContext(catalogSource,sandbox);
const catalog=sandbox.YYWashTargetCatalog;
const grade=id=>catalog.find(g=>g.items.some(x=>Number(x.id)===Number(id)))?.quality||1;
const names={265:'의학정통',266:'술소기황',189:'화안금정',174:'난공불락'};
const escape=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const start=html.indexOf(' const renderStepTalents=slots=>{');
const end=html.indexOf(' const renderCards=(report,analysis,sourceKey)=>{',start);
assert.ok(start>=0&&end>start,'quick and expanded paths share route snapshot renderer');
const code=html.slice(start,end)+'\nrenderStepTalents';
const render=new Function('grade','talentName','escape','return (function(){'+code+'\nreturn renderStepTalents;})();')(
 grade,id=>names[id]||String(id),escape);
const snapshot=render([265,266,189,174].map((id,i)=>({id,locked:i===1})));
for(const [id,color,tag] of [[265,2,'녹'],[266,4,'자'],[189,2,'녹'],[174,1,'백']]){
 assert.ok(snapshot.includes('data-wash-grade="'+color+'"'),id+' tile grade attribute');
 assert.ok(snapshot.includes('#'+id+'</small>'),id+' numeric label remains');
 assert.ok(snapshot.includes(names[id]),id+' Korean name remains');
}
assert.equal((snapshot.match(/wash-guide-step-lock/g)||[]).length,1,'locked icon preserved');
assert.ok(html.includes('const slots=x.finalSlots.map(a=>{'),'final talent card uses common grade');
assert.ok(html.includes('class="wash-guide-slot'), 'final card structure retained');
assert.ok(html.includes('data-wash-grade="'), 'final slot color attribute retained');
assert.ok(html.includes('.wash-guide-step-talent[data-wash-grade]'), 'grade color CSS for full tile included');
assert.ok(html.includes('.wash-guide-slot[data-wash-grade]'), 'grade color CSS for final tile included');
assert.ok(!snapshot.includes('class="wash-grade'), 'no extra grade badge next to name');
assert.ok(html.includes('[data-theme="ink"] .wash-guide-step-talent[data-wash-grade="4"]'),'dark theme contrast included');
assert.ok(html.includes('.wash-guide-step-talent[data-wash-grade="1"]'), 'white-grade tile styles available');
assert.match(html,/\.wash-guide-step-talent\[data-wash-grade="1"\],[\s\S]*?background:#fff;[\s\S]*?color:var\(--text\);/, 'white-grade background and unchanged text');
assert.match(html,/\[data-theme="ink"\] \.wash-guide-step-talent\[data-wash-grade="1"\],[\s\S]*?color:var\(--text\);/, 'dark theme keeps normal text color');
console.log('PASS wash route full-tile grade colors for quick and expanded paths');
