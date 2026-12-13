'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context={window:{}};vm.runInNewContext(fs.readFileSync('engine/quest-branch.js','utf8'),context);
const api=context.window.NangmanQuest,src=JSON.parse(fs.readFileSync('data/quest-60014.json','utf8')).quests;
context.window.NANGMAN_QUEST_60014={quests:src};
const save={MainRole:{Level:100},Task:{id:9999999},Branch:{wyc_Bridge:{step:-1},taz_SunXie:{step:2},cd_lyxl:{step:-1},yyl_hx:{step:-1}},globalVariable:{gt_task_num:8607090,yyl_end:1}};
const m=api.catalogModel(save,src);
assert.equal(m.rowMap.get('600').state,'done');
assert.equal(m.rowMap.get('6').state,'active');
assert.equal(m.rowMap.get('86').state,'done');
assert.equal(m.rowMap.get('86').selectedVariant,'87');
assert.equal(m.rows.filter(x=>x.id==='86'||x.id==='87').length,1);
assert.equal(m.rowMap.get('87').state,'done');
assert.equal(m.rowMap.get('169').state,'before');
assert.equal(m.rowMap.get('150').state,'done');
assert.equal(m.rowMap.get('956').opening.status,'candidate');
assert.ok(!m.rows.some(x=>x.id==='957'));
assert.equal(m.rowMap.get('5').reward[0].name,'청룡옥각');
assert.equal(m.rowMap.get('1045').conditions.find(x=>x.type===4).match,null);
assert.equal(m.rowMap.get('917').state,'before');
assert.notEqual(api.catalogModel({MainRole:{},Task:{id:9999999},globalVariable:{},Branch:{}},src).rowMap.get('169').state,'done');
assert.equal(api.catalogModel(null,src).hasSave,false);
const sect=api.catalogModel({MainRole:{MenPai:7},Task:{id:9999999},Branch:{},globalVariable:{in_MenPai:7}},src);
assert.equal(sect.rowMap.get('1800').state,'done');
assert.equal(sect.rowMap.get('1500').state,'before');
assert.equal(sect.rowMap.get('1550').state,'before');
assert.equal(sect.rowMap.get('1804').conditions[0].match,null);
assert.ok(!sect.rows.some(x=>x.id==='1804'));
assert.ok(sect.rowMap.get('1800').guides.length>=3);
assert.equal(api.rewardList([1,1337,1])[0].name,'기인요술');
assert.ok(sect.allRows.every(x=>x.reward.every(r=>r.name)), 'all original reward identifiers resolved');
const html=fs.readFileSync('index.html','utf8');
assert.ok(html.includes("['active','진행 중'],['done','완료'],['before','도감 미완료']"));
assert.ok(html.includes('compositionend'));
console.log('PASS: original catalogue state mapping, waiting sentinel, reward names, explicit unlock candidates, unknown predicates, IME');

const unsect=api.catalogModel({MainRole:{Level:80,MenPai:0,Sex:2,Neis:[{ID:22350}],Taolus:[{ID:20410}]},Task:{id:9999999},Branch:{},globalVariable:{num_Biao:7,gt_task_num:8607090}},src);
assert.equal(unsect.rowMap.get('1500').opening.status,'blocked');
assert.equal(unsect.rowMap.get('1600').opening.status,'candidate');
assert.equal(unsect.rowMap.get('1288').opening.status,'partial');
assert.equal(unsect.rowMap.get('1017').opening.status,'partial');
assert.equal(unsect.rowMap.get('990').opening.status,'unknown');
const low=api.catalogModel({MainRole:{Level:39,MenPai:0,Sex:1},globalVariable:{num_Biao:10}},src);
assert.equal(low.rowMap.get('1017').opening.status,'blocked');
assert.equal(low.rowMap.get('1288').opening.status,'blocked');
assert.equal(low.rowMap.get('1500').opening.status,'candidate');
assert.equal(low.rowMap.get('1750').opening.status,'blocked');
assert.ok(unsect.openingCount>=19);
console.log('PASS: source-backed opening checks, unverified conditions never treated as satisfied');

const completed=api.catalogModel({MainRole:{Level:100,MenPai:7},Task:{id:9999999},Roles:[{ID:10030},{ID:10031},{ID:10044}],Branch:{ywg_secback:{step:-1},lxz_branch_wuzhe:{step:-1},gyd_zx:{step:-1},cd_dmqj:{step:-1},qjd_lyk:{step:-1},yyl_hx:{step:-1},hz_dkdmy:{step:-1},cd_mzss:{step:-1},hz_jhpz:{step:-1}},globalVariable:{jhpzyc:1,gt_task_num:8607090}},src);
for(const id of ['403','1035','1041','1120','1437','86','101','1117','907','430','440','465'])assert.equal(completed.rowMap.get(id).state,'done',id);
assert.equal(completed.rowMap.get('86').selectedVariant,'86');
assert.equal(completed.rowMap.get('907').selectedVariant,'907');
assert.equal(completed.rowMap.get('431').state,'before');
assert.equal(completed.rowMap.get('442').state,'before');
assert.equal(completed.rowMap.get('535').state,'before');
assert.ok(!completed.rows.some(x=>x.id==='1509'));
assert.ok(!completed.rows.some(x=>x.id==='1121'));
const training=api.catalogModel({MainRole:{},Branch:{kjg_sxb:{step:2}}},src);
assert.equal(training.rowMap.get('1290').state,'active');
assert.ok(html.includes('data-quest-page'));
assert.ok(html.includes('filtered.slice(first,last)'));
assert.ok(!html.includes('data-quest-more="catalog"'));
console.log('PASS: terminal branch grouping, alternate endings, owned companion parent only, section headers excluded, pagination');

const twoEnds=api.catalogModel({MainRole:{},Branch:{hs_xiaoman:{step:-1},ty_tengchongzhisi:{step:-1}},globalVariable:{}},src);
assert.equal(twoEnds.rowMap.get('96').state,'done');
assert.equal(twoEnds.rowMap.get('96').selectedVariant,'96');
const oneEnd=api.catalogModel({MainRole:{},Branch:{hs_xiaoman:{step:-1}},globalVariable:{}},src);
assert.equal(oneEnd.rowMap.get('96').state,'done');
assert.equal(api.catalogModel({MainRole:{},Roles:[{ID:10062}]},src).rowMap.get('570').state,'done');
console.log('PASS: distinct terminal story branches, no invented ending, acquired companion parent');

const past=api.catalogModel({MainRole:{MenPai:7},Branch:{td_duanti:{step:-1},lyg_wugong_tamoon:{step:-1},ty_xingyun:{step:-1},cl_branch_mafei:{step:-1},jwg_zhenpai_jwj:{step:-1}},globalVariable:{Class_Tiandao:-1,beifen_LinYue:-1,Class_TaiYi:-1,Class_Canglang:-1,class_jianwang:-1}},src);
for(const id of ['1550','1600','1650','1700','1750']){assert.equal(past.rowMap.get(id).state,'done');assert.ok(past.rowMap.get(id).formerSect);}
assert.equal(past.rowMap.get('1500').state,'before');
const rankOnly=api.catalogModel({MainRole:{MenPai:7},globalVariable:{Class_Tiandao:-1}},src);
assert.equal(rankOnly.rowMap.get('1550').state,'before');
const tutorial=api.catalogModel({MainRole:{Neis:[{ID:22300}]},Roles:[{ID:10012}],globalVariable:{wyc_Hole1_Enter:1}},src);
assert.equal(tutorial.rowMap.get('415').state,'done');
assert.equal(tutorial.rowMap.get('420').state,'before');
assert.equal(tutorial.rowMap.get('425').state,'before');
assert.equal(tutorial.rowMap.get('833').state,'before');
assert.ok(tutorial.rowMap.get('833').acquiredUnconfirmed);
const inline=api.catalogModel({MainRole:{Level:85,LifeSkills:[{ID:313,Level:202}]},Branch:{explore_map:{step:-1}},globalVariable:{kjg_desc_beifen:'간담상조'}},src);
assert.equal(inline.rowMap.get('712').opening.status,'candidate');
assert.equal(inline.rowMap.get('1292').opening.status,'candidate');
assert.equal(inline.rowMap.get('1613').opening.status,'partial');
assert.equal(inline.rowMap.get('915').name,'표차 습격 도적');
assert.ok(inline.openingCount>=48);
console.log('PASS: historical school evidence, exclusive tutorial recruitment, reward acquisition distinct from completion, inline source prerequisites');

const gateOnly=api.catalogModel({MainRole:{},Branch:{'90_dcy':{step:-1},sfj_byjpre:{step:-1},yewai_txswd:{step:-1}},globalVariable:{}},src);
for(const id of ['1930','1970','1980']){assert.equal(gateOnly.rowMap.get(id).state,'before');assert.ok(gateOnly.rowMap.get(id).dungeonReady);}
assert.equal(gateOnly.rowMap.get('916').state,'done');
assert.equal(gateOnly.rowMap.get('1971').bossProfile,true);
assert.ok(!gateOnly.rows.some(x=>x.id==='1971'));
assert.equal(gateOnly.rowMap.get('2600').dungeon,undefined);
const cleared=api.catalogModel({MainRole:{},globalVariable:{quick_dcy:21,win_dcy:3,quick_trm:9,quick_byj:30,win_lsby:1}},src);
for(const id of ['1930','1970','1980','1990'])assert.equal(cleared.rowMap.get(id).state,'done');
assert.equal(cleared.rowMap.get('1970').dungeon.turns,21);
assert.equal(cleared.rowMap.get('1970').dungeon.wins,3);
assert.equal(cleared.bossCount,52);
const partialEnd=api.catalogModel({MainRole:{},Branch:{jlg_dtdzhg:{step:-1},hz_dtdzhg2:{step:1,hint:true}},globalVariable:{dtdzhg_save1:2}},src);
assert.equal(partialEnd.rowMap.get('1824').state,'active');
console.log('PASS: dungeon gate and clear records distinct, boss profiles, actual turn semantics, later independent branch not bypassed');

const faction=api.catalogModel({MainRole:{Level:85,LifeSkills:[{ID:313,Level:202}]},globalVariable:{Class_zysy:5,Class_des_zysy:'간담상조',Class_jjb:6,Class_des_jjb:'친밀무간',beifen_gyd:5,gyd_desc_beifen:'간담상조',gx_gyd:45000,beifen_kjg:5,kjg_desc_beifen:'간담상조',zjsz_shop:4,zjsz_xr_haogan:'친밀무간'}},src);
assert.equal(faction.factions.length,13);
assert.equal(faction.rowMap.get('917').state,'done');
assert.equal(faction.rowMap.get('919').opening.checks.find(c=>c.label.includes('지동도합')).match,true);
for(const id of ['920','993','1019','1292'])assert.equal(faction.rowMap.get(id).opening.status,'candidate',id);
assert.equal(faction.rowMap.get('1043').opening.checks.find(c=>c.label.includes('공헌')).match,null);
assert.equal(faction.rowMap.get('1043').faction.counter,45000);
assert.equal(faction.rowMap.get('1030').faction.related.length,3);
assert.equal(faction.rowMap.get('1030').state,'done');
assert.equal(faction.rowMap.get('1043').state,'before');
const factionMissing=api.catalogModel({MainRole:{Level:85},globalVariable:{Class_zysy:1,Class_des_zysy:'일반 교제',Class_jjb:5,Class_des_jjb:'간담상조'}},src);
assert.equal(factionMissing.rowMap.get('919').opening.status,'blocked');
assert.equal(factionMissing.rowMap.get('1019').opening.status,'partial');
console.log('PASS: source faction gates, exact rank checks, no assumed contribution semantics');

const artState=api.catalogModel({MainRole:{Level:100,Taolus:[{ID:21740,Chong:9},{ID:21730,Chong:8}],Neis:[{ID:23250,Chong:4},{ID:23230,Chong:3}],Qings:[],Equips:[]},Roles:[{ID:10030,Neis:[{ID:22300}],Equips:[{ID:4423,Num:1}]}],Items:[],Equips:[],EncryptDepots:{a:{Depots:[{ID:4431,Num:1}]}},Branch:{lyg_wugong_tamoon:{step:-1}}},src);
assert.equal(artState.rowMap.get('1814').opening.status,'candidate');
assert.equal(artState.rowMap.get('1815').opening.status,'blocked');
assert.equal(artState.rowMap.get('1617').opening.status,'blocked');
assert.equal(artState.rowMap.get('1611').opening.status,'candidate');
assert.equal(artState.rowMap.get('1020').opening.checks.find(x=>x.label.includes('설주')).match,true);
assert.equal(artState.rowMap.get('1020').rewardEvidence.find(x=>x.id==='4431').location,'보관함');
assert.equal(artState.rowMap.get('833').state,'before');
assert.ok(artState.rowMap.get('833').acquiredUnconfirmed);
const noArts=api.catalogModel({MainRole:{Taolus:[],Neis:[],Qings:[],Equips:[]},Items:[],Equips:[],Roles:[],EncryptDepots:{}},src);
assert.equal(noArts.rowMap.get('1814').opening.status,'blocked');
assert.equal(noArts.rowMap.get('1020').opening.checks.find(x=>x.label.includes('설주')).match,false);
console.log('PASS: actual Chong, all current roles, bag/equipped/depot evidence, item prerequisite');

const progress=api.catalogModel({MainRole:{},Task:{id:9999999},globalVariable:{gt_task_num:8607090,fmz_Taiqing:1,branch_swz_yaojiu:2,yz_shizhen:7,cl_spearreborn:0},Branch:{cbs_jyzgfb:{step:-1},cl_branch_armor:{step:-1}}},src);
assert.equal(progress.rowMap.get('1200').state,'before');assert.equal(progress.rowMap.get('1200').branchReview,true);
assert.equal(progress.rowMap.get('1719').state,'before');
assert.equal(progress.rowMap.get('1719').terminalUnconfirmed,true);
assert.equal(progress.rowMap.get('707').state,'before');
assert.equal(progress.rowMap.get('711').state,'before');assert.equal(progress.rowMap.get('711').branchReview,true);
assert.equal(progress.rowMap.get('1234').state,'done');
assert.equal(progress.rowMap.get('1234').selectedVariant,null);
assert.equal(progress.rowMap.get('707').stageEvidence,undefined);
assert.equal(progress.rowMap.get('169').releaseReview,true);
assert.equal(progress.rowMap.get('884').releaseReview,true);
assert.equal(progress.rowMap.get('2000').releaseReview,true);
assert.equal(progress.rowMap.get('2000').unknownStart,false);
const proofOverrides=api.catalogModel({MainRole:{},globalVariable:{quick_wxj:12}},src);
assert.equal(proofOverrides.rowMap.get('2000').state,'done');
assert.equal(proofOverrides.rowMap.get('2000').releaseReview,false);
console.log('PASS: explicit stage evidence, Baishan terminal alternate, server availability review, saved clear overrides review');

const recurring=api.recurringModel({MainRole:{Level:95,MenPai:7},Money:19000,RealTime:1700000000,ResetDay:1699990000,globalVariable:{in_MenPai:7,task_Num:1,open_bailei:1,bailei_lylt:2,time_Biao_Day:1,open_xiaoshili:1,daily_sub_rep:1250,class_jilegu:2},WeiTuoTask:{accept:[118],task:[107,118,106]}});
assert.equal(recurring.delegated.find(x=>x.id===118).name,'타향 방랑자');
assert.equal(recurring.delegated.find(x=>x.id===118).accepted,true);
assert.equal(recurring.delegated.find(x=>x.id===106).conditions[0].match,true);
assert.equal(api.recurringModel({MainRole:{MenPai:1},WeiTuoTask:{accept:[118]}}).delegated[0].known,false);
assert.ok(!html.includes('일일·반복 임무'));
assert.equal(Object.hasOwn(recurring,'rows'),false);
assert.ok(html.includes('원본 추가 보상'));
assert.ok(html.includes('원본 실행 기록 참고'));
assert.equal(artState.rowMap.get('833').unknownStart,false);
assert.ok(artState.rows.filter(x=>x.rewardReview).every(x=>x.state==='before'&&!x.releaseReview&&x.rewardReviewCount>0));
assert.equal(artState.rewardReview,artState.rows.filter(x=>x.rewardReview).length);
console.log('PASS: delegated source names, daily records removed, reward review separated from confirmed completion');

const syntheticRewardQuest={99001:{id:99001,name:'검증용 임무',type:2,finish_req:[[2,'test_branch','==',-1],[3,'test_reward','==',1]],special_reward:[1,1337,1]}};
const terminalReview=api.catalogModel({MainRole:{},Branch:{test_branch:{step:-1}},globalVariable:{test_reward:0}},syntheticRewardQuest);
assert.equal(terminalReview.rowMap.get('99001').state,'before');
assert.equal(terminalReview.rowMap.get('99001').terminalUnconfirmed,true);
assert.equal(terminalReview.rowMap.get('99001').unknownStart,false);
assert.equal(terminalReview.terminalUnconfirmed,1);
assert.equal(terminalReview.rewardReview,0,'missing inventory collections cannot prove a missing reward');
assert.equal(terminalReview.rowMap.get('99001').rewardUnknownCount,1);
const terminalKnown=api.catalogModel({MainRole:{Equips:[]},Roles:[],Items:[],Equips:[],EncryptDepots:[],Branch:{test_branch:{step:-1}},globalVariable:{test_reward:0}},syntheticRewardQuest);
assert.equal(terminalKnown.rewardReview,1,'complete inventory permits missing reward review');
assert.equal(terminalKnown.rowMap.get('99001').rewardUnknownCount,0);
const terminalDone=api.catalogModel({MainRole:{},Branch:{test_branch:{step:-1}},globalVariable:{test_reward:1}},syntheticRewardQuest);
assert.equal(terminalDone.rowMap.get('99001').state,'done');
assert.equal(terminalDone.rewardReview,0);
const syntheticOwned=api.catalogModel({MainRole:{},Items:[{ID:1337,Num:1}]},syntheticRewardQuest);
assert.equal(syntheticOwned.acquiredUnconfirmed,1);
assert.equal(syntheticOwned.rewardReview,0);
assert.equal(syntheticOwned.rowMap.get('99001').unknownStart,false);
console.log('PASS: terminal branch with missing reward condition, confirmed completion, possessed reward not proof of completion');

const desertChoice=api.catalogModel({MainRole:{},globalVariable:{wsc_hyd_jb:1}},src);
assert.equal(desertChoice.rowMap.get('2714').state,'done');
assert.equal(desertChoice.rowMap.get('2714').selectedVariant,'2715');
assert.equal(desertChoice.rows.filter(x=>['2714','2715','2716'].includes(x.id)).length,1);
assert.ok(desertChoice.rowMap.get('495').children.includes('496'));
assert.ok(desertChoice.rowMap.get('496').parents.includes('495'));
assert.ok(desertChoice.rowMap.get('435').name.includes('월영'));
assert.ok(desertChoice.rowMap.get('490').name.includes('남지의'));
const multiRewardQuest={99002:{id:99002,name:'검증용 수량 임무',type:2,finish_req:[2,'test_branch','==',-1],special_reward:[1,2630,5]}};
const partialQuantity=api.catalogModel({MainRole:{},Items:[{ID:2630,Num:2}]},multiRewardQuest);
assert.equal(partialQuantity.rowMap.get('99002').partialReward[0].quantity,2);
assert.equal(partialQuantity.rowMap.get('99002').rewardEvidence.length,0);
assert.equal(partialQuantity.rewardReview,0,'partial inventory cannot establish total missing quantity');
assert.equal(partialQuantity.rowMap.get('99002').rewardUnknownCount,1);
const knownPartial=api.catalogModel({MainRole:{Equips:[]},Roles:[],Equips:[],EncryptDepots:[],Items:[{ID:2630,Num:2}]},multiRewardQuest);
assert.equal(knownPartial.rewardReview,1);
assert.equal(knownPartial.rowMap.get('99002').partialReward[0].quantity,2);
assert.equal(partialQuantity.rowMap.get('99002').acquiredUnconfirmed,undefined);
const fullQuantity=api.catalogModel({MainRole:{},Items:[{ID:2630,Num:2},{ID:2630,Num:3}]},multiRewardQuest);
assert.equal(fullQuantity.rowMap.get('99002').rewardEvidence[0].quantity,5);
assert.equal(fullQuantity.rewardReview,0);
// Verify the extracted UI filter behavior instead of requiring a particular variable name.
const filterStart=html.indexOf('function questFilteredRows('),filterEnd=html.indexOf('function questView()',filterStart);
assert.ok(filterStart>=0&&filterEnd>filterStart);
const questFilteredRows=new Function('equalWikiRefs','questSearchText',html.slice(filterStart,filterEnd)+';return questFilteredRows;')((a,b)=>!!a&&a.length===b.length&&a.every((v,i)=>v===b[i]),entry=>entry.search);
const uiFilterRows=[{x:{id:'1',type:99,state:'before'},group:['other'],region:['a'],search:'검증'},{x:{id:'2',type:2,state:'before'},group:['sub'],region:['a'],search:'검증'},{x:{id:'3',type:2,state:'before'},group:['main'],region:['a'],search:'검증'},{x:{id:'4',type:99,state:'done'},group:['other'],region:['a'],search:'검증'}];
assert.deepEqual(questFilteredRows({rows:uiFilterRows},{},'before','sub','all','').map(x=>x.id),['1','2']);
assert.ok(html.includes('"hj_cz":"창주"'));
console.log('PASS: source alternate endings, missing companion relation, Korean names, stable region and partial reward quantities');

const lindeChoice=api.catalogModel({MainRole:{},Branch:{cz_lindehx_a:{step:-1}}},src);
assert.equal(lindeChoice.rowMap.get('777').state,'done');
assert.equal(lindeChoice.rowMap.get('777').selectedVariant,'778');
assert.equal(lindeChoice.rows.filter(x=>['777','778'].includes(x.id)).length,1);
assert.equal(gateOnly.rowMap.get('1980').opening.status,'candidate');
assert.equal(gateOnly.rowMap.get('1980').terminalUnconfirmed,undefined);
assert.equal(gateOnly.rowMap.get('1980').unknownStart,false);
const gateActive=api.catalogModel({MainRole:{},Branch:{sfj_byjpre:{step:1}}},src);
assert.equal(gateActive.rowMap.get('1980').state,'before');
assert.equal(gateActive.rowMap.get('1980').opening.status,'blocked');
assert.equal(gateActive.rowMap.get('1337').state,'active');
assert.equal(tutorial.rowMap.get('420').opening.status,'blocked');
assert.equal(tutorial.rowMap.get('425').opening.status,'blocked');
assert.equal(api.titleText('[차선임무] 항산위망'),'항산위망');
assert.equal(api.titleText('차선임무·기인요술'),'기인요술');
assert.equal(api.titleText('용쟁호투·기인장【작은 세력】'),'용쟁호투·기인장 · 소형 세력');
console.log('PASS: alternative story outcomes, dungeon unlock vs clear, exclusive tutorial choices, Korean titles');

const emptyDepot=api.catalogModel({MainRole:{},EncryptDepots:{fmz_taiqingdan:{Depots:{}}},globalVariable:{fmz_Taiqing:1}},src);
assert.equal(emptyDepot.rowMap.get('707').state,'done');
assert.equal(emptyDepot.rowMap.get('707').conditions[0].match,true);
assert.equal(emptyDepot.rowMap.get('707').conditions[0].originalMatch,false);
const missingDepot=api.catalogModel({MainRole:{},globalVariable:{fmz_Taiqing:1}},src);
assert.equal(missingDepot.rowMap.get('707').state,'before');
const fullDepot=api.catalogModel({MainRole:{},EncryptDepots:{fmz_taiqingdan:{Depots:{a:{ID:2699,Num:1}}}},globalVariable:{fmz_Taiqing:1}},src);
assert.equal(fullDepot.rowMap.get('707').state,'active');
const learnedRecipe=api.catalogModel({MainRole:{},globalVariable:{branch_swz_yaojiu:2,search_swz_JiuGuan:1}},src);
assert.equal(learnedRecipe.rowMap.get('711').state,'before');assert.equal(learnedRecipe.rowMap.get('711').branchReview,true);
assert.equal(learnedRecipe.rowMap.get('711').completionOverride,undefined);
assert.ok(learnedRecipe.rowMap.get('711').sourceStage.next.includes('사담약주 전달'));
const originalThreshold=api.catalogModel({MainRole:{},globalVariable:{fmz_Taiqing:99,branch_swz_yaojiu:100}},src);
for(const id of ['707','711'])assert.equal(originalThreshold.rowMap.get(id).state,'done');
assert.ok(!/\.quest-(?:result-list|branch-list|area-pills)\{[^}]*overflow-y:auto/.test(html));
assert.ok(!/\.quest-raw pre,\.quest-delegated pre\{[^}]*overflow:auto/.test(html));
console.log('PASS: alternate completed quest records and page-level scrolling');

