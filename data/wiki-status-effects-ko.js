// Korean status-effect descriptions; original 60014 fields take precedence over other-version rows.
window.NANGMAN_STATUS_EFFECTS_KO=(function buildWikiStatusEffects(){
 const labels={
  atk:'공격력',def:'방어력',hit:'명중',rating:'명중률',dodge:'회피',parry:'막기',speed:'속도',hp:'기혈',hp_n:'현재 기혈',hp_max:'최대 기혈',hp_back:'기혈 회복',mp:'진원',mp_n:'현재 진원',mp_n_hide:'현재 진원',mp_f:'초기 진원',mp_back:'집기',po_dodge:'회피파기',po_parry:'막기파기',def_ign:'방어 관통',def_ign_per:'방어 관통 효과',antidef_ign:'방어 관통 저항',dmg_off:'피해면역',dmg_off80:'피해면역(별도 보정)',dmg_ref:'피해 반사',dmg_ref_ign:'피해 반사 무시',dmgoffign:'피해면역 무시',dmg_off_count:'피해면역(횟수 연동)',cure:'치료 효과',cure_sj:'받는 치료 효과',kang_debuff:'상태이상 저항',kangbuff:'상태이상 저항',kang_debuff_3:'독 저항',kang_1:'제어 효과 저항',kang_2:'상태이상 저항',kang_3:'독 저항',kang_4:'상태이상 저항',map_move:'이동 속도',distance:'경공 이동 거리',move:'이동 보정',weapon_add:'무기 피해',blood:'흡혈',blood_per:'흡혈 효과',dun:'보호막',hpdun:'손실 기혈 연동 보호막',renxing:'인내',xx_prob:'치명타 확률',xx_crit:'치명타 피해',xx:'치명타 피해 배율',lj_add:'연타 확률',ljatk_add:'연타 위력',fj_add:'반격 확률',fjatk_add:'반격 위력',zj_add:'추격 확률',blade_add:'도법 위력',sword_add:'검법 위력',stick_add:'창곤 위력',unarmed_add:'권각 위력',atk_extend:'천상 피해',gangqi:'강기',gangqiper:'강기 비율',gangqi_ign:'강기 무시',gangqinei_1:'음성 내기 피해 감소',gangqinei_2:'양성 내기 피해 감소',gangqinei_3:'혼원 내기 피해 감소',neij:'내경',neijper:'내경 비율',neis:'내상(초식 사용 시)',neis1:'내상(공격 시)',ngjdmgoff:'내기 피해면역',ngjhp_mul:'내기 기혈 보정',ngj_hp:'내기 기혈 효과',hp_atk:'기혈 연동 공격 보정',hpnew:'기혈 보정',hp_du:'독성 기혈 피해',hp_injure:'기혈 손실·부상',wgcd:'능동 초식 재사용 대기시간',attackcd:'공격 초식 재사용 대기시간',tl_cd:'무공 재사용 대기시간',dmgcap:'피해 상한',subdun:'보호막 감소',except_unarmed_dmg_off:'권각 제외 무기 피해면역',sexd_sj:'이성 상대 피해 보정',scare_atk:'공격력',scare_parry:'막기',atktp1:'권각 공격력',atktp2:'도법 공격력',atktp3:'검법 공격력',atktp4:'창곤 공격력',atksex2:'여성 동료 공격력',def_ref:'방어 연동 반사',hp_back:'기혈 회복',mother_hp:'연결 대상 피해 전이 비율',trans_hp:'기혈 손실 전이 비율',project_enemy:'피해 대신 받기 발동 확률',mp2hp:'진원·기혈 전환 보정',cphpperblood:'기혈 연동 흡혈 보정',losthp_prob:'손실 기혈 연동 치명타 확률',losthp_xxup:'손실 기혈 연동 치명타 피해',anti_xx_up:'치명타 피해 저항',i_atk:'공격 보정',atkspd100:'속도 100당 공격 보정',defignspd100:'속도 100당 방어 관통',dmg_off_tl1:'권각 피해면역',dmg_off_tl2:'도법 피해면역',dmg_off_tl3:'검법 피해면역',dmg_off_tl4:'창곤 피해면역',missskill:'초식 회피 보정',luck_rate:'특수 발동 보정',kundun:'내력 흡수 관련 보정',lockhp:'기혈 고정',message:'특수 전투 효과',attack:'공격 보정'
 };
 const flags={yun:'기절하여 행동할 수 없습니다',bossyun:'강제 행동 제어 상태입니다',yunmax:'기절 관련 특수 제어 상태입니다',ice:'동결되어 행동할 수 없습니다',ice2:'빙결되어 행동이 제한됩니다',tuojiu:'초식을 사용할 수 없습니다',toujiu:'초식을 사용할 수 없습니다',noattack:'일반 공격을 할 수 없습니다',drop:'무기를 떨어뜨립니다',kongzhi:'정신이 제어되어 행동이 제한됩니다',crazy:'피아를 구분하지 못하고 공격합니다',wang:'공격과 이동이 제한되는 특수 제어 상태입니다',siji:'능동 공격을 할 수 없습니다',wudi:'공격 대상에서 제외되는 특수 무적 상태입니다',wudiact:'행동 관련 무적 효과입니다',wudibit:'특수 무적 상태입니다',invalid_all:'효과를 받지 않는 특수 상태입니다',invalid_debuff:'부정적 상태효과에 면역입니다',ngj_effect:'내기 효과를 무효화합니다',neij_invalid:'내기 관련 특수 무효화 효과입니다',no_njeffect:'부정적인 내기 효과를 받지 않습니다',skilldmg_ign:'초식 피해를 무시합니다',limitcure:'기혈 회복과 치료가 제한됩니다',limitcurebit:'치료가 제한되는 특수 상태입니다',antiblood:'상대의 흡혈을 억제합니다',jinghua:'상태이상을 정화합니다',jinghua2:'특정 상태를 정화합니다',jinghuarand:'일부 상태효과를 무작위로 정화합니다',qusanrand:'일부 상태효과를 무작위로 제거합니다',qusanall:'상태효과를 제거합니다',jinghuahp:'정화에 따른 기혈 효과가 적용됩니다',clearhpsum:'누적 기혈 관련 기록을 초기화합니다',sharesubhp1:'연결된 대상 사이에 피해를 나누는 효과입니다',sharesubhp2:'연결된 대상과 피해를 나누어 받습니다',chaofeng:'공격 우선 대상을 강제로 변경합니다',jihuo:'특정 적을 우선 공격합니다',pgjihuo:'일반 공격의 우선 대상이 됩니다',po_njdamage:'내기 피해에 특수 보정이 적용됩니다',lmt_hphigh60:'기혈 회복 상한이 제한됩니다',bld_hphigh60:'기혈 상한 조건에 따라 흡혈이 제한됩니다',lockhp:'기혈이 특정 조건에서 보호됩니다',hp_du:'독성 기혈 피해 효과가 적용됩니다',hp_injure:'부상에 따른 기혈 손실 효과입니다',ngj_hp:'내기 관련 기혈 효과입니다',message:'전투 연출 또는 별도 발동 효과입니다'};
 const ratios=new Set('rating po_dodge po_parry def_ign def_ign_per antidef_ign dmg_off dmg_off80 dmg_ref dmg_ref_ign dmgoffign dmg_off_count cure cure_sj kang_debuff kangbuff kang_debuff_3 kang_1 kang_2 kang_3 kang_4 map_move move weapon_add blood blood_per dun hpdun xx_prob xx_crit xx lj_add ljatk_add fj_add fjatk_add zj_add blade_add sword_add stick_add unarmed_add atk_extend gangqiper gangqi_ign neijper neis neis1 ngjdmgoff hp_atk hpnew except_unarmed_dmg_off sexd_sj scare_atk scare_parry def_ref mother_hp trans_hp project_enemy losthp_prob losthp_xxup anti_xx_up atkspd100 defignspd100 dmg_off_tl1 dmg_off_tl2 dmg_off_tl3 dmg_off_tl4'.split(' '));
 const mixed=new Set('atk def hit dodge parry speed hp hp_max hp_n hp_back mp mp_n mp_n_hide mp_back renxing atktp1 atktp2 atktp3 atktp4 atksex2 i_atk'.split(' '));
 const special={
  '738':'진파 복희도법 사용 시 90급 또는 100급 복희도를 착용하면 영구적인 복희도 버프가 적용됩니다. 방어 관통 10%, 회피파기 20%, 막기파기 10% 증가. 무공 공격력의 30%만큼 초식 공격량이 추가됩니다(최종 피해 30% 증가가 아님). 무공 공격력 2,400 기준 추가 공격량 720. 상승 복희도법은 별도의 착용 연동 효과가 적용됩니다.'
 };

 // Korean 60014 V6.24: empty buff descriptions supplemented from explicit move buff references.
 // Only use these summaries when the Korean metadata signature matches; do not replace an existing description.
 const sourceBlankGuides={
 "1022": [{"buff_round":0,"buff_type_1":"hp_n","buff_fudu_1":-0.09},"심음류도술의 뇌음 정진으로 도처락 명중 시 일정 확률로 추가 피해를 부여합니다. 원본 현재 기혈 감소 보정은 9%입니다."],
 "1464": [{"buff_round":0,"buff_fudu_1":0.015,"buff_type_1":"hp"},"역검결의 명술 정진으로 연산 및 변초 사용 시 내성 중첩에 따라 일정 확률로 기혈 1.5%를 회복합니다."],
 "2883": [{"buff_round":0,"buff_fudu_1":-1,"buff_type_1":"wgcd"},"영서보감의 촌초춘휘 정진으로 유사심궁 시전 대상의 능동 초식 조식이 일정 확률로 1턴 감소합니다."],
 "2887": [{"buff_round":0,"buff_fudu_1":-0.008,"buff_type_1":"hp"},"환영무형검의 침묵 정진은 무성무식이 혈류여주 상태의 적에게 적중할 때 최대 기혈 비례 추가 피해를 부여합니다. 피해량은 정진 점수에 따라 달라집니다."],
 "2888": [{"buff_round":0,"buff_fudu_1":-0.01,"buff_type_1":"hp_n"},"오옥 검결의 전강검 정진 효과입니다. 오옥 검세 2중첩 이상에서 검지구소가 상대의 현재 기혈에 비례한 추가 피해를 입히며, 피해 비율은 정진 점수에 따라 달라집니다."],
 "2902": [{"buff_round":0,"buff_fudu_1":-0.04,"buff_type_1":"hp"},"화현신검결의 검영잔흔 정진으로 화현십일검이 사방사상 상태의 적에게 명중 시 일정 확률로 추가 기혈 피해를 부여합니다."],
 "2906": [{"buff_round":-1},"열양신장의 열망 정진에서 호일당공 발동 확률 증가와 연결되는 내부 상태입니다. 자체 능력치 보정 수치는 원본에 없습니다."],
 "2909": [{"buff_round":0,"buff_fudu_1":-0.01,"buff_type_1":"hp_n"},"취몽신권의 소탁진 정진으로 신선취주가 취 상태의 대상에 명중하면 현재 기혈 비례 추가 피해를 부여합니다. 피해 비율은 정진 점수에 따라 달라집니다."],
 "2915": [{"buff_round":0,"buff_fudu_1":0.02,"buff_type_1":"hp"},"벽파신공·만상마공·호랑쌍세공의 해당 정진 효과로 피격 시 일정 확률로 최대 기혈의 2%를 회복합니다."],
 "2916": [{"buff_round":0,"buff_fudu_1":1,"buff_type_1":"jinghua_2"},"천회백전의 공격으로 수비를 억제함 정진으로 피격 시 일정 확률로 자신의 기절 상태를 해제합니다."],
 "2918": [{"buff_round":0,"buff_fudu_1":0.0025,"buff_type_1":"hp"},"취몽신권의 술의 신선, 건원공의 유춘, 장생결의 춘주, 천주인결의 해납 정진에 공통으로 연결되는 기혈 회복 효과입니다. 각 초식의 발동 조건과 정진 점수에 따른 회복 수치는 다릅니다."],
 "2919": [{"buff_round":0,"buff_type_2":"mp","buff_fudu_2":15,"buff_fudu_1":-2,"buff_type_1":"wgcd"},"천도삼식의 취의 정진으로 소타 발동 시 일정 확률로 능동 초식 조식이 2턴 감소하고 진원 15점을 회복합니다."],
 "2921": [{"buff_round":0,"buff_fudu_1":0.01,"buff_type_1":"hp"},"청아공의 여향 정진으로 사망 시 모든 아군의 기혈을 추가 회복합니다. 회복량은 정진 점수에 따라 달라집니다."],
 "2930": [{"buff_round":0,"buff_fudu_1":20,"buff_type_1":"mp"},"구요이성보의 이성환위 정진으로 천애비린 발동 시 자신의 조식을 감소시키고 진원을 회복합니다. 실제 회복량은 정진 점수와 연결되므로 원본 상태의 20점을 고정 회복량으로 단정하지 않습니다."],
 "2931": [{"buff_round":1},"열양신장의 열망 정진에서 호일당공 발동 확률 보정과 연동되는 내부 상태입니다. 제거 대상은 숨은 상태(2906)입니다."],
 "2932": [{"buff_round":0,"buff_fudu_1":-3,"buff_type_1":"mp"},"염마검가의 무간옥 정진으로 무왕생이 공황 상태의 대상에 명중하면 일정 확률로 상대의 조식을 증가시키고 진원을 감소시킵니다. 진원 감소량은 정진 점수에 따라 달라집니다."],
 "3224": [{"buff_round":-1,"buff_fudu_1":0.0075,"buff_type_1":"dmg_off"},"합일신통의 자명 정진으로 합일 초식 시전 전 피해 감면 효과를 획득합니다. 감면 비율은 정진 점수에 따라 달라집니다."],
 "3363": [{"buff_round":0,"buff_fudu_1":0.01,"buff_type_1":"hp"},"탈천지조화공의 신변 정진으로 삼라 또는 만상 상태를 획득할 때 자신의 기혈을 회복합니다. 회복량은 정진 점수에 따라 달라집니다."],
 "370": [{"buff_round":1},"정주강마신공의 만천불광과 신불귀위를 연결하는 1턴 상태입니다. 신불귀위는 이 상태를 조건으로 참조합니다."],
 "371": [{"buff_round":0,"buff_fudu_1":1.01,"buff_type_1":"mp"},"정주강마신공의 신불귀위와 진롱발외를 연결하는 효과입니다. 초식 설명에는 기혈 회복이 명시되지만 상태 원본에는 진원 보정값이 있어 실제 적용량과 단위는 미확인입니다."],
 "497": [{"buff_round":0},"만도수의 만도일 변초와 연결되는 만도(493) 계수 제거 처리입니다. 도의 길이 3에 도달하면 만도일로 변초합니다."],
 "1008": [{"buff_round":0,"buff_fudu_1":0.03,"buff_type_1":"hp"},"구룡반천창의 노소파풍 및 용의 포효(1007)와 연동되는 기혈 회복 설정입니다. 회복량의 적용 기준은 미확인입니다."],
 "1670": [{"buff_round":-1},"천잠신공의 천잠변 주기와 연동되는 내부 계수입니다. 원본 천잠변은 2턴마다 변화하며 전투당 한 번 재생할 수 있다고 설명합니다."],
 "2371": [{"buff_round":0},"태허신오도의 팔황귀원 변초 시 태허신오 상태 제거와 연결되는 내부 효과입니다. 원본의 제거 대상은 태허신오(2370)입니다."],
 "2607": [{"buff_round":0,"buff_fudu_1":0.05,"buff_type_1":"hp_n"},"파랑창의 십면매복이 사투 상태에서 체력 소모 대신 회복으로 전환되는 효과와 연결됩니다. 원본 현재 기혈 회복 보정은 5%이며 늑대 깃발은 쓰러지지 않는다(2606) 상태와 연동됩니다."],
 "2610": [{"buff_round":0},"파랑창의 봉낭거서 처치 연계 아군 전체 기혈 회복 상태입니다. 원본에 회복 수치가 직접 설정되어 있지 않아 정확한 회복량은 미확인입니다."],
 "2612": [{"buff_round":0,"buff_fudu_1":0.1,"buff_type_1":"hp_n"},"파랑창의 십면매복 초식 공격 시 회복 전환 보정은 현재 기혈 10%로 일반 공격의 두 배입니다. 늑대 깃발은 쓰러지지 않는다(2606) 상태와 연동됩니다."],
 "2613": [{"buff_round":-1},"파랑창의 십면매복 보충 초식이 전투 시작 시 부여하는 내부 감시 상태입니다. 원본 제거 대상은 사투(2605)입니다."],
 "2817": [{"buff_round":0},"영서보감의 유사심궁 시전과 연결되는 점촉연등(2805) 제거 처리입니다."],
 "2826": [{"buff_round":0,"buff_fudu_1":0,"buff_type_1":"message"},"영서보감의 유사심궁 시전과 연결되는 연등 연출·메시지 상태입니다. 자체 능력치 보정 수치는 확인되지 않습니다."],
 "3047": [{"buff_round":-1},"진운창법의 전투 시작 및 후속 고무 초식에 연동되는 내부 창법 보너스 상태입니다. 개별 능력치 보정량은 원본에 직접 설정되어 있지 않습니다."],
 "3365": [{"buff_round":-1},"탈천지조화공의 법현육합이 조화 9중첩에서 삼라 상태로 전환될 때 연동되는 내부 감시 상태입니다."],
 "4018": [{"buff_round":-1},"풍화설월의 창산을 넘기 어렵다 초식과 연동되는 숨은 상태입니다. 동료 사망 및 금월난득 최대 중첩 시 위치 변경 조건이 적용되며 전투당 한 번 발동합니다."],
 "254": [{"buff_round":0,"buff_fudu_1":-999999,"buff_type_1":"hp"},"혈살공의 혈살 비술 자폭과 연결되는 기혈 감소 효과입니다. 원본에는 특수 수치가 설정되어 있어 정확한 적용량은 미확인입니다."],
 "418": [{"buff_round":0},"현명경의 현명내기 3중첩 이후 능동 초식으로 한독을 부여할 때의 현명경 제거 처리와 연결됩니다."],
 "918": [{"buff_round":1},"태현진경의 태현경 폭발과 연결되는 상태입니다. 공격 시 내식에 영향을 받는 확률로 폭발하여 추가 피해와 기혈 회복이 발생합니다."],
 "1514": [{"buff_round":0,"buff_fudu_1":20,"buff_type_1":"mp"},"대량검전의 협객행 격살과 연결되는 진원 20점 증가 설정입니다. 격살의 발동 조건은 협객행 초식 설명을 참조합니다."],
 "2609": [{"buff_round":-1},"파랑창의 봉낭거서로 적을 처치할 때 아군 전체에 강화 효과를 부여하는 처리와 연결됩니다. 개별 수치와 지속 조건은 미확인입니다."],
 "2616": [{"buff_round":0},"파랑창의 핏빛 황사 시전 시 적의 랑서가 5중첩에 도달하면 창랑소풍으로 변초합니다. 이 상태는 랑서 제거 처리와 연결됩니다."],
 "2804": [{"buff_round":-1,"buff_type_1":"hit","buff_fudu_1":0.15},"영서보감의 영서일지와 연결되는 이경역도 상태입니다. 원본 명중 증가 설정은 15%이며 실제 적용 조건은 초식 설명을 참조합니다."],
 "2805": [{"buff_round":-1,"buff_fudu_1":0.3,"buff_type_1":"hit"},"영서보감의 이경역도와 연결되는 점촉연등 상태입니다. 원본 명중 증가 설정은 30%이며 실제 적용 조건은 초식 설명을 참조합니다."],
 "2806": [{"buff_round":-1,"buff_fudu_1":0.45,"buff_type_1":"hit"},"영서보감의 점촉연등과 연결되는 유사심궁 상태입니다. 원본 명중 증가 설정은 45%이며 실제 적용 조건은 초식 설명을 참조합니다."],
 "2816": [{"buff_fudu_2":-2,"buff_type_3":"mp","buff_fudu_1":0.07,"buff_type_1":"hp","buff_round":0,"buff_type_2":"wgcd","buff_fudu_3":20},"도심종마의 마종 4중첩 시 연마와 연결되는 기혈 회복, 능동 초식 재사용 대기시간 2턴 감소, 진원 20점 증가 설정입니다."],
 "2840": [{"buff_round":0,"buff_fudu_1":1,"buff_type_1":"jinghuarand"},"영서보감의 영서일지 사용 시 얻는 도기보원과 연결되는 무작위 상태 정화 효과입니다. 원본 제거 개수 설정은 1개입니다."],
 "2841": [{"buff_round":0,"buff_fudu_1":1,"buff_type_1":"jinghuarand"},"영서보감의 도기보원 추가 효과와 연결되는 무작위 상태 정화 설정입니다. 원본 제거 개수 설정은 1개이며 추가 발동 조건은 미확인입니다."],
 "3212": [{"buff_round":0,"buff_fudu_1":0.01,"buff_type_1":"hp"},"합일신통의 후이위안과 연결되는 즉시 기혈 회복 효과입니다. 원본 회복량의 적용 기준은 미확인입니다."],
 "7209": [{"buff_round":-1},"안란수미결의 천비우는 최대 3중첩이며 최대 중첩에 도달하면 정도와 식랑을 더 이상 획득하지 않습니다. 이 상태는 최대 중첩 처리와 연결됩니다."],
 "7210": [{"buff_round":-1},"안란수미결의 천비우는 최대 3중첩이며 최대 중첩에 도달하면 정도와 식랑을 더 이상 획득하지 않습니다. 이 상태는 최대 중첩 처리와 연결됩니다."],
 "247": [{"buff_type_3":"jinghua_3","buff_type_2":"jinghua_2","buff_fudu_2":1,"buff_round":0,"buff_fudu_1":1,"buff_fudu_3":1,"buff_type_1":"jinghua_1"},"무하곤법의 무하가격이 기혈 50% 미만에서 발동할 때 부정적 효과를 제거하는 처리 중 하나입니다. 무하가격 전체는 전투당 한 번 발동합니다."],
 "272": [{"buff_round":5,"buff_type_1":"dun","buff_fudu_1":0.03,"buff_type_2":"renxing","buff_fudu_2":0.25},"종옥결의 마기로 상대 내력을 흡수하여 호체강기를 형성합니다. 보호막과 인내 보정이 함께 설정되며 지속 설정은 5턴입니다."],
 "286": [{"buff_round":0,"buff_type_2":"mp","buff_fudu_2":-0.1,"buff_fudu_1":-0.05,"buff_type_1":"hp"},"풍뢰검법과 분뇌도법·분뇌도결의 연결 효과로 대상의 기혈과 진원을 감소시킵니다. 원본에 감소 기준과 세부 발동 조건은 명시되지 않습니다."],
 "296": [{"buff_round":0,"buff_fudu_1":-0.1,"buff_type_1":"hp"},"열양신장과 이화신공을 연계하여 호일당공 사용 시 일정 확률로 이화요원이 발동해 기혈 감소 효과를 부여합니다."],
 "297": [{"buff_round":0,"buff_fudu_1":-0.1,"buff_type_1":"hp"},"열양신장과 이화신공을 연계하여 호일당공 사용 시 일정 확률로 이화요원이 발동해 기혈 감소 효과를 부여합니다."],
 "318": [{"buff_type_3":"jinghua_8","buff_type_2":"jinghua_5","buff_fudu_2":1,"buff_round":0,"buff_fudu_1":1,"buff_fudu_3":1,"buff_type_1":"jinghua_4"},"무하가격 등과 연결되는 특정 유형의 상태이상 정화 효과입니다. 정확한 정화 대상 유형은 미확인입니다."],
 "342": [{"buff_round":0,"buff_fudu_1":-0.05,"buff_type_1":"hp"},"편화칠성권의 칠성집회에서 편화 내기 중첩에 따라 추가 피해가 발생합니다. 이 효과는 해당 내기 폭발과 연결됩니다."],
 "362": [{"buff_round":0,"buff_type_2":"jinghua_9","buff_fudu_2":1,"buff_fudu_1":1,"buff_type_1":"jinghua_7"},"무하곤법의 무하가격이 기혈 50% 미만에서 발동할 때 부정적 효과를 제거하는 처리 중 하나입니다. 무하가격 전체는 전투당 한 번 발동합니다."],
 "417": [{"buff_round":-1,"buff_type_1":"atk","buff_fudu_1":0.2,"buff_type_2":"po_dodge","buff_fudu_2":0.1},"현명경의 현명내기가 축적된 상태와 연결됩니다. 공격력 20%, 회피파기 10% 증가가 설정되어 있으며 실제 적용 조건은 초식 설명을 참조합니다."],
 "606": [{"buff_round":0,"buff_fudu_1":-0.05,"buff_type_1":"hp"},"현천인결의 극식·열은 현천식·습 시전 시 출혈 중인 적의 상처를 찢어 추가 기혈 피해를 입힙니다."],
 "780": [{"buff_round":0,"buff_fudu_1":-0.99,"buff_type_1":"hp_n"},"청아공의 분신 시 자신을 소진하는 데 연결되는 현재 기혈 감소 효과입니다."],
 "785": [{"buff_type_3":"jinghua_3","buff_type_2":"jinghua_2","buff_fudu_2":1,"buff_round":0,"buff_fudu_1":1,"buff_fudu_3":1,"buff_type_1":"jinghua_1"},"청아공의 분신으로 동료의 부정적 효과를 제거하는 처리 중 하나입니다. 정확한 정화 대상 유형은 미확인입니다."],
 "787": [{"buff_type_3":"jinghua_8","buff_type_2":"jinghua_5","buff_fudu_2":1,"buff_round":0,"buff_fudu_1":1,"buff_fudu_3":1,"buff_type_1":"jinghua_4"},"청아공의 분신으로 동료의 부정적 효과를 제거하는 처리 중 하나입니다. 정확한 정화 대상 유형은 미확인입니다."],
 "788": [{"buff_round":0,"buff_type_2":"jinghua_9","buff_fudu_2":1,"buff_fudu_1":1,"buff_type_1":"jinghua_7"},"청아공의 분신으로 동료의 부정적 효과를 제거하는 처리 중 하나입니다. 정확한 정화 대상 유형은 미확인입니다."],
 "920": [{"buff_round":0,"buff_fudu_1":-0.05,"buff_type_1":"hp_n"},"태현진경의 태현경이 공격 시 일정 확률로 폭발하며 상대의 현재 기혈을 감소시키는 효과와 연결됩니다."],
 "1404": [{"buff_round":0},"수춘도결의 영풍불수한 시전 시 자신의 수춘도경을 소모하는 처리와 연결됩니다."],
 "1461": [{"buff_round":0,"buff_type_2":"hp","buff_fudu_2":0,"buff_type_1":"jinghuarand"},"역검결의 동료 협력 추격 시 자신의 무작위 해로운 상태를 정화하는 효과입니다. 세묵진봉 장비가 필요합니다."],
 "1560": [{"buff_round":0,"buff_fudu_1":-0.1,"buff_type_1":"hp"},"열양신장과 이화신공을 연계하여 호일당공 사용 시 일정 확률로 이화요원이 발동해 기혈 감소 효과를 부여합니다."],
 "1596": [{"buff_round":0,"buff_fudu_1":-0.1,"buff_type_1":"hp"},"열양신장과 이화신공을 연계하여 호일당공 사용 시 일정 확률로 이화요원이 발동해 기혈 감소 효과를 부여합니다."],
 "1820": [{"buff_round":0,"buff_type_2":"jinghuarand","buff_fudu_1":0.12,"buff_type_1":"hp"},"귀운결의 혼원기경 4중첩으로 극태·혼원에 진입할 때 연결되는 기혈 회복 및 정화 효과입니다."],
 "1821": [{"buff_type_3":"jinghuarand","buff_round":0,"buff_type_2":"wgcd","buff_fudu_2":-1,"buff_fudu_1":0.1,"buff_type_1":"hp"},"귀운결의 한음 4중첩으로 극태·한음에 진입할 때 연결되는 기혈 회복, 정화 및 능동 초식 재사용 대기시간 1턴 감소 효과입니다."],
 "1822": [{"buff_type_3":"jinghuarand","buff_round":0,"buff_type_2":"jinghuarand","buff_fudu_1":0.1,"buff_type_1":"hp"},"귀운결의 적양태 4중첩으로 극태·적양에 진입할 때 연결되는 기혈 회복 및 정화 효과입니다."],
 "2098": [{"buff_round":0},"혈마도법의 갈혈 4중첩 시 혈음광도참으로 변초하면서 갈혈을 소모하는 처리와 연결됩니다."],
 "2369": [{"buff_round":0,"buff_type_1":"clearhpsum"},"태허신오도의 팔황귀원과 연결되는 누적 기혈 손실 기록 초기화 효과입니다."],
 "2405": [{"buff_round":0},"탕마창결의 탕마무회는 탕마진의 보유 시 힘을 소모해 발동합니다. 이 상태는 탕마경 제거 처리와 연결됩니다."],
 "2856": [{"buff_round":0,"buff_fudu_1":-0.99,"buff_type_1":"mp_n_hide"},"귀소음풍도의 혼비백산 변초와 연결되는 현재 진원 감소 효과입니다. 원본 초식은 진원 150 이상 조건을 명시합니다."],
 "3188": [{"buff_round":-1},"합일신통의 합일로 기혈 30% 이하에서 흩어진 진기를 회수하고 이후 동료에게 진기를 분배하지 않는 처리와 연결됩니다."],
 "4011": [{"buff_round":4},"풍화설월로 회피할 때마다 금월난득을 1중첩 획득합니다. 최대 4중첩입니다."],
 "7523": [{"buff_round":-1},"풍신퇴의 공격·회피 후 동풍운 중첩 획득과 연동되는 숨은 상태입니다. 동풍운 5중첩마다 신풍동이 추가됩니다."],
 "7603": [{"buff_round":1},"최심장의 최심쌍인 시전 시 식심과 부골의 독에 모두 중독된 상대에게 최심단혼의 혼합 독 효과가 이어집니다. 이 상태는 선행 처리용입니다."],
 "29020": [{"buff_round":0,"buff_type_1":"mp","buff_fudu_1":-9.9},"서자군검의 외유내강 비기 활성화 후 동경·잔설 사용 시 일정 확률로 적의 진원을 감소시킵니다. 정확한 감소량은 미확인입니다."],
 "273": [{"buff_round":0,"buff_type_1":"mp_n","buff_fudu_1":-0.1},"종옥결의 마기 효과로 상대의 현재 진원을 흡수해 자신의 호체강기로 전환합니다."],
 "287": [{"buff_round":-1,"buff_type_1":"dmg_ref","buff_fudu_1":0.15,"buff_type_2":"kang_debuff","buff_fudu_2":0.1},"이화결의 열양강기가 몸을 감싸 피해 반사 15%와 상태이상 저항 10% 보정을 부여합니다."],
 "291": [{"buff_round":-1,"buff_type_1":"atk","buff_fudu_1":0.03,"buff_type_2":"def","buff_fudu_2":0.05},"광망탄상공의 탄상으로 피격 시 내식에 영향을 받는 확률로 공세를 흡수합니다. 공격력 3%, 방어력 5% 증가 설정입니다."],
 "292": [{"buff_round":2,"buff_type_1":"atk","buff_fudu_1":0.3,"buff_type_2":"def","buff_fudu_2":0.5},"광망탄상공의 광망화천룡으로 내력이 변해 공격력 30%, 방어력 50% 증가 설정이 적용됩니다. 원본 지속 설정은 2턴입니다."],
 "293": [{"buff_round":2,"buff_type_1":"def","buff_fudu_1":-0.15},"쇄악창법의 공격 시 팔힘에 영향을 받는 확률로 붕산경 1단계를 부여합니다. 방어 15% 감소, 원본 지속 설정 2턴입니다."],
 "328": [{"buff_round":0,"buff_fudu_1":0.08,"buff_type_1":"hp"},"용조수의 포풍식 또는 포잔식 후 신법에 영향을 받는 확률로 나운식을 시전해 자신의 기혈을 회복합니다."],
 "334": [{"buff_round":0,"buff_fudu_1":0.18,"buff_type_1":"hp"},"대광명신권의 숨겨진 무아지옥 초식으로 자신의 기혈을 회복합니다."],
 "349": [{"buff_round":3,"buff_type_1":"mp_back","buff_fudu_1":-5},"무상겁지의 일지황량으로 상대 경맥을 막아 집기 5점을 감소시킵니다. 원본 지속 설정은 3턴입니다."],
 "350": [{"buff_round":3,"buff_type_1":"hp_back","buff_fudu_1":400,"buff_type_2":"atk","buff_fudu_2":0.08},"용상반야공의 서천여래 시전 후 십룡십상으로 기혈 회복량 400점, 공격력 8% 증가 설정이 적용됩니다. 원본 지속 설정은 3턴입니다."],
 "452": [{"buff_round":3,"buff_type_1":"speed","buff_fudu_1":-0.15,"buff_type_2":"hit","buff_fudu_2":-0.05,"buff_type_3":"mp_back","buff_fudu_3":-1.01},"능상창술의 빙동삼척 공격 시 내식에 영향을 받는 확률로 한상을 부여합니다. 속도·명중·집기가 감소하며 원본 지속 설정은 3턴입니다."],
 "711": [{"buff_round":0,"buff_type_1":"mp_n","buff_fudu_1":-0.45},"천모잔월장의 비월산화 추가 공격으로 무작위 적의 현재 진원을 일부 감소시킵니다."],
 "830": [{"buff_round":3,"buff_type_1":"dun","buff_fudu_1":0.2,"buff_type_2":"renxing","buff_fudu_2":200},"천일신공의 천일둔기로 진기를 응집해 공격을 막는 보호막을 형성합니다. 인내 200점 증가 설정이 함께 적용되며 원본 지속 설정은 3턴입니다."],
 "872": [{"buff_round":0,"buff_type_1":"hp","buff_fudu_1":-0.04},"현천일기 5단계로 방패를 형성한 천일신공은 피격 시 내식에 영향을 받는 확률로 적에게 진상 피해를 부여합니다."],
 "919": [{"buff_round":0,"buff_fudu_1":0.03,"buff_type_1":"hp"},"태현진경의 태현경이 공격 시 내식에 영향을 받는 확률로 폭발하면 자신의 기혈을 회복합니다."],
 "941": [{"buff_round":-1,"buff_type_1":"hit","buff_fudu_1":0.15,"buff_type_2":"stick_add","buff_fudu_2":0.1},"촉룡창결의 촉조구유로 상대에게 빈틈이 없을 때 모든 아군의 명중이 15%, 창곤 위력이 10% 증가합니다."],
 "1001": [{"buff_round":2,"buff_type_1":"def","buff_fudu_1":-0.25},"소랑 창술의 랑소유월 후 신법에 영향을 받는 확률로 베기 초식이 발동해 상대의 방어를 25% 낮춥니다. 원본 지속 설정은 2턴입니다."],
 "1002": [{"buff_round":2,"buff_type_1":"def","buff_fudu_1":-0.35},"천랑 창술의 천랑탄월 후 신법에 영향을 받는 확률로 베기 초식이 발동해 상대의 방어를 35% 낮춥니다. 원본 지속 설정은 2턴입니다."],
 "1216": [{"buff_round":0,"buff_type_2":"mp","buff_fudu_2":25,"buff_fudu_1":0.1,"buff_type_1":"hp"},"현음장의 음풍노호 또는 고산절한으로 적을 처치하면 화정 효과를 획득해 기혈을 회복하고 진원 25점을 얻습니다."],
 "1512": [{"buff_round":0,"buff_type_2":"jinghuahp","buff_fudu_2":0.05,"buff_fudu_1":0.1,"buff_type_1":"hp"},"검왕경의 용장연으로 모든 역효과를 제거하고 기혈을 10% 회복하며 제거한 역효과에 따라 추가 5% 회복 효과가 적용됩니다. 전투당 한 번 발동합니다."],
 "2169": [{"buff_round":0,"buff_fudu_1":8,"buff_type_1":"mp"},"순수 유리체의 무구신으로 피격 시 내식에 영향을 받는 확률로 진원 8점을 얻습니다."],
 "2570": [{"buff_round":0,"buff_type_2":"qusanrand","buff_fudu_1":1,"buff_fudu_2":1,"buff_type_1":"jinghuarand"},"무정검의 절정으로 초식 시전 시 자신의 이로운 효과와 해로운 효과를 각각 하나씩 소모하여 절정 효과로 전환합니다."],
 "2857": [{"buff_round":0,"buff_fudu_1":-2,"buff_type_1":"wgcd"},"귀소음풍도의 역음양은 손실 기혈에 영향을 받아 능동 초식의 조식을 일부 되돌립니다. 연결 효과의 재사용 대기시간 감소 설정은 2턴입니다."],
 "226": [{"buff_round":0,"buff_type_1":"def","buff_fudu_1":-0.15},"용선장의 선생선멸 시전 시 용선기경 효과로 상대의 방어를 일부 무너뜨립니다."],
 "256": [{"buff_round":0,"buff_type_1":"hp","buff_fudu_1":0.15},"대음양수의 음양쌍극 시전 시 상대에게 양기가 있으면 탄음환양 효과로 자신의 기혈을 회복합니다."],
 "257": [{"buff_round":0,"buff_type_1":"mp","buff_fudu_1":0.15},"대음양수의 음양쌍극 시전 시 상대에게 음기가 있으면 번양복양 효과로 자신의 진원을 회복합니다."],
 "277": [{"buff_round":0,"buff_type_1":"hp_n","buff_fudu_1":0.1},"혈의검법의 두견읍혈 시전 시 극락혈해 효과로 혈독에 중독된 상대의 기혈을 빼앗습니다."],
 "344": [{"buff_round":0,"buff_type_1":"mp","buff_fudu_1":20},"무상신공의 입미 효과로 초식 시전 시 내식에 영향을 받는 발동 확률에 따라 진원 20점을 돌려받습니다."],
 "782": [{"buff_round":0,"buff_type_1":"hp","buff_fudu_1":-0.04},"청아공의 진시 효과로 자신보다 기혈 비율이 높은 적에게 공격받으면 그 적에게 최대 기혈의 4%에 해당하는 감소 효과를 적용합니다."],
 "934": [{"buff_round":0,"buff_type_1":"mp","buff_fudu_1":8},"벽파신공의 낭용 효과로 매 턴 시작 시 내식에 영향을 받는 발동 확률에 따라 진원 8점을 회복합니다."],
 "943": [{"buff_round":0,"buff_type_1":"hp_n","buff_fudu_1":-0.08},"촉룡창결의 기시내명 효과로 명해진기가 잠복된 적을 공격하면 내식에 영향을 받는 발동 확률에 따라 추가 피해를 입힙니다."],
 "1020": [{"buff_round":0,"buff_type_1":"hp","buff_fudu_1":-0.06},"심음류도술에서 유심 기경 보유 시 발동하는 도처낙은 첫 번째 대상에게 최대 기혈의 6%에 해당하는 추가 피해를 입힙니다."],
 "1125": [{"buff_round":0,"buff_type_1":"hp","buff_fudu_1":0.05,"buff_type_2":"mp","buff_fudu_2":5},"현음장의 혼장현음 효과로 현음장의 독에 중독된 상대를 공격할 때 기혈과 진원을 흡수합니다."],
 "1307": [{"buff_round":0,"buff_type_1":"mp","buff_fudu_1":0.1},"첩랑결의 만조 효과로 초식 사용 후 내식에 영향을 받는 발동 확률에 따라 진원이 증가합니다."],
 "315": [
  {
   "buff_round": 0,
   "buff_type_1": "def",
   "buff_fudu_1": -0.15
  },
  "철지선경 효과로 만법귀일 시전 시 상대의 방어를 일부 무시합니다."
 ],
 "329": [
  {
   "buff_round": 0,
   "buff_type_1": "hp",
   "buff_fudu_1": 0.02
  },
  "지반검으로 막기에 성공하면 자신의 기혈을 회복합니다."
 ],
 "510": [
  {
   "buff_round": 0,
   "buff_type_1": "def",
   "buff_fudu_1": -0.25
  },
  "삼청검기 효과로 명중이 증가하며 적의 방어를 일부 무시합니다."
 ],
 "891": [
  {
   "buff_round": 1
  },
  "영유보 사용 후 피격 시 30% 확률로 다음 피격에 대비합니다. 이어지는 영유 효과로 다음 피격 시 피해면역이 12% 증가합니다."
 ],
 "917": [
  {
   "buff_round": 0,
   "buff_type_1": "jinghuarand",
   "buff_fudu_1": 1
  },
  "통락 효과로 매 회차 자신에게 적용된 부정적 상태효과 1개를 제거합니다."
 ],
 "949": [
  {
   "buff_round": 0,
   "buff_type_1": "mp",
   "buff_fudu_1": 10,
   "buff_type_2": "wgcd",
   "buff_fudu_2": -1
  },
  "무성무식이 막히거나 회피되면 무연무고의 별도 발동 조건에 따라 진원 10점과 능동 초식 재사용 대기시간 1턴을 돌려받습니다."
 ],
 "1813": [
  {
   "buff_round": -1,
   "buff_type_1": "hp",
   "buff_fudu_1": 0.015
  },
  "혼원태 효과로 매 회차 시작 시 최대 기혈의 1.5%를 회복합니다."
 ],
 "1814": [
  {
   "buff_round": -1
  },
  "적양태 효과로 매 회차 시작 시 자신의 공격력이 증가합니다. 증가량은 미확인입니다."
 ],
 "1815": [
  {
   "buff_round": -1,
   "buff_type_1": "mp_back",
   "buff_fudu_1": 1.01
  },
  "한음태 효과로 집기가 1점 증가합니다."
 ],
 "2174": [
  {
   "buff_round": 0,
   "buff_type_1": "mp2hp",
   "buff_fudu_1": 0.001,
   "buff_type_2": "hp",
   "buff_fudu_2": 0.2
  },
  "방담현화는 전투 중 기혈이 처음으로 40% 미만이 되었을 때 발동하여 기혈을 회복합니다. 회복량은 현재 진원에 영향을 받습니다."
 ],
 "2808": [
  {
   "buff_round": 0,
   "buff_type_1": "hp",
   "buff_fudu_1": -0.05
  },
  "강정종사의 공격 시 원본 기재 발동 확률은 50%입니다. 대상에게 기혈 감소 효과가 적용됩니다."
 ],
 "2823": [
  {
   "buff_round": 0,
   "buff_type_1": "wgcd",
   "buff_fudu_1": -1,
   "buff_type_2": "hp",
   "buff_fudu_2": 0.03
  },
  "차음조절의 초식이 막히거나 회피될 때 기혈 일부를 돌려받습니다. 원본 보상에 능동 초식 재사용 대기시간 1턴 감소가 포함됩니다."
 ],
 "2827": [
  {
   "buff_round": 0,
   "buff_type_1": "wgcd",
   "buff_fudu_1": -1,
   "buff_type_2": "mp",
   "buff_fudu_2": 10
  },
  "영서일지가 막히거나 회피될 때 능동 초식 재사용 대기시간 1턴과 진원 10점을 돌려받습니다."
 ]
};
 function sourceBlankGuide(id,meta){
  const entry=sourceBlankGuides[String(id)];
  return entry&&meta&&Object.entries(entry[0]).every(([k,v])=>meta[k]===v)?entry[1]:'';
 }
 const fmt=n=>String(Number(Number(n).toFixed(4)));
 function label(k){
  return labels[k]||(/^jinghua(?:rand)?_\d+$/.test(k)?'특정 상태 정화':/^protect_\d+$/.test(k)?'지정 대상 호위':/^hostile_\d+$/.test(k)?'서로 우선 공격':/^wgcd_\d+$/.test(k)?'지정 초식 재사용 대기시간':/^mpf2bf_\d+$/.test(k)?'진원 연동 상태효과':null);
 }
 function valueInfo(key,value){
  if(value==null||typeof value==='object'||value==='')return null;
  const n=Number(value);if(!Number.isFinite(n))return null;
  // 1.0001 is a runtime-calculated sentinel in partner support buffs; never display it as 100.01%.
  if(Math.abs(n-1.0001)<1e-8||Math.abs(n)>100000)return {dynamic:true};
  if(key==='antidef_ign')return {num:-n*100,unit:'%'};
  if(key==='missskill')return {num:n,unit:'%'};
  if(key==='mp_back'&&Math.abs(n)>=1&&Math.abs(Math.abs(n)-Math.round(Math.abs(n))-.01)<1e-7)return {num:Math.sign(n)*Math.round(Math.abs(n)),unit:'점'};
  if(ratios.has(key)||(mixed.has(key)&&Math.abs(n)<1)||(mixed.has(key)&&Math.abs(n)===1&&key!=='mp_back'&&key!=='hp_back'&&key!=='renxing'))return {num:n*100,unit:'%'};
  if(key==='distance')return {num:n,unit:'칸'};
  if(/^(?:wgcd(?:_\d+)?|attackcd|tl_cd)$/.test(key))return Math.abs(n)>=99?{dynamic:true}:{num:n,unit:'턴'};
  if(/^(?:mp2hp|cphpperblood|ngjhp_mul|kundun|luck_rate|message|attack|def_ref|hp_atk|hpnew|subdun|mpf2bf_\d+)$/.test(key))return {dynamic:true};
  return {num:n,unit:'점'};
 }
 function effectPairs(meta,row){
  const pairs=[];
  if(meta&&typeof meta==='object'){
   for(let i=1;i<=12;i++){const k=meta['buff_type_'+i];if(typeof k==='string'&&k)pairs.push([k,meta['buff_fudu_'+i]]);}
   return pairs;
  }
  return Array.isArray(row?.fx)?row.fx.filter(p=>Array.isArray(p)&&typeof p[0]==='string'):[];
 }
 function effectLine(key,value){
  if(flags[key])return flags[key];
  if(/^jinghua(?:rand)?_\d+$/.test(key))return '특정 유형의 상태이상을 정화합니다';
  if(/^hostile_\d+$/.test(key))return '연결된 양측이 서로를 우선 공격합니다';
  if(/^protect_\d+$/.test(key))return value===1?'지정 대상을 호위합니다':'지정 대상 호위 효과가 적용됩니다';
  const title=label(key);
  if(!title)return '별도 전투 처리 효과가 적용됩니다(세부 수치 미확인)';
  if(value==null)return title+' 효과가 적용됩니다(세부 수치 미확인)';
  const f=valueInfo(key,value);
  if(!f||f.dynamic)return title+'에 조건별 보정이 적용됩니다(정확한 적용량 미확인)';
  if(f.num===0)return title+' 변동 없음';
  const magnitude=fmt(Math.abs(f.num))+f.unit;
  if(/^(dun|hpdun)$/.test(key))return title+' '+magnitude+' 적용';
  if(key==='dmgcap')return title+' '+magnitude;
  if(key==='mp_f')return title+' '+magnitude+' '+(f.num<0?'감소':'증가');
  return title+' '+magnitude+' '+(f.num<0?'감소':'증가');
 }
 // The original 60014 tables contain two mp=-9.9 records without an
 // explicit unit or decrement formula. Do not infer a 9.9-point drain.
 function unverifiedDrain(id,key,value){return ['1746','29020'].includes(String(id))&&key==='mp'&&value===-9.9;}
 // 371: source move 21195 describes HP recovery but the linked status
 // stores mp=1.01, with a separate buff_yb reference to 370.
 // The full original table does not establish the conversion formula.
 function conflictingReturn(id,key,value){return String(id)==='371'&&key==='mp'&&value===1.01;}
 function unverifiedSpecialValue(id,key,value){return (String(id)==='7571'&&key==='mp'&&value===1.01)||(String(id)==='1206'&&key==='hp'&&value===-9999.99);}
 function specialValueLine(id,key){return key==='mp'?'진원 관련 특수 효과 (정확한 적용량 미확인)':'기혈 관련 특수 효과 (정확한 적용량 미확인)';}
 // The linked upgrade's boost fields are the authority for point-scaled
 // amounts. These original status defaults are not a universal final value.
 const pointScaledEffects={
  '2888':['hp_n',-0.01],'2887':['hp',-0.008],'2918':['hp',0.0025],
  '2909':['hp_n',-0.01],'3363':['hp',0.01],'2932':['mp',-3],
  '2921':['hp',0.01],'2930':['mp',20],'3224':['dmg_off',0.0075]
 };
 function pointScaled(id,key,value){const f=pointScaledEffects[String(id)];return !!f&&f[0]===key&&f[1]===value;}
 function details(id,meta,row){
  if(String(id)==='738')return ['방어 관통 10% 증가','회피파기 20% 증가','막기파기 10% 증가','무공 공격력의 30%만큼 초식 공격량 증가'];
  return [...new Set(effectPairs(meta,row).map(([k,v])=>unverifiedDrain(id,k,v)?'진원 감소 (정확한 적용량 미확인)':conflictingReturn(id,k,v)?'귀환 효과 (기혈·진원 적용량 미확인)':unverifiedSpecialValue(id,k,v)?specialValueLine(id,k):pointScaled(id,k,v)?label(k)+' · 정진 점수에 따른 보정 (무학 정진 효과 참조)':effectLine(k,v)).filter(Boolean))];
 }
 function duration(meta,row){
  const v=meta?meta.buff_round:row?.round;if(v==null||v==='')return '';
  const n=Number(v);if(!Number.isFinite(n))return '';
  if(n<0)return '지속형(해제 조건 충족 시 종료)';
  if(n===0||n>100)return '발동 및 지속 시간은 별도 조건에 따름';
  return n+'턴';
 }
 function resolve(id,description,meta,row){
  if(special[String(id)])return special[String(id)];
  let s=String(description||'').trim();
  // Exact Korean source-description mismatches, verified against the named
  // status row and its numbered effect fields. Never guess another slot globally.
  if(meta&&String(id)==='754'&&meta.buff_type_1==='yun'&&meta.buff_type_2==='def'&&Number.isFinite(meta.buff_fudu_2)&&meta.buff_fudu_1==null){
   s=s.replace('방어가 {buff_fudu_1} 감소','방어가 {buff_fudu_2} 감소');
  }
  if(meta&&['31038','31039'].includes(String(id))&&meta.buff_type_1==='hp_max'&&meta.buff_type_2==='rating'&&Number.isFinite(meta.buff_fudu_2)){
   const wrong=String(id)==='31038'?'3':'4';
   if(meta['buff_fudu_'+wrong]==null&&meta['buff_type_'+wrong]==null)s=s.replace('명중이 {buff_fudu_'+wrong+'} 증가','명중률이 {buff_fudu_2} 증가');
  }
  const pairs=effectPairs(meta,row);
  if(!s){
   const guide=sourceBlankGuide(id,meta);
   if(guide)return guide;
   const lines=details(id,meta,row).filter(line=>!line.includes('미확인'));
   return lines.length?lines.join('. ')+'.':'';
  }
  let result=s.replace(/\{buff_fudu_(\d+)\}(%?)(점수|점|칸|턴)?/g,(all,i,percent,unit,offset)=>{
   // A missing numbered source slot must not borrow another slot's value.
   const k=meta?meta['buff_type_'+i]:pairs[Number(i)-1]?.[0];
   const val=meta?meta['buff_fudu_'+i]:pairs[Number(i)-1]?.[1];
   const f=label(k)&&!unverifiedDrain(id,k,val)&&!conflictingReturn(id,k,val)&&!pointScaled(id,k,val)&&!unverifiedSpecialValue(id,k,val)?valueInfo(k,val):null;
   if(!f||f.dynamic)return '조건에 따른 수치';
   const after=s.slice(offset+all.length,offset+all.length+14);
   const sign=f.num<0&&!/^\s*(?:만큼\s*)?(?:감소|하락|저하|낮아|잃|소모)/.test(after)?'−':'';
   return sign+fmt(Math.abs(f.num))+(f.unit==='%'?'%':f.unit||(unit==='점수'?'점':unit)||'');
  }).replace(/\{buff_round\}(?:\s*(턴|회|차례))?/g,(all,unit)=>{const n=Number(meta?meta.buff_round:row?.round);return unit&&Number.isFinite(n)&&n>0&&n<=100?String(n)+unit:duration(meta,row)||'조건에 따른 시간'}).replace(/\{[A-Za-z_][A-Za-z0-9_]*\}/g,'조건에 따른 값');
  return result.replace(/초식방어/g,'막기').replace(/회피\s*(?:무시|간파|관통)/g,'회피파기').replace(/막기\s*(?:무시|간파|관통)/g,'막기파기').replace(/기 모으기/g,'집기');
 }
 // Comparing both normalized Hangul and compatibility-jamo sequences also handles text entered before the IME fix.
 function jamo(s){
  const initial='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',medial='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',final=' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
  return Array.from(String(s||'').normalize('NFC')).map(c=>{
   const n=c.charCodeAt(0)-0xac00;
   if(n<0||n>11171)return c;
   return initial[Math.floor(n/588)]+medial[Math.floor(n%588/28)]+(n%28?final[n%28]:'');
  }).join('').replace(/ㅢ/g,'ㅡㅣ').replace(/ㅘ/g,'ㅗㅏ').replace(/ㅙ/g,'ㅗㅐ').replace(/ㅚ/g,'ㅗㅣ').replace(/ㅝ/g,'ㅜㅓ').replace(/ㅞ/g,'ㅜㅔ').replace(/ㅟ/g,'ㅜㅣ');
 }
 function matches(haystack,query){
  const normalize=s=>String(s||'').normalize('NFC').toLowerCase().trim();
  const h=normalize(haystack),q=normalize(query),compact=s=>s.replace(/[\s·ㆍ_-]+/g,'');
  if(!q||h.includes(q)||compact(h).includes(compact(q)))return true;
  const c=compact(q);
  if(/[ㄱ-ㅎㅏ-ㅣ]/.test(c)&&compact(jamo(h)).includes(jamo(c)))return true;
  if(/^[ㄱ-ㅎ]+$/.test(c)){
   const initial='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
   const initials=Array.from(compact(h),ch=>{const n=ch.charCodeAt(0)-0xac00;return n>=0&&n<=11171?initial[Math.floor(n/588)]:ch}).join('');
   return initials.includes(c);
  }
  return false;
 }
 return {details,duration,resolve,matches,label,valueInfo,effectPairs,special};
})();
