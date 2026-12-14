'use strict';
// Source-level tests of deferred loaders, navigation, and account resource models.
// All values are synthetic; no uploaded saves or network access are required.
const fs=require('node:fs'),path=require('node:path');
const index=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
function take(a,b){const i=index.indexOf(a),j=index.indexOf(b,i);if(i<0||j<0)throw Error('Missing source: '+a);return index.slice(i,j);}
async function main(){
{
 const sandbox={};
 for(const file of ['data/wiki-martial-player-ko.js','engine/wiki-martial.js','data/item-icon-manifest.js']){
  new Function('window',fs.readFileSync(path.join(__dirname,'..',file),'utf8'))(sandbox);
 }
 const data=sandbox.NANGMAN_MARTIAL_PLAYER_KO,api=sandbox.NangmanWikiMartial,rows=Object.values(data);
 const assert=(condition,message)=>{if(!condition)throw Error(message)};
 assert(rows.length===274,'original player martial count');
 assert([20520,20550,20600,21180,21240,21260].every(id=>!data[id])&&rows.every(r=>r.moves.length>0),'unconfirmed empty martial definitions excluded');
 assert(rows.filter(r=>r.kind==='외공').length===143&&rows.filter(r=>r.kind==='내공').length===78&&rows.filter(r=>r.kind==='경공').length===53,'original player martial categories');
 assert(rows.every(r=>['문파','세력','강호'].includes(r.group)&&r.clan!=='항산파'),'no NPC or unreleased school');
 assert(rows.reduce((s,r)=>s+r.moves.length,0)===1280&&rows.reduce((s,r)=>s+r.variants.length,0)===90&&rows.reduce((s,r)=>s+r.upgrades.length,0)===300,'original move and upgrade record counts');
 let icons=0,moveIcons=0;
 for(const row of rows){
  const ids=[...row.moves,...row.variants].filter(m=>m.icon!=null).map(m=>m.icon);
  assert(row.icons.every(i=>ids.includes(i)),'parent icon derived from original move');
  const icon=row.icons.find(i=>sandbox.NANGMAN_HOSTED_MARTIAL_ICONS.has(Number(i)));
  if(icon){icons++;assert(fs.existsSync(path.join(__dirname,'../icons/martial/'+icon+'.png')),'original PNG exists');}
  moveIcons+=ids.filter(i=>sandbox.NANGMAN_HOSTED_MARTIAL_ICONS.has(Number(i))).length;
  const html=api.render(row);
  assert(!html.includes('undefined')&&!html.includes('NaN')&&html.includes('초식 ('+row.moves.length+')'),'render every original player martial');
 }
 assert(icons===247&&moveIcons===1151,'original martial icon coverage');
 assert(api.searchText(data['20650']).includes('일월경천'),'move-name search');
 const sourceRecords=new Map(rows.flatMap(r=>[...r.moves,...r.variants,...r.upgrades]).map(m=>[m.id,m]));
 for(const [id,k,v] of [[20192,"weapon",0.08],[20345,"weapon",0.09],[203802,"buff_pro",[[0.25,0.075],1]],[20444,"weapon",0.1],[205802,"red_cool",[[20581,2],[20585,2]]],[211201,"buff_pro",[[0.2,0.03],1]],[213902,"buff_pro",[[0,0.05],1]],[21612,"weapon",0.02],[21622,"weapon",0.04],[21632,"weapon",0.04],[21642,"weapon",0.08],[21652,"weapon",0.08],[21662,"weapon",0.12],[21672,"weapon",0.12],[21734,"xineinum",[5,"int",3]],[218302,"buff_pro",[[0.2,0.05],1]],[22355,"ref_buff",[0.4,"int",2]],[23043,"str",20],[23055,"int",24],[23166,"int",30],[236203,"buff_pro",[[0,0.05],[1,0],[1,0]]],[249402,"buff_pro",[[0,0.05],1]]])assert(JSON.stringify(sourceRecords.get(id).fields[k])===JSON.stringify(v),'source placeholder '+id+' '+k);
 assert(api.upgradeDescription(sourceRecords.get(203602),5).includes('10%'),'linear boost description');
 assert(api.upgradeDescription(sourceRecords.get(203802),5).includes('62.5% / 100%'),'nested probability without invented target');
 assert(api.upgradeDescription(sourceRecords.get(230703),10).includes('20점')&&api.upgradeDescription(sourceRecords.get(230703),10).includes('150점'),'mixed flat attribute and gangqi upgrade');
 assert(api.upgradeDescription(sourceRecords.get(206503),10).includes('30%'),'reflection ignore');
 assert(api.upgradeDescription(sourceRecords.get(243903),10).includes('5%')&&api.upgradeDescription(sourceRecords.get(243903),10).includes('10%'),'counter probability and damage');
 assert(api.upgradeDescription(sourceRecords.get(205802),5).includes('2회의 휴식'),'shared cooldown in sentence');
 assert(api.upgradeValues(sourceRecords.get(205802),5,new Map()).some(([k,v])=>v.includes('#20581 2턴')&&v.includes('#20585 2턴')),'explicit cooldown targets separately');
 assert(api.render(data['20190'],{attrs:{str:200,dex:200,con:200,int:200}}).includes('8%'),'weapon coefficient restored');
 const input={str:200,dex:200,con:200,int:200};
 let skillCount=0,skillParents=0;
 for(const row of rows){
  if(api.skillInputs(row).length)skillParents++;
  for(const m of [...row.moves,...row.variants,...row.upgrades])for(const [key,v] of Object.entries(m.fields)){
   if(!api.skillLinked(key,v))continue;skillCount++;
   for(const level of [0,100,200,300,320]){
    const x=v[0]*(1+(v[2]-1)*level/320),want=x<-1||x>1?Math.floor(x+0.000001):x;
    assert(api.skillCalc(key,v,{['skill'+v[1]]:level})===want,'source skill formula '+m.id);
   }
  }
 }
 assert(skillCount===76&&skillParents===61,'skill links across player martial list');
 let conditionCount=0;for(const row of rows)for(const m of [...row.moves,...row.variants]){const id=api.sourceStatusReference(m);if(id!=null){conditionCount++;assert(id===m.fields.req2[1],'exact original condition reference');}}
 assert(conditionCount===36,'condition references count');
 assert(api.sourceStatusReference({id:40915,fields:{req2:[45,1740,5]}})===null,'mismatched source tuple rejected');

 const extraConditionRefs=[[20204,13,294],[20385,12,241],[20514,13,831],[20595,13,452],[20675,12,1016],[21127,12,340],[21195,13,370],[21235,12,336],[21707,12,539],[21755,12,3351],[21756,12,3346],[21758,12,3347],[21759,12,3346],[22267,12,869],[22286,12,350],[22296,12,417],[24945,12,4011],[30155,48,2334],[40945,12,3040],[40947,12,3040]];
 for(const [id,code,buff] of extraConditionRefs){
  const m=sourceRecords.get(id);
  assert(api.sourceStatusReference(m)===buff&&JSON.stringify(m.fields.req2)===JSON.stringify([code,buff]),'exact 2-part condition '+id);
  assert(api.sourceStatusReference({...m,fields:{...m.fields,req2:[code,buff+1]}})===null,'altered condition rejected '+id);
 }
 assert(api.sourceStatusReference(sourceRecords.get(20406))===null,'conflicting code 50 condition not mapped');
 const explicitHealth=[[20354,40],[20355,40],[20575,50],[20585,50],[20643,80],[20644,60],[20645,30],[21685,60],[22196,50],[22205,50],[22315,40],[22364,40],[24334,40],[54185,30,'이하'],[54945,40]];
 for(const [id,pct,relation='미만'] of explicitHealth){
  const m=sourceRecords.get(id),expected='기혈 '+pct+'% '+relation+' (설명 기준)';
  assert(api.sourceHealthCondition(m)===expected&&api.render({kind:'내공',moves:[m]},{attrs:input}).includes(expected),'explicit original health threshold '+id);
  assert(!api.sourceHealthCondition({...m,fields:{...m.fields,req2:[1,0.01]}}),'changed threshold rejected '+id);
 }
 for(const id of [21764,22115,22233,22293,22354,22546,23345,23435,23445])assert(!api.sourceHealthCondition(sourceRecords.get(id)),'ambiguous health condition not inferred '+id);
 assert(rows.flatMap(r=>[...r.moves,...r.variants]).filter(m=>api.sourceHealthCondition(m)).length===19,'all explicit health conditions');

 const conditionHtml=api.render(data['20560'],{buffLookup:id=>({key:'buff:'+id,name:'상태 '+id})});
 assert(conditionHtml.includes('발동 조건 관련 상태효과</small>')&&conditionHtml.includes('data-wiki-link="buff:2090"'),'conditional card shown independently');

 assert(api.skillCalc('buff',[1,305,40],input)===null&&api.skillCalc('req2',[1,305,40],input)===null,'do not confuse buff/condition tuples');
 assert(api.skillCalc('parry',[1,306,32],{skill306:320})===32&&api.skillCalc('parry',[1,306,32],{skill306:0})===1,'skill calculator endpoints');
 assert(api.render(data['20090'],{attrs:{...input,skill306:320}}).includes('막기가 32점 증가'),'skill linked desc');
 assert(api.render(data['20090'],{attrs:{...input,skill306:0}}).includes('도학 0 기준'),'skill linked zero');

 let moveLinks=0;for(const row of rows){const names=new Map([...row.moves,...row.variants].map(m=>[String(m.id),m.name]));for(const m of [...row.moves,...row.variants]){const ref=api.sourceMoveReference(m,names);if(ref){moveLinks++;assert(m.fields.req1[0]===1&&ref===names.get(String(m.fields.req1[1])),'exact local move reference');}}}
 assert(moveLinks===64,'source move reference count');

 const relatedMoves=[[20466,3,22221],[20469,3,22221],[20486,3,22051],[20632,3,20631],[20666,3,22281],[22206,3,20565],[22229,3,20461],[22226,3,20461],[24376,3,20664],[22365,31,22364]];
 for(const [id,code,target] of relatedMoves){
  const m=sourceRecords.get(id);
  assert(api.sourceRelatedMoveReference(m)===target&&JSON.stringify(m.fields.req2)===JSON.stringify([code,target]),'related move original tuple '+id);
  assert(api.sourceRelatedMoveReference({...m,fields:{...m.fields,req2:[code,target+1]}})===null,'changed related move rejected '+id);
  assert(sourceRecords.has(target),'original target exists '+target);
  const html=api.render({kind:'내공',moves:[m]},{moveLookup:n=>n===target?{key:'martial:target',parent:'연관 무학',name:sourceRecords.get(n).name}:null});
  assert(html.includes('data-wiki-link="martial:target"')&&html.includes(sourceRecords.get(target).name),'related move markup '+id);
  assert(!api.render({kind:'내공',moves:[m]}).includes('원본 조건 관련 초식'),'missing related target omitted '+id);
 }
 assert(rows.flatMap(r=>[...r.moves,...r.variants]).filter(m=>api.sourceRelatedMoveReference(m)!=null).length===10,'ten exact related moves');
 for(const [id,code,value,label] of [[22334,998,0.5,'제어 효과 저항 설정'],[24355,2,0.1,'기절 저항 설정'],[24395,998,0.1,'제어 효과 저항 설정'],[24414,2,0.08,'기절 저항 설정'],[26625,2,0.15,'기절 저항 설정']]){
  const m=sourceRecords.get(id),expected=[label,value*100+'%'];
  assert(JSON.stringify(m.fields.kang_type)===JSON.stringify([code,value]),'resistance source tuple '+id);
  assert(JSON.stringify(api.sourceResistance(m))===JSON.stringify(expected),'resistance value '+id);
  assert(api.render({kind:'내공',moves:[m]}).includes('<span>'+label+'</span><b>'+expected[1]+'</b>'),'resistance markup '+id);
  assert(api.sourceResistance({...m,fields:{...m.fields,kang_type:[code,value+0.01]}})===null,'changed resistance tuple rejected '+id);
 }
 assert(api.sourceResistance(sourceRecords.get(22095))===null,'unconfirmed poison resistance not inferred');
 assert(rows.flatMap(r=>[...r.moves,...r.variants]).filter(m=>api.sourceResistance(m)).length===5,'five exact resistance fields');
 const allMoves=rows.flatMap(r=>[...r.moves,...r.variants]);
 assert(allMoves.filter(m=>api.sourceRoundEffect(m)).length===6,'six source-confirmed round descriptions');
 assert(allMoves.filter(m=>api.sourceInvalidEffect(m)).length===4,'four source-confirmed resistance descriptions');
 for(const id of [22255,22257]){
  const m=sourceRecords.get(id),html=api.render({kind:'내공',moves:[m]});
  assert(html.includes('회차별 공격력 증가')&&html.includes('매 턴 50점')&&!html.includes('최대 1000'),'round increase uses exact related description without inferred cap '+id);
  assert(api.sourceRoundEffect({...m,fields:{...m.fields,round_inf:[1,'atk',51,1000]}})===null,'changed round tuple rejected '+id);
 }
 for(const id of [22375,23224,23234,53067]){
  const m=sourceRecords.get(id);
  assert(api.render({kind:'내공',moves:[m]}).includes('정확한 적용 수치 미확인'),'uncertain round units not fabricated '+id);
 }
 for(const id of [23244,23424,23434,23444]){
  const m=sourceRecords.get(id);
  assert(api.render({kind:'내공',moves:[m]}).includes('정확한 적용 수치 미확인'),'resistance units not fabricated '+id);
  assert(api.sourceInvalidEffect({...m,fields:{...m.fields,buff_invalid:[4,-1]}})===null,'changed resistance tuple rejected '+id);
 }
 for(const id of [21482,23033])assert(api.sourceRoundEffect(sourceRecords.get(id))===null,'unconfirmed round semantics '+id);
 for(const id of [22081,22095])assert(api.sourceInvalidEffect(sourceRecords.get(id))===null,'ambiguous resistance semantics '+id);
 const lifesteal=rows.flatMap(r=>[...r.moves,...r.variants]).filter(m=>m.fields.blood!=null);
 assert(lifesteal.length===8,'all source blood fields');
 for(const m of lifesteal){
  const html=api.render({kind:'내공',moves:[m]},{attrs:input});
  if(m.id===21834)assert(html.includes('처단 관련 설정')&&html.includes('특수 판정')&&!html.includes('-100%')&&!html.includes('<span>흡혈</span>'),'execution sentinel not negative lifesteal');
  else assert(html.includes('<span>흡혈</span>')&&!html.includes('<span>기혈 비율</span>'),'source lifesteal label '+m.id);
 }
 const reverseMeridian=sourceRecords.get(22074);
 assert(reverseMeridian.fields.mp_back===1&&reverseMeridian.fields.buff_pro==null,'original misplaced placeholder');
 assert(api.render({kind:'내공',moves:[reverseMeridian]}).includes('집기 속도가 일반 동급 내공보다 1점 높습니다.'),'source mp_back placeholder restored');
 const changedMeridian={...reverseMeridian,fields:{mp_back:2}};
 assert(api.render({kind:'내공',moves:[changedMeridian]}).includes('수치 미확인'),'changed tuple not silently interpreted');



 assert(api.render(data['20020'],{attrs:input}).includes('<span>연결 초식</span><b>허중유실</b>'),'linked original move rendered');
 assert(!api.sourceMoveReference({id:1,fields:{req1:[9,0]}},new Map([['0','unconfirmed']])),'no unsupported condition mapping');
 const flatHit=api.render({kind:'외공',moves:[sourceRecords.get(21841)]},{attrs:input});
 assert(flatHit.includes('<span>명중</span><b>1500</b>')&&!flatHit.includes('0.15%'),'exact special flat accuracy');
 for(const [id,expected] of [[20397,'69.333333%'],[21753,'88.4%'],[21754,'87.2%']]){
  const m=sourceRecords.get(id),html=api.render({kind:'외공',moves:[m]},{attrs:input});
  assert(html.includes(expected+' 확률로')&&html.includes('발동 확률 설정')&&!html.includes('<span>방어력</span>'),'overloaded probability field '+id);
 }
 for(const [id,pct] of [[20224,30],[23313,30],[23323,30],[23333,35]]){
  const html=api.render({kind:'내공',moves:[sourceRecords.get(id)]},{attrs:input});
  assert(html.includes(pct+'% 미만')&&html.includes('기혈 '+pct+'% 미만'),'exact health threshold '+id);
 }
 for(const id of [21454,21455,21463]){
  const m=sourceRecords.get(id),html=api.render({kind:'외공',moves:[m]},{attrs:input});
  assert(html.includes('1회')&&!html.includes('조건에 따른 수치회'),'cooldown placeholder '+id);
 }


 new Function('window',fs.readFileSync(path.join(__dirname,'../data/wiki-inner-energy-ko.js'),'utf8'))(sandbox);
 const inner=Object.values(sandbox.NANGMAN_INNER_ENERGY_KO);
 assert(inner.length===53&&new Set(inner.map(r=>r.icon)).size===34,'original inner effect and sprite counts');
 const projection=JSON.stringify(inner.map(r=>[r.id,r.parent,r.n,r.icon,r.round,r.target,r.stack,r.effects,r.pro,r.enter]));
 let h=2166136261;for(let i=0;i<projection.length;i++)h=Math.imul(h^projection.charCodeAt(i),16777619)>>>0;
 assert(h.toString(16)==='ab5c0a15','exact original inner effect projection');
 for(const r of inner){
  assert(sandbox.NANGMAN_HOSTED_BUFF_ICONS.has(Number(r.icon.slice(10)))&&fs.existsSync(path.join(__dirname,'../icons/buff/'+r.icon+'.png')),'exact original inner sprite');
  const html=api.innerMarkup(r);
  assert(!/undefined|NaN/.test(html),'render every inner effect');
 }
 assert(api.innerCalc([-5,'neij',2],1000)===-8&&api.innerCalc([0.3,'neij',2],1000)===0.48,'source inner curve');
 assert(api.attrCalc([56,'str',3],{str:200})===138,'source 2.2/400 formula and floor');
 assert(api.attrCalc([56,'str',3],{str:400})===179,'custom strength changes damage');
 assert(api.attrCalc([0.2,'dex',2],{dex:400})===0.42000000000000004,'source decimal retained');
 assert(api.attrCalc([-100,'int',2],{int:200})===-174&&api.attrCalc([1,'con',45],{con:0})===1,'negative floor and zero valid');
 assert(api.attrCalc([1,123,2],{str:200})===null,'unknown numeric skill not treated as attribute');
 const calc=api.render(data['20010'],{attrs:{str:400,dex:200,con:200,int:200}});
 assert(calc.includes('179점의 피해')&&calc.includes('179 (팔힘 400 기준)'),'live stat in original description and effect');
 assert(api.innerDetails(sandbox.NANGMAN_INNER_ENERGY_KO[122220],2000).join(' ').includes('내경 2000: -2%'),'custom inner energy');
 assert(api.innerDetails(sandbox.NANGMAN_INNER_ENERGY_KO[122220],0).join(' ').includes('내경 0: -1%'),'zero inner energy');

 assert(api.innerDetails(sandbox.NANGMAN_INNER_ENERGY_KO[122220]).join(' ').includes('-1.6%'),'Ihwa mana damage scaling');
 const innerIntegration=new Function('window','take',`let wikiSource={buff:[{id:122220,n:'별도 상태'}]},wikiFallbackSource=null,wikiRowsMemo=null;const equalWikiRefs=(a,b)=>!!a&&a.length===b.length&&a.every((x,i)=>x===b[i]),wikiValidBuffName=()=>true;`+
 take('function wikiRows(','function wikiKoMap(')+take('const wikiCatalogueIndexes=','function wikiFilterRows(')+`
 const src=wikiRows(),idx=wikiCatalogueIndex(src),r=idx.byKey.get('inner:122220');
 if(!r||r.cat!=='buff'||r.source!=='inner'||idx.buffs.get('122220')===r||idx.buffs.get('122220').obj.n!=='별도 상태')throw Error('separate inner namespace and status category');
 if(src.filter(r=>r.source==='inner').length!==53)throw Error('all source inner rows');
 const prev=src;delete window.NANGMAN_INNER_ENERGY_KO;
 if(wikiRows()===prev||wikiRows().some(r=>r.source==='inner'))throw Error('inner catalogue cache invalidation');
 `);
 innerIntegration({...sandbox},take);

 assert(api.kindLabel('외공')==='무공'&&api.render(data['20650']).includes('<b>무공</b>')&&api.searchText(data['20650']).includes('무공'),'martial Korean display label');
 const linkHtml=api.render(data['20650'],{buffLookup:id=>id===2316?{key:'buff:2316',name:'효과',description:'효과 설명',effect:'수치 20%',icon:'<img src="original.png">'}:null});
 assert(linkHtml.includes('wiki-effect-head')&&linkHtml.includes('wiki-linked-desc')&&linkHtml.includes('효과 설명')&&linkHtml.includes('수치 20%'),'linked effect description below button');

 const known=id=>[207,217,241,2886,4010,4011].includes(id)?{key:'buff:'+id,name:'검증 효과'}:null;
 assert(JSON.stringify(api.refs([207,999999,217],known))==='[207,217]','known move buffs survive unavailable sibling');
 assert(JSON.stringify(api.refs([2886,1,0],known,true))==='[2886]','single upgrade tuple links only its buff ID');
 assert(JSON.stringify(api.refs([[217,1,0],[241,1,0]],known,true))==='[217,241]','multiple upgrade tuples');
 assert(JSON.stringify(api.refs([[4010,1,0],4011],known,true))==='[4010,4011]','mixed upgrade tuple and scalar');
 assert(JSON.stringify(api.refs([[217,1,0],[217,1,0]],known,true))==='[217]','duplicate upgrade effect deduplication');
 assert(api.refs([999999,1,0],known,true).length===0,'unavailable upgrade ID not invented');
 const cooldownRows=rows.flatMap(r=>[...r.moves,...r.variants].filter(m=>Array.isArray(m.fields.red_cool)).map(m=>({r,m})));
 assert(cooldownRows.length===22,'source cooldown tuple coverage');
 for(const {r,m} of cooldownRows){
  const [id,n]=m.fields.red_cool,target=[...r.moves,...r.variants].find(x=>x.id===id);
  assert(id===0||target,'original cooldown target within martial');
  const html=api.render(r);
  assert(html.includes((target?target.name:'대상 미지정')+' · '+n+'턴 감소'),'source cooldown target and turns');
  assert(!html.includes('기본 '+id+'턴 · 포인트당 '+n+'턴'),'cooldown ID not displayed as duration');
 }
 const sourceUpgrade=rows.find(r=>r.upgrades.some(u=>Array.isArray(u.buff)&&u.buff[0]===2886));
 assert(api.render(sourceUpgrade,{buffLookup:known}).includes('data-wiki-link="buff:2886"'),'actual source upgrade tuple appears in rendered link');
 const sourceLinksTest=new Function('window','rows',take('const wikiCatalogueIndexes=','function wikiFilterRows(')+take('const wikiStatusReverseMemo=','function wikiCategoryLabel(')+`
 const mr=rows.map(obj=>({obj,id:String(obj.id),cat:'martial',source:'martial',key:'martial:'+obj.id}));
 const ids=new Set();
 for(const r of rows){for(const m of [...r.moves,...r.variants]){const raw=m.fields.buff;if(Array.isArray(raw))raw.forEach(x=>ids.add(x));else if(Number.isInteger(raw))ids.add(raw);}
 for(const u of r.upgrades){const raw=u.buff;if(Number.isInteger(raw))ids.add(raw);else if(Array.isArray(raw)){if(raw.length===3&&raw.every(Number.isInteger))ids.add(raw[0]);else raw.forEach(x=>ids.add(Array.isArray(x)?x[0]:x));}}}
 for(const r of rows)for(const m of [...r.moves,...r.variants]){const id=window.NangmanWikiMartial.sourceStatusReference(m);if(id!=null)ids.add(id);}
 const br=[...ids].filter(Number.isInteger).map(id=>({id:String(id),cat:'buff',source:'buff',key:'buff:'+id,obj:{n:'검증 '+id}}));
 const src=[...mr,...br],idx=wikiCatalogueIndex(src),before=window.NangmanWikiMartial;delete window.NangmanWikiMartial;
 if(wikiSourceMartialLinks(idx).forward.size)throw Error('unloaded renderer should not derive links');
 window.NangmanWikiMartial=before;const links=wikiSourceMartialLinks(idx);
 let pairs=0;for(const r of mr)for(const id of links.forward.get(r.id)||[]){const b=idx.buffs.get(id);if(!wikiMartialStatusRows(r,src).includes(b)||!wikiMartialStatusRows(b,src).includes(r))throw Error('source forward/reverse parity');pairs++;}
 if(pairs<400||links.forward.size<150||links.reverse.size<200)throw Error('source move/upgrade coverage');
 if(wikiSourceMartialLinks(idx)!==links)throw Error('cached relationship index');
 let conditionPairs=0;
 for(const [id,items] of links.conditionReverse)for(const {row,move} of items){
  if(!wikiConditionStatusRows(row,src).includes(idx.buffs.get(id))||!wikiConditionStatusRows(idx.buffs.get(id),src).some(x=>x.row===row&&x.move===move))throw Error('condition parity');
  conditionPairs++;
 }
 if(conditionPairs!==36)throw Error('condition index count '+conditionPairs);
 let relatedPairs=0;
 for(const [id,entries] of links.moveForward)for(const e of entries){
  if(String(e.row.id)!==id||idx.moves.get(String(e.targetMove.id))?.row!==e.target||!links.moveReverse.get(String(e.target.id))?.includes(e))throw Error('related move forward/reverse parity');
  relatedPairs++;
 }
 if(relatedPairs!==10)throw Error('related move index count '+relatedPairs);
 const onlyOne=wikiCatalogueIndex(mr.filter(r=>String(r.id)==='20460'));
 if(wikiSourceMartialLinks(onlyOne).moveForward.size)throw Error('missing cross-martial target must not link');

 const noTarget=wikiCatalogueIndex(mr);if(wikiSourceMartialLinks(noTarget).forward.size||wikiSourceMartialLinks(noTarget).conditionForward.size)throw Error('missing target must not create link');
 const mixed=br.find(b=>b.id==='4011'),parent=mr.find(r=>r.obj.upgrades.some(u=>Array.isArray(u.buff)&&u.buff.some(v=>v===4011)));
 if(!mixed||!parent||!wikiMartialStatusRows(mixed,src).includes(parent))throw Error('mixed upgrade reverse link');
 return {pairs,parents:links.forward.size,buffs:links.reverse.size};`);
 const sourceLinkCounts=sourceLinksTest({...sandbox},rows);
 console.log('PASS original move/upgrade bidirectional links',JSON.stringify(sourceLinkCounts));


 const fuxi=api.render(data['20650'],{buffLookup:id=>id===2316?{key:'buff:2316',name:'연결 상태'}:null});
 assert(fuxi.includes('회피파기')&&fuxi.includes('20%')&&fuxi.includes('방어 관통')&&fuxi.includes('1280 × [1 + (3−1)')&&fuxi.includes('data-wiki-link="buff:2316"'),'source Fuxi moves and exact buffs');
 new Function('window','take',`let wikiSource={martial:[{id:999999,n:'NPC 전용'}]},wikiFallbackSource=null,wikiRowsMemo=null;
 const equalWikiRefs=(a,b)=>!!a&&a.length===b.length&&a.every((x,i)=>x===b[i]),wikiValidBuffName=()=>true;
 `+take('function wikiRows(','function wikiKoMap(')+`
 const rows=wikiRows().filter(r=>r.source==='martial');
 if(rows.length!==274||rows.some(r=>r.id==='999999'))throw Error('player-only catalogue enforcement');
 delete window.NANGMAN_MARTIAL_PLAYER_KO;
 if(wikiRows().some(r=>r.source==='martial'))throw Error('must not fall back to NPC source during loading');
 `)({...sandbox},take);
 assert(index.includes('wikiMartialInfo(selected,ko,src)')&&index.includes("NangmanWikiMartial?.searchText(x.obj)")&&index.includes("x.source==='martial'?[]:[String(x.id)]"),'integrated wiki renderer, search and no guessed icon');
 console.log('PASS Korean player-only martial list, all move/upgrade cards, exact original icon paths and source effects');
}

const feature=take('const featureScripts=','function equalWikiRefs');
await new Function('return (async()=>{'+
"const window={},requests=[],pending=[],document={createElement:()=>({remove(){}}),head:{append(script){requests.push(script.src);pending.push(script)}}};"+feature+
"const assert=(x,m)=>{if(!x)throw Error(m)};const tick=()=>new Promise(r=>setTimeout(r,0));let redraw=0;const refresh=()=>redraw++;"+
"assert(requests.length===0,'no eager requests');const state=ensureFeatureScripts('drop',refresh);assert(state===ensureFeatureScripts('drop',refresh),'deduplicated in-flight group');"+
"for(const [path,name] of featureScripts.drop){const script=pending.shift();assert(script?.src===path,'dependency order');window[name]={};script.onload();await tick();}"+
"assert(state.status==='ready'&&redraw===1&&requests.length===5,'drop dependencies');ensureFeatureScripts('drop',refresh);await tick();assert(requests.length===5,'no repeated loads');"+
"const quest=ensureFeatureScripts('quest',refresh);pending.shift().onerror();await tick();assert(quest.status==='error','failed load');featureLoads.delete('quest');const retry=ensureFeatureScripts('quest',refresh);window.NangmanQuest={};pending.shift().onload();await tick();assert(retry.status==='ready','retry');"+
"})()")();
console.log('PASS deferred dependency order, deduplication, failure and retry');
const rawKungfu=fs.readFileSync(path.join(__dirname,'../vendor/yysim/kongfu_data.js'),'utf8'),rawEquip=fs.readFileSync(path.join(__dirname,'../vendor/yysim/equip_data.js'),'utf8');
await new Function('rawKungfu','rawEquip','return (async()=>{'+
`const window={KONGFU_DATA:{local:true},EQUIP_DATA:{local:true}},requests=[],resolvers=[],fetch=(path)=>{requests.push(path);return new Promise(r=>resolvers.push(r))},document={createElement(){throw Error('reference script execution forbidden')}};`+
feature+
`if(requests.length||window.NANGMAN_YY_KONGFU_DATA||window.NANGMAN_YY_EQUIP_DATA)throw Error('eager reference load');
const a=loadFeatureScript(...featureScripts.wikiEquip[0]),b=loadFeatureScript(...featureScripts.combat[1]);if(a!==b||requests.length!==1)throw Error('shared reference request');
resolvers.shift()({ok:true,text:async()=>rawEquip});await a;
if(!window.NANGMAN_YY_EQUIP_DATA.equipment||!window.EQUIP_DATA.local)throw Error('equipment alias isolation');
const k=loadFeatureScript(...featureScripts.combat[0]);resolvers.shift()({ok:true,text:async()=>rawKungfu});await k;
if(!window.NANGMAN_YY_KONGFU_DATA.taolu||!window.KONGFU_DATA.local)throw Error('kungfu alias isolation');
for(const invalid of ['var KONGFU_DATA = {};','var KONGFU_DATA = {"nei":{},"taolu":{}};alert(1);','var EQUIP_DATA = {"equipment":{}};']){let rejected=false;try{parseFeatureReference(invalid,'KONGFU_DATA')}catch(e){rejected=true}if(!rejected)throw Error('invalid reference accepted');}
delete window.NANGMAN_YY_EQUIP_DATA;featureScriptPromises.delete(featureScripts.wikiEquip[0][0]);
const failed=loadFeatureScript(...featureScripts.wikiEquip[0]);resolvers.shift()({ok:false});let rejected=false;try{await failed}catch(e){rejected=true}if(!rejected)throw Error('network failure accepted');
const retry=loadFeatureScript(...featureScripts.wikiEquip[0]);resolvers.shift()({ok:true,text:async()=>rawEquip});await retry;
if(!window.NANGMAN_YY_EQUIP_DATA.equipment||!window.EQUIP_DATA.local)throw Error('retry alias isolation');})()`)(rawKungfu,rawEquip);
console.log('PASS deferred original reference data, shared fetch, safe parsing and retry');
await new Function('return (async()=>{'+
`const window={},requests=[],pending=[],document={createElement:()=>({remove(){}}),head:{append(script){requests.push(script.src);pending.push(script)}}};`+feature+
`const state=ensureFeatureScripts('referenceNames',()=>{});if(pending.length!==6)throw Error('independent tables serialized');
const failed=pending.shift();failed.onerror();await Promise.resolve();if(state.status!=='loading')throw Error('premature retry state');
for(const script of pending.splice(0)){const entry=featureScripts.referenceNames.find(x=>x[0]===script.src);window[entry[1]]={};script.onload();}
await new Promise(r=>setTimeout(r,0));if(state.status!=='error')throw Error('missing error state');
featureLoads.delete('referenceNames');const retry=ensureFeatureScripts('referenceNames',()=>{});if(pending.length!==1||pending[0].src!==failed.src)throw Error('retry reloaded good references');
window[featureScripts.referenceNames[0][1]]={};pending.shift().onload();await new Promise(r=>setTimeout(r,0));
if(retry.status!=='ready'||requests.length!==7)throw Error('retry not ready');})()`)();
console.log('PASS independent reference parallel loading and isolated retries');


new Function(
"let v='wash',equipDetail=null,equipTab='find',equipPrevious='auto',equipPreviousView='drop',equipmentLastOriginalTab='auto',equipmentReturnScroll=250,renders=0,save={},dropSelectedMode='purple',purpleNativeView=null;"+
"const tabs=[['wash'],['equip'],['drop'],['account']],window={scrollY:150,scrollTo(_,y){this.scrollY=y},addEventListener(){}},location={hash:'#wash'},history={pushState(_,__,hash){location.hash=hash},replaceState(_,__,hash){location.hash=hash}},render=()=>renders++,requestAnimationFrame=f=>f();"+
take('const viewScrollPositions=','function sendEquipmentFocus')+
"const assert=(c,m)=>{if(!c)throw Error(m)};navigateMainView('wash');assert(renders===0,'same tab');navigateMainView('account');assert(v==='account'&&renders===1&&window.scrollY===0,'navigate');syncMainHash();assert(renders===1,'no duplicate');location.hash='#wash';syncMainHash();assert(v==='wash'&&renders===2&&window.scrollY===150,'history scroll');v='equip';equipDetail={};location.hash='#equip-detail';navigateMainView('drop');assert(!equipDetail&&v==='drop'&&window.scrollY===250,'detail exit');"
)();
console.log('PASS navigation, history, scroll restoration and detail exit');
new Function(
`let save={},v='equip',equipDetail={},equipPrevious='auto',equipPreviousView='drop',equipmentLastOriginalTab='auto',equipmentReturnScroll=250,equipTab='find',dropSelectedMode='purple',restored=0,scrolls=[],queue=[];
const tabs=[['equip'],['drop'],['account']],window={scrollY:100,scrollTo(_,y){scrolls.push(y)},addEventListener(){}},location={hash:'#equip-detail'},history={pushState(_,__,hash){location.hash=hash},replaceState(_,__,hash){location.hash=hash}},render=()=>{},requestAnimationFrame=f=>queue.push(f),purpleNativeView={restoreListPosition(){restored++;return true}},nativeEquipmentView=null;`+
take('const viewScrollPositions=','function sendEquipmentFocus')+
`navigateMainView('drop');queue.shift()();if(restored!==1||scrolls.length)throw Error('browser history did not restore purple route');
navigateMainView('account');save={};viewScrollEpoch++;viewScrollPositions.clear();queue.shift()();if(scrolls.length)throw Error('old save scroll applied');
navigateMainView('drop');navigateMainView('account');navigateMainView('drop');while(queue.length)queue.shift()();if(scrolls.length!==1)throw Error('stale round-trip scroll applied');`)();
console.log('PASS purple history route restoration and stale main-view scroll guards');

new Function(
`const counts={legacy:0,drop:0,tiger:0,equip:0,wash:0,store:0},nodes={paper:{pressed:null,classList:{toggle(){}},setAttribute(k,v){this.pressed=v}},ink:{pressed:null,classList:{toggle(){}},setAttribute(k,v){this.pressed=v}}};
const document={documentElement:{dataset:{theme:'paper'}}},$=id=>nodes[id],equipmentFrames=new Map([['one',{}]]),sendThemeToEquipment=()=>counts.legacy++,sendThemeToDrop=()=>counts.drop++,applyTigerState=()=>counts.tiger++,nativeEquipmentView={apply(){counts.equip++}},nativeEquipmentVisible=true,save={},showNativeEquipmentError=e=>{throw e},manualWashVisible=true,updateManualWash=()=>counts.wash++,localStorage={setItem(){counts.store++}};`+
take('let appliedTheme=null;',"$('paper').onclick=()=>theme('paper')")+
`theme('paper');theme('paper');theme('invalid');if(Object.values(counts).some(n=>n!==1)||nodes.paper.pressed!=='true'||nodes.ink.pressed!=='false')throw Error('duplicate or invalid theme propagation');
theme('ink');theme('ink');if(Object.values(counts).some(n=>n!==2)||document.documentElement.dataset.theme!=='ink'||nodes.ink.pressed!=='true'||nodes.paper.pressed!=='false')throw Error('theme change or accessibility');`)();
console.log('PASS repeated theme selection skips engine work and preserves accessibility');
new Function(
`let questPage=3,v='quest',renders=0,change;const media={matches:false,addEventListener(k,fn){change=fn}},window={matchMedia(){return media}},render=()=>renders++;`+
take('const questCompactMedia=','function others(){')+
`if(questPageSize()!==100||questResizePage(3,100,100)!==3)throw Error('desktop page anchor');media.matches=true;change();if(questPage!==3||questPageSize()!==100||renders!==0)throw Error('mobile page anchor');media.matches=false;change();if(questPage!==3||questPageSize()!==100||renders!==0)throw Error('desktop return');v='home';media.matches=true;change();if(questPage!==3||renders!==0)throw Error('off-tab render');`)();
console.log('PASS compact quest pagination and viewport anchor retention');


new Function(
"let accountMapPage=1,accountMapSearch='',accountLootFilter='all';const escape=String,accountPager=()=>'',accountProgressBar=()=>'',name=id=>'지역'+id,rows=[{mapId:'1',kind:'stump',treeFlag:'s',objectId:'3',depotKey:'d',x:4,y:5},{mapId:'1',kind:'chest',depotKey:'c',objectId:'4',x:6,y:7}],window={NangmanMapLoot60014:rows};"+
take('const accountMapMemo=','function accountPager(')+
"const root={globalVariable:{s:1},EncryptDepots:{c:{Depots:{x:1}}}};const model=accountMapModel(root,rows,name);"+
"const assert=(c,m)=>{if(!c)throw Error(m)};assert(model.stumpDone===1&&model.chestDone===0&&model.partial===1,'state');assert(accountMapModel(root,rows,name)===model,'cache');const html=yyAccountMappedLootView(root,name);assert(html.includes('data-map-detail=\\\"1\\\"')&&!html.includes('<table'),'lazy summary');const detail=accountMapDetail(model.byMap.get('1'));assert(detail.includes('(4, 5)')&&detail.includes('일부 수령'),'details');assert(accountMapModel({globalVariable:{}},rows,name).stumpDone===0,'new save');"
)();
console.log('PASS map resource state, lazy details and save isolation');
new Function(
"let calls=0,save={MainRole:{ID:1},Roles:[]};const characterEntries=x=>x,role={raw:save.MainRole},engine={hasSourceData:()=>true,formationBonus:()=>0,compute:()=>{calls++;return {atk:1,hp:2,def:3,hit:4,dodge:5,parry:6,speed:7}}},window={NangmanYYCombat:engine};"+
take('const combatModelMemo=','// Player-facing labels')+
"const assert=(c,m)=>{if(!c)throw Error(m)};const first=characterCombatOriginal(role);assert(characterCombatOriginal(role)===first&&calls===1,'memo hit');save={MainRole:{ID:1},Roles:[]};assert(characterCombatOriginal(role)!==first&&calls===2,'new save');window.NANGMAN_YY_EQUIP_DATA={};characterCombatOriginal(role);assert(calls===3,'data change invalidates');"
)();
console.log('PASS combat computation cache and dependency invalidation');
new Function(take('function normalizeSaveRoot(','function queueSaveCache(')+
`const root={MainRole:{ID:123}},assert=(c,m)=>{if(!c)throw Error(m)};
for(const input of [root,{data:root},{save:root},[{meta:true},root],{data:[{},root]},{data:{save:[{},root]}},[{data:{save:{data:root}}}],{save:[[root]]}])assert(normalizeSaveRoot(input)===root,'valid wrapped save');
for(const input of [null,{},[],{MainRole:{}},{MainRole:[]},{account:root},{data:[{account:root}]}]){let failed=false;try{normalizeSaveRoot(input)}catch{failed=true}assert(failed,'invalid JSON rejected');}`)();
console.log('PASS shared save normalization and invalid JSON rejection');
new Function(
`let save={},filename='old',roles=[{}],selected=2,questModelMemo={},questIndexMemo={},questPage=5,questFocusedId='old',questSearch='old',accountMapPage=6,accountGrowthPage=3,accountMapSearch='old',filter='old',characterFilter='old',characterPickerSave={},equipDetail={},equipmentLastOriginalTab='old',marketStrategyResults={},marketSimActions=[1],marketSimStep=5,marketAutoStep=6,marketListPage=7,dropSaveVersion=4,v='equip',characterSearchComposing=true,characterRenderDeferred=true,questIme=true,questRenderDeferred=true,washSearchComposing=true,washRenderDeferred=true,accountJianghuLists={},equipmentReturnScroll=400;
const viewScrollPositions=new Map([['quest',100]]);let viewScrollEpoch=0;const calls=[],events=[],location={hash:'#equip-detail',origin:'https://example.invalid'},history={replaceState(a,b,hash){location.hash=hash}},window={dispatchEvent(e){events.push(e.detail)}},$=()=>null;
class CustomEvent{constructor(type,options){this.detail=options.detail}}
const invalidateWashLink=()=>calls.push('wash'),releaseManualWash=()=>calls.push('manual'),broadcastEquipmentSave=()=>calls.push('equipment'),clearEquipmentSessions=()=>calls.push('clearEquipment'),stopMarketStrategy=()=>calls.push('market'),clearNativeDropViews=()=>calls.push('drop'),releaseDungeonNativeView=()=>calls.push('dungeon'),releasePurpleView=()=>calls.push('purple'),applyTigerState=()=>calls.push('tiger');`+
take('function replaceCommonSave(','async function clearHomeSave(')+
`const next={MainRole:{ID:1}},nextRoles=[{id:1}];replaceCommonSave(next,'next',nextRoles);
if(save!==next||roles!==nextRoles||filename!=='next'||selected||questModelMemo||questIndexMemo||questPage!==1||questFocusedId||questSearch||accountMapPage!==1||accountGrowthPage!==1||accountMapSearch||filter||characterFilter||characterPickerSave||equipDetail||equipmentLastOriginalTab||marketStrategyResults||marketSimActions.length||marketSimStep||marketAutoStep||marketListPage!==1||characterSearchComposing||characterRenderDeferred||questIme||questRenderDeferred||washSearchComposing||washRenderDeferred||accountJianghuLists||equipmentReturnScroll!==null||dropSaveVersion!==5||viewScrollPositions.size!==0||viewScrollEpoch!==1||location.hash!=='#equip')throw Error('replacement retained old account state');
if(calls.join(',')!=='wash,manual,equipment,market,drop,dungeon,purple,tiger'||events.length!==1||events[0]!==next)throw Error('replacement invalidation');
calls.length=0;replaceCommonSave(null,'',[]);
if(save||roles.length||filename||dropSaveVersion!==6||viewScrollEpoch!==2||calls.join(',')!=='wash,manual,clearEquipment,market,drop,dungeon,purple,tiger'||events.length!==2||events[1]!==null)throw Error('clear invalidation');`)();
console.log('PASS shared save replacement and clear invalidate every derived view once');
new Function(
 `let save={},v='equip',equipDetail=null,equipmentReturnScroll=250,nativeEquipmentView=null;const queue=[],scrolls=[],requestAnimationFrame=f=>queue.push(f),window={scrollTo:(x,y)=>scrolls.push(y)};`+
 take('function restoreEquipmentReturn()','// Load the large reference assets')+
 `restoreEquipmentReturn();save={};while(queue.length)queue.shift()();if(scrolls.length)throw Error('old account scroll callback');
 restoreEquipmentReturn();v='daily';while(queue.length)queue.shift()();if(scrolls.length)throw Error('old tab scroll callback');
 v='equip';restoreEquipmentReturn();while(queue.length)queue.shift()();if(scrolls.join()!=='250')throw Error('valid return position lost');`)();
console.log('PASS deferred list scroll belongs to the same save and view');
new Function(
 `let removed=0,emptied=0,dungeonNativeNode={remove(){removed++},replaceChildren(){emptied++}},dungeonNativeSave={};`+
 take('function releaseDungeonNativeView()','function updateDungeonVisibility()')+
 `releaseDungeonNativeView();releaseDungeonNativeView();if(dungeonNativeNode||dungeonNativeSave||removed!==1||emptied!==1)throw Error('dungeon stale state');`)();
console.log('PASS detached dungeon view released immediately and idempotently');

const privateCacheCode=fs.readFileSync(path.join(__dirname,'../shared/private-save-cache.js'),'utf8');
const dbStart=privateCacheCode.indexOf('function database(){'),dbEnd=privateCacheCode.indexOf('async function transact(',dbStart);
await new Function('return (async()=>{'+
`let closed=0;const requests=[],indexedDB={open(){const req={};requests.push(req);return req}},window={indexedDB},NAME='test',STORE='latest';`+
privateCacheCode.slice(dbStart,dbEnd)+
`const blocked=database();requests[0].onblocked();let rejected=false;try{await blocked}catch(e){rejected=true}if(!rejected)throw Error('blocked open must reject');
requests[0].result={close(){closed++}};requests[0].onsuccess();if(closed!==1)throw Error('late connection leak');
const normal=database(),db={close(){closed++}};requests[1].result=db;requests[1].onsuccess();if(await normal!==db)throw Error('normal open failed');
db.onversionchange();if(closed!==2)throw Error('version change connection leak');})()`)();
console.log('PASS blocked and version-changing IndexedDB connections are closed');


await new Function("return (async()=>{"+
`let v='home',harRequestEpoch=0,harBusy=false,harDownloadBlob=null,homeNotice='',renders=0,resolveBlob;const render=()=>renders++,loadHarEngine=()=>Promise.resolve(),window={NangmanHarOffline:{convert:()=>new Promise(r=>resolveBlob=r)}};`+
take('async function convertHomeHar(','function getRoles(')+
`const task=convertHomeHar({});await Promise.resolve();++harRequestEpoch;harBusy=false;homeNotice='cleared';resolveBlob({size:100});await task;if(harDownloadBlob||homeNotice!=='cleared'||harBusy||renders!==1)throw Error('stale HAR committed');})()`)();
console.log('PASS cleared HAR conversion cannot restore stale result');
new Function(
`let v='daily',dailyTab='ghost',node={textContent:''},created=0,cleared=0;const $=()=>node,document={visibilityState:'visible'},setInterval=()=>++created,clearInterval=()=>cleared++;`+
take('let marketClockTimer=null;',"document.addEventListener('visibilitychange',updateMarketClock);")+
`updateMarketClock();if(!node.textContent||created!==1)throw Error('clock init');node={textContent:''};updateMarketClock();if(!node.textContent||created!==1)throw Error('clock repaint');v='home';updateMarketClock();if(marketClockTimer!==null||cleared!==1)throw Error('clock stop');`)();
console.log('PASS market clock repaint without duplicate timer and hidden-tab cleanup');
new Function(
`let save={},calls=0;const window={},equalWikiRefs=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);const yyProgressEntries=()=>{calls++;return {items:[{title:'수련',values:[{label:'공격',current:2,max:5}]},{title:'수련',values:[{label:'방어',current:3,max:5}]}]}};`+
take('const accountGrowthMemo=','function yyAccountGrowthDashboard(')+
`const role={},entries=[{r:role}],first=accountGrowthModel(entries,'training');if(first.rows[0].values.join(',')!=='2 / 5,3 / 5')throw Error('duplicate group labels');if(accountGrowthModel(entries,'training')!==first||calls!==1)throw Error('cache hit');save={};if(accountGrowthModel(entries,'training')===first||calls!==2)throw Error('new save cache');`)();
console.log('PASS account growth cache, duplicate group labels and save isolation');
new Function(
`let save={Achieves:[{ID:1,Reward:2}],AchievePoint:null},renders=0;const escape=x=>String(x??'');const characterEntries=x=>x||[];const yyRoleSection=(n,c)=>n+c;const accountProgressBar=()=>{renders++;return 'progress'};`+
take('let accountJianghuLists=null;', "if(typeof window!=='undefined'&&typeof window.addEventListener==='function')window.addEventListener('nangman-map-loot-ready'")+
`let html=yyAccountRecordAndResourceView();if(renders!==0||!html.includes('<b>—</b>'))throw Error('eager or null points');const list=accountJianghuLists.achievement;const first=list.render(0,20);if(!first.includes('2 / 10')||renders!==1)throw Error('page render');list.page=2;list.open=true;yyAccountRecordAndResourceView();if(accountJianghuLists.achievement!==list||list.page!==2)throw Error('state lost');save={Achieves:[{ID:1,Reward:5}]};yyAccountRecordAndResourceView();const next=accountJianghuLists.achievement;if(next===list||next.page!==1||next.open||!next.render(0,20).includes('5 / 10'))throw Error('new save state');`)();
console.log('PASS lazy achievement rendering, missing point and save-isolated page state');
new Function(take('const growthSaveMemo=','function yyProgressView(')+
`const assert=(x,m)=>{if(!x)throw Error(m)};const role={type:'동료',id:201,raw:{ID:201,Level:100}};const model=(flags,r=role)=>buildYYProgressEntries({globalVariable:flags},r,'training').items;
for(const [join,rank,unlock,title,other] of [['join_LiuShanMen','lv_LiuShanMen','lv100_lsm','육선문 기문 연마','구혼각 혈지 정련'],['join_JuHunGe','lv_JuHunGe','lv100_jhg','구혼각 혈지 정련','육선문 기문 연마']]){
 for(const state of [{},{[unlock]:0},{[unlock]:1}]){
  const rows=model({[join]:1,[rank]:5,...state,'2660_atk_201':30});const g=rows.find(x=>x.title===title);
  assert(g&&g.values[0].current===30,'visible with shared value');assert(g.detail===(state[unlock]===1?'':'정진 이후 개방'),'unlock status');assert(!rows.some(x=>x.title===other),'faction isolation');
 }
 const low=model({[join]:1,[rank]:5,[unlock]:1},{...role,raw:{...role.raw,Level:90}}).find(x=>x.title===title);assert(low.detail==='100급 달성 후 이용','level gate');
}
assert(!model({}).some(x=>x.title==='육선문 기문 연마'||x.title==='구혼각 혈지 정련'),'unjoined');
const main={type:'주인공',id:1,raw:{ID:1,Level:100}};
const mainGroups=flags=>model(flags,main).filter(x=>['육선문 용두 정련','구혼각 혈지 정련'].includes(x.title));
let g=mainGroups({join_LiuShanMen:1,lv_LiuShanMen:5,'3255_atk':53,'2660_hp':42});
assert(g.length===2&&g[0].title==='육선문 용두 정련'&&g[0].values[0].current===53&&g[0].detail===''&&g[1].values[1].current===42&&g[1].detail.includes('기존 수련 기록'),'distinct main faction histories');
g=mainGroups({join_JuHunGe:1,lv_JuHunGe:5,'3255_def':12});
assert(g.length===2&&g[0].detail.includes('현재 개방 미확인')&&g[1].detail==='','opposite historical faction retained');
g=mainGroups({'3255_atk':10,'2660_atk':20});
assert(g.length===2&&g.every(x=>x.detail.includes('현재 개방 미확인')),'unknown faction retains earned records only');
assert(mainGroups({join_LiuShanMen:1,join_JuHunGe:1}).length===0,'conflicting membership does not invent records');
assert(mainGroups({join_LiuShanMen:1,lv_LiuShanMen:5}).length===1,'zero-only other faction hidden');
assert(mainGroups({join_JuHunGe:1,lv_JuHunGe:3,'2660_atk':8})[0].detail.includes('현재 개방 미확인'),'earned low-rank history retained');
assert(mainGroups({join_LiuShanMen:1,lv_LiuShanMen:3,'3255_atk':'invalid'}).length===0,'invalid counter not earned');

`)();
console.log('PASS faction training visibility, unlock flags and distinct main character earned records');



new Function(
`let save={},v='home',dropSelectedMode='purple',purpleNativeSave={},calls=[],host={replaceChildren(){},hidden:false};const $=()=>host;const purpleNativeView={node:{parentNode:host},apply:(...x)=>calls.push(x)};`+
take('function updatePurpleVisibility(){',"window.addEventListener('message',event=>{")+
`updatePurpleVisibility();updatePurpleVisibility();if(calls.length!==1||calls[0][1]!==false)throw Error('hidden invalidation');v='drop';updatePurpleVisibility();if(calls.length!==2||calls[1][1]!==true)throw Error('visible resume');v='home';updatePurpleVisibility();if(calls.length!==2)throw Error('hidden unchanged');`)();
const purple=fs.readFileSync(path.join(__dirname,'../engine/purple-view-native.js'),'utf8');
const purpleStart=purple.indexOf('let forecastDirty=false;');
if(purpleStart<0)throw Error('Missing deferred forecast state');
new Function(
`let disposed=false,saveRef=null,runs=0,clears=0,sets=[],node={remove(){}},status={};const engine={setSave(s){sets.push(s)},clear(){}},clearResult=()=>clears++,run=()=>runs++,$=()=>status,restoreListPosition=()=>false;const api=(()=>{`+
purple.slice(purpleStart,purple.lastIndexOf('\n}'))+
`})();const a={},b={};api.apply(a,false);if(runs||sets[0]!==a||clears!==1)throw Error('hidden computation');api.apply(a,true);api.apply(a,true);if(runs!==1)throw Error('repeat calculation');api.apply(b,false);api.apply(null,false);if(runs!==1||sets[2]!==null)throw Error('stale save');api.apply(null,true);if(runs!==2)throw Error('activate');api.dispose();api.apply(a,true);if(runs!==2)throw Error('disposed');`)();
console.log('PASS hidden purple forecast invalidation, deferred calculation and save isolation');

new Function(
`let wikiSearchComposing=true,wikiRenderDeferred=true,count=0;const scheduleWikiRedraw=()=>count++;`+
take('function finishWikiComposition(){','function loadWikiClassic(')+
`finishWikiComposition();if(wikiSearchComposing||wikiRenderDeferred||count!==1)throw Error('pending redraw lost');finishWikiComposition();if(count!==1)throw Error('duplicate redraw');wikiSearchComposing=true;finishWikiComposition();if(wikiSearchComposing||count!==1)throw Error('unnecessary redraw');`)();
console.log('PASS deferred Korean IME wiki redraw is replayed only once');

new Function(
`let save={},nativeEquipmentView={},nativeEquipmentSave={},nativeEquipmentPending=null,nativeEquipmentFailed=false,nativeEquipmentDisabled=true,equipSaveVersion=2,equipmentLastOriginalTab='find',removed=0,released=0;const frame={parentElement:{remove(){removed++}}},equipmentFrames=new Map([['a',frame],['b',frame]]),equipmentStatus={a:'old'};const window={NangmanResponsive:{detachFrame(){}}};function releaseNativeEquipment(){released++;nativeEquipmentView=null;nativeEquipmentFailed=false;}`+
take('function releaseLegacyEquipmentFrames(){','function sendThemeToEquipment(')+
`broadcastEquipmentSave();if(removed!==2||released!==1||equipmentFrames.size||Object.keys(equipmentStatus).length||equipSaveVersion!==3||equipmentLastOriginalTab!==null||!nativeEquipmentDisabled)throw Error('old save session retained');clearEquipmentSessions();if(nativeEquipmentDisabled||equipSaveVersion!==4)throw Error('clear reset');`)();
console.log('PASS equipment session cleanup and save-version isolation');

const eqSource=fs.readFileSync(path.join(__dirname,'../engine/equipment-native.js'),'utf8');
const eqTake=(a,b)=>{const i=eqSource.indexOf(a),j=eqSource.indexOf(b,i);if(i<0||j<0)throw Error('Missing equipment source: '+a);return eqSource.slice(i,j);};
new Function(
`const EQUIP_DATA={equipment:{1:{}}},toEquipInstance=(raw,src)=>({id:raw.ID,only_id:raw.OnlyID,_source:src}),a={MainRole:{Equips:[{ID:1,OnlyID:9,Color:4}]},Roles:[null,{},false],Leavers:{a:null}},b={MainRole:{Equips:[]}},window={__EQUIP_SAVE_ROOT__:a},R={},sourceHasJjsz=()=>false,refreshSel=()=>{};`+
eqTake('function collectEquipsFromSave(','function runtimeKey(')+
eqTake('let ownedSaveMemo=null;','function refreshSel()')+
`if(collectEquipsFromSave(null).length)throw Error('null root');syncOwned();const first=R.owned;if(first.length!==1)throw Error('sparse roles');syncOwned();if(R.owned!==first)throw Error('not cached');window.__EQUIP_SAVE_ROOT__=b;syncOwned();if(R.owned===first||R.owned.length)throw Error('old save');`)();
console.log('PASS equipment inventory memoization, sparse role records and save isolation');

new Function(
`const koreanCharacterSect=()=> '육선문',equalWikiRefs=(a,b)=>!!a&&a.length===b.length&&a.every((v,i)=>v===b[i]);let calls=0;const questSearchText=e=>{calls++;return e.search};`+
take('function characterSearchKey(','function characterView()')+
take('function questFilteredRows(','function questView()')+
`const a={dataset:{characterSearchKey:characterSearchKey({name:'테스트',id:1,raw:{}})}},b={dataset:{characterSearchKey:'다른 인물'}},badge={textContent:''},group={querySelectorAll:()=>[a,b],querySelector:()=>badge},container={querySelectorAll:()=>[group]};filterCharacterPicker(container,'육선문');if(a.hidden||!b.hidden||group.hidden||badge.textContent!=='1')throw Error('character sect search');filterCharacterPicker(container,'없음');if(!group.hidden||badge.textContent!=='0')throw Error('empty group');filterCharacterPicker(container,'');if(a.hidden||b.hidden||group.hidden||badge.textContent!=='2')throw Error('clear search');const index={rows:[{x:{state:'active'},group:['main'],region:['a'],search:'테스트'}]};const first=questFilteredRows(index,{},'active','all','all','테스트');if(first.length!==1||questFilteredRows(index,{},'active','all','all','테스트')!==first||calls!==1)throw Error('quest filter memo');if(questFilteredRows(index,{},'done','all','all','테스트').length)throw Error('state filter');if(questFilteredRows(index,{},'active','all','b','').length)throw Error('region filter');`)();
console.log('PASS in-place character search and memoized quest filtering');

new Function(
`const window={NANGMAN_54506_MARTIAL_KO:{1:['원래','','외공'],2:['내공','','내공']}};let koreanWiki=[{category:'외공',id:1,name:'번역'}];const wikiHasChinese=()=>false;`+
take('let characterSkillNameMemo=null;','function characterSkillRows(')+
`const a=characterSkillNameIndex('외공');if(a.get('1')!=='번역'||a!==characterSkillNameIndex('외공'))throw Error('name index cache');koreanWiki=[];const b=characterSkillNameIndex('외공');if(a===b||b.get('1')!=='원래')throw Error('translation reload');`)();
new Function(
`const rows=[{mapId:'1',kind:'stump',treeFlag:'flag'}],name=String;`+
take('const accountMapMemo=','function accountMapDetail(')+
`for(const key of ['globalVariable','GlobalVariable','P']){if(accountMapModel({[key]:{}},rows,name).stumps[0].state!=='획득 기록 없음')throw Error('alternate global key');if(accountMapModel({[key]:{flag:1}},rows,name).stumps[0].state!=='획득')throw Error('alternate key positive flag');}`)();
console.log('PASS martial translation cache and alternate account resource keys');

const referenceConfig=take('const featureScripts=','const featureLoads=');
const referenceNames=new Function(referenceConfig+';return featureScripts.referenceNames;')();
if(referenceNames.length!==6||referenceNames.some(([p])=>index.includes('<script src="'+p+'"></script>')))throw Error('eager reference downloads');
if(index.includes('<script src="./vendor/sanbujin/shared/pako.min.js"></script>'))throw Error('eager decompressor');
await new Function('return (async()=>{'+
"let harEngineLoading=null,requests=0,loads=0,fail=true;const window={},loadFeatureScript=()=>{requests++;return fail?Promise.reject(Error('offline')):Promise.resolve()};const mockImport=()=>{loads++;window.NangmanHarOffline={convert(){}};return Promise.resolve()};"+
take('function loadHarEngine(){','async function convertHomeHar').replace("import('./engine/korean-har-browser.js?rev=20261130-iphone-zip2')","mockImport()")+
"const first=loadHarEngine();if(first!==loadHarEngine())throw Error('duplicate import');await first.catch(()=>{});if(harEngineLoading!==null||loads)throw Error('failed prerequisite');fail=false;await loadHarEngine();await loadHarEngine();if(requests!==2||loads!==1)throw Error('retry or reuse');})()")();
console.log('PASS deferred reference assets and HAR prerequisite retry');

new Function(
`const window={YYWashTargetCatalog:[{quality:4,items:[{id:1}]}]},characterEntries=x=>x||[];let calls=0;const api={routeOutcome:(raw,ids)=>({raw,ids,n:++calls})};`+
take('let washGradeRef=null','function wash(){')+
`if(washTalentGrade(1)!==4||washTalentGrade(99)!==1)throw Error('grade');window.YYWashTargetCatalog=[{quality:3,items:[{id:1}]}];if(washTalentGrade(1)!==3)throw Error('grade invalidate');const raw={},report={result:raw,desiredIds:[1]};const a=washRouteAnalysis(api,report);if(a!==washRouteAnalysis(api,report)||calls!==1)throw Error('route memo');report.desiredIds=[2];if(washRouteAnalysis(api,report)===a||calls!==2)throw Error('goal invalidate');report.result={};if(washRouteAnalysis(api,report).n!==3)throw Error('route replacement');if(washSavedPills(null)!==null||washSavedPills({Items:[{ID:2601,Num:3}]})!==3||washSavedPills({Items:[]})!==0)throw Error('pills');`)();
console.log('PASS wash display cache, goal and result invalidation, and missing save handling');

const noCsv=fs.readFileSync(path.join(__dirname,'../vendor/sanbujin/shared/app/nangman-no-csv.js'),'utf8');
new Function(`let callback,rootScans=0;function node(text='',match=false){return {nodeType:1,isConnected:true,textContent:text,hidden:false,disabled:false,attrs:{},parentElement:null,children:[],matches:()=>match,closest(){return match?this:this.parentElement?.closest()},querySelectorAll(){return this.children.filter(c=>c.matches())},getAttribute(k){return this.attrs[k]??null},setAttribute(k,v){this.attrs[k]=v}}}const root=node(),old=node('일반 버튼',true),csv=node('CSV',true);root.children=[old,csv];root.querySelectorAll=()=>{rootScans++;return root.children};const document={readyState:'complete',documentElement:root,head:{append(){}},createElement:()=>node()};class MutationObserver{constructor(fn){callback=fn}observe(){}};`+noCsv+
`if(rootScans!==1||!csv.hidden||old.hidden)throw Error('initial filtering');const added=node('표 내보내기',true);callback([{type:'childList',target:root,addedNodes:[added]}]);if(!added.hidden||rootScans!==1)throw Error('incremental scan');old.textContent='전체 진행 기록 내보내기';callback([{type:'characterData',target:{nodeType:3,parentElement:old}}]);if(!old.hidden||rootScans!==1)throw Error('changed button text');`)();
console.log('PASS incremental CSV control observer without whole-page rescans');


const washLinkSource=take('function invalidateWashLink(','function washOpenedSlots(');
new Function(`
const events=[],window={__washRuntime:{generation:4,origin:'save',linkedRoleId:1,autoStartState:{},autoResult:{},autoExpandedResult:{},pathReports:{}} ,dispatchEvent:e=>events.push(e.type)};
class Event{constructor(type){this.type=type}}
const characterEntries=x=>x||[];
`+washLinkSource+`
invalidateWashLink('1');if(window.__washRuntime.generation!==4||events.length)throw Error('same character identity');
invalidateWashLink(2);const st=window.__washRuntime;if(st.generation!==5||st.autoStartState!==null||st.autoResult!==null||st.autoExpandedResult!==null||events.length!==3)throw Error('stale auto state');
const root={Items:[],globalVariable:{}},role={id:1,raw:{ID:1,BornTalent:{S:3},Talents:[{ID:1,Lock:1},{ID:2,Lock:'0'},{ID:3,Lock:true},{ID:4,Lock:'true'}]}};
const mapped=yyWashStateFromSave(root,role,{});if(JSON.stringify(mapped.talents.map(t=>t.locked))!==JSON.stringify([true,false,true,true]))throw Error('saved lock normalization');
`)();
const manualSource=take('let manualWashView=null','function renderMainView(');
const manualImport=/import\('\.\/engine\/manual-wash-native\.js\?rev=[^']+'\)/;
if(!manualImport.test(manualSource))throw Error('manual wash import must be present in production source');
await new Function('return (async()=>{'+
`let save={},roles=[{id:1},{id:2}],selected=0,v='wash',sub='sim',applied=[],disposed=0,paused=0;
const node={},host={replaceChildren(x){x.parentNode=this;},innerHTML:''},document={documentElement:{dataset:{theme:'paper'}}};
const $=id=>v==='wash'&&sub==='sim'?host:null;
const view={node,apply:(s,r)=>applied.push([s,r]),pause:()=>paused++,dispose:()=>disposed++};
`+manualSource.replace(manualImport,"Promise.resolve({createManualWash:()=>view})")+
`updateManualWash();await manualWashPending;if(applied.length!==1||applied[0][1]!==1)throw Error('manual initial link');
sub='auto';updateManualWash();if(paused!==1)throw Error('manual pause');
selected=1;sub='sim';updateManualWash();if(applied.at(-1)[1]!==2)throw Error('manual character link');
roles=[];updateManualWash();if(disposed!==1||manualWashView!==null||!host.innerHTML.includes('인물을 선택'))throw Error('missing role clears stale state');
})()`)();
console.log('PASS manual/auto common save identity, stale state release and saved lock normalization');

new Function(
`let wikiFilterMemo=null,wikiSearchIndexMemo=null,wikiSelectedCategory='buff',wikiQuery='',descriptions=0;const window={},wikiEquipmentReverse=()=>new Map(),wikiName=x=>x.obj.n,wikiDescription=x=>{descriptions++;return x.obj.detail||''},wikiBuffMeta=()=>({}),equalWikiRefs=(a,b)=>!!a&&a.length===b.length&&a.every((v,i)=>v===b[i]);`+
take('const wikiCatalogueIndexes=','function wikiStatusRelations(')+
`const a={key:'buff:1',id:'1',cat:'buff',source:'buff',obj:{n:'상태',detail:'공격력'}},b={key:'items:1',id:'1',cat:'misc',source:'items',obj:{n:'약초'}},src=[a,b],ko=new Map(),idx=wikiCatalogueIndex(src);
if(idx!==wikiCatalogueIndex(src)||idx.buffs.get('1')!==a||idx.byKey.get('items:1')!==b)throw Error('catalogue index');
if(wikiFilterRows(src,ko)!==idx.categories.get('buff'))throw Error('category array reuse');
wikiQuery='공격력';if(wikiFilterRows(src,ko)[0]!==a||descriptions!==1)throw Error('buff description search');
wikiQuery='방어력';if(wikiFilterRows(src,ko).length||descriptions!==1)throw Error('description cache reuse');
wikiSelectedCategory='misc';wikiQuery='약초';if(wikiFilterRows(src,ko)[0]!==b)throw Error('category isolation');
const newer=[b];if(wikiCatalogueIndex(newer)===idx||wikiCatalogueIndex(newer).buffs.size)throw Error('revision isolation');`)();
console.log('PASS catalogue category/key indexes and lazy description cache isolation');

new Function(
`let wikiFilterMemo=null,wikiSearchIndexMemo=null,wikiSelectedCategory='buff',wikiQuery='',descriptions=0;const window={},wikiEquipmentReverse=()=>new Map(),wikiName=x=>x.obj.n,wikiDescription=x=>{descriptions++;return x.obj.detail||''},wikiBuffMeta=()=>({}),equalWikiRefs=(a,b)=>!!a&&a.length===b.length&&a.every((v,i)=>v===b[i]);`+
take('const wikiCatalogueIndexes=','function wikiStatusRelations(')+
`const row=(source,id,n)=>({key:source+':'+id,source,id:String(id),cat:source,obj:{n}});
const m=row('martial',20650,'복희도법'),b=row('buff',2316,'검증상태'),art=row('arts',394,'침독술'),p=row('buff',1561,'독효과'),src=[m,b,art,p],ko=new Map();
for(const q of ['일월경천','신점','206501','복희도법']){wikiQuery=q;if(wikiFilterRows(src,ko)[0]!==b)throw Error('move/parent search '+q);}
wikiQuery='침독술';if(wikiFilterRows(src,ko)[0]!==p)throw Error('art search');
wikiSelectedCategory='martial';wikiQuery='검증상태';if(wikiFilterRows(src,ko)[0]!==m)throw Error('reverse martial search');
wikiSelectedCategory='arts';wikiQuery='독효과';if(wikiFilterRows(src,ko)[0]!==art)throw Error('reverse arts search');
wikiSelectedCategory='buff';wikiQuery='복희도법';if(wikiFilterRows([b],ko).length)throw Error('missing parent');
`)();
console.log('PASS linked-name search and missing target isolation');

new Function(
`const rows=Array.from({length:300},(_,i)=>({cat:'buff',key:'buff:'+i})),source=[...rows,{cat:'martial',key:'martial:9'}];
const wikiCatalogueIndex=()=>({categories:new Map([['buff',rows],['martial',source.slice(-1)]]),byKey:new Map(source.map(r=>[r.key,r]))}),wikiRows=()=>source;
let wikiSelectedCategory='martial',wikiQuery='old',wikiDetail='martial:9',wikiOffset=120,wikiOffsetByCategory={},wikiListScrollByCategory={},wikiSkipCapture=false,wikiMobileDetailOpen=false,wikiMobileListY=300,v='wiki';
const wikiCompactMedia={matches:true},wikiPageSize=()=>24,rememberWikiList=()=>{},render=()=>{},requestAnimationFrame=fn=>fn(),moves=[];
const document={querySelector:sel=>({scrollIntoView:o=>moves.push([sel,o.block])})},window={scrollTo:(x,y)=>moves.push([x,y])};`+
take('function wikiLinkedPageOffset(','function wikiCategoryLabel(')+
`for(const row of rows)for(const size of [50,75,100]){const p=wikiLinkedPageOffset(source,row,size);if(!rows.slice(p,p+size).includes(row))throw Error('linked page index');}
openWikiLinkedRow('buff:251');
if(wikiSelectedCategory!=='buff'||wikiOffset!==240||wikiOffsetByCategory.martial!==120||wikiDetail!=='buff:251'||wikiQuery||!wikiMobileDetailOpen||!wikiSkipCapture||wikiMobileListY!==null)throw Error('linked navigation');
closeWikiMobileDetail();if(wikiMobileDetailOpen||moves.at(-1)[0]!=='.wiki-result-row.selected')throw Error('linked mobile return');
wikiMobileListY=380;wikiMobileDetailOpen=true;closeWikiMobileDetail();if(moves.at(-1)[1]!==380)throw Error('normal mobile return');
const before=wikiDetail;openWikiLinkedRow('missing');if(wikiDetail!==before)throw Error('missing target navigation');
`)();
console.log('PASS linked wiki page offsets (900 cases) and mobile return navigation');

new Function(take('function wikiResizeOffset(','wikiCompactMedia.addEventListener(')+
`const rows=Array.from({length:300},(_,i)=>({key:'buff:'+i}));
let n=0;for(let i=0;i<rows.length;i++)for(const [oldSize,newSize] of [[50,75],[50,100],[75,50],[75,100],[100,50],[100,75]]){const start=Math.floor(i/oldSize)*oldSize,off=wikiResizeOffset(rows,rows[i].key,start,oldSize,newSize);if(i<off||i>=off+newSize)throw Error('resize selected');n++;}
if(n!==1800||wikiResizeOffset(rows,'buff:1',150,75,50)!==150||wikiResizeOffset(rows,'missing',999,75,50)!==250||wikiResizeOffset([],'missing',0,75,50)!==0)throw Error('resize browsing anchor');`)();
console.log('PASS 1800 wiki page-size selection transitions and browsing anchor');
new Function(take('function wikiPageNumbers(','function wikiPagerMarkup(')+`
let count=0;
for(let total=1;total<=100;total++)for(let current=1;current<=total;current++){
 const p=wikiPageNumbers(total,current),numbers=p.filter(x=>x!==null);
 if(numbers[0]!==1||numbers.at(-1)!==total||!numbers.includes(current)||numbers.some((x,i)=>i&&x<=numbers[i-1])||p.length>9)throw Error('page buttons '+total+'/'+current);
 count++;
}
if(count!==5050)throw Error('page coverage');
for(const size of [50,75,100]){
 for(let n=0;n<=500;n++){
 const last=Math.max(0,Math.ceil(n/size)-1)*size;
 if(wikiPageOffsetForAction('next',last,size,n)!==last||wikiPageOffsetForAction('prev',0,size,n)!==0||wikiPageOffsetForAction('999',0,size,n)!==last)throw Error('clamp '+n);
 if(wikiPageOffsetForAction('2',0,size,n)!==Math.min(size,last))throw Error('direct page '+n);
 }
}
`)();
console.log('PASS 5050 numbered page windows and 1503 bounds/action combinations');
new Function(
`const window={NANGMAN_STATUS_RELATIONS_KO:{}},escape=String,wikiName=x=>x.obj.n;`+
take('const wikiOriginalEquipLinks=','function wikiEquipmentInfo(')+
take('const wikiCatalogueIndexes=','function wikiFilterRows(')+
take('const wikiStatusReverseMemo=','function wikiCategoryLabel(')+
`const equip=(id)=>({key:'equips:'+id,id:String(id),source:'equips',cat:'equip',obj:{n:'장비 '+id}});
const buff={key:'buff:738',id:'738',source:'buff',cat:'buff',obj:{n:'복희도'}};
const a=equip(4412),b=equip(4430),c=equip(7283),unknown=equip(99999);unknown.obj.buffs=[{id:738}];
const src=[a,b,c,unknown,buff],idx=wikiEquipmentReverse(src);
if(idx!==wikiEquipmentReverse(src)||idx.get('738').length!==2||idx.get('738')[0]!==a||idx.get('738')[1]!==b)throw Error('exact equipment reverse links');
if(idx.get('29013')[0]!==c||idx.get('459')[0]!==c||idx.get('738').includes(unknown))throw Error('multiple exact links / unverified fallback');
const html=wikiStatusRelations(buff,new Map(),src);
if(!html.includes('data-wiki-link="equips:4412"')||!html.includes('data-wiki-link="equips:4430"')||html.includes('99999'))throw Error('reverse navigation');
if(wikiEquipmentReverse([b]).get('738').length!==1||wikiEquipmentReverse([]).size)throw Error('reverse index revision isolation');`)();
console.log('PASS exact equipment-to-status reverse navigation and catalogue revision isolation');
new Function(
`const window={NANGMAN_STATUS_RELATIONS_KO:{'1':{related:[2,2],next:[3]},'2':{related:[1]},'4':{related:[3]}}},escape=String,wikiName=x=>x.obj.n;`+
take('const wikiOriginalEquipLinks=','function wikiEquipmentInfo(')+
take('const wikiCatalogueIndexes=','function wikiFilterRows(')+
take('const wikiStatusReverseMemo=','function wikiCategoryLabel(')+
`const src=[1,2,3,4].map(id=>({key:'buff:'+id,id:String(id),source:'buff',cat:'buff',obj:{n:'상태 '+id}}));const rel=window.NANGMAN_STATUS_RELATIONS_KO;
const index=wikiStatusReverse(rel);if(index!==wikiStatusReverse(rel)||index.get('2').related.join(',')!=='1'||index.get('3').previous.join(',')!=='1')throw Error('reverse index');
const html=wikiStatusRelations(src[2],new Map(),src);if(!html.includes('이 상태를 참조하는 효과')||!html.includes('선행 상태')||!html.includes('data-wiki-link="buff:4"')||!html.includes('data-wiki-link="buff:1"'))throw Error('reverse navigation');
if(wikiStatusRelations(src[1],new Map(),src).includes('이 상태를 참조하는 효과'))throw Error('duplicate related link');
if(wikiStatusReverse({}).size)throw Error('relation cache isolation');`)();
console.log('PASS exact status reverse links, deduplication and relation revision isolation');

new Function(
`let wikiFilterMemo=null,wikiSearchIndexMemo=null,wikiSelectedCategory='buff',wikiQuery='';const window={},escape=String,wikiHasChinese=x=>/[\u3400-\u9fff]/.test(x),wikiName=x=>x.obj.n,wikiDescription=()=>'',wikiBuffMeta=()=>({}),equalWikiRefs=(a,b)=>!!a&&a.length===b.length&&a.every((v,i)=>v===b[i]);`+
take('const wikiOriginalEquipLinks=','function wikiEquipmentInfo(')+
take('const wikiCatalogueIndexes=','function wikiCategoryLabel(')+
`const row=(source,id,n)=>({source,id:String(id),key:source+':'+id,cat:source==='equips'?'equip':source,obj:{n}});
const a=row('buff',738,'복희상태'),b=row('equips',4430,'복희도'),u=row('equips',99999,'미검증장비'),p=row('buff',1,'연계상태'),q=row('buff',2,'후속상태'),r=row('buff',3,'선행상태'),t=row('buff',4,'참조상태');
u.obj.buffs=[{id:738}];const src=[a,b,u,p,q,r,t],ko=new Map();
window.NANGMAN_STATUS_RELATIONS_KO={'738':{related:[1,'1',738,99999],next:[2],skills:['검증초식','漢字']},'3':{next:[738]},'4':{related:[738]}};
for(const name of ['복희도','연계상태','후속상태','선행상태','참조상태','검증초식']){
 wikiQuery=name;if(!wikiFilterRows(src,ko).includes(a))throw Error('missing verified search '+name);
}
for(const name of ['미검증장비','漢字','99999']){
 wikiQuery=name;if(wikiFilterRows(src,ko).includes(a))throw Error('unverified search '+name);
}
wikiSelectedCategory='equip';wikiQuery='복희상태';if(wikiFilterRows(src,ko).length!==1||wikiFilterRows(src,ko)[0]!==b)throw Error('equipment reverse search');
const html=wikiStatusRelations(a,ko,src);
if(html.split('data-wiki-link="buff:1"').length!==2||html.includes('data-wiki-link="buff:738"'))throw Error('duplicate/self relation');
wikiSelectedCategory='buff';wikiQuery='선행상태';window.NANGMAN_STATUS_RELATIONS_KO={};
if(wikiFilterRows(src,ko).includes(a))throw Error('stale relation search');
wikiQuery='복희도';if(wikiFilterRows([a],ko).length)throw Error('missing equipment row');
`)();
console.log('PASS verified equipment and status relation search, revision isolation and duplicate link prevention');
{
 const w={};new Function('window',fs.readFileSync(path.join(__dirname,'../data/wiki-status-relations-ko.js'),'utf8'))(w);
 new Function('relations',
 `const window={},escape=String,wikiName=x=>x.obj.n,wikiHasChinese=x=>/[\\u3400-\\u9fff]/.test(x),wikiEquipmentReverse=()=>new Map();`+
 take('const wikiCatalogueIndexes=','function wikiFilterRows(')+
 take('const wikiStatusReverseMemo=','function wikiCategoryLabel(')+
 `const checksum=x=>{const s=JSON.stringify(x);let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h.toString(16).padStart(8,'0')};
 const rows=(field)=>Object.entries(relations).flatMap(([id,r])=>(r[field]||[]).map(to=>[Number(id),to])).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const next=rows('next'),cleanse=rows('cleanseNext');
 if(next.length!==78||checksum(next)!=='7d016200'||cleanse.length!==8||checksum(cleanse)!=='d8dd4678')throw Error('independent V6.24 successor checksum');
 window.NANGMAN_STATUS_RELATIONS_KO=relations;
 const stack=rows('stackNext');if(JSON.stringify(stack)!=='[[1869,1871]]'||relations['1869'].stackCondition!=='적 1명 처치 시 20중첩 부여')throw Error('source-confirmed stack tuple');
 const ids=[...new Set([...next,...cleanse,...stack].flat())],src=ids.map(id=>({source:'buff',id:String(id),key:'buff:'+id,cat:'buff',obj:{n:'상태'+id}})),lookup=wikiCatalogueIndex(src).buffs,reverse=wikiStatusReverse(relations);
 for(const [field,back,edges] of [['next','previous',next],['cleanseNext','cleansePrevious',cleanse],['stackNext','stackPrevious',stack]])for(const [from,to] of edges){
  if(!reverse.get(String(to))?.[back]?.includes(String(from)))throw Error('missing reverse '+field+' '+from);
  const a=lookup.get(String(from)),b=lookup.get(String(to));
  if(!wikiStatusRelations(a,new Map(),src).includes('data-wiki-link="buff:'+to+'"')||!wikiStatusRelations(b,new Map(),src).includes('data-wiki-link="buff:'+from+'"'))throw Error('missing link '+field);
  if(!wikiExactRelationSearchText(a,new Map(),src).includes(b.obj.n)||!wikiExactRelationSearchText(b,new Map(),src).includes(a.obj.n))throw Error('missing successor search');
 }
 if(!wikiStatusRelations(lookup.get('1727'),new Map(),src).includes('정화 후속 참조')||!wikiStatusRelations(lookup.get('1728'),new Map(),src).includes('정화 선행 참조'))throw Error('cleanse category');
 if(reverse.get('1728').previous.includes('1727'))throw Error('cleanse confused with normal transition');
 if(reverse.get('1871').previous.includes('1869')||reverse.get('1871').cleansePrevious.includes('1869'))throw Error('stack confused with normal or cleanse transition');
 if(!wikiStatusRelations(lookup.get('1869'),new Map(),src).includes('적 1명 처치 시 20중첩 부여')||!wikiStatusRelations(lookup.get('1871'),new Map(),src).includes('중첩 부여 선행 상태')||!wikiExactRelationSearchText(lookup.get('1871'),new Map(),src).includes('20중첩'))throw Error('stack condition and reverse search');
 `)(w.NANGMAN_STATUS_RELATIONS_KO);
 console.log('PASS 78 original status successors and 8 distinct cleanse successors, reverse navigation and search');
}


new Function(
`const window={},escape=String,wikiName=x=>x.obj.n,wikiEquipmentReverse=()=>new Map();`+
take('const wikiCatalogueIndexes=','function wikiFilterRows(')+
take('const wikiStatusReverseMemo=','function wikiCategoryLabel(')+
`const row=(source,id)=>({key:source+':'+id,id:String(id),source,cat:source,obj:{n:'검증 '+id}});
 const martial=row('martial',20650),buff=row('buff',2316),unrelated=row('buff',738),wrong=row('items',20650),src=[martial,buff,unrelated,wrong];
 if(Object.keys(wikiOriginalMartialBuffLinks).length!==153||wikiOriginalBuffMartialLinks.size!==212)throw Error('source mapping count');
 if(wikiMartialStatusRows(martial,src)[0]!==buff||wikiMartialStatusRows(buff,src)[0]!==martial)throw Error('exact bidirectional link');
 if(wikiMartialStatusRows(unrelated,src).length||wikiMartialStatusRows(buff,[buff,wrong]).length||wikiMartialStatusRows(martial,[martial]).length)throw Error('unverified link or wrong category');
 if(!wikiStatusRelations(martial,new Map(),src).includes('data-wiki-link="buff:2316"')||!wikiStatusRelations(buff,new Map(),src).includes('data-wiki-link="martial:20650"'))throw Error('martial status navigation');
 const all=Object.entries(wikiOriginalMartialBuffLinks).flatMap(([p,ids])=>[row('martial',p),...ids.map(id=>row('buff',id))]);
 for(const x of all.filter(x=>x.source==='martial'))for(const b of wikiMartialStatusRows(x,all))if(wikiMartialStatusRows(b,all)[0]!==x)throw Error('full exact mapping parity');
`)();
console.log('PASS 212 exact original martial-status links and bidirectional navigation');

new Function(
`const window={},escape=String,wikiName=x=>x.obj.n,wikiEquipmentReverse=()=>new Map();`+
take('const wikiCatalogueIndexes=','function wikiFilterRows(')+
take('const wikiStatusReverseMemo=','function wikiCategoryLabel(')+
`const row=(source,id)=>({key:source+':'+id,id:String(id),source,cat:source,obj:{n:'검증 '+id}});
const checksum=obj=>{const s=JSON.stringify(Object.entries(obj).sort(([a],[b])=>a<b?-1:a>b?1:0));let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h.toString(16).padStart(8,'0')};
if(checksum(wikiOriginalStatusMoveRefs)!=='572c4bd4'||checksum(wikiOriginalMoveUpgradeRefs)!=='d474d1ca')throw Error('Korean source relationship checksum');
if(Object.keys(wikiOriginalStatusMoveRefs).length!==94||Object.values(wikiOriginalStatusMoveRefs).flat().length!==120||Object.values(wikiOriginalMoveUpgradeRefs).flat().length!==23)throw Error('Korean source relationship counts');
const b=row('buff',2316),t=wikiStatusMoveMarkup(b,['일월경천','기타 초식']);
if(!t.includes('20651')||!t.includes('206501')||!t.includes('기타 초식')||t.includes('연결 초식: 일월경천'))throw Error('exact move and upgrade markup');
if(wikiStatusMoveMarkup(row('martial',2316))||wikiStatusMoveMarkup(row('buff',99999)))throw Error('unrelated row');
if(Object.keys(wikiOriginalDirectUpgradeBuffRefs).length!==56||Object.values(wikiOriginalDirectUpgradeBuffRefs).flat().length!==57)throw Error('direct source upgrade reference count');
for(const [id,refs] of Object.entries(wikiOriginalDirectUpgradeBuffRefs)){
 const status=row('buff',id),markup=wikiDirectUpgradeStatusMarkup(status),search=wikiExactRelationSearchText(status,new Map(),[status]);
 for(const [kind,uid,name] of refs)if(![1,2,3].includes(kind)||!markup.includes(String(uid))||!search.includes(String(uid))||!search.includes(name))throw Error('direct source upgrade markup/search '+uid);
 if(wikiDirectUpgradeStatusMarkup(row('martial',id)))throw Error('upgrade category collision');
}
if(!wikiStatusRelations(row('buff',2915),new Map(),[row('buff',2915)]).includes('223502')||!wikiDirectUpgradeStatusMarkup(row('buff',2915)).includes('222502'))throw Error('same status different direct upgrades');
if(wikiDirectUpgradeStatusMarkup(row('buff',99999)))throw Error('invented direct upgrade');

const skill=row('arts',394),wrong=row('crafts',394),poison=row('buff',1561),src=[skill,wrong,poison];
if(wikiOriginalBuffArtsLinks.size!==21)throw Error('art link count');
if(!wikiStatusRelations(skill,new Map(),src).includes('data-wiki-link="buff:1561"')||!wikiStatusRelations(poison,new Map(),src).includes('data-wiki-link="arts:394"'))throw Error('art reverse navigation');
if(wikiStatusRelations(wrong,new Map(),src)||wikiArtsStatusMarkup(poison,new Map(),[wrong,poison]))throw Error('wrong skill category');
`)();
console.log('PASS exact move and upgrade references and 21 secret-art status links');
new Function(
`const window={},escape=String,wikiName=x=>x.obj.n,wikiEquipmentReverse=()=>new Map();`+
take('const wikiCatalogueIndexes=','function wikiFilterRows(')+
take('const wikiStatusReverseMemo=','function wikiCategoryLabel(')+
`const checksum=x=>{const s=JSON.stringify(x);let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h.toString(16).padStart(8,'0')};
const entries=Object.entries(wikiOriginalAdditionalMoveUpgradeRefs).sort(([a],[b])=>a<b?-1:a>b?1:0);
if(wikiOriginalScalarMoveRefs.length!==434||checksum(wikiOriginalScalarMoveRefs)!=='6c7dc1fc'||entries.length!==28||checksum(entries)!=='78d782af')throw Error('independently extracted V6.24 source checksum');
const counts=[1,2,3].map(k=>wikiOriginalScalarMoveRefs.filter(r=>r[1]===k).length);
if(counts.join(',')!=='301,100,33')throw Error('move category counts');
const ids=new Set([...Object.keys(wikiOriginalStatusMoveRefs),...wikiOriginalScalarMoveRefs.map(x=>String(x[0]))]);
let total=0;for(const id of ids){
 const refs=wikiStatusMoveRefs(id),row={source:'buff',id,key:'buff:'+id,cat:'buff',obj:{n:'검증 상태'}},markup=wikiStatusMoveMarkup(row),search=wikiExactRelationSearchText(row,new Map(),[row]);
 if(refs.length!==new Set(refs.map(r=>r[0]+':'+r[1])).size)throw Error('duplicate move refs '+id);
 for(const [kind,mid,name] of refs)if(!markup.includes(String(mid))||!search.includes(String(mid))||!search.includes(name))throw Error('move markup/search '+id+' '+mid);
 total+=refs.length;
}
const upgradeKeys=new Set([...Object.keys(wikiOriginalMoveUpgradeRefs),...Object.keys(wikiOriginalAdditionalMoveUpgradeRefs)]);
let upgradeTotal=0;for(const key of upgradeKeys){const refs=wikiMoveUpgradeRefs(...key.split(':'));if(refs.length!==new Set(refs.map(r=>r[0])).size)throw Error('duplicate upgrade');upgradeTotal+=refs.length;}
if(ids.size!==371||[...ids].filter(id=>wikiStatusMoveRefs(id).length).length!==347||total!==444||upgradeTotal!==76)throw Error('combined source link counts');
if(wikiHeldMoveKeys.size!==26||wikiOriginalScalarMoveRefs.filter(r=>wikiHeldMoveKeys.has(r[1]+':'+r[2])).length!==26)throw Error('release hold count');
for(const [buff,kind,mid] of wikiOriginalScalarMoveRefs.filter(r=>wikiHeldMoveKeys.has(r[1]+':'+r[2])))if(wikiStatusMoveRefs(buff).some(r=>r[0]===kind&&r[1]===mid)||wikiMoveUpgradeRefs(kind,mid).length||wikiMoveProcMarkup(kind,mid,buff))throw Error('held move exposed');
const proc=Object.entries(wikiOriginalMoveProcSettings).sort(([a],[b])=>a<b?-1:a>b?1:0);
if(proc.length!==21||checksum(proc)!=='faa5f8e2')throw Error('fractional status-grant source checksum');
for(const [key,p] of proc){const [kind,mid,buff]=key.split(':').map(Number);if(wikiHeldMoveKeys.has(kind+':'+mid))continue;if(!wikiStatusMoveRefs(buff).some(x=>x[0]===kind&&x[1]===mid)||!wikiMoveProcMarkup(kind,mid,buff).includes(Number((p*100).toFixed(3))+'%')||wikiMoveProcMarkup(kind,mid,99999))throw Error('fractional grant identity '+key);}
if(!wikiStatusMoveMarkup({source:'buff',id:891}).includes('상태 부여 설정 30% (초식 발동·대상 조건 별도)'))throw Error('conditional grant display');

if(!wikiStatusMoveMarkup({source:'buff',id:251}).includes('경공 · 과부추일 (#24262)'))throw Error('light martial');
if(!wikiStatusMoveMarkup({source:'buff',id:335}).includes('230702'))throw Error('inner upgrade');
if(wikiStatusMoveRefs(99999).length||wikiMoveUpgradeRefs(3,23074).length)throw Error('category contamination');
`)();
console.log('PASS 434 extracted scalar moves, 444 public move references, 76 upgrade references and 26 held rows');

new Function(
`const window={},escape=String,wikiName=x=>x.obj.n,wikiEquipmentReverse=()=>new Map();`+
take('const wikiCatalogueIndexes=','function wikiFilterRows(')+
take('const wikiStatusReverseMemo=','function wikiCategoryLabel(')+
`const checksum=obj=>{const s=JSON.stringify(Object.entries(obj).sort(([a],[b])=>a<b?-1:a>b?1:0));let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h.toString(16).padStart(8,'0')};
if(Object.keys(wikiOriginalInnerEnergyRefs).length!==53||checksum(wikiOriginalInnerEnergyRefs)!=='aad1619b')throw Error('inner energy source mismatch');
const x={source:'martial',id:'22220',key:'martial:22220',obj:{n:'이화결'}};
if(!wikiStatusRelations(x,new Map(),[x]).includes('122220')||!wikiExactRelationSearchText(x,new Map(),[x]).includes('이화 내기'))throw Error('inner energy detail and search');
if(wikiInnerEnergyMarkup({...x,source:'buff'})||wikiInnerEnergyMarkup({...x,id:'122220'})||wikiInnerEnergyMarkup({...x,id:'99999'}))throw Error('inner energy category isolation');
if(wikiOriginalBuffMartialLinks.has('122220'))throw Error('ordinary status pollution');
const changes={'22200':'추가 기혈 피해','22330':'공격력이 중첩마다 감소','22350':'내경이 중첩마다 감소','22430':'기혈을 잃습니다','23540':'피해면역 일부를 무시','54570':'추가 기혈 피해','22310':'50%','23150':'집기 속도가 감소','54050':'진원 1칸당 기혈 피해','54400':'감소 계수 각각 0.5','54940':'흡혈 능력이 감소','55160':'풍경 영향을 받을 때 강기를 추가로 감소'};
if(Object.keys(wikiOriginalInnerEnergySummaries).length!==40)throw Error('summary source count');
for(const [id,fragment] of Object.entries(changes)){
 const m={source:'martial',id,key:'martial:'+id,obj:{n:'검증 무학'}};
 const html=wikiInnerEnergyMarkup(m),search=wikiExactRelationSearchText(m,new Map(),[m]);
 if(!html.includes(fragment)||!search.includes(fragment)||!html.includes('세부 수치 및 발동 조건은 추가 확인 필요'))throw Error('inner energy source summary '+id);
}
for(const id of ['54340','54350','54370','54380','54410','22140'])if(wikiOriginalInnerEnergySummaries[id])throw Error('unverified copied source summary '+id);

`)();
console.log('PASS 53 explicit inner energy references and distinct status namespace');

new Function(
`const window={NANGMAN_V620_BUFF_KO:{'1140':['늑대의 포효','','',{buff_round:0}]},NANGMAN_STATUS_RELATIONS_KO:{'987654':{related:[1140],next:[],skills:[]}}};`+
take('function wikiHasChinese(','function wikiSourceIcon(')+
take('const wikiOriginalEquipLinks=','function wikiEquipmentInfo(')+
`const row=id=>({id:String(id),key:'buff:'+id,source:'buff',obj:{desc:''}});
const ko=new Map([['buff:1140',{name:'늑대의 포효'}]]);
if(!wikiDescription(row(1140),ko).includes('초식 공격량 +10%'))throw Error('restored effect description');
ko.set('buff:1140',{name:'늑대의 포효',desc:'한국판 설명'});if(wikiDescription(row(1140),ko)!=='한국판 설명')throw Error('primary description priority');
if(!wikiDescription(row(987654),ko).includes('연동 상태: 늑대의 포효'))throw Error('relation without metadata');
if(!wikiDescription(row(987655),ko).includes('확인되지 않았습니다'))throw Error('unknown effects must not invent values');`)();
console.log('PASS shared restored equipment descriptions, Korean source priority and conservative unknown fallback');
new Function(
`let wikiSource=null,wikiFallbackSource={items:[],equips:[],martial:[],crafts:[],arts:[]},wikiRowsMemo=null,wikiKoMemo=null,koreanWiki=[],v620Wiki=null;
const window={NANGMAN_V620_BUFF_KO:{'1':[123,'','not-an-icon'],'2':['한국어 상태','','icon_buff_22']},NANGMAN_54506_BUFF_KO:{'1':['이전 한국어 명칭','설명','icon_buff_01']}},equalWikiRefs=(a,b)=>!!a&&a.length===b.length&&a.every((x,i)=>x===b[i]);`+
take('function wikiRows(){','function wikiImage(')+
`const initial=wikiRows();if(initial.length!==1||initial[0].id!=='2')throw Error('numeric placeholder in fallback catalogue');
window.NANGMAN_V620_BUFF_KO['3']=['추가 상태','','icon_buff_03'];wikiRowsMemo=null;wikiKoMemo=null;
if(wikiRows().length!==2)throw Error('fallback catalogue stale after additional reference data');
wikiSource={buff:[{id:1,n:123,icon:'icon_buff_99'},{id:4,n:456}]};const rows=wikiRows(),ko=wikiKoMap();
if(wikiName(rows[0],ko)!=='이전 한국어 명칭'||wikiSourceIcon(rows[0])!=='icon_buff_01')throw Error('valid previous data discarded');
if(wikiName(rows[1],ko)!=='한국판 명칭 미확인')throw Error('numeric original displayed');`)();
console.log('PASS status fallback refresh, Korean name validation and verified icon fallback');
const wikiEffectsCode=fs.readFileSync(path.join(__dirname,'../data/wiki-status-effects-ko.js'),'utf8'),wikiEffectsWindow={};
new Function('window',wikiEffectsCode)(wikiEffectsWindow);
const wikiEffects=wikiEffectsWindow.NANGMAN_STATUS_EFFECTS_KO;
const sourceGuideWindow={};
new Function('window',fs.readFileSync(path.join(__dirname,'../data/wiki-status-v620.js'),'utf8'))(sourceGuideWindow);
new Function('window',fs.readFileSync(path.join(__dirname,'../data/wiki-status-v620-additional.js'),'utf8'))(sourceGuideWindow);
const guideRecords=sourceGuideWindow.NANGMAN_V620_BUFF_KO;
const sourceGuides={1022:"9%",1464:"기혈 1.5%",2883:"1턴 감소",2887:"최대 기혈 비례",2888:"정진 점수",2902:"사방사상",2906:"호일당공 발동 확률",2909:"현재 기혈 비례",2915:"최대 기혈의 2%",2916:"기절 상태를 해제",2918:"회복 수치는 다릅니다",2919:"진원 15점",2921:"모든 아군의 기혈",2930:"고정 회복량으로 단정하지",2931:"숨은 상태(2906)",2932:"진원 감소량",3224:"피해 감면",3363:"삼라 또는 만상",370:"신불귀위",371:"적용량과 단위는 미확인",497:"만도(493)",1008:"기혈 회복",1670:"내부 계수",2371:"태허신오 상태 제거",2607:"5%",2610:"정확한 회복량은 미확인",2612:"10%",2613:"사투(2605)",2817:"점촉연등(2805)",2826:"연출·메시지",3047:"개별 능력치 보정량",3365:"조화 9중첩",4018:"위치 변경",254:"자폭",418:"현명내기 3중첩",918:"추가 피해와 기혈 회복",1514:"진원 20점",2609:"아군 전체",2616:"랑서 제거",2804:"명중 증가 설정은 15%",2805:"명중 증가 설정은 30%",2806:"명중 증가 설정은 45%",2816:"재사용 대기시간 2턴",2840:"1개",2841:"1개",3212:"즉시 기혈 회복",7209:"최대 3중첩",7210:"최대 3중첩",247:"기혈 50% 미만",272:"보호막과 인내",286:"기혈과 진원",296:"기혈 감소",297:"기혈 감소",318:"상태이상 정화",342:"추가 피해",362:"기혈 50% 미만",417:"회피파기 10%",606:"출혈 중인 적",780:"현재 기혈 감소",785:"동료의 부정적 효과",787:"동료의 부정적 효과",788:"동료의 부정적 효과",920:"현재 기혈",1404:"수춘도경을 소모",1461:"세묵진봉",1560:"기혈 감소",1596:"기혈 감소",1820:"혼원기경 4중첩",1821:"1턴 감소",1822:"적양태 4중첩",2098:"갈혈 4중첩",2369:"기혈 손실 기록",2405:"탕마경 제거",2856:"진원 150 이상",3188:"기혈 30% 이하",4011:"최대 4중첩",7523:"동풍운 5중첩",7603:"혼합 독",29020:"진원을 감소",273:"현재 진원",287:"저항 10%",291:"공격력 3%",292:"방어력 50%",293:"방어 15%",328:"나운식",334:"기혈을 회복",349:"집기 5점",350:"공격력 8%",452:"속도·명중·집기",711:"현재 진원",830:"인내 200점",872:"진상 피해",919:"기혈을 회복",941:"명중이 15%",1001:"방어를 25%",1002:"방어를 35%",1216:"진원 25점",1512:"기혈을 10%",2169:"진원 8점",2570:"각각 하나씩",2857:"2턴",329:'막기',891:'피해면역이 12%',917:'1개',949:'진원 10점',1813:'1.5%',1814:'증가량은 미확인',1815:'집기가 1점',2174:'40% 미만',2823:'기혈 일부',2827:'진원 10점',315:'만법귀일',510:'삼청검기',2808:'50%',226:"선생선멸",256:"양기가",257:"음기가",277:"혈독",344:"진원 20점",782:"최대 기혈의 4%",934:"진원 8점",943:"명해진기",1020:"최대 기혈의 6%",1125:"기혈과 진원",1307:"초식 사용 후"};
for(const [id,fragment] of Object.entries(sourceGuides)){
 const record=guideRecords[id],meta=record?.[3];
 if(!meta||record[1]!==''||!wikiEffects.resolve(id,'',meta,{}).includes(fragment))throw Error('missing original status guide '+id);
 if(wikiEffects.resolve(id,'',null,{})!=='')throw Error('status guide without source metadata '+id);
 if(wikiEffects.resolve(id,'기존 설명',meta,{})!=='기존 설명')throw Error('status guide overwrote description '+id);
 if(wikiEffects.resolve(id,'',{...meta,buff_round:999},{})!=='')throw Error('status guide accepted mismatched metadata '+id);
}
console.log('PASS 125 exact-source missing status guides and 500 metadata/description guards');

{
 const r=guideRecords[324],meta=r?.[3];
 if(!r||r[0]!=='진상 (반야장경)'||r[2]!==''||meta?.buff_type_1!=='hp'||meta.buff_fudu_1!==-0.025||!r[1].includes('무형 정진'))throw Error('unnamed original 324 recovery');
 if(!wikiEffects.details(324,meta,{}).join(' ').includes('2.5% 감소'))throw Error('unnamed original status effect missing');
 const martial={};new Function('window',fs.readFileSync(path.join(__dirname,'../data/wiki-martial-player-ko.js'),'utf8'))(martial);
 const rows=Object.values(martial.NANGMAN_MARTIAL_PLAYER_KO),p=rows.find(x=>x.id===21170);
 if(!p.moves.some(x=>x.id===21174&&x.fields.buff===324)||!p.upgrades.some(x=>x.id===211703&&x.buff===324))throw Error('unnamed status reference missing');
 const refIds=new Set();
 for(const parent of rows){
  for(const m of [...parent.moves,...parent.variants])for(const id of [m.fields?.buff].flat())if(Number.isInteger(id)&&id>=100)refIds.add(id);
  for(const u of parent.upgrades){const v=u.buff,ids=Number.isInteger(v)?[v]:Array.isArray(v)?v.length===3&&v.every(Number.isInteger)?[v[0]]:v.map(x=>Array.isArray(x)?x[0]:x):[];for(const id of ids)if(Number.isInteger(id)&&id>=100)refIds.add(id);}
 }
 for(const id of refIds){const record=guideRecords[id];if(!record||(!record[1]&&!wikiEffects.resolve(id,'',record[3],{})))throw Error('player linked status missing '+id);}
 console.log('PASS all '+refIds.size+' distinct player move and upgrade status references have descriptions');
}


for(const id of [2888,2887,2918,2909,3363,2932,2921,2930,3224]){
 const meta=guideRecords[id]?.[3];
 if(!meta)throw Error('original point-scaled status missing '+id);
 const actual=wikiEffects.details(id,meta,{}).join(' ');
 if(!actual.includes('정진 점수에 따른 보정')||!actual.includes('무학 정진 효과 참조'))throw Error('default status treated as final amount '+id);
 if(wikiEffects.details(id,{...meta,buff_fudu_1:7},{}).join(' ').includes('정진 점수'))throw Error('changed metadata suppressed '+id);
 if(wikiEffects.details(99999,meta,{}).join(' ').includes('정진 점수'))throw Error('unrelated status suppressed '+id);
}
console.log('PASS nine point-scaled source status defaults do not appear as fixed final amounts');


for(const id of [1746,29020]){
 const meta=guideRecords[id]?.[3];
 if(meta?.buff_type_1!=='mp'||meta?.buff_fudu_1!==-9.9)throw Error('original uncertain drain signature '+id);
 if(wikiEffects.details(id,meta,{}).join(' ')!=='진원 감소 (정확한 적용량 미확인)')throw Error('uncertain drain unit inferred '+id);
 if(wikiEffects.resolve(id,'진원 {buff_fudu_1} 감소',meta,{}).includes('9.9'))throw Error('uncertain drain placeholder inferred '+id);
 if(!wikiEffects.details(id,{...meta,buff_fudu_1:-10},{}).join(' ').includes('10점 감소'))throw Error('unrelated changed drain suppressed '+id);
}
if(!wikiEffects.details(99999,{buff_type_1:'mp',buff_fudu_1:-9.9},{}).join(' ').includes('9.9점 감소'))throw Error('unrelated value suppressed');
console.log('PASS exact uncertain mana-drain records without guessed units');

{
 const meta=guideRecords[371]?.[3];
 if(meta?.buff_type_1!=='mp'||meta?.buff_fudu_1!==1.01)throw Error('original return signature');
 if(wikiEffects.details(371,meta,{}).join(' ')!=='귀환 효과 (기혈·진원 적용량 미확인)')throw Error('conflicting return displays unsupported points');
 if(wikiEffects.resolve(371,'진원 {buff_fudu_1} 증가',meta,{}).includes('1.01'))throw Error('conflicting return placeholder inferred');
 if(!wikiEffects.details(371,{...meta,buff_fudu_1:2},{}).join(' ').includes('2점 증가'))throw Error('changed return suppressed');
 if(!wikiEffects.details(99999,meta,{}).join(' ').includes('1.01점 증가'))throw Error('unrelated return suppressed');
 console.log('PASS conflicting original HP/MP return description preserves uncertainty');
}



const sparseBuff={buff_type_2:'atk',buff_fudu_2:0.2,buff_round:999};
if(wikiEffects.resolve(1,'첫째 {buff_fudu_1}, 둘째 {buff_fudu_2}',sparseBuff,{fx:[['def',0.5]]})!=='첫째 조건에 따른 수치, 둘째 20%')throw Error('borrowed absent source slot');
if(wikiEffects.resolve(1,'{buff_fudu_1}',{buff_type_1:'unknown_key',buff_fudu_1:5},{})!=='조건에 따른 수치')throw Error('unknown effect number');
if(wikiEffects.resolve(1,'{buff_fudu_1}',null,{fx:[['atk',0.2]]})!=='20%')throw Error('reference row fallback');
if(wikiEffects.resolve(1,'{buff_round}턴',sparseBuff,{}).includes('999')||wikiEffects.resolve(1,'{buff_round}턴',{buff_round:5},{})!=='5턴')throw Error('duration sentinel');
console.log('PASS exact buff placeholder slots and conservative duration formatting');

const mismatchedStatusSlots=[
 [754,'방어가 {buff_fudu_1} 감소',{buff_type_1:'yun',buff_type_2:'def',buff_fudu_2:-0.2},'방어가 20% 감소'],
 [31038,'명중이 {buff_fudu_3} 증가',{buff_type_1:'hp_max',buff_type_2:'rating',buff_fudu_2:0.06},'명중률이 6% 증가'],
 [31039,'명중이 {buff_fudu_4} 증가',{buff_type_1:'hp_max',buff_type_2:'rating',buff_fudu_2:0.08},'명중률이 8% 증가']
];
for(const [id,desc,meta,expected] of mismatchedStatusSlots){
 if(wikiEffects.resolve(id,desc,meta,{})!==expected)throw Error('source-confirmed status slot '+id);
 if(!wikiEffects.resolve(99999,desc,meta,{}).includes('조건에 따른'))throw Error('unrelated status slot '+id);
}
if(!wikiEffects.resolve(754,'방어가 {buff_fudu_1} 감소',{buff_type_1:'yun',buff_type_2:'atk',buff_fudu_2:-0.2},{}).includes('조건에 따른'))throw Error('mismatched field guard');
console.log('PASS source-confirmed status slot corrections');

new Function('take',
 `let wikiSource={crafts:[{id:301,icon:301},{id:301,icon:999}],arts:[{id:301,icon:309}]};
 const wikiFallbackSource=null,window={},escape=String;`+
 take('function wikiSourceIcon(','window.nangmanWikiIconFallback=function')+
 `const x={id:'301',cat:'craft',source:'crafts',obj:{}};
 if(wikiSourceIcon(x)!==301||!wikiImage(x).endsWith('/skill/301.png'))throw Error('skill icon first match');
 if(wikiSourceIcon({...x,source:'arts'})!==309)throw Error('skill category separation');
 if(wikiImage({...x,id:'999'}))throw Error('unknown skill icon');
 wikiSource={crafts:[{id:301,icon:302}]};
 if(wikiSourceIcon(x)!==302||!wikiImgTag(x).includes('/skill/302.png'))throw Error('skill source revision');
 `)(take);
console.log('PASS indexed skill icon source isolation and revision');

for(const [key,value,expected] of [['atk',1,'100%'],['mp_back',2,'2점'],['gangqi',-200,'−200점']]){
 if(wikiEffects.resolve(1,'{buff_fudu_1}점수',{buff_type_1:key,buff_fudu_1:value},{})!==expected)throw Error('full Korean point suffix '+key);
}
new Function('api',
`const window={NANGMAN_STATUS_EFFECTS_KO:api,NANGMAN_V620_BUFF_KO:{'1':['검증','','',{buff_type_1:'atk',buff_fudu_1:0.2,buff_round:2}]}},escape=String,wikiOriginalEquipEffects={};`+
take('function wikiHasChinese(','function wikiSourceIcon(')+
take('function wikiEffectDescription(','function wikiFormatField(')+
`const row=(id,desc,fx,round)=>({id:String(id),key:'buff:'+id,source:'buff',obj:{desc,fx,round}}),ko=new Map();
if(wikiDescription(row(1,'공격 {buff_fudu_1}',[['atk',0.3]],3),ko)!=='공격 20%')throw Error('verified source priority');
if(!wikiDescription(row(2,'공격 {buff_fudu_1}',[['atk',0.3]],3),ko).includes('다른 버전 참고 수치'))throw Error('unverified inline value');
const x=row(3,'',[['atk',0.3]],3),description=wikiDescription(x,ko);
if(!description.startsWith('다른 버전의 참고 효과:'))throw Error('unverified fallback value');
if(wikiEffectDescription(x,description).includes('<p>공격력 30% 증가</p>'))throw Error('duplicate fallback effect');
if(!wikiEffectDescription(row(4,'',[],3)).includes('지속 시간 미확인'))throw Error('unverified duration alone');
`)(wikiEffects);
console.log('PASS Korean unit suffix and reference-only status provenance');






await new Function('return (async()=>{'+
`let v='character',wikiLoadPromise=null,wikiOriginalLoad=null,fail=true,redraw=0,namesCalls=0,refCalls=0;const wikiReferenceState={names:false,reference:false,error:'',attempt:0},wikiDataViews=new Set(['character']),featureLoads=new Map(),ensureFeatureScripts=()=>{},scheduleWikiRedraw=()=>redraw++,window={dispatchEvent(){}};
class CustomEvent{constructor(type,options){}}
const namesImport=()=>{namesCalls++;return Promise.resolve({loadKoreanWikiNames:()=>[]})},refImport=()=>{refCalls++;return fail?Promise.reject(Error('offline')):Promise.resolve({loadV620KoreanReference:()=>({})})};`+
take('function retryWikiReferences(){','// Feature-only classic scripts').replace(/import\('\.\/data\/korean-wiki-index\.js'\+\(wikiReferenceState\.attempt\?'\?retry='\+wikiReferenceState\.attempt:''\)\)/,'namesImport()').replace(/import\('\.\/data\/v620-korean-reference\.js'\+\(wikiReferenceState\.attempt\?'\?retry='\+wikiReferenceState\.attempt:''\)\)/,'refImport()')+
`ensureWikiData();const first=wikiLoadPromise;ensureWikiData();if(wikiLoadPromise!==first)throw Error('duplicate load');await first;
if(!wikiReferenceState.names||wikiReferenceState.reference||!wikiReferenceState.error)throw Error('partial failure');
ensureWikiData();if(refCalls!==1)throw Error('automatic retry loop');fail=false;retryWikiReferences();ensureWikiData();await wikiLoadPromise;
if(namesCalls!==1||refCalls!==2||wikiReferenceState.error||!wikiReferenceState.reference||wikiReferenceState.attempt!==1)throw Error('retry successful references unnecessarily');})()`)();
console.log('PASS explicit retry of failed wiki reference only');
await new Function('return (async()=>{'+
`let wikiSelectedCategory='buff',v='wiki',redraw=0,fail=true;const window={},requests=[],scheduleWikiRedraw=()=>redraw++,document={createElement:()=>({remove(){}}),head:{appendChild(script){requests.push(script.src);if(fail&&script.src.includes('icons-03'))script.onerror();else script.onload();}}};`+
take('const wikiIconGroups=','// One immutable catalogue revision')+
`ensureWikiOriginalBuffIcons();ensureWikiOriginalBuffIcons();await Promise.resolve();await Promise.resolve();
if(requests.length!==19||window.__nangmanBuffIconsLoaded!==18||!wikiIconLoadError())throw Error('partial icon failure');
ensureWikiOriginalBuffIcons();if(requests.length!==19)throw Error('automatic retry loop');
fail=false;retryWikiIcons();ensureWikiOriginalBuffIcons();await Promise.resolve();await Promise.resolve();
if(requests.length!==20||!requests.at(-1).includes('icons-03')||window.__nangmanBuffIconsLoaded!==19||wikiIconLoadError())throw Error('retry only failed shard');
wikiSelectedCategory='craft';ensureWikiOriginalBuffIcons();await Promise.resolve();await Promise.resolve();
wikiSelectedCategory='arts';ensureWikiOriginalBuffIcons();if(requests.length!==26||window.__nangmanSkillIconsLoaded!==6)throw Error('shared skill icon group');})()`)();
console.log('PASS wiki icon partial failure, explicit retry and shared skill group');
await new Function('return (async()=>{'+
`let ready=false,removed=0;const requests=[],document={createElement:()=>({remove(){removed++}}),head:{append(script){requests.push(script)}}};`+
take('const wikiClassicPending=','function retryWikiReferences(')+
`const first=loadWikiClassic('data.js',()=>ready),second=loadWikiClassic('data.js',()=>ready);
if(first!==second||requests.length!==1)throw Error('duplicate in-flight source');
requests[0].onload();let rejected=false;try{await first}catch(e){rejected=true}
if(!rejected||removed!==1)throw Error('invalid loaded source accepted');
const retry=loadWikiClassic('data.js',()=>ready);ready=true;requests[1].onload();await retry;
await loadWikiClassic('data.js',()=>ready);if(requests.length!==2)throw Error('reload ready source');})()`)();
console.log('PASS wiki classic source validation and in-flight deduplication');



new Function(
`let calls=0;const RK237={clMode:'all',clScan:200,clCostMode:false},rkClSeq237=(seed,n)=>{calls++;return Array.from({length:n},(_,i)=>i%4+1)},nativeDetailCards=()=>{},chips=()=>{},esc=String;
const buttons=[{dataset:{eqPage:'detail-cl:prev'}},{dataset:{eqPage:'detail-cl:next'}}],fields=new Map(),h={innerHTML:'',querySelectorAll:()=>buttons,querySelector(k){if(!fields.has(k))fields.set(k,{});return fields.get(k);}},o={},e={S:1,level:0},cfg={lv:100};`+
eqTake('function eqPageBounds(','function paintResults()')+
eqTake('function rkPaintCl237(','function searchPenInfo270(')+
`rkPaintCl237(h,o,e,cfg);if(calls!==1||!h.innerHTML.includes('일반 50 · 양호 50 · 우수 50 · 완벽 50'))throw Error('strength summary');
buttons[1].onclick();if(calls!==1||o._nativeClPage!==2||!h.innerHTML.includes('<td>101</td>'))throw Error('strength next page replay');
buttons[0].onclick();if(calls!==1||o._nativeClPage!==1)throw Error('strength previous page replay');
fields.get('#dclscan').onchange({target:{value:40}});if(calls!==2||!h.innerHTML.includes('앞 40회'))throw Error('strength range invalidation');`)();
new Function(
`let calls=0;const RK237={mjN:150,mjShowAll:true},mat={id:1,name:'합성 재료'},specialMaterialsForEquip=()=>[mat],specialMaterialProperties=()=>[{prop:'atk_add'}],rkPreferredMjMaterial242=()=>({prop:'atk_add',mat}),clone=x=>({...x}),EQUIP_DATA={equipment:{}},rkMjLevelInfo273=()=>({canAscend:false}),rkMjSequence273=(e,m,n)=>{calls++;return Array.from({length:n},(_,i)=>({at:i+1,value:i+1,prop:'atk_add',stones:i+1,pct:100,q:0}))},nativeDetailCards=()=>{},esc=String,formatPropValue=(p,v)=>String(v),propLabel218=String;
const buttons=[{dataset:{eqPage:'detail-mj:prev'}},{dataset:{eqPage:'detail-mj:next'}}],fields=new Map(),h={innerHTML:'',querySelectorAll:()=>buttons,querySelector(k){if(!fields.has(k))fields.set(k,{});return fields.get(k);}},o={},e={id:1},cfg={};`+
eqTake('function eqPageBounds(','function paintResults()')+
eqTake('function rkPaintMj237(','function rkClPerfectMinCost259(')+
`rkPaintMj237(h,o,e,cfg);if(calls!==1||o._nativeMjPage!==1)throw Error('mangjing initial');
buttons[1].onclick();if(calls!==1||o._nativeMjPage!==2||!h.innerHTML.includes('<td>101</td>'))throw Error('mangjing next page replay');
buttons[0].onclick();if(calls!==1||o._nativeMjPage!==1)throw Error('mangjing previous page replay');
fields.get('#dmjn').onchange({target:{value:20}});if(calls!==2)throw Error('mangjing range invalidation');`)();
console.log('PASS detail pagination reuses current sequences and recalculates changed range');

const optimizedCostSource=eqTake('function rkClPerfectMinCost259(','function rkClPerfectMinHtml259(');
const baselineCostSource=optimizedCostSource.replace(/\/\/ Cost tables depend only[\s\S]*?(?= const better=)/,
 'const minAdvance=(lv)=>{let z=0;for(let L=lv+1;L<=15;L++){const c=rkCuilianCost233(cfg.lv,L);if(!c)return Infinity;z+=moneyCost(c)}return z};\n').replace('const c=costAt(st.level+1);','const c=rkCuilianCost233(cfg.lv,st.level+1);');
if(baselineCostSource===optimizedCostSource||baselineCostSource.includes('costAt('))throw Error('strength baseline setup');
const strengthHarness=source=>new Function(`let calls=0;const RK_CL_PRICE237={1:3,2:5};const rkCuilianCost233=(lv,L)=>{calls++;return {mat:L%2+1,num:L+1,silver:lv+L};};const rkWsel228=(seed,weights)=>{const n=(seed*48271)%2147483647;return {seed:n,index:n%100<10?3:n%100<30?2:n%100<60?1:0};};const rkCuilianGain233=(grade,lvl)=>grade*lvl;`+source+`;return {run:(e,cfg)=>rkClPerfectMinCost259(e,cfg),calls:()=>calls};`)();
const oldStrength=strengthHarness(baselineCostSource),newStrength=strengthHarness(optimizedCostSource);
let strengthCases=0;
for(const seed of [1,2,7,91,1234,99991,1000003])for(const level of [0,5,10,14,15])for(const lv of [80,90,100]){
 const e={S:seed,level,lv_prop:level*5},cfg={lv};
 if(JSON.stringify(oldStrength.run(e,cfg))!==JSON.stringify(newStrength.run(e,cfg)))throw Error('strength cost path changed');
 strengthCases++;
}
if(newStrength.calls()>=oldStrength.calls())throw Error('strength cost memo did not reduce calls');
console.log('PASS strength perfect path parity',strengthCases,'cases; cost lookups',oldStrength.calls(),'->',newStrength.calls());

const tigerSource=fs.readFileSync(path.join(__dirname,'../engine/tiger-native.js'),'utf8');
const tigerTake=(a,b)=>{const i=tigerSource.indexOf(a),j=tigerSource.indexOf(b,i);if(i<0||j<0)throw Error('Missing tiger source: '+a);return tigerSource.slice(i,j);};
new Function(`const document={createElement:()=>({style:{},children:[],append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes},setAttribute(){}})};let worker={terminate(){terminated++}},terminated=0;`+
tigerTake(' const pageSize=100;','    function root(data)')+
`const host=document.createElement('div');let paints=0;mountPages(host,Array.from({length:200},(_,i)=>i+1),rows=>{paints++;return rows.join(',')});
const [content,nav]=host.children,[prev,status,next]=nav.children;
if(content.innerHTML.split(',').length!==100||!prev.disabled||next.disabled)throw Error('first page');
next.onclick();
if(content.innerHTML!==Array.from({length:100},(_,i)=>101+i).join(',')||!next.disabled||status.textContent!=='2 / 2 페이지 · 200회')throw Error('last page');
next.onclick();if(paints!==2)throw Error('page boundary');prev.onclick();if(content.innerHTML.split(',')[0]!=='1')throw Error('previous page');
releaseWorker();releaseWorker();if(terminated!==1||worker!==null)throw Error('worker release');`)();
console.log('PASS tiger 200-round pagination boundaries and idempotent worker release');
const dropWorkerSource=fs.readFileSync(path.join(__dirname,'../engine/drop-native.js'),'utf8');
const workerTake=(source,a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i);if(i<0||j<0)throw Error('missing transport source '+a);return source.slice(i,j)};
new Function(
`const targets=[{npcId:1},{npcId:2},{npcId:3}],names={},picker={value:'0',replaceChildren(){this.options=[]},add(x){this.options.push(x)}},Option=function(label,value){this.label=label;this.value=value};
let archive=null,valid=new Set(),configured=0;const ready=(t,s)=>s,open=t=>valid.has(t.npcId),configure=()=>configured++;`+
workerTake(dropWorkerSource,' function refresh(){const previous=picker.value;',' function paint(){')+
`refresh();if(picker.value!=='0')throw Error('no save initial target');
archive={};valid=new Set([2,3]);refresh();if(picker.value!=='1')throw Error('first available target ignored');
picker.value='2';refresh();if(picker.value!=='2')throw Error('valid selection lost');
valid=new Set([1]);refresh();if(picker.value!=='0')throw Error('invalid previous save selection retained');
valid=new Set();picker.value='1';refresh();if(picker.value!=='1')throw Error('no available target should retain existing selection');
picker.value='999';refresh();if(picker.value!=='0'||configured!==6)throw Error('invalid index not repaired');`)();
console.log('PASS field selector chooses available targets and preserves valid selections');
const workerFixture=`const nodes=new Map(),workers=[];let shouldThrow=false,postThrow=false;
const $=id=>{if(!nodes.has(id))nodes.set(id,{value:'5',textContent:'',children:[],replaceChildren(){this.children=[]}});return nodes.get(id)};
const document={baseURI:'https://example.invalid/'};
class URL{constructor(path,base){this.path=path;this.base=base}}
class Worker{constructor(){if(shouldThrow)throw Error('startup');workers.push(this);this.terminated=0}postMessage(x){if(postThrow)throw Error('post');this.sent=x}terminate(){this.terminated++}}
let request=0,worker=null,state={},saveState={},busy=false,renders=0;
const integer=(x,d)=>Number(x)||d,setBusy=b=>busy=b,render=()=>renders++,renderTables=()=>renders++;
`;
new Function(workerFixture+
tigerTake(' function releaseWorker(){','    function root(data)')+
tigerTake(' function calculate(op){'," $('btnSearch').onclick=")+
`calculate('preview');const first=workers.at(-1),late=first.onmessage,id=first.sent.id;first.onmessageerror();
if(busy||worker||first.terminated!==1||first.onmessage!==null||!$('previewNotice').textContent.includes('읽지'))throw Error('tiger transport failure');
calculate('preview');const second=workers.at(-1);late({data:{id,result:[]}});if(renders||worker!==second||!busy)throw Error('tiger stale callback');
const finished=second.onmessage;finished({data:{id:second.sent.id,result:[]}});finished({data:{id:second.sent.id,result:[]}});if(renders!==1||worker||busy||second.terminated!==1)throw Error('tiger duplicate result');
shouldThrow=true;calculate('route');if(busy||worker||!$('searchMessage').textContent.includes('시작'))throw Error('tiger startup recovery');
shouldThrow=false;postThrow=true;calculate('preview');if(busy||worker||workers.at(-1).terminated!==1)throw Error('tiger post failure');`)();
new Function(workerFixture+
workerTake(dropWorkerSource,' const release=()=>',' function refresh(data)')+
`const renderRegion=()=>renders++;`+
workerTake(dropWorkerSource," $('treasureForm').onsubmit=", " for(const id of ['treasureToday'")+
`const submit=()=>$('treasureForm').onsubmit({preventDefault(){}});submit();const first=workers.at(-1),late=first.onmessage,id=first.sent.id;first.onmessageerror();
if(worker||first.terminated!==1||first.onmessage!==null||$('treasureRun').disabled||!$('treasureResult').textContent.includes('읽지'))throw Error('treasure transport failure');
submit();const second=workers.at(-1);late({data:{id,result:{results:{a:{}}}}});if(renders||worker!==second)throw Error('treasure stale callback');
const finished=second.onmessage;finished({data:{id:second.sent.id,result:{today:1,daily:1,results:{a:{}}}}});finished({data:{id:second.sent.id,result:{results:{a:{}}}}});if(renders!==1||worker||second.terminated!==1)throw Error('treasure duplicate result');
submit();const third=workers.at(-1);third.onmessage({data:{id:third.sent.id,result:null}});if(worker||!$('treasureResult').textContent.includes('형식'))throw Error('treasure malformed result');
shouldThrow=true;submit();if(worker||$('treasureRun').disabled||!$('treasureResult').textContent.includes('시작'))throw Error('treasure startup recovery');
shouldThrow=false;postThrow=true;submit();if(worker||workers.at(-1).terminated!==1)throw Error('treasure post failure');`)();
console.log('PASS tiger and treasure worker error, stale callback, duplicate result and startup recovery');