for(let stage=1;stage<=8;stage++){
 const quest=api.catalogModel({MainRole:{},globalVariable:{yz_shizhen:stage}},src).rowMap.get('1200');
 assert.equal(quest.state,stage===8?'done':stage===7?'before':'active');
 assert.ok(quest.sourceStage.label);
}
const bookSeven=api.catalogModel({MainRole:{},globalVariable:{yz_shizhen:7}},src).rowMap.get('1200');
assert.ok(bookSeven.sourceStage.next.includes('문황경 초본 전달'));
assert.equal(api.catalogModel({MainRole:{},globalVariable:{yz_shizhen:0}},src).rowMap.get('1200').state,'before');
for(const step of [0,1,2,3,4,-1]){
 const q=api.catalogModel({MainRole:{},Branch:{td_blademaster:{step,hint:true}}},src).rowMap.get('1565');
 assert.equal(q.state,step===4||step===-1?'done':'active');
}
const downstreamBlade=api.catalogModel({MainRole:{},globalVariable:{td_wumingdao:1}},src).rowMap.get('1565');
assert.equal(downstreamBlade.state,'done');
assert.ok(downstreamBlade.completionOverride[0].includes('무명도'));
assert.ok(html.includes('원본 진행 상태'));
console.log('PASS: decoded source stage transitions, depot exhaustion, persistent watcher, final handover conditions');

// The same original completion/hand-over evidence must produce the
// same result with no DBVersion, an old DBVersion or a newer DBVersion.
for(const DBVersion of [undefined,60014,60015,60042,60066,60068,99999]){
 const run=(globalVariable,Items)=>api.catalogModel({MainRole:{},DBVersion,globalVariable,...(Items===undefined?{}:{Items})},src);
 for(const Items of [undefined,[],[{ID:2415,Num:1}]]){
  const m=run({yz_shizhen:7,branch_swz_yaojiu:2},Items);
  for(const id of ['711','1200']){
   const r=m.rowMap.get(id);assert.equal(r.state,'before');assert.equal(r.branchReview,true);assert.equal(r.unknownStart,false);assert.ok(!r.versionReview);
  }
 }
 const actionable=run({yz_shizhen:7,branch_swz_yaojiu:2},[{ID:2414,Num:1},{ID:2741,Num:1}]);
 for(const id of ['711','1200'])assert.equal(actionable.rowMap.get(id).state,'active');
 const done=run({yz_shizhen:8,branch_swz_yaojiu:100},[]);
 for(const id of ['711','1200'])assert.equal(done.rowMap.get(id).state,'done');
 assert.equal(done.versionReview,0);
}
const bookPending=api.catalogModel({MainRole:{},Items:[{ID:9156,Num:1}],globalVariable:{sea_dredge_203:1}},src);
assert.equal(bookPending.rowMap.get('1045').state,'active');
assert.equal(bookPending.rowMap.get('1045').conditions.find(c=>c.type===4).actual,1);
const bookHanded=api.catalogModel({MainRole:{},Items:[],globalVariable:{sea_dredge_203:1}},src);
assert.equal(bookHanded.rowMap.get('1045').state,'done');
assert.equal(api.catalogModel({MainRole:{},Items:[]},src).rowMap.get('1045').state,'before');
const absentBag=api.catalogModel({MainRole:{},globalVariable:{sea_dredge_203:1}},src);
assert.equal(absentBag.rowMap.get('1045').conditions.find(c=>c.type===4).match,null);
assert.ok(html.includes('완료 여부 재확인'));
console.log('PASS: version-aware disputed last stages, actual catalogue bag-count predicate, unknown inventory');

const missingDefaults={99011:{id:99011,name:'종료 검증',type:2,finish_req:[[2,'t_branch','==',-1],[3,'t_choice','==',0]]},99012:{id:99012,name:'미개방 분기 조건',type:2,finish_req:[[2,'t_other','==',-2],[3,'t_choice','==',1]]}};
const originalDefaults=api.catalogModel({MainRole:{},Branch:{t_branch:{step:-1}},globalVariable:{}},missingDefaults);
assert.equal(originalDefaults.rowMap.get('99011').state,'done');
assert.equal(originalDefaults.rowMap.get('99011').conditions[1].defaulted,true);
assert.equal(originalDefaults.rowMap.get('99012').conditions[0].actual,-2);
assert.equal(originalDefaults.rowMap.get('99012').state,'before');
const absentTable=api.catalogModel({MainRole:{},Branch:{t_branch:{step:-1}}},missingDefaults);
assert.equal(absentTable.rowMap.get('99011').conditions[1].actual,null);
assert.equal(absentTable.rowMap.get('99011').state,'before');
const noBranch=api.catalogModel({MainRole:{},globalVariable:{t_choice:1}},missingDefaults);
assert.equal(noBranch.rowMap.get('99012').conditions[0].actual,null);
const explicitDefault=api.catalogModel({MainRole:{},Branch:{},globalVariable:{t_choice:1}},missingDefaults);
assert.equal(explicitDefault.rowMap.get('99012').state,'done');
console.log('PASS: original global fallback, absent branch sentinel, missing-table distinction, closed armor branch');

for(const [menpai,id] of [[1,'1500'],[2,'1650'],[3,'1550'],[4,'1600'],[5,'1700'],[6,'1750'],[7,'1800']]){
 const state=api.catalogModel({MainRole:{MenPai:menpai},globalVariable:{in_MenPai:menpai}},src);
 assert.equal(state.rowMap.get(id).state,'done');
}
const lowTrigger=api.catalogModel({MainRole:{Level:14},Branch:{},globalVariable:{}},src);
assert.equal(lowTrigger.rowMap.get('947').opening.status,'blocked');
assert.equal(lowTrigger.rowMap.get('947').opening.source,'branchTrigger');
const eligibleTrigger=api.catalogModel({MainRole:{Level:15},Branch:{},globalVariable:{}},src);
assert.equal(eligibleTrigger.rowMap.get('947').opening.status,'candidate');
const noServer=api.catalogModel({MainRole:{Level:100},Branch:{},globalVariable:{}},src);
assert.equal(noServer.rowMap.get('805').opening.status,'partial');
assert.equal(noServer.rowMap.get('805').opening.checks.find(c=>c.label.includes('서버')).match,null);
const sourceBook=api.catalogModel({MainRole:{MenPai:4,Neis:[{ID:23250,Chong:7}],Taolus:[{ID:21470,Chong:1,MaxChong:4}],Qings:[]},globalVariable:{in_MenPai:4}},src);
assert.equal(sourceBook.rowMap.get('1617').opening.status,'candidate');
assert.equal(sourceBook.rowMap.get('1618').opening.status,'candidate');
const wrongSchool=api.catalogModel({MainRole:{MenPai:2,Neis:[{ID:23250,Chong:7}],Taolus:[],Qings:[]},globalVariable:{in_MenPai:2}},src);
assert.equal(wrongSchool.rowMap.get('1617').opening.status,'blocked');
const unknownCap=api.catalogModel({MainRole:{MenPai:4,Taolus:[{ID:21470,Chong:4}],Neis:[],Qings:[]},globalVariable:{in_MenPai:4}},src);
assert.equal(unknownCap.rowMap.get('1618').opening.status,'partial');
const linkedTrigger=api.catalogModel({MainRole:{Level:50},Branch:{yz_qinzuiliu:{step:-1}},globalVariable:{}},src);
assert.equal(linkedTrigger.rowMap.get('741').opening.status,'candidate');
assert.ok(html.includes("2:'태을교',3:'천도문',4:'영월궁'"));
console.log('PASS: original branch triggers, school IDs, current vs max training stage, server and prerequisite checks');

const npcOpen=api.catalogModel({MainRole:{Level:70},Branch:{},globalVariable:{repute:200}},src);
assert.equal(npcOpen.rowMap.get('647').opening.source,'npcDialogue');
assert.equal(npcOpen.rowMap.get('647').opening.status,'candidate');
assert.equal(npcOpen.rowMap.get('1200').opening.status,'candidate');
assert.equal(npcOpen.rowMap.get('711').opening.status,'candidate');
assert.equal(api.catalogModel({MainRole:{Level:69},Branch:{},globalVariable:{repute:200}},src).rowMap.get('647').opening.status,'blocked');
const npcOr=api.catalogModel({MainRole:{},Branch:{gyd_zx:{step:-1}},globalVariable:{}},src);
assert.equal(npcOr.rowMap.get('1046').opening.status,'candidate');
assert.equal(api.catalogModel({MainRole:{},Branch:{},globalVariable:{}},src).rowMap.get('1046').opening.status,'blocked');
const npcServer=api.catalogModel({MainRole:{Level:90},Branch:{},globalVariable:{gusu_rqlst:1}},src);
assert.equal(npcServer.rowMap.get('658').opening.status,'partial');
const npcBlade=api.catalogModel({MainRole:{MenPai:6,Taolus:[{ID:21840,Chong:9}],Neis:[],Qings:[]},globalVariable:{in_MenPai:6,class_jianwang:4}},src);
assert.equal(npcBlade.rowMap.get('1761').opening.status,'candidate');
const journal=api.catalogModel({MainRole:{},Branch:{lv_100_xilian:{step:5,hint:true},ly_biaoju_partner:{step:1,hint:true,trace:false},dmqj_js:{step:2,hint:false},ly_alyd:{step:13,hint:true}},globalVariable:{}},src);
assert.equal(journal.journalExtraCount,2);
assert.equal(journal.rowMap.get('journal:lv_100_xilian').name,'중주천석 정련법');
assert.equal(journal.rowMap.get('journal:ly_biaoju_partner').journalRecord.traced,false);
assert.ok(journal.other.some(x=>x.id==='dmqj_js'));
assert.ok(!journal.other.some(x=>x.id==='lv_100_xilian'));
assert.equal(journal.rowMap.get('743').sourceStage.next,'객잔 객실에서 이택과 장흥 찾기');
assert.equal(journal.rowMap.get('743').journalListed,true);
assert.equal(journal.counts.active,journal.rows.filter(x=>x.state==='active').length);
assert.ok(html.includes('게임 임무 목록'));
console.log('PASS: NPC dialogue prerequisites, OR paths, server uncertainty, missing journal entries and stage labels');

const hiddenWatcher=api.catalogModel({MainRole:{},Branch:{td_blademaster:{step:2,hint:false},qz_baihua:{step:1},taz_SunXie:{step:2,hint:false}},globalVariable:{}},src);
for(const id of ['1565','1000','6']){const r=hiddenWatcher.rowMap.get(id);assert.equal(r.state,'before',id);assert.equal(r.branchReview,true,id);assert.equal(r.unknownStart,false,id);}
const visibleWatcher=api.catalogModel({MainRole:{},Branch:{td_blademaster:{step:2,hint:true}},globalVariable:{}},src);
assert.equal(visibleWatcher.rowMap.get('1565').state,'active');
const completedWatcher=api.catalogModel({MainRole:{},Branch:{td_blademaster:{step:4,hint:false}},globalVariable:{}},src);
assert.equal(completedWatcher.rowMap.get('1565').state,'done');
const anotherSave=api.catalogModel({MainRole:{Level:55},Roles:[{ID:10033,Favour:50}],Branch:{},globalVariable:{}},src);
assert.equal(anotherSave.rowMap.get('527').opening.status,'candidate');
assert.equal(api.catalogModel({MainRole:{Level:55},Roles:[],Branch:{},globalVariable:{}},src).rowMap.get('527').opening.status,'blocked');
assert.equal(api.catalogModel({MainRole:{Level:55},Roles:[{ID:10033,Favour:49}],Branch:{},globalVariable:{}},src).rowMap.get('527').opening.status,'blocked');
assert.equal(api.catalogModel({MainRole:{Level:55},Roles:[{ID:10033}],Branch:{},globalVariable:{}},src).rowMap.get('527').opening.status,'partial');
const swordUnlearned=api.catalogModel({MainRole:{MenPai:6,LifeSkills:[],LifeProps:[]},Branch:{},globalVariable:{in_MenPai:6,class_jianwang:4}},src);
assert.equal(swordUnlearned.rowMap.get('1766').opening.status,'candidate');
const swordLearned=api.catalogModel({MainRole:{MenPai:6,LifeSkills:[],LifeProps:[{ID:507,Level:1}]},Branch:{},globalVariable:{in_MenPai:6,class_jianwang:4}},src);
assert.equal(swordLearned.rowMap.get('1766').opening.status,'blocked');
assert.equal(api.catalogModel({MainRole:{MenPai:6},Branch:{},globalVariable:{in_MenPai:6,class_jianwang:4}},src).rowMap.get('1766').opening.status,'partial');
assert.ok(!html.includes("['branchReview','내부 진행 기록"));
console.log('PASS: source hidden stages, explicit journal visibility, independent save boundary tests and NPC requirements');

const numericProps=api.catalogModel({MainRole:{},Money:200000,Items:[],Branch:{},globalVariable:{num_Biao:16}},src);
assert.equal(numericProps.rowMap.get('650').opening.status,'partial');
assert.equal(numericProps.rowMap.get('650').opening.checks.find(c=>c.label.includes('은화')).match,true);
const lowMoney=api.catalogModel({MainRole:{},Money:199999,Items:[],Branch:{},globalVariable:{num_Biao:16,3001:999999}},src);
assert.equal(lowMoney.rowMap.get('650').opening.status,'blocked');
const noMoney=api.catalogModel({MainRole:{},Branch:{},globalVariable:{num_Biao:16,3001:999999}},src);
assert.equal(noMoney.rowMap.get('650').opening.checks.find(c=>c.label.includes('은화')).match,null);
const bookBranches=Object.fromEntries(['shopbook_end','shopbook_ly','shopbook_cd','shopbook_hz','shopbook_sfj','shopbook_yz'].map(k=>[k,{step:-1}]));
const hasBook=api.catalogModel({MainRole:{},Items:[{ID:6637,Num:1}],Branch:bookBranches,globalVariable:{}},src);
assert.equal(hasBook.rowMap.get('651').opening.status,'blocked');
assert.equal(api.catalogModel({MainRole:{},Items:[],Branch:bookBranches,globalVariable:{}},src).rowMap.get('651').opening.status,'partial');
const fixedHidden=api.catalogModel({MainRole:{},Branch:{hz_jhpz:{step:13}},globalVariable:{}},src);
assert.equal(fixedHidden.rowMap.get('907').branchReview,true);
for(const invalid of [true,false,1.5,'   ',{},null]){const r=api.catalogModel({MainRole:{},Branch:{taz_SunXie:{step:invalid}},globalVariable:{}},src);assert.equal(r.rowMap.get('6').state,'before');}
const malformed=api.catalogModel({MainRole:{},Branch:{taz_SunXie:{step:-1}},globalVariable:[null,{Key:'repute',Value:200}]},src);
assert.equal(malformed.rowMap.get('6').state,'done');
assert.equal(malformed.rowMap.get('631').opening.checks[0].match,null);
for(const school of [1,2,3,4,5,6,7]){
 for(const stage of [-2,-1,0,2,4]){
  const base={MainRole:{MenPai:school,Level:50,LifeSkills:[],LifeProps:[],Taolus:[],Neis:[],Qings:[]},Roles:[],Branch:{td_blademaster:{step:stage,hint:stage===0}},globalVariable:{in_MenPai:school}};
  const a=api.catalogModel(base,src),b=api.catalogModel([base],src),c=api.catalogModel({data:base},src);
  assert.equal(JSON.stringify(a.counts),JSON.stringify(b.counts));assert.equal(JSON.stringify(a.counts),JSON.stringify(c.counts));
  assert.equal(a.rowMap.get('1565').state,stage===-1||stage===4?'done':stage===0?'active':'before');
  assert.equal(a.counts.active+a.counts.done+a.counts.before,a.rows.length);
  assert.equal(new Set(a.rows.map(x=>x.id)).size,a.rows.length);
 }
}
console.log('PASS: numeric original GetP, invalid step rejection, seven school / five stage / three input-shape matrix');

const missedEvent=api.catalogModel({MainRole:{},Branch:{wsc_stbran01:{step:-1}},globalVariable:{miss_stbran01:1}},src);
assert.equal(missedEvent.rowMap.get('2719').state,'before');
assert.equal(missedEvent.rowMap.get('2719').missed,true);
assert.equal(missedEvent.rowMap.get('2719').unknownStart,false);
assert.equal(missedEvent.missedCount,1);
const ignoredEvent=api.catalogModel({MainRole:{},Branch:{wsc_stbran01:{step:-1}},globalVariable:{}},src);
assert.equal(ignoredEvent.rowMap.get('2719').state,'done');
assert.equal(ignoredEvent.rowMap.get('2719').selectedVariant,'2720');
const rescuedEvent=api.catalogModel({MainRole:{},Branch:{wsc_stbran01:{step:-1}},globalVariable:{stbran01_a:1}},src);
assert.equal(rescuedEvent.rowMap.get('2719').selectedVariant,'2719');
const conflictingEvent=api.catalogModel({MainRole:{},Branch:{wsc_stbran01:{step:-1}},globalVariable:{stbran01_a:1,miss_stbran01:1}},src);
assert.equal(conflictingEvent.rowMap.get('2719').state,'before');
assert.equal(conflictingEvent.rowMap.get('2719').terminalUnconfirmed,true);
const sharedJournal=api.catalogModel({MainRole:{},Branch:{gyd_zx:{step:61,hint:true}},globalVariable:{}},src);
assert.equal(sharedJournal.rowMap.get('1035').state,'active');
assert.equal(sharedJournal.rowMap.get('1035').sourceStage.label,'철한의');
assert.ok(!sharedJournal.rows.some(r=>r.id==='journal:gyd_zx'));
assert.equal(sharedJournal.rows.filter(r=>r.state==='active').length,1);
assert.equal(sharedJournal.rowMap.get('1041').branchReview,true);
const laterJournal=api.catalogModel({MainRole:{},Branch:{gyd_zx:{step:120,hint:true}},globalVariable:{}},src);
assert.equal(laterJournal.rowMap.get('1035').state,'done');
assert.equal(laterJournal.rowMap.get('1041').state,'done');
assert.equal(laterJournal.rowMap.get('1044').state,'active');
assert.equal(laterJournal.rowMap.get('1044').sourceStage.label,'무자서');
assert.equal(laterJournal.rows.filter(r=>r.state==='active').length,1);
const syntheticMilestone={99041:{id:99041,name:'첫 장',type:2,finish_req:[2,'test_shared_branch','>=',1]}};
const remainingJournal=api.catalogModel({MainRole:{},Branch:{test_shared_branch:{step:3,hint:true}},globalVariable:{}},syntheticMilestone);
assert.equal(remainingJournal.rowMap.get('99041').state,'done');
assert.equal(remainingJournal.rowMap.get('journal:test_shared_branch').state,'active');
assert.equal(remainingJournal.counts.active,1);
assert.ok(!html.includes("['missed','기회 상실"));
console.log('PASS: original missed event vs success, shared branch journal uniqueness and completed milestone preservation');

const multiBranchQuest={99101:{id:99101,name:'연계 임무',type:6,finish_req:[[2,'test_quest_a','==',-1],[2,'test_quest_b','==',-1]]}};
const multiBranchSave={MainRole:{},Branch:{test_quest_a:{step:1,hint:true},test_quest_b:{step:2,hint:true}},globalVariable:{}};
const multiBranch=api.catalogModel(multiBranchSave,multiBranchQuest);
assert.equal(multiBranch.rowMap.get('99101').branchReview,true);
assert.equal(multiBranch.rowMap.get('journal:test_quest_a').state,'active');
assert.equal(multiBranch.rowMap.get('journal:test_quest_b').state,'active');
assert.equal(multiBranch.counts.active,2);
const reversed=api.catalogModel({...multiBranchSave,Branch:Object.fromEntries(Object.entries(multiBranchSave.Branch).reverse())},multiBranchQuest);
assert.equal(JSON.stringify(reversed.rows.map(x=>x.id).sort()),JSON.stringify(multiBranch.rows.map(x=>x.id).sort()));
const single=api.catalogModel({...multiBranchSave,Branch:{test_quest_a:{step:1,hint:true},test_quest_b:{step:-1}}},multiBranchQuest);
assert.equal(single.rowMap.get('99101').state,'active');
assert.equal(single.journalExtraCount,0);
const combined={...multiBranchQuest,99102:{id:99102,name:'첫 보상',type:6,finish_req:[2,'test_quest_a','==',-1]}};
const joint=api.catalogModel(multiBranchSave,combined);
assert.equal(joint.counts.active,2);
assert.equal(joint.rowMap.get('99102').branchReview,true);
assert.equal(joint.rowMap.get('journal:test_quest_b').state,'active');
const guideCases=[
 ['jlg_dtdzhg',7,'천산의 빙학로','숲 깊은 곳'],
 ['hz_dtdzhg2',4,'오랜만의 재회','화절자'],
 ['cl_branch_armor',8,'창랑보갑','위조 서신'],
 ['sfj_byjpre',43,'모습을 드러낸 벽유','벽유교 지부'],
 ['qjd_lyk',31,'남령 미종','계하성']
];
for(const [key,step,name,hint] of guideCases){
 const model=api.model({Branch:{[key]:{step,hint:true}}});
 const entry=model.rows[0];assert.equal(entry.name,name,key);assert.ok(entry.detail.includes(hint),key);
 const c=api.catalogModel({MainRole:{},Branch:{[key]:{step,hint:true}},globalVariable:{}},src);
 const shown=c.rows.filter(r=>r.state==='active'&&(r.journalRecord?.id===key||r.conditions.some(t=>t.key===key)));
 assert.ok(shown.length>=1,key);assert.ok(shown.some(r=>r.sourceStage?.next?.includes(hint)),key);
}
console.log('PASS: many-to-many journal ownership and source stage guidance');

const equipmentFixture={MainRole:{Equips:[]},Roles:[],Items:[{ID:2630,OnlyID:7,Num:2}],Equips:[{ID:5415,OnlyID:9,Num:1}],EncryptDepots:{a:{Depots:[{ID:2630,OnlyID:7,Num:3},{ID:5415,OnlyID:9,Num:1}]}},Leavers:{old:{ID:10002,Neis:[{ID:22300}]}},Branch:{},globalVariable:{}};
const eqModel=api.catalogModel(equipmentFixture,{99111:{id:99111,name:'장비 보상',type:2,finish_req:[2,'test_equipment','==',-1],special_reward:[1,5415,2]},99112:{id:99112,name:'단약 보상',type:2,finish_req:[2,'test_drug','==',-1],special_reward:[1,2630,5]}});
assert.equal(eqModel.rowMap.get('99111').rewardStatus[0].quantity,1);
assert.equal(eqModel.rowMap.get('99111').rewardStatus[0].complete,false);
assert.equal(eqModel.rowMap.get('99112').rewardStatus[0].quantity,5);
assert.equal(eqModel.rowMap.get('99112').rewardStatus[0].complete,true);
const formerModel=api.catalogModel(equipmentFixture,src);
assert.equal(formerModel.rowMap.get('833').formerReward[0].id,'22300');
assert.equal(formerModel.rowMap.get('833').state,'before');
assert.equal(api.catalogModel({MainRole:{LifeSkills:[{ID:636,Level:0}]},globalVariable:{}},src).rowMap.get('2707').rewardEvidence.length,0);
const missingWorn=api.catalogModel({MainRole:{Taolus:[],Neis:[],Qings:[]},Items:[],Equips:[],Roles:[],EncryptDepots:{}},src);
assert.equal(missingWorn.rowMap.get('1020').opening.checks.find(x=>x.label.includes('설주')).match,null);
console.log('PASS: original equipment versus stackable identity, former companion reward, and missing inventory');

const permanentFixture={MainRole:{ID:101,Name:'주인공',LifeSkills:[{ID:395,Level:1},{ID:636,Level:0}],LifeProps:[],Equips:[],Taolus:[],Neis:[],Qings:[]},Roles:[{ID:10001,Name:'동료',Equips:[]}],Items:[{ID:2630,OnlyID:7,Num:2},{ID:19009,Num:1}],Equips:[],EncryptDepots:{a:{Depots:[{ID:2630,OnlyID:7,Num:3}]}},Branch:{},globalVariable:{'2633_101':2,'2633_10001':1,'2630_101':3,'2630_hit':5,'2630_atk':2,'9339_reward':1,maxlv_395:100,'636_Max_Book':0}};
const pmodel=api.catalogModel(permanentFixture,src);
const pr=id=>pmodel.permanentRewards.find(x=>x.id===id);
assert.equal(pr(2633).used,3);assert.equal(pr(2633).roles.length,2);assert.equal(pr(2633).status,'used');assert.equal(pr(2630).quantity,5);
assert.equal(pr(2630).stats.find(x=>x.label==='명중').value,5);assert.equal(pr(9339).status,'used');
assert.equal(pr(395).status,'unlocked');assert.equal(pr(395).level,1);
assert.equal(pr(636).status,'held');assert.equal(pr(636).quantity,1);assert.equal(pr(636).level,0);
assert.equal(pmodel.rowMap.get('707').state,'before');assert.ok(pmodel.rowMap.get('707').permanentRewards.some(x=>x.id===2633));
const noFlags=api.catalogModel({MainRole:{}},src);
assert.equal(noFlags.permanentRewards.find(x=>x.id===2633).used,null);
assert.equal(noFlags.permanentRewards.find(x=>x.id===9339).used,null);
const emptyFlags=api.catalogModel({MainRole:{},globalVariable:{}},src);
assert.equal(emptyFlags.permanentRewards.find(x=>x.id===2633).used,0);
assert.equal(emptyFlags.permanentRewards.find(x=>x.id===2633).status,'unknown');
assert.ok(!html.includes('questPermanentPanel'));
assert.ok(!html.includes("['permanent','영구·수련 보상']"));
assert.ok(!html.includes('x.permanentRewards?.length'));
assert.ok(html.includes("[['active','진행 중'],['done','완료'],['before','도감 미완료']]"));
console.log('PASS: source permanent reward usage, learned vs manual, unknown data, no account-specific completion');

