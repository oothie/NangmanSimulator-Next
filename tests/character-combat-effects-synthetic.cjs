'use strict';
// Exercise the existing engine and the actual character panel with synthetic
// fixtures only: no imported saves, account IDs, or scenario editing.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const ctx=vm.createContext({console,escape:String});
ctx.window=ctx;ctx.globalThis=ctx;
for(const file of [
 'vendor/yysim/data.js','vendor/yysim/born_talent_data.js',
 'vendor/yysim/life_hedao_data.js','vendor/yysim/kongfu_data.js',
 'vendor/yysim/equip_data.js','vendor/yysim/extra_attr_data.js',
 'engine/yysim-combat-original.js'
])vm.runInContext(read(file),ctx,{filename:file});
ctx.NANGMAN_YY_KONGFU_DATA=ctx.KONGFU_DATA;
ctx.NANGMAN_YY_EQUIP_DATA=ctx.EQUIP_DATA;
assert(ctx.NangmanYYCombat.hasSourceData());

const html=read('index.html');
const start=html.indexOf('const combatModelMemo=new WeakMap();');
const end=html.indexOf('function characterCombatSubtotal(',start);
assert(start>=0&&end>start,'actual combat panel and memoized engine bridge');
const entries=html.match(/^function characterEntries\(v\)\{[^\n]+\}$/m);
assert(entries,'actual team enumeration');
vm.runInContext(entries[0]+'\n'+html.slice(start,end),ctx,{filename:'index.html:character-combat'});

const base={Level:90,Age:24,Str:100,Con:80,Dex:70,Int:60,
 BornStr:20,BornCon:20,BornDex:20,BornInt:20,StrAtk:1.5,ConHp:12,DexDodge:1.2,
 Neis:[],Taolus:[],Qings:[],JingMais:[]};
const main={...base,ID:1,
 Equips:[{ID:4009,OnlyID:100,Atk:815,Hit:920,EnExts:[{Key:'hp_back',Value:150}]}],
 Talents:[{ID:271},{ID:266},{ID:272}]};
const ally={...base,ID:2,Stand:1,Equips:[],Talents:[]};
ctx.save={MainRole:main,Roles:[ally],globalVariable:{}};
const before=JSON.stringify(ctx.save);
const mainRole={raw:main},allyRole={raw:ally};
const model=ctx.characterCombatOriginal(mainRole);
assert.equal(model.hp_back,150);
assert.equal(model.kang_debuff,.15);
assert.equal(model.cure,.2);
assert.equal(model.cure_sj,.2);

function effectCells(role){
 const result=ctx.characterCombatFinal(role);
 const section=result.match(/<section class="yy-combat-stage yy-combat-effects"[^>]*>(.*?)<\/section>/s);
 assert(section,'existing additional effects section');
 const matches=[...section[1].matchAll(/<span class="label">(.*?)<\/span><span class="value accent">(.*?)<\/span>/g)];
 assert.equal(matches.length,10,'six existing effects plus four requested stats');
 return Object.fromEntries(matches.map(m=>[m[1],m[2]]));
}
const cells=effectCells(mainRole);
assert.equal(cells['기혈 회복'],'150','flat recovery, never 15,000%');
assert.equal(cells['상태이상 저항'],'15%');
assert.equal(cells['치료 효과'],'20%');
assert.equal(cells['받는 치료 효과'],'20%');
assert.equal(cells['피해면역'],'6%','previously displayed rate still uses percentage');
const zero=effectCells(allyRole);
assert.equal(zero['기혈 회복'],'0');
for(const key of ['상태이상 저항','치료 효과','받는 치료 효과'])
 assert.equal(zero[key],'0%','independent selected character: '+key);
assert.equal(effectCells(mainRole)['기혈 회복'],'150','switching character retains actual model');
assert.equal(JSON.stringify(ctx.save),before,'save not modified');
console.log('PASS: original character model and panel: recovery 150, resistance 15%, healing 20%, received healing 20%; zero values and character switching');