const purpleSource=fs.readFileSync(path.join(__dirname,'../engine/purple-view-native.js'),'utf8');
const purpleTake=(a,b)=>{const i=purpleSource.indexOf(a),j=purpleSource.indexOf(b,i);if(i<0||j<0)throw Error('Missing purple source: '+a);return purpleSource.slice(i,j);};
new Function(`let writes=0,countRenderedModel=null,model={all:[{id:1,grade:1},{id:1,grade:4},{id:2,grade:4}]};const fields={countDetails:{open:false},countTable:{set innerHTML(v){writes++;this.html=v}}},$=id=>fields[id],colors=['백색','녹색','청색','자색'],esc=String,engine={itemName:String};`+
purpleTake(' function renderCounts(){',' function renderTimeline(){')+
`renderCounts();if(writes)throw Error('closed count');fields.countDetails.open=true;renderCounts();if(writes!==1||!fields.countTable.html.includes('<tfoot><tr><th>합계</th><td>1</td><td>0</td><td>0</td><td>2</td><td>3</td>'))throw Error('grade totals');fields.countDetails.open=false;renderCounts();fields.countDetails.open=true;renderCounts();if(writes!==1)throw Error('reopen recompute');model={all:[]};renderCounts();if(writes!==2||countRenderedModel!==model)throw Error('new forecast');`)();
console.log('PASS purple count cache and forecast invalidation');