// Save-shape parity: textual faction flags must survive array / wrapper normalization.
const shapeBase={MainRole:{Level:85,LifeSkills:[{ID:313,Level:202}]},Branch:{explore_map:{step:-1}}};
for(const flags of [{kjg_desc_beifen:'간담상조'},{kjg_desc_beifen:{Value:'간담상조'}},[{Key:'kjg_desc_beifen',Value:'간담상조'}],[{key:'kjg_desc_beifen',value:'간담상조'}]]){
 const row=api.catalogModel({...shapeBase,globalVariable:flags},src).rowMap.get('1292');assert.equal(row.opening.status,'candidate');
}
for(const flags of [[{Key:'kjg_desc_beifen',Value:'간담상조'},{Key:'kjg_desc_beifen',Value:'다른 관계'}],{kjg_desc_beifen:'   '}]){
 assert.notEqual(api.catalogModel({...shapeBase,globalVariable:flags},src).rowMap.get('1292').opening.status,'candidate');
}
for(const val of [' ',{Value:' '},{Value:false},{value:true}]){
 assert.equal(api.catalogModel({MainRole:{},Branch:{taz_SunXie:{step:val}},globalVariable:{}},src).rowMap.get('6').state,'before');
}
for(const flags of [{yz_shizhen:' '},{yz_shizhen:{Value:' '}},[{Key:'yz_shizhen',Value:0},{Key:'yz_shizhen',Value:1}]]){
 const q=api.catalogModel({MainRole:{Level:100},Branch:{},globalVariable:flags},src).rowMap.get('1200');assert.notEqual(q.opening.status,'candidate');
}
const incompleteCooking=api.catalogModel({MainRole:{Level:40,LifeSkills:[]},Branch:{},globalVariable:{}},src).rowMap.get('906');
assert.equal(incompleteCooking.opening.status,'partial');
const noCooking=api.catalogModel({MainRole:{Level:40,LifeSkills:[],LifeProps:[]},Branch:{},globalVariable:{}},src).rowMap.get('906');
assert.equal(noCooking.opening.status,'blocked');
const actualCooking=api.catalogModel({MainRole:{Level:40,LifeSkills:[],LifeProps:[{ID:314,Level:150}]},Branch:{},globalVariable:{}},src).rowMap.get('906');
assert.equal(actualCooking.opening.status,'candidate');
console.log('PASS: text flag parity, conflicting values, malformed nested steps and partial life skill tables');

// Original hz_ZanZi map trigger, accepted journal and terminal delivery are separate.
const hairpin=(level,step,hint,flag,wrapper=false)=>{
 const save={MainRole:{Level:level},Branch:step===null?{}:{hz_ZanZi:{step,hint}},globalVariable:flag===null?{}:{hz_ZanZi:flag}};
 return api.catalogModel(wrapper?{data:save}:save,src);
};
for(const wrapper of [false,true]){
 for(const [lv,step,hint,flag,state] of [[9,null,false,0,'before'],[10,0,false,0,'before'],[10,1,true,0,'active'],[80,1,true,1,'active'],[80,1,false,1,'before'],[100,-1,false,2,'done'],[100,-1,false,1,'before'],[100,1,true,2,'done']]){
  const m=hairpin(lv,step,hint,flag,wrapper),row=m.rowMap.get('901');
  assert.equal(row.state,state);
  assert.ok(!m.rows.some(x=>x.id==='journal:hz_ZanZi'));
  assert.equal(row.conditions.length,1);
  if(state==='active')assert.equal(row.journalListed,true);
 }
 assert.equal(hairpin(9,null,false,0,wrapper).rowMap.get('901').opening.status,'blocked');
 assert.equal(hairpin(10,0,false,0,wrapper).rowMap.get('901').opening.status,'candidate');
 assert.equal(hairpin(100,-1,false,1,wrapper).rowMap.get('901').terminalUnconfirmed,true);
}
console.log('PASS: original hairpin trigger, flag/branch split, hidden steps, and duplicate journal prevention');

// All same-key flag/branch catalogue aliases in the 60014 source: hairpin and sword return.
for(const step of [-2,-1,0,1,2,3,4,5,6,7,8,9,10]){
 for(const flag of [0,1]){
  const m=api.catalogModel({MainRole:{MenPai:6},Branch:step===-2?{}:{jwg_zhenpai_zg:{step,hint:step>=1&&step<=9}},globalVariable:{jwg_zhenpai_zg:flag}},src);
  const r=m.rowMap.get('1759');assert.equal(r.state,flag===1?'done':step>=1&&step<=9?'active':'before');
  assert.ok(!m.rows.some(x=>x.id==='journal:jwg_zhenpai_zg'));
  assert.equal(r.conditions.length,1);
 }
}
const swordHidden=api.catalogModel({MainRole:{},Branch:{jwg_zhenpai_zg:{step:5,hint:false}},globalVariable:{}},src);
assert.equal(swordHidden.rowMap.get('1759').state,'before');assert.equal(swordHidden.rowMap.get('1759').branchReview,true);
console.log('PASS: second flag-backed source journal and complete sword return stage range');

 // Source global-variable progress and separately named journal records.
 for(const wrap of [false,true]){
  const fixture=(flags,Branch)=>api.catalogModel(wrap?{data:{MainRole:{},globalVariable:flags,Branch}}:{MainRole:{},globalVariable:flags,Branch},src);
  for(const [key,steps] of [['hqt_pretask',[0,1,4,15,17,18,99]],['hqt_challenge',[0,1]]]){
   for(const step of steps){
    const b={[key]:{step,hint:true}};
    const active=fixture({hqt_task_step:30},b);
    assert.equal(active.rowMap.get('955').state,'active');
    assert.ok(!active.rows.some(x=>x.id==='journal:'+key));
    const done=fixture({hqt_task_step:99},b);
    assert.equal(done.rowMap.get('955').state,'done');
    assert.ok(!done.rows.some(x=>x.id==='journal:'+key));
   }
  }
  for(const [key,steps,flag] of [['td_px',[0,1],1],['td_px2',[0,1,2],2]]){
   for(const step of steps){
    const b={[key]:{step,hint:true}},active=fixture({step_px:flag},b),done=fixture({step_px:3},b);
    assert.equal(active.rowMap.get('1560').state,'active');
    assert.ok(!active.rows.some(x=>x.id==='journal:'+key));
    assert.equal(done.rowMap.get('1560').state,'done');
    assert.ok(!done.rows.some(x=>x.id==='journal:'+key));
   }
  }
  for(const value of [0,1,2,3,4,5]){
   const b={cbs_treasure_js:{step:value%2,hint:false}},m=fixture({cbs_stone_statue:value},b);
   assert.equal(m.rowMap.get('1229').state,value===0?'before':value===5?'done':'active');
   assert.ok(!m.rows.some(x=>x.id==='journal:cbs_treasure_js'));
  }
  assert.equal(fixture({step_px:0},{}).rowMap.get('1560').state,'before');
  assert.equal(fixture({step_px:1},{}).rowMap.get('1560').state,'active');
  assert.equal(fixture({step_px:2},{}).rowMap.get('1560').state,'active');
  assert.equal(fixture({step_px:3},{}).rowMap.get('1560').state,'done');
 }
 console.log('PASS: original differently named quest journal aliases and statue progression');

 // Milestone-scoped alias: later Wolf Valley journal must survive first completion.
 for(const wrap of [false,true]){
  const fixture=(flags,Branch)=>api.catalogModel(wrap?{data:{MainRole:{},globalVariable:flags,Branch}}:{MainRole:{},globalVariable:flags,Branch},src);
  for(const step of [0,1,27,54]){
   const b={lxz_ylg:{step,hint:true}},a=fixture({ylg_book:0},b),d=fixture({ylg_book:1},b);
   assert.equal(a.rowMap.get('736').state,'active');assert.ok(!a.rows.some(x=>x.id==='journal:lxz_ylg'));
   assert.equal(d.rowMap.get('736').state,'done');assert.ok(!d.rows.some(x=>x.id==='journal:lxz_ylg'));
  }
  for(const step of [55,56,200,201]){
   const m=fixture({ylg_book:1},{lxz_ylg:{step,hint:true}});
   assert.equal(m.rowMap.get('736').state,'done');assert.ok(m.rows.some(x=>x.id==='journal:lxz_ylg'));
  }
  for(const step of [0,4,10,12]){
   const b={cz_lindehx:{step,hint:true}},m=fixture({linde_move:0},b);
   assert.equal(m.rowMap.get('777').state,'active');assert.ok(!m.rows.some(x=>x.id==='journal:cz_lindehx'));
  }
  const letter=fixture({linde_move:1},{cz_lindehx:{step:-1,hint:false}});
  assert.equal(letter.rowMap.get('777').state,'active');
  assert.equal(fixture({linde_move:2},{cz_lindehx:{step:-1}}).rowMap.get('777').state,'done');
  const alt=fixture({}, {cz_lindehx_a:{step:-1}});
  assert.equal(alt.rowMap.get('777').state,'done');assert.equal(alt.rowMap.get('777').selectedVariant,'778');
  for(const flag of [1,2,3,4]){
   const m=fixture({gyd_zx_kbs:flag},{gyd_kbs:{step:0,hint:true}});
   assert.equal(m.rowMap.get('1033').state,flag<3?'active':'done');assert.ok(!m.rows.some(x=>x.id==='journal:gyd_kbs'));
  }
  assert.equal(fixture({gyd_zx_kbs:2},{}).rowMap.get('1033').state,'active');
 }
 console.log('PASS: source milestone boundaries, alternate endings, letter delivery and Guiyun request');

 // Original event 257: catalogue counter and actual corpse reward collection.
 for(const wrap of [false,true]){
  const fixture=(flags,Branch,depots)=>{const s={MainRole:{Level:40},globalVariable:flags,Branch};if(depots!==undefined)s.EncryptDepots=depots;return api.catalogModel(wrap?{data:s}:s,src);};
  for(const step of [0,1,2,3,4,5,6]){
   const b={lyg_NeiGongY:{step,hint:true}},m=fixture({xsg_corpse:1},b);
   assert.equal(m.rowMap.get('1611').state,'active');
   assert.ok(!m.rows.some(x=>x.id==='journal:lyg_NeiGongY'));
  }
  const b={lyg_NeiGongY:{step:6,hint:true}};
  for(const value of [5,6,10]){
   const waiting=fixture({xsg_corpse:value},b,{xsg_corpsebox:{Depots:[{ID:1804,Num:1}]}});
   assert.equal(waiting.rowMap.get('1611').state,'active');
   assert.equal(waiting.rowMap.get('1611').conditions[0].match,true);
   assert.ok(!waiting.rows.some(x=>x.id==='journal:lyg_NeiGongY'));
   assert.equal(fixture({xsg_corpse:value},b).rowMap.get('1611').state,'active');
   assert.equal(fixture({xsg_corpse:value},b,{xsg_corpsebox:{Depots:{}}}).rowMap.get('1611').state,'done');
   assert.equal(fixture({xsg_corpse:value},{lyg_NeiGongY:{step:-1}}).rowMap.get('1611').state,'done');
  }
  assert.equal(fixture({xsg_corpse:0},{}).rowMap.get('1611').state,'before');
  assert.equal(fixture({repute:99,open_cunchu_fmz:0},{}).rowMap.get('700').opening.status,'blocked');
  assert.equal(fixture({repute:100,open_cunchu_fmz:0},{}).rowMap.get('700').opening.status,'candidate');
  const unlock=fixture({repute:100,open_cunchu_fmz:1,guishi_ly_dating:1},{ly_ghost:{step:2,hint:true},fmz_SuNianxue:{step:4,hint:true}});
  assert.equal(unlock.rowMap.get('646').state,'done');assert.equal(unlock.rowMap.get('700').state,'done');
  assert.ok(unlock.rows.some(x=>x.state==='active'&&(x.journalRecord?.id==='ly_ghost'||x.conditions.some(c=>c.key==='ly_ghost'))));
  assert.equal(fixture({guishi_ly_dating:0},{}).rowMap.get('646').opening.status,'partial');
  const shortcut=fixture({wuyu_xuexi:1},{wuyu_she:{step:0,hint:''}});
  assert.equal(shortcut.rowMap.get('1108').state,'done');assert.equal(shortcut.rowMap.get('1108').selectedVariant,'1109');
  const fight=fixture({wuyu_xuexi:1},{wuyu_qijian:{step:5,hint:true}});
  assert.equal(fight.rowMap.get('1108').state,'active');
  assert.equal(fixture({wuyu_xuexi:1},{wuyu_qijian:{step:-1}}).rowMap.get('1108').selectedVariant,'1108');
 }
 console.log('PASS: original corpse reward boundary, school library and ghost-city unlock, Wuyu alternate path');

for(const wrap of [false,true]){
 const fixture=(flags,Branch={},level=70)=>{const s={MainRole:{Level:level},globalVariable:flags,Branch};return api.catalogModel(wrap?{data:s}:s,src);};
 for(const step of [0,1,2,3]){
  const b={cd_shuxiu:{step,hint:true}};
  const a=fixture({cd_shuxiukq:0},b),d=fixture({cd_shuxiukq:1},b);
  assert.equal(a.rowMap.get('1110').state,'active');assert.equal(a.rowMap.get('1111').state,'before');assert.ok(!a.rows.some(x=>x.id==='journal:cd_shuxiu'));
  assert.equal(d.rowMap.get('1110').state,'done');assert.ok(!d.rows.some(x=>x.id==='journal:cd_shuxiu'));
 }
 for(const step of [4,5])assert.equal(fixture({cd_shuxiukq:1},{cd_shuxiu:{step,hint:false}}).rowMap.get('1111').state,'before');
 for(const step of [6,7,8,9,11,12,14,15]){
  const m=fixture({cd_shuxiukq:1},{cd_shuxiu:{step,hint:true}});
  assert.equal(m.rowMap.get('1110').state,'done');assert.equal(m.rowMap.get('1111').state,'active');
  assert.ok(!m.rows.some(x=>x.id==='journal:cd_shuxiu'));
 }
 for(const stage of [0,1,2,3,4,99]){
  const m=fixture({tresurehunting_qc:stage},{qcs_nzy:{step:2,hint:true}});
  assert.equal(m.rowMap.get('1141').state,stage===0?'before':stage===99?'done':'active');
 }
 assert.equal(fixture({tresurehunting_qc:0},{},69).rowMap.get('1141').opening.status,'blocked');
 assert.equal(fixture({tresurehunting_qc:0},{},70).rowMap.get('1141').opening.status,'candidate');
 assert.equal(fixture({taz_repairBell:0},{gs_ybzs:{step:3,hint:true}}).rowMap.get('950').state,'before');
 assert.equal(fixture({taz_repairBell:1}).rowMap.get('950').state,'active');
 assert.equal(fixture({taz_repairBell:100}).rowMap.get('950').state,'done');
 assert.equal(fixture({yitian_start:0},{lyg_wugong_tamoon2:{step:-1}}).rowMap.get('1614').state,'before');
}
console.log('PASS: original silk-shop milestone ownership, independent waterfall treasure flags, and unrelated bell/sect branches');

 // Original flag-only NPC/event transition boundaries; no fixture is an actual save.
 for(const wrap of [false,true]){
  const fixture=(flags,Branch={},role={})=>{const s={MainRole:role,globalVariable:flags,Branch};return api.catalogModel(wrap?{data:s}:s,src);};
  for(const [id,key,states] of [
   ['709','branch_fmz_laotian',[[0,'before'],[1,'active'],[2,'active'],[100,'done'],[42,'before']]],
   ['1112','bfr_xy',[[0,'before'],[1,'active'],[2,'active'],[3,'done'],[4,'done']]],
   ['802','taz_zhangqi',[[0,'before'],[1,'before'],[2,'active'],[3,'active'],[100,'done'],[42,'before']]],
   ['1508','tupo_305',[[0,'before'],[1,'active'],[2,'active'],[3,'active'],[4,'done'],[42,'before']]]
  ])for(const [value,state] of states){
    const m=fixture({[key]:value}),row=m.rowMap.get(id);assert.equal(row.state,state,id+' '+value);
    if(state==='active')assert.ok(row.sourceStage?.label);
    assert.equal(row.conditions.length,1);
  }
  for(const [school,level,expected] of [[1,279,'blocked'],[1,280,'candidate'],[1,299,'candidate'],[1,300,'blocked'],[2,280,'blocked']]){
   const m=fixture({in_MenPai:school,tupo_305:0},{},{MenPai:school,LifeSkills:[{ID:305,Level:level}],LifeProps:[]});
   assert.equal(m.rowMap.get('1508').opening.status,expected);
  }
  assert.notEqual(fixture({}, {}, {}).rowMap.get('1508').opening.status,'candidate');
  assert.equal(fixture({taz_zhangqi:1}).rowMap.get('802').opening.status,'candidate');
  assert.equal(fixture({taz_zhangqi:2},{yz_zwy:{step:8,hint:true}}).rowMap.get('802').state,'active');
  assert.equal(fixture({tupo_305:3},{dxs_tranlate:{step:1,hint:false}}).rowMap.get('1508').state,'active');
  assert.equal(fixture({branch_fmz_laotian:100}).rowMap.get('709').state,'done');
 }
 console.log('PASS: source flag-only progression, direct delivery completion, exact Buddhist skill boundaries');

 // Explicit milestones use original write values, never another active branch
 // sharing the same NPC or a reward-item possession inference.
 for(const wrap of [false,true]){
  const fixture=(flags,Branch={},role={Level:50})=>{const s={MainRole:role,globalVariable:flags,Branch};return api.catalogModel(wrap?{data:s}:s,src);};
  for(const [id,key,states] of [
   ['731','ridding',[[0,'before'],[1,'active'],[2,'active'],[3,'done'],[42,'before']]],
   ['1672','find_TaiXi',[[0,'before'],[1,'active'],[2,'active'],[3,'done'],[42,'before']]],
   ['976','nf_mianfen',[[0,'before'],[1,'active'],[2,'done'],[3,'done']]],
   ['642','search_30502',[[0,'before'],[1,'active'],[2,'done'],[42,'before']]],
   ['1173','nl_fish_cook',[[0,'before'],[1,'active'],[2,'done'],[3,'done']]],
   ['1333','qls_xyss',[[0,'before'],[1,'active'],[2,'done'],[42,'before']]]
  ])for(const [value,state] of states){
   const m=fixture({[key]:value}),r=m.rowMap.get(id);
   assert.equal(r.state,state,id+' '+value);
   if(state==='active')assert.ok(r.sourceStage?.next);
   assert.equal(r.conditions.length,1);
  }
  assert.equal(fixture({find_TaiXi:0},{},{Level:49}).rowMap.get('1672').opening.status,'blocked');
  assert.equal(fixture({find_TaiXi:0},{},{Level:50}).rowMap.get('1672').opening.status,'candidate');
  assert.equal(fixture({qls_xyss:0},{qls_djzx:{step:20}}).rowMap.get('1333').opening.status,'blocked');
  assert.equal(fixture({qls_xyss:0},{qls_djzx:{step:19}}).rowMap.get('1333').opening.status,'candidate');
  assert.equal(fixture({qls_xyss:1},{sfj_loulan:{step:1,hint:true}}).rowMap.get('1333').state,'active');
  assert.equal(fixture({search_30502:0,task_30502:1,num_30502:4}).rowMap.get('642').state,'before');
 }
 console.log('PASS: horse report, Taixi source milestone, flour, dog treasure, fish recipe, and storyteller boundaries');

 // Source flags are nonmonotonic: 8 is an alternate pre-teaching state.
 for(const wrap of [false,true]){
  const fixture=(flags,Branch={},role={})=>{const s={MainRole:role,globalVariable:flags,Branch};return api.catalogModel(wrap?{data:s}:s,src);};
  for(const [id,key,states] of [
   ['604','TieSha_Zhang',[[0,'before'],[1,'active'],[3,'active'],[4,'active'],[5,'active'],[6,'done'],[7,'done'],[8,'active']]],
   ['803','mmyj_kuilei_hecheng',[[0,'before'],[1,'active'],[2,'active'],[3,'done']]],
   ['640','huaxiang_ly',[[0,'before'],[1,'active'],[2,'active'],[3,'active'],[4,'active'],[5,'done'],[6,'done'],[7,'done']]],
   ['1510','step_guangming',[[0,'before'],[1,'active'],[2,'active'],[3,'active'],[4,'active'],[5,'active'],[6,'active'],[7,'done'],[8,'done']]],
   ['1511','step_damogunfa',[[0,'before'],[1,'active'],[2,'active'],[3,'active'],[4,'active'],[5,'active'],[6,'done']]]
  ])for(const [value,state] of states){
   const m=fixture({[key]:value}),r=m.rowMap.get(id);assert.equal(r.state,state,id+' '+value);
   if(state==='active')assert.ok(r.sourceStage?.label);
  }
  const iron=fixture({TieSha_Zhang:8}).rowMap.get('604');assert.equal(iron.conditions[0].originalMatch,true);assert.equal(iron.conditions[0].match,false);
  for(const [id,key,flag,stage] of [['803','jgs_kuilei1','mmyj_kuilei_hecheng',1],['640','lxz_run','huaxiang_ly',4],['1510','sl_soujigmq','step_guangming',5],['1511','sl_damogun','step_damogunfa',2],['1511','sl_damogunxu','step_damogunfa',5]]){
   const m=fixture({[flag]:stage},{[key]:{step:0,hint:true}});
   assert.equal(m.rowMap.get(id).state,'active');assert.ok(!m.rows.some(x=>x.id==='journal:'+key));
  }
  assert.equal(fixture({huaxiang_ly:4}).rowMap.get('641').state,'before');
  assert.equal(fixture({huaxiang_ly:5,mudanshi_mingyuefeng:1}).rowMap.get('641').opening.status,'candidate');
  assert.equal(fixture({huaxiang_ly:6}).rowMap.get('641').state,'done');
  assert.equal(fixture({huaxiang_ly:7}).rowMap.get('641').state,'done');
  for(const value of [1,2]){const m=fixture({hj_stin:value});assert.equal(m.rowMap.get('768').state,'done');assert.equal(m.rowMap.get('768').selectedVariant,value===1?'768':'769');}
 }
 console.log('PASS: nonmonotonic Iron Palm state, source milestone progress and scoped journal links');

 for(const wrap of [false,true]){
  const fixture=(flags,Branch={})=>{const s={MainRole:{},globalVariable:flags,Branch};return api.catalogModel(wrap?{data:s}:s,src);};
  for(const [id,key,states] of [
   ['779','ls_ll',[[0,'before'],[1,'active'],[2,'active'],[3,'active'],[4,'active'],[5,'active'],[6,'active'],[7,'done']]],
   ['1133','search_bagua_dragon',[[0,'before'],[1,'active'],[2,'active'],[3,'active'],[4,'active'],[5,'done']]],
   ['1564','ksdy_tdm',[[0,'before'],[1,'active'],[2,'active'],[99,'done']]],
   ['1662','ty_hxsyj',[[0,'before'],[1,'active'],[2,'done']]]
  ])for(const [value,state] of states){
   const r=fixture({[key]:value}).rowMap.get(id);assert.equal(r.state,state,id+' '+value);
   if(state==='active')assert.ok(r.sourceStage?.label);
  }
  for(const dream of [1,2,3,4]){
   const r=fixture({tdm_times_ksdy:dream,ksdy_tdm:0}).rowMap.get('1564');assert.equal(r.state,'active');assert.ok(r.sourceStage.label.includes(dream+'/5'));
  }
  const tiger=fixture({ksdy_tdm:1},{td_tigerbed:{step:0,hint:true}});
  assert.equal(tiger.rowMap.get('1564').state,'active');assert.ok(!tiger.rows.some(x=>x.id==='journal:td_tigerbed'));
  const stone=fixture({search_bagua_dragon:0},{cd_baguafuxi2:{step:-1}});
  assert.equal(stone.rowMap.get('1133').opening.status,'candidate');
  assert.equal(fixture({search_bagua_dragon:0},{cd_baguafuxi2:{step:2}}).rowMap.get('1133').opening.status,'blocked');
 }
 console.log('PASS: flower-sea and Fuxi state chains, tiger dreams, and original training milestone');

 for(const wrap of [false,true]){
  const fixture=(flags)=>{const s={MainRole:{},globalVariable:flags,Branch:{}};return api.catalogModel(wrap?{data:s}:s,src);};
  for(const value of [0,1,2,3,4]){
   const m=fixture({jiaoliu_fx:value}),first=m.rowMap.get('633'),second=m.rowMap.get('634');
   assert.equal(first.state,value===0?'before':value===1?'active':'done');
   assert.equal(second.state,value===4?'done':'before');
   if(value===3)assert.equal(second.branchReview,true);
   if(value===2)assert.equal(second.opening.status,'partial');
  }
  const bell=fixture({taz_repairBell:1}).rowMap.get('950');
  assert.equal(bell.state,'active');assert.ok(bell.sourceStage.next.includes('삼끈 5개'));assert.ok(bell.sourceStage.next.includes('80'));
  const sutra=fixture({tupo_305:3}).rowMap.get('1508');
  assert.equal(sutra.state,'active');assert.ok(sutra.sourceStage.next.includes('증정'));
  assert.equal(fixture({tupo_305:4}).rowMap.get('1508').state,'done');
  assert.ok(fixture({ty_hxsyj:1}).rowMap.get('1662').sourceStage.next.includes('태을산'));
 }
 console.log('PASS: recovered numeric-table opcodes unlock monk, bell, sutra and Taiyi source transitions');

