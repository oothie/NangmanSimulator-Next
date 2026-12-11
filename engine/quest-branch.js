/* Korean save Branch mission/event ledger.
 * Original yy-sim: Branch.step >= 0 active; step === -1 done.
 * Some entries are internal event watchers rather than player quests.
 */
(function(root){
'use strict';
const verified={
 cbs_treasure_js:['장백산 취룡천','원본 임무 기록'],
 general_jiwo_egg:['닭장에서 달걀 줍기','닭장에서 달걀을 꺼내기'],
 ly_GengFu:['야경꾼','야경꾼 관련 기록'],
 eastsea_nature:['동해 자연 이벤트','원본 단계 설명 미확인'],
 lxz_LinHeng:['임항의 혼수','임항 관련 기록'],
 qls_gf_talk:['야경꾼과 대화','기련산 야경꾼 관련 기록'],
 cbs_swarm_jianshi:['빙잠 생존 상태','장백산 빙잠 기록'],
 lv_100_one:['하늘이 막아도 길은 있다 · 경지 돌파법','현자 방장의 소식을 기다려 파경법을 얻기'],
 taiyi_daoxue:['도학 수련','도학 수련 진척'],
 qls_gf:['귀신과의 교류','기련산 관련 기록'],
 cd_baguafuxi2:['무학의 길, 강호에서의 재회','노인을 따라 화산 괘대산으로 이동'],
 ly_alyd:['거리의 싸움','낙하진 객잔 부근의 다툼 확인'],
 cd_bagua_task:['팔괘문 일일 임무','팔괘문 수행 기록'],
 cbsbz_js:['동굴 속 밀실','장백산 관련 임무'],
 td_blademaster:['천도문 기예 관측','천도문 기예 관련 기록'],
 cl_dragonspear:['풍우가 닥쳐오다','창랑 진파 무학의 용 계열 습득'],
 ly_GengFuTalk:['야경꾼 대화','야경꾼과 대화'],
 dmqj_js2:['상세 미확인 임무','원본 단계 자료가 더미 문구'],
 lxz_ylg:['야랑곡 · 첫 번째 이야기','야랑곡 관련 임무'],
 hz_setXuanWo:['항주 소용돌이 출현','항주 소용돌이 이벤트 상태'],
 dmqj_js:['상세 미확인 임무','원본 단계 자료가 더미 문구'],
 lingyue_jiayi_js:['휘월신공','휘월신공 관련 수련 기록'],
 byj_rd:['보상 수령 기록','원본 단계 설명 미확인']
};

/* Korean APK 60014 play_partner dictionary. 10047 omitted: Korean identity ambiguous
 * between extracted data sources; no guessed display name. */
const partnerNames={"10011":"진원봉","10012":"소유설","10013":"여진해","10014":"전봉","10015":"류여의","10024":"도연일","10025":"종무월","10026":"강일천","10027":"맹상","10028":"배이나","10029":"월영","10030":"이일진","10031":"상호건","10032":"진무쌍","10033":"탁발준","10034":"능연","10037":"야무유","10038":"양연헌","10039":"사고란","10040":"정소비","10041":"도화","10042":"우영이","10044":"화공노승","10045":"걸인무성","10046":"소패음","10048":"두월한","10050":"설용성","10052":"남지의","10053":"소매","10055":"백로","10056":"사도우","10057":"우소설","10058":"태길이","10059":"앙만","10060":"보경운","10062":"석소로","10063":"섭풍"};
const prefixNames={cd:'성도',ly:'낙양',hz:'항주',nyz:'남양도',taz:'태안진',wyc:'망우촌',
 cbs:'장백산',qls:'기련산',qz:'천주',sfj:'십방집',sb:'새북',dxs:'대설산',
 td:'천도문',ty:'태을교',cl:'창랑',gs:'고소',yz:'유주',fmz:'봉명집',
 emei:'아미'};

let questIndexSource=null,questConditionIndex=new Map();
function questLinkedInfo(id){
 const catalog=root.NANGMAN_QUEST_60014?.quests||{};
 if(catalog!==questIndexSource){
  questIndexSource=catalog;questConditionIndex=new Map();
  for(const row of Object.values(catalog)){
   const req=row?.finish_req;
   const checks=Array.isArray(req)&&Array.isArray(req[0])?req:[req];
   for(const term of checks){
    if(!Array.isArray(term)||![2,3].includes(Number(term[0]))||typeof term[1]!=='string')continue;
    const key=term[1],list=questConditionIndex.get(key)||[];
    if(!list.some(x=>x.id===row.id))list.push(row);
    questConditionIndex.set(key,list);
   }
  }
 }
 const matched=questConditionIndex.get(id)||[];
 if(!matched.length)return null;
 const names=[...new Set(matched.map(x=>String(x.name||'').trim()).filter(Boolean))];
 if(names.length===1){
  const primary=matched.find(x=>Number(x.type)!==99)||matched[0];
  return {name:names[0]+' · 진행 기록',
   detail:'한국판 임무 「'+names[0]+'」의 판정 조건에 사용되는 분기 기록입니다. '+String(primary.description||'').replace(/#[0-9a-f]{6}#/gi,'').slice(0,220),
   source:'condition'};
 }
 return {name:'관련 임무 · '+names[0]+(names.length>1?' 외 '+(names.length-1)+'건':''),
  detail:'다음 한국판 임무들의 판정 조건에서 공통으로 참조합니다: '+names.slice(0,8).join(' / ')+'. 완료 임무를 단정할 수 없습니다.',
  source:'shared-condition'};
}
function labelForBranch(id){
 if(verified[id]&&verified[id][0]!=='상세 미확인 임무')return {name:verified[id][0],detail:verified[id][1],source:'verified'};
 const recruit=/^(10[0-9]{3})(?:_(add|open|join|recruit|task))$/i.exec(id);
 if(recruit&&partnerNames[recruit[1]]){
  const person=partnerNames[recruit[1]],suffix=recruit[2].toLowerCase();
  const kind=suffix==='add'?'추가':suffix==='open'?'개방':suffix==='join'||suffix==='recruit'?'영입':'관련';
  return {name:person+' · '+kind+' 기록',
    detail:'한국판 인물 데이터에서 '+person+'(#'+recruit[1]+')와 연결되는 저장 기록입니다. '+kind+' 이벤트의 내부 단계이며 구체적인 진행 내용은 세이브에 포함되지 않습니다.',source:'partner'};
 }
 const linked=questLinkedInfo(id);
 if(linked)return linked;
 const prefix=String(id).split('_')[0];
 const location=prefixNames[prefix];
 return {name:location?location+' · 이벤트 기록':'이벤트 기록 · '+id,
   detail:location?location+' 관련 세이브 분기입니다. 내부 ID '+id+'에 해당하는 한국판 상세 임무 설명은 확인되지 않았습니다.':
    '내부 ID '+id+'의 한국판 이름·상세 설명을 확인할 수 없습니다. 저장 단계와 추적 상태만 확인 가능합니다.',
   source:'unknown'};
}
// Original JHTaskGeneral.updateData tests Branch.hint, not trace.
const journalShown=v=>v!==null&&v!==undefined&&v!==false;
// 114 hint-less stages identified in all 7,686 decoded original catalogue-linked scripts.
// Absence from this index never proves completion.
const originalHiddenStages={"partner_10050_join":[106],"partner_10031_three":[42,43],"yz_luoqi":[1,4,0],"canglang_sghx":[0],"wuyu_qijian":[0],"hua_bz":[0,1,18,19],"ywg_secback":[10],"lxz_branch_wuzhe":[12],"nyz_xiaer":[38],"yz_jhyb":[0],"sfj_help":[0],"jjb_eatlover":[10],"cbs_shl":[0],"jhg_jyc":[2],"ty_xingyun":[2,1],"jlg_dtdzhg":[14,15],"wsc_tiansunfenggu":[0],"emei_yxx":[1,42,41],"ly_yxx":[33],"hz_jhpz":[7,9,8,13,0],"hz_murder":[0],"ts_xuelian":[2,3,1,0,4,99],"ly_lyxl":[1,17],"lxz_dianqi":[0],"cz_lyc":[100],"lqz_bjy":[17],"hj_wxjs":[1,7],"partner_10063_step1":[17],"cd_xmjs":[48],"lyg_wugong_tamoon":[0],"sb_saimofei":[11,10],"qls_notears":[6,7,5,4,2,14,0,3,10,8,1,13],"gs_thsz":[15],"partner_10050_step1":[48],"hz_shuipiao":[4],"hz_yshh":[9,10],"gs_ghost":[0],"wsc_mianju":[0],"dh_jcys2":[27],"sfj_bxhs":[0],"nl_zhongwuyue":[3],"partner_10050":[11],"partner_10063_step2":[8,7],"cz_dztstory":[0],"cl_branch_mafei":[0],"qz_baihua":[1,2,0],"cd_am":[0],"hz_dtdzhg2":[1,0],"fmz_shustudent":[0],"cd_ym":[0],"qls_bldf1":[3],"kjg_sxb":[0],"qz_bz":[9,2],"sfj_loulan":[7],"gs_xl":[18],"lingyue_jiayi2":[0],"qc_cxdh":[0],"hj_pf":[111,0],"ywg_lidao":[11],"lxz_knife_chef":[5],"hz_JuBaopen":[0],"hz_SuDiSpring":[0],"nyz_LuRong":[0],"lqz_disaster":[0],"emei_wydx":[0,1111],"lqz_EnRen":[0],"ly_liuruyi_zhaomu":[0],"td_blademaster":[4,2],"hss_LaoHu":[0],"hz_murderqian":[1],"yz_qingqing":[1],"hz_jhpzle":[0]};
const hiddenStage=(key,step)=>own(originalHiddenStages,key)&&originalHiddenStages[key].includes(step);
// Source stage labels from path-hash-verified Korean 60014 branch scripts.
// Stage guidance summarized from path-verified 60014 source tables, not saves.
const sourceStageGuides={"jlg_dtdzhg":{"0":"육구의 행방|","1":"육구의 행방|남옥루에서 백리사 찾기","2":"육구의 행방|단풍곡에서 탁천남 찾기","3":"천산의 빙학로|남옥루로 돌아가 백리사 찾기","4":"천산의 빙학로|천산에서 빙학우의 행방 조사","5":"천산의 빙학로|천산 목장에서 빙학우의 행방 수소문","6":"천산의 빙학로|노인에게 빙학우의 행방 묻기","7":"천산의 빙학로|숲 깊은 곳으로 이동하여 빙학로 3곳 확인","8":"천산의 빙학로|극락곡으로 돌아가 탁천남과 거래","9":"탁곡에 피어난 성화|육구를 데리고 남옥루로 돌아가기","10":"탁곡에 피어난 성화|백안성과 함께 백골무덤으로 이동","11":"탁곡에 피어난 성화|백골분 파보기","12":"탁곡에 피어난 성화|백안성과 대화","13":"탁곡에 피어난 성화|백리사에게 발견 사실 알리기","14":"탁곡에 피어난 성화|","15":"탁곡에 피어난 성화|","16":"탁곡에 피어난 성화|장제영과 대화","17":"탁곡에 피어난 성화|백리사에게 사건 전달","18":"탁곡에 피어난 성화|깨어난 덕팔이 확인","19":"탁곡에 피어난 성화|덕팔이에게 문의","20":"탁곡에 피어난 성화|영수동으로 이동","21":"탁곡에 피어난 성화|앞쪽의 다툼 확인","22":"탁곡에 피어난 성화|탁천남의 상태 확인","23":"탁곡에 피어난 성화|영수동에서 임천 찾기","24":"탁곡에 피어난 성화|남옥루로 돌아가기","25":"탁곡에 피어난 성화|곡 안에서 새 단서 찾기","26":"탁곡에 피어난 성화|칠사이와 대화","27":"탁곡에 피어난 성화|안내자를 따라 무간옥에 들어가기","28":"탁곡에 피어난 성화|승급의 길이 열릴 때까지 대기","29":"탁곡에 피어난 성화|사투대로 이동","30":"탁곡에 피어난 성화|광장 확인","31":"탁곡에 피어난 성화|남옥루에서 백리사에게 문의","32":"탁곡에 피어난 성화|건물 밖 상황 확인","33":"탁곡에 피어난 성화|무간옥으로 이동","34":"탁곡에 피어난 성화|무간옥 떠나기","35":"탁곡에 피어난 성화|무간옥을 떠나 수상한 자 따라가기","36":"탁곡에 피어난 성화|수상한 사람 따라가기","37":"탁곡에 피어난 성화|칠로 회의가 열릴 때까지 대기","38":"탁곡에 피어난 성화|탁천남 찾기","39":"탁곡에 피어난 성화|석탁 위 서신 확인","40":"탁곡에 피어난 성화|무간옥으로 이동","41":"탁곡에 피어난 성화|무간옥 진입","42":"탁곡에 피어난 성화|칠로 회의가 끝날 때까지 대기","43":"탁곡에 피어난 성화|백리사 찾기"},"hz_dtdzhg2":{"0":"오랜만의 재회|","1":"오랜만의 재회|","2":"오랜만의 재회|두 사람을 따라 배 위에서 이야기 나누기","3":"오랜만의 재회|공제와 대화","4":"오랜만의 재회|화절자를 공제에게 전달","5":"오랜만의 재회|공제와 계속 대화"},"cl_branch_armor":{"0":"창랑보갑|추빈의 소식을 기다리기","1":"창랑보갑|창랑 병갑방에서 추방주에게 창랑보갑 후속 이야기 문의","2":"창랑보갑|대대장에게 보갑 문의","3":"창랑보갑|방선생을 창랑 정사로 안내","4":"창랑보갑|방선생과 대화","5":"창랑보갑|연왕부에서 연왕의 친필 서신을 찾아 방선생에게 전달","6":"창랑보갑|방선생의 서신 위조가 끝날 때까지 대기","7":"창랑보갑|방선생에게 위조 완료 여부 확인","8":"창랑보갑|연왕부에 위조 서신 배치 후 헛소문 퍼뜨리기","9":"창랑보갑|창랑으로 돌아가 방선생에게 보고","10":"창랑보갑|방선생과 친구들이 헛소문을 퍼뜨릴 때까지 대기","11":"창랑보갑|창랑에서 대대장 만나기","12":"창랑보갑|연왕부의 친필 서신을 찾아 방선생에게 전달","13":"창랑보갑|찾은 서신을 방선생에게 전달","14":"창랑보갑|방선생의 서신 위조가 끝날 때까지 대기","15":"창랑보갑|방선생에게 위조 완료 여부 확인","31":"창랑보갑|창랑에서 대대장 만나기"},"sfj_byjpre":{"0":"벽유교 선행 임무|","1":"벽유교 선행 임무|","2":"벽유교 선행 임무|십방집의 백선생 찾기","3":"벽유교 선행 임무|","4":"벽유교 선행 임무|","5":"백선생의 부탁|흑선생 안부 살펴보기","6":"백선생의 부탁|흑선생 장막에서 나온 인물과 대화","7":"백선생의 부탁|흑선생 근황을 백선생에게 알리기","8":"백선생의 부탁|백선생과 신비한 나무함 확인","9":"백선생의 부탁|백선생의 기분이 회복되기를 기다리기","10":"백선생의 부탁|습지 쪽 백선생 찾기","11":"백선생의 부탁|혈흔을 따라 흑풍기 여인 사건 조사","12":"백선생의 부탁|혈흔을 따라 흑풍기 여인 사건 조사","13":"백선생의 부탁|산굴을 밝히고 사건 확인","14":"백선생의 부탁|산굴을 밝히고 사건 확인","15":"백선생의 부탁|오단부족으로 가서 조사","16":"백선생의 부탁|백선생을 찾아 여마적 보호","17":"백선생의 부탁|백선생의 도움 요청 확인","18":"백선생의 부탁|부상당한 여마적이 깨어날 때까지 대기","19":"백선생의 부탁|백선생 찾아가기","20":"백선생의 부탁|십방집에서 흑풍기 마적 처치","21":"백선생의 부탁|흑풍기 마적 사건 확인","22":"백선생의 부탁|밤중 십방집 초소탑에서 흑선생 만나기","23":"백선생의 부탁|밤중 십방집 초소탑에서 흑선생 만나기","24":"모습을 드러낸 벽유|","25":"모습을 드러낸 벽유|방금 얻은 천 조각 조사","26":"모습을 드러낸 벽유|십방집 무도장에서 약속 상대 만나기","27":"모습을 드러낸 벽유|십방집 무도장에서 약속 상대 만나기","28":"모습을 드러낸 벽유|뜻밖의 변고를 흑선생에게 알리기","29":"모습을 드러낸 벽유|흑선생과 운연설이 있는 곳으로 돌아가기","30":"모습을 드러낸 벽유|흑선생과 운연설 만나기","31":"모습을 드러낸 벽유|포박된 여자를 사투르에게 돌려보내기","32":"모습을 드러낸 벽유|조용히 기다리기","33":"모습을 드러낸 벽유|십방집 잡화점 소동 확인","34":"모습을 드러낸 벽유|사투르 찾아가기","35":"모습을 드러낸 벽유|십방집 상인에게 가짜 소식을 퍼뜨려 달라고 요청","36":"모습을 드러낸 벽유|십방집 상인에게 가짜 소식을 퍼뜨려 달라고 요청","37":"모습을 드러낸 벽유|잡화상이 소식을 퍼뜨릴 때까지 기다리기","38":"모습을 드러낸 벽유|십방집 기막석굴에서 벽유교 연락원 처치","39":"모습을 드러낸 벽유|연락원 처치 사실을 사투르에게 보고","40":"모습을 드러낸 벽유|흑선생의 중요한 이야기 듣기","41":"모습을 드러낸 벽유|흑선생의 안배를 기다리기","42":"모습을 드러낸 벽유|흑선생의 중요한 이야기 듣기","43":"모습을 드러낸 벽유|벽유교 지부 습격","44":"모습을 드러낸 벽유|벽유교 지부 사건을 흑선생에게 보고","45":"모습을 드러낸 벽유|보상 지급까지 대기","99":"백선생의 부탁|"},"qjd_lyk":{"0":"천기전 지선|대설산 미로 확인","1":"남양에서 종적을 찾습니다|소녀와 유연강에 대해 대화","2":"남양에서 종적을 찾습니다|남양에서 유연강 소식 4건 조사","3":"남양에서 종적을 찾습니다|자시에 남양 궁경정에서 유연강 만나기","4":"남양에서 종적을 찾습니다|궁경정에서 유연강을 기다리기","5":"남양에서 종적을 찾습니다|궁경정에서 유연강과 대화","6":"남양에서 종적을 찾습니다|유연강이 준비를 마칠 때까지 대기","7":"새북 여행|새북 타각목장 밖에서 유연강 만나기","8":"새북 여행|타각목장에서 각자 소식 조사","9":"새북 여행|타각목장의 어린 목동에게 소식 조사","10":"새북 여행|해 질 무렵 애은산 동굴로 들어가기","11":"새북 여행|애은산 동굴 석문 뒤 동굴로 들어가기","12":"새북 여행|절벽 위에 숨겨진 비밀 찾기","13":"새북 여행|갑자기 나타난 계하성과 대화","14":"새북 여행|계하성을 따라 마당으로 들어가기","15":"새북 여행|새북 임무 종료","16":"실종된 유연강|계하성과 강에서 건진 작은 배 조사","17":"실종된 유연강|봉황산 아래 비밀하천 입구 찾기","18":"실종된 유연강|봉황산 아래 비밀하천 동굴 탐색","19":"실종된 유연강|비밀하천 동굴의 수차 복구 방법 찾기","20":"실종된 유연강|비밀하천 동굴을 통해 봉황산 하곡으로 들어가기","21":"실종된 유연강|하곡에서 실종된 유연강 수색","22":"실종된 유연강|산간하천 깊은 동굴로 들어가기","23":"실종된 유연강|산간하천 마당의 석로로 이동","24":"실종된 유연강|하곡에서 실종된 유연강 수색","25":"남령 미종|유연강에게 남령 사건 묻기","26":"남령 미종|유연강과 함께 구이산에서 사람 찾기","27":"남령 미종|구이산 산기슭 밀림으로 이동","28":"남령 미종|밀림에서 기관성 입구 찾기","29":"남령 미종|남령 기관성 내부로 들어가기","30":"남령 미종|기관성 깊은 곳에서 계하성 찾기","31":"남령 미종|기계 인형을 처치하고 계하성 구출","32":"남령 미종|울고 있는 계하성 진정시키기","33":"남령 미종|유연강의 이야기 듣기","34":"남령 미종|기관성의 사성수 석상 조사","35":"남령 미종|암문을 통해 기관성 깊은 곳으로 들어가기","36":"남령 미종|묵문 밀실의 유연강과 대화"}};
const sourceJournalStages={
 sfj_cuicui:{15:'암시장|노예 진영 수비대 3곳 처치'},
 // r74: path-hash + record-size mapping independently identifies every
 // story table. The former same-size 39/101 and other collisions are corrected.
 sfj_heishi:{"0":"사막의 모래바람|방에 들어가 모래바람 피하기","1":"사막의 모래바람|백포승려와 대화","2":"사막의 모래바람|방 안에서 대기","3":"사막의 모래바람|백포승려에게 재물첩 제시","4":"사막의 모래바람|백포승려와 대화","5":"암시장|암시장으로 전환되는 사건 확인","6":"암시장|지하 도박장으로 이동","7":"암시장|서쪽 도박장으로 이동","8":"암시장|지하 도박장 조사","9":"암시장|중개인에게 도박장 규칙 문의","10":"암시장|도박장 중앙으로 접근","11":"암시장|도박장 중앙에서 기회 확인","12":"암시장|도박장에서 소란 일으키기","13":"위기 중의 소란|도박장의 낯익은 여인 확인","14":"위기 중의 소란|석벽을 부숴 통로 차단","15":"위기 중의 소란|추아 만나기","16":"위기 중의 소란|추아를 포위한 자들과 대결","17":"위기 중의 소란|추아 부축","18":"위기 중의 소란|타수에게 암시장 출구 문의","19":"위기 중의 소란|타수 추궁","20":"위기 중의 소란|추아와 대책 의논","21":"위기 중의 소란|흰 늑대 호출 사건 확인","22":"위기 중의 소란|수용소 아가씨 4명 구출","23":"위기 중의 소란|구출한 아가씨들을 추아에게 데려가기","24":"위기 중의 소란|낯익은 지홍 확인","25":"위기 중의 소란|지홍과 대화","26":"위기 중의 소란|서주와 작별","27":"위기 중의 소란|북쪽 동굴에서 지홍 만나기","28":"위기 중의 소란|지홍에게 암시장 상황 문의","29":"위기 중의 소란|지홍에게 방문 목적 설명","30":"위기 중의 소란|암시장 둘러보기","31":"위기 중의 소란|대영에서 지홍 찾기","32":"위기 중의 소란|지홍의 이야기 듣기","33":"위기 중의 소란|김선생과 지홍의 대화 확인","34":"천산 비밀통로|수위가 전하는 소식 확인","35":"천산 비밀통로|지홍과 암시장에서 출발","36":"천산 비밀통로|십방집에서 서왕모의 눈물 수소문","37":"천산 비밀통로|이야기꾼에게 문의","38":"천산 비밀통로|지홍과 이야기꾼의 대화","39":"천산 비밀통로|서왕모의 눈물 전설 듣기","40":"천산 비밀통로|천산으로 이동","41":"천산 비밀통로|사의에게 양가죽 겉옷 문의","42":"천산 비밀통로|사의가 양가죽 겉옷을 뜯을 때까지 대기","43":"천산 비밀통로|사의에게 발견한 겉옷 문의","44":"천산 비밀통로|맑은 밤 천산 높은 곳에서 유리 거울로 별 관측","45":"천산 비밀통로|소소에게 조사 결과 전달","46":"천산 비밀통로|성진도의 표시에 맞는 마니석 더미 찾기","47":"천산 비밀통로|장로 일행과 대화","48":"천산 비밀통로|하사와 대결","49":"천산 비밀통로|마니석 더미 기관 조작","50":"천산 비밀통로|마른 우물의 인기척 확인","51":"천산 비밀통로|마른 우물의 인기척 확인","52":"천산 비밀통로|우물 안 비밀통로 조사","53":"천산 비밀통로|빙판 위 시체 조사","54":"천산 비밀통로|지하빙하의 비밀동굴 찾기","55":"천산 비밀통로|석회동굴을 탐색하여 보물 찾기","56":"빙곡 유적|빙벽 근처에서 기회 확인","57":"빙곡 유적|소소와 탈출 방법 의논","58":"빙곡 유적|빙판에 틈 만들기","59":"빙곡 유적|빙하를 따라 탈출","60":"빙곡 유적|아와르에게 상황 문의","61":"빙곡 유적|소소의 마지막 대화 확인"},
 sfj_cuicuiend:{"0":"사막의 미궁|십방집 암시장으로 이동","1":"사막의 미궁|암시장 진입","2":"사막의 미궁|장막에서 아홍 찾기","3":"사막의 미궁|지홍에게 추아의 행방 문의","4":"사막의 미궁|추아가 남긴 천 조각 확인","5":"사막의 미궁|아홍에게 백타 상단 문의","6":"사막의 미궁|병삼 가판대에서 흑사녀 찾기","7":"사막의 미궁|설서인에게 길잡이 문의","8":"사막의 미궁|십방집 주점에서 안내인 수소문","9":"사막의 미궁|우르사와 대화","10":"사막의 미궁|안내인 추가 탐문","11":"사막의 미궁|아부자 만나기","12":"사막의 미궁|아부자와 대화","13":"사막의 미궁|아부자의 준비 완료 대기","14":"사막의 미궁|아부자 다시 만나기","15":"사막의 미궁|기막 석굴로 이동","16":"사막의 미궁|암시장 장막에서 지홍 만나기","17":"사막의 미궁|석굴의 접선인 만나기","18":"사막의 미궁|십방집 서쪽 사막으로 이동","19":"사막의 미궁|돌사막 전진","20":"사막의 미궁|돌사막 계속 전진","21":"사막의 미궁|돌사막 깊은 곳 조사","22":"사막의 미궁|경로에 있는 유골 조사","23":"사막의 미궁|마귀성 입구로 이동","24":"사막의 미궁|마귀성 출구 탐색","25":"사막의 미궁|아부자가 발견한 유골 조사","26":"사막의 미궁|마귀성 출구로 이동","27":"사막의 미궁|쿠무쿠리 사막 진입","28":"사막의 미궁|유적 방향으로 이동","29":"사막의 미궁|고성 유적 입구 수색","30":"사막의 미궁|소회와 대화","31":"사막의 미궁|유적 입구 탐색","32":"사막의 미궁|유사 아래로 진입","33":"사막의 미궁|묘장 탐색","34":"사막의 미궁|묘장 탐색 계속","35":"사막의 미궁|묘소 추가 조사","36":"사막의 미궁|울지악 붙잡기","37":"사막의 미궁|추아 위로","38":"사막의 미궁|아부자와 대화","39":"사막의 미궁|묘실 기관 탐색","40":"사막의 미궁|묘실 진입","41":"사막의 미궁|묘실 중앙 진입","42":"사막의 미궁|관 조사","43":"사막의 미궁|무덤 출구 찾기","44":"사막의 미궁|추아와 유적 심층 탐사","45":"사막의 미궁|무덤 깊은 곳 조사","46":"사막의 미궁|사막쥐가 도망간 구멍 찾기","47":"사막의 미궁|공작 하곡으로 이동","48":"사막의 미궁|쿠무쿠리 사막 가장자리로 이동","49":"사막의 미궁|추아 위로","50":"사막의 미궁|궁장안과 대화","51":"사막의 미궁|추아와 마지막 대화","100":"사막의 미궁|쿠무쿠리 사막 재진입","101":"사막의 미궁|십방집 서쪽을 통해 돌사막 진입"},
 // 60014 ts_xuelian story tables, verified by path size and matching
 // chapter names/transition calls. Omit unresolved size collisions.
 ts_xuelian:{
  0:'천산설련|소소에게 천산설련 문의',1:'천산설련|사의의 오라버니 소소 수색',
  5:'천산난행|폭설로 막힌 길 확인',6:'천산난행|집에 들어가 눈보라 피하기',7:'천산난행|행상과 대화',8:'천산난행|상인의 속내 확인',9:'천산난행|집에서 추가 정보 수색',
  10:'천산난행|소소의 활을 어디서 구했는지 문의',11:'천산난행|한상에게 소소 고용 경위 문의',12:'천산난행|눈보라가 잦아든 뒤 밖으로 나가기',
  13:'천산난행|설원을 바라보는 한상과 대화',14:'천산난행|소소에 대한 한상의 위협 조사',15:'천산난행|한상의 위협에 대응',
  16:'천산난행|바투얼에게 설랑 빌리기',17:'천산난행|바투얼의 거래 제안 확인',18:'천산난행|천산목장 사건 조사',19:'천산난행|게르에서 사의 구출',20:'천산난행|악당 처치 또는 이유 추궁',
  21:'천산난행|싸움꾼에게 사의의 행방 확인',22:'천산난행|게르 밖 상황 확인',23:'천산난행|지홍의 길 안내 확인',
  24:'천산난행|한행상의 부하에게 협박 이유 문의',25:'천산난행|사의와 남자들의 대치 확인',26:'천산난행|수하와 시체 조사',27:'천산난행|싸움꾼에게 정보 확인',28:'천산난행|싸움꾼에게 추가 정보 확인',29:'천산난행|지홍을 길잡이로 출발',
  30:'사의의 결심|사의와 함께 이동',31:'사의의 결심|바투얼에게 설랑 빌리기',32:'사의의 결심|바투얼에게 설랑 빌리기',33:'사의의 결심|바투얼에게 설랑 빌리기',34:'사의의 결심|바투얼의 규칙 확인',35:'사의의 결심|바투얼과 대화',36:'설랑의 길 안내|설랑에게 얼린 소고기를 먹이며 따라가기',37:'설랑의 길 안내|설랑의 안내를 따라 이동',38:'천산난행|절벽 아래 쓰러진 사람 조사',
  39:'천산난행|소소를 업고 설암 오르기',40:'천산난행|청년과 대화',41:'사의의 결심|청년과 대화',42:'천산설련|소소가 깨어나기를 기다리기',43:'천산난행|깨어난 소소와 대화',44:'천산난행|소소에게 사건 경과 전달',45:'천산난행|바투얼을 찾아간 소소 확인',46:'천산난행|사의와 남매 재회 확인',47:'천산난행|포박된 지홍 확인',48:'천산난행|아와르 일행 처리',49:'천산난행|지홍의 지난 이야기 확인',
  50:'천산난행|소소와 지홍의 대화 듣기',51:'천산난행|서왕모의 눈물 조사',52:'천산난행|지홍의 이야기 및 재물첩 보상 확인',53:'천산난행|게르 근처 소소 찾기',99:'천산설련|사의에게 미복귀 문의'
 },
 hz_jsqjj:{0:'객잔에서 보다|항주 공고란 앞에 모인 사람들 확인',1:'현상 제기|문제 풀이 후 객잔 점원에게 보고',2:'현상 제기|문제 풀이 후 객잔 점원에게 보고',3:'어려운 문제를 다시 풀다|문제 풀이 후 객잔 점원에게 보고',6:'곤란을 해결|후속 연락 대기',7:'당돌한 요청|태백주점으로 이동',8:'이야기를 하며 술을 마시다|이요와 대화',9:'이야기를 하며 술을 마시다|이요와 대화',10:'이야기를 하며 술을 마시다|이요와 대화',11:'옛날을 회상하다|이요의 지난 이야기와 친구 찾기',12:'옛날을 회상하다|태안진 주점에서 이요의 사저 찾기',13:'옛날을 회상하다|풍소소가 태안진 주점에 오기를 대기',14:'옛날을 회상하다|주점 점원에게 문의',15:'의심|풍소소와 대화',16:'풍소소의 부탁|토비 5명 격살 및 의뢰 해결',17:'풍소소의 부탁|풍소소에게 의뢰 결과 보고',18:'귀로에 올랐다|이요에게 요탁의 단서 전달',19:'새북에서 다시 만나다|이요에게 단서 전달',20:'새북에서 다시 만나다|은사의 거처에서 이요와 서묵비 확인',21:'결과가 없다|집 안의 두 사람과 대화',22:'결과가 없다|이요의 수색 결과 확인',23:'결과가 없다|이요와 마지막 대화',24:'태안진 주점|풍소소가 주점에 도착한 뒤 대화'},
 wsc_stbran02:{0:'성주의 사망 소식|게시판 근처의 주민들과 대화',1:'무성 규칙|두 사람을 따라 약방에서 상황 확인',2:'무성 규칙|청년을 따라 성서 민가에서 분쟁 확인',3:'무성 규칙|동상과 후속 대화'},

 cd_shuxiu:{0:'촉의 보물|고소·항주·낙양 자수가게에서 학습',1:'촉의 보물|성도로 돌아가 백부인과 대화',2:'촉의 보물|백부인의 자수 완성 대기',3:'촉의 보물|완성된 병풍공작도 확인',6:'여자 아이가 손님과 장난칩니다|성 안에 숨은 소연이 찾기',7:'여자 아이가 손님과 장난칩니다|성 안에 숨은 소연이 찾기',8:'여자 아이가 손님과 장난칩니다|성 안에 숨은 소연이 찾기',9:'여자 아이가 손님과 장난칩니다|성 안에 숨은 소연이 찾기',11:'백부인의 호피 모자|호랑이 가죽 열 장 전달',12:'백부인의 호피 모자|호랑이 가죽 열 장 전달',14:'명월봉의 경치|소연이와 영월 장문인 방문',15:'백부인의 호피 모자|성도 촉금방 백부인에게 알리기'},
 lyg_NeiGongY:{0:'영월의 옛일|기관술에 능통한 사람을 찾아 명월봉 산굴 석실 여는 방법 문의',1:'영월의 옛일|엽신기에게 망월정 산굴 석문 열기 부탁',2:'영월의 옛일|산굴에서 영월청심공 단서 조사',3:'영월의 옛일|고소 혜인사태에게 지난 일 문의',4:'영월의 옛일|항주에서 서신을 가져간 동문 찾기',5:'영월의 옛일|영월 원주에게 서신 전달',6:'영월의 옛일|현소각에서 전대 원주의 내공 초식 찾기'},
 wuyu_qijian:{0:'봉여기의 등장|',1:'검의 다툼|갑자기 나타난 남자와 대화',2:'검의 다툼|검총을 파괴하려는 봉여기 저지',3:'검의 다툼|봉여기와 대화',4:'검의 다툼|주양장정의 숨겨진 이야기 듣기',5:'검의 다툼|주양장정과 대화',6:'검의 다툼|봉여기와 비무',7:'검의 다툼|봉여기와 대화'},
 lxz_ylg:{54:'야낭곡·1|궁장안과 대화'},
 cz_lindehx:{10:'문향에 깃든 이심|약방의 막래와 대화'},
 gyd_kbs:{0:'귀운 의뢰·광반생|동해에서 원삼식 일행의 종적 찾기'},
 hqt_pretask:{0:'소완녕의 부탁|돌 세 개를 주워 소완녕에게 전달',1:'소완녕의 부탁|모은 돌멩이를 소완녕에게 전달',17:'소완녕의 부탁|호추탑 점등',18:'호추탑의 높은 층|호추탑 4층으로 올라가기'},
 hqt_challenge:{1:'호추 시험|장자와 대화'},
 td_px:{0:'풍상설우|초유광을 따라 연무장 중앙으로 이동',1:'풍상설우|초유광에게 계속 표설도결 배우기'},
 td_px2:{0:'각성기|곤륜산 옥주봉으로 이동',1:'각성기|옥주봉에서 풍설의 리듬에 맞춰 휘두르기',2:'각성기|초유광이 남긴 세 도흔 깨닫기'},
 hz_ZanZi:{0:'당부인의 비녀|당부인과 대화하여 부탁 수락',1:'당부인의 비녀|서호 유람 중 잃어버린 복숭아나무 비녀 찾아 전달'},
 jwg_zhenpai_zg:{1:'검을 찾아 귀각|봉명집에서 조민혁 찾기',2:'검을 찾아 귀각|동창내관 심문',3:'검을 찾아 귀각|낙양에서 수옥에 관한 두 가지 소식 조사',4:'검을 찾아 귀각|수옥에 잠입하여 조민혁 찾기',5:'검을 찾아 귀각|조민혁과 백마객잔으로 이동',6:'검을 찾아 귀각|골동품 가게에서 조민혁의 보검 되찾기',7:'검을 찾아 귀각|해질 무렵 유주 남문에서 동창에게서 절영 되찾기',8:'검을 찾아 귀각|검왕각 3층에서 검왕에게 절영 바치기',9:'검을 찾아 귀각|검왕각 밖에서 조민혁과 대화'},
 wsc_stbran01:{0:'진 아저씨 출성|개막',1:'진 아저씨 출성|성 밖의 진 아저씨와 대화',2:'진 아저씨 출성|진 아저씨의 도를 무쌍성 무관의 소하에게 전달',3:'진 아저씨 출성|무쌍성 무관의 소하와 대화',4:'진 아저씨 출성|성 입성 이야기'},
 gyd_zx:{0:'보물을 훔친 자|남자가 검을 들고 다가옵니다',1:'보물을 훔친 자|공지란 위치의 귀운도 제자에게 소식 전달',19:'청추객이 출관하였습니다|',25:'관해문으로 출정|다음 날 묘시에 귀운도 항구에서 광반생과 합류',61:'철한의|목화도에서 광반생과 만나기',63:'차 드세요|귀운루에서 청추객과 만나기',108:'노도중이 침입했습니다|철한의가 당신에게 달려들었습니다',109:'노도중이 침입했습니다|철한의 사망 후 청추객과 대화',120:'무자서|찾아낸 무자서를 원삼식에게 전달',121:'무자서|귀운도 정낭거에서 광반생 찾기',122:'무자서|광반생과 대화'},
 ywg_secback:{0:'다시 방문|연지가게의 장미연지를 류여의에게 전달',1:'다시 방문|류여의와 봉명집 왕이모 찾기',2:'다시 방문|지주노인의 집에서 류여의 옥패 찾기',8:'옥패의 비밀|백약론 상권을 약왕에게 전달',9:'옥패의 비밀|류여의와 사금암 정자에서 휴식',14:'풍파재림|류여의 행방 찾기',15:'풍파재림|복면인의 족적 추적',23:'진상규명|낙양 류가 옛 저택 지하실에서 유산 수령'},
 lxz_branch_wuzhe:{0:'무예 전수|낙하진 낙백서생에게 기초 무공 전수',1:'낙백서생|천주에서 낙백서생의 소식 조사',2:'다른 방법|천주진에서 영녕채 진입 방법 조사',37:'천주 유혼|천도문에 도전',46:'천주 유혼|도연일과 대화',47:'천주 유혼|강호를 유력하며 단성홍의 단서 탐색',48:'천주 유혼|강호를 유력하며 단성홍의 단서 탐색',61:'천주 유혼|십방집 서남쪽 세 그루 고목 아래 수색'},
 cd_dmqj:{1:'산촌에서 흉악범을 잡다|이찬 체포',38:'옛친구와 재회하다|평락극장에서 방지원과 노래 감상',46:'선교 주술사|사만 주술사를 따라가기',61:'돌변하다|약재를 모아 백선생에게 전달',108:'우고의 난|대월지 공격에 대비하여 지원병 찾기',121:'모닥불 축제|방지원 찾기'},
 qjd_lyk:{1:'남양에서 종적을 찾습니다|소녀와 유연강에 대해 대화',9:'새북 여행|타각목장 어린 목동에게 소식 조사',23:'실종된 유연강|산간하천 마당의 석로로 이동',24:'실종된 유연강|하곡에서 유연강 수색',25:'남령 미종|유연강에게 남령 사건 문의'},
 lv_100_xilian:['신비한 광석|황릉 인용에게서 떨어진 신비한 금니 확인','신비한 광석|신비한 금니를 현자에게 가져가기','중주천석 승련의 법|절경 돌파 후 묘지기에게 승련의 법 문의','중주천석 승련의 법|유수에게 승련의 법 문의','중주천석 승련의 법|유수와 승련 과정 체험','중주천석 정련법|장비 3개 승련 성공 후 정련법 배우기','중주천석 정련법|유수에게 정련법 문의','중주천석 승련의 법|승련 체험 후 유수와 대화','중주천석 정련법|정련 체험 후 유수와 대화'],
 lv_100_one:['경지 돌파법|현자 방장의 소식을 기다리기','경지 돌파법|소림사 현자 방장에게 잔신파지법 문의','경지 돌파법|현자 방장을 따라 탑림으로 이동','경지 돌파법|현자 방장과 대화','경지 돌파법|단전 손상 시 경지 돌파법 문의','제릉의 비밀|백산 흑수구에서 마지막 묘지기 찾기','제릉의 비밀|제릉 관련 인물에게 접근','경지 돌파법|모피를 입은 남자의 상태 확인','경지 돌파법|누렁이를 따라 피신할 곳 찾기','경지 돌파법|오두막에 안치한 남자 확인','경지 돌파법|묘지기와 대화','경지 돌파법|현자 방장을 따라 절벽 동굴로 이동','경지 돌파법|현자 방장과 대화','경지 돌파법|한계 도달 후 현자 방장에게 심매 깨우치기'],
 ly_biaoju_partner:['표행|동료가 표차를 호송 중','표행|양위표국에서 보수 수령','표행|동료가 표차를 호송 중','표행|거경방에서 보수 수령'],
 day_LiuShanMen:{0:'육선문·체포|수배 대상 체포',1:'육선문·호위|보호 대상 근처에서 자객 출현 대기',2:'육선문·호위|출현한 자객 체포',3:'육선문·호위|보호 대상 근처의 자객 확인',4:'육선문·호위|출현한 자객 체포',100:'육선문 임무|본부 남궁문주에게 보고'},
 ly_alyd:['길거리 싸움|낙하진 객잔 부근 결투 장소 확인','길거리 싸움|묵청산과 대화','합류|낙양 객잔에서 장흥 만나기','합류|이택의 목적 듣기','길이 멀고 막힌다|이택과 대화','일대일|장흥의 행동 지켜보기','일대일|장흥의 행동 지켜보기','일전|대결 확인',null,'일전|대결 종료','기발하다|장흥과 대화','기발하다|싸움 종료','기다리기|일출까지 휴식','등장|객잔 객실에서 이택과 장흥 찾기','명암|이택과 장흥의 대화 듣기','명암|대장간 앞의 두 사람 따라가기','명암|관아 대청에서 두 사람과 대화','명암|장흥과 대화','인연|태안 객잔에서 장흥과 대화','인연|장흥에게 알고 있는 사실 전달','인연|장흥의 이야기 듣기','인연|객잔에서 날이 밝을 때까지 휴식','선택하기|장흥과 대화','선택하기|장흥을 따라 고소로 이동','선택하기|다음 날 오시에 진취정 방문','선택하기|장흥과 합류','선택하기|고소 진취정 방문','만남|눈앞의 상황 확인','만남|두 사람의 대치 확인','만남|장흥과 대화','명암|대장간에서 진실 조사','명암|대장간 근처 이철공 행방 조사','만남|상황 확인','만남|상황 지켜보기','만남|양전봉과 관련된 상황 확인']
};
function journalStage(id,step){const value=sourceStageGuides[id]?.[step]??sourceJournalStages[id]?.[step];if(!value)return null;const [name,detail]=value.split('|');return {name,detail,source:'original-stage'};}
function model(save){
 const branch=readRoot(save)?.Branch;
 const values=branch&&typeof branch==='object'&&!Array.isArray(branch)?Object.entries(branch):[];
 const rows=values.filter(([,x])=>x&&typeof x==='object').map(([id,entry])=>{
  const number=branchStep(entry.step);
  const valid=number!==null;
  const active=valid&&number>=0,done=valid&&number===-1;
  const {name,detail,source}=journalStage(id,number)||labelForBranch(id);
  const recv=entry.recv==null?null:Number(entry.recv);
  return {id,name,detail,source,step:valid?number:null,
   active,done,listed:active&&journalShown(entry.hint),traced:entry.trace===true,
   status:active?(journalShown(entry.hint)?'게임 임무 목록 표시':'별도 분기 기록'):done?'완료 기록':'상태 미확인',
   received:Number.isFinite(recv)&&recv>1000000000&&recv<4102444800?recv:null,
   sign:Number.isFinite(Number(entry.sign))?Number(entry.sign):null};
 }).sort((a,b)=>Number(b.active)-Number(a.active)||
 Number(b.traced)-Number(a.traced)||a.id.localeCompare(b.id,'en'));
 return {rows,active:rows.filter(x=>x.active).length,
  done:rows.filter(x=>x.done).length,
  unknown:rows.filter(x=>!x.active&&!x.done).length,
  traced:rows.filter(x=>x.active&&x.traced).length};
}
function csv(data){
 const rows=[['내부 ID','한국어 명칭','단계','저장 상태','추적 여부','수락 시각','참고']];
 for(const x of data.rows)rows.push([
  x.id,x.name,x.step,x.status,x.traced?'추적 표시':'추적 없음',
  x.received==null?'':new Date(x.received*1000).toISOString(),x.detail
 ]);
 return '\uFEFF'+rows.map(row=>row.map(value=>{
  let cell=String(value??'');
  if(/^[\s\u0000-\u001f]*[=+@-]/.test(cell))cell="'"+cell;
  return '"'+cell.replace(/"/g,'""')+'"';
 }).join(',')).join('\r\n')+'\r\n';
}

// Original Korean 60014 task_branch is a completion catalogue, not an accept script.
// A missing record never proves that a mission is currently available.
// Explicit groups from original task_branch; never group unrelated dungeon names.
// Original 60014 task_achieve fast-clear goals (24–36,63,64,73,108,109,117).
// quick_* stores a positive clear-turn record, not a number of clears.
const dungeonKeys={1900:'jxz',1904:'zjb',1910:'mmyj',1920:'xyl',1930:'trm',1940:'tyj',1950:'kgm',1960:'ywf',1970:'dcy',1980:'byj',1990:'lsby',2000:'wxj',2010:'wsd',2020:'byjzt'};
// Source catalogue and specialItem shop gates. Numeric access stages and saved relationship text are distinct.
const factionSpecs={"760":["기인장","qiren_shop",1],"917":["자양서원","Class_zysy",2,"Class_des_zysy","repute_zysy"],"956":["도화오","beifen_thw",2,"thw_desc_beifen","gx_thw"],"990":["축검산장","zjsz_shop",2,"zjsz_xr_haogan"],"1017":["거경방","Class_jjb",2,"Class_des_jjb","repute_jjb"],"1030":["귀운도","beifen_gyd",1,"gyd_desc_beifen","gx_gyd"],"1130":["팔괘문","beifen_bagua",null,"bagua_desc_beifen","gx_baguamen"],"1181":["창산파","beifen_csp",1],"1288":["공절곡","beifen_kjg",2,"kjg_desc_beifen","gx_kjg"],"1428":["대소사","xsl_dzs_open",1],"1471":["마르 부족","beifen_xy",1,"xy_desc_beifen","gx_xy"],"2704":["순방영","beifen_xfy",1],"2709":["동선보각","beifen_tsbg",1]};
const factionRequirements={"762":["760","간담상조"],"919":["917","지동도합",3],"920":["917","간담상조"],"992":["990","지동도합"],"993":["990","친밀무간"],"1019":["1017","친밀무간"],"1032":["1030",null,null,1000],"1033":["1030",null,null,2000],"1035":["1030",null,null,5000],"1041":["1030",null,null,15000],"1043":["1030",null,null,40000],"1044":["1030",null,null,40000],"1132":["1130","간담상조"],"1290":["1288","간담상조"],"1291":["1288","간담상조"],"1292":["1288","간담상조"]};
const questVariantGroups=[[86,87],[88,89],[96,97],[101,102],[403,404],[510,512],[511,513],[547,548],[734,735],[1454,737],[768,769],[777,778],[867,868],[881,882,883],[907,908],[912,913],[972,973],[1035,1036],[1041,1042],[1108,1109],[1117,1118],[1120,1121],[1232,1233],[1234,1235,1236],[1437,1438],[2714,2715,2716],[2719,2720],[2721,2722,2723],[1824,1825,1826,1827]];
const companionQuestIds={"400":10015,"410":10014,"415":10012,"420":10011,"425":10013,"430":10031,"435":10029,"440":10030,"445":10032,"450":10034,"455":10038,"460":10042,"465":10044,"470":10045,"475":10046,"480":10048,"485":10028,"490":10052,"495":10041,"500":10050,"507":10056,"510":10039,"512":10039,"515":10037,"520":10055,"525":10033,"530":10025,"535":10026,"540":10027,"545":10024,"550":10040,"555":10057,"560":10059,"562":10053,"565":10060,"570":10062,"572":10063};
const rewardNames={"1:2123":"청룡옥각","1:2129":"주작옥각","1:2128":"현무옥각","1:2497":"파손된 인형","1:6639":"연왕부 서신","1:6640":"검왕각의 하산","1:2997":"회풍무류검 잔편","1:6641":"잔신파지","1:6642":"진법 시련","1:7429":"평안부","1:7371":"삭북금요","1:7417":"문무패","1:7422":"묵운수설","1:9568":"우영이 초상화","1:7421":"어사금산대","1:7428":"춘화추실","1:7241":"흑초금미","2:20060":"철사장","1:2106":"보물지도","2:24020":"경종술","1:2711":"포정지술","1:2748":"단청 체험","1:2121":"보물지도","1:2724":"구혼각 비밀","1:2141":"비취 영롱잔","1:2400":"도폐","1:2232":"이발권","1:6637":"상표","2:30200":"읍옥곤법","1:2795":"나비독경","2:22430":"청아공","1:2409":"완전한 탁본","3:395":"암기기교","1:3520":"혈적자","1:2633":"용호단","1:4603":"제미곤","1:2444":"막금부","1:2442":"장군야연도","3:480":"천무강기","3:309":"오금희","1:4026":"벽린인조","3:617":"파기법","1:9339":"천년일적로","1:7370":"납염 머리띠","1:9258":"뱀 휘슬","1:9824":"결연의 방울","1:2478":"태산석감당","1:2413":"피장단","3:308":"묵학","1:3733":"병형인형Ⅰ","1:2279":"을형인형","1:2994":"태허도결 잔편","1:2337":"동황장여도","1:2649":"자청금단","1:2636":"익신단","3:310":"팔단금","2:22300":"영난공","1:9507":"안반수의경","1:9527":"문심 요의","1:5741":"조청산","1:3512":"파도석","1:2884":"취어창만","1:2885":"고산유수","1:2630":"무상단","1:2140":"헝겊 천","1:2635":"웅백단","1:5415":"무압반지","2:22170":"원인귀심결","2:20340":"사상검결","1:2134":"오색독충","2:22090":"삼음최심공","1:2211":"마름모 돌덩이","2:20320":"백화창법","2:20460":"열양신장","2:22220":"이화결","1:7278":"자심대","1:4431":"설주","2:24270":"축풍영유보","2:24440":"안란수미결","1:4424":"교룡보도","1:2774":"내공 주석","1:7279":"초롱꽃 화환","3:393":"귀원검의","2:20380":"오옥 검결","1:7210":"호피모자","1:9024":"탕마창의","1:5425":"청형보계","2:20650":"복희도법","1:4430":"복희도","1:2781":"음양진법록","2:20680":"취몽신권","1:2741":"문황경 초본","1:2756":"문황경 잔본","1:2821":"문황경 비본","1:2883":"주광","1:9558":"심도요론","1:2708":"식진록","1:7235":"성녹악추","1:2616":"구전환혼단","2:20350":"혈전오식","1:2814":"화개","2:24240":"천마무","1:5221":"금선의","1:4638":"호익류금당","1:2778":"십방 지지","1:2886":"매화삼롱","2:20420":"분뇌도결","1:3711":"채찍","3:636":"역풍환식","2:20780":"팔면위풍창","2:22440":"선천양기결","2:20660":"밀종대수인","1:7703":"청영면","1:3974":"묵가 목인 도면","1:8411":"도면·옥쇄함","2:22330":"건원공","1:5620":"평안결","1:3518":"철가시","1:3475":"묵침창 도면","1:5972":"의천검"};
Object.assign(rewardNames,{"1:1337":"기인요술","1:1331":"장생결","1:1815":"서자군검","1:1420":"천원락","1:1816":"심음류도술","1:1070":"한석검보","1:1335":"귀운결","1:1033":"쇄허지결","1:1102":"최심단혼","1:1060":"무가곤보","1:1228":"용상반야공·상","1:1330":"용상반야공·하","1:1080":"진운창보","1:1831":"만도수"});
const own=(o,k)=>o!=null&&Object.prototype.hasOwnProperty.call(o,k);
// Preserve text-valued flags and reject malformed numeric records before comparison.
function unwrapValue(v){if(v!==null&&typeof v==='object'){for(const k of ['Value','value','V','v','Num','num'])if(own(v,k))return unwrapValue(v[k]);return null;}return v;}
function scalar(v){v=unwrapValue(v);if(v==null||typeof v==='string'&&!v.trim())return null;if(typeof v==='boolean')return Number(v);if(typeof v!=='number'&&typeof v!=='string')return null;const n=Number(v);return Number.isFinite(n)?n:null;}
function branchStep(v){v=unwrapValue(v);if(typeof v==='boolean'||typeof v==='string'&&!v.trim())return null;const n=scalar(v);return Number.isInteger(n)?n:null;}
function terms(req){return Array.isArray(req)?(Array.isArray(req[0])?req:[req]).filter(Array.isArray):[];}
function compare(a,op,b){if(a===null||b===null)return null;switch(op){case'==':return a===b;case'!=':case'~=':return a!==b;case'>=':return a>=b;case'<=':return a<=b;case'>':return a>b;case'<':return a<b;default:return null;}}
function readRoot(s){
 // Save imports may combine the array envelope with the data envelope.
 // Resolve both before any state/ledger/recurring checks, without modifying input.
 const seen=new Set();
 while(s&&typeof s==='object'&&!seen.has(s)){
  seen.add(s);
  if(Array.isArray(s)){s=s[0];continue;}
  if(s.MainRole&&typeof s.MainRole==='object'&&!Array.isArray(s.MainRole))return s;
  if(s.data&&typeof s.data==='object'){s=s.data;continue;}
  break;
 }
 return s;
}
function flagsOf(s){const x=s?.globalVariable??s?.GlobalVariable??{};if(Array.isArray(x)){const m=new Map();for(const row of x){if(!row||typeof row!=='object'||(row.Key??row.key)==null)continue;const k=String(row.Key??row.key),v=unwrapValue(row);m.set(k,m.has(k)&&!Object.is(m.get(k),v)?null:v);}return Object.fromEntries(m);}return x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,unwrapValue(v)])):{};}
function titleText(v){if(String(v??'').trim()==='劫镖劫匪')return '표차 습격 도적';return String(v??'').replace(/#[0-9a-fA-F]{6}#/g,'').replace(/^(?:\[(?:서브|차선|차선임무|지선임무)\]|「(?:차선|지선)」|차선임무[·・])\s*/,'').replace(/\[소형 세력\]|【작은 세력】/g,' · 소형 세력').replace(/^\[([^\]]+)\]$/,'$1').trim();}
function rewardList(raw){return terms(raw).filter(a=>[1,2,3].includes(Number(a[0]))).map(a=>({kind:Number(a[0]),id:String(a[1]),count:scalar(a[2]),name:rewardNames[a[0]+':'+a[1]]??null}));}
const delegatedSpecs={"101":["심원탐초","단풍곡 약초 창고에 필요한 약초를 찾아 전달"],"105":["화안금정","계곡 내 수상한 사람을 조사하여 붙잡기"],"106":["홍로숙주","매령에서 매화 채집",[["class_jilegu",2]]],"107":["책의 향기","유주 서점에서 경화연 최신 호를 구해 전달"],"108":["수선의 길","사투대 절벽 쪽 파손된 목교 수리"],"109":["수선의 길","절벽 끝 강노의 나무집 수리"],"110":["연단기술","담대의 단약 정제 지원",[["class_jilegu",2]]],"111":["보수의 영섬","밤에 설련에서 한빙 누에를 잡아 영수동으로 전달"],"112":["산해진미","유주 사냥꾼 노씨에게 푸른 뱀을 구매해 전달",[["class_jilegu",2],["dtdzhg_szhw",0]]],"113":["풍도애사","강가에서 삼륜화를 채집하여 전달"],"114":["풀리지 않는 수수께끼","백산에서 실종된 산송장 무리의 행방 조사"],"115":["지난날의 원한","백산에서 발견된 공절곡 관련 사건 조사",[["class_jilegu",2]]],"116":["포풍추역","골짜기에서 동료를 살해한 도망자 추적",[["class_jilegu",2]]],"117":["자연의 합주","무은산간 맥상정에서 음률 합주"],"118":["타향 방랑자","고소 연꽃촌의 부친에게 서신 전달"]};
// Korean 60014 jlg_mpwt source records.
function recurringModel(input){
 const s=readRoot(input),hasSave=Boolean(s?.MainRole),flags=flagsOf(s),sect=scalar(s?.MainRole?.MenPai);
 const record=s?.WeiTuoTask||{},ids=x=>Array.isArray(x)?[...new Set(x.map(scalar).filter(v=>v!==null))]:[];
 const accepted=ids(record.accept),posted=ids(record.task),all=[...new Set([...accepted,...posted])];
 const delegated=all.map(id=>{
  // IDs may be reused by another school. Only the exact Jilegu source
  // table can be joined while the current school is Jilegu.
  const def=sect===7?delegatedSpecs[id]:null;
  const conditions=(def?.[2]||[]).map(([k,target])=>({label:k==='class_jilegu'?'극락곡 의뢰 등급 조건':'별도 개방 조건',match:compare(scalar(flags[k]),'==',target)}));
  return {id,name:def?.[0]||'이름 미확인 위탁 임무',detail:def?.[1]||'현재 문파의 원본 의뢰 테이블과 대응되지 않습니다.',accepted:accepted.includes(id),posted:posted.includes(id),known:!!def,conditions};
 });
 return {delegated,accepted:accepted.length,posted:posted.length,hasSave};
}
function catalogModel(input,source=root.NANGMAN_QUEST_60014?.quests||{}){
 const s=readRoot(input),hasSave=Boolean(s?.MainRole),branch=s?.Branch||{},flags=flagsOf(s),sect=scalar(s?.MainRole?.MenPai),sectIds={shaolin:1,taiyi:2,tiandao:3,lingyue:4,canglang:5,jianwang:6,jilegu:7};
 // Original 60014 JHDataCenter.branchGetStep returns -2 for absent branches;
 // getGlobalVariable returns the supplied fallback (normally zero) for absent keys.
 // Do not synthesize defaults when the entire save table was not supplied.
 const branchKnown=s?.Branch!==null&&typeof s?.Branch==='object'&&!Array.isArray(s.Branch);
 const rawFlags=s?.globalVariable??s?.GlobalVariable;
 const flagsKnown=rawFlags!==null&&typeof rawFlags==='object'&&(!Array.isArray(rawFlags)||rawFlags.every(v=>v&&typeof v==='object'&&(v.Key??v.key)!=null));
 const data=Object.values(source).filter(x=>x&&x.id!=null).map(x=>String(x.id)==='495'&&Array.isArray(x.subtask)&&x.subtask.includes(497)&&source[496]?.name==='흑백무상'?{...x,subtask:[...new Set([496,...x.subtask])]}:x),byId=new Map(data.map(x=>[String(x.id),x])),parents=new Map(),refs=new Map();
 for(const x of data){
  for(const id of (Array.isArray(x.subtask)?x.subtask:x.subtask==null?[]:[x.subtask]).map(String)){const list=parents.get(id)||[];list.push(String(x.id));parents.set(id,list);}
  for(const t of terms(x.finish_req)){if(Number(t[0])!==2)continue;const list=refs.get(String(t[1]))||[];list.push(String(x.id));refs.set(String(t[1]),list);}
 }
 // JHTaskBranchNote.isOneCondOK type 4 calls getItemCountNoColor,
 // which sums matching item IDs in getItems (bag), not all storage.
 const dbVersion=scalar(s?.DBVersion);
 const bagCount=id=>{
  const items=s?.Items;
  if(!items||typeof items!=='object')return null;
  const target=scalar(id);
  if(!Number.isSafeInteger(target)||target<=0)return null;
  let n=0;
  for(const item of Object.values(items)){
   const itemId=scalar(item?.ID??item?.id);
   if(!Number.isSafeInteger(itemId)||itemId<=0)return null;
   if(itemId!==target)continue;
   const amount=scalar(item?.Num??item?.num);
   if(!Number.isSafeInteger(amount)||amount<0||!Number.isSafeInteger(n+amount))return null;
   n+=amount;
  }
  return n;
 };
 const mainRows=data.filter(x=>Number(x.type)===1&&terms(x.finish_req).length===1&&Number(terms(x.finish_req)[0][0])===1).sort((a,b)=>Number(terms(a.finish_req)[0][1])-Number(terms(b.finish_req)[0][1]));
 const task=scalar(s?.Task?.id),savedStory=scalar(flags.gt_task_num);
 // 9999999 is a waiting sentinel; it must not mark later unreleased chapters complete.
 // gt_task_num is a stored story marker, not a verified Lua execution condition.
 const marker=task!==null&&task!==9999999&&task>=1000000?task:savedStory!==null&&savedStory>=1000000&&savedStory<9999999?savedStory:null;
 const markerSource=task===9999999?'saved-marker':task!==null&&task>=1000000?'task':'unknown';
 const firstUnfinished=marker===null?null:mainRows.find(x=>Number(terms(x.finish_req)[0][1])>marker)?.id;
 function check(t,row){
  const [typ,key,op,target]=t,type=Number(typ);
  if(type===1){const value=scalar(key);return {type,key:String(key),op:'>=',target:value,actual:marker,match:hasSave?compare(marker,'>=',value):null,known:marker!==null,progress:markerSource==='task'&&String(firstUnfinished)===String(mainRows.find(x=>Number(terms(x.finish_req)[0][1])===value)?.id)};}
  const record=type===2?branch[key]:null;
  const defaulted=type===2&&branchKnown&&!own(branch,key)||type===3&&flagsKnown&&!own(flags,key);
  const actual=type===2?(defaulted?-2:branchStep(record?.step)):type===3?(defaulted?0:scalar(flags[key])):type===4?bagCount(key):null;
  const val=scalar(target);let match=hasSave?compare(actual,op,val):null;
  // These two source records use >= -1 for access to training, not proof of completion.
  if(type===2&&['kjg_sxb','kjg_xyz'].includes(key)&&op==='>='&&val===-1&&actual!==null)match=actual===-1;
  // in_MenPai is shared by the seven schools. The same positive flag is
  // not evidence that a player has joined every school.
  if(type===3&&key==='in_MenPai'){
   const parent=(parents.get(String(row.id))||[]).map(id=>byId.get(id)).find(x=>x?.type2&&sectIds[x.type2]);
   const expectedSect=sectIds[row.type2]??sectIds[parent?.type2];
   if(op==='>='&&val===1&&expectedSect!=null)match=sect===null?null:sect===expectedSect;
   else match=null; // historical negative branch cannot be assigned to a school
  }
  // Only an actual active branch proves an in-progress branch; a positive
  // counter may represent partial progress, not proof of mission acceptance.
  return {type,key:String(key),op:String(op),target:val,actual,match,known:actual!==null,defaulted,progress:type===2&&actual!==null&&actual>=0,branchDone:type===2&&actual===-1,record};
 }
 function describeCondition(c,row){
  if(c.type===1)return '주요 이야기 진행 기준';
  if(c.type===2){
   const related=(refs.get(c.key)||[]).map(id=>byId.get(id)).filter(x=>x&&String(x.id)!==String(row.id)&&Number(x.type)!==99);
   const n=related.length===1?titleText(related[0].name):'관련 임무 진행';
   return n;
  }
  if(c.type===4)return c.key==='9156'?'고서 가방 보유 수량':'가방 아이템 보유 수량';
  if(c.type===3){
   if(c.key==='in_MenPai')return '해당 문파 가입 여부';
   if(/^get_/.test(c.key))return '특수 보상 획득 조건';
   if(/^quick_/.test(c.key))return '관문 통과 턴 기록';
   if(/^Class_|^beifen_/.test(c.key)||Object.values(factionSpecs).some(f=>f[1]===c.key))return '세력 개방 단계';
   if(/^num_|^win_/.test(c.key))return '누적 수행 횟수';
   if(/^read_/.test(c.key))return '독서 완료 조건';
   if(/^buyshop_/.test(c.key))return '상품 구매 조건';
   if(/^exp_/.test(c.key))return '수련·경험치 조건';
   return '별도 진행 조건';
  }
  return '추가 판정 조건';
 }
 const rows=data.map(x=>{
  const id=String(x.id),conditions=terms(x.finish_req).map(t=>check(t,x)),all=conditions.length>0&&conditions.every(c=>c.match===true);
  const anyActive=conditions.some(c=>c.progress);
  const someDone=conditions.some(c=>c.branchDone);
  const variant=someDone&&conditions.some(c=>c.type!==2&&c.match===false);
  const direct=hasSave&&String(s?.Task?.id)===id&&task!==9999999;
  let state=all?'done':direct||(!variant&&anyActive)?'active':'before';
  if(!hasSave)state='before';
  const noProof=conditions.some(c=>c.match===null)||!conditions.length;
  const partial=conditions.some(c=>c.match===true);
  const evidence=all?'완료 조건 일치':variant?'분기 선택 조건 불일치':state==='active'?'진행 기록 확인':partial?'일부 조건 충족':noProof?'기록 또는 판정 조건 미확인':'완료 조건 미충족';
  const p=parents.get(id)||[],guide=/^※|^(?:해금 조건|개방 조건|필요 물자)$/.test(String(x.name??'').trim());
  const detail=String(x.description??x.desc??'');
  return {id,name:titleText(x.name)||'이름 미확인 임무',type:Number(x.type),type2:x.type2??null,type2name:x.type2name??null,detail,conditions:conditions.map(c=>({...c,label:describeCondition(c,x)})),state,evidence,variant,guide,parents:p,children:(Array.isArray(x.subtask)?x.subtask:x.subtask==null?[]:[x.subtask]).map(String),reward:rewardList(x.special_reward),opening:null};
 });
 const rowMap=new Map(rows.map(x=>[x.id,x]));
 // A catalogue gate can unlock a dungeon without proving it was cleared.
 // Keep all source boss profiles but remove them from independent quest totals.
 const bossIds=new Set();
 for(const [id,key] of Object.entries(dungeonKeys)){
  const row=rowMap.get(id);if(!row)continue;
  const turns=scalar(flags['quick_'+key]),wins=scalar(flags['win_'+key]);
  const cleared=(turns!==null&&turns>0)||(wins!==null&&wins>0);
  const gate=row.conditions.find(c=>c.type===2);
  row.dungeon={turns:turns!==null&&turns>0?turns:null,wins:wins!==null&&wins>=0?wins:null,gate:gate?gate.match===true?true:gate.progress?false:null:null,hasGate:!!gate};
  row.state=cleared?'done':'before';
  row.evidence=cleared?'관문 통과 기록 확인':gate?.match===true?'해금 완료 · 통과 기록 미확인':gate?.progress?'해금 임무 진행 중':turns===0&&wins===0?'통과 기록 없음':'통과 기록 미확인';
  if(!cleared&&gate?.match===true){row.dungeonReady=true;}
  if(!cleared&&gate){row.dungeonOpening={text:'관문 해금 기록과 실제 통과 기록을 구분합니다.',checks:[{label:'관문 선행 해금 임무',actual:gate.match===true?'해금 기록 확인':gate.progress?'선행 임무 진행 중':'해금 기록 미확인',match:gate.match===true?true:gate.progress?false:null}],status:gate.match===true?'candidate':gate.progress?'blocked':'unknown'};}
  for(const childId of row.children){
   const child=rowMap.get(childId);if(!child||child.type!==99)continue;
   bossIds.add(childId);child.bossProfile=true;child.state=row.state;
   child.evidence='관문 보스 자료 · 개별 처치 판정 아님';child.dungeonParent=id;
  }
 }
 const roleArray=v=>Array.isArray(v)?v:v&&typeof v==='object'?Object.values(v):[];
 const owned=new Set([...roleArray(s?.Roles),...roleArray(s?.Leavers)].map(x=>scalar(x?.ID??x?.id)).filter(x=>x!==null));
 for(const row of rows){
  const partner=companionQuestIds[row.id];
  if(['415','420','425'].includes(row.id)&&row.type===2&&partner&&!owned.has(partner)){
   // Shared tutorial completion is not proof that all three mutually exclusive initial companions joined.
   row.state='before';row.evidence='해당 초기 동료 영입 기록 없음';
  }
  if(row.type===2&&partner&&partnerNames[String(partner)])row.name=row.name.replace(/·\s*[^·]+$/,'·'+partnerNames[String(partner)]);
  if(row.type===2&&partner&&owned.has(partner)){
   row.state='done';row.evidence='동료 영입 기록 확인';row.recruited=true;

  }
 }
 // Original NPC disaffiliation writes the time_out_* key only in the
 // confirmed exit block (fun 1137/353/1754/1664/2317/367/267).
 // It proves previous membership, not graduation or reward acquisition.
 const schoolHistory=[
  ['1500','beifen_ShaoLin','time_out_shaolin',null],
  ['1550','Class_Tiandao','time_out_tiandao','1559'],
  ['1600','beifen_LinYue','time_out_lingyue','1616'],
  ['1650','Class_TaiYi','time_out_TaiYi','1664'],
  ['1700','Class_Canglang','time_out_canglang','1714'],
  ['1750','class_jianwang','time_out_jianwang','1763'],
  ['1800','class_jilegu','time_out_jilegu',null]
 ];
 const hasExitRecord=key=>{
  const raw=flags[key];if(typeof raw!=='string'&&typeof raw!=='number')return false;
  const t=scalar(raw);return Number.isSafeInteger(t)&&t>=1000000000&&t<4102444800;
 };
 for(const [id,flag,exitKey,proof] of schoolHistory){
  const r=rowMap.get(id),p=proof?rowMap.get(proof):null;
  if(!hasSave||!r||r.state==='done')continue;
  if(hasExitRecord(exitKey)){
   r.state='done';r.evidence='원본 문파 탈퇴 기록으로 과거 입문 확인';r.formerSect={source:'exit',proof:'문파 탈퇴 기록'};
  }else if(p?.state==='done'&&scalar(flags[flag])===-1){
   r.state='done';r.evidence='과거 문파 활동 완료 기록';r.formerSect={source:'quest',proof:p.name,id:proof};
  }
 }
 // Acquisition is separate from completion: the player may have learned
 // the reward before the final conversation or via another route.
 const currentRoles=[s?.MainRole,...roleArray(s?.Roles)].filter(Boolean);
 const artsOf=r=>['Taolus','Neis','Qings'].flatMap(k=>roleArray(r?.[k]));
 const skillsOf=r=>['LifeSkills','LifeProps'].flatMap(k=>roleArray(r?.[k]));
 const idsOf=list=>new Set(list.map(x=>scalar(x?.ID??x?.id)).filter(x=>x!==null));
 const learned=idsOf(currentRoles.flatMap(artsOf)),skillAcquired=x=>{const lv=scalar(x?.Level??x?.level);return lv===null||lv>0;},masteredSkills=idsOf(currentRoles.flatMap(skillsOf).filter(skillAcquired));
 const formerRoles=roleArray(s?.Leavers).filter(x=>x&&typeof x==='object');
 const formerArts=idsOf(formerRoles.flatMap(artsOf)),formerSkills=idsOf(formerRoles.flatMap(skillsOf).filter(skillAcquired));
 const equipped=currentRoles.flatMap(r=>roleArray(r.Equips));
 const bag=roleArray(s?.Items).concat(roleArray(s?.Equips));
 const stored=roleArray(s?.EncryptDepots).flatMap(d=>roleArray(d?.Depots));
 const itemAmount=x=>{const n=scalar(x?.Num??x?.num);return n===null?1:Math.max(0,n);};
 const validItem=x=>itemAmount(x)>0;
 const held=idsOf(bag.concat(equipped,stored).filter(validItem));
 const quantities=new Map(),uniqueEquip=new Map();
 // Original equipment IDs; stackable items can share OnlyID across depots.
 const questEquipment=new Set([4026,4412,4423,4424,4430,4431,4603,4638,5221,5415,5425,5620,5741,5972,6914,7210,7235,7241,7278,7279,7370,7371,7417,7421,7422,7428,7429,7703]);
 for(const item of bag.concat(equipped,stored)){
  const id=scalar(item?.ID??item?.id);if(id===null||!validItem(item))continue;
  const uid=item?.OnlyID;
  if(questEquipment.has(id)&&uid!=null&&uid!==0&&uid!=='0'&&uid!==''&&typeof uid!=='boolean'){
   const key=id+':'+String(uid),n=itemAmount(item),old=uniqueEquip.get(key)||0;
   if(n>old){uniqueEquip.set(key,n);quantities.set(id,(quantities.get(id)||0)+n-old);}
  }else quantities.set(id,(quantities.get(id)||0)+itemAmount(item));
 }
 const mainArts=artsOf(s?.MainRole);
 const collectionKnown=v=>v!==null&&typeof v==='object';
 const inventoryKnown=collectionKnown(s?.Items)&&collectionKnown(s?.Equips)&&collectionKnown(s?.Roles)&&collectionKnown(s?.EncryptDepots)&&currentRoles.every(r=>collectionKnown(r.Equips))&&roleArray(s?.EncryptDepots).every(d=>collectionKnown(d?.Depots));
 const itemStatus=id=>held.has(id)?true:inventoryKnown?false:null;
 const itemLocation=id=>bag.some(x=>scalar(x?.ID??x?.id)===id&&validItem(x))?'가방':equipped.some(x=>scalar(x?.ID??x?.id)===id&&validItem(x))?'착용 장비':stored.some(x=>scalar(x?.ID??x?.id)===id&&validItem(x))?'보관함':null;
 for(const r of rows){
  const rewardStatus=v=>{
   const id=Number(v.id),required=v.count>0?v.count:1,quantity=v.kind===1?(quantities.get(id)||0):v.kind===2?Number(learned.has(id)):Number(masteredSkills.has(id));
   const former=v.kind===2?formerArts.has(id):v.kind===3?formerSkills.has(id):false;
   return {...v,required,quantity,complete:quantity>=required,former,location:v.kind===1?itemLocation(id):quantity>0?'보유 인물 습득':null};
  };
  r.rewardStatus=r.reward.map(rewardStatus);
  r.rewardEvidence=r.rewardStatus.filter(v=>v.complete);
  r.partialReward=r.rewardStatus.filter(v=>v.quantity>0&&!v.complete);
  r.formerReward=r.rewardStatus.filter(v=>v.former&&!v.complete);
  if(r.state==='before'&&r.rewardEvidence.length){r.evidence='보상 보유·습득 확인 · 임무 완료 미확인';r.acquiredUnconfirmed=true;}
  // This original catalogue entry has a terminal branch but its second
  // predicate is not satisfied; keep the incomplete reward condition visible.
  if(r.id==='1719'&&r.state==='before'&&r.conditions.some(c=>c.branchDone)){
   r.evidence='선행 임무 종료 · 추가 조건 확인 필요';r.terminalUnconfirmed=true;
   // Closing this branch normally coincides with the final reward event.
   // A contradictory or reset extra flag is NOT an active branch.
   r.state='before';
  }
  // Korean 60014 original story events and NPC scripts, independently
  // decoded from Whale/SBV3. These are generic state transitions, not
  // account-specific save values or examples.
  if(hasSave){
   const finish=(reason,condition)=>{
    r.state='done';r.evidence='원본 실행 조건으로 완료 확인';r.completionOverride=reason;r.acquiredUnconfirmed=false;
    if(condition){condition.originalMatch=condition.match;condition.match=true;condition.effectiveReason=reason.join(' · ');}
   };
   const describe=(label,next)=>{r.sourceStage={label,next};};
   // The original catalogue and decoded qjd_lyk stage guides describe four
   // consecutive story chapters. A later chapter proves the preceding story
   // was resolved, not necessarily that a separately tracked item was claimed.
   if(['1434','1435','1436','1437','1438','1439'].includes(r.id)){
    const record=branch.qjd_lyk,step=branchStep(record?.step);
    const knownStep=step===-1||(step!==null&&step>=0&&step<=36);
    const later=min=>knownStep&&(step===-1||step>=min);
    const setStoryDone=reason=>{
     if(r.state==='done')return;
     r.state='done';r.evidence='후속 이야기 진입으로 선행 이야기 완료 확인';r.completionOverride=[reason,'별도 보상 수령 여부는 도감 조건과 구분'];r.acquiredUnconfirmed=false;
    };
    if(r.id==='1435'&&later(1))setStoryDone('대설산 이후 남양 이야기 진입');
    // 60014 event 790: at step 14, grant item 3974 and reputation,
    // advance to 15, unhint and write sb_qjmaze_reward1=1 in the
    // same execution block. Step 15 is already the reward boundary.
    if(r.id==='1436'&&step===15&&r.state!=='done'){
     finish(['새북 기관성 보상 지급 후 15단계 진입 기록'],r.conditions.find(c=>c.key==='sb_qjmaze_reward1'));
     describe('새북 기관성 보상 지급 완료','용천진 후속 이야기는 별도 임무');
    }else if(r.id==='1436'&&later(16))setStoryDone('새북 이후 용천진 이야기 진입');
    if(knownStep&&step>=0){
     const chapter=step===0?'1435':step<=14?'1436':step===15?null:step<=23?'1437':step===24?null:'1439';
     const c=r.conditions.find(c=>c.key==='qjd_lyk');
     if(c&&r.id!==chapter)c.progress=false;
     if(r.id==='1434'&&r.state!=='done'){
      r.state='before';r.branchReview=true;r.evidence='천기 유적 전체 이야기 진행 중 · 현재 장 확인';
     }else if((r.id==='1437'||r.id==='1438')&&step===15&&r.state!=='done'){
      // Original event 243 starts chapter 3 at step 16 on entering
      // Longquan (5,10). The preceding stage is not acceptance.
      r.state='before';r.branchReview=true;r.evidence='새북 이야기 완료 · 용천진 후속 사건 대기';
      describe('용천진 이야기 수락 전','용천진 (5,10)에서 후속 사건 확인 · 서버 개방 조건 별도 확인');
     }else if(r.id==='1439'&&step===24&&r.state!=='done'){
      // Original qjd_lyk_23 (record 7271) advances to 24, un-hints
      // the journal and schedules lqz_maze_wait for 1800 seconds.
      // Stage 24 is not acceptance of the Nanling chapter.
      r.state='before';r.branchReview=true;r.evidence='용천진 이야기 완료 · 남령 후속 사건 대기';
      describe('남령 이야기 수락 전','용천진 사건 종료 후 원본 30분 대기 · 남령 (2,17), 게임 내 시간 및 서버 개방 조건 확인');
     }else if(r.id===chapter&&r.state!=='done'){
      r.journalConditions=[{type:2,key:'qjd_lyk',record,actual:step,progress:true,branchDone:false}];
      if(journalShown(record?.hint)){
       r.state='active';r.evidence='원본 천기 유적 현재 이야기 진행 기록';
       const phase=journalStage('qjd_lyk',step);if(phase)describe(phase.name,phase.detail);
      }else if(r.state==='before'){r.branchReview=true;r.evidence='천기 유적 현재 장 진행 기록 · 임무 목록 표시 미확인';}
     }else if(r.state==='active'){
      r.state='before';r.evidence='천기 유적 선행 이야기 진행 중';
     }
    }
   }
   // Daxueshan: event 1162 creates and fills the main depot before
   // setting reward1=1. Event 3757 writes reward1=2 only after it is empty.
   if(r.id==='1435'&&r.state!=='done'){
    const entry=scalar(flags.dxs_maze_enter),reward=scalar(flags.dxs_qjmaze_reward1),pre=scalar(flags.dxs_maze_lyk);
    const box=s?.EncryptDepots?.dxs_qjmaze_rewardbox1?.Depots;
    const boxKnown=box!==null&&typeof box==='object';
    if(entry===5&&reward===1&&boxKnown&&Object.keys(box).length===0){
     finish(['대설산 기관성 통과 및 주 보물상자 수령 완료 · 완료값 갱신 전'],r.conditions.find(c=>c.key==='dxs_qjmaze_reward1'));
     describe('대설산 주 보물상자 수령 완료','');
    }else if(entry===5&&reward===1){
     if(boxKnown){r.state='active';r.evidence='대설산 기관성 주 보물상자 보상 남음';}
     else if(r.state==='before'){r.branchReview=true;r.evidence='대설산 기관성 통과 · 보물상자 수령 여부 미확인';}
     describe('대설산 주 보물상자','기관성 (16,22) 주 보물상자 확인');
    }else if([1,2,3].includes(pre)&&r.state==='before'){
     r.branchReview=true;r.evidence='대설산 기관성 선행 사건 진행 기록';
     describe('유연강의 행방',pre===1?'성도 객잔에서 유연강 소식 문의':pre===2?'성도 후속 사건 확인':'대설산 반공호 부근 유연강과 대화');
    }
   }
   // Event 5188 only enables the Namyang conversation when both Daxueshan
   // completion flags are satisfied and qjd_lyk is still at step 0.
   // The original step-0 journal refers to Daxueshan, not the next chapter.
   if(['1435','1436'].includes(r.id)&&branchStep(branch.qjd_lyk?.step)===0&&scalar(flags.dxs_maze_enter)===5&&scalar(flags.dxs_qjmaze_reward1)===2){
    if(r.id==='1435'&&r.state==='done'){
     const record=branch.qjd_lyk;
     r.journalConditions=[{type:2,key:'qjd_lyk',record,actual:0,progress:true,branchDone:false}];
     describe('대설산 기관성 완료','남양 후속 사건은 별도 임무');
    }
    if(r.id==='1436'&&r.state==='before'){
     const met=scalar(flags.qjd_lyk_30190)===1;
     r.evidence=met?'남양 어린 거지와 대화 완료 · 객잔 후속 대화 전':'대설산 선행 완료 · 남양 후속 사건 시작 전';
     describe('남양에서 종적을 찾습니다',met?'남양 객잔 점원에게 유연강의 소식 문의':'남양도 (28,20)의 어린 거지에게 유연강 소식 문의');
    }
   }
   // Event 2966 writes the original counters, matching text, and legacy
   // completion flag together. Event 2930 gates second research on
   // first completion; the core gate requires all three basic trials.
   // Explicit contradictory legacy flags are not overwritten.
   if(['1174','1175','1176','1177'].includes(r.id)){
    // GetP in these original tables defaults absent numeric keys to zero.
    // Do not conflate an absent key in a supplied table with malformed data.
    const questFlag=k=>own(flags,k)?scalar(flags[k]):flagsKnown?0:null;
    const core=questFlag('qjd_core_finish'),rank=questFlag('qjd_rank_finish');
    const countMatches=(key,label)=>{
     const n=scalar(flags[key]),str=flags[label];
     return Number.isInteger(n)&&n>0&&typeof str==='string'&&Number(/^\s*([1-9][0-9]*)\s*회\s*연구\s*완료\s*$/.exec(str)?.[1])===n;
    };
    // qjd_study (423) sets reward_yunxing / reward_caokong after the
    // corresponding study report is read and the exit is used. These
    // prove reaching the reward stage, not actual possession of a prize.
    const firstReported=scalar(flags.qjd_reward_yunxing)===1;
    const secondReported=scalar(flags.qjd_reward_caokong)===1;
    const first=scalar(flags.qjd_deep_yunxing)===1||!own(flags,'qjd_deep_yunxing')&&(countMatches('qjd_yunxing_num','qjd_deep1_text')||firstReported);
    const second=scalar(flags.qjd_deep_caokong)===1||!own(flags,'qjd_deep_caokong')&&(countMatches('qjd_caokong_num','qjd_deep2_text')||scalar(flags.qjd_pass)===1||secondReported);
    const recovered={
     // qjd_jump enables the core lever only after all three basic trials,
     // and allows deep study only after core completion. When BOTH legacy
     // keys are absent, the later study proof establishes the earlier rank.
     '1174':['qjd_rank_finish',core===1||core===2||!own(flags,'qjd_core_finish')&&(first||second),'천기핵심 또는 심화 연구 기록으로 기본 시험 통과 확인'],
     '1175':['qjd_core_finish',first||second,'원본 심화 연구는 천기핵심 통과 후에만 가능'],
     '1176':['qjd_deep_yunxing',first||second,'원본 운행 연구 완료 기록 또는 조작 연구 완료'],
     '1177':['qjd_deep_caokong',second,'원본 조작 연구 완료 횟수·문구 또는 전체 관문 통과 기록']
    }[r.id];
    if(r.state!=='done'&&flagsKnown&&!own(flags,recovered[0])&&recovered[1]){
     finish([recovered[2]],r.conditions.find(c=>c.key===recovered[0]));
    }
    if(r.id==='1175'){
     if(r.state==='done'&&core===1)describe('천기핵심 기관 파훼 완료','천기밀고 개방 및 보상 수령은 별도 확인');
     if(r.state==='done'&&core===2)describe('천기밀고 개방 완료','보상 수령 여부 별도 확인');
     if(r.state==='before'&&[1,2,3].includes(rank)){
      r.state='active';r.evidence='천기탑 기본 시험 통과 단계 확인';
      describe('기본 기관술 시험 '+rank+'/3단계',rank===3?'묵학 200 이상으로 천기핵심 시험 도전':'다음 기본 기관술 시험 도전');
     }
     // qjd_jump (2930): activating the initial trial writes rank=1,
     // finish_num=0 and rank_set=1 before the first clear. Exiting or
     // sleep clears rank_set and sets finish=1; counters alone are stale.
     // qjd_init (2966): basic tiers require exactly 7, 6, and 5
     // rooms respectively. The fifth-room boundary belongs to the third
     // tier and deep studies, not the initial trial.
     const trial=scalar(flags.qjd_rank),rooms=[0,7,6,5][trial];
     if(r.state!=='done'&&[0,1,2].includes(rank)&&trial===rank+1&&rooms&&scalar(flags.qjd_rank_set)===1&&scalar(flags.qjd_finish)!==1&&!(scalar(flags.qjd_rank_core)>0)&&!(scalar(flags.qjd_rank_deep1)>0)&&!(scalar(flags.qjd_rank_deep2)>0)){
      const n=questFlag('qjd_finish_num');
      if(Number.isInteger(n)&&n>=0&&n<rooms){
       r.state='active';r.evidence='원본 '+['','초급','중급','고급'][trial]+' 기관 시험 작동 기록';
       describe(['','초급','중급','고급'][trial]+' 기관술 시험','기관실 '+n+'/'+rooms+'개 해제');
      }else if(n===rooms){
       r.branchReview=true;r.evidence='기관실 '+rooms+'개 해제 · 시험 통과 기록 갱신 전';
       describe(['','초급','중급','고급'][trial]+' 기관술 시험','최종 시험 통과 처리 확인');
      }
     }
     if(r.state==='active'&&rank===3&&scalar(flags.qjd_rank_core)===1&&scalar(flags.qjd_rank_set)===1&&scalar(flags.qjd_finish)!==1){
      describe('천기핵심 시험 진행','천기핵심 기관 파훼');
     }
    }
    if(r.id==='1176'||r.id==='1177'){
     const firstStudy=r.id==='1176',ownStage=questFlag(firstStudy?'qjd_rank_deep1':'qjd_rank_deep2'),otherStage=questFlag(firstStudy?'qjd_rank_deep2':'qjd_rank_deep1'),n=questFlag('qjd_finish_num');
     if(r.state==='before'&&core>=1&&ownStage===1&&otherStage===0&&scalar(flags.qjd_rank_set)===1&&scalar(flags.qjd_finish)!==1&&Number.isInteger(n)&&n>=0&&n<=5){
      if(n<5){r.state='active';r.evidence='원본 심화 연구 기관 활성화 기록';}
      else{r.branchReview=true;r.evidence='기관실 5개 해제 · 최종 연구 완료값 확인 필요';}
      describe(firstStudy?'운행 연구':'조작 연구',n<5?'기관실 '+n+'/5개 해제':'최종 연구 완료 처리 확인');
     }
     if(r.state==='done'){
      const reported=firstStudy?firstReported:secondReported;
      if(reported)describe(firstStudy?'운행 연구 보고 후 보상 단계 도달':'조작 연구 보고 후 보상 단계 도달','밀고 보물의 실제 수령 여부는 별도 확인');
      else if((firstStudy?first:second)&&scalar(flags.qjd_study_report)===1&&ownStage===1&&otherStage===0){
       describe(firstStudy?'운행 연구 완료':'조작 연구 완료','연구 기록 확인 완료 · 밀고 보상 단계 별도 확인');
      }
     }
    }
   }
   // Newer Korean save schemas record deep research separately from the
   // 60014 catalogue. Require explicit first-research completion text AND
   // a positive count and completion record. Do not infer the second study
   // from the first, or override a contradictory explicit legacy predicate.
   if(r.id==='1176'&&r.state!=='done'&&!own(flags,'qjd_deep_yunxing')){
    const n=scalar(flags.qjd_deep1_num),complete=scalar(flags.qjd_deep_finished),label=flags.qjd_deep_text1;
    const textCount=typeof label==='string'?Number(/^\s*([1-9][0-9]*)\s*회\s*연구\s*완료\s*$/.exec(label)?.[1]):NaN;
    if(Number.isInteger(n)&&n>0&&Number.isInteger(complete)&&complete>0&&textCount===n){
     r.state='done';r.evidence='저장된 첫 심화 연구 완료 기록 확인';r.completionOverride=['첫 심화 연구 완료 문구 및 누적 횟수 일치','기존 도감 필드와 다른 저장 형식'];r.acquiredUnconfirmed=false;
     for(const c of r.conditions)c.legacyReview=true;
     describe('운행 연구 완료','');
    }else if(n>0||complete>0||Number.isFinite(textCount)){
     r.versionReview=true;r.evidence='심화 연구 관련 저장 기록 · 완료 조건 재확인';
    }
   }
   const depot=s?.EncryptDepots?.fmz_taiqingdan;
   const contents=depot?.Depots;
   const depotKnown=contents!==null&&typeof contents==='object';
   if(r.id==='707'){
    const value=scalar(flags.fmz_Taiqing);
    if(value!==null&&value>=99)describe('연단로 보상 수령 완료','');
    else if(value===1){
     // fmz_taiqingdan and general refresh check GetDepotCount == 0.
     // The saved flag can lag behind the empty depot; absence is not empty.
     if(depotKnown&&Object.keys(contents).length===0){
      finish(['연단로 보관함의 보상 모두 수령','완료값 갱신 전 저장 가능'],r.conditions.find(c=>c.key==='fmz_Taiqing'));
      describe('연단로 보상 수령 완료','');
     }else{
      describe(depotKnown?'연단로 보상 수령 전 또는 일부 남음':'태청관 벽의 단서 확인','노군산 연단로에서 보상 확인');
      if(depotKnown&&Object.keys(contents).length>0){r.state='active';r.evidence='연단로에 아직 남은 보상 기록';}
       else if(!depotKnown){
        // Source clue flag is known, but the missing depot cannot distinguish claimed from pending rewards.
        r.branchReview=true;r.evidence='연단로 조사 기록 확인 · 보상 수령 여부 미확인';
       }
     }
    }
   }
   if(r.id==='711'){
    const value=scalar(flags.branch_swz_yaojiu);
    // 30938_8: 1, NPC recipe dialogue: 2, give_30938: 100.
    // The wine-jar search flag is NOT a completion marker.
    if(value===100)describe('사담약주 전달 및 제미곤 지급 완료','');
    else if(value===1||value===2){
     r.state='active';r.evidence='원본 기준 최종 약주 전달 기록 미확인';
     describe(value===1?'고질병 의뢰 대화':'약주 제조법 안내 완료','기흔책에게 사담약주 전달 · 일반 약주는 최종 보상 조건이 아님');
    }
   }
   if(r.id==='1200'){
    const value=scalar(flags.yz_shizhen);
    // 33640_8 / give_33640: delivery 1->2, wait 2->3,
    // inquiry 3->4, delivery 4->5, wait 5->6, inquiry 6->7,
    // delivery of Wenhuangjing first volume 7->8 + Shizhenlu.
    const stages={1:['논화 요청','논화 전달'],2:['논화 전달 완료','2시간 후 다음 의뢰 · 주인공 35급 이상'],3:['다음 의뢰 대기 완료','35급 이상에서 양문신과 대화'],4:['고악잡편 요청','고악잡편 전달'],5:['고악잡편 전달 완료','2시간 후 다음 의뢰 · 주인공 50급 이상'],6:['다음 의뢰 대기 완료','50급 이상에서 양문신과 대화'],7:['문황경 초본 요청','문황경 초본 전달 후 식진록 수령'],8:['식진록 지급 완료','']};
    if(stages[value]){
     describe(...stages[value]);
     if(value!==8){r.state='active';r.evidence=value===7?'원본 기준 최종 서적 전달 기록 미확인':'원본 임무 진행 단계 확인';}
    }
   }
   // The source catalogue checks a global flag, but the original quest journal
   // uses a separate BranchOpenStep/BranchHint record. Keep this relation
   // distinct from finish_req, so a journal record does not rewrite completion.
   const flagJournal={'901':['hz_ZanZi',1,'복숭아나무 비녀 전달 완료'],'1759':['jwg_zhenpai_zg',9,'검왕각 진파무학 습득 참여 자격 획득']}[r.id];
   if(flagJournal){
    const [key,maxStep,completeLabel]=flagJournal,record=branch[key],step=branchStep(record?.step),value=scalar(flags[key]);
    if(record&&step!==null)r.journalConditions=[{type:2,key,record,actual:step,progress:step>=0&&step<=maxStep,branchDone:step===-1}];
    // Event 3369 is the only explicit hairpin close writer found in the
    // 60014 event/fun/branch key audit. It writes the completion flag in
    // the same command. Recover absent legacy flags, not conflicting ones.
    if(r.id==='901'&&step===-1&&flagsKnown&&!own(flags,key)&&r.state!=='done'){
     finish(['비녀 반환 시 분기 종료 및 완료값 동시 기록 · 기존 완료값 누락'],r.conditions.find(c=>c.key===key));
    }
    if(r.state==='done')describe(completeLabel,'');
    else if(r.id==='1759'&&step===0){
     r.branchReview=true;r.evidence='검왕각 제자의 안내 기록 · 항인광 대화 전';
     describe('검왕각 진파 임무 개방','기린각에서 항인광과 대화하여 임무 수락');
    }
    else if(step>=1&&step<=maxStep&&journalShown(record?.hint)){
     r.state='active';r.evidence='원본 임무 목록 수락·진행 기록';
     const phase=journalStage(key,step);
     if(phase)describe(phase.name,key==='hz_ZanZi'&&value===1?'당부인에게 복숭아나무 비녀 전달':phase.detail);
    }else if(step>=1||step===-1){
     r.branchReview=true;r.evidence=step===-1?'분기 종료 · 원본 완료값 확인 필요':'내부 진행 기록 · 임무 단계 확인 필요';
     if(step===-1)r.terminalUnconfirmed=true;
    }
   }
   // The original hqt_task_step and step_px writers use differently named
   // journal branches. Link them without changing the original finish_req.
   // Restored branch 7390 sets ylg_book=1 before entering step 55.
   // Only the independently identified later stages are used as proof;
   // a closed or unfamiliar branch alone does not prove this milestone.
   if(r.id==='736'&&r.state!=='done'&&[55,56,200,201].includes(branchStep(branch.lxz_ylg?.step))){
    finish(['야낭곡 첫 이야기 종료 후 후속 단계 진입 기록'],r.conditions.find(c=>c.key==='ylg_book'));
   }
   const linkedJournalSpecs={
    '955':[['hqt_pretask',[0,1,2,3,4,5,7,8,9,10,11,12,13,14,15,16,17,18,99]],['hqt_challenge',[0,1]]],
    '1560':[['td_px',[0,1]],['td_px2',[0,1,2]]],
    '736':[['lxz_ylg',Array.from({length:55},(_,i)=>i)]],
    '777':[['cz_lindehx',Array.from({length:13},(_,i)=>i)]],
    '1033':[['gyd_kbs',[0]]]
   }[r.id];
   if(linkedJournalSpecs){
    const records=linkedJournalSpecs.flatMap(([key,steps])=>{
     const record=branch[key],step=branchStep(record?.step);
     // The Wild Wolf Valley branch continues after the first catalogue milestone.
     // Do not consume a later, genuinely listed journal as stale earlier progress.
     if(r.id==='736'&&step!==null&&step>=55)return [];
     return record&&step!==null?[{type:2,key,record,actual:step,progress:steps.includes(step),branchDone:step===-1}]:[];
    });
    r.journalConditions=records;
    const listed=records.filter(c=>c.progress&&journalShown(c.record.hint));
    const flag=scalar(flags[{'955':'hqt_task_step','1560':'step_px','736':'ylg_book','777':'linde_move','1033':'gyd_zx_kbs'}[r.id]]);
    if(r.state==='done')describe({'955':'호추 시험 최종 보상 처리 완료','1560':'표설도결 10중 개방 완료','736':'야낭곡 첫 이야기 및 서적 교환 개방 완료','777':'임덕의 서신 수령 완료','1033':'광반생 구출 완료'}[r.id],'');
    else if(listed.length){
     r.state='active';r.evidence='원본 임무 목록 진행 기록';
     const phase=listed.length===1&&journalStage(listed[0].key,listed[0].actual);
     if(phase)describe(phase.name,phase.detail);
    }else if(r.id==='1560'&&(flag===1||flag===2)){
     r.state='active';r.evidence='원본 표설도결 수련 단계 확인';
     describe(flag===1?'표설도결 초기 구결 습득':'표설도결 7중 개방','초유광과 대화하여 후속 수련 조건 확인');
    }else if(r.id==='777'&&branchStep(branch.cz_lindehx?.step)===-1&&(flag===1||(flagsKnown&&(flag===0||!own(flags,'linde_move'))&&scalar(flags.ld_jdd)===1))){
     // cz_lindehx_10 (3698) sets ld_jdd=1, closes the branch,
     // and schedules linde_move=1 after 7200 seconds. fun 462
     // then delivers the letter and increments linde_move to 2.
     const ready=flag===1;
     r.state='active';r.evidence=ready?'임덕의 후속 서신 수령 전':'원본 분기 종료 · 후속 서신 대기';
     describe('임덕의 서신',ready?'창주 약방에서 후속 대화 확인':'원본 2시간 대기 후 창주 약방에서 임덕의 소식 확인');
    }else if(r.id==='1033'&&(flag===1||flag===2)){
     r.state='active';r.evidence='원본 귀운도 의뢰 진행값 확인';describe('광반생의 의뢰',flag===1?'동해에서 실종된 귀운도 제자 수색':'의뢰 후속 사건 진행');
    }else if(records.some(c=>c.progress||c.branchDone)){
     r.branchReview=true;
     if(r.state==='before')r.evidence='관련 내부 분기 기록 · 완료값 미확인';
    }
   }
   // cbs_treasure_js only toggles the map firefly objects and cycles 0/1;
   // its existence is not acceptance or completion of the cliff treasure.
   // The actual quest state is advanced by statue, notebook and search events.
   if(r.id==='1229'){
    const value=scalar(flags.cbs_stone_statue);
    const stages={1:['여신 석상 복원','수기의 내용 확인'],2:['수기 확인','백산 취용천 주변 조사'],3:['석상 관련 조사 진행','남은 단서 확인'],4:['절벽의 구멍 발견','관련 물품 사용하여 보물 확인'],5:['절벽 보물 획득 완료','']};
    if(stages[value]){
     describe(...stages[value]);
     if(value!==5&&r.state!=='done'){r.state='active';r.evidence='원본 보물찾기 진행값 확인';}
    }
   }
   // Original event 257 advances the catalogue counter on search, but
   // closes/unhints the quest only after xsg_corpsebox has been emptied.
   if(r.id==='1611'){
    const record=branch.lyg_NeiGongY,step=branchStep(record?.step),value=scalar(flags.xsg_corpse);
    const box=s?.EncryptDepots?.xsg_corpsebox?.Depots;
    const boxKnown=box!==null&&typeof box==='object',remaining=boxKnown?Object.values(box):null;
    const empty=boxKnown&&remaining.length===0;
    const listed=step!==null&&step>=0&&step<=6&&journalShown(record?.hint);
    if(record&&step!==null)r.journalConditions=[{type:2,key:'lyg_NeiGongY',record,actual:step,progress:step>=0&&step<=6,branchDone:step===-1}];
    if(listed&&(!empty||value===null||value<5)){
     r.state='active';r.evidence=value!==null&&value>=5?(boxKnown?'도감 완료 조건 충족 · 해골 보상 남음':'도감 완료 조건 충족 · 보상 수령 미확인'):'원본 영월 임무 목록 진행 기록';
     const phase=journalStage('lyg_NeiGongY',step);
     if(phase)describe(phase.name,value!==null&&value>=5?'현소각 해골 보관함 보상 확인':phase.detail);
    }else if(r.state==='done'){
     describe('영월의 옛일 도감 완료',empty?'해골 보관함 비어 있음':step===-1?'임무 분기 종료 확인':'보상 수령 기록 별도 확인');
    }else if(step!==null&&step>=0&&step<=6){
     r.branchReview=true;r.evidence='영월의 옛일 내부 분기 기록';
    }
   }
   // The catalogue describes feature unlock milestones, not the later
   // unrelated story branches that share their NPC dialogue table.
   if(r.id==='646'&&r.state==='done'){
    const v=scalar(flags.guishi_ly_dating);
    describe(v===1?'유령도시 정보 획득':'유령도시 우물 발견',v===1?'낙양 (27,31) 우물 조사':'자시 이후 우물 아래 뱃사공 확인');
   }
   if(r.id==='700'&&r.state==='done')describe('봉명서원 장서재 출입 개방','장서재에서 서책 보관 가능');
   if(r.id==='1109'&&r.state==='done')describe('본편 조건에 따른 검의 다툼 생략','오검대에서 검법 수련 조건 확인');
   // The first silk milestone ends at step 3, and the second quest
   // owns steps 6-15. Steps 4/5 are not accepted follow-up missions.
   if(r.id==='1110'){
    const record=branch.cd_shuxiu,step=branchStep(record?.step);
    // Restored branch 9739 writes cd_shuxiukq before advancing to step 4.
    // Branch 1805 delivers the later hat and closes the same story.
    // Even when the older unlock flag is absent, these explicit later
    // stages establish completion of the first silk commission.
    if(r.state!=='done'&&(step===-1||(step!==null&&step>=4&&step<=15))){
     finish(['병풍공작도 완료 후 후속 봉제 이야기 진입 기록'],r.conditions.find(c=>c.key==='cd_shuxiukq'));
    }
    if(step!==null&&step>=0&&step<=3){
     r.journalConditions=[{type:2,key:'cd_shuxiu',record,actual:step,progress:true,branchDone:false}];
     if(r.state!=='done'&&journalShown(record.hint)){
      r.state='active';r.evidence='원본 촉의 보물 진행 기록';
      const phase=journalStage('cd_shuxiu',step);if(phase)describe(phase.name,phase.detail);
     }else if(r.state==='before')r.branchReview=true;
    }
    if(r.state==='done')describe('촉의 보물 완료 · 비단가게 기능 개방','후속 이야기는 별도 임무');
   }
   if(r.id==='1111'){
    const c=r.conditions.find(c=>c.key==='cd_shuxiu');
    if(c?.progress&&c.actual<6){
     c.progress=false;r.state='before';r.evidence='촉의 보물 선행 단계 · 후속 의뢰 수락 전';
    }
   }
   // Feitian stream treasure is an independent global state machine.
   if(r.id==='1141'){
    const value=scalar(flags.tresurehunting_qc),stages={1:['비천구 보물 단서 수락','청성산 비천구 조사'],2:['부러진 거목 발견','거목을 이용해 암벽의 통로 열기'],3:['암벽 통로 개방','동굴 안에서 보물 조사'],4:['동굴 보물 조사','마지막 보상 수령'],99:['비천구 보물 완료','']};
    if(stages[value]){describe(...stages[value]);if(value!==99&&r.state!=='done'){r.state='active';r.evidence='원본 비천구 보물 진행 단계 확인';}}
   }
   if(r.id==='950'){
    const v=scalar(flags.taz_repairBell);
    if(v===1&&r.state!=='done'){r.state='active';r.evidence='고동종 수리 요청 기록';describe('고동종 수리','끊어진 밧줄 수리 방법 확인');}
    if(v===100&&r.state==='done')describe('고동종 수리 완료','');
   }
   // Flag-only quests: the original NPC/event writes establish progress
   // independently of journal branches and of a particular player's save.
   // Final rice/antidote deliveries can bypass intermediate dialogue values.
   // Iron Palm's late-story shortcut writes 8 BEFORE teaching; the
   // catalogue's >=6 comparison alone misclassifies that route.
   if(r.id==='604'){
    const v=scalar(flags.TieSha_Zhang);
    if(v===8){
     const c=r.conditions.find(c=>c.key==='TieSha_Zhang');
     if(c){c.originalMatch=c.match;c.match=false;c.effectiveReason='원본 우회 경로 · 철사장 전수 전';}
     r.state='active';r.evidence='원본 철사장 우회 진행 기록';
     describe('왕씨에게 철사장 단서 확인','남양도 진천무관 서진천에게 철장 문의');
    }
   }
   // Korean 60014 original NPC/event tables, r63 targeted write audit.
   // Catalogue completion may describe discovery or exchange rather than
   // consumption, training, or the subsequent reward container.
   if(r.id==='630'&&r.state==='done')describe('농부에게 해독제 전달 완료','');
   if(r.id==='632'&&r.state==='done')describe('장수재의 세 문제 정답 및 보상 완료','');
   if(r.id==='644'){
    const n=scalar(flags.favour_30530);
    if(Number.isInteger(n)&&n>=1&&n<=10&&r.state!=='done'){
     r.state='active';r.evidence='원본 만두집 선물 누적 기록';
     describe('진만두에게 선물 '+n+'회',n===10?'재료를 한 번 더 전달하여 보상 또는 조리법 선택':'돼지고기 또는 밀가루 전달');
    }else if(r.state==='done')describe('진만두 최종 보상 선택 완료','음식 보상 또는 조리법 중 선택 결과는 별도 확인');
   }
   if(r.id==='1335'){
    const n=scalar(flags.sfj_play);
    if(Number.isInteger(n)&&n>=1&&n<=5&&r.state!=='done'){
     r.state='active';r.evidence='원본 교미금 연주 단계 기록';
     describe('교미금 '+n+'/6곡 연주 완료','다음 곡 연주 · 포기하면 진행 단계 초기화');
    }else if(n===6&&r.state==='done')describe('매화삼롱 악보 지급 완료','');
   }
   if(r.id==='1230'){
    const v=scalar(flags.famulei_cbs),n=scalar(flags.develope_cbs);
    if([1,2,3].includes(v)&&r.state!=='done'){
     r.state='active';r.evidence='원본 산림 농장 건설 진행 기록';
     describe(v===1?'숲지기의 벌목 제안':v===2?'산림 농장 인력 모집':'산림 농장 목재 거래처 확보',
      v===1?'숲지기와 임업장 대화':(n!==null&&n>=0?'현재 누적 '+n+' / 100 · ':'')+(v===2?'인력 모집 후 숲지기에게 보고':'목재 거래처 확보 후 숲지기에게 보고'));
    }else if(v===99&&r.state==='done')describe('산림 농장 건설 완료','');
   }
   if(r.id==='1563'){
    const v=scalar(flags.xfdy_tdm),record=branch.td_caveadv,step=branchStep(record?.step),dream=scalar(flags.tdm_times_xfdy),clue=scalar(flags.mbxg_lxz);
    if(record&&step!==null&&[-1,0,1,2].includes(step))r.journalConditions=[{type:2,key:'td_caveadv',record,actual:step,progress:step>=0,branchDone:step===-1}];
    if(v===99&&r.state==='done')describe('소풍도의 습득 완료','별도 비기 수련은 이후 진행');
    else if(r.state!=='done'&&([1,2,3].includes(v)||[0,1,2].includes(step))){
     r.state='active';r.evidence='원본 동굴 풍취 및 도의 진행 기록';
     if(dream===99)describe('동굴 바람의 단서 완료','바람벽을 상대로 도의 수련');
     else if(step===2)describe('천도문 장로의 설명','현허 장로와 대화');
     else if(step===1)describe('동굴 풍취 조사','수문제자에게 보고');
     else if(clue===2&&Number.isInteger(dream)&&dream>=0&&dream<=4)describe('청풍 단서 탐색 '+dream+'/5회','동굴의 바람과 단서 조사');
     else describe('동굴 안의 바람 소리','낙하진 광구의 동굴 조사');
    }
   }
   if(r.id==='1514'){
    const v=scalar(flags.step_YJJ),stage={
     1:['역근경 수련 수락','공덕 8,000으로 역혈편 교환'],2:['역혈편 교환 완료','역혈편 수련'],
     10:['역혈편 수련 완료','공덕 6,000으로 역수편 교환'],11:['역수편 교환 완료','역수편 수련'],
     20:['역수편 수련 완료','공덕 6,000으로 역맥편 교환'],21:['역맥편 교환 완료','역맥편 수련'],
     30:['역맥편 수련 완료','공덕 6,000으로 역골편 교환'],31:['역골편 교환 완료','자시 수련'],
     32:['역골편 1/4 수련 완료','묘시 수련'],33:['역골편 2/4 수련 완료','오시 수련'],34:['역골편 3/4 수련 완료','유시 수련'],
     40:['역골편 수련 완료','공덕 5,000으로 역체편 교환'],41:['역체편 교환 완료','역체편 수련'],50:['역근경 10중 개방 완료','']
    }[v];
    if(stage){describe(...stage);if(v!==50&&r.state!=='done'){r.state='active';r.evidence='원본 역근경 교환·수련 단계 확인';}}
   }
   if(r.id==='1816'){
    const v=scalar(flags.jlg_gxyfddycxiulian);
    if(v===1&&r.state!=='done'){r.state='active';r.evidence='원본 귀소음풍도 첫 수련 완료';describe('귀소음풍도 첫 수련 완료','혈단과 도법 수련 조건을 갖추고 다음 수련');}
    else if(v===2&&r.state==='done')describe('귀소음풍도 10중 및 부지화 개방 완료','');
   }
   if(r.id==='1818'&&r.state==='done')describe('한화주신 최초 습득 완료','이후 수련은 별도 진행');
   if(r.id==='1819'){
    const record=branch.jlg_zsjd,step=branchStep(record?.step);
    if(record&&step===5)r.journalConditions=[{type:2,key:'jlg_zsjd',record,actual:step,progress:true,branchDone:false}];
    if(r.state==='done')describe('육비통천 비기 습득 완료','');
    else if(step===5){r.state='active';r.evidence='원본 전승 마지막 조사 단계';describe('육비통천 전승 조사','신비한 협곡 (19,9) 조사');}
   }
   if(r.id==='1820'&&r.state==='done')describe('파사만법 교환 보상 지급 완료','비기의 실제 습득·수련 여부는 별도 확인');
   if(r.id==='1821'){
    const n=scalar(flags.jlg_qgtz_cishu);
    if(Number.isInteger(n)&&n>0&&n<10&&r.state!=='done'){r.state='active';r.evidence='원본 경공 시련 완주 누적 기록';describe('경공 시련 '+n+'/10회 완주','옥배 3개를 모두 회수하는 경공 시련 반복');}
    else if(r.state==='done')describe('경공 시련 10회 이상 완주','원본 기예 지급 조건 충족');
   }
   if(r.id==='1170'&&r.state==='done')describe('문황경 석벽 발견 완료','실물 서책 보유·습득 기록은 별도 확인');
   if(r.id==='1171'){
    const record=branch.nl_wenhuang2,step=branchStep(record?.step);
    if(record&&step!==null&&step>=1&&step<=6)r.journalConditions=[{type:2,key:'nl_wenhuang2',record,actual:step,progress:true,branchDone:false}];
    if(r.state==='done')describe('문황경 잔본 획득 완료','');
    else if(step===6&&scalar(flags.nl_xsw)===4){r.state='active';r.evidence='원본 잔본 발견 선행 조건 충족';describe('이함의 흔적 조사 완료','형산 동굴 (13,8) 잿더미 조사');}
   }
   if(r.id==='1667'){
    // event 5035 opens the chest only after all three inscriptions;
    // the original catalogue's third-inscription predicate alone is
    // not sufficient. event 1060 creates the actual reward depot.
    const ns=[1,2,3].map(i=>own(flags,'hlt_shibei_'+i)?scalar(flags['hlt_shibei_'+i]):flagsKnown?0:null);
    const solved=ns.filter(n=>n===1).length,missing=ns.some(n=>n===0);
    if(solved>0&&missing){
     r.state='active';r.evidence='원본 백용갑 비석 조건 일부 충족';
     describe('비석 '+solved+'/3개 복원','남은 비석의 글귀 복원');
     const cond=r.conditions.find(c=>c.key==='hlt_shibei_3');if(cond?.match===true){cond.originalMatch=true;cond.match=false;cond.effectiveReason='보물상자 개방에는 비석 세 개 모두 필요';}
    }else if(solved===3){
     const box=s?.EncryptDepots?.treasure_hlt?.Depots,known=box!==null&&typeof box==='object';
     if(known&&Object.keys(box).length>0){r.state='active';r.evidence='백용갑 보물상자 미수령 보상 확인';describe('비석 3개 복원 완료','보물상자의 남은 보상 수령');}
     else if(r.state==='done')describe('비석 3개 복원 완료',known?'보물상자 수령 완료':'보물상자 수령 기록은 별도 확인');
    }else if(r.state==='done'){r.state='before';r.branchReview=true;r.terminalUnconfirmed=true;r.evidence='세 번째 비석 복원 · 나머지 비석 기록 미확인';}
   }
   if(r.id==='710'&&r.state==='done')describe('채주인에게 관련 서신 전달 및 이야기 완료','선택 결말은 별도 확인');
   if(r.id==='801'&&r.state==='done')describe('가전 옥패 전달 및 보상 완료','');
   if(r.id==='1153'&&r.state==='done')describe('취몽신권 최초 습득 완료','후속 상한 개방은 별도 수련');
   if(r.id==='1716'&&r.state==='done')describe('구룡반천창 상부 습득 완료','후속 수련은 별도 진행');
   // Original companion milestones and reused branch keys.
   // 10012_finish is written only after the earlier snx_talent check.
   if(r.id==='416'&&r.state!=='done'&&flagsKnown&&!own(flags,'snx_talent')&&scalar(flags['10012_finish'])===1){
    finish(['혁검각주 최종 전수 이벤트의 선행 혁검전인 조건 확인'],r.conditions.find(c=>c.key==='snx_talent'));
   }
   if(r.id==='416'&&r.state==='done')describe('소유설 혁검도보 통찰 완료','');
   if(r.id==='417'){
    if(r.state==='done')describe('소유설 혁검각주 재능 전수 완료','');
    else if(scalar(flags.gyd_snx)===1){r.state='active';r.evidence='원본 갈일도 최종 전수 대기 기록';describe('갈일도의 혁검 구결 전수 대기',scalar(flags.snx_talent)===1?'갈일도에게 최종 전수 받기':'소유설에게 혁검도보 통찰 후 갈일도와 대화');}
   }
   if(r.id==='421'){
    const record=branch.hua_ChengYuanFeng3,step=branchStep(record?.step),v=scalar(flags.CYF_mark3);
    if(record&&[12,13].includes(step))r.journalConditions=[{type:2,key:'hua_ChengYuanFeng3',record,actual:step,progress:true,branchDone:false}];
    if(r.state==='done')describe('화산 곽도의 서신 및 두루마리 발견 완료','서신 읽기와 후속 용도호략은 별도 이야기');
    else if([12,13].includes(step)&&v!==1){r.state='active';r.evidence='원본 곽도 단서 탐색 단계';describe(step===12?'석벽의 밀어 해독':'곽도가 묻은 비밀 찾기',step===12?'진원봉과 좌표 단서 대화':'화산 (6,2) 발굴');}
   }
   if(r.id==='541'){
    const record=branch['10027_add'],step=branchStep(record?.step),stages=[
     ['기관팔 의뢰','태산 노목공과 대화'],['기관팔 재료 수집','적동 200 · 백련석 100 · 청금석 10 전달'],
     ['기관팔 제작 중','원본 15분 대기'],['기관팔 제작 완료','태산 노목공에게 기관팔 수령'],['기관팔 수령 완료','쌍왕진 맹상에게 기관팔 전달']
    ];
    if(record&&step!==null&&step>=0&&step<=4)r.journalConditions=[{type:2,key:'10027_add',record,actual:step,progress:true,branchDone:false}];
    if(r.state==='done')describe('맹상 기관팔 장착 및 영입 완료','후속 칼날의 위력 임무는 별도 진행');
    else if(stages[step]){r.state='active';r.evidence='원본 기관팔 제작·전달 기록';describe(...stages[step]);}
   }
   if(['546','547','548','549'].includes(r.id)){
    const record=branch.lxz_branch_wuzhe,step=branchStep(record?.step),v=scalar(flags.avenge_lxz),c=r.conditions.find(c=>c.key==='lxz_branch_wuzhe');
    // Original fun 1389 closes the branch at v=2; branch 1799 closes
    // it at v=14 on recruitment; event 4720 closes it at v=99 only
    // after the final grave event. The same key is reopened meanwhile.
    const early=step!==null&&step>=0&&step<=11;
    const middle=step!==null&&step>=12&&step<=46;
    const late=step!==null&&((step>=47&&step<=74)||step===90||(step>=100&&step<=104));
    const final=v!==null&&v>=99;
    const recruitStages={1:['도연일 무공 지도','도연일의 수련 진행'],2:['도연일 홀로 출발','천주에서 도연일 행방 조사'],3:['도연일 수감 정보 확인','천주 후속 사건 조사'],4:['천주 조사 진행','단성홍 관련 단서 탐색'],5:['풍노사와 대화','영녕채 잠입 방법 확인'],6:['풍노사 거래 완료','영녕채 잠입 준비'],7:['영녕채 잠입 진행','단성홍 관련 사건 진행'],8:['객잔 요리사 접촉 완료','영녕채 후속 사건 진행'],10:['단성홍 관련 사건 진행','도연일의 행방 확인'],11:['도연일 구출 진행','서생의 후속 사건 확인'],12:['도연일 치료 의뢰','의원에게 결과 확인']};
    if(r.id==='546'){
     if(record&&early)r.journalConditions=[{type:2,key:'lxz_branch_wuzhe',record,actual:step,progress:true,branchDone:false}];
     if(r.state==='done')describe('도연일 영입 및 낙백서생 완료','복수귀면과 불혹귀면은 별도 후속 이야기');
     else if(early||recruitStages[v]){
      r.state='active';r.evidence='원본 도연일 영입 선행 기록';describe(...(recruitStages[v]||['낙백서생 진행','도연일 관련 현재 사건 확인']));
     }
    }else{
     const completed=r.id==='549'||r.id==='548'?final:final||late;
     const active=r.id==='549'?late&&step!==47&&step!==48:middle&&r.id==='547';
     if(completed){
      if(r.state!=='done')finish([final?'원본 도연일 최종 제사 이벤트 완료값 확인':'복수귀면 재능 지급 후 후속 단계 진입 기록'],c);
      describe(r.id==='549'?'도연일 최종 복수 및 제사 완료':'복수귀면 재능 획득 완료',r.id==='549'?'':'불혹귀면은 별도 후속 이야기');
     }else{
      if(c){c.progress=!!active;c.originalMatch=c.match;c.match=false;c.effectiveReason='동일 분기의 영입·재능·최종 이야기 구분';}
      r.state=active?'active':'before';r.evidence=active?'원본 도연일 후속 이야기 진행':step===-1&&v===null?'공유 분기 종료 · 어느 이야기인지 추가 확인':r.id==='549'&&step===47?'복수귀면 완료 · 후속 이야기 대기':'해당 후속 이야기 수락 전';
      if(step===-1&&v===null){r.branchReview=true;r.terminalUnconfirmed=true;}
      if(active)describe(r.id==='549'?'불혹귀면 후속 이야기':'복수귀면 후속 이야기','게임 내 현재 임무 안내 확인');
      else if(r.id==='549'&&step===47)describe('복수귀면 이후 후속 사건 대기','원본 단계 47 발동 레벨 조건 별도 확인');
     }
    }
   }
   // r65: explicit chapter boundaries in source branch scripts. A reused
   // Branch key does not establish that every catalogue chapter is active.
   const chapterSets=[
    {key:'ywg_secback',ids:['403','404','405'],last:23,owner:step=>step<9?'403':step>=11?'405':null,boundaries:{403:9,404:9,405:24}},
    {key:'gyd_zx',ids:['1035','1036','1041','1042','1044'],last:160,owner:step=>step<62?'1035':step>=63&&step<108?'1041':step>=118?'1044':null,boundaries:{1035:62,1036:62,1041:108,1042:108,1044:161}},
    {key:'cd_dmqj',ids:['1120','1121','1122'],last:121,owner:step=>step<38?'1120':step>=44?'1122':null,boundaries:{1120:38,1121:38,1122:122}},
    {key:'partner_10053',ids:['563','564'],last:86,owner:step=>step<29?'563':step>=30?'564':null,boundaries:{563:29,564:87}}
   ];
   const chapter=chapterSets.find(q=>q.ids.includes(r.id));
   if(chapter){
    const record=branch[chapter.key],step=branchStep(record?.step);
    const c=r.conditions.filter(c=>c.type===2&&c.key===chapter.key);
    const valid=step!==null&&step>=0&&step<=chapter.last;
    // Catalogue alternate completion rows remain distinct; group selection
    // should use the true numeric milestone instead of a fabricated close.
    const canonical=['404','1036','1042','1121'].includes(r.id)?false:true;
    const completed=step===-1||valid&&canonical&&step>=chapter.boundaries[r.id];
    const active=valid&&chapter.owner(step)===r.id;
    if(completed){
     if(r.state!=='done')finish(['원본 선행 이야기 완료 이후 단계 진입 확인'],c[0]);
     r.state='done';
     for(const cond of c)cond.progress=false;
    }else if(valid){
     for(const cond of c)cond.progress=active;
     if(active){
      if(r.state!=='done'){r.state='active';r.evidence='원본 해당 이야기 진행 단계 확인';}
     }else if(r.state!=='done'){
      r.state='before';r.branchReview=true;r.evidence='공유 분기의 다른 이야기 진행 · 해당 단계 시작 전';
     }
    }
   }
   if(r.id==='562'&&r.state==='active'&&branchStep(branch.partner_10053?.step)>=0){
    r.state='before';r.branchReview=true;r.evidence='영입 선행 이야기 진행 · 실제 동료 영입 전';
    for(const c of r.conditions)c.progress=false;
   }
   if(r.id==='563'&&r.state!=='done'&&scalar(flags.xm_hx)===1){
    finish(['소매의 취계변 작별 이벤트 완료값 확인'],r.conditions.find(c=>c.key==='partner_10053'));
    for(const c of r.conditions)c.progress=false;
   }
   if(r.id==='909'){
    const main=branchStep(branch.hz_jhpz?.step),follow=branchStep(branch.hz_jhpzle?.step);
    if(main!==-1||follow!==-1&&follow!==0){
     if(r.state==='active'){r.state='before';r.branchReview=true;r.evidence='강호 사기꾼 본편과 재회 이야기는 별도';}
     for(const c of r.conditions)c.progress=false;
    }else if(follow===0){
     // event 3060 opens the reunion only on the positive outcome, unhinted;
     // branch 9667 completes it with a separate conversation and reward.
     if(journalShown(branch.hz_jhpzle?.hint)){r.state='active';r.evidence='삼봉촌 재회 진행 기록';}
     else {r.state='before';r.branchReview=true;r.evidence='삼봉촌 재회 개방 · 대화 전';}
     describe('삼봉촌 재회 개방','김전표 부부와 대화');
    }
   }
   if(['737','1454'].includes(r.id)){
    const record=branch.ts_xuelian,step=branchStep(record?.step),phase=journalStage('ts_xuelian',step);
    if(phase)describe(phase.name,phase.detail);
    if(step===99&&scalar(flags.ts_xuelian_open)===1&&r.state!=='done'){
     r.state='before';r.branchReview=true;r.evidence='천산설련 사전 대화 완료 · 본편 수락 전';
     r.sourceJournalSuppressed=['ts_xuelian'];
     for(const c of r.conditions)c.progress=false;
     describe('천산설련 선행 개방','사의에게 미복귀 문의');
    }
    if(step===53&&r.state!=='done'){
     // Exact source ts_xuelian_53 (5274) sets the same stage after reward.
     // JHTaskFile.gotoBlock (prototype 6) then calls branchClose when
     // execution reaches the end and the current step equals m_fileStep.
     // A remaining 53 is not a proven completed normal execution.
     // NPC position is useful direction only; other quests move this NPC.
     const npcs=s?.SoloNpc,npc=npcs&&typeof npcs==='object'&&!Array.isArray(npcs)?npcs['37306']:null;
     const positioned=npc&&typeof npc==='object'&&!Array.isArray(npc)&&npc.m==='ts'&&scalar(npc.x)===31&&scalar(npc.y)===3;
     const later=branchStep(branch.sfj_heishi?.step);
     // event4797 opens sfj_heishi only after ts_xuelian=-1 and writes
     // sfj_heshang=1. A later quest record + explicit entry marker is
     // independent evidence of historical completion, not of reward stock.
     const laterProof=scalar(flags.sfj_heshang)===1&&(later===-1||later!==null&&later>=0&&later<=61);
     if(laterProof&&!positioned){
      finish(['원본 십방집 후속 이야기 개방의 선행 완료 조건 확인'],r.conditions.find(c=>c.key==='ts_xuelian'));
      r.terminalUnconfirmed=false;
      r.sourceJournalSuppressed=['ts_xuelian'];
      for(const c of r.conditions)if(c.key==='ts_xuelian')c.progress=false;
      describe('천산난행 선행 이야기 완료','후속 서왕모의 눈물 개방 기록 · 개별 최종 보상 보유 여부는 별도 확인');
     }else{
      r.terminalUnconfirmed=true;
      r.evidence=laterProof&&positioned?'후속 개방 기록과 최종 NPC 배치가 함께 존재 · 확인 필요':positioned?'최종 대화 NPC 배치 기록 확인 · 보상 지급 여부 별도 확인':'최종 단계 53 · 원본 자동 종료 기록 미확인';
      describe('천산난행 · 최종 대화',positioned?'천산 (31,3)의 소소와 마지막 대화 확인 · 정상 종료 시 완료값 -1':'소소와 마지막 대화 확인 · 원본 자동 종료 시 완료값 -1');
      if(!journalShown(record?.hint)){r.state='before';r.branchReview=true;}
     }
    }
   }
   if(r.id==='738'||r.id==='739'){
    const key=r.id==='738'?'sfj_heishi':'sfj_cuicuiend',record=branch[key],step=branchStep(record?.step),phase=journalStage(key,step);
    if(phase&&r.state!=='done')describe(phase.name,phase.detail);
    if(r.id==='738'&&r.state==='active'&&step===22){
     const n=own(flags,'rescue_heishi')?scalar(flags.rescue_heishi):flagsKnown?0:null;
     if(Number.isInteger(n)&&n>=0&&n<=4)describe('수용소 아가씨 구출','수용소 아가씨 '+n+'/4명 구출 · 원본 구출 누적값');
    }
    if(r.id==='738'&&step===61&&r.state!=='done'){
     // Exact sfj_heishi_61 (2139): reputation +5 and NPC restoration.
     // Generic JHTaskFile.gotoBlock closes the unchanged current branch
     // after the final block; event4797 requires the closed value -1.
     const next=branchStep(branch.sfj_cuicuiend?.step);
     const validNext=next===-1||next!==null&&(next>=0&&next<=51||next===100||next===101);
     if(scalar(flags.sfj_cuicuiback)===1&&validNext){
      finish(['사막의 미궁 개방 이벤트의 서왕모의 눈물 선행 종료 조건 확인'],r.conditions.find(c=>c.key===key));
      r.terminalUnconfirmed=false;r.sourceJournalSuppressed=[key];
      for(const c of r.conditions)if(c.key===key)c.progress=false;
      describe('서왕모의 눈물 완료','후속 사막의 미궁 개방 기록 확인');
     }else{
      r.terminalUnconfirmed=true;r.evidence='최종 61단계 · 원본 자동 종료 기록 미확인';
      describe('빙곡 유적 · 최종 대화','소소와 마지막 대화 및 명성 지급 여부 확인');
      if(!journalShown(record?.hint)){r.state='before';r.branchReview=true;}
     }
    }
    if(r.id==='739'){
     // branch6149 writes 1 in the same block as reward and explicit
     // close. fun5 requires 1 and closed branch, then writes 2.
     // The entire original story-table scan found no other writes.
     const marker=scalar(flags['32200_cuicui']);
     if([1,2].includes(marker)&&(step===null||step===-1||step===51)){
      if(r.state!=='done')finish(['원본 사막의 미궁 최종 보상 지급 및 종료 기록 확인'],r.conditions.find(c=>c.key===key));
      r.terminalUnconfirmed=false;r.sourceJournalSuppressed=[key];
      for(const c of r.conditions)if(c.key===key)c.progress=false;
      // fun5 dialogue is only available while sfj_loulan < 0 AND
      // the exact sfj_cuicuiend branch is closed. Historical completion
      // does not by itself prove the live dialogue gate.
      const loulan=own(branch,'sfj_loulan')?branchStep(branch.sfj_loulan?.step):branchKnown?-2:null;
      const status=marker===2?'done':step===-1&&loulan!==null&&loulan<0?'available':step!==null&&step!==-1||loulan!==null&&loulan>=0?'blocked':'unknown';
      describe('사막의 미궁 완료',status==='done'?'유적 견문 전달 및 추가 명성 보상 완료':status==='available'?'십방집 이야기꾼에게 유적 견문 전달 가능':status==='blocked'?'유적 견문 전달 조건 미충족 · 원본 분기 종료 및 루란 분기 확인':'유적 견문 전달 조건 미확인');
      r.followupDialogue={state:status,name:'유적 견문'};
     }else if([1,2].includes(marker)&&step!==null&&step!==-1&&step!==51){
      r.terminalUnconfirmed=true;r.evidence='최종 보상 기록과 이전 진행 단계가 충돌 · 확인 필요';
     }else if(step===51&&r.state!=='done'){
      describe('사막의 미궁 · 최종 대화','추아와 마지막 대화 후 보상 및 종료 기록 확인');
     }
    }
   }
   if(['1566','1567'].includes(r.id)){
    const step=branchStep(branch.td_branch_wuming?.step),paused=scalar(flags.step1_wuming_td),history=scalar(flags.td_history),saved=scalar(flags.step_wuming_td);
    // fun 1754 explicitly closes the branch on abandonment and preserves
    // its stage; branch 4977 writes history=4 and closes on success.
    if(step===-1&&paused===1&&!(history>=4)){
     r.state='before';r.branchReview=true;r.pausedQuest=true;r.acquiredUnconfirmed=false;r.evidence='원본 무명 시험 포기 기록 · 재주조 미완료';
     for(const c of r.conditions){c.originalMatch=c.match;c.match=false;c.effectiveReason='시험 포기 또한 원본 분기를 종료함';}
     describe('무명 시험 포기'+(saved!==null?' · 저장 단계 '+saved:''),'천도문 초유광에게 시험 재시작 문의');
    }else if(step===-1&&paused===1&&history>=4){
     r.state='before';r.branchReview=true;r.terminalUnconfirmed=true;r.evidence='무명 포기 및 재주조 완료 기록 충돌 · 확인 필요';
     for(const c of r.conditions){c.originalMatch=c.match;c.match=null;c.effectiveReason='포기 기록과 재주조 기록이 함께 존재';}
    }else if(step===-1&&history!==null&&history>=4&&r.state==='done'){
     describe('보도 무명 재주조 완료','승련은 별도 임무');
    }else if(step===-1&&!flagsKnown&&history===null&&paused===null){
     r.state='before';r.branchReview=true;r.terminalUnconfirmed=true;r.evidence='무명 분기 종료 · 포기 또는 재주조 기록 누락';
     for(const c of r.conditions){c.originalMatch=c.match;c.match=null;c.effectiveReason='시험 포기와 성공 종료를 구분할 전역 기록 없음';}
    }else if(r.id==='1566'&&r.state==='active'){
     r.state='before';r.branchReview=true;r.evidence='무명 재주조 하위 임무 진행';for(const c of r.conditions)c.progress=false;
    }
   }
   // r69: source branches 8639/3199/6007 and NPC 1580.
   // The Baishan parent is a catalogue overview; only the choice story
   // owns the in-game journal. The two endings on branch B cannot be
   // distinguished by its close alone (the 30-minute callback may be pending).
   if(['1232','1233','1234','1235','1236'].includes(r.id)){
    const a=branchStep(branch.cbs_jyzgf?.step),b=branchStep(branch.cbs_jyzgfb?.step);
    const key=['1232','1234'].includes(r.id)?'cbs_jyzgf':'cbs_jyzgfb',step=key==='cbs_jyzgf'?a:b;
    const c=r.conditions.find(c=>c.type===2&&c.key===key);
    const live=step!==null&&step>=0&&(key==='cbs_jyzgf'?step<=3:step<=30||step>=35&&step<=39);
    const owner=r.id==='1234'||r.id==='1235'&&step<=30||r.id==='1236'&&step>=35;
    if(live&&c){
     c.progress=owner;
     if(owner&&r.state!=='done'){
      r.state='active';r.evidence='원본 취의난행 진행 기록';
      const guide=(key==='cbs_jyzgf'?{
       0:'현상 명단을 가지고 장군의 저택에서 임소원 만나기',
       1:'임소원의 토벌을 기다리기',2:'임소원의 서신 확인',3:'장군 저택에서 임소원에게 보상 받기'
      }:{0:'취의채에서 마표에게 알리기',1:'마표 만나기',22:'이회선에게 취의채 관련 부탁 가능',29:'북성 입구에서 처형 사건 확인',30:'마표와 유삼에게 술 따라주기',35:'마표에게 알리기',36:'정오 유주대에서 이회선 만나기',37:'마표의 정비 기다리기',38:'유주 찻집에서 마표 찾기',39:'북성 입구에서 마표 배웅'})[step];
      if(guide)describe('취의난행',guide);
     }else if(!owner&&r.state!=='done'){
      r.state='before';r.branchReview=true;r.evidence='취의난행 관련 이야기 진행';
     }
    }
    if(r.id==='1234'&&step===-1&&r.state==='done')describe('관군 토벌 경로 완료','');
    if(r.id==='1235'&&step===-1&&r.state==='done')describe('마표·유삼 처형 경로 완료','');
    if(r.id==='1236'&&step===-1&&r.state==='done')describe('마표 배웅 경로 완료','');
   }
   // 60014 dxs_lxhx_38 opens the faction at the story end. Older saves
   // can have the closed story and unopened faction; NPC fun77 repairs it.
   if(r.id==='1411'||r.id==='1470'){
    const key=r.id==='1411'?'dxs_lxhx':'xy_zx',step=branchStep(branch[key]?.step);
    const stage=r.id==='1411'?{0:['신비한 서신','어린 스님의 서신 기다리기'],100:['신비한 서신','받은 서신 확인'],1:['용상 후속','대소사에서 이야기 나누기'],35:['용상 후속','후속 사건 확인'],37:['최후의 결별','녹주와의 후속 사건 확인'],38:['최후의 결별','녹주 위로하기']}[step]:{1:['소녀 로잔','로잔과 대화'],226:['고멸성체','로잔의 후속 이야기 진행'],227:['고멸성체','나취강변에서 양진 데파 추모하기']}[step];
    if(stage&&r.state!=='done')describe(...stage);
   }
   if(r.id==='1428'||r.id==='1471'){
    const key=r.id==='1428'?'dxs_lxhx':'xy_zx',flag=r.id==='1428'?'xsl_dzs_open':'beifen_xy';
    const step=branchStep(branch[key]?.step),v=own(flags,flag)?scalar(flags[flag]):flagsKnown?0:null,c=r.conditions.find(c=>c.key===key);
    const opened=Number.isInteger(v)&&(r.id==='1428'?v===1:v>=1&&v<=5);
    if(opened){
     if(r.state!=='done')finish(['원본 세력 개방 상태값 확인'],c);
     describe(r.id==='1428'?'대소사 개방 완료':'마르 부족 및 창고 개방 완료','');
     if(c)c.progress=false;
    }else{
     if(c){c.originalMatch=c.match;c.match=v===0?false:null;c.progress=false;c.effectiveReason='원본 세력 개방 상태는 이야기 완료와 별도로 판정';}
     r.state='before';r.branchReview=step!==-1;r.evidence=step===-1?(v===0?'선행 이야기 완료 · 세력 미개방':'선행 이야기 완료 · 세력 개방 기록 미확인'):'선행 이야기 완료 및 세력 개방 필요';
     if(step===-1&&v===0&&r.id==='1428'){r.factionReopen=true;describe('용상 후속 완료 · 대소사 미개방','대소사에서 최근 상황 문의');}
     else if(step===-1){r.terminalUnconfirmed=true;describe('선행 이야기 종료','실제 세력 및 창고 개방 기록 확인');}
    }
   }
   const flagStages={
    '1712':['dragon_cl',{1:['운룡 창술 선행 족자 획득','운룡 창술 습득 및 돌파'],2:['운룡 창술 습득','운룡 창술 수련 상한 도달 후 공헌 5000으로 돌파'],3:['등룡 창술 의뢰 개방 전','창랑 승급 3 이상에서 추빈에게 까다로운 일 문의'],4:['병갑방 보물 도난 의뢰 수락','창랑 각지에서 단서 조사'],5:['병갑방 조사 진행','한임에게 방우헌 문의'],6:['방우헌 조사 중','하루 경과 후 후속 사건 확인'],7:['조사 대기 완료','창랑의 이상한 움직임 조사'],8:['방우헌 압송 완료','감옥에서 용조 조각상 조사'],9:['족자 단서 확인','추빈에게 보고하고 족자 읽기 · 창곤 경지 160 이상'],10:['등룡 창술 습득 완료',''],11:['등룡 창술 10중 개방 완료',''],13:['등룡 창술 습득 후 별도 이야기 진행',''],99:['등룡 창술 습득 및 후속 선행 조건 완료','']}],
    '1822':['jlg_msly',{1:['첫 종이학 수수께끼 확인','망자와 관련된 단서 찾기'],2:['두 번째 종이학 확인','바람이 센 절벽 단서 찾기'],3:['세 번째 종이학 확인','높고 물이 있는 장소 단서 찾기'],4:['네 번째 종이학 확인','자시 남옥루에서 허연수 만나기'],5:['경화연 보상 수령 완료','']}],
    '1612':['lyg_chawin',{1:['거석진 승리 누적 1회','남은 진법 도전'],2:['거석진 승리 누적 2회','남은 진법 도전'],3:['거석진 승리 누적 3회','내문제자로 소진사태에게 비결 잔본 수령'],4:['거석진 첫 비결 잔본 수령 완료',''],5:['거석진 추가 비결 잔본 수령 완료','']}],
    '779':['ls_ll',{1:['유리잔의 글귀 발견','석벽의 이슬을 유리잔에 받기'],2:['이슬 수집 완료','유리잔을 다시 조사'],3:['화간명월 단서 확인','석벽 기관 열어 석패 획득'],4:['석패 발견','석판 조각들을 모아 완성'],5:['완성된 석패 삽입','청석비 버튼 기관 조작'],6:['청석비 글귀 확인','음양주 의례를 마치고 석함 열기'],7:['꽃바다 보물 획득 완료','']}],
    '1133':['search_bagua_dragon',{1:['음양어 눈의 홈 발견','묵색 석부 삽입'],2:['석조 용 출현','용린 두 개 삽입'],3:['석제 기관 발견','기관의 글자 조합 해결'],4:['기관 개방 완료','석조 용에서 초식 깨닫기'],5:['복희도법 진급 완료','']}],
    '1564':['ksdy_tdm',{1:['백호의 꿈 단서 완료','천도문 만호강에게 꿈 문의'],2:['월하호식이 획득','그림을 관찰하여 광사도의 깨닫기'],99:['광사도의 습득 완료','']}],
    '1662':['ty_hxsyj',{1:['태을검법 수련 조건 달성','태을산 지역 이벤트로 화현칠검 변화 확인'],2:['화현칠검 초식 변화 완료','']}],
    '604':['TieSha_Zhang',{1:['현무암 손자국 발견','망우촌에서 손자국 문의'],2:['철사장 단서 조사','진사부에게 장법 문의'],3:['철사장 이야기 확인','진사부에게 전수 경로 문의'],4:['진사부의 소개','진천무관 서진천에게 철장 문의'],5:['철사장 전수 조건 진행','진천무관 관주와 대화'],6:['철사장 습득 완료',''],7:['철사장 구결 10중 개방 완료','']}],
    '803':['mmyj_kuilei_hecheng',{1:['인형 부품 전달 완료','노목공의 연구 결과 기다리기'],2:['병형 인형 수령','묵학 100점 달성 후 기관술 전수 요청'],3:['인형 제작법 습득 완료','']}],
    '640':['huaxiang_ly',{1:['싸움의 풍파 확인','이공자에게 모란미인도 문의'],2:['미인도 도난 사실 확인','성 동쪽 장수재에게 문의'],3:['장수재에게 단서 획득','낙하진 전우춘 찾기'],4:['미인도 회수 진행','미인도를 되찾아 모란에게 전달'],5:['모란미인도 반환 완료',''],6:['그림과 시 완성',''],7:['그림과 시 완성','']}],
    '1510':['step_guangming',{1:['대광명신권 초기 구결 습득','3중 수련 후 달마원에서 후속 단서 교환'],2:['달마동 면벽 수련','불법 280 이상으로 깨달음 진행'],3:['면벽 깨달음','5중 개방 후 달마동 수풀 조사'],4:['광명경 첫 권 획득','달마원 수좌에게 전달'],5:['광명경 수집','낙양·쌍왕진·남령의 잔권 수집'],6:['광명경 네 권 전달','달마원 복원 완료 대기'],7:['광명경 복원 완료','후속 비결 전수 대화'],8:['대광명신권 후속 개방 완료','']}],
    '1511':['step_damogunfa',{1:['달마팔법신장 상권 습득','4중 수련 후 달마원 수좌에게 문의'],2:['무차대회 의뢰','남양도 무차대회 저지 후 보고'],3:['무차대회 보고 완료','공덕 7000으로 7중 구결 교환'],4:['7중 구결 개방','7중 수련 후 후속 의뢰 확인'],5:['육두미교 의뢰','화산 육두미교도 소탕 후 보고'],6:['육두미교 보고 완료','마지막 구결 전수 대화']}],
    '731':['ridding',{1:['말 길들이기 수락','소두산에서 명마 길들이기'],2:['명마 길들이기 성공','소부자에게 결과 보고'],3:['말 길들이기 보상 수령 완료','']}],
    '1672':['find_TaiXi',{1:['청허노조의 분실물 의뢰','태을산 문심정 (4,7) 수색'],2:['태식정미론 발견','청허노조에게 태식정미론 전달'],3:['태식정미론 전달 완료','후속 태식술 수련 조건 확인']}],
    '976':['nf_mianfen',{1:['농부의 밀가루 전달 부탁','용천진 서맹의 집에 밀가루 전달'],2:['밀가루 전달 완료','']}],
    '642':['search_30502',{1:['서문을 따라 보물 위치 확인','낙양 (24,5) 수색'],2:['서문의 보물 발견 완료','']}],
    '1173':['nl_fish_cook',{1:['연못 물고기 의뢰 수락','왕 아주머니에게 미꾸라지 다섯 마리 전달'],2:['물고기 전달 및 조리법 해금 완료','']}],
    '1333':['qls_xyss',{1:['설서 이야기 듣기','십방집의 이야기꾼에게 선우 주인장 소식 전달'],2:['안부 전달 완료','']}],
    '709':['branch_fmz_laotian',{1:['노전의 부탁 확인','지주에게서 쌀 세 포대를 되찾거나 직접 마련'],2:['쌀 세 포대 확보','운수촌 노전에게 쌀 세 포대 전달'],100:['노전에게 쌀 전달 완료','']}],
    '1112':['bfr_xy',{1:['백부인의 의뢰 수락','갈약사에게 만능환 처방 문의'],2:['갈약사의 처방 확인','삼봉촌 농부의 아내에게 구기자 전달'],3:['구기자 전달 및 계화떡 수령 완료','']}],
    '802':['taz_zhangqi',{1:['거야못의 장기 문의','집사의 해독제 부탁 확인'],2:['해독제 의뢰 진행','고소 의원에게 장기 해독법 문의'],3:['피장단 제조법 확인','임유웅에게 피장단 전달'],100:['피장단 전달 및 해독 완료','']}],
    '1508':['tupo_305',{1:['불법 돌파 방법 문의','낙양 백마사 홍명 선사에게 무량수경 문의'],2:['무량수경 획득','대조사 인파 상사에게 번역 부탁 · 문방사보 64개'],3:['경문 번역 시작','번역 완료까지 2일 대기'],4:['불법의 얽매임 돌파 완료','']}]
   }[r.id];
   if(flagStages){
    const [key,stages]=flagStages,v=scalar(flags[key]),phase=stages[v];
    if(phase){
     describe(...phase);
     if(r.state==='before'&&!(r.id==='802'&&v===1)&&!(r.id==='1712'&&v<=3)){
      r.state='active';r.evidence='원본 NPC·이벤트 진행 단계 확인';
     }else if(r.id==='802'&&v===1&&r.state==='before'){
      r.evidence='거야못 문의 완료 · 해독제 의뢰 수락 전';
     }
    }
   }
   // The source opens these journal branches during the flag milestones.
   // Only their relevant progress windows can own a journal entry.
   const phaseLinks={
    '1564':[['td_tigerbed',1,1]],
    '803':[['jgs_kuilei1',1,1]],
    '640':[['lxz_run',4,4]],
    '1510':[['sl_soujigmq',5,6]],
    '1511':[['sl_damogun',2,2],['sl_damogunxu',5,5]]
   }[r.id];
   if(phaseLinks){
    const key={'803':'mmyj_kuilei_hecheng','640':'huaxiang_ly','1510':'step_guangming','1511':'step_damogunfa','1564':'ksdy_tdm'}[r.id],v=scalar(flags[key]);
    r.journalConditions=phaseLinks.flatMap(([key,min,max])=>{
     const record=branch[key],step=branchStep(record?.step);
     return record&&step!==null&&v!==null&&v>=min&&v<=max?[{type:2,key,record,actual:step,progress:step>=0,branchDone:step===-1}]:[];
    });
   }
   if(r.id==='1564'&&r.state==='before'){
    const dream=scalar(flags.tdm_times_ksdy);
    if(Number.isInteger(dream)&&dream>=1&&dream<=4){
     r.state='active';r.evidence='원본 백호 꿈 진행 횟수 확인';describe('백호의 꿈 '+dream+'/5회','다음 꿈까지 원본 12시간 대기');
    }
   }
   if(r.id==='641'&&r.state==='done')describe('모란미인도에 시를 적어 완성',scalar(flags.huaxiang_ly)===7?'직접 서예로 시를 적음':'모란이 시를 적음');
   if((r.id==='768'||r.id==='769')&&r.state==='done')describe(r.id==='768'?'망자를 묻어줌 또는 본편 정리 기록':'시신을 두고 떠남','');
   // The first monk quiz writes 1. The follow-up writes +1 twice
   // before checking the final reward; state 3 is an intermediate value.
   if(r.id==='633'){
    const v=scalar(flags.jiaoliu_fx);
    if(v===1){r.state='active';r.evidence='첫 불학 문답 완료 · 원본 도감 완료값 이전';describe('첫 불학 문답 완료','행각승을 다시 만나 불학 문답 진행');}
    if(r.state==='done')describe('불학 교류 도감 완료','후속 행각승 재회와 구분');
   }
   if(r.id==='634'){
    const v=scalar(flags.jiaoliu_fx);
    if(v===2||v===3)describe(v===3?'후속 문답 보상 지급 전 단계':'행각승 재회 가능 단계','행각승과 후속 문답 및 보상 확인');
    if(v===3&&r.state==='before'){r.branchReview=true;r.evidence='원본 보상 지급 직전 기록 · 완료값 미확인';}
    if(v===4&&r.state==='done')describe('행각승 후속 문답 및 보상 완료','');
   }
   if(r.id==='950'&&scalar(flags.taz_repairBell)===1)describe('고동종 수리 요청','삼끈 5개와 유력 80 이상으로 동종 수리');
   if(r.id==='1508'&&scalar(flags.tupo_305)===3)describe('무량수경 번역·열람 단계','번역된 무량수경을 소림사에 증정하면 임무 완료');
   // The first dragon-scroll milestone and later cl_dragonspear story
   // share state but are not the same accepted mission. Only bind step 1
   // at the observed prison-report transition, not later story stages.
   if(r.id==='1712'){
    const v=scalar(flags.dragon_cl),record=branch.cl_dragonspear,step=branchStep(record?.step);
    if(v===9&&step===1)r.journalConditions=[{type:2,key:'cl_dragonspear',record,actual:step,progress:true,branchDone:false}];
   }
   if(r.id==='1719'){
    const v=scalar(flags.cl_spearreborn),step=branchStep(branch.cl_branch_armor?.step);
    if(r.state!=='done'&&(v===1||v===2||v===3)&&step!==-1){
     r.state='active';r.evidence='원본 신목보갑 선행·진행값 확인';
     describe(v===1?'보물 무기 수색 의뢰 수락':v===2?'월아천 쇠창 회수':'쇠창 반환 · 창랑보갑 임무 진행',v===1?'돈황 월아천 아래 비밀 동굴 조사':v===2?'창랑으로 돌아가 쇠창 전달':'창랑보갑 후속 임무 진행');
    }else if(r.state==='done')describe('신목보갑 최종 지급 이벤트 완료','');
    else if(step===-1&&v===0){
     // fun2317 exit block keeps >=99 and resets only unfinished values.
     // A cancelled branch is not a successful reward grant.
     if(hasExitRecord('time_out_canglang')){
      r.state='before';r.terminalUnconfirmed=false;r.cancelledQuest=true;
      r.evidence='창랑 탈퇴 기록 · 미완료 신목보갑 진행값 초기화';
      describe('신목보갑 미완료 종료','창랑 재입문 후 원본 개방 조건을 충족하여 의뢰 확인');
     }else{
      r.terminalUnconfirmed=true;r.evidence='분기 종료 · 지급 완료값 없음';
      describe('창랑보갑 종료 기록','탈퇴로 인한 미완료 초기화 여부 별도 확인');
     }
    }
   }
   // The original delivery writes yitian_start=1 even for non-Lingyue
   // characters, whose reward is money instead of the technique scroll.
   if(r.id==='1614'&&r.state==='done'){
    const v=scalar(flags.yitian_start);
    describe(v>=2?'청연보법 후속 비결 잔본 지급 기록':'한월령 전달 완료',v>=2?'':'원본은 소속에 따라 비결 잔본 또는 은량 지급 · 실제 수련 여부 별도 확인');
   }
   if(r.id==='1045'&&r.state!=='done'){
    const found=r.conditions.find(c=>c.key==='sea_dredge_203'),item=r.conditions.find(c=>c.type===4);
    if(found?.match===true&&item?.actual>0){r.state='active';r.evidence='고서 발견 및 가방 보유 확인';describe('고서 획득','철한의에게 고서 전달');}
   }
   if(r.id==='743'&&branchStep(branch.ly_alyd?.step)===0)describe('낙하진 객잔 앞의 다툼','장흥·이택과 목해·묵청산의 사건을 확인');
   if(r.id==='1719'&&r.state!=='done'&&branchStep(branch.cl_branch_armor?.step)===-1&&scalar(flags.cl_spearreborn)!==0){
    describe('분기 종료 기록','신목보갑 지급 기록 별도 확인');
   }
   // wsc_stbran02_2 / _3 (5926 / 5645) both grant the replay-safe
   // reward once. With wscdh_ybx < 1 they do not close or advance
   // the branch; the saved hint may remain after the reward-only route.
   if(r.id==='2723'&&r.state==='done'){
    const record=branch.wsc_stbran02,step=branchStep(record?.step);
    const gate=own(flags,'wscdh_ybx')?scalar(flags.wscdh_ybx):flagsKnown?0:null;
    if((step===2||step===3)&&gate!==null&&gate<1){
     r.journalConditions=[{type:2,key:'wsc_stbran02',record,actual:step,progress:true,branchDone:false}];
     describe('무성 규칙 보상 수령 완료','원본 회상 가능 기록 · 새 임무 수락과 구분');
    }
   }
   if(r.id==='1565'){
    const step=branchStep(branch.td_blademaster?.step);
    // td_blademaster_3 explicitly advances to step 4; 30695_6
    // enables the repeatable technique exchange at >=4. The Wuming
    // quest checks exactly step 4 before setting td_wumingdao.
    if(step===4||scalar(flags.td_wumingdao)===1){
     finish([step===4?'신비여인 이야기 종료 후 비기 교환 단계':'후속 무명도 임무 개방 기록'],r.conditions.find(c=>c.key==='td_blademaster'));
     describe('이야기 완료 · 비기 교환 및 감시 단계','');
    }else if(step===2)describe('비기 수련 감시','선택한 비기를 수련');
    else if(step===3)describe('수련 후 대화 가능','만인굴 노인과 대화');
    else if(step===-1)describe('신비여인 이야기 종료 기록','');
   }
  }
  // A later save format is not proof that the 60014 state machine is
  // unchanged. Two disputed last-stage records have not been verified
  // against later-build scripts. Keep them reviewable, not confirmed active or done.
  if(hasSave&&dbVersion!==null&&dbVersion>60014&&r.state==='active'&&((r.id==='711'&&scalar(flags.branch_swz_yaojiu)===2)||(r.id==='1200'&&scalar(flags.yz_shizhen)===7))){
   r.state='before';r.versionReview=true;r.evidence='완료 여부 재확인 · 저장 버전과 복원 원본 버전 차이';
   if(r.sourceStage)r.sourceStage={...r.sourceStage,versionReview:true};
  }
  // Keep other explicitly mapped partial stage checks separate from
  // the original event transitions above.
  const partialStageKeys={'955':'hqt_task_step','1133':'search_bagua_dragon','1822':'jlg_msly'};
  const step=r.conditions.find(c=>c.type===3&&c.key===partialStageKeys[r.id]);
  if(r.state==='before'&&step&&step.actual!==null&&step.target!==null&&step.actual>0&&step.actual<step.target){
   r.state='active';r.evidence='저장된 진행 단계 확인 · 최종 완료 전';r.stageEvidence={actual:step.actual,target:step.target};
  }
 }
 // Headings lacking a predicate are not independent missions.
 const sectionIds=new Set(rows.filter(x=>!x.guide&&!x.conditions.length&&x.children.length&&x.type!==2).map(x=>x.id));
 const variantsHidden=new Set();
 for(const ids of questVariantGroups){
  const variants=ids.map(id=>rowMap.get(String(id))).filter(Boolean);
  if(variants.length<2)continue;
  const matched=variants.filter(x=>x.state==='done'),active=variants.filter(x=>x.state==='active');
  // Only use the shared terminal fallback when every variant has exactly
  // the same branch predicate set (ignoring earlier-stage thresholds).
  // A later independent branch must not be bypassed by a completed first part.
  const branchSets=variants.map(x=>[...new Set(x.conditions.filter(c=>c.type===2).map(c=>c.key))].sort().join('|'));
  const sharedBranch=ids[0]!==547&&branchSets[0]!==''&&branchSets.every(k=>k===branchSets[0])&&variants.some(x=>x.conditions.filter(c=>c.type===2).every(c=>c.branchDone));
  // The two explicitly alternate story records use separate Branch keys.
  // Only when both terminal records exist can the unresolved choice be
  // reported as a completed aggregate without assuming a default flag.
  const bothTerminal=ids[0]===96&&variants.every(x=>x.conditions.some(c=>c.type===2&&c.branchDone));
  // The Baishan choice has one independent outcome and two outcomes
  // that share cbs_jyzgfb. Either terminal branch confirms resolution;
  // the missing outcome flag must not invent which text is correct.
  const baishanTerminal=ids[0]===1234&&variants.some(x=>x.conditions.some(c=>c.type===2&&c.key==='cbs_jyzgfb'&&c.branchDone));
  const terminalEvidence=sharedBranch||bothTerminal||baishanTerminal;
  const groupDone=matched.length>0||terminalEvidence;
  const pick=matched[0]||active[0]||variants.find(x=>x.conditions.some(c=>c.branchDone))||variants[0];
  const details=variants.map(x=>({...x,conditions:x.conditions.slice(),children:x.children.slice(),parents:x.parents.slice()}));
  const group={...pick,id:String(ids[0]),name:variants.every(x=>x.name===variants[0].name)?variants[0].name:(ids[0]===96?'항산위망 · 낙엽귀근':pick.name),
   state:groupDone?'done':active.length?'active':'before',
   evidence:matched.length?pick.evidence:terminalEvidence?'임무 완료 기록 확인 · 세부 결말 미확인':active.length===1?pick.evidence:active.length?'관련 진행 기록 확인':pick.evidence,
   detail:!matched.length&&terminalEvidence?'저장된 분기는 완료됐습니다. 선택 결과를 특정할 수 없어 원본 결말별 설명은 아래에 구분해 표시합니다.':pick.detail,
   conditions:pick.conditions.slice(),variants:details,selectedVariant:matched.length===1?matched[0].id:null,
   children:[...new Set(variants.flatMap(x=>x.children))],parents:[...new Set(variants.flatMap(x=>x.parents))],
   reward:matched.length?pick.reward:terminalEvidence?[]:pick.reward,
   rewardEvidence:pick.rewardEvidence,partialReward:pick.partialReward,rewardStatus:pick.rewardStatus,formerReward:pick.formerReward};
  // Contradictory route markers must not silently select one ending.
  if(group.id==='1234'&&matched.length>1){
   group.selectedVariant=null;group.evidence='취의난행 종료 · 선택 결말 기록 충돌 또는 중복';
   group.detail='원본 결말별 완료 기록이 둘 이상 확인되어 특정 결말로 확정하지 않습니다.';
   group.reward=[];group.rewardEvidence=[];group.rewardStatus=[];group.partialReward=[];group.formerReward=[];
  }
  // Two catalogue locations describe the exact same Tian Shan story.
  // Keep the regional entry as the canonical row, while the Yelanggu
  // parent's child link still resolves through the alias.
  if(group.id==='1454'){
   group.name=variants[0].name;group.type=variants[0].type;group.type2=variants[0].type2;group.type2name=variants[0].type2name;
   group.detail=variants[0].detail;delete group.variants;group.selectedVariant=null;
   group.catalogAliases=['737'];
   if(variants[0].state===group.state)group.evidence=variants[0].evidence;
   group.sourceJournalSuppressed=[...new Set(variants.flatMap(v=>v.sourceJournalSuppressed||[]))];
  }
  // jlg_dtdzhg_43 (6180) opens the hidden Hangzhou follow-up only
  // on the saved-person outcome, then closes the first story.
  // hz_dtdzhg2_5 (901) writes 2 or 3 and closes the follow-up.
  // An absent outcome flag must not default to the incompatible 0 ending.
  if(group.id==='1824'&&branchStep(branch.jlg_dtdzhg?.step)===-1&&flagsKnown&&!own(flags,'dtdzhg_save1')){
   const next=branchStep(branch.hz_dtdzhg2?.step);
   if(next===-1||next!==null&&next>=0&&next<=5){
    group.state='done';group.selectedVariant=null;group.acquiredUnconfirmed=false;
    group.evidence=next===-1?'극락곡 본편 및 항주 후속 이야기 종료 · 세부 결말 미확인':'극락곡 본편 완료 · 항주 후속 이야기 별도 진행';
    group.detail='원본에서 항주 후속 분기는 본편의 특정 선택 뒤에만 개방됩니다. 저장된 결말 값이 없으므로 구체적인 선택 결과를 확정하지 않습니다.';
    group.conditions=(variants.find(v=>v.id==='1826')?.conditions||[]).filter(c=>c.type===2).map(c=>({...c}));
    group.reward=[];group.rewardEvidence=[];group.rewardStatus=[];group.partialReward=[];group.formerReward=[];
    group.sourceStage={label:next===-1?'본편 및 후속 이야기 종료':'본편 완료',next:next===-1?'':'항주 후속 이야기 별도 확인'};
   }
  }
  // Both the intervention and non-intervention endings in the restored
  // 60014 tables increment wsc_wuguan_ed2 at the same closure gate.
  // That field proves a terminal result but cannot distinguish the choice.
  if(group.id==='2721'&&branchStep(branch.wsc_stbran02?.step)===-1&&scalar(flags.wsc_wuguan_ed2)>=1){
   group.state='done';group.selectedVariant=null;
   group.evidence='무성 규칙 완료 · 세부 선택 결과 미확인';
   group.detail='원본의 두 선택 경로가 동일한 결말값을 기록합니다. 임무 종료는 확인되지만 어느 선택을 했는지는 저장값만으로 구분할 수 없습니다.';
   group.reward=[];group.rewardEvidence=[];group.rewardStatus=[];group.partialReward=[];group.formerReward=[];
  }
  // wsc_stbran01_0: late story advancement explicitly sets miss_stbran01=1
  // and closes the branch without the event outcome. A closed branch is not success.
  if(group.id==='2719'&&branchStep(branch.wsc_stbran01?.step)===-1&&scalar(flags.miss_stbran01)===1){
   group.state='before';group.selectedVariant=null;group.reward=[];group.rewardEvidence=[];group.partialReward=[];group.rewardStatus=[];group.formerReward=[];group.acquiredUnconfirmed=false;
   if((scalar(flags.stbran01_a)??0)>=1){group.terminalUnconfirmed=true;group.evidence='완료와 기회 상실 기록 충돌 · 확인 필요';}
   else{group.missed=true;group.evidence='후속 이야기 진행으로 임무 기회 상실';}
  }
  for(const x of variants){rowMap.set(x.id,group);if(x.id!==group.id)variantsHidden.add(x.id);}
 }
 for(const id of sectionIds){const x=rowMap.get(id),kids=x.children.map(k=>rowMap.get(k)).filter(y=>y&&!y.guide);
  if(kids.length){x.state=kids.every(y=>y.state==='done')?'done':kids.some(y=>y.state==='active'||y.state==='done')?'active':'before';x.evidence='관련 하위 임무 기준';}
 }

 // Readable predicates from the Korean 60014 catalogue's actual unlock guides.
 // These evaluate only stated prerequisites; the accept script is not present.
 const openingRules={
  '956':{prereq:'656',guide:'957'},'1181':{prereq:'166',guide:'1182'},'1428':{prereq:'1411',guide:'1429'},'1471':{prereq:'1470',guide:'1472'},
  '917':{guide:'918',extra:['문황경 통독 여부','필사본을 자양선생에게 전달']},
  '990':{guide:'991',extra:['주요 임무 「사견 해결」 완료 — 동일 명칭의 완료 코드 미확인','오담림과 대화']},
  '1017':{guide:'1018',level:40,escort:5,extra:['낙양에서 완료한 표행 5회 이상인지 확인']},
  '1030':{guide:'1031',extra:['항주성 밖 검객 사건 및 귀운도 진입','도둑 추적 임무']},
  '1130':{guide:'1131',extra:['동삼천과 대화','팔괘문의 재흥 임무 및 복희도보 구매']},
  '1288':{guide:'1289',level:80,arts:[['Neis',22350,'만상마공'],['Taolus',20410,'현음장']],extra:['불귀객 대결 및 추천서 전달']},
  '2704':{guide:'2705',extra:['순방영 재료 제공 임무 완료']},
  '2709':{guide:'2710',extra:['보각 투자 조건 완료']},
  '1500':{guide:'1501',unsect:true,sex:1},
  '1550':{guide:'1551',unsect:true,extra:['천도문 원한도 없음 — 전용 상태 변수 미확인']},
  '1600':{guide:'1601',unsect:true,sex:2},
  '1650':{guide:'1651',unsect:true,extra:['태을교 원한도 없음 — 전용 상태 변수 미확인']},
  '1700':{guide:'1701',unsect:true,extra:['도덕치 0 초과 — 도덕치 판정 함수 미확인']},
  '1750':{guide:'1751',unsect:true,level:80,prereq:'95',extra:['검법 경지 400 이상 — 경지 계산식 확인 필요']},
  '1800':{guide:'1801',unsect:true,level:70,extra:['입곡 임무 활성화 및 완료 — 개방 조건 미확인']}
 };
 // Explicit [선행·...] lines in the actual task_branch description.
 // Do not infer the meaning of rank numbers or unverified event keys.
 const inlineRules={
  '712':{pre:['645']},'742':{pre:['1113']},
  '743':{pre:['910','1363'],extra:['노을 감상·형산 완료 확인']},
  '762':{extra:['기인장 호감도 간담상조']},
  '915':{pre:['972']},'919':{extra:['자양서원 지동도합']},
  '920':{relation:['Class_des_zysy','간담상조','자양서원']},
  '958':{extra:['도화오 원상 복구']},'992':{extra:['축검산장 지동도합']},'993':{extra:['축검산장 친밀무간']},
  '1019':{level:85,extra:['거경방 친밀무간']},'1020':{level:100,items:[[4423,'90급 설주']],extra:['절경 조건 확인']},
  '1032':{extra:['귀운도 공헌 1,000 이상']},'1033':{extra:['귀운도 공헌 2,000 이상']},
  '1035':{extra:['귀운도 공헌 5,000 이상']},'1041':{extra:['귀운도 공헌 15,000 이상']},
  '1043':{extra:['귀운도 공헌 40,000 이상']},'1044':{extra:['귀운도 공헌 40,000 이상']},
  '1122':{pre:['1120'],extra:['탕마창의 습득·진행 조건 확인']},
  '1132':{relation:['bagua_desc_beifen','간담상조','팔괘문']},
  '1133':{pre:['1132'],arts:[{ids:[20650],name:'진파 복희도법'}],extra:['자금용로 개방']},
  '1134':{pre:['1132','145'],items:[[4412,'90급 복희도']],extra:['진파 복희도·잔신파지 세부 조건 확인']},
  '1185':{pre:['1150']},'1290':{relation:['kjg_desc_beifen','간담상조','공절곡']},
  '1291':{relation:['kjg_desc_beifen','간담상조','공절곡']},
  '1292':{level:85,relation:['kjg_desc_beifen','간담상조','공절곡'],skill:[313,1,'독술']},
  '1364':{pre:['1363']},
  '1611':{arts:[{ids:[23230],name:'영월청심공'}]},'1613':{level:55,skill:[325,270,'빙심결']},
  '1616':{pre:['1611','1612'],extra:['거석진 후속 진행']},
  '1617':{pre:['1616'],arts:[{ids:[23250],name:'휘월신공',chong:4}]},
  '1618':{pre:['1616'],arts:[{ids:[21470,21480,21500,121500],name:'영월 진파 초식 무공',chong:4}],extra:['대상 진파 무공 세부 범위 확인']},
  '1814':{arts:[{ids:[21740],name:'영서보감',chong:9}]},'1815':{arts:[{ids:[21730],name:'태음절명수',chong:9}]},
  '1816':{extra:['극락도 승급']},'1818':{extra:['극락도 승급']},
  '1820':{extra:['극락도 승급']},'1823':{pre:['1337'],extra:['참육살 완료']},
 };
 const numLevel=scalar(s?.MainRole?.Level),sex=scalar(s?.MainRole?.Sex);
 const countList=x=>Array.isArray(x)?x:x&&typeof x==='object'?Object.values(x):null;
 function buildOpening(row,rule){
  const g=rowMap.get(rule.guide);
  if(!g||!row.children.includes(rule.guide))return null;
  const checks=[];
  const add=(label,actual,match)=>checks.push({label,actual,match:hasSave?match:null});
  if(rule.level!=null)add('주인공 '+rule.level+'급 이상',numLevel===null?'기록 없음':'현재 '+numLevel+'급',numLevel===null?null:numLevel>=rule.level);
  if(rule.unsect)add('다른 문파에 가입하지 않은 상태',sect===null?'기록 없음':sect===0?'무문파':'다른 문파 소속',sect===null?null:sect===0);
  if(rule.sex!=null)add(rule.sex===1?'남성':'여성',sex===1?'남성':sex===2?'여성':'기록 없음',sex===1||sex===2?sex===rule.sex:null);
  const pre=rule.prereq?rowMap.get(rule.prereq):null;
  if(pre)add('선행 임무: '+pre.name,pre.state==='done'?'완료 조건 일치':pre.state==='active'?'진행 중':'완료 미확인',pre.state==='done'?true:pre.state==='active'?false:null);
  if(rule.escort){
   const n=scalar(flags.num_Biao);
   add('표행 '+rule.escort+'회 이상 (전체 누적)',n===null?'기록 없음':'전체 '+n+'회',n===null?null:n>=rule.escort);
  }
  for(const [key,id,name] of rule.arts||[]){
   const list=countList(s?.MainRole?.[key]);
   add(name+' 습득',list===null?'기록 없음':list.some(v=>scalar(v?.ID??v?.id)===id)?'습득 기록 있음':'습득 기록 없음',list===null?null:list.some(v=>scalar(v?.ID??v?.id)===id));
  }
  for(const label of rule.extra||[])add(label,'직접 확인 필요',null);
  const blocked=checks.some(c=>c.match===false),complete=checks.length>0&&checks.every(c=>c.match===true),partial=checks.some(c=>c.match===true);
  // candidate: every enumerated prerequisite passes (not a verified accept).
  // partial: some stated prerequisites pass but another condition is unknown.
  return {text:g.detail,checks,status:blocked?'blocked':complete?'candidate':partial?'partial':'unknown',prereq:pre?.name,prereqId:pre?.id};
 }
 function buildInline(row,rule){
  const hints=Array.from(String(row.detail||'').matchAll(/\[(?:선행|선결 조건)[^\]\n]+\]/g),m=>m[0]);
  // Grouped records retain original descriptions even if the selected
  // terminal text differs.
  if(!hints.length&&row.variants)for(const v of row.variants)for(const h of String(v.detail||'').matchAll(/\[(?:선행|선결 조건)[^\]\n]+\]/g))if(!hints.includes(h[0]))hints.push(h[0]);
  if(!hints.length)return null;
  const checks=[],add=(label,actual,match)=>checks.push({label,actual,match:hasSave?match:null});
  if(rule?.level!=null)add('주인공 '+rule.level+'급 이상',numLevel===null?'기록 없음':'현재 '+numLevel+'급',numLevel===null?null:numLevel>=rule.level);
  for(const id of rule?.pre||[]){
   const p=rowMap.get(id);
   if(p)add('선행 임무: '+p.name,p.state==='done'?'완료 확인':p.state==='active'?'진행 중':'완료 미확인',p.state==='done'?true:p.state==='active'?false:null);
  }
  for(const art of rule?.arts||[]){
   const found=mainArts.filter(x=>art.ids.includes(scalar(x?.ID??x?.id)));
   const known=Array.isArray(s?.MainRole?.Taolus)&&Array.isArray(s?.MainRole?.Neis)&&Array.isArray(s?.MainRole?.Qings);
   const levels=found.map(x=>scalar(x?.Chong)).filter(v=>v!==null),best=levels.length?Math.max(...levels):null;
   const match=art.chong!=null?best!==null?best>=art.chong:found.length?null:known?false:null:found.length?true:known?false:null;
   add(art.name+(art.chong?' '+art.chong+'중 이상':' 습득'),found.length?(best!==null?'현재 '+best+'중':'습득 기록 있음'):known?'습득 기록 없음':'기록 없음',match);
  }
  for(const [id,name] of rule?.items||[]){
   const match=itemStatus(id);
   add(name+' 보유',match===true?itemLocation(id)+' 보유':match===false?'보유 기록 없음':'보유 여부 확인 필요',match);
  }
  if(rule?.skill){
   const [id,level,name]=rule.skill;
   const list=roleArray(s?.MainRole?.LifeSkills).concat(roleArray(s?.MainRole?.LifeProps));
   const entry=list.find(v=>scalar(v?.ID??v?.id)===id),lv=scalar(entry?.Level);
   add(name+(level>1?' '+level+' 이상':' 습득'),entry?(lv===null?'습득 기록 있음':'현재 '+lv):'습득 기록 없음',entry?(level===1?true:lv===null?null:lv>=level):null);
  }
  if(rule?.relation){
   const [key,rank,name]=rule.relation,value=flags[key];
   add(name+' · '+rank,typeof value==='string'&&value?'현재 '+value:'관계 기록 없음',value===rank?true:null);
  }
  for(const label of rule?.extra||[])add(label,'직접 확인 필요',null);
  // Exact prose not yet mapped stays unknown, never silently passes.
  if(!checks.length)add('원본 선행 조건','직접 확인 필요',null);
  const blocked=checks.some(c=>c.match===false),complete=checks.length>0&&checks.every(c=>c.match===true),partial=checks.some(c=>c.match===true);
  return {text:hints.map(h=>h.slice(1,-1)).join('\n'),checks,status:blocked?'blocked':complete?'candidate':partial?'partial':'unknown'};
 }
 // Exact map-entry triggers from the 60014 branchTrigger scripts.
 // Transcribed as typed predicates, not executable Lua. Server state absent
 // from local saves remains unknown; actual entry into the indicated map is separate.
 const triggerRules={
 '738':['십방집 · 모래바람과 백포승려',[['branch','sfj_help','==',-1,'백포승려 선행 완료'],['branch','ts_xuelian','==',-1,'천산난행 원본 완료'],['flag','lxz_heishi','==',2,'암시장 선행 상태'],['flag','sfj_heshang','==',0,'백포승려 후속 미개방'],['unknown','십방집 지정 범위 진입 및 원본 80% 발동 판정']]],
 '739':['십방집 · 지홍 서신',[['level',100],['flag','ylg_book','==',1,'야랑곡 서책 선행'],['branch','ts_xuelian','==',-1,'천산난행 원본 완료'],['branch','sfj_heishi','==',-1,'서왕모의 눈물 완료'],['branch','sfj_loulan','==',-1,'루란 선행 완료'],['flag','sfj_cuicuiback','==',0,'서신 발동 전'],['server','원본 서신 서버 개방 조건']]],

  '600':['망우촌',[['story',1101100,9999999]]],
  '602':['망우촌',[['story',1101100,9999999]]],
  '612':['남양도',[['level',1]]],
  '614':['남양도',[['level',1]]],
  '701':['봉명집',[['level',30]]],
  '741':['낙하진',[['branch','yz_qinzuiliu','==',-1,'유주 선행 임무 완료'],['level',50]]],
  '805':['태안진',[['server','관문 해금 서버 조건'],['level',70]]],
  '850':['형산',[['level',30]]],
  '865':['화산',[['level',90],['branch','dh_wensu','==',-2,'관련 분기 미개방'],['server','돈황 혈안 서버 개방 조건']]],
  '901':['항주',[['level',10]]],
  // hz_jsqjj_cf (3513): map/weather/time and a 40% roll after
  // the Saebuk predecessor. Local saves cannot establish the live roll.
  '1383':['항주 서자객잔 (29,15)',[['branch','hz_jsqjj','==',-2,'현상 공고 미개방'],['branch','sb_saimofei','==',-1,'새북 선행 이야기 완료'],['unknown','원본 날씨 조건 및 게임 시간 4~10'],['unknown','지역 진입 시 원본 40% 발동 판정']]],
  '1436':['남양도 (28,20)·객잔',[['flag','dxs_maze_enter','==',5,'대설산 기관성 통과'],['flag','dxs_qjmaze_reward1','==',2,'대설산 주 보물상자 수령 완료'],['branch','qjd_lyk','==',0,'남양 후속 이야기 시작 전'],['server','새북 기관성 서버 개방 조건']]],
  '903':['항주',[['story',1504050]]],
  '904':['항주',[['level',10]]],
  '906':['항주',[['level',30],['skill',314,150,'요리']]],
  '947':['고소',[['level',15]]],
  '974':['용천진',[['level',10]]],
  '975':['용천진',[['level',10]]],
  '1103':['성도',[['branch','cd_xzyq','==',-2,'해당 분기 미개방'],['branch','cd_panwang','==',-1,'반왕 관련 선행 임무 완료'],['branch','cd_lyxl','<',0,'관련 분기 진행 중이 아님'],['server','서버 개방 조건']]],
  '1142':['청성산',[['level',45],['flag','join_JuHunGe','==',1,'구혼각 가입 기록'],['artAny',20150,10,'최심장'],['unknown','원본 초식 습득 여부 비교']]],
  '1154':['아미산',[['level',90]]],
  '1155':['낙양',[['branch','emei_wydx','==',-1,'의문의 향기 완료'],['branch','ly_lyxl','==',-1,'낙양 선행 임무 완료'],['level',90]]],
  '1156':['창랑문',[['branch','emei_wydxhx','==',-1,'낙양의 소동 완료'],['branch','cd_daozhongmi','==',-1,'성도 선행 임무 완료']]],
  '1617':['영월궁',[['art',23250,7,'휘월신공'],['sect',4,'영월궁']]],
  '1618':['영월궁',[['maxArt',[21470,21480],4,'무상검결 또는 천모잔월장'],['sect',4,'영월궁']]],
  '1628':['영월궁·낙양',[['server','전승 서버 개방 조건'],['flag','wsdex_open','>=',1,'무신전 개방 기록'],['flag','beifen_lyg_old','==',1,'영월궁 전승 자격'],['sect',4,'영월궁']]],
  // Event 5698 opens and un-hints this quest after all three art
  // levels, the school rank and invitation flags are checked together.
  '1759':['검왕각·기린각',[['sect',6,'검왕각'],['flag','class_jianwang','>=',4,'검왕각 승급 단계'],['flag','zhenpai_zg_time','==',1,'진파 임무 개방 대기 완료'],['flag','caoxuanhe_renwu','==',0,'검왕각 제자 안내 전'],['art',21820,8,'서천검법'],['art',23530,8,'검우공'],['art',25530,8,'검투보']]],
  '1722':['창랑문·십방집',[['server','파랑창 서버 개방 조건'],['flag','wsdex_open','>=',1,'무신전 개방 기록'],['branch','cl_dragonspear','==',-1,'창랑 선행 임무 완료'],['sect',5,'창랑문'],['flag','Class_Canglang','==',4,'창랑문 원본 승급 조건']]],
  '402':['낙양',[['flag','nyz_steal','==',100,'남양도 선행 임무 완료'],['story',1301060,9999999]]]
 };
 // Direct NPC dialogue entry commands and their enclosing conditions.
 // All rules use typed comparisons; unobservable map/time/server checks remain unknown.
 const npcRules={
 '1454':['천산 소소 · 천산설련',[['level',80],['flag','ts_xuelian_open','==',0,'천산설련 선행 개방 전'],['branch','ts_xuelian','==',-2,'천산난행 미개방']]],

 '416':['소유설 · 혁검도보 통찰',[['partner',10012,'소유설'],['flag','snx_talent','==',0,'혁검전인 통찰 전'],['bagItem',2207,1,'혁검도보 1개']]],
 '417':['갈일도 · 혁검 구결 전수',[['flag','gyd_snx','==',1,'최종 전수 대기 기록'],['flag','snx_talent','==',1,'혁검전인 선행 완료'],['flag','10012_finish','==',0,'혁검각주 전수 전']]],
 '421':['화산 (6,2) · 곽도의 서신 발굴',[['branch','hua_ChengYuanFeng3','==',13,'발굴 단계 진입'],['flag','CYF_mark3','==',0,'서신 발견 전']]],
 '1428':['대소사 · 최근 상황',[['branch','dxs_lxhx','==',-1,'용상 후속 완료'],['flag','xsl_dzs_open','==',0,'대소사 미개방']]],
 '630':['낙양 농부 · 뱀독 치료',[['flag','30447_shedu','!=',100,'치료 완료 전'],['any','원본 해독제 전달 조건',[['bagItem',2623,1,'해독제 1개'],['bagItem',2632,1,'대체 해독제 1개']]]]],
 '632':['낙양 장수재 · 학문 교류',[['flag','xuewen_30474','==',0,'학문 교류 완료 전']]],
 '644':['낙양 진만두 · 재료 선물',[['flag','favour_30530','<=',10,'최종 보상 수령 전'],['any','선물 가능한 재료',[['bagItem',3913,1,'재료 1종'],['bagItem',3910,1,'재료 1종']]]]],
 '1335':['십방집 교미금 · 연주',[['flag','sfj_play','!=',6,'악보 획득 전'],['skillCompare',301,'>',0,'음률']]],
 '1230':['백산 숲지기 · 나무',[['flag','famulei_cbs','<=',1,'임업장 초기 문의 단계']]],
 '1563':['낙하진 광구 · 수문제자',[['flag','zp_tiandao','>=',99,'천도문 진파 선행 완료'],['flag','entercave_tdm','==',0,'동굴 의뢰 수락 전'],['unknown','낙하진 광구 원본 지역 진입 조건']]],
 '1170':['남령 동굴 (10,8) · 석벽 조사',[['flag','find_WenChangJing','==',0,'문황경 발견 전'],['unknown','원본 동굴 진입 및 조명 조건']]],
 '1171':['형산 동굴 (13,8) · 잿더미 조사',[['flag','nl_xsw','==',4,'선행 흔적 조사 완료'],['flag','wenhuang2_qu','==',0,'잔본 획득 전']]],
 '710':['봉명집 채주인 · 서신 전달',[['flag','caizhu','==',0,'임무 완료 전'],['bagItem',6412,1,'관련 서신 1개']]],
 '801':['태안진 객잔 · 옥패 전달',[['flag','branch_jade','==',0,'옥패 전달 전'],['bagItem',2411,1,'가전 옥패 1개']]],
 '1818':['극락곡 영수동 · 한화주신',[['sect',7,'극락곡'],['flag','jlg_hhzsxx','!=',1,'비기 최초 습득 전'],['flag','jlg_hhzstime','!=',1,'수련 가능 시간'],['bagItem',6334,1,'한옥주 1개']]],
 '1819':['극락곡 신비한 협곡 (19,9) · 전승 조사',[['branch','jlg_zsjd','==',5,'전승 마지막 조사 단계'],['flag','jlg_zsjd5','!=',1,'비기 습득 전']]],
 '1820':['극락곡 이고행 · 파사만법',[['flag','jlgtz_tiaozhan_dengji1','==',1,'등천로 병 등급 달성'],['flag','first_6337','==',0,'비기 교환 전'],['flag','gx_jilegu','>=',8000,'극락곡 공헌 8,000 이상']]],
 '1716':['창랑 구룡반천창 상부 · 서책 열람',[['flag','learnt_6714','<',2,'상부 습득 전'],['bagItem',6714,1,'구룡반천창 상부'],['artField',21670,'MaxChong','<',6,'구룡반천창'],['unknown','창곤 경지 330 이상']]],
 '1153':['아미 동굴 · 몰래 마시기',[['flag','hsn_niangjiu','==',1,'후아주 준비 완료'],['flag','hsn_zuiquanlianxi','!=',1,'최초 습득 전'],['branch','emei_hzdh','==',-1,'선행 이야기 완료'],['skill',316,80,'주예'],['unknown','권법 경지 300 초과']]],

 '1435':['대설산 옹포성 · 다와다길',[['flag','dxs_maze_lyk','<',2,'유연강 선행 문의 가능 단계'],['server','대설산 기관성 서버 개방 조건']]],
 '1176':['천기탑 · 운행 연구',[['questDone','1175','천기핵심 통과'],['skill',308,250,'묵학'],['unknown','원본 연구 개방 주기 및 천기탑 현재 개방 상태']]],
 '1177':['천기탑 · 조작 연구',[['questDone','1175','천기핵심 통과'],['questDone','1176','운행 연구 완료'],['skill',308,300,'묵학'],['unknown','원본 연구 개방 주기 및 천기탑 현재 개방 상태']]],
 '1712':['창랑 추빈 · 까다로운 일',[['flag','Class_Canglang','>=',3,'창랑 승급 단계'],['flag','dragon_cl','==',3,'운룡 창술 선행 완료']]],
 '1719':['창랑 추빈 · 보물 무기',[['flag','dragon_cl','>=',99,'창랑 선행 이야기 조건'],['flag','unlock_ywf','>=',2,'연왕부 개방 조건'],['flag','Class_Canglang','>=',4,'창랑 승급 단계'],['flag','cl_spearreborn','==',0,'수색 의뢰 수락 전']]],
 '1612':['영월궁 거석진 · 도전',[['sect',4,'영월궁'],['flag','gx_LinYue','>=',500,'최소 도전 공헌 500'],['unknown','아직 도전 가능한 거석진 오브젝트 여부']]],
 '1822':['극락곡 · 종이학 기연',[['unknown','종이학 출현 확률 및 현재 지역 조건']]],
 '633':['낙양 행각승 · 불학 교류',[['flag','jiaoliu_fx','==',0,'첫 불학 문답 전'],['unknown','행각승 등장 여부']]],
 '634':['행각승 · 후속 불학 교류',[['flag','jiaoliu_fx','>=',2,'첫 불학 교류 도감 완료'],['flag','jiaoliu_fx','<=',3,'최종 보상 지급 전'],['unknown','행각승 재등장 여부']]],
 '1133':['화산 괘대산 · 음양어 눈 조사',[['branch','cd_baguafuxi2','==',-1,'복희도법 선행 임무 종료'],['flag','search_bagua_dragon','==',0,'음양어 눈 미조사']]],
 '641':['낙양 모란 · 미인도 그림 감상',[['flag','huaxiang_ly','==',5,'모란미인도 반환 완료'],['flag','mudanshi_mingyuefeng','==',1,'명월봉 무명 모란 시 확인']]],
 '1510':['소림 달마원 · 대광명신권',[['sect',1,'소림사'],['skill',305,256,'불법'],['flag','gx_ShaoLin','>=',10000,'공덕 10000 이상'],['unknown','권법 경지 150 이상 및 전수 대화 가능 여부']]],
 '1511':['소림 달마원 · 달마팔법신장',[['sect',1,'소림사'],['skill',305,256,'불법'],['flag','gx_ShaoLin','>=',10000,'공덕 10000 이상'],['unknown','곤법 경지 150 이상 및 전수 대화 가능 여부']]],
 '731':['낙하진 소두산 · 말 길들이기',[['flag','ridding','==',0,'말 길들이기 수락 전']]],
 '1672':['태을산 청허노조 · 잃어버린 물건',[['level',50],['flag','find_TaiXi','==',0,'분실물 의뢰 수락 전']]],
 '976':['용천진 농부 · 근황',[['flag','nf_mianfen','==',0,'밀가루 전달 수락 전']]],
 '1173':['남령 왕 아주머니 · 연못 물고기',[['flag','nl_fish_cook','==',0,'물고기 의뢰 수락 전']]],
 '1333':['기련산 은풍 주점 · 설서',[['branch','qls_djzx','!=',20,'주점 대화 가능 조건'],['flag','qls_xyss','==',0,'안부 전달 의뢰 전']]],
 '709':['봉명집 운수촌 · 지주노인',[['flag','branch_fmz_laotian','==',0,'첫 부탁 대화 전']]],
 '1112':['성도 백부인 · 걱정거리',[['flag','bfr_xy','==',0,'만능환 의뢰 수락 전']]],
 '802':['태안진 임씨 집사 · 장기',[['any','거야못 문의 또는 해독제 부탁 단계',[['flag','taz_zhangqi','==',0,'거야못 문의 전'],['flag','taz_zhangqi','==',1,'장기 문의 가능']]]]],
 '1508':['소림사 현혜 · 불법의 얽매임',[['flag','in_MenPai','==',1,'소림사 소속 기록'],['skillCompare',305,'>=',280,'불법'],['skillCompare',305,'<',300,'불법'],['flag','tupo_305','==',0,'불법 돌파 의뢰 전']]],
 '1141':['청성산 · 비천구 보물',[['level',70],['flag','tresurehunting_qc','==',0,'보물 의뢰 수락 전']]],
 '646':['낙양 야경꾼 · 유령도시',[['level',40],['unknown','야경꾼 등장 및 대화 가능 시간']]],
 '700':['봉명서원 봉명노인 · 장서재',[['flag','open_cunchu_fmz','==',0,'장서재 미개방'],['flag','repute','>=',100,'명성 100 이상']]],
 '650':['낙양 · 말해보세요',[['branch','ly_biaoju','!=',0,'직접 표행 진행 중 아님'],['branch','ly_biaoju','!=',99,'직접 표행 종료 대기 아님'],['branch','ly_biaoju_partner','<',0,'동료 표행 진행 중 아님'],['prop',3001,'>=',200000,'보유 은화 20만 문 이상'],['flag','num_Biao','>=',16,'누적 표행 16회 이상'],['branch','shopbook_ly','==',-2,'낙양 상표 임무 미개방'],['server','서버 개방 조건']]],
 '1674':['태을교 · 사상 오의',[['flag','ty_sx_zf','==',2,'사상 오의 개방 대화 단계']]],
 '401':['남양도 · 자세히 묻기',[['flag','nyz_steal','==',0,'류여의 비결 사건 이전']]],
 '536':['구혼각 · 수락',[['flag','JuHunGe_jycOpen','==',1,'구혼각 의뢰 개방'],['flag','join_JuHunGe','==',1,'구혼각 가입'],['flag','lv_JuHunGe','>=',3,'구혼각 단계 3 이상']]],
 '528':['새북 · 원하는 대로 하세요',[['unknown','해당 NPC 등장 조건'],['flag','sb_tb_3','==',1,'탁발준 선행 진행 기록']]],
 '527':['새북 · 동행하기',[['level',55],['flag','sb_tb_2','==',0,'선행 진행 조건'],['partner',10033,'탁발준'],['favour',10033,50,'탁발준']]],
 '800':['태안진 · 뭔가 이상합니다',[['branch','taz_fengshui','==',-2,'잠 못 이루는 밤 미개방']]],
 '1001':['천주 · 부탁 수락',[['branch','qz_dengfenglai','==',-2,'바람을 기다리며 미개방']]],
 '953':['고소 · 고민이 있나요',[['level',50],['flag','gs_huiyi_cf','==',0,'어릴 적 추억 발동 전']]],
 '945':['고소 · 신경여연',[['flag','gs_qgqh_tf','==',0,'신경여연 발동 조건'],['branch','gs_qgqh','<',0,'신경여연 분기 진행 중 아님'],['artField',24110,'Level','>=',1,'선행 경공'],['unknown','경공 경지 100 이상']]],
 '618':['남양도 · 범씨 일가',[['branch','nyz_czdyc','==',-2,'무거운 약재 미개방'],['branch','nyz_dream','==',-1,'작은 꿈 완료'],['server','서버 개방 조건']]],
 '1185':['대리 · 거문고에 진의가 있다',[['flag','alms_50680','>=',10,'선행 누적 기록 10 이상'],['branch','nz_dl_melody','==',-2,'거문고 임무 미개방'],['branch','emei_20210322','==',-1,'아미 선행 임무 완료'],['any','주요 이야기 조건',[['story',9300670,9999998],['all',[['story',9999999,9999999],['flag','gt_task_num','>=',9300670,'저장된 주요 이야기 조건']]]]],['server','서버 개방 조건']]],
 '1763':['검왕각 · 검왕경',[['artEq',23540,9,'검왕경'],['flag','jwg_jwj_cf','==',0,'검왕경 10중 개방 전'],['sect',6,'검왕각'],['flag','class_jianwang','>=',4,'검왕각 승급 단계']]],
 '1765':['검왕각 · 생사륜',[['skillCompare',506,'<=',0,'전륜검의'],['flag','jwg_zljy_cf','==',1,'선행 발동 기록'],['sect',6,'검왕각'],['flag','class_jianwang','>=',4,'검왕각 승급 단계']]],
 '1766':['검왕각 · 대풍검의',[['skillCompare',507,'<=',0,'대풍검의'],['flag','jwg_dfjy_cf','==',0,'대풍검의 개방 전'],['sect',6,'검왕각'],['flag','class_jianwang','>=',4,'검왕각 승급 단계']]],
 '1767':['검왕각 · 기린 조각상',[['skillCompare',505,'<=',0,'왕극검의'],['flag','gc_kirin01','==',1,'기린 조각상 첫째'],['flag','gc_kirin02','==',1,'기린 조각상 둘째'],['flag','gc_kirin03','==',1,'기린 조각상 셋째'],['sect',6,'검왕각'],['flag','class_jianwang','>=',4,'검왕각 승급 단계']]],
 '651':['낙양 · 부탁 수락',[['branch','shopbook_end','==',-1,'상표 선행 임무 완료'],['branch','shopbook_ly','==',-1,'낙양 상표 완료'],['branch','shopbook_cd','==',-1,'성도 상표 완료'],['branch','shopbook_hz','==',-1,'항주 상표 완료'],['branch','shopbook_sfj','==',-1,'십방집 상표 완료'],['branch','shopbook_yz','==',-1,'유주 상표 완료'],['prop',6637,'==',0,'관련 아이템 미보유 조건'],['flag','shopbook_ending_open','==',0,'후속 임무 개방 전'],['server','서버 개방 조건']]],
 '1473':['설원 · 진운창보',[['flag','gx_xy','>=',40000,'설원 공헌 40000 이상'],['flag','beifen_xy','==',4,'설원 관계 단계 4'],['any','선행 발동 경로',[['all',[['branch','xy_zx','==',-1,'설원 이야기 완료'],['branch','zx_help5','<',2,'선행 분기 조건']]],['all',[['unknown','원본 주요 이야기 범위 조건'],['flag','help_xy','>=',1,'설원 지원 기록']]]]]]],
 '1200':['유주 여옥서점 · 양문신 / 강호 잡서',[['level',1],['flag','yz_shizhen','==',0,'첫 서적 의뢰 전']]],
 '711':['쌍왕진 소요무관 · 기흔책 / 고질병',[['flag','branch_swz_yaojiu','<=',1,'고질병 문의 가능']]],
 '6':['배신자 손사 관련 대화',[['flag','nyz_SunXie','==',1,'손사 사건 선행 기록']]],
 '601':['망우촌 · 소개를 돕기',[['flag','wyc_LaoWang','==',1,'소개 관련 대화 단계']]],
 '610':['남양도 · 부탁 수락',[['branch','nyz_dream','==',-2,'작은 꿈 미개방'],['unknown','해당 NPC 등장 조건']]],
 '611':['남양도 · 부탁 수락',[['flag','nyz_Wolf','==',0,'늑대 의뢰 전']]],
 '631':['낙양 · 내기하기',[['flag','LLBei','==',1,'비취 영롱잔 내기 조건']]],
 '647':['낙양 · 걱정거리',[['level',70],['branch','ly_byef','==',-2,'관련 임무 미개방'],['flag','repute','>=',200,'명성 200 이상'],['flag','byef_dating_tudi','==',0,'제자와의 선행 대화 조건']]],
 '658':['낙양 · 어린 시절의 추억',[['level',90],['branch','ly_jiuhenshu','==',-2,'구한서 미개방'],['flag','wss_dlg','==',0,'관련 대화 조건'],['flag','gusu_rqlst','>=',1,'고소 선행 사건 기록'],['server','서버 개방 조건']]],
 '732':['낙하진 · 장대우',[['flag','crazy_30740','==',1,'대우 관련 선행 기록'],['server','서버 개방 조건']]],
 '734':['낙하진 · 동의',[['flag','branch_lxz_YiNao','==',0,'임항 사건 초기 조건']]],
 '770':['창주 · 알겠습니다',[['flag','xam_hunmi','==',0,'관련 인물 상태'],['branch','cz_qiuniang','==',-2,'해당 임무 미개방'],['server','서버 개방 조건']]],
 '771':['창주 · 부탁 수락',[['branch','hj_ml','==',-2,'해당 임무 미개방'],['any','두 수락 분기 중 하나',[['all',[['flag','cz_ml','==',0,'첫 수락 분기'],['server','서버 개방 조건']]],[ 'all',[['flag','cz_ml','==',1,'후속 수락 분기']]]]]]],
 '902':['항주 · 대결 제안',[['unknown','해당 NPC 등장 조건'],['flag','shuipiao_jump','>',0,'물수제비 도약 기록'],['flag','shuipiao_distance','>',0,'물수제비 거리 기록'],['branch','hz_shuipiao','==',-2,'첫 대결 미개방']]],
 '948':['항주 · 귀신 사기극',[['branch','hz_sixiangjian','==',-2,'해당 임무 미개방'],['unknown','해당 NPC 등장 조건']]],
 '1000':['천주 · 왜 웃는 건가요',[['flag','qz_baihua','==',1,'백화창법 선행 대화'],['branch','qz_baihua','==',-2,'백화창법 임무 미개방']]],
 '1004':['천주 · 약속 지키세요',[['branch','qwy_lhj','==',-2,'아진 찾기 미개방'],['flag','lihuo_3','==',1,'선행 진행 기록'],['unknown','해당 NPC 등장 조건']]],
 '1005':['봉명집 · 수심에 찬 얼굴',[['flag','xunazi_two_cf','==',1,'아진 후속 개방 기록']]],
 '1006':['천주 · 부탁 수락',[['flag','qwy_haogan','>=',80,'관련 인물 호감도 80 이상'],['branch','qwy_anqi','==',-2,'추혼십자못 미개방'],['unknown','해당 NPC 등장 조건']]],
 '1007':['천주 · 그렇게는 안 돼요',[['flag','qwy_haogan','>=',120,'관련 인물 호감도 120 이상'],['branch','qwy_zr','==',-2,'축융 장갑 미개방'],['unknown','원본 본편 및 NPC 등장 조건']]],
 '1046':['귀운도 · 장구',[['branch','gyd_zj','==',-2,'초롱꽃 화환 미개방'],['any','귀운도 이야기 진행 또는 완료',[['branch','gyd_zx','>=',3,'귀운도 이야기 진행'],['branch','gyd_zx','==',-1,'귀운도 이야기 종료']]]]],
 '1102':['봉명집 · 그러시죠',[['branch','fmz_suixuzhi','==',-2,'쇄허지 미개방'],['unknown','해당 NPC 등장 조건']]],
 '1117':['성도 · 도와줄게요',[['branch','cd_mzss','==',-2,'서생의 번뇌 미개방'],['branch','hz_jhpz','<',0,'항주 관련 임무 진행 중 아님'],['server','서버 개방 조건']]],
 '1157':['아미산 · 아미산 문의',[['branch','emei_sshua','==',-2,'오영 할머니 미개방']]],
 '1186':['대리 · 돕다',[['branch','nz_ynjt','==',-2,'균중몽 미개방'],['flag','jt_cf','==',1,'선행 발동 기록']]],
 '1362':['기련산 · 이전의 여행',[['branch','qls_notears','<',11,'관련 임무 단계'],['flag','talked_35151','==',7,'선행 대화 7회']]],
 '1559':['천도문 · 난관 봉착',[['flag','Class_Tiandao','>=',6,'천도문 승급 단계'],['flag','teach_30670','==',2,'선행 지도 완료'],['flag','zp_tiandao','<',2,'진파 해금 조건']]],
 '1570':['천도문 · 변동',[['sect',3,'천도문'],['level',100],['flag','csd_kq','==',0,'잔상의 변 개방 전'],['server','서버 개방 조건']]],
 '1664':['태을교 · 소청의 결정',[['flag','ty_xingyun','==',2,'성운검결 개방 대화 단계']]],
 '1670':['태을교 · 승련의 술',[['branch','taiyi_sx_up','==',-1,'신소 선행 임무 완료'],['branch','lv_100_xilian','==',-1,'중주천석 승련·정련 임무 완료'],['flag','100_shenxiao_up','==',0,'신소 승련 전']]],
 '1714':['창랑문 · 진파 선행',[['flag','Class_Canglang','>=',2,'창랑문 승급 단계'],['flag','graduate_cl','==',0,'창랑 졸업 전']]],
 '1761':['검왕각 · 기린검경',[['artEq',21840,9,'기린검경'],['flag','jwg_qljj_cf','==',0,'기린검경 10중 개방 전'],['sect',6,'검왕각'],['flag','class_jianwang','>=',4,'검왕각 승급 단계']]],
 '1762':['검왕각 · 염마검가',[['artEq',21860,9,'염마검가'],['flag','jwg_ymjg_cf','==',0,'염마검가 10중 개방 전'],['sect',6,'검왕각'],['flag','class_jianwang','>=',4,'검왕각 승급 단계']]],
 '1769':['검왕각 · 역검결',[['artEq',21850,9,'역검결'],['sect',6,'검왕각'],['flag','class_jianwang','>=',4,'검왕각 승급 단계'],['branch','jwg_zhenpai_yjj','==',-2,'역검결 10중 임무 미개방'],['server','서버 개방 조건']]],
 '2717':['무쌍성 · 알겠습니다',[['flag','wsc_sjmw_dt','==',0,'관련 사건 개방 전'],['branch','wsc_xiangjia2','==',-1,'선행 임무 완료'],['unknown','게임 내 시간 05시~19시 미만'],['server','서버 개방 조건']]],
 '2726':['무쌍성 · 술 마시러 가자',[['flag','wsc_gbdt_jg','!=',1,'해당 대화 분기 조건'],['flag','wsc_stbran12','==',1,'주점 동행 발동 기록'],['branch','wsc_stbran12','==',-2,'주점 동행 미개방']]],
 '2729':['무쌍성 · 불탑',[['flag','wsc_repute','>=',300,'무쌍성 명성 300 이상'],['branch','wsc_htft','==',-2,'수행길 미개방']]],
 '2731':['무쌍성 · 낙타 행렬',[['flag','wsc_fenggu_kq','==',0,'풍구 개방 전'],['any','천손 관련 선행 단계',[['branch','wsc_tiansun4','>=',0,'후속 이야기 진행'],['branch','wsc_tiansun3','>',10,'선행 이야기 진행']]]]]
 };
 function buildSourceTrigger(row,rule,sourceKind='branchTrigger'){
  if(!rule||!hasSave)return null;
  const [map,conditions]=rule,checks=[];
  const add=(label,actual,match)=>checks.push({label,actual,match});
  const valueFlag=k=>own(flags,k)?scalar(flags[k]):flagsKnown?0:null;
  const valueBranch=k=>own(branch,k)?branchStep(branch[k]?.step):branchKnown?-2:null;
  function artLevel(roles,ids,field,threshold,known){
   const found=roles.flatMap(artsOf).filter(x=>ids.includes(scalar(x?.ID??x?.id)));
   const vals=found.map(x=>scalar(x?.[field])).filter(x=>x!==null),best=vals.length?Math.max(...vals):null;
   return {best,match:best!==null&&best>=threshold?true:found.some(x=>scalar(x?.[field])===null)||!known?null:best===null?false:best>=threshold};
  }
  const artKnown=role=>['Taolus','Neis','Qings'].every(k=>role?.[k]!==null&&typeof role?.[k]==='object');
  const reduceChecks=(list,mode)=>mode==='any'?list.some(x=>x.match===true)?true:list.every(x=>x.match===false)?false:null:list.some(x=>x.match===false)?false:list.every(x=>x.match===true)?true:null;
  function evaluate(c){
   switch(c[0]){
    case 'any':case 'all':{
     const offset=checks.length,children=c[0]==='any'?c[2]:c[1];
     for(const child of children)evaluate(child);
     const list=checks.splice(offset),match=reduceChecks(list,c[0]);
     add(c[0]==='any'?c[1]:'모든 조건',list.map(x=>x.label+' · '+(x.match===true?'충족':x.match===false?'미충족':'미확인')).join(' / '),match);break;}
    case 'questDone':{
     const q=rowMap.get(String(c[1]));
     const match=q?.state==='done'?true:q?.state==='active'||q?.conditions?.length&&q.conditions.every(v=>v.known)&&q.conditions.some(v=>v.match===false)?false:null;
     add(c[2],match===true?'완료 확인':match===false?'미완료':'기록 없음',match);break;}
    case 'partner':{
     const known=s?.Roles!==null&&typeof s?.Roles==='object',r=roleArray(s?.Roles).find(x=>scalar(x?.ID??x?.id)===c[1]);add(c[2]+' 현재 동행',r?'동행 중':known?'동행하지 않음':'기록 없음',r?true:known?false:null);break;}
    case 'favour':{
     const r=roleArray(s?.Roles).find(x=>scalar(x?.ID??x?.id)===c[1]),v=scalar(r?.Favour);add(c[3]+' 호감도 '+c[2]+' 이상',v===null?'기록 없음':'현재 '+v,compare(v,'>=',c[2]));break;}
    case 'skillCompare':{
     const role=s?.MainRole,known=['LifeSkills','LifeProps'].every(k=>role?.[k]!==null&&typeof role?.[k]==='object'),found=skillsOf(role).filter(x=>scalar(x?.ID??x?.id)===c[1]),values=found.map(x=>scalar(x?.Level));const v=values.length&&values.every(x=>x!==null)?Math.max(...values):!found.length&&known?0:null;
     add(c[4]+' 수련 조건',v===null?'기록 없음':'현재 '+v,compare(v,c[2],c[3]));break;}
    case 'artField':{
     const found=artsOf(s?.MainRole).filter(x=>scalar(x?.ID??x?.id)===c[1]),vals=found.map(x=>scalar(x?.[c[2]])),v=vals.length&&vals.every(x=>x!==null)?Math.max(...vals):!found.length&&artKnown(s?.MainRole)?0:null;add(c[5]+' 습득 조건',v===null?'기록 없음':'현재 '+v,compare(v,c[3],c[4]));break;}
    case 'artEq':{
     const v=artLevel([s?.MainRole],[c[1]],'Chong',c[2],artKnown(s?.MainRole));
     add(c[3]+' '+c[2]+'중',v.best===null?'습득 수준 미확인':'현재 '+v.best+'중',v.best!==null?v.best===c[2]:v.match===false?false:null);break;}
    case 'level':add('주인공 '+c[1]+'급 이상',numLevel===null?'기록 없음':'현재 '+numLevel+'급',numLevel===null?null:numLevel>=c[1]);break;
    case 'story':{
     const rawTask=task!==null&&task>=1000000?task:null;
     const current=rawTask===null?'기록 없음':rawTask===9999999?'현재 본편 대기':'주요 이야기 기록 확인';
     add('원본 주요 이야기 진행 조건',current,rawTask===null?null:rawTask>=c[1]&&(c[2]==null||rawTask<=c[2]));break;}
    case 'branch':{const v=valueBranch(c[1]);add(c[4],v===null?'기록 없음':v===-1?'완료':v===-2?'미개방':'진행 단계 '+v,compare(v,c[2],c[3]));break;}
    case 'bagItem':{
     const v=bagCount(c[1]);
     add(c[3],v===null?'가방 기록 없음':'가방 '+v+'개',compare(v,'>=',c[2]));break;}
    case 'prop':{
     // GetP(number) -> getItemCountNoColor; original 3001 is Money.
     // Other special resource IDs must be explicitly restored before use.
     const v=c[1]===3001?scalar(s?.Money):c[1]===6637?bagCount(6637):null;
     add(c[4],v===null?'기록 없음':'현재 '+v.toLocaleString('ko-KR'),compare(v,c[2],c[3]));break;}
    case 'flag':{const v=valueFlag(c[1]);add(c[4],v===null?'기록 없음':'저장 조건 '+v,compare(v,c[2],c[3]));break;}
    case 'sect':{
     const v=own(flags,'in_MenPai')?scalar(flags.in_MenPai):sect;
     const mismatch=v!==null&&sect!==null&&v!==sect;
     add(c[2]+' 소속',mismatch?'문파 저장 기록 불일치':v===null?'기록 없음':v===c[1]?'해당 문파':'다른 문파',mismatch||v===null?null:v===c[1]);break;}
    case 'skill':{
     const list=skillsOf(s?.MainRole),entry=list.find(x=>scalar(x?.ID??x?.id)===c[1]),lv=scalar(entry?.Level);
     const known=['LifeSkills','LifeProps'].every(k=>s?.MainRole?.[k]!==null&&typeof s?.MainRole?.[k]==='object');
     add(c[3]+' '+c[2]+' 이상',lv===null?'습득 수준 미확인':'현재 '+lv,entry?lv===null?null:lv>=c[2]:known?false:null);break;}
    case 'art':case 'maxArt':case 'artAny':{
     const all=c[0]==='artAny',max=c[0]==='maxArt',roles=all?[...currentRoles,...roleArray(s?.Leavers)]:[s?.MainRole];
     const known=roles.every(artKnown)&&(!all||s?.Roles!=null&&s?.Leavers!=null);
     const v=artLevel(roles,Array.isArray(c[1])?c[1]:[c[1]],max?'MaxChong':'Chong',c[2],known);
     add(c[3]+' '+(max?'개방 상한 ':'수련 ')+c[2]+'중 이상',v.best===null?'습득 수준 미확인':(max?'상한 ':'현재 ')+v.best+'중',v.match);break;}
    case 'server':case 'unknown':add(c[1],'별도 확인 필요',null);break;
    default:add('미복원 원본 조건','별도 확인 필요',null);break;
   }
  }
  for(const c of conditions)evaluate(c);
  const status=checks.some(x=>x.match===false)?'blocked':checks.length&&checks.every(x=>x.match===true)?'candidate':checks.some(x=>x.match===true)?'partial':'unknown';
  return {text:(sourceKind==='npcDialogue'?'원본 NPC 대화 조건 · ':'원본 지역 진입 시 발동 조건 · ')+map+(row.opening?.text?'\n\n도감 안내:\n'+row.opening.text:''),checks,status,source:sourceKind,map};
 }
 for(const row of new Set(rowMap.values())){
  const guides=row.children.map(id=>rowMap.get(id)).filter(x=>x?.guide);
  row.guides=guides;
  const starts=guides.filter(x=>/해금 조건|입문 조건|개방 조건|시작 조건/.test(x.name));
  if(starts.length)row.opening={text:starts.map(x=>x.detail).join('\n\n'),checks:[],status:'unknown'};
  const rule=openingRules[row.id],opening=rule&&buildOpening(row,rule);
  if(opening)row.opening=opening;
  if(!row.opening)row.opening=buildInline(row,inlineRules[row.id]);
  const trigger=buildSourceTrigger(row,triggerRules[row.id]);
  if(trigger)row.opening=trigger;
  const npc=buildSourceTrigger(row,npcRules[row.id],'npcDialogue');
  if(npc&&!trigger)row.opening=npc;
  // The original 33640_8 dialogue and give_33640 / give_30938 tables
  // have different gates at each handover. Use current-phase conditions
  // rather than a permanently displayed initial acceptance predicate.
  // Do not use these as completion evidence or to override version review.
  const bookPhase=scalar(flags.yz_shizhen),winePhase=scalar(flags.branch_swz_yaojiu);
  const followup=row.id==='1200'?({
   1:['유주 여옥서점 · 논화 전달',[['bagItem',2717,1,'논화 1권']]],
   2:['유주 여옥서점 · 다음 의뢰',[['level',35],['unknown','원본 2시간 타이머 완료 확인']]],
   3:['유주 여옥서점 · 고악잡편 의뢰',[['level',35]]],
   4:['유주 여옥서점 · 고악잡편 전달',[['bagItem',2719,1,'고악잡편 1권']]],
   5:['유주 여옥서점 · 다음 의뢰',[['level',50],['unknown','원본 2시간 타이머 완료 확인']]],
   6:['유주 여옥서점 · 문황경 의뢰',[['level',50]]],
   7:['유주 여옥서점 · 문황경 초본 전달',[['bagItem',2741,1,'문황경 초본 1권']]]
  })[bookPhase]:row.id==='711'&&[1,2].includes(winePhase)?['쌍왕진 소요무관 · 사담약주 전달',[['bagItem',2414,1,'사담약주 1개']]]:null;
  if(followup&&!row.versionReview){
   const next=buildSourceTrigger(row,followup,'npcDialogue');
   if(next){next.text=next.text.replace('원본 NPC 대화 조건','원본 현재 진행 단계 조건');row.opening=next;}
  }
  if(row.id==='1454'&&branchStep(branch.ts_xuelian?.step)===99&&scalar(flags.ts_xuelian_open)===1){
   row.opening=buildSourceTrigger(row,['천산 사의 · 미복귀',[['flag','ts_xuelian_open','==',1,'천산설련 선행 개방'],['branch','ts_xuelian','==',99,'본편 수락 대기']]],'npcDialogue');
  }
  if(row.cancelledQuest&&row.id==='1719'&&row.opening){
   const membership=sect===null?null:sect===5;
   row.opening.checks.push({label:'창랑 재입문',actual:membership===true?'창랑 소속':membership===false?'창랑 소속 아님':'소속 기록 없음',match:membership});
   const checks=row.opening.checks;
   row.opening.status=checks.some(c=>c.match===false)?'blocked':checks.every(c=>c.match===true)?'candidate':checks.some(c=>c.match===true)?'partial':'unknown';
  }
  if(row.pausedQuest){
   row.opening=buildSourceTrigger(row,['천도문 초유광 · 시험 재시작',[['flag','step1_wuming_td','==',1,'포기 후 재시작 기록'],['sect',3,'천도문'],['flag','Class_Tiandao','>=',6,'천도문 승급 단계 6 이상']]],'npcDialogue');
  }
  if(row.dungeonOpening)row.opening=row.dungeonOpening;
  const initialIds=['415','420','425'];
  if(row.state==='before'&&initialIds.includes(row.id)&&initialIds.some(id=>id!==row.id&&owned.has(companionQuestIds[id]))){row.opening={text:'초기 동료는 선택 영입 방식입니다.',checks:[{label:'초기 동료 선택',actual:'다른 초기 동료 영입 기록 확인',match:false}],status:'blocked'};row.evidence='다른 초기 동료 영입 확인';}
  // Do not recommend already-acquired rewards or terminated quest records as new starts.
  if(row.state==='before'&&(row.acquiredUnconfirmed||row.terminalUnconfirmed)&&row.opening?.status==='candidate')row.opening.status='unknown';
  if(row.opening&&row.state!=='before')row.opening.status='recorded';
 }
 // Do not count "unlock guide" catalogue entries as additional missions.
 const duplicates=new Set(rows.filter(x=>x.type===12&&x.conditions.some(c=>c.key==='in_MenPai'&&c.op==='=='&&c.target===-1)&&rows.some(y=>y.type===12&&y.type2===x.type2&&y.name===x.name&&y.conditions.some(c=>c.key==='in_MenPai'&&c.op==='>='))).map(x=>x.id));
 // Do not infer a universal rank order or treat unverified counters as a contribution balance.
 const factionInfo=new Map();
 for(const [id,[name,gate,min,rankKey,counterKey]] of Object.entries(factionSpecs)){
  const row=rowMap.get(id);if(!row)continue;
  const stage=gate?scalar(flags[gate]):null;
  const rank=rankKey&&typeof flags[rankKey]==='string'&&flags[rankKey].trim()?flags[rankKey].trim():null;
  const counter=counterKey?scalar(flags[counterKey]):null;
  const status=min!=null&&stage!==null?(stage>=min?'open':'below'):row.state==='done'?'recorded':'unknown';
  const related=[...new Set(row.children.map(k=>rowMap.get(k)).filter(x=>x&&!x.guide&&x!==row))].map(x=>({id:x.id,name:x.name,state:x.state}));
  const info={id,name,stage,rank,counter,status,related};
  factionInfo.set(id,info);row.faction=info;
  if(row.state==='done'&&status==='open')row.evidence='세력 개방 단계 확인';
  for(const child of related){const r=rowMap.get(child.id);if(!r.faction)r.faction={...info,related:[]};}
 }
 for(const [id,[factionId,rank,stage,points]] of Object.entries(factionRequirements)){
  const row=rowMap.get(id),info=factionInfo.get(factionId);if(!row||!info)continue;
  if(!row.faction)row.faction={...info,related:[]};
  if(!row.opening)continue;
  const checks=(row.opening.checks||[]).filter(c=>!(/간담상조|지동도합|친밀무간|귀운도 공헌/.test(c.label)));
  if(rank)checks.push({label:info.name+' · '+rank,actual:info.rank?'현재 '+info.rank:info.stage!==null?'저장 개방 단계 '+info.stage:'관계 기록 없음',match:hasSave?(stage!=null&&info.stage!==null?info.stage>=stage:info.rank===rank?true:null):null});
  if(points)checks.push({label:info.name+' 공헌 '+points.toLocaleString('ko-KR')+' 이상',actual:info.counter===null?'관련 누적값 없음':'관련 저장값 '+info.counter.toLocaleString('ko-KR')+' · 공헌 판정 미검증',match:null});
  row.opening.checks=checks;
  if(row.state==='before'){
   row.opening.status=checks.some(c=>c.match===false)?'blocked':checks.length&&checks.every(c=>c.match===true)?'candidate':checks.some(c=>c.match===true)?'partial':'unknown';
   if((row.acquiredUnconfirmed||row.terminalUnconfirmed)&&row.opening.status==='candidate')row.opening.status='unknown';
  }
 }
 const visible=rows.filter(x=>!x.guide&&!duplicates.has(x.id)&&!sectionIds.has(x.id)&&!variantsHidden.has(x.id)&&!bossIds.has(x.id)).map(x=>rowMap.get(x.id));
 for(const row of visible){
  // Do not treat monitor/hidden branch steps as visible accepted quests.
  // Positive hint takes precedence over older source metadata. This is NOT completion.
  const ongoing=(row.variants||[row]).flatMap(v=>[...v.conditions,...(v.journalConditions||[])].filter(c=>c.type===2&&c.progress&&c.record));
  if(row.state==='active'&&ongoing.length&&!ongoing.some(c=>journalShown(c.record.hint))&&ongoing.every(c=>c.record.hint===false||hiddenStage(c.key,c.actual))){
   row.state='before';row.branchReview=true;row.evidence='게임 임무 목록 미표시 · 내부 진행 기록';
   if(row.opening)row.opening.status='recorded';
  }
  // 60014 includes data for unreleased or unverified content. The old
  // KR availability note is not proof of current server status.
  const knownReview=['884','885','886','2000','2010','2020'].includes(row.id);
  const waitingStory=task===9999999&&row.type===1&&row.conditions.some(c=>c.type===1&&c.match===false);
  row.releaseReview=row.state==='before'&&(knownReview||waitingStory);
  if(row.releaseReview)row.evidence=waitingStory?'후속 이야기 대기 · 서버 개방 확인 필요':'한국 서버 개방 여부 확인 필요';
  const branchConditions=row.conditions.filter(c=>c.type===2);
  if(row.state==='before'&&!row.missed&&!row.pausedQuest&&!row.cancelledQuest&&!row.factionReopen&&!row.dungeon&&branchConditions.length&&branchConditions.every(c=>c.branchDone)&&!(['547','549'].includes(row.id)&&scalar(flags.avenge_lxz)!==null&&scalar(flags.avenge_lxz)<99)){
   row.terminalUnconfirmed=true;
   if(!row.releaseReview&&!row.acquiredUnconfirmed)row.evidence='임무 종료 기록 확인 · 추가 조건 미확인';
  }
  if(row.state==='before'&&row.rewardEvidence?.length)row.acquiredUnconfirmed=true;
  const owned=new Set((row.rewardEvidence||[]).map(v=>v.kind+':'+v.id));
  const registered=new Set(row.reward.map(v=>v.kind+':'+v.id));
  row.rewardReviewCount=[...registered].filter(k=>!owned.has(k)).length;
  row.rewardReview=hasSave&&row.state==='before'&&!row.releaseReview&&!row.missed&&row.rewardReviewCount>0;
  if(row.state==='before'&&(row.acquiredUnconfirmed||row.terminalUnconfirmed)&&row.opening?.status==='candidate')row.opening.status='unknown';
  row.unknownStart=row.state==='before'&&!row.releaseReview&&!row.acquiredUnconfirmed&&!row.terminalUnconfirmed&&!row.versionReview&&!row.branchReview&&!row.missed&&(!row.opening||row.opening.status==='unknown');
 }
 // Totals must be computed after resolving shared journal rows, not before.
 // The original journal has one entry per Branch key. A catalogue can
 // contain several reward milestones sharing that key. Preserve completion
 // history, but never render duplicate active journal missions for a shared key.
 const linked=new Set(refs.keys()),ledger=model(s).rows,other=ledger.filter(x=>!linked.has(x.id));
 const owners=new Map(),catalogLinks=new Map(),shownKeysByRow=new Map();
 const actualRecords=row=>(row.variants||[row]).flatMap(v=>[...v.conditions,...(v.journalConditions||[])].filter(c=>c.type===2&&c.record));
 for(const row of visible){
  const records=actualRecords(row);
  for(const k of new Set(records.map(c=>c.key))){const a=catalogLinks.get(k)||[];a.push(row);catalogLinks.set(k,a);}
  if(row.state!=='active')continue;
  const keys=[...new Set(records.filter(c=>c.progress&&journalShown(c.record.hint)).map(c=>c.key))];
  shownKeysByRow.set(row,keys);
  for(const k of keys){const a=owners.get(k)||[];a.push(row);owners.set(k,a);}
 }
 // Original companion catalogue headers can repeat the exact completion
 // predicate of one directly linked personal story. The parent describes
 // recruitment, not a second independent journal entry. When both are
 // active for that exact predicate, retain the specific child. Do not
 // infer completion from this display ownership rule.
 const samePredicate=(a,b)=>{
  const sig=x=>JSON.stringify(terms(x?.finish_req).map(t=>JSON.stringify(t)).sort());
  return terms(a?.finish_req).length>0&&sig(a)===sig(b);
 };
 const visibleSet=new Set(visible);
 for(const parent of visible){
  if(parent.type!==2||parent.state!=='active')continue;
  const keys=shownKeysByRow.get(parent)||[];
  if(!keys.length)continue;
  const matching=new Set();
  for(const v of parent.variants||[parent]){
   const srcParent=byId.get(v.id);
   if(!srcParent)continue;
   for(const childId of v.children){
    const child=rowMap.get(childId),srcChild=byId.get(childId);
    if(!child||child===parent||!visibleSet.has(child)||child.state!=='active'||!samePredicate(srcParent,srcChild))continue;
    const childKeys=shownKeysByRow.get(child)||[];
    if(keys.length===childKeys.length&&keys.every(k=>childKeys.includes(k)))matching.add(child);
   }
  }
  if(matching.size!==1)continue;
  const child=[...matching][0];
  parent.state='before';parent.branchReview=true;parent.unknownStart=false;
  parent.evidence='동료 개인 이야기 진행 · 별도 영입 완료 기록 미확인';
  parent.recruitmentStory=child.id;
  if(parent.opening)parent.opening.status='recorded';
  for(const v of [parent,...(parent.variants||[])]){
   for(const c of [...v.conditions,...(v.journalConditions||[])])if(c.type===2&&keys.includes(c.key))c.progress=false;
  }
  shownKeysByRow.delete(parent);
  for(const k of keys)owners.set(k,(owners.get(k)||[]).filter(r=>r!==parent));
 }
 // Resolve the full many-to-many relationship before inserting journal rows.
 // Otherwise processing one branch first can silently consume a second branch.
 const ambiguous=new Set();
 for(const [row,keys] of shownKeysByRow){
  if(keys.length>1||keys.some(k=>(owners.get(k)||[]).length>1))ambiguous.add(row);
 }
 for(const row of ambiguous){
  row.state='before';row.branchReview=true;row.unknownStart=false;row.evidence='연계 임무 진행 기록 · 게임 임무 목록에서 확인';
  if(row.opening)row.opening.status='recorded';
 }
 const journalExtra=[];
 for(const x of ledger.filter(x=>x.listed)){
  const active=(owners.get(x.id)||[]).filter(r=>r.state==='active'),related=catalogLinks.get(x.id)||[];
  if(active.length===1)continue;
  // Source-specific acceptance/closure evidence may override a stale
  // journal hint. Never suppress a different active catalogue owner.
  if(!active.length&&related.some(r=>r.state!=='active'&&r.sourceJournalSuppressed?.includes(x.id)))continue;
  // A completed flag-backed quest and its stale auxiliary journal record
  // must not be displayed simultaneously as a second accepted mission.
  if(related.some(r=>r.state==='done'&&(r.variants||[r]).some(v=>v.state==='done'&&v.journalConditions?.some(c=>c.key===x.id&&c.progress))))continue;
  let phase=journalStage(x.id,x.step);
  // Exact path sfj_cuicui_15 (6850), NOT sfj_heishi_55.
  if(x.id==='sfj_cuicui'&&x.step===15){
   const vals=[1,2,3].map(i=>{const k='sfj_nuliying_fight'+i;return own(flags,k)?scalar(flags[k]):flagsKnown?0:null;});
   if(vals.every(v=>v===0||v===1)){
    const n=vals.filter(v=>v===1).length;
    phase={name:'암시장 · 노예 진영',detail:'수비대 '+n+'/3곳 승리 확인'+(n===3?' · 후속 사건 확인':'')};
   }
  }
  const name=phase?.name||(related.length?related[0].name+' · 연계 진행':x.source!=='unknown'?x.name:'명칭 미확인 진행 임무');
  const detail=phase?.detail||'게임 임무 목록에 등록된 진행 기록입니다. 현재 단계 안내는 추가 확인이 필요합니다.';
  const j={id:'journal:'+x.id,name,type:0,type2:related[0]?.type2??null,type2name:related[0]?.type2name??null,detail,conditions:[],state:'active',evidence:'게임 임무 목록 표시 기록',parents:[...new Set(related.map(r=>r.id))],children:[],reward:[],opening:null,journal:true,sourceStage:{label:name,next:phase?.detail||''},journalRecord:x};
  journalExtra.push(j);visible.push(j);rowMap.set(j.id,j);
 }
 for(const row of visible){
  const recorded=actualRecords(row);
  if(recorded.length)row.journalListed=recorded.some(c=>c.progress&&journalShown(c.record.hint));
  const current=recorded.find(c=>c.progress&&journalShown(c.record.hint));
  const hint=current&&journalStage(current.key,current.actual);
  if(hint&&row.state==='active'&&!row.sourceStage)row.sourceStage={label:hint.name,next:hint.detail};
 }
 // Source item scripts and quest reward calls. Account-wide usage is not
 // proof of acquisition from any particular quest.
 const positiveCounter=k=>{const n=scalar(flags[k]);return Number.isInteger(n)&&n>=0?n:own(flags,k)?null:flagsKnown?0:null;};
 const usedByRole=id=>{
  const pattern=new RegExp('^'+id+'_([0-9]+)$'),list=[];
  for(const [k,v] of Object.entries(flags)){const m=pattern.exec(k),n=scalar(v);if(m&&Number.isInteger(n)&&n>0)list.push({roleId:Number(m[1]),count:n});}
  return list;
 };
 const namesByRole=new Map([...formerRoles,...currentRoles].map(r=>[scalar(r?.ID??r?.id),typeof r?.Name==='string'?r.Name:null]));
 // Verified event grants omitted from the original catalogue's special_reward.
 // Keep event evidence separate from current inventory, consumption and
 // catalogue conditions. Never infer past faction from present membership.
 const sourceGrantDefs=[
  // Original gyd_zx_160 / branch7603: unconditional reward immediately
  // before the sole explicit gyd_zx close. Do not attach it to an earlier
  // catalogue milestone or merge it with the separate Yuan Sanshi payout.
  {quest:null,kind:1,id:2630,count:3,name:'무상단',branch:'gyd_zx',test:v=>v===-1,source:'노도귀운 최종 이야기 보상'},
  // The close audit includes both Lua calls and table branchClose commands.
  {quest:null,kind:1,id:2636,count:1,name:'익신단',branch:'jwg_bjy',test:v=>v===-1,source:'검왕각 검총 잔검 전달'},
  {quest:'912',kind:1,id:2636,count:1,name:'익신단',branch:'hz_lft',test:v=>v===-1,source:'뇌봉탑 혜능선사 송별 보상'},
  // lft_yincang=2 can be reached via a father-son dialogue without
  // the monk's two-pill award. Do not treat the hidden flag as receipt.
  {quest:'912',kind:1,id:2630,count:2,name:'무상단',flag:'lft_yincang',test:()=>false,conditional:v=>v===2,source:'뇌봉탑 별도 진실 전달 보상 · 선택 경로 확인 필요'},
  // The story grant precedes the catalogue terminal condition.
  // A specific later step is evidence but other possible entry routes
  // have not been exhausted; only confirmed closure is granted.
  {quest:'764',kind:1,id:9339,count:1,name:'천년일적로',branch:'hj_zx',test:v=>v===-1,conditional:v=>v>=347,source:'용호상박 창주 백염 보고 보상'},
  {quest:'1019',kind:1,id:2630,count:2,name:'무상단',branch:'jjb_eatlover',test:()=>false,conditional:v=>v===-1||v>=18,source:'거경방 육비 사례 · 중간 지급 기록'},
  // event630: winning a difficulty and claiming its reward are different.
  // Top-tier claims award exactly one Strength pill regardless of which
  // lower tiers were already claimed. Never count three separate pills.
  {quest:null,kind:1,id:2633,count:1,name:'용호단',flag:'jlgtz_tiaozhan_dengjijl3',test:v=>v===1,source:'극락곡 도전 최고 단계 보상 수령',eligible:'jlgtz_tiaozhan_dengji3'},
  {quest:null,kind:1,id:2635,count:1,name:'웅백단',flag:'give_2812',test:v=>v===1,source:'소림사 경전 전달 보상'},
  // branch8540 and branch10552 pay the same award on mutually exclusive
  // report routes. Event2524 selects the routes (kbs=4 or kbs=3).
  // Evaluation alone precedes payout; require the resulting story step.
  {quest:null,kind:1,id:2630,count:2,name:'무상단',flag:'gyd_zx_rsl',resolve:()=>{
   const kbs=own(flags,'gyd_zx_kbs')?scalar(flags.gyd_zx_kbs):flagsKnown?0:null;
   const rsl=own(flags,'gyd_zx_rsl')?scalar(flags.gyd_zx_rsl):flagsKnown?0:null;
   const step=own(branch,'gyd_zx')?branchStep(branch.gyd_zx?.step):branchKnown?-2:null;
   if(kbs===4)return step===-1||step>=14?'granted':'conditional';
   if([7,8,9].includes(rsl))return kbs===3&&(step===-1||step>=17)?'granted':'conditional';
   return kbs===null||rsl===null?'unknown':'unconfirmed';
  },source:'귀운도 원삼식 평가 보고 보상'},
  // Explicit close-call audit: one source close per branch, both immediately
  // following the final award. These are original 60014 completion records.
  {quest:'981',kind:1,id:2630,count:1,name:'무상단',branch:'lqz_shiyun',test:v=>v===-1,source:'시운 최종 대결 후 지급 이벤트'},
  {quest:'2707',kind:1,id:19009,count:1,name:'역풍환식 수련서',branch:'wsc_nfhx',test:v=>v===-1,source:'무굴 조사 최종 보상'},
  // The intermediate treasure claims do not close the entire catalogue mission.
  {quest:'1010',kind:1,id:2630,count:3,name:'무상단',flag:'get_qzbz',test:v=>Number.isInteger(v)&&v>=1,source:'천주 비단주머니 보물 획득'},
  {quest:'1047',kind:1,id:2635,count:1,name:'웅백단',flag:'reward_9159',test:v=>Number.isInteger(v)&&v>=1,source:'동해 비장 세 번째 보물 · 우물의 철통'},
  // These records have no verified independent catalogue mapping; retain
  // individual evidence, never sum them as distinct guaranteed awards.
  {quest:null,kind:1,id:2630,count:3,name:'무상단',flag:'get_9034',test:v=>Number.isInteger(v)&&v>=1,source:'별도 보물 아이템 개봉 이벤트'},
  {quest:null,kind:1,id:2630,count:2,name:'무상단',flag:'hzx_reward',test:v=>v===2,conditional:v=>v===1,source:'기인장 겨루기 보상'},
  {quest:'1822',kind:1,id:2630,count:1,name:'무상단',flag:'jlg_msly',test:v=>v===5,source:'경화연 최종 지급 이벤트'},
  {quest:'1614',kind:1,id:1802,count:1,name:'청연보법 비결 잔본',flag:'yitian_start',test:v=>v>=2,conditional:v=>v===1,source:'한월령 전달 및 후속 잔본 지급'},
  {quest:'1712',kind:2,id:21650,count:1,name:'등룡 창술',flag:'dragon_cl',test:v=>[10,11,13,99].includes(v),source:'족자 열람 후 무학 습득'}
 ];
 const sourceGrants=sourceGrantDefs.map(d=>{
  const v=d.branch?(own(branch,d.branch)?branchStep(branch[d.branch]?.step):branchKnown?-2:null):own(flags,d.flag)?scalar(flags[d.flag]):flagsKnown?0:null;
  const eligible=d.eligible?(own(flags,d.eligible)?scalar(flags[d.eligible]):flagsKnown?0:null):null;
  const state=d.resolve?d.resolve():v===null?'unknown':d.test(v)?'granted':d.conditional?.(v)?'conditional':eligible===1?'claimable':'unconfirmed';
  return {quest:d.quest,kind:d.kind,id:d.id,count:d.count,name:d.name,state,source:d.source};
 });
 const grantByQuest=new Map();
 for(const g of sourceGrants){const a=grantByQuest.get(g.quest)||[];a.push(g);grantByQuest.set(g.quest,a);}
 for(const row of visible)row.sourceGrants=grantByQuest.get(row.id)||[];
 // Direct permanent training rewards. Do not derive them from current
 // stats (which include equipment, talents and unrelated bonuses).
 // Source event 5730: 1..3 hit per session, gate <100, can end at 102.
 // Branch 8656: HP +5 per grant, max-qi +1 only while counter <200.
 // Events 3/1376: per-character accumulated reward, gate <100, increment 5..12.
 const directTraining=[];
 const trainingStatus=(n,stop)=>n===null?'unknown':stop!==null&&n>=stop?'complete':n>0?'partial':'unconfirmed';
 const trainingCounter=(id,name,flag,stat,multiplier,stop=null)=>{
  const n=positiveCounter(flag);
  return {id,name,stat,scope:'main',roleId:null,recorded:n,amount:n===null?null:n*multiplier,threshold:stop,status:trainingStatus(n,stop)};
 };
 directTraining.push(
  trainingCounter('guiyun-hit','귀운도 파도 수련','num_guiyun_hit','명중',1,100),
  trainingCounter('ng-hp','남궁 선배 경락 조율','ng_addmaxhp','기혈',5),
  trainingCounter('ng-qi','남궁 선배 경락 조율','ng_addmaxzq','단전 상한',1,200),
  trainingCounter('home-shisuo','가원 석쇄 대련','home_ssrx_max','인내',1,31),
  trainingCounter('duanwu-mulan-hp','단오절 목란탕','duanwu_qc_mulan','기혈',5,1),
  trainingCounter('duanwu-mulan-ren','단오절 목란탕','duanwu_qc_mulan','인내',1,1)
 );
 // The current participant is NOT necessarily the past reward recipient.
 // Record actual per-character counters, including former party members.
 for(const [id,name,prefix,stat] of [['hanyuguan','한옥관 수련','getRX_HanYuGuan_','인내'],['biguanshi','폐관실 수련','getMZ_BiGuanShi_','명중']]){
  const ids=new Set([...currentRoles,...formerRoles].map(r=>scalar(r?.ID??r?.id)).filter(n=>Number.isInteger(n)&&n>0));
  for(const key of Object.keys(flags))if(key.startsWith(prefix)&&/^[1-9][0-9]*$/.test(key.slice(prefix.length)))ids.add(Number(key.slice(prefix.length)));
  for(const roleId of [...ids].sort((a,b)=>a-b)){
   const row=trainingCounter(id+':'+roleId,name,prefix+roleId,stat,1,100);
   row.scope='character';row.roleId=roleId;row.roleName=namesByRole.get(roleId)||null;directTraining.push(row);
  }
 }
 // Account-wide count does not identify the winning character(s).
 directTraining.find(x=>x.id==='home-shisuo').scope='account';
 // Soup rewards use a separate saved cumulative HP counter, not the number
 // of meals; the source grants +5 per group of five, with distinct caps.
 directTraining.push(
  trainingCounter('soup-8210','삼계탕','qx_soup_8210','기혈',1,200),
  trainingCounter('soup-8211','소고기무국','qx_soup_8211','기혈',1,400)
 );
 // The restored item table and individual use events establish separate
 // per-character consumption counters (not a shared cap across items).
 const permanentDefs=[
  {kind:1,id:2634,name:'풍령단',effect:'신법 +1 (인물별 최대 5회)',limit:5,mode:'role',perUse:{신법:1}},
  {kind:1,id:2647,name:'염라화',effect:'1회 유력 +1, 2회 신법 +1, 3회 두 속성 각각 +1',limit:3,mode:'role',steps:[{유력:1},{신법:1},{유력:1,신법:1}]},
  {kind:1,id:2648,name:'쇄혈정',effect:'1회 근골 +1, 2회 내식 +1, 3회 두 속성 각각 +1',limit:3,mode:'role',steps:[{근골:1},{내식:1},{근골:1,내식:1}]},
  {kind:1,id:3765,name:'미나리만두',effect:'유력 +1 (인물별 최대 5회)',limit:5,mode:'role',perUse:{유력:1}},
  {kind:1,id:3766,name:'부추만두',effect:'근골 +1 (인물별 최대 5회)',limit:5,mode:'role',perUse:{근골:1}},
  {kind:1,id:3767,name:'돼지고기만두',effect:'신법 +1 (인물별 최대 5회)',limit:5,mode:'role',perUse:{신법:1}},
  {kind:1,id:3768,name:'소고기만두',effect:'내식 +1 (인물별 최대 5회)',limit:5,mode:'role',perUse:{내식:1}},
  {kind:1,id:8806,name:'쉬원금단',effect:'내기 +20 (인물별 최대 5회, 해당 속성 해금 필요)',limit:5,mode:'role',perUse:{내기:20}},
  {kind:1,id:8807,name:'응천옥고',effect:'강기 +30 (인물별 최대 5회, 해당 속성 해금 필요)',limit:5,mode:'role',perUse:{강기:30}},
  {kind:1,id:8823,name:'명사단',effect:'내기 +20 (인물별 최대 5회, 해당 속성 해금 필요)',limit:5,mode:'role',perUse:{내기:20}},
  {kind:1,id:8824,name:'유귀단',effect:'강기 +20 (인물별 최대 5회, 해당 속성 해금 필요)',limit:5,mode:'role',perUse:{강기:20}},
  // Account-wide first-use gates. Repeated ordinary consumption does not
  // re-award these permanent increases.
  {kind:1,id:3746,name:'납팔죽',effect:'계정 최초 유력·근골·신법·내식 각각 +1',mode:'counter',counter:'first_3746',limit:1,firstUse:true},
  {kind:1,id:2650,name:'자오쉬골단',effect:'계정 최초 인내 +100 · 현재 인물만으로 수령자 특정 불가',mode:'counter',counter:'first_2650',limit:1,firstUse:true},
  {kind:1,id:2655,name:'벽린내단',effect:'주인공 최초 내식 +1 및 레벨에 따른 진기 획득',mode:'counter',counter:'eat_2655',limit:1,firstUse:true},
  {kind:1,id:2633,name:'용호단',effect:'유력 +1 (인물별 최대 5회)',limit:5,mode:'role'},
  {kind:1,id:2635,name:'웅백단',effect:'근골 +1 (인물별 최대 5회)',limit:5,mode:'role'},
  {kind:1,id:2636,name:'익신단',effect:'내식 +1 (인물별 최대 5회)',limit:5,mode:'role'},
  {kind:1,id:2649,name:'자청금단',effect:'최대 기혈 영구 증가 (최초 사용·근골 조건에 따라 수치 변동)',limit:1,mode:'role'},
  {kind:1,id:2630,name:'무상단',effect:'공격·방어·기혈·명중·회피·막기·속도 중 영구 증가',mode:'role',stats:[['atk','공격'],['def','방어'],['hp','기혈'],['hit','명중'],['dodge','회피'],['parry','막기'],['speed','속도']]},
  {kind:1,id:9339,name:'천년일적로',effect:'진기량에 따라 공격·내경·강기 각각 5~50 증가, 진기 회복 증가 · 1800 진기 이상으로 사용 시 내식 +1',mode:'counter',counter:'9339_reward',limit:1},
  {kind:3,id:395,name:'암기기교',effect:'비기 습득 및 수련 상한 100 개방',mode:'skill',unlock:'maxlv_395',cap:100},
  {kind:3,id:636,name:'역풍환식',effect:'비기 수련 및 수련 상한 300 개방',mode:'skill',unlock:'636_Max_Book',cap:300,manual:19009}
 ];
 const permanentRewards=permanentDefs.map(d=>{
  const roles=d.mode==='role'?usedByRole(d.id).map(v=>({...v,name:namesByRole.get(v.roleId)||'인물 '+v.roleId})):[],recorded=roles.reduce((n,v)=>n+v.count,0);
  const count=d.mode==='role'?(recorded>0?recorded:flagsKnown?0:null):d.mode==='counter'?positiveCounter(d.counter):null;
  const used=d.firstUse&&count!==null?Math.min(count,1):count;
  const roleProgress=d.mode==='role'&&d.limit?(()=>{
   const ids=new Set([...currentRoles,...formerRoles].map(r=>scalar(r?.ID??r?.id)).filter(n=>Number.isInteger(n)&&n>0));
   for(const role of roles)ids.add(role.roleId);
   return [...ids].sort((a,b)=>a-b).map(roleId=>{
    const n=positiveCounter(d.id+'_'+roleId),valid=n!==null&&n<=d.limit,bonuses={};
    if(valid&&d.steps)for(const step of d.steps.slice(0,n))for(const [stat,value] of Object.entries(step))bonuses[stat]=(bonuses[stat]||0)+value;
    if(valid&&d.perUse)for(const [stat,value] of Object.entries(d.perUse))bonuses[stat]=n*value;
    return {roleId,roleName:namesByRole.get(roleId)||null,used:n,remaining:valid?d.limit-n:null,bonuses:valid&&(d.steps||d.perUse)?bonuses:null};
   });
  })():[];
  const stats=(d.stats||[]).map(([key,label])=>({label,value:positiveCounter(d.id+'_'+key)}));
  const allSkills=currentRoles.flatMap(skillsOf).filter(x=>scalar(x?.ID??x?.id)===d.id),levels=allSkills.map(x=>scalar(x?.Level)).filter(x=>x!==null);
  const level=levels.length?Math.max(...levels):null,unlocked=d.unlock?positiveCounter(d.unlock):null;
  const quantity=d.kind===1?(quantities.get(d.id)||0):d.manual?(quantities.get(d.manual)||0):0;
  const related=visible.filter(x=>!x.missed&&(x.reward.some(v=>v.kind===d.kind&&Number(v.id)===d.id)||x.sourceGrants?.some(v=>v.kind===d.kind&&v.id===d.id))).map(x=>{
   const grant=x.sourceGrants?.find(v=>v.kind===d.kind&&v.id===d.id);
   return {id:x.id,name:x.name,state:x.state,review:!!(x.branchReview||x.terminalUnconfirmed||x.versionReview||x.releaseReview||x.acquiredUnconfirmed),quantity:x.reward.find(v=>v.kind===d.kind&&Number(v.id)===d.id)?.count??grant?.count??1,...(grant?{grantState:grant.state,grantSource:grant.source}:{})};
  });
  const status=d.mode==='skill'?(unlocked!==null&&unlocked>=d.cap?'unlocked':level>0?'learned':quantity>0?'held':'unknown'):used>0||stats.some(x=>x.value>0)?'used':quantity>0?'held':'unknown';
  const eventGrants=sourceGrants.filter(g=>g.kind===d.kind&&g.id===d.id||d.manual&&g.kind===1&&g.id===d.manual);
  return {...d,roles,roleProgress,used,stats,level,unlocked,quantity,inventoryKnown,flagsKnown,related,eventGrants,status};
 });
 const permanentById=new Map(permanentRewards.map(x=>[x.kind+':'+x.id,x]));
 for(const row of visible)row.permanentRewards=[...new Set([...row.reward,...(row.sourceGrants||[])].map(v=>permanentById.get(v.kind+':'+v.id)).filter(Boolean))];
 const acquiredUnconfirmed=visible.filter(x=>x.state==='before'&&!x.releaseReview&&x.acquiredUnconfirmed).length;
 return {permanentRewards,sourceGrants,directTraining,rows:visible,allRows:rows,rowMap,hasSave,dbVersion,marker,markerSource,waiting:task===9999999,counts:Object.fromEntries(['active','done','before'].map(k=>[k,visible.filter(x=>x.state===k).length])),candidates:visible.filter(x=>x.state==='before'&&!x.releaseReview&&!x.acquiredUnconfirmed&&!x.terminalUnconfirmed&&!x.versionReview&&!x.branchReview&&!x.missed&&x.opening?.status==='candidate').length,openingPartial:visible.filter(x=>x.state==='before'&&!x.releaseReview&&!x.acquiredUnconfirmed&&!x.terminalUnconfirmed&&!x.versionReview&&!x.branchReview&&!x.missed&&x.opening?.status==='partial').length,openingBlocked:visible.filter(x=>x.state==='before'&&!x.releaseReview&&!x.acquiredUnconfirmed&&!x.terminalUnconfirmed&&!x.versionReview&&!x.branchReview&&!x.missed&&x.opening?.status==='blocked').length,openingCount:visible.filter(x=>x.opening).length,factions:[...factionInfo.values()],acquiredUnconfirmed,terminalUnconfirmed:visible.filter(x=>x.state==='before'&&!x.releaseReview&&x.terminalUnconfirmed).length,rewardReview:visible.filter(x=>x.rewardReview).length,versionReview:visible.filter(x=>x.state==='before'&&!x.releaseReview&&x.versionReview).length,branchReview:visible.filter(x=>x.state==='before'&&!x.releaseReview&&x.branchReview).length,missedCount:visible.filter(x=>x.missed).length,releaseReview:visible.filter(x=>x.releaseReview).length,unknownStart:visible.filter(x=>x.unknownStart).length,groupedCount:variantsHidden.size,sectionCount:sectionIds.size,bossCount:bossIds.size,other:other.filter(x=>!x.listed),journalExtraCount:journalExtra.length,guideCount:rows.filter(x=>x.guide).length,duplicateCount:duplicates.size};
}

root.NangmanQuest={model,csv,verified,labelForBranch,catalogModel,titleText,rewardList,recurringModel};
})(typeof window!=='undefined'?window:globalThis);