new Function(`const create=(tag)=>({tag,childNodes:[],open:false,append(...n){this.childNodes.push(...n)},replaceChildren(){this.childNodes=[]},addEventListener(k,fn){this[k]=fn}}),document={createElement:create},host=create('div'),panel=create('section'),$=id=>id==='timeline'?host:panel,gates=[],fields=['십방집'],cfg={'십방집':273},gateTotal=()=>0,colors=['백색','녹색','청색','자색'],engine={itemName:String};
let model={days:1,all:Array.from({length:273},(_,i)=>({kind:'field',place:'십방집',id:4022,grade:1,turn:i+1,_seq:i})),groups:new Map()};
`+purpleTake('function forecastTimeline(','// Cache only')+purpleTake(' function renderTimeline(){',' function selectGroup(')+`
renderTimeline();const detail=host.childNodes[1],body=detail.childNodes[1];if(body.childNodes.length)throw Error('closed timeline rendered');detail.open=true;detail.toggle();
const block=body.childNodes[0],table=block.childNodes[1],tbody=table.childNodes[1],nav=block.childNodes[2],[prev,info,next]=nav.childNodes;
if(tbody.childNodes.length!==100||!prev.disabled||info.textContent!=='1 / 3')throw Error('first 100 timeline rows');
next.onclick();if(tbody.childNodes.length!==100||tbody.childNodes[0].childNodes[0].textContent!=='101'||info.textContent!=='2 / 3')throw Error('second timeline page');
next.onclick();if(tbody.childNodes.length!==73||tbody.childNodes[72].childNodes[0].textContent!=='273'||!next.disabled)throw Error('timeline final page');
prev.onclick();if(tbody.childNodes[0].childNodes[0].textContent!=='101')throw Error('timeline previous page');
model={...model};next.onclick();if(tbody.childNodes[0].childNodes[0].textContent!=='101')throw Error('stale timeline changed');
`)();
console.log('PASS lazy purple timeline 100/100/73 rows and stale forecast guard');