for(const wrap of [false,true]){
 const fixture=(flags,Branch={},role={})=>{const s={MainRole:role,globalVariable:flags,Branch};return api.catalogModel(wrap?{data:s}:s,src);};
 for(const [id,key,states] of [
  ['1712','dragon_cl',[[0,'before'],[1,'before'],[2,'before'],[3,'before'],[4,'active'],[5,'active'],[6,'active'],[7,'active'],[8,'active'],[9,'active'],[10,'done'],[11,'done'],[13,'done'],[99,'done']]],
  ['1822','jlg_msly',[[0,'before'],[1,'active'],[2,'active'],[3,'active'],[4,'active'],[5,'done']]],
  ['1612','lyg_chawin',[[0,'before'],[1,'active'],[2,'active'],[3,'active'],[4,'done'],[5,'done']]]
 ])for(const [v,state] of states){
  const r=fixture({[key]:v}).rowMap.get(id);assert.equal(r.state,state,id+' '+v);
  if(state==='active')assert.ok(r.sourceStage?.label);
 }
 assert.equal(fixture({dragon_cl:3,Class_Canglang:3}).rowMap.get('1712').opening.status,'candidate');
 assert.equal(fixture({dragon_cl:3,Class_Canglang:2}).rowMap.get('1712').opening.status,'blocked');
 for(const v of [1,2,3])assert.equal(fixture({cl_spearreborn:v}).rowMap.get('1719').state,'active');
 const closed={cl_branch_armor:{step:-1,hint:false}};
 const reset=fixture({cl_spearreborn:0},closed).rowMap.get('1719');assert.equal(reset.state,'before');assert.equal(reset.terminalUnconfirmed,true);
 assert.equal(fixture({cl_spearreborn:99},closed).rowMap.get('1719').state,'done');
 assert.notEqual(fixture({cl_spearreborn:99}).rowMap.get('1719').state,'done');
 assert.equal(fixture({dragon_cl:99,unlock_ywf:2,Class_Canglang:4,cl_spearreborn:0}).rowMap.get('1719').opening.status,'candidate');
 for(const step of [14,24]){
  const m=fixture({dragon_cl:99},{cl_dragonspear:{step,hint:true}});
  assert.equal(m.rowMap.get('1712').state,'done');assert.ok(m.rows.some(x=>x.id==='journal:cl_dragonspear'));
 }
 const first=fixture({dragon_cl:9},{cl_dragonspear:{step:1,hint:true}});
 assert.equal(first.rowMap.get('1712').state,'active');assert.ok(!first.rows.some(x=>x.id==='journal:cl_dragonspear'));
 assert.equal(fixture({yitian_start:1,in_MenPai:0},{},{MenPai:0}).rowMap.get('1614').state,'done');
 assert.ok(fixture({yitian_start:1,in_MenPai:0},{},{MenPai:0}).rowMap.get('1614').sourceStage.next.includes('은량'));
 assert.ok(fixture({yitian_start:2}).rowMap.get('1614').sourceStage.label.includes('잔본'));
}
console.log('PASS: dragon scroll milestone, spear reward and departure reset, paper crane, Lingyue stone formation and token reward');

 // Event-confirmed awards are not current possession or proof of consumption.
 for(const wrap of [false,true]){
  const fixture=(flags,items,role={})=>{const s={MainRole:role,Branch:{}};if(flags!==undefined)s.globalVariable=flags;if(items!==undefined)s.Items=items;return api.catalogModel(wrap?{data:s}:s,src);};
  for(const v of [0,1,2,3,4,5]){
   const m=fixture({jlg_msly:v},[]),row=m.rowMap.get('1822'),g=row.sourceGrants[0],perm=m.permanentRewards.find(x=>x.id===2630),rel=perm.related.find(x=>x.id==='1822');
   assert.equal(g.state,v===5?'granted':'unconfirmed');assert.equal(g.id,2630);assert.equal(g.count,1);
   assert.equal(rel.grantState,g.state);assert.equal(perm.status,'unknown');assert.equal(perm.quantity,0);assert.equal(row.reward.length,0);
   assert.ok(row.permanentRewards.some(x=>x.id===2630));
  }
  const missing=fixture(undefined,[]);assert.equal(missing.rowMap.get('1822').sourceGrants[0].state,'unknown');
  const held=fixture({jlg_msly:0},[{ID:2630,Num:1}]);assert.equal(held.rowMap.get('1822').state,'before');assert.equal(held.rowMap.get('1822').sourceGrants[0].state,'unconfirmed');
  for(const school of [0,4]){
   const m=fixture({yitian_start:1,in_MenPai:school},[],{MenPai:school});assert.equal(m.rowMap.get('1614').sourceGrants[0].state,'conditional');
  }
  assert.equal(fixture({yitian_start:2},[]).rowMap.get('1614').sourceGrants[0].state,'granted');
  assert.equal(fixture({dragon_cl:9},[]).rowMap.get('1712').sourceGrants[0].state,'unconfirmed');
  assert.equal(fixture({dragon_cl:10},[]).rowMap.get('1712').sourceGrants[0].state,'granted');
 }
 console.log('PASS: verified omitted event grants, current possession independent, faction-at-delivery not inferred');

 // Intermediate treasure grants must remain independent of quest completion.
 for(const wrap of [false,true]){
  const fixture=(flags,Branch={})=>{const s={MainRole:{},globalVariable:flags,Branch,Items:[]};return api.catalogModel(wrap?{data:s}:s,src);};
  const m=fixture({get_qzbz:1,reward_9159:1,reward_9161:0,get_9034:1,hzx_reward:2},{qz_bz:{step:16,hint:true}});
  const pouch=m.rowMap.get('1010'),sea=m.rowMap.get('1047');
  assert.notEqual(pouch.state,'done');assert.equal(sea.state,'before');
  assert.equal(pouch.sourceGrants[0].state,'granted');assert.equal(pouch.sourceGrants[0].count,3);
  assert.equal(sea.sourceGrants[0].state,'granted');assert.equal(sea.sourceGrants[0].id,2635);
  const pills=m.permanentRewards.find(x=>x.id===2630);
  assert.equal(pills.quantity,0);assert.equal(pills.status,'unknown');
  assert.equal(pills.eventGrants.filter(g=>g.quest===null&&g.state==='granted').length,2);
  const none=fixture({get_qzbz:0,reward_9159:0,reward_9161:1,hzx_reward:1});
  assert.equal(none.rowMap.get('1047').state,'done');
  assert.equal(none.rowMap.get('1047').sourceGrants[0].state,'unconfirmed');
  assert.equal(none.sourceGrants.find(g=>g.source==='기인장 겨루기 보상').state,'conditional');
  assert.equal(fixture({get_qzbz:-1}).rowMap.get('1010').sourceGrants[0].state,'unconfirmed');
  assert.equal(fixture({get_qzbz:1.5}).rowMap.get('1010').sourceGrants[0].state,'unconfirmed');
 }
 console.log('PASS: independent intermediate treasure grants and non-catalogue award evidence');

 // Exact event630 top-tier claim flag, not the victory flag.
 for(const wrap of [false,true]){
  const fixture=(flags,Branch={})=>{const s={MainRole:{},globalVariable:flags,Branch,Items:[]};return api.catalogModel(wrap?{data:s}:s,src);};
  for(const lower1 of [0,1])for(const lower2 of [0,1])for(const claim of [0,1]){
   const m=fixture({jlgtz_tiaozhan_dengji3:1,jlgtz_tiaozhan_dengjijl1:lower1,jlgtz_tiaozhan_dengjijl2:lower2,jlgtz_tiaozhan_dengjijl3:claim});
   const g=m.sourceGrants.find(x=>x.id===2633&&x.quest===null);assert.equal(g.state,claim?'granted':'claimable');assert.equal(g.count,1);
  }
  assert.equal(fixture({give_2812:1}).sourceGrants.find(x=>x.source==='소림사 경전 전달 보상').state,'granted');
  assert.equal(fixture({give_2812:0}).sourceGrants.find(x=>x.source==='소림사 경전 전달 보상').state,'unconfirmed');
  for(const v of [7,8,9])assert.equal(fixture({gyd_zx_rsl:v}).sourceGrants.find(x=>x.source==='귀운도 원삼식 평가 보고 보상').state,'conditional');
  const m=fixture({},{lqz_shiyun:{step:-1},wsc_nfhx:{step:-1}});
  assert.equal(m.rowMap.get('981').state,'done');assert.equal(m.rowMap.get('981').sourceGrants[0].state,'granted');
  assert.equal(m.rowMap.get('2707').state,'done');assert.equal(m.rowMap.get('2707').sourceGrants[0].state,'granted');
  assert.ok(m.permanentRewards.find(x=>x.id===636).eventGrants.some(g=>g.id===19009));
  assert.ok(m.permanentRewards.find(x=>x.id===9339).effect.includes('1800'));
 }
 console.log('PASS: permanent grant claim boundaries and conditional source evidence');

 // Source branch close and the two mutually exclusive Yuan Sanshi payouts.
 for(const wrap of [false,true]){
  const fixture=(flags,Branch)=>{const s={MainRole:{},globalVariable:flags,Branch,Items:[]};return api.catalogModel(wrap?{data:s}:s,src);};
  for(const [kbs,rsl,step,state] of [[4,0,13,'conditional'],[4,0,14,'granted'],[4,0,17,'granted'],[4,0,-1,'granted'],[3,6,13,'unconfirmed'],[3,7,16,'conditional'],[3,8,17,'granted'],[3,9,62,'granted'],[3,7,-1,'granted'],[3,7,null,'conditional']]){
   const m=fixture({gyd_zx_kbs:kbs,gyd_zx_rsl:rsl},step===null?{}:{gyd_zx:{step,hint:false}});
   const gs=m.sourceGrants.filter(x=>x.source==='귀운도 원삼식 평가 보고 보상');
   assert.equal(gs.length,1);assert.equal(gs[0].state,state);assert.equal(gs[0].count,2);
  }
  for(const step of [-2,0,1,2,3,-1]){
   const m=fixture({},step===-2?{}:{lqz_shiyun:{step},wsc_nfhx:{step}});
   for(const id of ['981','2707'])assert.equal(m.rowMap.get(id).sourceGrants[0].state,step===-1?'granted':'unconfirmed');
  }
  const noBranch=fixture({},undefined);assert.equal(noBranch.rowMap.get('981').sourceGrants[0].state,'unknown');
 }
 console.log('PASS: unique explicit close calls and mutually exclusive report payout routes');

 // Original branchClose table commands and independent intermediate awards.
 for(const wrap of [false,true]){
  const fixture=(flags,Branch)=>{const s={MainRole:{},globalVariable:flags,Branch,Items:[]};return api.catalogModel(wrap?{data:s}:s,src);};
  const m=fixture({lft_choice:1,lft_yincang:2},{jwg_bjy:{step:-1},hz_lft:{step:-1},hj_zx:{step:347},jjb_eatlover:{step:18}});
  assert.equal(m.sourceGrants.find(x=>x.source==='검왕각 검총 잔검 전달').state,'granted');
  const pagoda=m.rowMap.get('912');
  assert.equal(pagoda.state,'done');
  assert.equal(pagoda.sourceGrants.find(x=>x.id===2636).state,'granted');
  assert.equal(pagoda.sourceGrants.find(x=>x.id===2630).state,'conditional');
  assert.equal(m.rowMap.get('764').sourceGrants[0].state,'conditional');
  assert.notEqual(m.rowMap.get('764').state,'done');
  assert.equal(m.rowMap.get('1019').sourceGrants[0].state,'conditional');
  assert.notEqual(m.rowMap.get('1019').state,'done');
  const closed=fixture({lft_choice:0},{hz_lft:{step:-1},hj_zx:{step:-1}});
  assert.equal(closed.rowMap.get('912').state,'done');
  assert.equal(closed.rowMap.get('912').sourceGrants.filter(x=>x.id===2636).length,1);
  assert.equal(closed.rowMap.get('764').sourceGrants[0].state,'granted');
  assert.ok(closed.permanentRewards.find(x=>x.id===2636).eventGrants.some(x=>x.quest==='912'&&x.state==='granted'));
  const no=fixture({},{hz_lft:{step:62},hj_zx:{step:346},jjb_eatlover:{step:17}});
  assert.equal(no.sourceGrants.find(x=>x.source==='뇌봉탑 혜능선사 송별 보상').state,'unconfirmed');
  assert.equal(no.rowMap.get('764').sourceGrants[0].state,'unconfirmed');
  assert.equal(no.rowMap.get('1019').sourceGrants[0].state,'unconfirmed');
 }
 console.log('PASS: source command-table close audit and non-conflated intermediate awards');

 // Independently accumulated training bonuses, not inferred from current stats.
 for(const wrap of [false,true]){
  const fixture=(flags,roles=[],leavers=[])=>{const s={MainRole:{ID:101},Branch:{},Roles:roles,Leavers:leavers,Items:[]};if(flags!==undefined)s.globalVariable=flags;return api.catalogModel(wrap?{data:s}:s,src);};
  const get=(m,id)=>m.directTraining.find(x=>x.id===id);
  for(const n of [0,1,99,100,101,102]){
   const r=get(fixture({num_guiyun_hit:n}),'guiyun-hit');assert.equal(r.amount,n);assert.equal(r.status,n>=100?'complete':n?'partial':'unconfirmed');
  }
  const m=fixture({ng_addmaxhp:101,ng_addmaxzq:200,home_ssrx_max:5,duanwu_qc_mulan:1,qx_soup_8210:195,qx_soup_8211:400,getRX_HanYuGuan_10011:107,getMZ_BiGuanShi_10012:88,getRX_HanYuGuan_10099:100},[{ID:10011}], [{ID:10012}]);
  assert.equal(get(m,'ng-hp').amount,505);assert.equal(get(m,'ng-hp').threshold,null);
  assert.equal(get(m,'ng-qi').amount,200);assert.equal(get(m,'ng-qi').status,'complete');
  assert.equal(get(m,'home-shisuo').amount,5);assert.equal(get(m,'duanwu-mulan-hp').amount,5);assert.equal(get(m,'duanwu-mulan-ren').amount,1);
  assert.equal(get(m,'soup-8210').amount,195);assert.equal(get(m,'soup-8211').status,'complete');
  assert.equal(get(m,'hanyuguan:10011').amount,107);assert.equal(get(m,'hanyuguan:10099').roleId,10099);assert.equal(get(m,'biguanshi:10012').amount,88);
  assert.equal(get(fixture({num_guiyun_hit:-1}),'guiyun-hit').status,'unknown');
  assert.equal(get(fixture({num_guiyun_hit:1.5}),'guiyun-hit').status,'unknown');
  assert.equal(get(fixture(undefined),'guiyun-hit').status,'unknown');
  assert.equal(get(fixture({}),'guiyun-hit').amount,0);
  assert.equal(get(fixture({eat_8210:200}),'soup-8210').amount,0);
 }
 console.log('PASS: direct permanent training counters and per-character ownership');

 // Restored consumables: distinct per-role limits and non-linear third dose.
 for(const wrap of [false,true]){
  const fixture=(flags)=>{const s={MainRole:{ID:101},Roles:[{ID:10011}],Leavers:[{ID:10012}],Branch:{},Items:[]};if(flags!==undefined)s.globalVariable=flags;return api.catalogModel(wrap?{data:s}:s,src);};
  const m=fixture({'2634_101':5,'2634_10011':2,'2647_101':3,'2647_10011':1,'2648_10012':2,'3765_101':4,'3766_101':5,'3767_101':3,'3768_101':1,'8806_101':5,'8823_101':2,'8807_101':3,'8824_101':4,first_2650:3,first_3746:2,eat_2655:5,home_ssrx_max:31});
  const get=id=>m.permanentRewards.find(x=>x.id===id),r=(id,role=101)=>get(id).roleProgress.find(x=>x.roleId===role);
  assert.equal(get(2634).used,7);assert.equal(r(2634).remaining,0);assert.equal(r(2634,10011).remaining,3);assert.equal(r(2634).bonuses['신법'],5);
  assert.equal(r(2647).bonuses['유력'],2);assert.equal(r(2647).bonuses['신법'],2);assert.equal(r(2647,10011).bonuses['유력'],1);
  assert.equal(r(2648,10012).bonuses['근골'],1);assert.equal(r(2648,10012).bonuses['내식'],1);
  assert.equal(r(3765).bonuses['유력'],4);assert.equal(r(3766).bonuses['근골'],5);assert.equal(r(3767).bonuses['신법'],3);assert.equal(r(3768).bonuses['내식'],1);
  assert.equal(r(8806).bonuses['내기'],100);assert.equal(r(8823).bonuses['내기'],40);assert.equal(r(8807).bonuses['강기'],90);assert.equal(r(8824).bonuses['강기'],80);
  for(const id of [3746,2650,2655])assert.equal(get(id).used,1);
  const bad=fixture({'2647_101':4}).permanentRewards.find(x=>x.id===2647).roleProgress.find(x=>x.roleId===101);
  assert.equal(bad.remaining,null);assert.equal(bad.bonuses,null);
  assert.equal(fixture(undefined).permanentRewards.find(x=>x.id===2634).roleProgress.find(x=>x.roleId===101).remaining,null);
  assert.equal(fixture({}).permanentRewards.find(x=>x.id===2634).roleProgress.find(x=>x.roleId===101).remaining,5);
  assert.equal(m.directTraining.find(x=>x.id==='home-shisuo').status,'complete');
  assert.equal(fixture({home_ssrx_max:30}).directTraining.find(x=>x.id==='home-shisuo').status,'partial');
 }
 console.log('PASS: item-specific consumption limits, third-dose stat gains, and account first-use gates');

 // Final Guiyun award is distinct from either path of the earlier report.
 for(const wrap of [false,true]){
  const fixture=(flags,Branch)=>{const s={MainRole:{ID:101},globalVariable:flags,Branch,Items:[]};return api.catalogModel(wrap?{data:s}:s,src);};
  for(const step of [14,17,62,108,159,160,-1]){
   const m=fixture({gyd_zx_kbs:4},{gyd_zx:{step,hint:false}});
   const final=m.sourceGrants.find(g=>g.source==='노도귀운 최종 이야기 보상');
   const report=m.sourceGrants.find(g=>g.source==='귀운도 원삼식 평가 보고 보상');
   assert.equal(final.count,3);assert.equal(final.state,step===-1?'granted':'unconfirmed');
   assert.equal(report.count,2);assert.equal(report.state,'granted');
   assert.equal(final.quest,null);
  }
  const m=fixture({home_ssrx_max:5,ng_addmaxhp:2,getRX_HanYuGuan_101:12},{jjb_eatlover:{step:18}});
  assert.equal(m.directTraining.find(x=>x.id==='home-shisuo').scope,'account');
  assert.equal(m.directTraining.find(x=>x.id==='ng-hp').scope,'main');
  assert.equal(m.directTraining.find(x=>x.id==='hanyuguan:101').scope,'character');
  assert.equal(m.rowMap.get('1019').sourceGrants[0].state,'conditional');
  assert.notEqual(m.rowMap.get('1019').state,'done');
 }
 console.log('PASS: final story reward distinct from earlier payouts and training ownership scope');

