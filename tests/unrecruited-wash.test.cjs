'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');
const context={setTimeout,clearTimeout};context.window=context;vm.createContext(context);
for(const file of ['vendor/yysim/char_data.js','engine/yysim-unrecruited-wash.js','engine/yysim-save-state.js'])vm.runInContext(read(file),context);
const api=context.NangmanUnrecruitedWash,chars=context.CHAR_DATA,clean=x=>JSON.parse(JSON.stringify(x));
const ids=[10011,10013,10012,10025,10026,10058,10032,10034,10038,10041,10048,10056,10059,10028,10030,10029,10031,10027,10024,10039,10033,10037,10052,10044,10015,10014,10050,10062,10040,10042,10046,10055].sort((a,b)=>a-b);
const direct=[10029,10030,10031,10032,10034,10038,10042,10044,10046,10048];
const taskIds=ids.filter(id=>!direct.includes(id));
function sample(){return {MainRole:{ID:1},Roles:[{ID:10011}],Leavers:{one:{ID:'10025'}},Rnds:{Rds:{10028:17,10059:42},DefaultRand:31}}}
test('only 22 task-recruitable Korean-server IDs, deduplicated against owned and departed roles',()=>{
 assert.deepEqual(clean(api.catalog.map(v=>v[0])),ids);
 const save=sample(),rows=api.candidates(save,chars);
 assert.deepEqual(clean(rows.map(x=>x.id)),taskIds.filter(x=>![10011,10025].includes(x)));
 assert.equal(rows.find(x=>x.id===10028).poolSeed,17);
 assert.equal(rows.find(x=>x.id===10056).poolSeed,31);
 assert.equal(rows.find(x=>x.id===10059).poolSeed,42);
 assert.equal(api.candidates({MainRole:{ID:1}},chars).length,22);
 assert(api.candidates({MainRole:{ID:1}},chars).every(x=>x.poolSeed===null));
 assert.equal(new Set(ids).size,32);
 assert.deepEqual(clean(api.candidates({MainRole:{ID:1},Rnds:{DefaultRand:31}},chars).map(r=>r.id)),taskIds);
 // Owned task recruits remove one preview; owned direct recruits remain ordinary save roles.
 for(const id of ids){
  const s={MainRole:{ID:1},Roles:[{ID:id}],Rnds:{DefaultRand:31}};
  const missing=api.candidates(s,chars);assert.equal(missing.length,direct.includes(id)?22:21);assert(!missing.some(r=>r.id===id));
 }
 assert.equal(api.candidates({MainRole:{ID:1},Roles:ids.map(ID=>({ID})),Rnds:{DefaultRand:31}},chars).length,0);
});
test('Baeyina exact yy-sim role, aptitude, sex, born talent, no existing talents',()=>{
 const row=api.candidates(sample(),chars).find(x=>x.id===10028),role=api.build(row,37);
 assert.equal(role.id,10028);assert.equal(role.name,'배이나');assert.equal(role.type,'미보유');
 assert.deepEqual(clean(role.raw.BornTalent),{ID:337,S:37,RC:0});
 assert.deepEqual([role.raw.ZiZhi,role.raw.Sex,role.raw.Level,role.raw.ConGift],[150,2,1,250]);
 assert.equal(role.raw.Talents.length,0);assert.equal(role.raw.TalLucky,0);
 const bad={...chars,10028:{...chars[10028],talent:999}};
 assert(!api.candidates(sample(),bad).some(x=>x.id===10028));
});
test('manual facade and auto state are isolated; recruit becomes ordinary save role',()=>{
 const save=sample(),before=JSON.stringify(save),row=api.candidates(save,chars).find(x=>x.id===10028),r=api.build(row,37);
 const facade=api.manualSave(save,[r]);assert.notEqual(facade,save);
 assert.equal(facade.Roles.length,2);assert.equal(context.YYWashSaveState.roles(save).length,3);
 const st=context.YYWashSaveState.build(save,r,{});
 assert.deepEqual([st.role_id,st.seed,st.born_rc,st.zizhi,st.sex,st.role_level],[10028,37,0,150,2,1]);
 assert.equal(JSON.stringify(save),before);assert(!api.candidates(facade,chars).some(x=>x.id===10028));
});
test('direct-only roles are absent from previews and never reach either engine; task route stays available',async()=>{
 const sent=[];
 class FakeWorker{
  postMessage(rows){sent.push(...rows);queueMicrotask(()=>this.onmessage({data:{ok:true,seeds:rows.map(x=>({id:x.id,seed:37}))}}));}
  terminate(){}
 }
 const save={MainRole:{ID:1},Rnds:{DefaultRand:31,Rds:{10045:23,10046:19,10038:25}}};
 const rows=await api.load(save,chars,{WorkerClass:FakeWorker});
 assert.equal(rows.length,22);
 assert.deepEqual(clean(rows.map(r=>r.id)),taskIds);
 assert(rows.every(r=>!r.unrecruitedBlocked));
 assert.equal(sent.length,22);
 assert(sent.every(r=>!direct.includes(r.id)));
 for(const id of direct){
  assert(!rows.some(r=>r.id===id));
  assert(!api.candidates(save,chars).some(r=>r.id===id));
  assert(!api.manualSave(save,rows).Roles.some(x=>x.ID===id));
  const forged=api.build({id,name:'Synthetic direct',row:chars[id],poolSeed:99,acquisition:'direct'},99);
  assert.equal(forged.raw.BornTalent.S,undefined);
  assert.throws(()=>context.YYWashSaveState.build(save,forged,{}),/시드/);
 }
 assert(!rows.some(r=>r.id===10045));assert(!sent.some(r=>r.id===10045));assert(!api.candidates(save,chars).some(r=>r.id===10045));
 const owned={...save,Roles:[{ID:10045,BornTalent:{ID:0,S:123,RC:0}}]};assert.equal(context.YYWashSaveState.build(owned,{raw:owned.Roles[0]},{}).seed,123);
 assert.equal(rows.find(r=>r.id===10028).acquisition,'task');
 const noPool=await api.load({MainRole:{ID:1}},chars,{WorkerClass:class{constructor(){throw Error('unexpected worker')}}});
 assert.equal(noPool.length,22);
 assert(noPool.every(r=>r.unrecruitedBlocked));
 const acquired={...save,Roles:[{ID:10046,BornTalent:{ID:334,S:123,RC:0}}]};
 const next=await api.load(acquired,chars,{WorkerClass:FakeWorker});
 assert(!next.some(r=>r.id===10046));
 assert.equal(context.YYWashSaveState.build(acquired,{raw:acquired.Roles[0]},{}).seed,123);
});
test('real isolated WASM seed worker equals original Korean WASM export (all 32)',async()=>{
 const c={WebAssembly,TextEncoder,TextDecoder,Uint8Array,atob,btoa,Promise,Date,console:{error(){},warn(){},log(){}},Math,performance,setTimeout,clearTimeout,URL};
 c.self=c;c.window=c;vm.createContext(c);c.importScripts=(...files)=>files.forEach(f=>vm.runInContext(read('vendor/yysim/'+f.replace(/^\.\//,'').split('?')[0]),c));
 let result;c.addEventListener=(_,fn)=>c.handler=fn;c.postMessage=m=>result=m;
 vm.runInContext(read('vendor/yysim/unrecruited-wash-worker.js'),c);
 const pairs=ids.map((id,i)=>({id,poolSeed:i+1}));await c.handler({data:pairs});
 assert.equal(result.ok,true,result.error);assert.equal(result.seeds.length,32);
 const d={...c};delete d.handler;d.window=d;d.self=d;vm.createContext(d);
 // Separate context, no shared WASM state.
 for(const f of ['vendor/yysim/wasm_data.js','vendor/yysim/core_glue.js'])vm.runInContext(read(f),d);
 assert(await vm.runInContext('initWasm()',d));const derive=vm.runInContext('wasmBornTalentFromPool',d);
 for(const [i,r] of result.seeds.entries()){assert.equal(r.id,ids[i]);assert.equal(r.seed,derive(pairs[i].poolSeed));}
});
test('wash-only UI wiring, ordinary roster not augmented',()=>{
 const index=read('index.html');
 assert.match(index,/function washRoleRows\(\)\{return \[\.\.\.roles,\.\.\.washExtraRoles\]/);
 assert.match(index,/manualWashView\.apply\(selectedWashRole\(\)\?\.unrecruited\?washExtraManualSave:save/);
 assert.match(index,/__nangmanWashSaveSource=\(\)=>\(\{save,role:selectedWashRole\(\)\}\)/);
 assert.match(index,/resetWashExtra\(\);\s*save=root;filename=root\?name:'';roles=nextRoles;selected=0/);
 assert.match(index,/const role=roles\[selected\]\|\|roles\[0\]/);
});
test('quick-only pity observation is normalized for existing replay without altering counters',()=>{
 const source=read('vendor/yysim/quick-native-search-worker.js');
 const normalizer=source.slice(source.indexOf('function quickNativeSearch('),source.indexOf('let initialized;'));
 const raw={routes:[{pills:8,actions:[{kind:'pity',wash_no:4,pills_after:8,talent:'goal'},{kind:'keep',wash_no:4,pills_after:8}]}]};
 const c={wasmSearchWashRoutes:()=>raw};vm.createContext(c);vm.runInContext(normalizer,c);
 const out=c.quickNativeSearch({});
 assert.deepEqual(clean(out.routes[0].actions[0]),{kind:'wash_to',wash_no:4,pills_after:8,talent:'goal',native_action_kind:'pity'});
 assert.equal(raw.routes[0].actions[0].kind,'pity');
 assert.deepEqual(clean(out.routes[0].actions[1]),raw.routes[0].actions[1]);
});