{
 const createDetailReader=new Function(purpleTake('function createPurpleDetailReader(','export function createPurpleView(')+'return createPurpleDetailReader')();
 const reads=[],rolls=[],options=[];
 const detailEngine={itemName:()=> '합성 장비',eds:(id,n)=>{rolls.push(n);if(n===2)return null;if(n===7)throw Error('synthetic Eds failure');return {value:n,cz:n===6?0:n,mj:n}},options:(id,n)=>{options.push(n);if(n===8)throw Error('synthetic option failure');return {equipmentS:n,base:{atk:n},slots:Array.from({length:n===3?2:3},(_,i)=>({key:'atk',value:n===5&&i===1?null:n+i}))}}};
 const readDetail=createDetailReader(detailEngine,{equipment:{4022:{lv:90,type:1}}},{id:4022},n=>{reads.push(n);return n===4?null:n===9?{ok:false,why:'unreachable'}:{ok:true,ops:[]}},1,180);
 if(readDetail(0)!==null||readDetail(1.5)!==null)throw Error('invalid ordinal accepted');
 const first=readDetail(1);if(!first.item||first.item._edsPosition!==1||first.item.CZSeed!==1||first.item.exts.length!==3||readDetail(1)!==first)throw Error('detail snapshot mismatch');
 for(let n=2;n<=9;n++){const x=readDetail(n);if(x.item)throw Error('unavailable detail accepted '+n);}
 if(!readDetail(7).error||!readDetail(8).error||readDetail(181).item)throw Error('detail failures not isolated');
 if(reads.filter(n=>n===1).length!==1||rolls.includes(4)||rolls.includes(9)||options.includes(2))throw Error('redundant or invalid option calculation');
 for(let n=10;n<=100;n++)readDetail(n);
 const beforeReturn=reads.length;for(let n=1;n<=100;n++)readDetail(n);if(reads.length!==beforeReturn)throw Error('100-row return recalculated visible predictions');
 for(let n=101;n<=180;n++)readDetail(n);
 const recent=readDetail(180);if(readDetail(180)!==recent)throw Error('recent prediction lost');
 const evicted=reads.length;readDetail(1);if(reads.length!==evicted+1)throw Error('detail cache is not bounded');
 console.log('PASS purple detail reader validity, option failure isolation and bounded page reuse');
}
new Function(`let target={},other={},model={groups:new Map([[1,[target,other]]])},groupId=1,targetIndex=0,disposed=false,detailReturn=null,scrolled=0;const button={isConnected:true,disabled:false,scrollIntoView(){scrolled++}},shadow={querySelector:s=>s==='[data-ordinal="13"]'?button:null};`+
purpleTake(' function restoreListPosition(){',' let forecastDirty=false;')+
`detailReturn={snapshot:model,target,ordinal:13};if(!restoreListPosition()||scrolled!==1||detailReturn!==null)throw Error('selected route not restored');
if(restoreListPosition()||scrolled!==1)throw Error('return marker consumed twice');
detailReturn={snapshot:model,target,ordinal:13};targetIndex=1;if(restoreListPosition())throw Error('stale target restored');
targetIndex=0;detailReturn={snapshot:{},target,ordinal:13};if(restoreListPosition())throw Error('stale model restored');
detailReturn={snapshot:model,target,ordinal:13};button.disabled=true;if(restoreListPosition())throw Error('disabled route restored');
button.disabled=false;detailReturn={snapshot:model,target,ordinal:13};disposed=true;if(restoreListPosition()||scrolled!==1)throw Error('disposed route restored');`)();
console.log('PASS purple selected ordinal return and stale target/save guards');
new Function(`const target={id:4022,place:'새북',kind:'field',turn:1,_seq:0},items=[target,...Array.from({length:229},(_,i)=>({id:4022,place:'십방집',kind:'field',turn:i+1,_seq:i+1}))];
let model={days:1,groups:new Map([[4022,[target]]]),allById:new Map([[4022,items]])},saveRef={},groupId=4022,targetIndex=0,page=1,disposed=false,routeReader=null,detailReturn=null,opened=null,buttons=[],scrolls=[];
const pageSize=100,equipmentData={equipment:{4022:{lv:90,type:1}}},esc=String,format=(k,v)=>String(v);
const engine={itemName:()=> '합성 장비',placeRound:()=> '새북 1회',planPage:(t,first,last)=>new Map(Array.from({length:last-first+1},(_,i)=>[first+i,{ok:true,ops:['합성 경로']} ])),eds:(id,n)=>n===101?null:{value:n,cz:n,mj:n},options:(id,n)=>({equipmentS:n,slots:Array.from({length:n===102?2:3},(_,i)=>({key:'atk',name:'공격',position:i+1,value:n+i}))})};
const nodes={targetMeta:{},pageInfo:{},prev:{},next:{},status:{},routes:{set innerHTML(html){buttons=[...html.matchAll(/data-ordinal="([0-9]+)"([^>]*)>/g)].map(m=>({dataset:{ordinal:m[1]},disabled:m[2].includes('disabled'),isConnected:true,scrollIntoView(){scrolls.push(Number(this.dataset.ordinal))}}))}}};
const $=id=>nodes[id],shadow={querySelectorAll:()=>buttons,querySelector:selector=>buttons.find(b=>selector==='[data-ordinal="'+b.dataset.ordinal+'"]')};
const onDetail=(item,place,nav)=>{opened={item,place,nav}};
`+
purpleTake('function createRoutePageReader(','export function createPurpleView(')+
purpleTake(' function renderRoutes(){',' function run(){')+
purpleTake(' function restoreListPosition(){',' let forecastDirty=false;')+
`renderRoutes();buttons.find(b=>b.dataset.ordinal==='100').onclick();
if(opened.nav.ordinal!==100||opened.nav.next!==103||nodes.pageInfo.textContent!=='1 / 3 페이지')throw Error('cross-page initial neighbor');
if(!opened.nav.move(1)||opened.nav.ordinal!==103||opened.item._edsPosition!==103||nodes.pageInfo.textContent!=='2 / 3 페이지')throw Error('cross-page move or invalid ordinal skipped');
if(!restoreListPosition()||scrolls.join()!=='103')throw Error('destination route not restored');
if(!opened.nav.move(-1)||opened.nav.ordinal!==100||nodes.pageInfo.textContent!=='1 / 3 페이지')throw Error('reverse cross-page move');
const stale=opened.nav;saveRef={};if(stale.move(1))throw Error('stale forecast navigation allowed');
`)();
console.log('PASS purple cross-page 100→103→100 detail movement, missing Eds/slots skipped, return and stale-save guard');