// Known clue, unavailable depot: not a new quest or verified completion.
for(const wrap of [false,true]){
 const fixture={MainRole:{},globalVariable:{fmz_Taiqing:1},Branch:{}};
 const m=api.catalogModel(wrap?{data:fixture}:fixture,src),r=m.rowMap.get('707');
 assert.equal(r.state,'before');assert.equal(r.branchReview,true);assert.equal(r.unknownStart,false);
 assert.ok(r.evidence.includes('보상 수령 여부 미확인'));
 for(const Depots of [null,undefined]){
  const s={...fixture,EncryptDepots:{fmz_taiqingdan:{Depots}}};
  assert.equal(api.catalogModel(wrap?{data:s}:s,src).rowMap.get('707').branchReview,true);
 }
}
// Shared terminal evidence must cover every branch, not merely one.
{
 const variants={86:{id:86,name:'검증 임무',type:2,finish_req:[[2,'test_a','==',-1],[2,'test_b','==',-1],[3,'test_choice','==',1]]},87:{id:87,name:'검증 임무',type:2,finish_req:[[2,'test_a','==',-1],[2,'test_b','==',-1],[3,'test_choice','==',2]]}};
 const run=(step)=>api.catalogModel({MainRole:{},Branch:{test_a:{step:-1},test_b:{step,hint:true}},globalVariable:{}},variants).rowMap.get('86');
 assert.notEqual(run(1).state,'done');assert.equal(run(-1).state,'done');assert.equal(run(-1).selectedVariant,null);
}
console.log('PASS: known quest clue without depot is review-only; shared terminal requires all branches');

 // Tianji chapter ownership and later chapter evidence: synthetic records.
 for(const wrap of [false,true]){
  const run=(step,flags={})=>{const s={MainRole:{},Branch:step===null?{}:{qjd_lyk:{step,hint:true}},globalVariable:flags};return api.catalogModel(wrap?{data:s}:s,src);};
  const stages=[[0,'1435'],[1,'1436'],[14,'1436'],[16,'1437'],[23,'1437'],[25,'1439'],[36,'1439']];
  for(const [step,id] of stages){
   const m=run(step);
   assert.equal(m.rowMap.get(id).state,'active','chapter '+step);
   assert.equal(m.rows.filter(x=>x.state==='active'&&['1434','1435','1436','1437','1439','journal:qjd_lyk'].includes(x.id)).length,1);
   assert.notEqual(m.rowMap.get('1434').state,'done');
   if(step>=1)assert.equal(m.rowMap.get('1435').state,'done');
   if(step>=16)assert.equal(m.rowMap.get('1436').state,'done');
  }
  for(const id of ['1434','1435','1436','1437','1439'])assert.equal(run(-1).rowMap.get(id).state,'done');
  assert.equal(run(null).rowMap.get('1435').state,'before');
  assert.equal(run(99).rowMap.get('1435').state,'before');
  const newRecord={qjd_deep1_num:3,qjd_deep_finished:1,qjd_deep_text1:'3회 연구완료'};
  assert.equal(run(null,newRecord).rowMap.get('1176').state,'done');
  assert.equal(run(null,newRecord).rowMap.get('1177').state,'before');
  assert.equal(run(null,{...newRecord,qjd_deep_yunxing:0}).rowMap.get('1176').state,'before');
  assert.equal(run(null,{...newRecord,qjd_deep_text1:'2회 연구완료'}).rowMap.get('1176').state,'done'); // Original report writer is independent of supporting text.
  for(const qjd_deep_finished of [1,2]){
   const m=run(null,{qjd_deep_finished});
   for(const id of ['1174','1175','1176'])assert.equal(m.rowMap.get(id).state,'done');
   assert.equal(m.rowMap.get('1177').state,'before');
   assert.match(m.rowMap.get('1176').sourceStage.label,/보고 후/);
   assert.equal(run(null,{qjd_deep_finished,qjd_deep_yunxing:0}).rowMap.get('1176').state,'before');
   assert.equal(run(null,{qjd_deep_finished,qjd_reward_yunxing:0}).rowMap.get('1176').state,'before');
  }
  for(const qjd_deep_finished of [-1,0,3,99])assert.equal(run(null,{qjd_deep_finished}).rowMap.get('1176').state,'before');
  const countOnly=run(null,{qjd_deep1_num:3,qjd_deep_text1:'3회 연구완료'}).rowMap.get('1176');
  assert.equal(countOnly.state,'before');assert.equal(countOnly.branchReview,true);
  assert.equal(run(null,{qjd_deep_yunxing:1}).rowMap.get('1176').state,'done');
  assert.equal(run(null,{qjd_deep_caokong:1}).rowMap.get('1177').state,'done');
 }
 console.log('PASS: Tianji chapter progression and independent deep research save evidence');

 // Earlier quest completion from exact later story transitions, independent of legacy flags.
 for(const wrap of [false,true]){
  const run=(Branch,globalVariable)=>{const s={MainRole:{},Branch,globalVariable};return api.catalogModel(wrap?{data:s}:s,src);};
  for(const flags of [{},{cd_shuxiukq:0}]){
   for(const step of [-1,4,5,6,10,15]){
    const m=run({cd_shuxiu:{step,hint:step>=6}},flags);
    assert.equal(m.rowMap.get('1110').state,'done');
    assert.ok(m.rowMap.get('1110').completionOverride);
    assert.equal(m.rowMap.get('1111').state,step===-1?'done':step>=6?'active':'before');
   }
   for(const step of [0,1,2,3,16,99])assert.notEqual(run({cd_shuxiu:{step}},flags).rowMap.get('1110').state,'done');
   assert.equal(run({},flags).rowMap.get('1110').state,'before');
  }
  for(const flags of [{},{ylg_book:0}]){
   for(const step of [55,56,200,201]){
    const m=run({lxz_ylg:{step,hint:true}},flags);
    assert.equal(m.rowMap.get('736').state,'done');
    assert.ok(m.rows.some(x=>x.id==='journal:lxz_ylg'&&x.state==='active'));
   }
   for(const step of [-1,0,54,57,999])assert.notEqual(run({lxz_ylg:{step}},flags).rowMap.get('736').state,'done');
  }
 }
 console.log('PASS: silk commission and first Wild Wolf Valley story inferred only from verified later transitions');

 // Original transition boundaries: timer completion is independent from branch closure.
 for(const wrap of [false,true]){
  const run=(Branch,globalVariable)=>{const s={MainRole:{},Branch,globalVariable};return api.catalogModel(wrap?{data:s}:s,src);};
  const branch={cz_lindehx:{step:-1,hint:false}};
  for(const flags of [{ld_jdd:1},{ld_jdd:1,linde_move:0}]){
   const r=run(branch,flags).rowMap.get('777');
   assert.equal(r.state,'active');assert.match(r.evidence,/후속 서신 대기/);assert.match(r.sourceStage.next,/2시간/);
  }
  assert.equal(run(branch,{ld_jdd:0,linde_move:0}).rowMap.get('777').state,'before');
  assert.equal(run({}, {ld_jdd:1,linde_move:0}).rowMap.get('777').state,'before');
  assert.equal(run(branch,{ld_jdd:1,linde_move:2}).rowMap.get('777').state,'done');
  const m=run({qjd_lyk:{step:24,hint:false}},{});
  assert.equal(m.rowMap.get('1437').state,'done');
  assert.equal(m.rowMap.get('1439').state,'before');
  assert.equal(m.rowMap.get('1439').branchReview,true);
  assert.equal(m.rowMap.get('1439').unknownStart,false);
  assert.match(m.rowMap.get('1439').sourceStage.next,/30분/);
  assert.ok(!m.rows.some(x=>x.id==='journal:qjd_lyk'));
 }
 console.log('PASS: original Tianji and Changzhou timed transitions');

 // The actual state may be a scoped auxiliary journal: preserve a single
 // active alternative's evidence and never swallow a later unknown stage.
 for(const wrap of [false,true]){
  const run=(Branch,globalVariable)=>{const s={MainRole:{},Branch,globalVariable};return api.catalogModel(wrap?{data:s}:s,src);};
  const pending=run({cz_lindehx:{step:-1,hint:false}},{ld_jdd:1,linde_move:0}).rowMap.get('777');
  assert.equal(pending.state,'active');assert.equal(pending.evidence,'원본 분기 종료 · 후속 서신 대기');
  // The original source link for the first Wolf Valley story is 0..54.
  // Unknown newer stages must not be silently swallowed by a completed flag.
  const later=run({lxz_ylg:{step:57,hint:true}},{ylg_book:1});
  assert.equal(later.rowMap.get('736').state,'done');
  assert.ok(later.rows.some(x=>x.id==='journal:lxz_ylg'));
  // td_px2 is a different awakening record; an unrecognized future
  // stage is not the old quest's accepted progress window.
  const sword=run({td_px2:{step:3,hint:true}},{step_px:3});
  assert.equal(sword.rowMap.get('1560').state,'done');
  assert.ok(sword.rows.some(x=>x.id==='journal:td_px2'));
 }
 console.log('PASS: scoped stale journal suppression and preserved source evidence');

 // Event 790 advances to hidden step 15 only after the first Saebuk reward.
 for(const wrap of [false,true]){
  const run=(step,flags,hint=false)=>{const s={MainRole:{},Branch:{qjd_lyk:{step,hint}},globalVariable:flags};return api.catalogModel(wrap?{data:s}:s,src);};
  for(const flags of [{},{sb_qjmaze_reward1:0},{sb_qjmaze_reward1:1}]){
   const m=run(15,flags);
   assert.equal(m.rowMap.get('1435').state,'done');
   assert.equal(m.rowMap.get('1436').state,'done');
   assert.equal(m.rowMap.get('1437').state,'before');
   assert.equal(m.rowMap.get('1437').branchReview,true);
   assert.equal(m.rowMap.get('1437').unknownStart,false);
   assert.match(m.rowMap.get('1437').sourceStage.next,/5,10/);
   assert.ok(!m.rows.some(x=>x.id==='journal:qjd_lyk'));
  }
  assert.equal(run(14,{},true).rowMap.get('1436').state,'active');
  assert.equal(run(16,{},true).rowMap.get('1437').state,'active');
  assert.match(run(24,{}).rowMap.get('1439').sourceStage.next,/2,17/);
  // If a newer save explicitly lists this normally-hidden stage, retain
  // its separate journal record, without reopening the completed chapter.
  const conflicting=run(15,{},true);
  assert.equal(conflicting.rowMap.get('1436').state,'done');
  assert.ok(conflicting.rows.some(x=>x.id==='journal:qjd_lyk'));
 }
 console.log('PASS: exact Saebuk reward boundary and distinct chapter acceptance');

 // Original event 3369: the only explicit close and completion-flag writer
 // found in the 60014 direct-key audit. Missing is not an explicit conflict.
 for(const wrap of [false,true]){
  const run=(s)=>api.catalogModel(wrap?{data:s}:s,src);
  const closed={MainRole:{},Branch:{hz_ZanZi:{step:-1,hint:false}}};
  const done=run({...closed,globalVariable:{}}).rowMap.get('901');
  assert.equal(done.state,'done');
  assert.ok(done.completionOverride);
  for(const v of [0,1])assert.equal(run({...closed,globalVariable:{hz_ZanZi:v}}).rowMap.get('901').state,'before');
  assert.equal(run(closed).rowMap.get('901').state,'before');
  assert.equal(run({MainRole:{},Branch:{},globalVariable:{}}).rowMap.get('901').state,'before');
  // Event 5698: all three skills must be at least eight, with the
  // invitation timer, school, rank, and unissued invitation.
  const role={MenPai:6,Taolus:[{ID:21820,Chong:8}],Neis:[{ID:23530,Chong:8}],Qings:[{ID:25530,Chong:8}]};
  const flags={in_MenPai:6,class_jianwang:4,zhenpai_zg_time:1,caoxuanhe_renwu:0};
  const sword=(MainRole=role,globalVariable=flags,Branch={})=>run({MainRole,globalVariable,Branch}).rowMap.get('1759');
  assert.equal(sword().opening.status,'candidate');
  assert.equal(sword({...role,Taolus:[{ID:21820,Chong:7}]}).opening.status,'blocked');
  assert.equal(sword({...role,Neis:[]}).opening.status,'blocked');
  assert.equal(sword(role,{...flags,zhenpai_zg_time:0}).opening.status,'blocked');
  assert.equal(sword(role,{...flags,class_jianwang:3}).opening.status,'blocked');
  assert.equal(sword(role,{...flags,in_MenPai:5}).opening.status,'partial');
  const invited=sword(role,{...flags,caoxuanhe_renwu:1},{jwg_zhenpai_zg:{step:0,hint:false}});
  assert.equal(invited.state,'before');assert.equal(invited.branchReview,true);assert.match(invited.sourceStage.next,/항인광/);
  assert.equal(sword(role,{...flags,caoxuanhe_renwu:1},{jwg_zhenpai_zg:{step:1,hint:true}}).state,'active');
  const future=run({MainRole:role,globalVariable:{...flags,jwg_zhenpai_zg:1},Branch:{jwg_zhenpai_zg:{step:10,hint:true}}});
  assert.equal(future.rowMap.get('1759').state,'done');
  assert.ok(future.rows.some(x=>x.id==='journal:jwg_zhenpai_zg'));
 }
 console.log('PASS: original hairpin terminal evidence and seven sword invitation predicates');

 // Source-backed Tianji reward and research conditions. Separate the
 // puzzle clear, empty depot, next rank and first/second research.
 for(const wrap of [false,true]){
  const run=(flags,extra={})=>{const s={MainRole:{},Branch:{},globalVariable:flags,...extra};return api.catalogModel(wrap?{data:s}:s,src);};
  const initial={dxs_maze_enter:5,dxs_qjmaze_reward1:1};
  const depot=(Depots)=>({EncryptDepots:{dxs_qjmaze_rewardbox1:{Depots}}});
  assert.equal(run(initial,depot([])).rowMap.get('1435').state,'done');
  assert.equal(run(initial,depot([{ID:2601,Num:1}])).rowMap.get('1435').state,'active');
  assert.notEqual(run(initial).rowMap.get('1435').state,'done');
  assert.notEqual(run({dxs_maze_enter:4,dxs_qjmaze_reward1:1},depot([])).rowMap.get('1435').state,'done');
  for(const rank of [1,2,3]){
   const m=run({qjd_rank_finish:rank});
   assert.equal(m.rowMap.get('1174').state,'done');
   assert.equal(m.rowMap.get('1175').state,'active');
  }
  assert.equal(run({qjd_core_finish:2}).rowMap.get('1174').state,'done');
  assert.equal(run({qjd_core_finish:2,qjd_rank_finish:0}).rowMap.get('1174').state,'before');
  const first={qjd_yunxing_num:2,qjd_deep1_text:'2회 연구완료'};
  assert.equal(run(first).rowMap.get('1176').state,'done');
  assert.equal(run({...first,qjd_deep_yunxing:0}).rowMap.get('1176').state,'before');
  assert.equal(run({...first,qjd_deep1_text:'3회 연구완료'}).rowMap.get('1176').state,'before');
  const second={qjd_caokong_num:1,qjd_deep2_text:'1회 연구완료'};
  for(const id of ['1175','1176','1177'])assert.equal(run(second).rowMap.get(id).state,'done');
  assert.equal(run({qjd_pass:1}).rowMap.get('1177').state,'done');
  assert.equal(run({qjd_pass:1,qjd_deep_caokong:0}).rowMap.get('1177').state,'before');
  for(const [id,a,b] of [['1176',1,0],['1177',0,1]]){
   const flags={qjd_core_finish:1,qjd_rank_deep1:a,qjd_rank_deep2:b,qjd_rank_set:1,qjd_finish_num:3};
   assert.equal(run(flags).rowMap.get(id).state,'active');
   assert.match(run(flags).rowMap.get(id).sourceStage.next,/3\/5/);
   assert.equal(run({...flags,qjd_finish_num:5}).rowMap.get(id).state,'before');
   assert.equal(run({...flags,qjd_rank_set:0}).rowMap.get(id).state,'before');
  }
  const role={LifeSkills:[{ID:308,Level:250}],LifeProps:[]};
  const open=run({qjd_core_finish:1},{MainRole:role});
  assert.equal(open.rowMap.get('1176').opening.status,'partial');
  assert.equal(open.rowMap.get('1177').opening.status,'blocked');
  const next=run({qjd_core_finish:1,qjd_deep_yunxing:1},{MainRole:{...role,LifeSkills:[{ID:308,Level:300}]}});
  assert.equal(next.rowMap.get('1177').opening.status,'partial');
 }
 console.log('PASS: source Tianji main depot, basic rank, independent research evidence and prerequisites');

 // Daxueshan completion and Namyang entry are not the same journal step.
 for(const wrap of [false,true]){
  const run=(flags,step,hint)=>{const s={MainRole:{},Branch:{qjd_lyk:{step,hint}},globalVariable:flags};return api.catalogModel(wrap?{data:s}:s,src);};
  const flags={dxs_maze_enter:5,dxs_qjmaze_reward1:2};
  for(const hint of [true,false]){
   const m=run(flags,0,hint);
   assert.equal(m.rowMap.get('1435').state,'done');
   assert.equal(m.rowMap.get('1436').state,'before');
   assert.equal(m.rowMap.get('1436').opening.status,'partial');
   assert.match(m.rowMap.get('1436').sourceStage.next,/28,20/);
   assert.ok(!m.rows.some(x=>x.id==='journal:qjd_lyk'));
  }
  const met=run({...flags,qjd_lyk_30190:1},0,true);
  assert.equal(met.rowMap.get('1436').state,'before');
  assert.match(met.rowMap.get('1436').sourceStage.next,/객잔 점원/);
  assert.equal(run(flags,1,true).rowMap.get('1436').state,'active');
  const pending=run({dxs_maze_enter:5,dxs_qjmaze_reward1:1},0,true);
  assert.equal(pending.rowMap.get('1436').opening.status,'blocked');
  assert.notEqual(pending.rowMap.get('1435').state,'done');
 }
 console.log('PASS: original Daxueshan journal ownership and exact Namyang entry gate');

 // 60014 qjd_jump / qjd_study: initial activation and research report
 // reward access do not depend on the existence of older completion keys.
 for(const wrap of [false,true]){
  const run=flags=>{const s={MainRole:{},Branch:{},globalVariable:flags};return api.catalogModel(wrap?{data:s}:s,src);};
  for(const [key,id] of [['qjd_reward_yunxing','1176'],['qjd_reward_caokong','1177']]){
   const m=run({[key]:1});
   assert.equal(m.rowMap.get(id).state,'done');
   assert.match(m.rowMap.get(id).sourceStage.next,/실제 수령 여부/);
   assert.equal(m.rowMap.get('1175').state,'done');
   const legacy=id==='1176'?'qjd_deep_yunxing':'qjd_deep_caokong';
   assert.equal(run({[key]:1,[legacy]:0}).rowMap.get(id).state,'before');
   assert.equal(run({[key]:0}).rowMap.get(id).state,'before');
  }
  assert.equal(run({qjd_reward_yunxing:1}).rowMap.get('1177').state,'before');
  assert.equal(run({qjd_reward_caokong:1}).rowMap.get('1176').state,'done');
  const basic={qjd_rank_finish:0,qjd_rank:1,qjd_rank_set:1,qjd_finish_num:2};
  assert.equal(run(basic).rowMap.get('1175').state,'active');
  assert.match(run(basic).rowMap.get('1175').sourceStage.next,/2\/7/);
  for(const changed of [{qjd_rank_set:0},{qjd_finish:1},{qjd_rank:2},{qjd_finish_num:7},{qjd_rank_deep1:1}])
   assert.notEqual(run({...basic,...changed}).rowMap.get('1175').state,'active');
  assert.match(run({qjd_rank_finish:3,qjd_rank_core:1,qjd_rank_set:1}).rowMap.get('1175').sourceStage.label,/천기핵심 시험 진행/);
  const study={qjd_core_finish:1,qjd_rank_deep1:1,qjd_rank_deep2:0,qjd_rank_set:1,qjd_finish_num:2};
  assert.equal(run(study).rowMap.get('1176').state,'active');
  assert.notEqual(run({...study,qjd_finish:1}).rowMap.get('1176').state,'active');
  assert.notEqual(run({...study,qjd_rank_set:0}).rowMap.get('1176').state,'active');
 }
 console.log('PASS: original first trial activation, study report reward access and reset guards');

 // The basic tiers have different room counts; do not apply the five-room
 // deep-study threshold to the first or second tier.
 for(const wrap of [false,true]){
  const run=flags=>{const s={MainRole:{},Branch:{},globalVariable:flags};return api.catalogModel(wrap?{data:s}:s,src);};
  for(const [tier,rooms] of [[1,7],[2,6],[3,5]]){
   const flags={qjd_rank_finish:tier-1,qjd_rank:tier,qjd_rank_set:1,qjd_finish_num:rooms-1};
   const r=run(flags).rowMap.get('1175');
   assert.equal(r.state,'active');assert.equal(r.sourceStage.next,'기관실 '+(rooms-1)+'/'+rooms+'개 해제');
   const boundary=run({...flags,qjd_finish_num:rooms}).rowMap.get('1175');
   assert.notEqual(boundary.state,'done');assert.equal(boundary.branchReview,true);
   const closed=run({...flags,qjd_finish:1}).rowMap.get('1175');
   assert.notEqual(closed.sourceStage?.next,'기관실 '+(rooms-1)+'/'+rooms+'개 해제');
  }
 }
 console.log('PASS: exact 7/6/5 basic trial room boundaries');

 // Missing keys in an actual global table use the original GetP fallback.
 // A later verified study implies the earlier basic rank when neither
 // legacy marker is present, but never contradicts explicit zero values.
 for(const wrap of [false,true]){
  const run=globalVariable=>{const s={MainRole:{},Branch:{},globalVariable};return api.catalogModel(wrap?{data:s}:s,src);};
  for(const later of [{qjd_deep_yunxing:1},{qjd_reward_caokong:1},{qjd_pass:1}]){
   for(const id of ['1174','1175','1176'])assert.equal(run(later).rowMap.get(id).state,'done');
   assert.equal(run({...later,qjd_rank_finish:0}).rowMap.get('1174').state,'before');
   assert.equal(run({...later,qjd_core_finish:0}).rowMap.get('1174').state,'before');
  }
  const initial={qjd_rank:1,qjd_rank_set:1};
  assert.match(run(initial).rowMap.get('1175').sourceStage.next,/0\/7/);
  assert.notEqual(run({...initial,qjd_rank_finish:'invalid'}).rowMap.get('1175').state,'active');
  assert.notEqual(run({...initial,qjd_finish_num:'invalid'}).rowMap.get('1175').state,'active');
  const study={qjd_core_finish:1,qjd_rank_deep1:1,qjd_rank_set:1};
  assert.match(run(study).rowMap.get('1176').sourceStage.next,/0\/5/);
  assert.notEqual(run({...study,qjd_rank_deep2:'invalid'}).rowMap.get('1176').state,'active');
  assert.notEqual(run(undefined).rowMap.get('1175').state,'active');
 }
 console.log('PASS: original numeric default and transitive basic rank evidence');

 // Phase-specific source dialogue and handover gates. A book in the
 // bag is actionable evidence only, never proof of final handover.
 for(const wrap of [false,true]){
  const run=(flags,level,Items,version=60014)=>{
   const s={MainRole:{Level:level},Branch:{},globalVariable:flags,DBVersion:version,...(Items===undefined?{}:{Items})};
   return api.catalogModel(wrap?{data:s}:s,src);
  };
  for(const [phase,level] of [[3,35],[6,50]]){
   const low=run({yz_shizhen:phase},level-1,[]).rowMap.get('1200');
   const ready=run({yz_shizhen:phase},level,[]).rowMap.get('1200');
   assert.equal(low.state,'active');
   assert.equal(low.opening.checks[0].match,false);
   assert.equal(ready.opening.checks[0].match,true);
  }
  for(const [phase,id] of [[1,2717],[4,2719],[7,2741]]){
   const held=run({yz_shizhen:phase},100,[{ID:id,Num:1}]).rowMap.get('1200');
   assert.equal(held.state,'active');assert.equal(held.opening.checks[0].match,true);
   assert.equal(run({yz_shizhen:phase},100,[]).rowMap.get('1200').opening.checks[0].match,false);
   assert.equal(run({yz_shizhen:phase},100,undefined).rowMap.get('1200').opening.checks[0].match,null);
  }
  for(const phase of [2,5]){
   const pending=run({yz_shizhen:phase},100,[]).rowMap.get('1200');
   assert.ok(pending.opening.checks.some(x=>x.match===null&&x.label.includes('타이머')));
  }
  const correct=run({branch_swz_yaojiu:2},100,[{ID:2414,Num:1}]).rowMap.get('711');
  const wrong=run({branch_swz_yaojiu:2},100,[{ID:2415,Num:1}]).rowMap.get('711');
  assert.equal(correct.opening.checks[0].match,true);assert.equal(wrong.opening.checks[0].match,false);
  assert.equal(correct.state,'active');assert.equal(wrong.state,'before');assert.equal(wrong.branchReview,true);
  const uncertain=run({yz_shizhen:7,branch_swz_yaojiu:2},100,[{ID:2414,Num:1},{ID:2741,Num:1}],60068);
  for(const id of ['711','1200']){assert.equal(uncertain.rowMap.get(id).state,'active');assert.ok(!uncertain.rowMap.get(id).versionReview);}
 }
 console.log('PASS: phase-specific original NPC dialogue and exact handover items');

 // Source event hz_jsqjj_cf and branch 23: live activation and final
 // close are independent. Do not remove the original second predicate.
 for(const wrap of [false,true]){
  const run=(Branch,globalVariable)=>{const s={MainRole:{},Branch,globalVariable};return api.catalogModel(wrap?{data:s}:s,src);};
  assert.equal(run({},{}).rowMap.get('1383').opening.status,'blocked');
  const ready=run({sb_saimofei:{step:-1}},{}).rowMap.get('1383');
  assert.equal(ready.opening.status,'partial');
  assert.ok(ready.opening.checks.some(x=>x.label.includes('40%')&&x.match===null));
  for(const step of [0,1,3,7,12,16,20,23,24]){
   const m=run({hz_jsqjj:{step,hint:true}},{yy_jsqjj:1});
   assert.equal(m.rowMap.get('1383').state,'active');
   assert.ok(m.rowMap.get('1383').sourceStage?.label);
  }
  assert.equal(run({hz_jsqjj:{step:-1}},{yy_jsqjj:1}).rowMap.get('1383').state,'done');
  assert.notEqual(run({hz_jsqjj:{step:-1}},{yy_jsqjj:0}).rowMap.get('1383').state,'done');
  // The source first ending 0 cannot coexist with the observed follow-up
  // when the outcome flag itself is absent. Preserve stage and avoid
  // selecting a fictional outcome. The separate journal must survive.
  for(const step of [0,1,5,-1]){
   const m=run({jlg_dtdzhg:{step:-1},hz_dtdzhg2:{step,hint:step>0}},{});
   const r=m.rowMap.get('1824');
   assert.equal(r.state,'done');assert.equal(r.selectedVariant,null);
   assert.ok(r.evidence.includes('후속 이야기'));
   if(step>0)assert.ok(m.rows.some(x=>x.id==='journal:hz_dtdzhg2'));
  }
  assert.equal(run({jlg_dtdzhg:{step:-1}},{}).rowMap.get('1824').selectedVariant,'1824');
  assert.equal(run({jlg_dtdzhg:{step:-1},hz_dtdzhg2:{step:-1}},{dtdzhg_save1:3}).rowMap.get('1824').selectedVariant,'1827');
  assert.equal(run({jlg_dtdzhg:{step:-1},hz_dtdzhg2:{step:1,hint:true}},{dtdzhg_save1:2}).rowMap.get('1824').state,'active');
 }
 console.log('PASS: original Hangzhou notice activation and independent saved-person follow-up');

 // Source wsc_stbran02: reward-only replay records and terminal choice
 // ambiguity. Never collapse an unrelated new active chapter.
 for(const wrap of [false,true]){
  const run=(Branch,globalVariable)=>{const s={MainRole:{},Branch,globalVariable};return api.catalogModel(wrap?{data:s}:s,src);};
  for(const step of [2,3]){
   for(const flags of [{get_reward_stbran02:1},{get_reward_stbran02:1,wscdh_ybx:0,wsc_wuguan_ed1:0,wsc_wuguan_ed2:0}]){
    const m=run({wsc_stbran02:{step,hint:true}},flags);
    assert.equal(m.rowMap.get('2721').state,'done');
    assert.equal(m.rowMap.get('2721').selectedVariant,'2723');
    assert.ok(!m.rows.some(x=>x.id==='journal:wsc_stbran02'));
   }
   const pending=run({wsc_stbran02:{step,hint:true}},{});
   assert.ok(pending.rows.some(x=>x.state==='active'&&(x.id==='2721'||x.id==='journal:wsc_stbran02')));
   const gate=run({wsc_stbran02:{step,hint:true}},{get_reward_stbran02:1,wscdh_ybx:1});
   assert.ok(gate.rows.some(x=>x.id==='journal:wsc_stbran02'));
  }
  const closed=run({wsc_stbran02:{step:-1},wsc_stbran03:{step:0,hint:true}},{wsc_wuguan_ed2:1,get_reward_stbran02:1});
  assert.equal(closed.rowMap.get('2721').state,'done');
  assert.equal(closed.rowMap.get('2721').selectedVariant,null);
  assert.equal(closed.rowMap.get('2724').state,'active');
  assert.match(closed.rowMap.get('2721').evidence,/세부 선택/);
  const one=run({wsc_stbran02:{step:-1}},{wsc_wuguan_ed1:1});
  assert.equal(one.rowMap.get('2721').selectedVariant,'2722');
 }
 console.log('PASS: original Wushuang reward-only replay and shared outcome flag');

 // The same saved state can be imported directly, as a one-element array,
 // as a data envelope, or as both envelopes. All engines must agree.
 {
  const s={MainRole:{Level:100,MenPai:7},Branch:{td_blademaster:{step:4,hint:true},taz_SunXie:{step:2,hint:true}},globalVariable:{fmz_Taiqing:99,branch_swz_yaojiu:100,yz_shizhen:8,qjd_deep_yunxing:1},WeiTuoTask:{accept:[101],task:[101,105]},Items:[]};
  const before=JSON.stringify(s),baseline=api.catalogModel(s,src);
  const state=m=>JSON.stringify(m.rows.map(r=>[r.id,r.state,r.evidence,r.opening?.status]));
  for(const input of [s,[s],{data:s},[{data:s}],{data:[s]},{data:[{data:s}]}]){
   const m=api.catalogModel(input,src);
   assert.equal(m.hasSave,true);
   assert.equal(state(m),state(baseline));
   assert.equal(m.rowMap.get('1565').state,'done');
   for(const id of ['707','711','1200','1176'])assert.equal(m.rowMap.get(id).state,'done');
   assert.equal(api.model(input).rows.length,api.model(s).rows.length);
   assert.equal(JSON.stringify(api.recurringModel(input)),JSON.stringify(api.recurringModel(s)));
  }
  assert.equal(JSON.stringify(s),before);
  assert.equal(api.catalogModel({data:[]},src).hasSave,false);
 }
 // Delivery count is bag-only, and malformed amounts cannot prove that
 // a handover is available. A keyed bag record has the same semantics.
 {
  const run=Items=>api.catalogModel({MainRole:{Level:100},Branch:{},globalVariable:{yz_shizhen:7},Items},src).rowMap.get('1200').opening.checks[0].match;
  assert.equal(run({slot1:{ID:2741,Num:1}}),true);
  assert.equal(run({slot1:{ID:2741,Num:0},slot2:{ID:2741,Num:1}}),true);
  assert.equal(run({}),false);
  assert.equal(run([{ID:2741,Num:1},{ID:2741,Num:-1}]),null);
  assert.equal(run([{ID:2741,Num:1.5}]),null);
  assert.equal(run([{ID:2741,Num:'invalid'}]),null);
  assert.equal(run([{ID:2741,Num:true}]),null);
  assert.equal(run([{ID:2741,Num:{Value:false}}]),null);
  assert.equal(run([{ID:true,Num:1},{ID:2741,Num:1}]),null);
  assert.equal(run([{Num:1}]),null);
  assert.equal(run([{ID:2741,Num:0},{ID:2719,Num:10}]),false);
  assert.equal(run(undefined),null);
 }
 console.log('PASS: nested save envelopes and validated bag-only delivery counts');

 // r63: restored Korean NPC and event tables. Synthetic save states only.
 {
  const run=(globalVariable={},Branch={},extra={})=>api.catalogModel({MainRole:{Level:100},Branch,globalVariable,...extra},src);
  for(const [id,key,active,done] of [
   ['644','favour_30530',[1,9,10],11],
   ['1335','sfj_play',[1,2,3,4,5],6],
   ['1230','famulei_cbs',[1,2,3],99],
   ['1514','step_YJJ',[1,2,10,11,20,21,30,31,32,33,34,40,41],50],
   ['1816','jlg_gxyfddycxiulian',[1],2],
   ['1821','jlg_qgtz_cishu',[1,9],10]
  ]){
   assert.equal(run({[key]:0}).rowMap.get(id).state,'before');
   for(const v of active){const r=run({[key]:v}).rowMap.get(id);assert.equal(r.state,'active',id+' '+v);assert.ok(r.sourceStage?.next);}
   assert.equal(run({[key]:done}).rowMap.get(id).state,'done');
  }
  assert.equal(run({sfj_play:0}).rowMap.get('1335').state,'before');
  assert.match(run({step_YJJ:34}).rowMap.get('1514').sourceStage.next,/유시/);
  assert.equal(run({step_YJJ:35}).rowMap.get('1514').state,'before');
  for(const n of [1,2,3])assert.equal(run({xfdy_tdm:n},{td_caveadv:{step:0,hint:true}}).rowMap.get('1563').state,'active');
  const cave=run({xfdy_tdm:99},{td_caveadv:{step:2,hint:true}});
  assert.equal(cave.rowMap.get('1563').state,'done');assert.ok(!cave.rows.some(r=>r.id==='journal:td_caveadv'));
  for(const n of [0,1,2,3])assert.equal(run({hlt_shibei_1:n&1,hlt_shibei_2:(n>>1)&1,hlt_shibei_3:1}).rowMap.get('1667').state,n===3?'done':'active');
  const inscriptions={hlt_shibei_1:1,hlt_shibei_2:1,hlt_shibei_3:1};
  assert.equal(run(inscriptions,{}, {EncryptDepots:{treasure_hlt:{Depots:[{ID:5859,Num:1}]}}}).rowMap.get('1667').state,'active');
  assert.equal(run(inscriptions,{}, {EncryptDepots:{treasure_hlt:{Depots:[]}}}).rowMap.get('1667').state,'done');
  assert.equal(run({wenhuang2_qu:1},{nl_wenhuang2:{step:6,hint:true}}).rowMap.get('1171').state,'done');
  assert.ok(!run({wenhuang2_qu:1},{nl_wenhuang2:{step:6,hint:true}}).rows.some(r=>r.id==='journal:nl_wenhuang2'));
  assert.equal(run({nl_xsw:4},{nl_wenhuang2:{step:6,hint:true}}).rowMap.get('1171').state,'active');
  assert.equal(run({}, {jlg_zsjd:{step:5,hint:true}}).rowMap.get('1819').state,'active');
  assert.equal(run({jlg_zsjd5:1},{jlg_zsjd:{step:5,hint:true}}).rowMap.get('1819').state,'done');
  for(const [id,key,item,value] of [['630','30447_shedu',2623,100],['710','caizhu',6412,1],['801','branch_jade',2411,1]]){
   assert.equal(run({[key]:0},{},{Items:[{ID:item,Num:1}]}).rowMap.get(id).opening.status,'candidate');
   assert.equal(run({[key]:0},{},{Items:[]}).rowMap.get(id).opening.status,'blocked');
   assert.equal(run({[key]:value}).rowMap.get(id).state,'done');
  }
  assert.equal(run({xuewen_30474:0}).rowMap.get('632').opening.status,'candidate');
  assert.equal(run({xuewen_30474:1}).rowMap.get('632').state,'done');
  assert.equal(run({jlgtz_tiaozhan_dengji1:1,first_6337:0,gx_jilegu:7999}).rowMap.get('1820').opening.status,'blocked');
  assert.equal(run({jlgtz_tiaozhan_dengji1:1,first_6337:0,gx_jilegu:8000}).rowMap.get('1820').opening.status,'candidate');
 }
 console.log('PASS: original r63 dialogue, resource exchange, sequential study, treasure and reward boundaries');

 // Source-proven reuse of the same branch at teaching, recruitment and
 // final story. A closed branch without a phase flag is ambiguous.
 {
  const run=(flags={},Branch={},extra={})=>api.catalogModel({MainRole:{Level:100},globalVariable:flags,Branch,...extra},src);
  for(const v of [2,14,undefined]){
   const flags=v===undefined?{}:{avenge_lxz:v};
   const m=run(flags,{lxz_branch_wuzhe:{step:-1}});
   for(const id of ['547','549'])assert.equal(m.rowMap.get(id).state,'before');
   if(v===14){assert.equal(m.rowMap.get('546').state,'done');assert.equal(m.rowMap.get('545').state,'done');}
   if(v===2)assert.equal(m.rowMap.get('546').state,'active');
  }
  for(const step of [0,1,5,10,11]){
   const m=run({avenge_lxz:1},{lxz_branch_wuzhe:{step,hint:true}});
   assert.equal(m.rowMap.get('546').state,'active');assert.equal(m.rowMap.get('547').state,'before');assert.equal(m.rowMap.get('549').state,'before');
   assert.equal(m.rows.filter(r=>r.state==='active'&&['546','547','549','journal:lxz_branch_wuzhe'].includes(r.id)).length,1);
  }
  for(const step of [13,20,46]){
   const m=run({avenge_lxz:16},{lxz_branch_wuzhe:{step,hint:true}});
   assert.equal(m.rowMap.get('546').state,'done');assert.equal(m.rowMap.get('547').state,'active');assert.equal(m.rowMap.get('549').state,'before');
  }
  const waiting=run({avenge_lxz:20},{lxz_branch_wuzhe:{step:47,hint:true}});
  assert.equal(waiting.rowMap.get('547').state,'done');assert.equal(waiting.rowMap.get('549').state,'before');
  for(const step of [49,55,74,100,104]){
   const m=run({avenge_lxz:20},{lxz_branch_wuzhe:{step,hint:true}});
   assert.equal(m.rowMap.get('547').state,'done');assert.equal(m.rowMap.get('549').state,'active');
   assert.equal(m.rows.filter(r=>r.state==='active'&&['546','547','549','journal:lxz_branch_wuzhe'].includes(r.id)).length,1);
  }
  const terminal=run({avenge_lxz:99},{lxz_branch_wuzhe:{step:-1}});
  for(const id of ['545','546','547','549'])assert.equal(terminal.rowMap.get(id).state,'done');
  for(const step of [0,1,2,3,4]){
   const m=run({}, {'10027_add':{step,hint:true}});
   assert.equal(m.rowMap.get('540').state,'before');assert.equal(m.rowMap.get('541').state,'active');
   assert.ok(!m.rows.some(r=>r.id==='journal:10027_add'));
   const done=run({add_10027:2},{'10027_add':{step,hint:true}});
   assert.equal(done.rowMap.get('541').state,'done');assert.ok(!done.rows.some(r=>r.id==='journal:10027_add'));
  }
  assert.equal(run({gyd_snx:1}).rowMap.get('417').state,'active');
  assert.equal(run({'10012_finish':1}).rowMap.get('416').state,'done');
  assert.notEqual(run({'10012_finish':1,snx_talent:0}).rowMap.get('416').state,'done');
  for(const step of [12,13])assert.equal(run({}, {hua_ChengYuanFeng3:{step,hint:true}}).rowMap.get('421').state,'active');
  const letter=run({CYF_mark3:1},{hua_ChengYuanFeng3:{step:14,hint:true}});
  assert.equal(letter.rowMap.get('421').state,'done');assert.ok(letter.rows.some(r=>r.id==='journal:hua_ChengYuanFeng3'));
 }
 console.log('PASS: source companion recruitment, shared branch reopens, and final-story proof');

 // r65: source-backed chapter separation and abandonment.
 {
  const run=(key,step,hint=true,globalVariable={},extra={})=>api.catalogModel({MainRole:{Level:100,MenPai:3},Branch:{[key]:{step,hint}},globalVariable,...extra},src);
  const activeCount=(m,key,ids)=>m.rows.filter(r=>r.state==='active'&&(ids.includes(r.id)||r.id==='journal:'+key)).length;
  for(const [key,first,second,early,boundary,later,end] of [
   ['ywg_secback','403','405',8,9,11,23],
   ['cd_dmqj','1120','1122',37,38,44,121],
   ['partner_10053','563','564',28,29,30,86]
  ]){
   const a=run(key,early);assert.equal(a.rowMap.get(first).state,'active');assert.equal(a.rowMap.get(second).state,'before');assert.equal(activeCount(a,key,[first,second]),1);
   const b=run(key,boundary,false);assert.equal(b.rowMap.get(first).state,'done');assert.notEqual(b.rowMap.get(second).state,'done');
   for(const step of [later,end]){
    const m=run(key,step);assert.equal(m.rowMap.get(first).state,'done');assert.equal(m.rowMap.get(second).state,'active');assert.equal(activeCount(m,key,[first,second]),1);
   }
   const z=run(key,-1,false);assert.equal(z.rowMap.get(first).state,'done');assert.equal(z.rowMap.get(second).state,'done');
  }
  for(const step of [0,61,63,107,118,120,160]){
   const m=run('gyd_zx',step),id=step<62?'1035':step<108?'1041':'1044';
   assert.equal(m.rowMap.get(id).state,'active');assert.equal(activeCount(m,'gyd_zx',['1035','1041','1044']),1);
  }
  for(const step of [62,108,110]){
   const m=run('gyd_zx',step,step!==62);
   assert.equal(m.rowMap.get('1035').state,'done');
   assert.equal(m.rowMap.get('1041').state,step>=108?'done':'before');
   assert.equal(m.rowMap.get('1044').state,'before');
   assert.equal(activeCount(m,'gyd_zx',['1035','1041','1044']),step===62?0:1);
  }
  const paused=run('td_branch_wuming',-1,false,{step1_wuming_td:1,step_wuming_td:12,Class_Tiandao:6,in_MenPai:3,td_history:2});
  for(const id of ['1566','1567']){
   const r=paused.rowMap.get(id);assert.equal(r.state,'before');assert.equal(r.pausedQuest,true);assert.equal(r.opening.status,'candidate');assert.match(r.sourceStage.next,/재시작/);
  }
  const success=run('td_branch_wuming',-1,false,{td_history:4});assert.equal(success.rowMap.get('1567').state,'done');
  const contradiction=run('td_branch_wuming',-1,false,{step1_wuming_td:1,td_history:4});assert.equal(contradiction.rowMap.get('1567').terminalUnconfirmed,true);
  const live=run('td_branch_wuming',12,true);assert.equal(live.rowMap.get('1567').state,'active');assert.equal(activeCount(live,'td_branch_wuming',['1566','1567']),1);
  const early=run('hz_jhpz',31);assert.equal(early.rowMap.get('909').state,'before');assert.equal(early.rowMap.get('907').state,'active');
  const reunion=api.catalogModel({MainRole:{},Branch:{hz_jhpz:{step:-1},hz_jhpzle:{step:0,hint:false}},globalVariable:{jhpzyc:1}},src);
  assert.equal(reunion.rowMap.get('907').state,'done');assert.equal(reunion.rowMap.get('909').state,'before');assert.match(reunion.rowMap.get('909').evidence,/재회 개방/);
  const complete=api.catalogModel({MainRole:{},Branch:{hz_jhpz:{step:-1},hz_jhpzle:{step:-1}},globalVariable:{jhpzyc:1}},src);assert.equal(complete.rowMap.get('909').state,'done');
 }
 console.log('PASS: r65 source chapter ownership and Wuming abandonment/restart');

 // r66: duplicate catalogue entry, unchanged final step, and incomplete
 // global table cannot be used as proof of a successful Wuming trial.
 {
  const run=(step,hint)=>api.catalogModel({MainRole:{},Branch:{ts_xuelian:{step,hint}},globalVariable:{}},src);
  for(const step of [-2,-1,26,50,51,52,53]){
   const m=run(step,true);
   assert.equal(m.rowMap.get('737'),m.rowMap.get('1454'));
   assert.equal(m.rows.filter(r=>['737','1454'].includes(r.id)).length,1);
   assert.equal(m.rowMap.get('1454').type,11);
   assert.ok(m.rowMap.get('1454').parents.includes('736'));
   assert.equal(m.rowMap.get('1454').state,step===-1?'done':step>=0?'active':'before');
   assert.equal(m.rows.filter(r=>r.state==='active'&&['737','1454','journal:ts_xuelian'].includes(r.id)).length,step>=0?1:0);
  }
  assert.match(run(53,true).rowMap.get('1454').sourceStage.next,/완료값 -1/);
  const final=run(53,false).rowMap.get('1454');assert.equal(final.state,'before');assert.equal(final.terminalUnconfirmed,true);
  const unknown=api.catalogModel({MainRole:{},Branch:{td_branch_wuming:{step:-1}}},src);
  assert.equal(unknown.rowMap.get('1567').state,'before');assert.equal(unknown.rowMap.get('1567').terminalUnconfirmed,true);
  const explicit=api.catalogModel({MainRole:{},Branch:{td_branch_wuming:{step:-1}},globalVariable:{td_history:4}},src);
  assert.equal(explicit.rowMap.get('1567').state,'done');
  for(const hint of [true,1,'재회']){
   const m=api.catalogModel({MainRole:{},Branch:{hz_jhpz:{step:-1},hz_jhpzle:{step:0,hint}},globalVariable:{jhpzyc:1}},src);
   assert.equal(m.rowMap.get('909').state,'active');assert.ok(!m.rows.some(r=>r.id==='journal:hz_jhpzle'));
  }
 }
 console.log('PASS: r66 duplicate Tian Shan catalogue alias and unchanged terminal step');

 // r67: explicit original school exit markers are membership history,
 // not proof of any individual sect mission. Invalid dates stay unknown.
 {
  const run=(flags,Branch={},MenPai=0)=>api.catalogModel({MainRole:{MenPai},globalVariable:flags,Branch},src);
  for(const [id,key,child] of [
   ['1500','time_out_shaolin','1514'],['1550','time_out_tiandao','1559'],
   ['1600','time_out_lingyue','1616'],['1650','time_out_TaiYi','1664'],
   ['1700','time_out_canglang','1714'],['1750','time_out_jianwang','1763'],
   ['1800','time_out_jilegu','1814']
  ]){
   for(const t of ['1700000000',1700000000]){
    const m=run({[key]:t});const r=m.rowMap.get(id);
    assert.equal(r.state,'done');assert.equal(r.formerSect.source,'exit');
    assert.equal(r.formerSect.id,undefined);assert.notEqual(m.rowMap.get(child).state,'done');
   }
   for(const t of [0,-1,'',null,true,'not a date',999999999,4102444800])assert.notEqual(run({[key]:t}).rowMap.get(id).state,'done');
  }
  const base={time_out_canglang:'1700000000',cl_spearreborn:0,dragon_cl:99,unlock_ywf:2,Class_Canglang:4},closed={cl_branch_armor:{step:-1}};
  const former=run(base,closed,0).rowMap.get('1719');
  assert.equal(former.state,'before');assert.equal(former.cancelledQuest,true);assert.equal(former.terminalUnconfirmed,false);assert.equal(former.opening.status,'blocked');
  const rejoined=run(base,closed,5).rowMap.get('1719');
  assert.equal(rejoined.state,'before');assert.equal(rejoined.opening.status,'candidate');
  const acquired=run({...base,cl_spearreborn:99},closed,0).rowMap.get('1719');
  assert.equal(acquired.state,'done');assert.notEqual(acquired.cancelledQuest,true);
  assert.equal(run({cl_spearreborn:0},closed).rowMap.get('1719').terminalUnconfirmed,true);
 }
 console.log('PASS: original seven-school exit markers and incomplete armor reset');

 // r68: the source's companion overview and its directly linked personal
 // quest share an identical completion predicate. A single visible journal
 // must belong to the personal quest, not the recruitment overview.
 {
  const run=(key,step,hint=true,Roles=[])=>api.catalogModel({MainRole:{},Branch:{[key]:{step,hint}},Roles,globalVariable:{}},src);
  for(const [parent,child,key,role] of [
   ['400','401','nyz_LiuRuYi',10015],['430','431','partner_10031_one',10031],
   ['435','436','swz_yuerong',10029],['460','461','cd_wler',10042],
   ['465','466','lqz_hgls',10044],['475','476','dl_xpy',10046],
   ['485','486','cd_bainina',10028],['490','491','hz_xiaoshimei',10052],
   ['495','497','hz_taohua',10041],['500','502','partner_10050',10050],
   ['507','508','dxs_sty',10056],['510','511','qls_sgl',10039],
   ['512','513','dh_partner',10039],['515','516','partner_10037',10037],
   ['520','521','hz_10055_join',10055],['525','526','hb_tuobajun',10033],
   ['550','551','hz_partner_dxf4',10040],['555','556','emei_yxx',10057],
   ['560','561','cd_am',10059],['565','566','lqz_bjy',10060],
   ['570','571','taz_sxl',10062],['572','573','partner_10063_step1',10063]
  ]){
   const m=run(key,0),p=m.rowMap.get(parent),c=m.rowMap.get(child);
   assert.equal(p.state,'before',key+' overview');assert.equal(c.state,'active',key+' personal story');
   assert.equal(p.recruitmentStory,c.id);assert.equal(p.branchReview,true);
   assert.ok(!m.rows.some(r=>r.id==='journal:'+key));
   assert.equal(m.rows.filter(r=>r.state==='active').length,1);
   const owned=run(key,0,true,[{ID:role}]);assert.equal(owned.rowMap.get(parent).state,'done');assert.equal(owned.rowMap.get(child).state,'active');
   const done=run(key,-1,false);assert.equal(done.rowMap.get(parent).state,'done');assert.equal(done.rowMap.get(child).state,'done');
   const hidden=run(key,0,false);assert.notEqual(hidden.rowMap.get(parent).state,'active');assert.notEqual(hidden.rowMap.get(child).state,'active');
  }
 }
 console.log('PASS: original companion overview and personal story journal ownership');

 // r69: terminal branch and actual faction gate are separate source facts.
 {
  const run=(key,step,globalVariable={},hint=true)=>api.catalogModel({MainRole:{},Branch:{[key]:{step,hint}},globalVariable},src);
  for(const [key,story,faction,gate,stages] of [['dxs_lxhx','1411','1428','xsl_dzs_open',[0,1,35,37,38,100]],['xy_zx','1470','1471','beifen_xy',[1,226,227]]]){
   for(const step of stages){
    const m=run(key,step,{[gate]:0});
    assert.notEqual(m.rowMap.get(faction).state,'done');
    assert.equal(m.rows.filter(r=>r.state==='active'&&(r.id===story||r.id===faction||r.id==='journal:'+key)).length,1);
   }
   const closed=run(key,-1,{[gate]:0});
   assert.equal(closed.rowMap.get(story).state,'done');
   assert.equal(closed.rowMap.get(faction).state,'before');
   assert.equal(closed.rowMap.get(faction).faction.status,'below');
   for(const v of gate==='beifen_xy'?[1,2,3,4,5]:[1]){
    const m=run(key,-1,{[gate]:v});
    assert.equal(m.rowMap.get(faction).state,'done');assert.equal(m.rowMap.get(faction).faction.status,'open');
   }
  }
  const reopen=run('dxs_lxhx',-1,{xsl_dzs_open:0}).rowMap.get('1428');
  assert.equal(reopen.factionReopen,true);assert.notEqual(reopen.terminalUnconfirmed,true);assert.equal(reopen.opening.status,'candidate');
  const unknown=api.catalogModel({MainRole:{},Branch:{dxs_lxhx:{step:-1}}},src);
  assert.equal(unknown.rowMap.get('1428').state,'before');assert.equal(unknown.rowMap.get('1428').terminalUnconfirmed,true);
  for(const [key,steps] of [['cbs_jyzgf',[0,1,2,3]],['cbs_jyzgfb',[0,1,22,29,30,35,36,37,38,39]]]){
   for(const step of steps){
    const m=run(key,step,step>=35?{jyz_houxub99:1}:{});
    assert.equal(m.rowMap.get('1232').state,'before');assert.equal(m.rowMap.get('1234').state,'active',key+' '+step);
    assert.equal(m.rows.filter(r=>r.state==='active').length,1);
    assert.ok(!m.rows.some(r=>r.id==='journal:'+key));
   }
  }
  for(const [f,variant] of [[{},null],[{jyz_houxub:1},'1235'],[{jyz_houxub99:2},'1236'],[{jyz_houxub:1,jyz_houxub99:2},null]]){
   const r=run('cbs_jyzgfb',-1,f).rowMap.get('1234');assert.equal(r.state,'done');assert.equal(r.selectedVariant,variant);
  }
  assert.equal(run('cbs_jyzgf',-1).rowMap.get('1234').selectedVariant,'1234');
 }
 console.log('PASS: r69 Baishan choice boundaries and independent faction unlock proof');

 // r70: original Tian Shan NPC prerequisites, pre-acceptance stage and
 // independently proven sequel gate. The absence of an NPC is not proof.
 {
  const run=(step,flags={},extra={},hint=true)=>api.catalogModel({MainRole:{Level:100},Branch:{ts_xuelian:{step,hint}},globalVariable:flags,...extra},src);
  for(const step of [6,7,10,16,19,24,30,34,39,43,47,50,52]){
   const r=run(step).rowMap.get('1454');assert.equal(r.state,'active');assert.ok(r.sourceStage.next);assert.notEqual(r.sourceStage.next,'');
  }
  const start=(Level,flags={},Branch={})=>api.catalogModel({MainRole:{Level},globalVariable:flags,Branch},src).rowMap.get('1454');
  assert.equal(start(79).opening.status,'blocked');
  assert.equal(start(80).opening.status,'candidate');
  assert.equal(start(80,{ts_xuelian_open:1}).opening.status,'blocked');
  const wait=run(99,{ts_xuelian_open:1},{},false).rowMap.get('1454');
  assert.equal(wait.state,'before');assert.equal(wait.opening.status,'candidate');assert.match(wait.sourceStage.next,/미복귀/);
  const pos={'37306':{m:'ts',x:31,y:3}};
  const pending=run(53,{}, {SoloNpc:pos}).rowMap.get('1454');
  assert.equal(pending.state,'active');assert.equal(pending.terminalUnconfirmed,true);assert.match(pending.sourceStage.next,/31,3/);
  for(const SoloNpc of [undefined,{}, {'37306':{}},{'37306':{m:'ts',x:30,y:2}},{'37306':{m:'other',x:31,y:3}}]){
   const r=run(53,{}, {SoloNpc},false).rowMap.get('1454');assert.equal(r.state,'before');assert.equal(r.terminalUnconfirmed,true);
  }
  const sequel=(later,flag,SoloNpc)=>run(53,{sfj_heshang:flag},{Branch:{ts_xuelian:{step:53,hint:true},sfj_heishi:{step:later,hint:true}},SoloNpc});
  for(const later of [-1,0,20,61]){
   const m=sequel(later,1,{});assert.equal(m.rowMap.get('1454').state,'done');assert.equal(m.rowMap.get('1454').terminalUnconfirmed,false);
  }
  for(const later of [-2,62,9999])assert.notEqual(sequel(later,1,{}).rowMap.get('1454').state,'done');
  assert.notEqual(sequel(20,0,{}).rowMap.get('1454').state,'done');
  assert.notEqual(sequel(20,1,pos).rowMap.get('1454').state,'done');
  const f={lxz_heishi:2,sfj_heshang:0,ylg_book:1,sfj_cuicuiback:0},b={sfj_help:{step:-1},ts_xuelian:{step:-1},sfj_heishi:{step:-2},sfj_loulan:{step:-1}};
  const m=api.catalogModel({MainRole:{Level:100},Branch:b,globalVariable:f},src);
  assert.equal(m.rowMap.get('738').opening.status,'partial');
  assert.equal(api.catalogModel({MainRole:{Level:100},Branch:{...b,ts_xuelian:{step:53}},globalVariable:f},src).rowMap.get('738').opening.status,'blocked');
  assert.equal(api.catalogModel({MainRole:{Level:100},Branch:{...b,sfj_heishi:{step:-1}},globalVariable:f},src).rowMap.get('739').opening.status,'partial');
 }
 console.log('PASS: r70 Tian Shan stage guides, original opening gates and sequel proof');

 // r71: obsolete Tian Shan journal hints must not re-create a completed
 // or pre-acceptance quest as an independent active journal row.
 {
  const run=(step,hint,flags={},extra={})=>api.catalogModel({MainRole:{Level:100},Branch:{ts_xuelian:{step,hint}},globalVariable:flags,...extra},src);
  for(const hint of [true,1,'천산난행',false]){
   const m=run(99,hint,{ts_xuelian_open:1});
   assert.equal(m.rowMap.get('1454').state,'before');
   assert.equal(m.rowMap.get('1454').opening.status,'candidate');
   assert.ok(!m.rows.some(r=>r.id==='journal:ts_xuelian'));
   assert.equal(m.rows.filter(r=>r.state==='active').length,0);
   const later=run(53,hint,{sfj_heshang:1},{Branch:{ts_xuelian:{step:53,hint},sfj_heishi:{step:20,hint:true}}});
   assert.equal(later.rowMap.get('1454').state,'done');
   assert.equal(later.rowMap.get('738').state,'active');
   assert.equal(later.rows.filter(r=>r.state==='active').length,1);
   assert.ok(!later.rows.some(r=>r.id==='journal:ts_xuelian'));
   assert.equal(later.rowMap.get('1454').journalListed,false);
  }
  const pending=run(53,true,{}, {SoloNpc:{'37306':{m:'ts',x:31,y:3}}});
  assert.equal(pending.rowMap.get('1454').state,'active');
  assert.match(pending.rowMap.get('1454').evidence,/NPC 배치/);
  assert.equal(pending.rows.filter(r=>r.state==='active').length,1);
  const other=run(99,true,{ts_xuelian_open:0});
  assert.equal(other.rows.filter(r=>r.state==='active').length,1);
 }
 console.log('PASS: r71 source-specific stale journal suppression and retained pending evidence');

 // r72: exact source stage guides, terminal stage without explicit close,
 // and original final reward / subsequent dialogue marker.
 {
  const run=(Branch,globalVariable={},hint=true)=>api.catalogModel({MainRole:{Level:100},Branch:Object.fromEntries(Object.entries(Branch).map(([k,step])=>[k,{step,hint}])),globalVariable},src);
  for(const [id,key,steps] of [['738','sfj_heishi',[0,4,6,13,16,24,34,38,45,54,55,58,60]],['739','sfj_cuicuiend',[0,5,9,15,18,23,27,33,40,47,49,51,100]]]){
   for(const step of steps){
    const m=run({[key]:step}),r=m.rowMap.get(id);
    assert.equal(r.state,'active',key+' '+step);assert.ok(r.sourceStage?.next);assert.equal(m.rows.filter(x=>x.state==='active').length,1);
   }
  }
  const pending=run({sfj_heishi:61}).rowMap.get('738');assert.equal(pending.state,'active');assert.equal(pending.terminalUnconfirmed,true);
  assert.equal(run({sfj_heishi:61},{},false).rowMap.get('738').state,'before');
  for(const next of [-1,0,51,100,101]){
   const m=run({sfj_heishi:61,sfj_cuicuiend:next},{sfj_cuicuiback:1});
   assert.equal(m.rowMap.get('738').state,'done');assert.ok(!m.rows.some(r=>r.id==='journal:sfj_heishi'));assert.equal(m.rowMap.get('738').journalListed,false);
  }
  for(const next of [-2,52,102,999])assert.notEqual(run({sfj_heishi:61,sfj_cuicuiend:next},{sfj_cuicuiback:1}).rowMap.get('738').state,'done');
  assert.notEqual(run({sfj_heishi:61,sfj_cuicuiend:5},{}).rowMap.get('738').state,'done');
  for(const marker of [1,2])for(const step of [-1,51,null]){
   const b=step===null?{}:{sfj_cuicuiend:step},m=run(b,{'32200_cuicui':marker}),r=m.rowMap.get('739');
   assert.equal(r.state,'done');assert.equal(r.followupDialogue.state,marker===2?'done':step===-1?'available':step===51?'blocked':'unknown');assert.ok(!m.rows.some(r=>r.id==='journal:sfj_cuicuiend'));
  }
  for(const v of [0,3,99])assert.notEqual(run({sfj_cuicuiend:51},{'32200_cuicui':v}).rowMap.get('739').state,'done');
  const conflict=run({sfj_cuicuiend:10},{'32200_cuicui':1}).rowMap.get('739');assert.notEqual(conflict.state,'done');assert.equal(conflict.terminalUnconfirmed,true);
 }
 console.log('PASS: r72 original sequel stage guides and independent reward history');

 // r73: missing stages recovered by independent size candidates,
 // Korean story labels and source transition/event conditions.
 {
  const run=(key,step,globalVariable={},extra={})=>api.catalogModel({MainRole:{Level:100},Branch:{[key]:{step,hint:true}},globalVariable,...extra},src);
  for(const [id,key,steps] of [['738','sfj_heishi',[3,5,9,12,22,30,36,40,42,44,46,49,51,53]],['739','sfj_cuicuiend',[3,4,13,22,29,32,42,48]]]){
   for(const step of steps){const m=run(key,step),r=m.rowMap.get(id);assert.equal(r.state,'active');assert.ok(r.sourceStage?.next);assert.equal(m.rows.filter(x=>x.state==='active').length,1);}
  }
  assert.match(run('sfj_heishi',49).rowMap.get('738').sourceStage.next,/마니석/);
  assert.match(run('sfj_heishi',51).rowMap.get('738').sourceStage.next,/우물/);
  for(const n of [0,1,2,3,4])assert.match(run('sfj_heishi',22,{rescue_heishi:n,...Object.fromEntries([1,2,3,4].map(i=>['rescue_heishi'+i,i<=n?1:0]))}).rowMap.get('738').sourceStage.next,new RegExp(n+'/4'));
  for(const f of [0,1])for(const g of [0,1])for(const h of [0,1])assert.match(run('sfj_cuicui',15,{sfj_nuliying_fight1:f,sfj_nuliying_fight2:g,sfj_nuliying_fight3:h}).rowMap.get('journal:sfj_cuicui').sourceStage.next,new RegExp((f+g+h)+'/3'));
  assert.notEqual(run('sfj_cuicui',15,{sfj_nuliying_fight1:2}).rowMap.get('journal:sfj_cuicui').sourceStage.next,'수비대 1/3곳 승리 확인');
  for(const stage of [-2,-1,0,5]){
   const m=run('sfj_cuicuiend',-1,{'32200_cuicui':1},{Branch:{sfj_cuicuiend:{step:-1},sfj_loulan:{step:stage}}});
   assert.equal(m.rowMap.get('739').followupDialogue.state,stage<0?'available':'blocked');
  }
  const known=run('sfj_cuicuiend',-1,{'32200_cuicui':2},{Branch:{sfj_cuicuiend:{step:-1},sfj_loulan:{step:0}}});
  assert.equal(known.rowMap.get('739').followupDialogue.state,'done');
 }
 console.log('PASS: r73 additional source stage coverage, rescue/fight counters and exact optional dialogue gate');

 // r74 exact path matching and generic source branch end: same-size
 // records are no longer interchangeable. The simulator never executes
 // a story block, so remaining terminal step does not prove completion.
 {
  const run=(key,step,globalVariable={},hint=true)=>api.catalogModel({MainRole:{Level:100},Branch:{[key]:{step,hint}},globalVariable},src);
  for(const [step,re] of [[39,/묘실 기관/],[101,/십방집 서쪽/]]){
   const m=run('sfj_cuicuiend',step),r=m.rowMap.get('739');assert.equal(r.state,'active');assert.match(r.sourceStage.next,re);assert.equal(m.rows.filter(x=>x.state==='active').length,1);
  }
  for(const step of [9,20,23,28,36,37,38]){const r=run('ts_xuelian',step).rowMap.get('1454');assert.equal(r.state,'active');assert.ok(r.sourceStage?.next);}
  const flags={sfj_nuliying_fight1:1,sfj_nuliying_fight2:1,sfj_nuliying_fight3:1};
  assert.match(run('sfj_heishi',55,flags).rowMap.get('738').sourceStage.next,/석회동굴/);
  assert.match(run('sfj_cuicui',15,flags).rowMap.get('journal:sfj_cuicui').sourceStage.next,/3\/3/);
  for(const [key,step,id] of [['ts_xuelian',53,'1454'],['sfj_heishi',61,'738']]){
   const pending=run(key,step).rowMap.get(id);assert.equal(pending.state,'active');assert.equal(pending.terminalUnconfirmed,true);assert.match(pending.evidence,/자동 종료/);
   const hidden=run(key,step,{},false).rowMap.get(id);assert.equal(hidden.state,'before');
   assert.equal(run(key,-1).rowMap.get(id).state,'done');
  }
 }
 console.log('PASS: r74 exact path collision corrections and original automatic branch closure boundary');

 // r75 exact source guide coverage: valid entries excluding known
 // placeholder text. Numeric counters follow the original monitor gates,
 // not a guessed percentage from the chapter number.
 {
  const run=(key,step,globalVariable={},extra={})=>api.catalogModel({MainRole:{Level:100},Branch:{[key]:{step,hint:true}},globalVariable,...extra},src);
  for(const step of [...Array.from({length:36},(_,i)=>i),37,38,100]){
   const m=run('dxs_lxhx',step),r=m.rowMap.get('1411');
   assert.equal(r.state,'active');assert.ok(r.sourceStage?.next);assert.equal(m.rows.filter(x=>x.state==='active').length,1);
  }
  for(let step=1;step<=227;step++){
   const m=run('xy_zx',step),r=m.rowMap.get('1470');
   assert.equal(r.state,'active','xy '+step);assert.ok(r.sourceStage?.next,'xy guide '+step);assert.equal(m.rows.filter(x=>x.state==='active').length,1);
  }
  for(const step of [...Array.from({length:31},(_,i)=>i),35,36,37,38,39]){
   const m=run('cbs_jyzgfb',step),r=m.rowMap.get('1234');
   assert.equal(r.state,'active');assert.ok(r.sourceStage?.next);assert.equal(m.rows.filter(x=>x.state==='active').length,1);
  }
  for(const [step,key,max] of [[17,'xy_yg',4],[74,'xy_nd',3],[128,'xy_nuji',3],[130,'xy_xf_shumu',3],[205,'xy_205',3]]){
   for(let n=0;n<=max;n++)assert.match(run('xy_zx',step,{[key]:n}).rowMap.get('1470').sourceStage.next,new RegExp(n+'/'+max));
  }
  const items=run('xy_zx',183,{}, {Items:[{ID:3023,Num:100},{ID:3022,Num:55},{ID:3024,Num:1}]}).rowMap.get('1470');
  assert.match(items.sourceStage.next,/흑철 100\/100 · 적동 55\/100 · 설은 1\/50/);
  assert.match(run('xy_zx',187,{xy_bxd:30,xy_qf:2}).rowMap.get('1470').sourceStage.next,/전달 30\/30 완료 · 마르 전사 훈련 2\/2/);
  assert.match(run('xy_zx',187,{xy_bxd:0,xy_qf:1}).rowMap.get('1470').sourceStage.next,/전달 0\/30 미완료/);
 }
 console.log('PASS: r75 exact Baishan, Dazhao and Mar story stage guides and monitor conditions');

 // r76: exact path tables and previously unsupported signed/numeric
 // constructor constants were re-evaluated offline. Runtime checks use
 // the original individual NPC flags and exact delivery quantity.
 {
  const run=(key,step,globalVariable={},extra={})=>api.catalogModel({MainRole:{Level:100},Branch:{[key]:{step,hint:true}},globalVariable,...extra},src);
  assert.match(run('cbs_jyzgfb',15).rowMap.get('1234').sourceStage.next,/서신/);
  assert.match(run('xy_zx',4).rowMap.get('1470').sourceStage.next,/동충하초/);
  for(let mask=0;mask<16;mask++){
   const a=Array.from({length:4},(_,i)=>(mask>>i)&1),n=a.reduce((x,y)=>x+y,0);
   const flags=Object.fromEntries(a.map((v,i)=>['rescue_heishi'+(i+1),v]));
   const r=run('sfj_heishi',22,{...flags,rescue_heishi:4}).rowMap.get('738');
   assert.match(r.sourceStage.next,new RegExp(n+'/4명'));
   assert.equal(r.sourceStage.next.includes('불일치'),n!==4);
  }
  for(const mask of [0,1,2,3,4,5,6,7]){
   const a=[0,1,2].map(i=>(mask>>i)&1),n=a.reduce((x,y)=>x+y,0);
   const f=Object.fromEntries(a.map((v,i)=>['sfj_nuliying_fight'+(i+1),v]));
   assert.match(run('sfj_shamohuli',18,f).rowMap.get('journal:sfj_shamohuli').sourceStage.next,new RegExp(n+'/3곳'));
  }
  const b=run('xy_zx',187,{xy_bxd:0,xy_qf:1},{Items:[{ID:3048,Num:29}]}).rowMap.get('1470');
  assert.match(b.sourceStage.next,/가방 29\/30개/);
  for(const n of [1,2,29])assert.match(run('xy_zx',187,{xy_bxd:n,xy_qf:2}).rowMap.get('1470').sourceStage.next,/불일치/);
  assert.match(run('xy_zx',187,{xy_bxd:30,xy_qf:1}).rowMap.get('1470').sourceStage.next,/30\/30 완료/);
 }
 console.log('PASS: r76 verified NPC counters, 30-item handover and real placeholder-hint stages');

 // r77: exact-path Korean hints, not guessed dialogue or search steps.
 {
  const run=(key,step)=>api.catalogModel({MainRole:{Level:100},Branch:{[key]:{step,hint:true}},globalVariable:{}},src);
  for(const [id,key,step,re] of [
   ['738','sfj_heishi',8,/지하 도박장으로 이동/],
   ['738','sfj_heishi',10,/기회 노리기/],
   ['738','sfj_heishi',43,/양가죽 겉옷/],
   ['738','sfj_heishi',47,/길을 막은 장로/],
   ['738','sfj_heishi',58,/맨손 또는 삽/],
   ['739','sfj_cuicuiend',17,/암시장을 떠나 석굴/],
   ['739','sfj_cuicuiend',43,/왔던 길로 돌아가/]
  ]){
   const m=run(key,step),r=m.rowMap.get(id);
   assert.equal(r.state,'active',key+' '+step);
   assert.match(r.sourceStage.next,re);
   assert.equal(m.rows.filter(x=>x.state==='active').length,1);
  }
 }
 console.log('PASS: r77 exact original sequel directions');

 // r78: exact source stage labels and monitor progress. Do not infer
 // completion from a bag or a partially filled depot.
 {
  const run=(key,step,globalVariable={},extra={})=>api.catalogModel({MainRole:{Level:100},Branch:{[key]:{step,hint:true}},globalVariable,...extra},src);
  for(let step=0;step<=8;step++){
   const m=run('ywg_secback',step),r=m.rowMap.get('403');
   assert.equal(r.state,'active');assert.ok(r.sourceStage?.next);
  }
  for(let step=11;step<=23;step++){
   const m=run('ywg_secback',step),r=m.rowMap.get('405');
   assert.equal(r.state,'active');assert.ok(r.sourceStage?.next);
  }
  const items=[{ID:3052,Num:30},{ID:3051,Num:30}];
  const mk=(a,b)=>({EncryptDepots:{lxz_GongDeXiang:{Depots:[{ID:3052,Num:a,DepotCount:999},{ID:3051,Num:b,DepotCount:999}]}},Items:items});
  for(const n of [0,1,29,30,31]){
   const r=run('ywg_secback',13,{lxz_shujin:1},mk(n,29)).rowMap.get('405');
   assert.equal(r.state,'active');assert.match(r.sourceStage.next,new RegExp('영지 '+n+'/30 · 인삼 29/30'));
   assert.ok(!r.sourceStage.next.includes('발동 대기'));
  }
  assert.match(run('ywg_secback',13,{lxz_shujin:1},mk(30,30)).rowMap.get('405').sourceStage.next,/발동 대기/);
  assert.match(run('ywg_secback',13,{lxz_shujin:0},mk(30,30)).rowMap.get('405').sourceStage.next,/활성 상태 확인/);
  assert.match(run('ywg_secback',13,{}, {Items:items}).rowMap.get('405').sourceStage.next,/영지 미확인 · 인삼 미확인/);
  assert.match(run('ywg_secback',13,{}, {EncryptDepots:{lxz_GongDeXiang:{Depots:{}}}}).rowMap.get('405').sourceStage.next,/영지 0\/30 · 인삼 0\/30/);
  for(let n=0;n<=4;n++){
   assert.match(run('ywg_secback',22,{ywg_news:n}).rowMap.get('405').sourceStage.next,new RegExp(n+'/4'));
   assert.match(run('qjd_lyk',2,{qjd_lyk_nyz:n}).rowMap.get('1436').sourceStage.next,new RegExp(n+'/4'));
  }
  assert.match(run('qjd_lyk',2,{qjd_lyk_nyz:5}).rowMap.get('1436').sourceStage.next,/미확인/);
  assert.match(run('lxz_branch_wuzhe',42,{avenge_lxz:16},{Items:[{ID:3025,Num:59},{ID:2004,Num:20},{ID:2006,Num:19},{ID:6202,Num:30}]}).rowMap.get('547').sourceStage.next,/자금 59\/60 · 월광석 20\/20 · 얼음잠사 19\/20 · 음양화 30\/30/);
  for(const step of [13,16,17,18,19,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46]){
   const r=run('lxz_branch_wuzhe',step,{avenge_lxz:16}).rowMap.get('547');assert.equal(r.state,'active');assert.ok(r.sourceStage?.next);
  }
  for(const step of [49,50,51,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,90,100,103,104]){
   const r=run('lxz_branch_wuzhe',step,{avenge_lxz:20}).rowMap.get('549');assert.equal(r.state,'active');assert.ok(r.sourceStage?.next);
  }
 }
 console.log('PASS: r78 exact companion story stages, real depot and monitor counters');

 // r79: exact story stage guidance and >= monitor thresholds.
 {
  const run=(key,step,globalVariable={},extra={})=>api.catalogModel({MainRole:{Level:100},Branch:{[key]:{step,hint:true}},globalVariable,...extra},src);
  for(const step of [0,1,2,3,6,7,9,10,11,12,13,16,17,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,41,42,43,44,45,46,47,48,49,50,52,53,54,55,56,57,58,59,60,61]){
   const r=run('gyd_zx',step).rowMap.get('1035');assert.equal(r.state,'active','gyd first '+step);assert.ok(r.sourceStage?.next);
  }
  for(const step of Array.from({length:45},(_,i)=>i+63)){
   const r=run('gyd_zx',step).rowMap.get('1041');assert.equal(r.state,'active','gyd second '+step);assert.ok(r.sourceStage?.next);
  }
  for(const step of Array.from({length:43},(_,i)=>i+118)){
   const r=run('gyd_zx',step).rowMap.get('1044');assert.equal(r.state,'active','gyd third '+step);assert.ok(r.sourceStage?.next);
  }
  for(const step of [1,2,3,4,5,6,7,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,26,27,28,29,30,31,32,33,34,35]){
   const r=run('cd_dmqj',step).rowMap.get('1120');assert.equal(r.state,'active','cd first '+step);assert.ok(r.sourceStage?.next);
  }
  for(let step=44;step<=121;step++){
   const r=run('cd_dmqj',step).rowMap.get('1122');assert.equal(r.state,'active','cd second '+step);assert.ok(r.sourceStage?.next);
  }
  for(const [key,step,id,flag,target] of [
   ['gyd_zx',9,'1035','rsl_shumu',16],
   ['gyd_zx',31,'1035','fld_shumu',20],
   ['gyd_zx',101,'1041','lyd_shumu',25],
   ['cd_dmqj',65,'1122','dmhx_xs',3],
   ['cd_dmqj',95,'1122','dmhx_ls',5],
   ['cd_dmqj',97,'1122','dmhx_xs2',3],
   ['cd_dmqj',111,'1122','dmhx_sm',120]
  ]){
   for(const n of [0,target-1,target,target+1]){
    const r=run(key,step,{[flag]:n}).rowMap.get(id);
    assert.equal(r.state,'active');
    assert.match(r.sourceStage.next,new RegExp(n+'/'+target));
   }
   assert.match(run(key,step,{[flag]:-1}).rowMap.get(id).sourceStage.next,/미확인/);
  }
  assert.match(run('gyd_zx',97,{gyd_gn:2,gyd_shuilei:5}).rowMap.get('1041').sourceStage.next,/활 검사 2\/3곳 · 수뢰 설치 5\/5개/);
  assert.match(run('cd_dmqj',61,{}, {Items:[{ID:3068,Num:10},{ID:3047,Num:19},{ID:6613,Num:4},{ID:2266,Num:20}]}).rowMap.get('1122').sourceStage.next,/사담 10\/10 · 황정 19\/20 · 홍경천 4\/5 · 용규 20\/20/);
  assert.match(run('cd_dmqj',61).rowMap.get('1122').sourceStage.next,/사담 미확인/);
 }
 console.log('PASS: r79 exact Guiyun/Tangma story stages and original monitor counters');

 // r81: persistent reward history survives story replay and must not
 // be confused with a main-route forced branch close.
 {
  const run=(Branch,globalVariable)=>api.catalogModel({MainRole:{Level:100},Branch,globalVariable},src);
  for(const flag of [{},{wsc_wuguan_ed1:0,wsc_wuguan_ed2:0},{wsc_wuguan_ed1:'invalid',wsc_wuguan_ed2:'invalid'}]){
   const r=run({wsc_stbran02:{step:-1}},flag).rowMap.get('2721');
   assert.equal(r.state,'done');assert.equal(r.selectedVariant,null);
   assert.match(r.evidence,/세부 선택/);
  }
  for(const [id,key,flag,last] of [
   ['2724','wsc_stbran03','get_reward_stbran03',4],
   ['2726','wsc_stbran12','get_reward_stbran12',2]
  ]){
   for(const value of [1,2]){
    for(let step=0;step<=last;step++){
     const m=run({[key]:{step,hint:true}},{[flag]:value});
     const r=m.rowMap.get(id);
     assert.equal(r.state,'done');assert.match(r.sourceStage.label,/최초 보상 수령/);
     assert.match(r.sourceStage.next,/회상 진행/);
     assert.ok(!m.rows.some(x=>x.id==='journal:'+key));
    }
    assert.equal(run({}, {[flag]:value}).rowMap.get(id).state,'done');
   }
   for(const bad of [0,-1,1.5,'invalid',null]){
    const r=run({[key]:{step:1,hint:true}},{[flag]:bad}).rowMap.get(id);
    assert.notEqual(r.state,'done');assert.ok(!r.completionOverride);
   }
   const closed=run({[key]:{step:-1}},{}).rowMap.get(id);
   assert.equal(closed.state,'done');
   if(id==='2724')assert.match(closed.sourceStage.next,/보상 지급 기록 없음/);
   else assert.match(closed.sourceStage.next,/이력 복구/);
   const clean=run({[key]:{step:0,hint:true}},{}).rowMap.get(id);
   assert.equal(clean.state,'active');assert.ok(clean.sourceStage?.next);
  }
  for(let step=0;step<=6;step++){
   const r=run({wsc_stbran09:{step,hint:true}},{}).rowMap.get('2725');
   assert.equal(r.state,'active');assert.ok(r.sourceStage?.next);
  }
  // A distinct new mission remains active while historical rewards are
  // represented by a completed catalogue row.
  const m=run({wsc_stbran03:{step:2,hint:true},wsc_stbran12:{step:1,hint:true}},{get_reward_stbran03:1});
  assert.equal(m.rowMap.get('2724').state,'done');
  assert.equal(m.rowMap.get('2726').state,'active');
 }
 console.log('PASS: r81 Wushuang source reward history, forced closure, replay and independent stage guidance');

 // r82: exact source clue predicates, count boundaries and timer stages.
 {
  const run=(key,step,globalVariable={})=>api.catalogModel({MainRole:{Level:100},Branch:{[key]:{step,hint:true}},globalVariable},src);
  const stage=(key,step,id,flags={})=>{
   const m=run(key,step,flags);
   const r=m.rows.find(x=>x.id===id&&x.state==='active')||m.rows.find(x=>x.id==='journal:'+key);
   assert.ok(r,'active '+key+' '+step);
   assert.ok(r.sourceStage?.next,'source stage '+key+' '+step);
   return r;
  };
  for(const [key,id,steps] of [
   ['gyq_hx','88',[2,3,4,7,8,9,10,11,12,13,14,16,17]],
   ['qls_tlz','1361',[0,1,2,3,4,94,95,96,97,98,99]],
   ['gs_ybzs','951',[0,1,2,3,4,5,6,7,9,12,13,14,15,16,17,18,19,20]],
   ['hj_wxjs','776',[2,3,4,5,6,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25]],
   ['cd_xmjs','1124',[...Array.from({length:49},(_,i)=>i),50,60,61,62,63,100,140,141,142,143]]
  ]){
   for(const step of steps)stage(key,step,id);
  }
  for(const n of [0,19,20,21]){
   assert.match(stage('gyq_hx',10,'88',{gyq_sm:n}).sourceStage.next,new RegExp(n+'/20'));
  }
  assert.match(stage('gyq_hx',10,'88',{gyq_sm:-1}).sourceStage.next,/미확인/);
  for(const key of ['hj_zd','hj_book']){
   assert.match(stage('hj_wxjs',4,'776',{[key]:1}).sourceStage.next,/1\/2건/);
  }
  assert.match(stage('hj_wxjs',4,'776',{hj_zd:1,hj_book:1}).sourceStage.next,/2\/2건/);
  assert.match(stage('hj_wxjs',4,'776',{hj_zd:2,hj_book:1}).sourceStage.next,/1\/2건 · 일부 기록 미확인/);
  for(const n of [0,1,2])assert.match(stage('hj_wxjs',12,'776',{hj_cure:n}).sourceStage.next,new RegExp(n+'/2명'));
  assert.match(stage('hj_wxjs',12,'776',{hj_cure:3}).sourceStage.next,/미확인/);
  for(const [step,keys] of [
   [27,['xmjs_sword','xmjs_shelf1','xmjs_shelf2','xmjs_bed']],
   [36,['xmjs_sj','xmjs_zb','xmjs_jxsz1','xmjs_jxsz2','xmjs_hj']]
  ]){
   for(let mask=0;mask<1<<keys.length;mask++){
    const vals=Object.fromEntries(keys.map((k,i)=>[k,(mask>>i)&1]));
    const n=Object.values(vals).reduce((a,b)=>a+b,0);
    assert.match(stage('cd_xmjs',step,'1124',vals).sourceStage.next,new RegExp(n+'/'+keys.length+'건'));
   }
   assert.match(stage('cd_xmjs',step,'1124',{[keys[0]]:2}).sourceStage.next,/미확인/);
  }
  assert.match(stage('qls_tlz',94,'1361').sourceStage.next,/사망 · 종료 처리 대기/);
  for(const step of [96,98])assert.match(stage('qls_tlz',step,'1361').sourceStage.next,/후속 단계 이동 대기/);
  assert.match(stage('cd_xmjs',48,'1124').sourceStage.next,/보상 우편/);
 }
 console.log('PASS: r82 exact clue monitors, additional original quest stages and timer boundaries');

 // r83: the source catalogue names a terminal file, not a save key.
 // Multiple statue trials can close/reopen cl_drop before final unlock.
 {
  const run=(Branch,globalVariable={})=>api.catalogModel({MainRole:{Level:100,MenPai:5},Branch,globalVariable},src);
  for(let step=0;step<=13;step++){
   const m=run({cl_drop:{step,hint:true}}),r=m.rowMap.get('1715');
   assert.equal(r.state,'active','cl_drop '+step);
   assert.equal(r.conditions[0].key,'cl_drop');
   assert.equal(r.conditions[0].sourceKey,'cl_drop_13');
   assert.equal(r.conditions[0].actual,step);
   assert.ok(r.sourceStage?.next);
   assert.ok(!m.rows.some(x=>x.id==='journal:cl_drop'));
  }
  for(const flags of [{},{'6710_max':2,'6711_max':2},{'6712_max':1},{'6712_max':99},{rec_6_cl:1}]){
   const r=run({cl_drop:{step:-1}},flags).rowMap.get('1715');
   assert.equal(r.state,'before');assert.equal(r.terminalUnconfirmed,true);
  }
  for(const flags of [{'6712_max':2},{rec_6_cl:2}]){
   const r=run({cl_drop:{step:-1}},flags).rowMap.get('1715');
   assert.equal(r.state,'done');assert.equal(r.conditions[0].match,true);
   assert.ok(!r.terminalUnconfirmed);
   const absent=run({},flags).rowMap.get('1715');
   assert.equal(absent.state,'before');assert.equal(absent.branchReview,true);
   const pending=run({cl_drop:{step:13,hint:true}},flags).rowMap.get('1715');
   assert.equal(pending.state,'active');
  }
  const aliases=run({cl_drop_13:{step:-1}},{}).rowMap.get('1715');
  assert.equal(aliases.state,'before');
  const districts=['gs','taz','nl','nyz','dxs','qc','qz','hua','swz','fmz'];
  const d=run({cl_drop:{step:4,hint:true}},Object.fromEntries(districts.map((x,i)=>[x+'_clcount',i===0?49:50]))).rowMap.get('1715');
  assert.match(d.sourceStage.next,/고소 49\/50/);assert.match(d.sourceStage.next,/봉명집 50\/50/);
  const schools=['nyz','ly','swz','gs','fmz','yz'];
  const g=run({cl_drop:{step:7,hint:true}},Object.fromEntries(schools.map((x,i)=>['challenge_'+x,i===0?0:1]))).rowMap.get('1715');
  assert.match(g.sourceStage.next,/진천무관 0\/1/);assert.match(g.sourceStage.next,/천괴무관 1\/1/);
 }
 console.log('PASS: r83 Canglang real branch key, final unlock and statue trial monitors');

 // r84: independently verify the in-game review predicate, not the
 // enhanced analysis engine's recovered history. Catalogue completion
 // and live journal visibility must remain independent.
 {
  const run=(Branch={},globalVariable={},Task={id:1101000},Items=[],extra={})=>api.gameCatalogueModel({MainRole:{Level:100},Branch,globalVariable,Task,Items,...extra},src);
  assert.equal(run().rowMap.get('1').finished,false);
  assert.equal(run({}, {},{id:1101010}).rowMap.get('1').finished,true);
  assert.equal(run({}, {},{id:9999999}).rowMap.get('1').finished,true);
  const unresolved=run({}, {fmz_Taiqing:1,branch_swz_yaojiu:2,yz_shizhen:7,qjd_deep_finished:1},{id:9999999},[],{EncryptDepots:{fmz_taiqingdan:{Depots:{}}}});
  for(const id of ['707','711','1200','1176'])assert.equal(unresolved.rowMap.get(id).finished,false);
  const done=run({td_blademaster:{step:-1}}, {fmz_Taiqing:99,branch_swz_yaojiu:100,yz_shizhen:8,qjd_deep_yunxing:1},{id:9999999});
  for(const id of ['707','711','1200','1176','1565'])assert.equal(done.rowMap.get(id).finished,true);
  assert.equal(run({}, {yz_shizhen:'8'}).rowMap.get('1200').finished,false);
  assert.equal(run({}, {dxs_maze_enter:5,dxs_qjmaze_reward1:2}).rowMap.get('1435').finished,true);
  assert.equal(run({}, {dxs_maze_enter:5,dxs_qjmaze_reward1:1}).rowMap.get('1435').finished,false);
  assert.equal(run({cl_drop:{step:-1}}, {'6712_max':2}).rowMap.get('1715').finished,false);
  assert.equal(run({cl_drop_13:{step:-1}}).rowMap.get('1715').finished,true);
  const live=run({td_blademaster:{step:4,hint:true},cl_drop:{step:2,hint:false},taz_SunXie:{step:-1,hint:true}});
  assert.equal(live.rowMap.get('1565').state,'before');
  assert.equal(live.rowMap.get('6').state,'done');
  assert.equal(live.rowMap.get('game:branch:td_blademaster').state,'active');
  const exchange=live.rowMap.get('game:branch:td_blademaster');
  assert.equal(exchange.name,'천도문 비기 교환');
  assert.match(exchange.sourceStage.label,/이야기 종료/);
  assert.match(live.rowMap.get('1565').sourceNote,/이야기 종료/);
  for(const step of [0,1,2,3,5]){
   const j=run({td_blademaster:{step,hint:true}}).rowMap.get('game:branch:td_blademaster');
   assert.notEqual(j.name,'천도문 비기 교환');
  }
  assert.ok(!run({td_blademaster:{step:4,hint:false}}).rowMap.has('game:branch:td_blademaster'));
  const titleStart=html.indexOf('function questUnifiedTitle('),titleEnd=html.indexOf('function questUnifiedDetail(',titleStart);
  const title=new Function(html.slice(titleStart,titleEnd)+'return questUnifiedTitle;')();
  assert.equal(title(exchange,live),'천도문 비기 교환');

  assert.equal(live.rowMap.has('game:branch:cl_drop'),false);
  assert.equal(live.rowMap.has('game:branch:taz_SunXie'),false);
  const itemModel=(Items,other={})=>api.gameCatalogueModel({MainRole:{},Branch:{},globalVariable:{},Task:{id:1},Items,...other},{
   '1':{id:1,type:4,name:'가방 테스트',finish_req:[4,99,'>=',3],num_branch:1},
   '2':{id:2,type:4,name:'기본값 테스트',finish_req:[3,'missing','==',0],num_branch:1},
   '3':{id:3,type:99,name:'분기 기본값 테스트',finish_req:[2,'missing','==',-2],num_branch:1},
   '4':{id:4,type:4,name:'복합 조건',finish_req:[[4,99,'>=',3],[3,'ready','==',1]],num_branch:1},
   '5':{id:5,type:4,name:'독립 조건 없음',num_branch:0}
  });
  assert.equal(itemModel([{ID:99,Num:1},{ID:99,Num:2}]).rowMap.get('1').state,'done');
  assert.equal(itemModel([], {EncryptDepots:{a:{Depots:{b:{ID:99,Num:3}}}}}).rowMap.get('1').state,'before');
  assert.equal(itemModel(undefined).rowMap.get('1').conditions[0].match,null);
  assert.equal(itemModel([]).rowMap.get('2').state,'done');
  assert.equal(itemModel([]).rowMap.get('3').state,'done');
  assert.equal(itemModel([{ID:99,Num:3}],{globalVariable:{ready:1}}).rowMap.get('4').state,'done');
  assert.ok(!itemModel([]).rows.some(x=>x.id==='5'));
  for(const DBVersion of [undefined,60014,60066,60068,99999]){
   const m=run({}, {branch_swz_yaojiu:100,yz_shizhen:7},{id:9999999},[],{DBVersion});
   assert.equal(m.rowMap.get('711').state,'done');assert.equal(m.rowMap.get('1200').state,'before');
  }
  assert.doesNotMatch(html,/\bquestMode\b|data-quest-mode/);
  assert.match(html,/const m=getQuestModel\(\)/);
  assert.match(html,/const model=api\.gameCatalogueModel\(save,original\)/);
  assert.match(html,/questModelMemo\?\.save===save/);
  assert.match(html,/api\.gameCatalogueModel\(save,original\)/);
  assert.match(html,/도감 미완료/);
 }
 console.log('PASS: r84 original game catalogue predicates, journal separation, bag-only counts and default catalogue view');

 // r86: source restoration supplies explanations, never changes the
 // in-game catalogue predicate or duplicates the catalogue rows.
 {
  const run=(Branch={},globalVariable={},extra={})=>api.gameCatalogueModel({MainRole:{Level:100},Task:{id:9999999},Branch,globalVariable,Items:[],...extra},src);
  const m=run({cl_drop:{step:-1},td_blademaster:{step:4,hint:true},ywg_secback:{step:13,hint:true}}, {fmz_Taiqing:1,branch_swz_yaojiu:2,yz_shizhen:7,'6712_max':2}, {EncryptDepots:{fmz_taiqingdan:{Depots:{}},lxz_GongDeXiang:{Depots:[{ID:3052,Num:10},{ID:3051,Num:20}]}}});
  for(const id of ['707','711','1200','1715','1565']){
   const r=m.rowMap.get(id);
   assert.equal(r.state,'before');
   assert.equal(r.finished,false);
   assert.ok(!r.completionOverride);
   assert.ok(r.sourceStage?.label,id+' restored stage');
  }
  assert.match(m.rowMap.get('707').sourceNote,/연단로/);
  assert.match(m.rowMap.get('711').opening.text,/사담약주 전달/);
  assert.match(m.rowMap.get('1200').opening.text,/문황경 초본 전달/);
  assert.equal(m.rowMap.get('1715').conditions[0].key,'cl_drop_13');
  const y=m.rowMap.get('game:branch:ywg_secback');
  assert.equal(y.state,'active');
  assert.match(y.sourceStage.next,/영지 10\/30 · 인삼 20\/30/);
  const initial=run();
  assert.ok(initial.rowMap.get('956').opening?.text);
  const grant=run({hz_lft:{step:-1}}).rowMap.get('912');
  assert.ok(grant.sourceGrants.some(g=>g.id===2636&&g.state==='granted'));
  for(const r of m.allRows)assert.equal(r.finished,r.conditions.length>0&&r.conditions.every(c=>c.match===true));
  assert.equal(m.rows.length,new Set(m.rows.map(r=>r.id)).size);
  assert.doesNotMatch(html,/data-quest-mode/);
  assert.match(html,/원본 실행 기록 참고/);
  assert.match(html,/원본 추가 보상/);
 }
 console.log('PASS: r86 restored source instructions and reward evidence without changing original catalogue completion');


 // r94: three map-entry trigger branches, exact stage labels and bag-only
 // resource conditions. A sufficient bag does not close a saved branch.
 {
  const run=(Branch,Items,flags={},extra={})=>api.gameCatalogueModel({MainRole:{Level:100},Task:{id:9999999},Branch,globalVariable:flags,...(Items===undefined?{}:{Items}),...extra},src);
  const stages={gs_ghost:[1,2,3,4,5,6],wyc_Bridge:[0,1,2,3],ly_liuruyi_zhaomu:[1,2,3]};
  for(const [key,steps] of Object.entries(stages))for(const step of steps){
   const row=run({[key]:{step,hint:true}},[]).rowMap.get('game:branch:'+key);
   assert.equal(row.state,'active');assert.ok(row.sourceStage?.next,key+' '+step);
  }
  for(const [id,key,item,step,required,label] of [[600,'wyc_Bridge',3012,1,6,'소나무'],[947,'gs_ghost',3729,3,30,'종이돈']]){
   for(const n of [undefined,0,required-1,required,required+3]){
    const Items=n===undefined?undefined:n?[{ID:item,Num:n}]:[];
    const m=run({[key]:{step,hint:true}},Items,{}, {EncryptDepots:{box:{Depots:[{ID:item,Num:100}]}}});
    const row=m.rowMap.get('game:branch:'+key),cat=m.rowMap.get(String(id));
    assert.equal(row.state,'active');assert.equal(cat.finished,false);
    assert.ok(row.sourceStage.next.includes(n===undefined?label+' 가방 수량 미확인':label+' '+n+'/'+required+'개'));
   }
   const closed=run({[key]:{step:-1,hint:true}},[]);assert.equal(closed.rowMap.get(String(id)).finished,true);assert.ok(!closed.rowMap.has('game:branch:'+key));
  }
  for(const key of ['gs_ghost','ly_liuruyi_zhaomu'])assert.ok(!run({[key]:{step:0,hint:false}},[]).rowMap.has('game:branch:'+key));
 }
 console.log('PASS: r94 thirteen original stage guides, ten bag boundaries, closure and hidden journal separation');

 // Verify the indexed counter against the former per-ID scanning rules.
 // Each counter owns one input only; invalid quantity is per ID, invalid
 // identifier invalidates the whole bag. No imported player records.
 {
  const code=fs.readFileSync('engine/quest-branch.js','utf8');
  const core=code.slice(code.indexOf('const own='),code.indexOf('function titleText('));
  const {make,scalar}=new Function(core+'return {make:createBagCounter,scalar:bagScalar};')();
  function scan(items,id,strict){
   const key=strict?scalar(id):id;
   if(items===null||typeof items!=='object'||strict&&(!Number.isSafeInteger(key)||key<=0))return null;
   let total=0;
   for(const item of Object.values(items)){
    const k=scalar(item?.ID??item?.id);
    if(k===null||strict&&(!Number.isSafeInteger(k)||k<=0))return null;
    if(k!==key)continue;
    const n=scalar(item?.Num??item?.num);
    if(!Number.isSafeInteger(n)||n<0||!Number.isSafeInteger(total+n))return null;
    total+=n;
   }
   return total;
  }
  const cases=[[{ID:true,Num:1}],[{ID:1,Num:true}],[{ID:1,Num:{Value:false}},{ID:2,Num:3}],undefined,null,[],{},[{ID:1,Num:0},{ID:1,Num:3}],{a:{ID:'1',Num:{Value:2}},b:{id:2,num:-1}},[{ID:1,Num:Number.MAX_SAFE_INTEGER},{ID:1,Num:1},{ID:2,Num:5}],[{ID:1,Num:3},{ID:null,Num:1}],[{ID:0,Num:2},{ID:-1,Num:1},{ID:1.5,Num:2}]];
  let checked=0;
  for(const items of cases)for(const strict of [true,false]){
   const count=make(items,strict);
   for(const id of [-1,0,1,1.5,2,9]){assert.equal(count(id),scan(items,id,strict));checked++;}
  }
  let reads=0;
  const bag=Array.from({length:1500},(_,i)=>({get ID(){reads++;return 1000+i%600},Num:i%20}));
  const count=make(bag,true);
  const targets=Array.from({length:600},(_,i)=>1000+i);
  const expected=targets.map(id=>scan(bag,id,true));const scanReads=reads;reads=0;
  assert.deepEqual(targets.map(count),expected);
  assert.equal(reads,1500);assert.equal(scanReads,900000);
  const fresh=make([{ID:1000,Num:7}],true);assert.equal(fresh(1000),7);assert.equal(fresh(1001),0);
  console.log('PASS: quest bag counter '+checked+' parity cases; '+scanReads+' -> '+reads+' ID reads for 600 lookups on 1500 generated entries');
 }


 // Repeated imports must not retain another save's completion or journal state.
 // Exercise all independent combinations of the five reported residual quests,
 // including supported nested import envelopes, without account-specific fixtures.
 {
  const ids=['707','711','1200','1176','1565'];
  const make=mask=>({MainRole:{Level:100},Task:{id:9999999},Branch:{td_blademaster:{step:mask&16?-1:4,hint:true}},globalVariable:{fmz_Taiqing:mask&1?99:1,branch_swz_yaojiu:mask&2?100:2,yz_shizhen:mask&4?8:7,qjd_deep_yunxing:mask&8?1:0},Items:[]});
  const sourceBefore=JSON.stringify(src);
  let checks=0,first;
  for(const mask of [...Array.from({length:32},(_,i)=>i),31,0,31]){
   const raw=make(mask),before=JSON.stringify(raw);
   for(const input of [raw,{data:raw},[{data:raw}]]){
    const m=api.gameCatalogueModel(input,src);
    for(let i=0;i<ids.length;i++){
     assert.equal(m.rowMap.get(ids[i]).finished,Boolean(mask&(1<<i)),mask+' '+ids[i]);
     checks++;
    }
    assert.equal(m.rowMap.has('game:branch:td_blademaster'),!(mask&16));
    if(!(mask&16))assert.equal(m.rowMap.get('game:branch:td_blademaster').name,'천도문 비기 교환');
    if(mask===0&&!first)first=m;
    assert.equal(first.rowMap.get('1565').finished,false,'prior model remains unchanged');
   }
   assert.equal(JSON.stringify(raw),before,'save unchanged');
  }
  assert.equal(JSON.stringify(src),sourceBefore,'source unchanged');
  assert.equal(checks,525);
 }
 console.log('PASS: 525 independent completion checks across 105 import models; journal, source and prior model isolation');

