/* Synthetic only: no player data or measured seeds. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('engine/purple-drop-v36.html','utf8');
const script=id=>{const m=html.match(new RegExp('<script id="'+id+'">([\\s\\S]*?)<\\/script>'));assert.ok(m,id);return m[1];};
const gate=script('auto-v6-engine'), integrated=script('v10-integrated-field-gate');
const ctx={window:{__edsLabDiagnostics__:{validateKnown:()=>true,step:seed=>({after:seed+1,value:seed,mj:seed+123,cz:seed+456})}},console};
for(const code of [gate,integrated,script('v23-field-source-reference')])new vm.Script(code);
const a=gate.slice(0,gate.indexOf("function renderControls()"));
vm.runInNewContext(a+"\nwindow.run=(s,c,d)=>{save=s;counts=c;return forecast(d)};window.model=model;})();",ctx);
const b=integrated.slice(0,integrated.indexOf("function eds(id,ordinal)"));
vm.runInNewContext(b+"\nwindow.plan=plan;window.placeRound=placeRound;})();",ctx);
const api=ctx.window;
const sds=Object.fromEntries(['seed_33654','seed_33653','seed_33652','seed_33650','seed_dcy_40372','seed_dcy_40373','seed_dcy_40374','seed_byj','seed_lsby','rollenemy_tomb','rollenemy_mobei','rollenemy_sfj','seed_35256','seed_32299','seed_32224'].map((k,i)=>[k,10001+i*101]));
const save={MainRole:{Level:100},Rnds:{Sds:sds,Eds:Object.fromEntries([4009,4209,4409,4609,4809,5009,5209,5409,5609].map(id=>[id,12000+id]))},globalVariable:{win_ywf:30,win_dcy:30,win_byj:30,win_lsby:30,glm_open:1,num_fuben:6,rollenemy_tomb2:0,rollenemy_mobei2:0,rollenemy_sfj2:0,eat_2659:0},Items:[],Branch:{byj_bz:{step:-1}}};
const before=JSON.stringify(save),counts={'연왕부':2,'창옥':1,'벽유교':1,'유씨별원':2};
const one=api.run(save,counts,1),seven=api.run(save,counts,7);
assert.ok(seven.events.length>one.events.length);
assert.equal(JSON.stringify(seven.events.filter(x=>x.day===1)),JSON.stringify(one.events));
for(const e of seven.events){assert.equal(e.turn,(e.day-1)*counts[e.gate]+e.dayTurn);assert.ok(e.day>=1&&e.day<=7&&e.dayTurn>=1&&e.dayTurn<=counts[e.gate]);}
const replay=api.model(save),expected=[];
for(let day=1;day<=7;day++)for(const g of Object.keys(counts))for(let t=1;t<=counts[g];t++)for(const row of replay.play(g))if(row.id)expected.push({...row,day,dayTurn:t,turn:(day-1)*counts[g]+t});
assert.deepEqual(JSON.parse(JSON.stringify(seven.events)),JSON.parse(JSON.stringify(expected)));
assert.equal(JSON.stringify(save),before);
assert.throws(()=>api.run(save,counts,8),/1~7일/);
assert.throws(()=>api.run(save,{...counts,'연왕부':3},7),/최대 6회/);
const e=(place,turn,day,grade=1,kind='gate')=>({place,turn,day,dayTurn:1,grade,kind,id:4009,_seq:turn});
const first=e('연왕부',1,1),target=e('연왕부',2,2,4),sameDay=e('창옥',2,2),future=e('창옥',3,3),field=e('새북',10,undefined,1,'field');
const items=[first,target,sameDay,future,field];
assert.equal(api.plan(target,4,items).ok,true);
assert.equal(api.plan(target,5,items).ok,false);
assert.equal(api.plan(target,1,items).ok,false);
assert.match(api.placeRound(target),/2일차 1회차/);
const fieldTarget=e('새북',20,undefined,4,'field');
assert.equal(api.plan(fieldTarget,5,[...items,fieldTarget]).ok,true);
vm.runInNewContext(script('v23-field-source-reference'),ctx);
for(const name of ['제릉','새북','십방집']){
 const r=api.__purpleV23FieldSource.forecast(name,save,2000);assert.equal(r.audit.hunts,2000);
 assert.throws(()=>api.__purpleV23FieldSource.forecast(name,save,2001),/0~2000/);
}
assert.ok(integrated.includes('max="2000"'));
assert.ok(integrated.includes('forecast(repeatDays)'));
assert.ok(integrated.includes('id="v9Days"'));
assert.equal(JSON.stringify(save),before);
console.log('PASS: seven-day gate replay, daily limits, cross-day route bounds, 2,000 field total, immutable save');