new Function(`let tigerNative={apply(...a){calls.push(a)}},tigerAppliedVersion=-1,tigerAppliedTheme=null,dropSaveVersion=1,save={},calls=[];const document={documentElement:{dataset:{theme:'paper'}}};`+
take('function applyTigerState(','function updateTigerVisibility()')+
`applyTigerState();applyTigerState();if(calls.length!==1)throw Error('duplicate update');applyTigerState('ink');if(calls.length!==2)throw Error('theme change');save={};dropSaveVersion++;applyTigerState('ink');if(calls.length!==3||calls[2][0]!==save)throw Error('save change');save=null;dropSaveVersion++;applyTigerState('ink');if(calls.length!==4||calls[3][0]!==null)throw Error('clear');`)();
console.log('PASS tiger state revision and theme invalidation');

new Function(eqTake('function activeFindSignature264()','function paintFind(m)')+
`let R={recipes:[{id:'a'},{id:'b'}],use:['a'],results:[1,2],findPage:2,searchToken:0,bud:{crafts:100},detailReturn:{view:'find'}};let draws=0,notes={},paintResults=()=>draws++,q=()=>notes,paintFind=()=>draws++;
if(changeFindBudget264('crafts',100)||draws||R.results.length!==2)throw Error('same input invalidation');
if(!changeFindBudget264('crafts',101)||draws!==1||R.results.length||R.findPage!==1||R.searchToken!==1||R.detailReturn)throw Error('stale result');
R.results=[3];const prev=activeFindSignature264();R.recipes[1].name='edit unused';repaintFindAfterChange264(prev);if(R.results.length!==1)throw Error('unused recipe invalidation');
R.recipes[0].name='edit selected';repaintFindAfterChange264(prev);if(R.results.length||R.searchToken!==2||!notes.textContent)throw Error('selected recipe not invalidated');
R.detailReturn={view:'owned'};invalidateFindResults264();if(R.detailReturn?.view!=='owned')throw Error('unrelated detail return lost');`)();
console.log('PASS find active input changes, stale result/anchor invalidation and unrelated detail isolation');