{
 const source={1:{id:1,type:2,name:'합성 임무',finish_req:[[2,'synthetic_branch','>=',3]]},2:{id:2,type:2,name:'합성 완료',finish_req:[[2,'synthetic_branch','==',-1]]}};
 for(const step of [3,4,-1,2,3.5,Infinity,Number.MAX_SAFE_INTEGER+1,null,false,'3']){
  const m=api.gameCatalogueModel({MainRole:{},Task:{id:9999999},Branch:{synthetic_branch:{step,hint:true}},globalVariable:{},Items:[]},source);
  const valid=typeof step==='number'&&Number.isSafeInteger(step);
  assert.equal(m.rowMap.get('1').finished,valid&&step>=3);
  assert.equal(m.rowMap.get('2').finished,valid&&step===-1);
  if(!Number.isSafeInteger(Number(step)))assert.equal(m.rowMap.has('game:branch:synthetic_branch'),false);
 }
 console.log('PASS malformed branch steps cannot invent completion or an active journal record');
}

{
 const base={MainRole:{Level:100},Task:{id:9999999},Branch:{td_blademaster:{step:4,hint:false}},globalVariable:{fmz_Taiqing:1,branch_swz_yaojiu:2,yz_shizhen:7,qjd_deep_finished:1},Items:[],EncryptDepots:{fmz_taiqingdan:{Depots:{}}}};
 const m=api.gameCatalogueModel(base,src);
 for(const id of ['707','1176','1565']){
  const row=m.rowMap.get(id);assert.equal(row.sourceConfirmed,true);assert.equal(row.state,'before');assert.equal(row.finished,false);
  assert.match(row.evidence,/도감 완료값 미충족 · 원본 실행 완료 확인/);assert.ok(row.sourceNote);
 }
 for(const id of ['711','1200']){const row=m.rowMap.get(id);assert.equal(row.sourceConfirmed,undefined);assert.equal(row.finished,false);}
 assert.equal(m.rowMap.has('game:branch:td_blademaster'),false);
 const unknown=api.gameCatalogueModel({...base,globalVariable:{...base.globalVariable,qjd_deep_yunxing:0},EncryptDepots:{},Branch:{td_blademaster:{step:3,hint:false}}},src);
 for(const id of ['707','1176','1565'])assert.equal(unknown.rowMap.get(id).sourceConfirmed,undefined);
 console.log('PASS original execution completion label distinct from raw catalogue count and unresolved handover records');
}

{
 // Main story identifiers are integer keys. Keep the original sentinel semantics.
 for(const id of [null,undefined,'1101010',true,NaN,Infinity,-1,1101010.5,Number.MAX_SAFE_INTEGER+1,0,1101000,1101010,9999999]){
  const m=api.gameCatalogueModel({MainRole:{},Task:{id},Branch:{},globalVariable:{},Items:[]},src);
  const valid=Number.isSafeInteger(id)&&id>=0;
  assert.equal(m.rowMap.has('game:main'),valid&&id>0&&id!==9999999);
  assert.equal(m.rowMap.get('1').finished,valid&&id>=1101010);
 }
 for(const n of [1101010.5,Number.MAX_SAFE_INTEGER+1,-1,NaN]){
  const m=api.catalogModel({MainRole:{},Task:{id:n},Branch:{},globalVariable:{gt_task_num:n},Items:[]},src);
  assert.equal(m.marker,null);assert.notEqual(m.rowMap.get('1').state,'done');
 }
 console.log('PASS malformed main story identifiers cannot invent completion or a live main quest');
}

{
 const source={1:{id:1,type:4,name:'합성 명시값',finish_req:[3,'yes','==',1]},2:{id:2,type:4,name:'합성 기본값',finish_req:[3,'missing','==',0]}};
 for(const row of [null,{},[],{Key:''},{Key:' '},{Key:true},{Key:{x:1}},{Key:1.5}]){
  for(const model of ['gameCatalogueModel','catalogModel']){
   const m=api[model]({MainRole:{},Branch:{},globalVariable:[{Key:'yes',Value:1},row],Items:[]},source);
   assert.equal(m.rowMap.get('1').state,'done');
   assert.equal(m.rowMap.get('2').conditions[0].match,null);
   assert.notEqual(m.rowMap.get('2').state,'done');
  }
 }
 for(const flags of [[],[{Key:'other',Value:0}],[{Key:123,Value:1}],{}])for(const model of ['gameCatalogueModel','catalogModel']){
  const m=api[model]({MainRole:{},Branch:{},globalVariable:flags,Items:[]},source);
  assert.equal(m.rowMap.get('2').state,'done');
 }
 console.log('PASS explicit quest flags remain valid and unknown missing flags cannot invent completion');
}