new Function(eqTake('function equipmentSearchCacheKey264(','function setSearchProgress264(')+
`const base={id:1,CZSeed:2,MJSeed:3,S:4,exts:[{prop:'atk',value:5}],specials:[{prop:'hit',value:6}],XLLevel:0,xilian_marks:[]},r={reqs:[{where:'total',prop:'atk',min:1}]};
for(const kind of ['xl','mj']){
const key=equipmentSearchCacheKey264(kind,base,r,100);
for(const variant of [{S:99},{CZSeed:99},{MJSeed:99},{XLLevel:2},{xilian_marks:[1]},{exts:[{prop:'atk',value:9}]},{specials:[{prop:'hit',value:8}]}])if(equipmentSearchCacheKey264(kind,{...base,...variant},r,100)===key)throw Error('different equipment reused');
if(equipmentSearchCacheKey264(kind,base,r,101)===key)throw Error('budget reuse');
}
const cache=new Map();for(let i=0;i<100;i++)equipmentSearchCachePut264(cache,i,{i});if(cache.size!==48||cache.has(51)||!cache.has(52)||!cache.has(99))throw Error('bounded search cache');
const a={disabled:false},b={disabled:true},cancel={hidden:true},root={querySelectorAll:()=>[a,b,cancel]};
const first=nativeLockControls(root,cancel);if(!a.disabled||cancel.hidden)throw Error('lock');
const second=nativeLockControls(root,cancel);first();if(!a.disabled||cancel.hidden)throw Error('obsolete unlock');
second();if(a.disabled||!b.disabled||!cancel.hidden)throw Error('restore original state');`)();
console.log('PASS equipment item-state cache isolation, cache bound and cancellation control ownership');
new Function(`let generation=5,autoSortMemo339={},A={results:[1],top:[1],filterRegionIds:['1'],page:4};const fields=new Map(['#a345filter','#a339res','#a339prog'].map(x=>[x,{cleared:0,replaceChildren(){this.cleared++}}])),$=id=>fields.get(id);`+
eqTake(' function invalidateAutoResults339(){',' function autoColor339(){')+
`invalidateAutoResults339();if(generation!==6||A.results.length||A.top.length||A.filterRegionIds.length||A.page!==1||autoSortMemo339!==null||fields.get('#a339res').cleared!==1)throw Error('stale auto result');`)();
console.log('PASS changed automatic equipment conditions discard old results');

const refineCore=eqTake('function rkXilianPool233(','function rkMakeExts233(');
const refineOriginal=refineCore.replace(/^function rkXilianPool233[^\n]*\n/,'').replace('mud=1e6,prepared=null){const {names,weights,slots}=prepared||rkXilianPool233(pool,slotCount);const s1=rkWsel228(seed,slots);const s2=rkWsel228(s1.seed,weights);','mud=1e6){const s1=rkWsel228(seed,new Array(slotCount).fill(100));const names=RK_XL_PROP_ORDER233.filter(p=>pool&&pool[p]);const s2=rkWsel228(s1.seed,names.map(p=>Number(pool[p][1]||0)));').replace('const prepared=entry.rows.length<count?rkXilianPool233(pool,slotCount):null;\n ','').replace('pool,slotCount,1e6,prepared)','pool,slotCount,1e6)').replace(';const marks=new Set(z.xilian_marks.map(Number));',';').replace('Math.min(3,marks.size)','Math.min(3,new Set(z.xilian_marks.map(Number)).size)').replace('if(!marks.has(slot)){marks.add(slot);z.xilian_marks.push(slot);}','if(!z.xilian_marks.map(Number).includes(slot))z.xilian_marks.push(slot);');
if(refineOriginal.includes('rkXilianPool233')||refineOriginal.includes('marks.has(slot)'))throw Error('refinement baseline setup');
const refineHarness=body=>new Function('EQUIP_DATA',eqSource.split('\n').find(x=>x.startsWith('const RK_RNG_MUL228='))+'\n'+eqTake('function rkWhale228(','function rkAdvanceUniqueSeed228(')+eqTake('const RK_XL_SLOT_PCT233=','function rkXilianPool233(')+'const clone=x=>JSON.parse(JSON.stringify(x));'+body+'return {seq:rkXilianSequence233,plan:rkXilianPlanNative233};')({equipment:{1:{exts:{atk_add:[100,50],def_ign:[0.04,30],mp_back:[0.3,20]}}}});
const refineOld=refineHarness(refineOriginal),refineNew=refineHarness(refineCore);let refineCases=0;
for(const seed of [1,7,21,91,111,10001,99999,1000003])for(const slots of [1,2,3])for(const marks of [[],[1],['1',1,2],[1,2,3]]){
 const e={id:1,CZSeed:seed,XLLevel:7,exts:Array.from({length:slots},()=>({prop:'atk_add',value:20})),xilian_marks:marks};
 for(const count of [1,20,100,250]){
  const flags=Array.from({length:count},(_,i)=>i%7===0||i%11===0);
  if(JSON.stringify(refineOld.seq(e,count))!==JSON.stringify(refineNew.seq(e,count))||JSON.stringify(refineOld.plan(e,flags))!==JSON.stringify(refineNew.plan(e,flags)))throw Error('refinement sequence or path changed');
  refineCases++;
 }
}
console.log('PASS refinement prepared pool and slot mark parity',refineCases,'cases');

new Function(`const EQUIP_DATA={papers:{1:{id:1,dz_equip:10,min_color:1,max_color:4},2:{id:2,dz_equip:10,min_color:5,max_color:5},3:{id:3,dz_equip:20,min_color:1,max_color:4},3455:{id:3455,dz_equip:30,min_color:5,max_color:5}},craftsman:{2:{id:2,place:'가',pf:[1,3,3455]},1:{id:1,place:'가',pf:[]},3:{id:3,place:'나',pf:[]}}};`+
eqTake('let sortedCraftsmenMemo=null;','function papersForNpc(')+
eqTake('const NOT_REAL_PAPER_IDS218=','function actualCraftCfgs218()')+
`if(realPaperForEquip218(10).id!==2||realPaperForEquip218(20).id!==3||realPaperForEquip218(30)!==null||realPaperForEquip218(5021)!==null)throw Error('paper priority');
const sorted=sortedCraftsmen();if(sorted.map(x=>x.id).join(',')!=='1,2,3')throw Error('craftsman ordering');sorted.pop();if(sortedCraftsmen().length!==3)throw Error('sort cache mutation');
EQUIP_DATA.papers={9:{id:9,dz_equip:40,min_color:1,max_color:4}};EQUIP_DATA.craftsman={4:{id:4,place:'다',pf:[9]}};if(realPaperForEquip218(40).id!==9||realPaperForEquip218(10)!==null||sortedCraftsmen()[0].id!==4)throw Error('catalogue replacement');`)();
console.log('PASS equipment catalogue paper priority, sorted list isolation and replacement');

const responsiveSource=fs.readFileSync(path.join(__dirname,'../shared/responsive-layout.js'),'utf8');
new Function(`let created=0,disconnected=0,added=0,removed=0,scans=0;const media={matches:false,addEventListener(){added++},removeEventListener(){removed++}},win={matchMedia:()=>media,MutationObserver:class{constructor(fn){created++;this.fn=fn}observe(){}disconnect(){disconnected++}}};
const body=()=>({ownerDocument:{defaultView:win},querySelectorAll(){scans++;return[]}}),document={baseURI:'https://example.invalid/'},window=win;
const frame={contentDocument:null,listener:null,addEventListener(type,fn){this.listener=fn},removeEventListener(type,fn){if(this.listener===fn)this.listener=null}};
const doc=b=>({body:b,head:{},URL:'https://example.invalid/frame',readyState:'complete',getElementById:()=>({})});`+
responsiveSource+
`const api=win.NangmanResponsive,a=body(),b=body();frame.contentDocument=doc(a);api.attachFrame(frame);api.attachFrame(frame);if(created!==1||added!==1)throw Error('duplicate frame observer');frame.contentDocument=doc(b);frame.listener();if(created!==2||disconnected!==1||removed!==1)throw Error('frame navigation cleanup');api.detachFrame(frame);api.detachFrame(frame);if(disconnected!==2||removed!==2||frame.listener!==null)throw Error('frame removal cleanup');api.observe(b);api.unobserve(b);if(created!==3||disconnected!==3||removed!==3)throw Error('direct scope cleanup');`)();
console.log('PASS responsive frame reload and observer lifecycle cleanup');

const workerSource=fs.readFileSync(path.join(__dirname,'../engine/native-worker-engine.js'),'utf8').replace('export class','class');
await new Function('return (async()=>{'+
`const workers=[],document={baseURI:'https://example.invalid/'},URL=class{constructor(source,base){this.source=source;this.base=base}};
class Worker{constructor(){workers.push(this);this.messages=[];this.terminated=false}postMessage(m){this.messages.push(m)}terminate(){this.terminated=true}reply(data){const m=this.messages.at(-1);this.onmessage({data:{kind:'test',requestId:m.requestId,ok:true,data}})}}
const setTimeout=()=>1,clearTimeout=()=>{};`+
workerSource+
`const engine=new NativeWorkerEngine('./worker.js','test');
const boot=engine.call('init');workers[0].reply({ready:true});await boot;
const active=engine.call('set-state',{}).catch(e=>e.message),queued=engine.call('inspect-route',{}).catch(e=>e.message);await Promise.resolve();
if(workers[0].messages.at(-1).op!=='set-state')throw Error('state command not active');
workers[0].onerror();const restarted=engine.call('init');workers[1].reply({ready:true});await restarted;
if(!(await active).includes('오류')||!(await queued).includes('중단')||workers[1].messages.length!==1)throw Error('stale command executed on new state');
const valid=engine.call('set-state',{});await Promise.resolve();workers[1].reply({ready:true});await valid;engine.cancel();
const boot2=engine.call('init');workers[2].onerror();if(engine.call('init')!==boot2)throw Error('duplicate bootstrap during failure');await Promise.resolve();if(engine.call('init')!==boot2)throw Error('duplicate bootstrap during retry');workers[3].reply({ready:true});await boot2;if(!engine.ready||workers.length!==4)throw Error('bootstrap retry');engine.cancel();
})()`)();
console.log('PASS worker failure invalidates queued commands and bootstrap retry remains available');

const legacyBridge=fs.readFileSync(path.join(__dirname,'../engine/local-engine-bridge.js'),'utf8');
const legacyClass=legacyBridge.slice(legacyBridge.indexOf('export class LocalEngine'),legacyBridge.indexOf('// Independent WASM states')).replace('export class','class');
await new Function('return (async()=>{'+
`const frames=[],location={origin:'https://example.invalid'},window={addEventListener(){},removeEventListener(){}},document={createElement(){const frame={style:{},removed:false,remove(){this.removed=true},contentWindow:{postMessage(){}}};frames.push(frame);return frame},body:{append(){}}};const setTimeout=()=>1,clearTimeout=()=>{};`+
legacyClass+
`const engine=new LocalEngine('./legacy','test');
const first=engine.mount().catch(e=>e.message);engine.cancel();const second=engine.mount().catch(e=>e.message);await first;engine.cancel();
if(!(await second).includes('중단')||!frames[1].removed)throw Error('canceled mount cleared replacement reject');
const failed=engine.mount().catch(e=>e.message);frames[2].onerror();await failed;if(engine.mountPromise!==null)throw Error('failed mount retained');
const retry=engine.mount();frames[3].onload();await retry;engine.cancel();
})()`)();
console.log('PASS legacy engine canceled mount ownership and failed-mount retry');

new Function(`let v='wash',sub='auto',washSnapshotPaintTimer=null,washPaintTimer=null,washPaintedStructure=null,paints=0,seq=0;const jobs=new Map(),setTimeout=fn=>{jobs.set(++seq,fn);return seq;},clearTimeout=id=>jobs.delete(id),render=()=>{paints++;recordWashAutoPaint()},window={__washRuntime:{generation:1}},flush=()=>{const pending=[...jobs.values()];jobs.clear();pending.forEach(fn=>fn())};`+
take('function washAutoStructure(state){','function updateWashProgressOnly(')+
take('function scheduleWashSnapshotPaint(){',"window.addEventListener('nangman-wash-snapshots-updated'")+
`for(let i=0;i<20;i++)scheduleWashSnapshotPaint();if(jobs.size!==1||paints!==0)throw Error('snapshot burst');flush();if(paints!==1)throw Error('coalesced render');scheduleWashSnapshotPaint();render();flush();if(paints!==2)throw Error('duplicate render after full paint');scheduleWashSnapshotPaint();v='home';flush();if(paints!==2)throw Error('off-tab render');`)();
console.log('PASS burst snapshot paint coalescing and navigation cancellation');

new Function(take('function preserveWashAlternatives(','function renderMainView(')+
`const detail=(key,open=false)=>({open,closest:()=>({dataset:{washRouteKey:key}})});
const q=detail('quick:1',true),e=detail('extended:2',true),closed=detail('quick:3'),old={querySelectorAll:()=>[q,e,closed].filter(x=>x.open)},q2=detail('quick:1'),e2=detail('extended:2'),c2=detail('quick:3'),next={querySelectorAll:()=>[q2,e2,c2]},quick={},extended={};
preserveWashAlternatives(old,next,{quick,extended},{quick,extended:{}});if(!q2.open||e2.open||c2.open)throw Error('wrong report expansion state');
preserveWashAlternatives(old,next,{quick,extended},{quick,extended});if(!e2.open)throw Error('same report expansion not retained');`)();
console.log('PASS wash alternate route expansion retained only for identical report');

const mixedBridgeSource=fs.readFileSync(path.join(__dirname,'../vendor/awash/web/shared/awash-mixed-bridge-worker.js'),'utf8');
const mixedBridgeHarness=async ({beam,forward,targets=[1,2],invalid=false})=>{
 const messages=[],budgets=[];
 const self={TALENT_DATA:{1:{pinzhi:4},2:{pinzhi:3}},onmessage:e=>messages.push({upstream:e.data}),postMessage:m=>messages.push(m),NangmanMixedForward:{forward:()=>forward},
 WashSearchV2:{search:(raw,ids,o)=>{budgets.push(o.budget);if(beam instanceof Error)throw beam;return beam;},
 replay:(raw,ids,steps)=>({ok:!(invalid&&steps[0]?.bad),pills:steps[0]?.pills,washes:steps[0]?.washes,trace:steps.map(()=>({})),finalTalents:ids})}};
 new Function('self','importScripts',mixedBridgeSource)(self,()=>{});
 await self.onmessage({data:{type:'search',id:1,request:{raw:{talents:[]},targets,options:{budget:100}}}});
 return {m:messages.at(-1),budgets};
};
const mixedRoute=(pills,washes,bad=false)=>({pills,washes,steps:[{pills,washes,bad}]});
let mixedBridgeCases=0;
for(const [beam,forward,p,w,budget,invalid] of [
 [{route:mixedRoute(20,3)},{route:mixedRoute(20,5)},20,3,20,false],
 [{route:mixedRoute(25,3)},{route:mixedRoute(20,5)},20,5,20,false],
 [new Error('test'),{route:mixedRoute(20,5)},20,5,20,false],
 [{route:mixedRoute(10,2,true)},{route:mixedRoute(20,5)},20,5,20,true],
 [{route:mixedRoute(9,2)},null,9,2,100,false],
 [null,{route:mixedRoute(20,5)},20,5,20,false]
]){
 const r=await mixedBridgeHarness({beam,forward,invalid});
 if(r.m?.result?.route?.pills!==p||r.m.result.route.washes!==w||r.budgets.length!==2||r.budgets.some(value=>value!==100))throw Error('mixed independent beam budget and result preservation');
 mixedBridgeCases++;
}
const purePurpleBridge=await mixedBridgeHarness({targets:[1],beam:new Error('must not run'),forward:null});
if(!purePurpleBridge.m.upstream||purePurpleBridge.budgets.length)throw Error('purple branch changed');mixedBridgeCases++;
const noMixedRoute=await mixedBridgeHarness({beam:new Error('test'),forward:null});
if(noMixedRoute.m.type!=='error'&&!(noMixedRoute.m.type==='result'&&noMixedRoute.m.result?.status==='error'&&!noMixedRoute.m.result.route))throw Error('error hidden');mixedBridgeCases++;
console.log('PASS mixed incumbent retention, cost tie and unchanged purple dispatch',mixedBridgeCases,'cases');

const anchorMixedSource=fs.readFileSync(path.join(__dirname,'../engine/yysim-purple-anchor-mixed.js'),'utf8');
const anchorStart=anchorMixedSource.indexOf('function retainCheapestMixedRoute('),anchorEnd=anchorMixedSource.indexOf('function actionsToRoute(',anchorStart);
if(anchorStart<0||anchorEnd<0)throw Error('missing native mixed ranking');
new Function(anchorMixedSource.slice(anchorStart,anchorEnd)+
`const routes=[],keys=new Set(),route=(pills,washes,id)=>({pills,washes,final_slots:[{id:1}],actions:[{id}]});
for(let i=0;i<100;i++)retainCheapestMixedRoute(routes,keys,route(100,200-i,i),8);
if(routes.length!==8||keys.size!==8||routes[0].washes!==101||routes[7].washes!==108)throw Error('late cheaper tie lost or key memory unbounded');
if(retainCheapestMixedRoute(routes,keys,route(100,101,99),8)||retainCheapestMixedRoute(routes,keys,route(100,999,101),8))throw Error('duplicate or worse route retained');
if(!retainCheapestMixedRoute(routes,keys,route(99,500,102),8)||routes[0].pills!==99||keys.size!==8)throw Error('primary pill-cost order');
`)();
console.log('PASS native mixed top-N tie ranking and bounded signature retention');

const mixedLockStart=anchorMixedSource.indexOf('function mixedGoalLockIds('),mixedLockEnd=anchorMixedSource.indexOf('function actionsToRoute(',mixedLockStart);
if(mixedLockStart<0||mixedLockEnd<0)throw Error('missing mixed lock transition helpers');
new Function("const number=Number,count=(s,k)=>Number(s[k]??0);"+anchorMixedSource.slice(mixedLockStart,mixedLockEnd)+
`let n=0;for(let mask=0;mask<16;mask++)for(let target=1;target<16;target++)for(const expanded of [false,true]){
 const state={total_wash:17,talents:[1,2,3,4].map((id,i)=>({id,locked:!!(mask&(1<<i))}))};
 const priority=[4,2,3,1].filter(id=>target&(1<<(id-1)));
 const locked=mixedGoalLockIds(state,priority,expanded),steps=mixedLockSteps(state,locked,{});
 const replay=state.talents.map(t=>({...t}));for(const step of steps){const t=replay.find(t=>t.id===Number(step.talent));if(!t||step.wash_no!==17)throw Error('step');t.locked=step.kind==='lock';if(expanded&&replay.filter(t=>t.locked).length>3)throw Error('limit');}
 if(replay.some(t=>t.locked!==locked.has(t.id)))throw Error('parity');n++;
}
if(n!==480)throw Error('lock fixture count');
const partial={total_wash:8,talents:[{id:9,locked:true},{id:2,locked:false}]};
const steps=mixedLockSteps(partial,new Set([2]),{'2':{name:'목표'},'9':{name:'기존'}});
if(steps.map(x=>x.kind+':'+x.talent).join(',')!=='unlock:기존,lock:목표')throw Error('missing newly locked purple');
`)();
console.log('PASS 480 mixed lock transitions, unlock-first and anchor step recording');

const applyStart=anchorMixedSource.indexOf('const apply=action=>{'),applyEnd=anchorMixedSource.indexOf('restore(mark.state);',applyStart);
const recordStart=anchorMixedSource.indexOf('const applied=apply(originalActions[i]);'),recordEnd=anchorMixedSource.indexOf('if(!hasAll(getState(),shape.purple))',recordStart);
if(applyStart<0||applyEnd<0||recordStart<0||recordEnd<0)throw Error('mixed no-op unlock source');
new Function(`let state={total_wash:3,total_pills:10,talents:[{id:2,locked:true}]};
const initial={total_pills:10},count=(s,k)=>Number(s[k]??0),getState=()=>state,idsOf=s=>s.talents.map(t=>t.id),names=new Map([['filler',1],['held',2]]);
const washTo=wash=>{state.total_pills+=wash-state.total_wash;state.total_wash=wash;},lockId=(id,locked)=>{const t=state.talents.find(t=>t.id===id);if(!t)throw Error('phantom lock');t.locked=locked;};
const actions=[],originalActions=[{kind:'unlock',talent:'filler',wash_no:5,roll_idx:99},{kind:'unlock',talent:'held',wash_no:6}];`+
anchorMixedSource.slice(applyStart,applyEnd)+
'for(let i=0;i<originalActions.length;i++){'+anchorMixedSource.slice(recordStart,recordEnd)+
`if(actions.length!==2||actions[0].kind!=='wash_to'||actions[0].wash_no!==5||actions[0].pills_after!==2||'talent' in actions[0]||actions[1].kind!=='unlock'||state.talents[0].locked||actions[1].pills_after!==3)throw Error('obsolete unlock replay checkpoint');`)();
console.log('PASS absent filler unlock becomes measured wash checkpoint');

const replanUnlockStart=anchorMixedSource.indexOf("if(step.kind==='unlock'&&(protectedIds.has(id)||!idsOf(getState()).includes(id)))"),replanUnlockEnd=anchorMixedSource.indexOf("if(!id)throw Error",replanUnlockStart);
if(replanUnlockStart<0||replanUnlockEnd<0)throw Error('mixed protected unlock source');
new Function(`const state={total_wash:9,total_pills:17,talents:[{id:2,locked:true}]},initial={total_pills:10},count=(s,k)=>Number(s[k]??0),getState=()=>state,idsOf=s=>s.talents.map(t=>t.id),protectedIds=new Set([2]),diagnostics={},combined=[];
let executed=0;
for(const id of [2,1,3]){const step={kind:id===3?'keep':'unlock'};`+anchorMixedSource.slice(replanUnlockStart,replanUnlockEnd)+`
executed++;
}
if(executed!==1||diagnostics.protectedUnlocks!==1||combined.length!==2||combined.some(x=>x.kind!=='wash_to'||x.wash_no!==9||x.pills_after!==7)||!state.talents[0].locked)throw Error('protected unlock measured checkpoint');`)();
console.log('PASS skipped protected and missing unlocks retain native counters');

const mixedRecordStart=anchorMixedSource.indexOf(' const recordRoute=route=>{'),mixedRecordEnd=anchorMixedSource.indexOf(' const diagnostics=',mixedRecordStart);
if(mixedRecordStart<0||mixedRecordEnd<0)throw Error('mixed final replay gate source');
new Function(`const clone=x=>JSON.parse(JSON.stringify(x)),number=Number,count=(s,k)=>Number(s[k]??0),desiredIds=[1,2],topN=2,initial={total_wash:0,total_pills:0},hasAll=(s,ids)=>ids.every(id=>s.talents.some(t=>t.id===id)),guard={statesEqual:(a,b)=>JSON.stringify(a)===JSON.stringify(b)},routes=[],recordedRouteKeys=new Set(),diagnostics={};
let bestCompletedPills=Infinity,branch={total_wash:9,total_pills:27,talents:[{id:1},{id:2}]},state=clone(branch),mode='bad',calls=0;
const getState=()=>clone(state),restore=s=>{state=clone(s)},replay=r=>{calls++;state={total_wash:r.washes,total_pills:r.pills+(mode==='bad'?1:0),talents:clone(r.final_slots)};if(mode==='throw')throw Error('replay error');if(mode==='flags')state.talents[0].locked=true;return {state:clone(state),actions:r.actions.map(a=>({...a,pills_after:r.pills}))};},retainCheapestMixedRoute=(routes,keys,r)=>{routes.push(r);return true;};`+
anchorMixedSource.slice(mixedRecordStart,mixedRecordEnd)+
`const route=(p,w)=>({pills:p,washes:w,final_slots:[{id:1},{id:2}],actions:[{kind:'wash_to',wash_no:w}],native_verified:true});
if(recordRoute(route(1,1))||bestCompletedPills!==Infinity||routes.length||!guard.statesEqual(state,branch))throw Error('invalid lower bound');
mode='ok';if(!recordRoute(route(5,2))||bestCompletedPills!==5||routes[0].actions[0].pills_after!==5||!guard.statesEqual(state,branch))throw Error('valid route');
for(const kind of ['bad','throw','flags']){mode=kind;if(recordRoute(route(2,1))||bestCompletedPills!==5||routes.length!==1||!guard.statesEqual(state,branch))throw Error('invalid improvement '+kind);}
if(recordRoute(route(6,3))||recordRoute(route(2,1.5))||calls!==5||diagnostics.completedReplayRejected!==4||diagnostics.completedReplayVerified!==1)throw Error('replay counters');
`)();
console.log('PASS independent mixed candidate replay gates pruning and restores branch on mismatch/error');