{
 const source={1:{id:1,type:4,name:'합성 수량',finish_req:[4,2741,'>=',1]}};
 for(const model of ['catalogModel','gameCatalogueModel'])for(const Num of [true,false,{Value:true},{Value:false}]){
  const m=api[model]({MainRole:{},Branch:{},globalVariable:{},Items:[{ID:2741,Num}]},source);
  assert.equal(m.rowMap.get('1').conditions[0].match,null);assert.notEqual(m.rowMap.get('1').state,'done');
 }
 console.log('PASS boolean bag quantities cannot invent quest completion');
}

{
 // Original numeric completion evidence cannot be replaced by JSON booleans.
 const base={MainRole:{Level:100},Task:{id:9999999},Branch:{},Items:[],EncryptDepots:{fmz_taiqingdan:{Depots:{}}}};
 const run=globalVariable=>api.gameCatalogueModel({...base,globalVariable},src);
 for(const [key,id] of [['fmz_Taiqing','707'],['qjd_deep_finished','1176'],['qjd_reward_yunxing','1176'],['qjd_deep_yunxing','1176'],['qjd_deep_caokong','1177'],['qjd_pass','1177'],['td_wumingdao','1565']]){
  for(const value of [true,false,{Value:true},{Value:false}]){
   const row=run({[key]:value}).rowMap.get(id);
   assert.equal(row.sourceConfirmed,undefined,key);assert.equal(row.finished,false,key);
  }
 }
 for(const [key,id] of [['fmz_Taiqing','707'],['qjd_deep_finished','1176'],['qjd_reward_yunxing','1176'],['td_wumingdao','1565']]){
  assert.equal(run({[key]:1}).rowMap.get(id).sourceConfirmed,true,key);
 }
 console.log('PASS malformed numeric source evidence does not invent historical quest completion');
}