const strictMixedWindow={};
new Function('window','setTimeout',anchorMixedSource)(strictMixedWindow,fn=>fn());
const strictMixedClone=x=>JSON.parse(JSON.stringify(x));
let strictMixedCases=0;
for(const purple of [1,2,3])for(const alreadyComplete of [false,true]){
 const talents=Object.fromEntries([1,2,3,4,9].map(id=>[id,{name:'talent'+id,pinzhi:id<=purple?4:id===9?1:3,type:id}]));
 const original={zizhi:154,total_wash:10,total_pills:20,has_bag_pills:true,bag_pills:500,talents:[1,2,3,alreadyComplete?4:9].map(id=>({id,locked:false}))};let state=strictMixedClone(original);
 const getState=()=>strictMixedClone(state),setState=x=>{if(x.talents.filter(t=>t.locked).length>3)return false;state=strictMixedClone(x);return true;};
 const doWash=()=>{if(state.talents.filter(t=>t.locked).length>3)return {error:true};state.total_wash++;state.total_pills+=4;state.talents=state.talents.map(t=>t.locked?t:{id:4,locked:false});return {};};
 const guard={statesEqual:(a,b)=>JSON.stringify(a)===JSON.stringify(b),run:()=>{throw Error('unexpected native purple search');}};
 const out=await strictMixedWindow.YYWashPurpleAnchorMixed.run({desiredIds:[1,2,3,4],maxPad:0,horizon:2,topN:2,talents,getState,setState,search:()=>{},doWash,exchangeTalent:()=>{throw Error('unexpected exchange')},guard,expanded:true});
 const best=out.routes[0];if(!best||best.pills!==(alreadyComplete?0:4)||best.washes!==(alreadyComplete?0:1)||best.final_slots.filter(t=>t.locked).length!==3||JSON.stringify(state)!==JSON.stringify(original))throw Error('strict mock mixed completion/restoration '+purple);
 for(const a of best.actions){
  while(state.total_wash<a.wash_no){const ret=doWash();if(ret.error)throw Error('wash replay');}
  if(['keep','lock','unlock'].includes(a.kind)){const id=Number(a.talent.slice(6)),t=state.talents.find(t=>t.id===id);if(!t)throw Error('missing replay talent');const next={...state,talents:state.talents.map(t=>t.id===id?{...t,locked:a.kind!=='unlock'}:t)};if(!setState(next))throw Error('lock replay');}
 }
 if(JSON.stringify(state.talents)!==JSON.stringify(best.final_slots)||state.total_pills-original.total_pills!==best.pills||state.total_wash-original.total_wash!==best.washes)throw Error('strict mixed route replay mismatch');
 strictMixedCases++;
}
if(strictMixedCases!==6)throw Error('strict mixed case count');
console.log('PASS strict mock full mixed search/replay/restoration across 1/2/3 purple goals',strictMixedCases);

 // Real native WASM regression on entirely synthetic, legal four-slot states.
 // Discover the missing goal from the original native stream, not a fixed result.
 const mixedNativeVM=require('node:vm');
 const mixedNativeSandbox={console,TextEncoder,TextDecoder,URL,WebAssembly,atob,btoa,performance,setTimeout,clearTimeout};
 mixedNativeSandbox.window=mixedNativeSandbox;mixedNativeSandbox.self=mixedNativeSandbox;
 const mixedNativeContext=mixedNativeVM.createContext(mixedNativeSandbox);
 const mixedNativeEval=code=>mixedNativeVM.runInContext(code,mixedNativeContext);
 for(const file of ['wasm_data.js','core_glue.js','data.js'])mixedNativeVM.runInContext(fs.readFileSync(path.join(__dirname,'../vendor/yysim',file),'utf8'),mixedNativeContext,{filename:file});
 for(const file of ['yysim-native-search-guard.js','yysim-purple-anchor-mixed.js'])mixedNativeVM.runInContext(fs.readFileSync(path.join(__dirname,'../engine',file),'utf8'),mixedNativeContext,{filename:file});
 if(!await mixedNativeEval('initWasm()')||!mixedNativeEval('wasmInitEngine(TALENT_DATA,ZZ_DATA)'))throw Error('real mixed WASM init');
 const mixedNativeReport=await mixedNativeEval(`(async()=>{
 const guard=YYWashNativeSearchGuard,engine=YYWashPurpleAnchorMixed,report=[];
 const get=()=>wasmGetState(),set=s=>{if(!wasmSetState(s))throw Error('native fixture state rejected');};
 const names=new Map(Object.entries(TALENT_DATA).map(([id,t])=>[t.name,Number(id)]));
 const lock=(id,on)=>{const state=get();if(!state.talents.some(t=>Number(t.id)===id))throw Error('native replay missing talent');set({...state,talents:state.talents.map(t=>Number(t.id)===id?{...t,locked:on}:t)});};
 const cases=[[271,184,204],[271,272,184],[271,272,250]];
 for(const [i,held] of cases.entries()){
  const raw={mode:'seed',seed:12345,luck_seed:12345,luck_seed_inited:true,role_id:10044,salt:0,born_rc:0,has_born_talent:true,rng_variant:'73324',zizhi:154,sex:1,vip:1,talents:[...held,173].map(id=>({id,locked:false})),tal_lucky:0,total_wash:0,total_pills:0,total_talent_bars:0,bag_pills:100000,has_bag_pills:true,pity_count:0,gold_count:0,quality_counts:{1:0,2:0,3:0,4:0},exchange_count:0,str_gift:0,con_gift:0,dex_gift:0,int_gift:0,role_level:100,role_stats:{str_val:50,con:50,dex:50,int_val:50},global_vars:{}};
  set(raw);const initial=get();const families=new Set(held.map(id=>Number(TALENT_DATA[id].type)));
  for(const id of held)lock(id,true);
  let target=null,probeCost=null,probeWashes=0;
  for(let j=0;j<80&&!target;j++){
   const ret=wasmDoWash();if(!ret||ret.error)throw Error('native probe wash');
   const current=get();target=current.talents.map(t=>Number(t.id)).find(id=>id!==173&&!held.includes(id)&&[2,3].includes(Number(TALENT_DATA[id]?.pinzhi))&&!families.has(Number(TALENT_DATA[id]?.type)))||null;
   if(target){probeCost=current.total_pills-initial.total_pills;probeWashes=current.total_wash-initial.total_wash;}
  }
  if(!target||!(probeCost>0))throw Error('native mixed missing target probe '+i);
  set(initial);
  const desiredIds=[...held,target],out=await engine.run({desiredIds,horizon:Math.max(10,probeWashes+3),maxPad:0,topN:2,talents:TALENT_DATA,getState:get,setState:wasmSetState,search:wasmSearchWashRoutes,doWash:wasmDoWash,exchangeTalent:wasmExchangeTalent,guard,expanded:true});
  if(!guard.statesEqual(get(),initial))throw Error('native mixed starting state restoration');
  const route=out.routes[0];if(!route||route.pills>probeCost||route.washes<1)throw Error('native mixed route missing or exceeds known bound '+i);
  for(const act of route.actions){
   while(get().total_wash<act.wash_no){const ret=wasmDoWash();if(!ret||ret.error)throw Error('native mixed exported wash');}
   if(['lock','unlock','keep'].includes(act.kind)){const id=names.get(String(act.talent));if(!id)throw Error('native mixed exported name');lock(id,act.kind!=='unlock');}
   else if(!['wash_to','skip'].includes(act.kind))throw Error('unexpected operation on pre-opened mixed fixture '+act.kind);
  }
  const end=get();if(end.total_wash-initial.total_wash!==route.washes||end.total_pills-initial.total_pills!==route.pills||!guard.statesEqual(end.talents,route.final_slots)||!desiredIds.every(id=>end.talents.some(t=>Number(t.id)===id)))throw Error('native mixed exported replay differs '+i);
  report.push({purple:i+1,pass:true});
 }
 return report;
 })()`);
 if(mixedNativeReport.length!==3||mixedNativeReport.some(x=>!x.pass))throw Error('real mixed native case count');
 console.log('PASS actual original WASM mixed goal acquisition and independent route replay',mixedNativeReport.length,'cases');

 const nativeMissingPurple=await mixedNativeEval(`(async()=>{
 const guard=YYWashNativeSearchGuard,engine=YYWashPurpleAnchorMixed;
 const get=()=>wasmGetState(),set=s=>{if(!wasmSetState(s))throw Error('missing purple fixture state rejected');};
 const names=new Map(Object.entries(TALENT_DATA).map(([id,t])=>[t.name,Number(id)]));
 const lock=(id,on)=>{const state=get();if(!state.talents.some(t=>Number(t.id)===id))throw Error('missing purple replay talent');set({...state,talents:state.talents.map(t=>Number(t.id)===id?{...t,locked:on}:t)});};
 // Synthetic fixture only: no private save or recorded player seed.
 const raw={mode:'seed',seed:12345,luck_seed:12345,luck_seed_inited:true,role_id:10044,salt:0,born_rc:0,has_born_talent:true,rng_variant:'73324',zizhi:154,sex:1,vip:1,talents:[170,171,172,173].map(id=>({id,locked:false})),tal_lucky:0,total_wash:0,total_pills:0,total_talent_bars:0,bag_pills:100000,has_bag_pills:true,pity_count:0,gold_count:0,quality_counts:{1:0,2:0,3:0,4:0},exchange_count:0,str_gift:0,con_gift:0,dex_gift:0,int_gift:0,role_level:100,role_stats:{str_val:50,con:50,dex:50,int_val:50},global_vars:{}};
 set(raw);const initial=get();
 const wash=()=>{const r=wasmDoWash();if(!r||r.error)throw Error('native missing purple wash');};
 let purple=null;
 for(let i=0;i<250&&!purple;i++){wash();purple=get().talents.map(t=>Number(t.id)).find(id=>Number(TALENT_DATA[id]?.pinzhi)===4)||null;}
 if(!purple)throw Error('native missing purple probe found no purple');
 lock(purple,true);
 const findColor=()=>get().talents.map(t=>Number(t.id)).find(id=>[2,3].includes(Number(TALENT_DATA[id]?.pinzhi))&&Number(TALENT_DATA[id].type)!==Number(TALENT_DATA[purple].type))||null;
 let color=findColor();for(let i=0;i<100&&!color;i++){wash();color=findColor();}
 if(!color)throw Error('native missing purple probe found no lower grade');
 set(initial);
 const desiredIds=[purple,color],out=await engine.run({desiredIds,horizon:350,maxPad:0,topN:2,talents:TALENT_DATA,getState:get,setState:wasmSetState,search:wasmSearchWashRoutes,doWash:wasmDoWash,exchangeTalent:wasmExchangeTalent,guard,expanded:true});
 if(!guard.statesEqual(get(),initial))throw Error('missing purple start restoration');
 const route=out.routes[0];if(!route||route.washes<1||!out.diagnostics.completedReplayVerified)throw Error('missing purple mixed path unavailable');
 for(const act of route.actions){
  while(get().total_wash<act.wash_no)wash();
  if(['keep','lock','unlock'].includes(act.kind)){const id=names.get(String(act.talent));if(!id)throw Error('missing purple action name');lock(id,act.kind!=='unlock');}
  else if(act.kind==='exchange'){const id=names.get(String(act.from)),to=names.get(String(act.to||act.talent)),index=get().talents.findIndex(t=>Number(t.id)===id);if(index<0)throw Error('missing purple exchange source');const ret=wasmExchangeTalent(index);if(!ret||ret.error||!get().talents.some(t=>Number(t.id)===to))throw Error('missing purple exchange result');}
  else if(act.kind==='open_slot'){const required=Number(String(act.note||'').match(/15[1-4]/)?.[0]);if(!required||required>get().zizhi)throw Error('unexpected opening in four-slot fixture');}
  else if(!['wash_to','skip'].includes(act.kind))throw Error('unsupported missing purple replay action');
 }
 const end=get();if(!desiredIds.every(id=>end.talents.some(t=>Number(t.id)===id))||!guard.statesEqual(end.talents,route.final_slots)||end.total_wash-initial.total_wash!==route.washes||end.total_pills-initial.total_pills!==route.pills)throw Error('native missing purple replay mismatch');
 return {verified:true,acquired:true};
 })()`);
 if(!nativeMissingPurple.verified||!nativeMissingPurple.acquired)throw Error('real missing purple case failed');
 console.log('PASS actual original WASM missing purple and lower-grade acquisition, full path replay');



const costMerge=fs.readFileSync(path.join(__dirname,'../engine/awash-merge.js'),'utf8');
new Function('const globalThis={},module={exports:{}};'+costMerge+
`const api=globalThis.NangmanAWashMerge,good={native_verified:true,pills:10,washes:5,final_slots:[{id:1}],actions:[{kind:'wash_to'}]};
for(const invalid of [null,undefined,'',-1,1.5,NaN,Infinity])for(const field of ['pills','washes'])if(api.verified({...good,[field]:invalid},[1]))throw Error('invalid cost accepted');
if(!api.verified({...good,pills:0,washes:0},[1])||!api.verified(good,[1]))throw Error('valid cost rejected');`)();
console.log('PASS verified route cost rejects missing and non-integer values');

}
main().catch(error=>{console.error(error);process.exitCode=1;});

const accountGrowthCardsSource=take('function accountCharacterGrowthCards(','function bindAccountGrowthCards(');
if(/상한 미달|상한 도달|미확인|data-growth-filter/.test(accountGrowthCardsSource)||!accountGrowthCardsSource.includes('전체 <b>')||!accountGrowthCardsSource.includes('groups.map(g=>yyGrowthRecordCard(g,mode))'))throw Error('account growth must render all records and only the total summary');
console.log('PASS account growth all-record total-only summary');

{
 const model=new Function('let save={},roles=[];const escape=String,yyProgressEntries=(s,r,m)=>({available:true,items:[{title:r.name,values:[{label:"복용",current:0,max:5},{label:"복용",current:5,max:5}]}]}),yyGrowthRecordCard=g=>"<section>"+g.title+"</section>";'+take('const accountCharacterGrowthState=','function bindAccountGrowthCards(')+'return {set:(s,r)=>{save=s;roles=r},state:accountGrowthSelection,cards:accountCharacterGrowthCards};')();
 const people=[{type:'주인공',name:'합성 주인공'},{type:'동료',name:'합성 동료'},{type:'이탈',name:'합성 이탈'}],entries=people.map(r=>({r})),save1={},save2={};
 model.set(save1,people);
 for(const mode of ['consumable','training']){
  const state=model.state(entries,mode);
  if(state.scope!=='companion')throw Error('default companion scope changed');
  const main=model.cards(entries,mode);
  if(!main.includes('data-growth-scope="departed"')||!main.includes('합성 동료')||main.includes('합성 이탈'))throw Error('departed control or default view');
  state.scope='departed';const html=model.cards(entries,mode);
  if(!html.includes('합성 이탈')||!html.includes('data-growth-detail="2"')||!html.includes('전체 <b>2개')||html.includes('합성 동료'))throw Error('departed records omitted');
  state.scope='main';if(!model.cards(entries,mode).includes('합성 주인공'))throw Error('main scope omitted');
  state.scope='departed';const reduced=model.cards(entries.slice(0,2),mode);
  if(reduced.includes('data-growth-scope="departed"')||!reduced.includes('합성 동료'))throw Error('missing departed scope recovery');
 }
 model.set(save2,people);if(model.state(entries,'training').scope!=='companion')throw Error('growth scope crossed account');
 model.set({},[people[2]]);if(!model.cards([entries[2]],'training').includes('합성 이탈'))throw Error('departed-only data inaccessible');
 console.log('PASS all saved character groups, departed records and scope isolation');
}


const page100Equipment=fs.readFileSync(path.join(__dirname,'../engine/equipment-native.js'),'utf8');
const page100Bounds=page100Equipment.slice(page100Equipment.indexOf('function eqPageBounds('),page100Equipment.indexOf('function paintResults()'));
new Function("const assert=(v,m)=>{if(!v)throw Error(m)};"+page100Bounds+`for(const total of [0,1,99,100,101,199,200,201,1000]){const pages=Math.max(1,Math.ceil(total/100));let rows=[];for(let page=1;page<=pages;page++){const p=eqPageBounds(page,total,100);assert(p.to-p.from<=100,'page size');for(let n=p.from;n<p.to;n++)rows.push(n);}assert(rows.length===total&&rows.every((n,i)=>n===i),'no loss or duplicate');assert(eqPageBounds(pages+1,total,100).page===pages,'last clamp');} `)();
console.log('PASS equipment 100-row pagination boundary coverage');


{
 const source=take('function marketListBounds(','function dailyMarketView()');
 const api=new Function(source+'return {bounds:marketListBounds,pager:marketListPager};')();
 for(const total of [0,1,99,100,101,199,200,273,1000]){
  let rows=[];const pages=Math.max(1,Math.ceil(total/100));
  for(let page=1;page<=pages;page++){
   const b=api.bounds(total,page);if(b.to-b.from>100||b.page!==page)throw Error('market page size');
   for(let n=b.from;n<b.to;n++)rows.push(n);
   const markup=api.pager(b);if(pages>1&&(!markup.includes('data-market-page="next"')||!markup.includes('data-market-page="prev"')))throw Error('market page controls');
  }
  if(rows.length!==total||rows.some((n,i)=>n!==i)||api.bounds(total,pages+1).page!==pages)throw Error('market page loss/overlap');
 }
 console.log('PASS 100-item market forecast/candidate page coverage and bounds');
}
{
 const innerSandbox={};new Function('window',fs.readFileSync(path.join(__dirname,'../data/wiki-inner-energy-ko.js'),'utf8'))(innerSandbox);const src=Object.values(innerSandbox.NANGMAN_INNER_ENERGY_KO||{}),refs=src.filter(r=>r.statusRef!=null).map(r=>[r.id,r.statusRef]);
 if(JSON.stringify(refs)!==JSON.stringify([[122540,1671],[123440,1013],[155160,7565]]))throw Error('three exact inner status references');
 const code=take('const wikiCatalogueIndexes=','function wikiFilterRows(');
 new Function('refs',code+`const inner=refs.map(([id,statusRef])=>({id:String(id),key:'inner:'+id,source:'inner',cat:'buff',obj:{statusRef}}));
 const buffs=refs.map(([,id])=>({id:String(id),key:'buff:'+id,source:'buff',cat:'buff',obj:{}})),rows=[...inner,...buffs],idx=wikiCatalogueIndex(rows);
 for(let i=0;i<refs.length;i++){if(idx.innerStatusForward.get(inner[i].key)!==buffs[i]||idx.innerStatusReverse.get(buffs[i].key)[0]!==inner[i])throw Error('inner status relation');}
 const missing=wikiCatalogueIndex(inner);if(missing.innerStatusForward.size||missing.innerStatusReverse.size)throw Error('missing related status must fail closed');`)(refs);
 console.log('PASS exact inner status references and missing-target isolation');
}


{
 const marketSandbox={};
 new Function('window',fs.readFileSync(path.join(__dirname,'../engine/daily-market.js'),'utf8'))(marketSandbox);
 const api=marketSandbox.NangmanMarket,source={shops:{guishi:Array.from({length:10},(_,i)=>({id:i+1,item:i+1,weight:10,weightGold:10,rare:i===0?1:0}))}};
 const unix=s=>Date.parse(s)/1000,t=unix('2026-12-12T19:59:00+09:00'),now=unix('2026-12-12T20:01:00+09:00'),reset=unix('2026-12-13T05:00:00+09:00');
 const base={UploadTime:t,RandShop:{Time:t,Buy:0,Items:[{ID:1,Buyed:0},{ID:2,Buyed:0},{ID:3,Buyed:0}],Lucky:0},Rnds:{Sds:{guishishop:12345}}};
 const snapshot=JSON.stringify(base);
 // A target already present on the saved shelf must not suppress its first
 // independently simulated future appearance in either search scenario.
 {
  const fixture={...base,RandShop:{...base.RandShop,Fresh:0}};
  const st=api.predict(fixture,source,t);
  const paid=st.getPaid(9,{vip:1}),timed=st.timed(12);
  const firstPaid=paid.find(x=>x.items.some(i=>i.id===1));
  const firstTimed=timed.find(x=>x.items.some(i=>i.id===1));
  if(!firstPaid||!firstTimed)throw Error('market search fixture lacks future target');
  const a=st.findTargets([1],12,{mode:'paid-now',vip:1,includeCurrent:false});
  const b=st.findTargets([1],12,{mode:'timed-only',includeCurrent:false});
  if(a.length!==1||a[0].via!=='paid'||a[0].label!=='현재 원보 갱신 '+firstPaid.step+'회')throw Error('current shelf suppressed paid search');
  if(b.length!==1||b[0].via!=='timed'||b[0].when!==firstTimed.time)throw Error('current shelf suppressed timed search');
  if(st.findTargets([1],12,{mode:'paid-now',vip:1})[0].via!=='current')throw Error('default search compatibility');
  const sold={...fixture,RandShop:{...fixture.RandShop,Items:[{ID:1,Buyed:1},{ID:2,Buyed:0},{ID:3,Buyed:0}]}};
  const bought=api.predict(sold,source,t);
  if(bought.today.find(x=>x.id===1).buyed!==1||bought.findTargets([1],12,{mode:'paid-now',vip:1,includeCurrent:false})[0].label!==a[0].label)throw Error('purchased current shelf changed future RNG search');
  const uncertain=api.predict({...fixture,RandShop:{...fixture.RandShop,Fresh:null}},source,t);
  if(uncertain.findTargets([1],12,{mode:'paid-now',vip:1,includeCurrent:false}).length)throw Error('unknown quota accepted future paid search');
  const stale=api.predict(fixture,source,now);
  if(stale.findTargets([1],12,{mode:'timed-only',includeCurrent:false}).length)throw Error('stale save accepted future search');
  console.log('PASS independent future market searches with current, purchased, unknown quota and stale shelves');
 }

 const build=(s,n)=>{const v=api.assumeAllFreeVisits(s,source,n),ss=v.applied?v.save:s;return {state:api.predict(ss,source,n),anchor:n,sourceSave:ss};};
 const sim=new Function('window','marketSimActions',take('function marketSimulatedTimeline(','function marketListBounds(')+'return marketSimulatedTimeline;');
 let checks=0;
 for(const value of [undefined,null,'',-1,1.5,0,2,3,9]){
  const s={...base,RandShop:{...base.RandShop,Fresh:value}},ctx=build(s,now),known=Number.isInteger(value)&&value>=0;
  for(const vip of [0,1,5]){
   const allowance=ctx.state.paidAllowance(vip),run=actions=>sim({...marketSandbox,DAILY_DATA:source},actions)(ctx,vip,2);
   if(allowance.known!==known)throw Error('quota source availability');
   const initial=run([]);
   if(initial.quotaKnown!==known||initial.paidLeft!==(known?Math.max(0,allowance.max-value):0))throw Error('initial quota');
   if(!known&&run(['paid']).paidCount!==0)throw Error('unknown paid quota accepted');
   const r=run(['reset','paid']);
   if(!r.quotaKnown||r.paidCount!==1||r.paidLeft!==allowance.max-1)throw Error('reset paid quota');
   const u=run(['auto','paid']);
   if(!u.quotaKnown||u.paidCount!==1)throw Error('automatic reset paid quota');
   if(!build(s,reset).state.paidAllowance(vip).known)throw Error('actual daily reset quota');
   checks+=5;
  }
 }
 if(JSON.stringify(base)!==snapshot)throw Error('market source mutated');
 console.log('PASS unknown quota and 05:00 reset',checks,'checks');
 let calls=0;
 const wrapper={...api,assumeAllFreeVisits(...args){calls++;return api.assumeAllFreeVisits(...args);}};
 const harness=new Function('api','source','initial','time','let save=initial,now=time,marketSlotsOverride=0;const Date={now:()=>now*1000},window={NangmanMarket:api,DAILY_DATA:source};'+take('function marketEffectiveSlots(','// Read-only interactive ghost-market journey.')+'return {run:()=>marketForecastContext(),time:n=>{now=n},save:n=>{save=n},slots:n=>{marketSlotsOverride=n},source:n=>{window.DAILY_DATA=n}};');
 const h=harness(wrapper,source,base,now),first=h.run();
 if(!first.assumed||calls!==1)throw Error('memo setup');
 for(let i=1;i<=30;i++){
  h.time(now+i);
  const current=h.run(),expected=build(base,now+i);
  if(current.anchor!==now+i||JSON.stringify(current.sourceSave)!==JSON.stringify(expected.sourceSave)||JSON.stringify(current.state.today)!==JSON.stringify(expected.state.today))throw Error('memo scenario differs from fresh replay');
 }
 if(calls!==1)throw Error('redundant free visits replay');
 h.time(reset);const next=h.run();if(calls!==2||!next.state.paidAllowance(0).known)throw Error('daily boundary invalidation');
 h.time(unix('2026-12-13T08:01:00+09:00'));h.run();if(calls!==3)throw Error('rotation boundary invalidation');
 h.slots(4);h.run();if(calls!==4)throw Error('slot invalidation');
 h.save({...base,RandShop:{...base.RandShop,Fresh:2}});h.run();if(calls!==5)throw Error('save replacement invalidation');
 h.source({...source});h.run();if(calls!==6)throw Error('catalogue identity invalidation');
 h.time(now);h.run();if(calls!==7)throw Error('clock rollback invalidation');
 const broken=harness({...wrapper,assumeAllFreeVisits(){throw Error('synthetic replay failure')}},source,base,now).run();
 if(broken.assumed||broken.state.seedOk||!broken.assumptionError.includes('synthetic replay failure'))throw Error('failed replay must not enable prediction');
 console.log('PASS historical market cache 30 repeated renders, five invalidation boundaries and failed replay guard');
}


(async()=>{
 const code=take('function queueSaveCache(','function homeView()');
 const make=new Function('window','sessionStorage','let saveCacheQueue=Promise.resolve();'+code+'return {queue:queueSaveCache,clear:clearCommonSaveCaches,persist:persistCommonSave};');
 const log=[];let release,stored='old',failStore=false,failClear=false;
 const pending=new Promise(resolve=>{release=resolve});
 const privateCache={async clear(){log.push('private clear start');await pending;if(failClear)throw Error('private clear failed');stored=null;log.push('private clear done')},async store(root,name){log.push('store '+name);if(failStore)throw Error('store failed');stored=root;}};
 const searchCache={async clear(){log.push('search clear failed');throw Error('search cache unavailable')}};
 const h=make({NangmanPrivateSave:privateCache,NangmanSearchCache:searchCache},{removeItem(){log.push('legacy remove')}});
 const first=h.queue(h.clear).then(()=>false,()=>true);
 const second=h.queue(()=>h.persist('new','new'));
 await new Promise(resolve=>setImmediate(resolve));
 if(log.includes('store new')||!log.includes('private clear start')||!log.includes('search clear failed'))throw Error('cache clear did not wait for both operations');
 release();
 if(!await first)throw Error('partial clear success incorrectly reported');
 await second;
 if(stored!=='new'||log.indexOf('private clear done')>log.indexOf('store new'))throw Error('late delete removed replacement cache');
 failStore=true;
 const failed=await h.queue(()=>h.persist('next','next')).then(()=>null,e=>e);
 if(!failed?.oldCacheCleared||stored!==null)throw Error('failed replacement retained superseded record');
 failStore=false;await h.queue(()=>h.persist('again','again'));
 failStore=true;failClear=true;
 const uncertain=await h.queue(()=>h.persist('last','last')).then(()=>null,e=>e);
 if(!uncertain||uncertain.oldCacheCleared!==false||stored!=='again')throw Error('failed cleanup incorrectly reported success');
 const missing=make({NangmanPrivateSave:{async clear(){stored=null}}},{removeItem(){}});
 if(!await missing.clear().then(()=>false,()=>true)||stored!==null)throw Error('missing search cache skipped private deletion');
 console.log('PASS common cache deletion ordering, failed replacement cleanup, partial failures and queue recovery');
})().catch(error=>{console.error(error);process.exitCode=1});

(async()=>{
 const make=new Function('return (async()=>{'+
 `let save={MainRole:{ID:1}},filename='fixture',roles=[{}],homeNotice='',saveRequestEpoch=0,harRequestEpoch=0,harBusy=false,harDownloadBlob=null,saveCacheNeedsClear=false,fail=true;const escape=String,confirm=()=>true,sessionStorage={removeItem(){}},render=()=>{},replaceCommonSave=(root,name,next)=>{save=root;filename=name;roles=next},queueSaveCache=work=>work(),clearCommonSaveCaches=async()=>{if(fail)throw Error('synthetic failure')};`+
 take('function homeView()','// All save entry points')+
 take('async function clearHomeSave()','function downloadHomeJson()')+
 `if(!homeView().includes('세이브 해제'))throw Error('loaded clear missing');await clearHomeSave();if(save||!saveCacheNeedsClear||!homeView().includes('로컬 기록 삭제 재시도'))throw Error('failed clear hid retry');fail=false;await clearHomeSave();if(saveCacheNeedsClear||homeView().includes('homeClearJson'))throw Error('successful retry retained stale action');})()`);
 await make();
 console.log('PASS local save clear failure keeps a usable retry action');
})().catch(error=>{console.error(error);process.exitCode=1;});

{
 const assert=require('node:assert/strict');
 const build=new Function(take('const growthSaveMemo=','function yyProgressView(')+'return buildYYProgressEntries;')();
 const role={type:'동료',id:201,raw:{ID:201,Level:100}};
 const base=[{Key:'join_LiuShanMen',Value:1},{Key:'lv_LiuShanMen',Value:5},{Key:'lv100_lsm',Value:1}];
 const training=(flags)=>build({globalVariable:flags},role,'training').items;
 const atk=flags=>training(flags).find(x=>x.title==='육선문 기문 연마').values[0].current;
 for(const Value of [null,'','  ',-1,1.5,Infinity,Number.MAX_SAFE_INTEGER+1,{}]){
  assert.equal(atk([...base,{Key:'2660_atk_201',Value}]),null);
 }
 for(const values of [[12,12],[12,'12'],[12,13],[null,12],[12,13,12]]){
  assert.equal(atk([...base,...values.map(Value=>({Key:'2660_atk_201',Value}))]),values.every(x=>x!=null&&Number(x)===12)?12:null);
 }
 const conflict=training([...base,{Key:'join_LiuShanMen',Value:0},{Key:'2660_atk_201',Value:12}]);
 assert.ok(!conflict.some(x=>x.title==='육선문 기문 연마'));
 assert.ok(conflict.some(x=>x.title==='동료 육체 연마'));

 for(const [lsm,jhg,expected] of [[1,0,'육선문 기문 연마'],[0,1,'구혼각 혈지 정련'],[1,null,'동료 육체 연마'],[null,1,'동료 육체 연마'],[1,1,'동료 육체 연마'],[0,0,'동료 육체 연마']]){
  const g=training({join_LiuShanMen:lsm,join_JuHunGe:jhg,lv_LiuShanMen:5,lv_JuHunGe:5,'2660_atk_201':20}).filter(x=>/기문 연마|혈지 정련|동료 육체 연마/.test(x.title));
  assert.equal(g.length,1);assert.equal(g[0].title,expected);assert.equal(g[0].values[0].current,20);
 }
 console.log('PASS conflicting and malformed training records preserve unknown values and neutral faction history');
}

{
 const assert=require('node:assert/strict');
 let groups=0,regions=0,rewards=0;
 const make=new Function('questUnifiedGroup','questUnifiedRegion','questUnifiedTitle','questUnifiedReward','escape','equalWikiRefs',
  take('let questIndexMemo=null;','function questView()')+'return {index:questListIndex,filter:questFilteredRows,summary:questSummaryHtml};');
 const api=make(x=>{groups++;return [x.type===1?'main':'sub','분류']},x=>{regions++;return ['a','지역']},x=>x.name,x=>{rewards++;return '<span>'+x.name+'</span>'},String,(a,b)=>!!a&&a.length===b.length&&a.every((v,i)=>v===b[i]));
 const m={rows:Array.from({length:738},(_,i)=>({id:String(i+1),name:'임무 '+(i+1),detail:'합성',type:i%2?1:2,state:i%3?'before':'done',reward:[],evidence:'합성'})),rowMap:new Map()};
 const idx=api.index(m);let reads=0;
 for(let round=0;round<10;round++)for(const tab of ['before','done']){
  const rows=api.filter(idx,m,tab,'all','all','임무');
  assert.deepEqual(rows,m.rows.filter(x=>x.state===tab));
  for(const x of rows.slice(0,100)){assert.ok(api.summary(idx,x,m).includes(x.name));reads++;}
 }
 assert.equal(groups,738);assert.equal(regions,738);assert.equal(reads,2000);assert.equal(rewards,200);
 assert.equal(idx.filters.size,2);
 for(let i=0;i<30;i++)api.filter(idx,m,'done','all','all','unique'+i);
 assert.equal(idx.filters.size,16);
 const fresh=api.index({...m});assert.notEqual(fresh,idx);assert.equal(fresh.filters.size,0);
 console.log('PASS bounded quest filters and summary reuse; 1800 redundant summary constructions avoided');
}

{
 const assert=require('node:assert/strict');
 const build=new Function(take('const growthSaveMemo=','function yyProgressView(')+'return yyProgressEntries;')();
 const main={type:'주인공',id:101,name:'합성 주인공',raw:{ID:101}},comp={type:'동료',id:201,name:'합성 동료',raw:{ID:201}};
 const people=[main,comp],entries=people.map(r=>({r}));
 const save={globalVariable:{num_guiyun_hit:102,ng_addmaxhp:101,ng_addmaxzq:200,home_ssrx_max:31,duanwu_qc_mulan:1,first_2650:3,first_3746:1,'3765_101':4,'3765_201':2,'3766_101':5,'3767_101':3,'3768_101':1}};
 const get=(r,mode,name)=>build(save,r,mode).items.find(g=>g.title===name);
 assert.deepEqual(get(main,'training','귀운도 파도 수련').values[0],{label:'명중',current:102,max:100,soft:true});
 const hidden=['남궁 선배 경락 조율','석쇄력 겨루기','미나리만두','부추만두','돼지고기만두','소고기만두','단오절 목란탕','납팔죽'];
 for(const role of [main,comp])for(const mode of ['training','consumable','other'])
  for(const name of hidden)assert.equal(get(role,mode,name),undefined);
 assert.equal(get(comp,'training','귀운도 파도 수련'),undefined);
 assert.equal(get(main,'consumable','자오취골단').values[0].current,1);
 const model=new Function('yyProgressEntries','yyGrowthRecordCard','escape','let save={},roles=[];'+take('const accountCharacterGrowthState=','function bindAccountGrowthCards(')+'return {set:(s,r)=>{save=s;roles=r},cards:accountCharacterGrowthCards,state:accountGrowthSelection};')(build,g=>'<section>'+g.title+'</section>',String);
 model.set(save,people);
 for(const mode of ['training','consumable'])for(const scope of ['main','companion']){
  model.state(entries,mode).scope=scope;
  const html=model.cards(entries,mode);
  assert.equal((html.match(/class="growth-shared-card"/g)||[]).length,mode==='training'?0:1);
  assert.equal((html.match(/class="growth-role-card"/g)||[]).length,1);
  for(const name of hidden)assert.ok(!html.includes(name));
   if(mode==='consumable')assert.equal(html.split('자오취골단').length-1,1);
 }
 console.log('PASS Korean server hides unreleased growth records even with positive counters; released caps and shared ownership retained');
}
{
 const assert=require('node:assert/strict');let draws=0;
 const card=new Function('escape','yyPillEffect','accountProgressBar',take('const growthRecordHtmlMemo=','function yyRoleGrowthOverview(')+'return yyGrowthRecordCard;')(String,()=>'',()=>{draws++;return '<meter></meter>'});
 const groups=Array.from({length:100},(_,i)=>({title:'합성 '+i,values:[{label:'횟수',current:i,max:100}]}));
 for(let pass=0;pass<20;pass++)for(const group of groups)assert.ok(card(group,'training').includes(group.title));
 assert.equal(draws,100);
 card(groups[0],'consumable');assert.equal(draws,101);
 assert.ok(card(groups[0],'training',{values:[{label:'대체',current:1,max:2}]}).includes('대체'));assert.equal(draws,102);
 card({...groups[0]},'training');assert.equal(draws,103);
 assert.ok(card({title:'공통 기록',detail:'수령 인물 미확인',values:[{label:'횟수',current:1,max:1}]},'training').includes('수령 인물 미확인'));
 console.log('PASS 1900 redundant growth tile builds avoided; kind, override and new-save record isolation');
}
{
 const assert=require('node:assert/strict');
 const search=new Function('questUnifiedTitle',take('function questSearchText(','function questFilteredRows(')+'return questSearchText;')(x=>x.name);
 const entry={group:['main','주요'],region:['a','지역'],search:null,x:{name:'합성 임무',detail:'',evidence:'원본 실행 완료 확인',reward:[]}};
 assert.ok(search(entry,{}).includes('원본 실행 완료 확인'));
 console.log('PASS quest evidence label searchable');
}

{
 const assert=require('node:assert/strict');
 const build=new Function(take('const growthSaveMemo=','function yyProgressView(')+'return yyProgressEntries;')();
 const main={type:'주인공',id:101,raw:{ID:101,EatDrugs:[{ID:2617,Count:7},null]}};
 const s={MainRole:{ID:101},globalVariable:[{Key:'num_guiyun_hit',Value:102},{Key:'2633_101',Value:3},null]};
 const get=(save,mode,name)=>build(save,main,mode).items.find(g=>g.title===name).values[0].current;
 for(const obj of [s,[s],{data:s},[{data:s}],{data:[s]},{data:[{data:s}]}]){
  assert.equal(get(obj,'training','귀운도 파도 수련'),102);
  assert.equal(get(obj,'consumable','용호단'),3);
  assert.equal(get(obj,'consumable','풍령단'),null);
  assert.equal(get(obj,'consumable','대력환'),7);
  assert.equal(get(obj,'consumable','영허단'),null);
 }
 for(const invalid of [null,{},[],{Key:''},{Key:true},{Key:1.5},{Key:' '}]){
  const obj={globalVariable:[{Key:'2633_101',Value:3},invalid]};
  assert.equal(get(obj,'consumable','용호단'),3);
  assert.equal(get(obj,'consumable','풍령단'),null);
 }
 assert.equal(get({globalVariable:[]},'consumable','용호단'),0);
 console.log('PASS nested save envelopes and incomplete growth array guards');
}

{
 const assert=require('node:assert/strict');let renders=0;
 const r={type:'동료',name:'합성 동료',id:1},entries=[{r}];
 let current={available:true,items:[{title:'합성 단약',values:[{current:1,max:5}]}]};
 const ui=new Function('yyProgressEntries','yyGrowthRecordCard','escape','let save={},roles=[];'+take('const accountCharacterGrowthState=','function bindAccountGrowthCards(')+'return {set:(s,r)=>{save=s;roles=r},cards:accountCharacterGrowthCards};')(()=>current,g=>{renders++;return '<section>'+g.title+':'+g.values[0].current+'</section>'},String);
 ui.set({},[r]);const first=ui.cards(entries,'consumable');for(let i=0;i<100;i++)assert.equal(ui.cards(entries,'consumable'),first);assert.equal(renders,1);
 r.name='새 이름';assert.ok(ui.cards(entries,'consumable').includes('새 이름'));assert.equal(renders,2);
 ui.set({},[{},r]);assert.ok(ui.cards(entries,'consumable').includes('data-growth-detail="1"'));assert.equal(renders,3);
 current={available:true,items:[{title:'합성 단약',values:[{current:4,max:5}]}]};assert.ok(ui.cards(entries,'consumable').includes('합성 단약:4'));assert.equal(renders,4);
 ui.cards(entries,'training');assert.equal(renders,5);
 console.log('PASS repeated account growth card reuse and save model/name/index/mode invalidation');
}

{
 const assert=require('node:assert/strict');let builds=0;
 const detail=new Function('buildQuestUnifiedDetail',take('const questDetailHtmlMemo=','function buildQuestUnifiedDetail(')+'return questUnifiedDetail;')((x,m)=>{builds++;return m.label+':'+x.id});
 const m={label:'save A'},n={label:'save B'},rows=Array.from({length:32},(_,i)=>({id:i}));
 for(let pass=0;pass<20;pass++)for(const x of rows)assert.equal(detail(x,m),'save A:'+x.id);
 assert.equal(builds,32);
 detail(rows[0],m);detail({id:32},m);detail(rows[0],m);assert.equal(builds,33);
 detail(rows[1],m);assert.equal(builds,34);
 assert.equal(detail(rows[0],n),'save B:0');assert.equal(builds,35);
 assert.equal(detail(rows[0],m),'save A:0');assert.equal(builds,35);
 console.log('PASS quest detail LRU: 608 repeated builds avoided, bounded eviction and model isolation');
}

{
 const assert=require('node:assert/strict');
 const oldAside={isEqualNode:n=>n.same,replaceWith:n=>{aside=n;changes++}},oldMain={replaceWith:n=>{main=n;replaced++}};
 let aside=oldAside,main=oldMain,changes=0,replaced=0;
 const old={classList:{contains:x=>x==='role-page'},querySelector:s=>s==='.role-page-aside'?oldAside:oldMain};
 let nextAside={same:true},nextMain={id:1},next={classList:{contains:x=>x==='role-page'},querySelector:s=>s==='.role-page-aside'?nextAside:nextMain};
 const doc={createElement:()=>({content:{firstElementChild:next}})};
 const preserve=new Function('document',take('function preserveCharacterPicker(','function renderMainView(')+'return preserveCharacterPicker;')(doc);
 const host={children:[old],firstElementChild:old};
 assert.equal(preserve(host,'x'),true);assert.equal(aside,oldAside);assert.equal(changes,0);assert.equal(main,nextMain);
 nextAside={same:false};nextMain={id:2};assert.equal(preserve(host,'x'),true);assert.equal(aside,nextAside);assert.equal(changes,1);assert.equal(replaced,2);
 assert.equal(preserve({children:[]},'x'),false);
 console.log('PASS unchanged character picker preserved; changed selection/markup replaces it');
}

(async()=>{
 const assert=require('node:assert/strict');
 for(const kind of ['dungeon','purple']){
  const dungeon=kind==='dungeon';
  const code=dungeon?take('let dungeonNativeNode=null','// Native purple forecast'):take('function updatePurpleVisibility(){',"window.addEventListener('message',event=>{");
  const run=new Function('kind','assert',`
let v='drop',dropSelectedMode=kind,save={id:1},attempts=[],pending=[];
const node=()=>({parentNode:null,remove(){},replaceChildren(){}});
function makeHost(){return {hidden:false,children:[],_text:'',set textContent(x){this._text=x;this.children=[]},get textContent(){return this._text},append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x;this._text='';for(const e of x)e.parentNode=this}}}
let host=makeHost();
const $=()=>host,document={createElement:()=>node()},window={EQUIP_DATA:{equipment:{}}},openPurpleEquipmentDetail=()=>{};
const load=path=>{attempts.push(path);return new Promise((resolve,reject)=>pending.push({resolve,reject}))};
${dungeon?'':"let purpleNativeView=null,purpleNativePending=null,purpleNativeSave=null,purpleNativeError='',purpleNativeAttempt=0;function releasePurpleView(){purpleNativeView?.dispose();purpleNativeView=null;purpleNativeSave=null;}"}
${code.replaceAll('import(path)','load(path)')}
const update=${dungeon?'updateDungeonVisibility':'updatePurpleVisibility'},current=()=>${dungeon?'dungeonNativePending':'purpleNativePending'};
return (async()=>{
 update();assert.equal(attempts.length,1);
 ${dungeon?'host=makeHost();':''}update();assert.equal(attempts.length,1);assert.match(host.textContent,/준비 중/);
 v='home';let first=current();pending.shift().reject(Error('synthetic network failure'));await first;
 v='drop';${dungeon?'host=makeHost();':''}update();assert.equal(attempts.length,1);
 assert.equal(host.children.at(-1).textContent,'다시 불러오기');
 ${dungeon?'host=makeHost();':''}update();assert.equal(attempts.length,1);
 host.children.at(-1).onclick();assert.equal(attempts.length,2);assert.match(attempts[1],/&retry=1$/);
 let second=current();pending.shift().resolve(${dungeon?'({mountDungeon(){}})':'({createPurpleView(){return {node:node(),apply(){},dispose(){}}}})'});await second;
 assert.equal(host.children.length,1);assert.equal(current(),null);
 update();assert.equal(attempts.length,2);
})();`);
  await run(kind,assert);
 }
 console.log('PASS dungeon/purple import failure off-tab, redraw, retry cache bust and successful recovery');
})().catch(error=>{console.error(error);process.exitCode=1});

{
 const assert=require('node:assert/strict');
 const source=take('const wikiCatalogueIndexes=','const wikiStatusReverseMemo=');
 const ui=new Function(`let wikiFilterMemo=null,wikiSearchIndexMemo=null,wikiSelectedCategory='misc',wikiQuery='',checks=0;const window={NANGMAN_STATUS_EFFECTS_KO:{matches:(v,q)=>{checks++;return v.includes(q)}}},equalWikiRefs=(a,b)=>!!a&&a.length===b.length&&a.every((v,i)=>v===b[i]),wikiName=x=>x.obj.n,wikiExactRelationSearchText=()=>'';\n`+source+`return {search(src,ko,q){wikiQuery=q;return wikiFilterRows(src,ko)},count:()=>checks,size:()=>wikiSearchIndexMemo.queries.size};`)();
 const rows=Array.from({length:100},(_,i)=>({id:i,key:'items:'+i,cat:'misc',source:'items',obj:{n:'항목 '+i}})),ko=new Map();
 const first=ui.search(rows,ko,'항목 1');ui.search(rows,ko,'항목 2');assert.equal(ui.search(rows,ko,'항목 1'),first);assert.equal(ui.count(),200);
 for(let i=0;i<20;i++)ui.search(rows,ko,'검색 '+i);
 assert.equal(ui.size(),12);const n=ui.count();ui.search(rows,new Map(),'검색 19');assert.equal(ui.count(),n+100);
 console.log('PASS bounded wiki query reuse and reference invalidation');
}
{
 const assert=require('node:assert/strict');
 const ui=new Function(`let builds=0,koreanWiki=[],window={};const equalWikiRefs=(a,b)=>!!a&&a.length===b.length&&a.every((v,i)=>v===b[i]);function buildYYRoleActiveLoadout(r){builds++;return r.raw.name;}\n`+take('const activeLoadoutMemo=','function buildYYRoleActiveLoadout(')+`return {render:yyRoleActiveLoadout,builds:()=>builds,reload(){koreanWiki=[]}};`)();
 const role={raw:{name:'A'}};for(let i=0;i<100;i++)assert.equal(ui.render(role),'A');assert.equal(ui.builds(),1);ui.reload();ui.render(role);assert.equal(ui.builds(),2);role.raw={name:'B'};assert.equal(ui.render(role),'B');assert.equal(ui.builds(),3);
 console.log('PASS active loadout reuse and save/reference identity');
}

{
 const assert=require('node:assert/strict');
 const ui=new Function(`let builds=0;const window={},wikiIconGroups=new Map(),wikiCalcStats={str:200,neij:1000},equalWikiRefs=(a,b)=>!!a&&a.length===b.length&&a.every((v,i)=>v===b[i]);function buildWikiMartialInfo(x,ko,src){builds++;return x.id+':'+wikiCalcStats.str;}\n`+take('const wikiMartialMarkupMemo=','function buildWikiMartialInfo(')+`return {render:wikiMartialInfo,builds:()=>builds,size:()=>wikiMartialMarkupMemo.size,stat(n){wikiCalcStats.str=n},load(){window.NangmanWikiMartial={}},icons(){wikiIconGroups.set('buff',{loaded:new Set([1])})}};`)();
 const a={id:1},ko=new Map(),src=[];
 for(let i=0;i<100;i++)assert.equal(ui.render(a,ko,src),'1:200');assert.equal(ui.builds(),1);
 ui.stat(300);assert.equal(ui.render(a,ko,src),'1:300');ui.load();ui.render(a,ko,src);ui.icons();ui.render(a,ko,src);assert.equal(ui.builds(),4);
 for(let i=0;i<12;i++)ui.render({id:i},ko,src);assert.equal(ui.size(),8);ui.render(a,ko,src);assert.equal(ui.builds(),17);
 ui.render(a,new Map(),src);assert.equal(ui.builds(),18);console.log('PASS bounded martial detail reuse, stat, catalogue and icon invalidation');
}
(async()=>{
 const assert=require('node:assert/strict');
 const source=take('let nativeEquipmentView=null','function nativeEquipmentOpenDetail(')+take('function showNativeEquipmentError(','function sendSaveToEquipment(');
 await new Function('assert',`
let v='equip',save={id:'A'},equipTab='find',equipDetail=null,applied=[],disposed=[],imports=[],create=[],equipmentStatus={},equipmentFrames=new Map();
const node=()=>({parentNode:null,children:[],hidden:false,_text:'',set textContent(x){this._text=x;this.children=[]},get textContent(){return this._text},append(...xs){this.children.push(...xs);for(const x of xs)x.parentNode=this},replaceChildren(...xs){this.children=[];this.append(...xs)},remove(){this.parentNode=null}});
const area=node(),document={createElement:node,documentElement:{dataset:{theme:'paper'}}};
const featureScripts={wikiEquip:[[]]},loadFeatureScript=()=>Promise.resolve(),nativeEquipmentOpenDetail=()=>{},nativeEquipmentCloseDetail=()=>{},sendEquipmentFocus=()=>true,updateEquipmentVisibility=()=>updateNativeEquipment(area);
const load=path=>new Promise((resolve,reject)=>imports.push({path,resolve,reject}));
const module={createEquipmentView:()=>new Promise(resolve=>create.push(resolve))};
const instance=id=>({node:node(),apply(s){applied.push([id,s.id])},open(){},pause(){},dispose(){disposed.push(id)}});
${source.replaceAll('import(path)','load(path)')}
const tick=async()=>{for(let i=0;i<10;i++)await Promise.resolve()};
return (async()=>{
 updateNativeEquipment(area);const a=nativeEquipmentPending;imports[0].resolve(module);await tick();assert.equal(create.length,1);
 releaseNativeEquipment();save={id:'B'};updateNativeEquipment(area);assert.equal(imports.length,1);
 create[0](instance('A'));await a;await tick();assert.deepEqual(disposed,['A']);assert.equal(applied.length,0);assert.equal(imports.length,2);
 imports[1].resolve(module);await tick();const b=nativeEquipmentPending;create[1](instance('B'));await b;assert.deepEqual(applied,[['B','B']]);
 releaseNativeEquipment();updateNativeEquipment(area);let c=nativeEquipmentPending;imports[2].reject(Error('failed'));await c;assert.equal(nativeEquipmentFailed,true);
 nativeEquipmentHost.children[1].onclick();assert.equal(imports.length,4);assert.match(imports[3].path,/&retry=1$/);
 let d=nativeEquipmentPending;imports[3].resolve(module);await tick();create[2](instance('retry'));await d;assert.deepEqual(applied.at(-1),['retry','B']);
 releaseNativeEquipment();updateNativeEquipment(area);let stale=nativeEquipmentPending;releaseNativeEquipment();save={id:'C'};updateNativeEquipment(area);imports[4].reject(Error('old failed'));await stale;await tick();assert.equal(nativeEquipmentFailed,false);assert.equal(imports.length,6);
 const latest=nativeEquipmentPending;imports[5].resolve(module);await tick();create[3](instance('C'));await latest;assert.deepEqual(applied.at(-1),['C','C']);
})();`)(assert);
 console.log('PASS equipment pending host ownership, retry and stale save/error isolation');
})().catch(error=>{console.error(error);process.exitCode=1});

{
 const assert=require('node:assert/strict');
 const hero=new Function(take('function moduleHero(','function embeddedEngine(')+'return moduleHero;')();
 assert.equal(hero('장비',''),'<div class="module-head"><h2>장비</h2></div>');
 assert.ok(index.includes('id="mobile-content-density-v151"'));
 assert.ok(index.includes('08시·20시마다 게임에서 암시장을 열어야 무료 갱신이 적용됩니다.'));
 assert.ok(index.includes('희귀 상품 13종은 구매 한도에 따라 이후 갱신 결과가 달라질 수 있습니다.'));
 assert.ok(index.includes('패자투연 드랍은 제외되므로'));
 assert.ok(index.includes("!state.seedOk?'<p class=\"market-limit-note\">'+escape(status)"));
 assert.ok(index.includes('습득 무학별 수련 기여분 · '));
 console.log('PASS compact mobile copy retains predictive conditions and error notice');
}

{
 const assert=require('node:assert/strict');
 const view=new Function('yyRoleCultivationModel','yyRoleSection','escape','window','wikiHasChinese',take('function yyCultivationView(','function yyCultivationAudit(')+'return yyCultivationView;')(m=>m,(title,html)=>html,String,{},()=>false);
 const m={records:[{name:'내공',extra:0,learned:0,current:0,overflow:0,fixed:0,transferable:0,history:[],skills:[]}],total:0,savedExtra:0,transferable:0};
 const empty=view(m);assert.doesNotMatch(empty,/compact-reference|yy-cult-history/);
 m.records[0].skills=[{id:42,chong:2,level:3,current:12}];m.records[0].history=[{name:'합성 수련',value:5}];
 const nonempty=view(m);assert.match(nonempty,/<details class="account-track compact-reference"><summary>습득 무학별 수련 기여분 · 1건/);assert.match(nonempty,/무학 #42/);assert.match(nonempty,/합성 수련 5/);
 console.log('PASS empty contribution hidden and nonempty detail records retained');
}

{
 const assert=require('node:assert/strict');
 const fields=new Function('wikiFormatField',take('function wikiAdditionalFields(','function wikiView(')+'return wikiAdditionalFields;')((key,val)=>'<span>'+key+':'+val+'</span>');
 assert.equal(fields({source:'martial',obj:{lv:80}}),'');
 assert.equal(fields({source:'equips',cat:'equip',obj:{lv:90,type:3}}),'');
 assert.equal(fields({source:'items',cat:'misc',obj:{lv:10,grade:2}}),'<div class="wiki-detail-fields"><span>grade:2</span></div>');
 assert.equal(fields({source:'items',obj:{id:1,n:'항목'}}),'');
 console.log('PASS wiki duplicate level and empty field blocks removed');
}
