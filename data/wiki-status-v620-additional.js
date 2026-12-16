// Additional verified Korean 60014 status rows. Only wiki display fields, no private data.
Object.assign(window.NANGMAN_V620_BUFF_KO||{}, {
 // 60014 kongfu_buff 324 has no buff name or icon; sx_tips="진상!".
 // Explicit references: 21174 지계식, 211703 무형.
 "324": ["진상 (반야장경)","반야장경의 지계식은 무상식 시전 시 내식에 영향을 받는 확률로 강한 내기를 폭발시켜 적에게 기혈 피해를 입힙니다. 무형 정진은 반야장경이 최대 중첩일 때 추가 진상을 부여합니다. 원본 기혈 감소 보정값은 2.5%입니다.","",{"buff_round":0,"buff_type_1":"hp","buff_fudu_1":-0.025}],
 "227": [
  "평안운Ⅰ",
  "공격력과 방어력이 각각 4% 증가합니다.",
  "icon_buff_22",
  {
   "buff_round": 5,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.04,
   "buff_type_2": "def",
   "buff_fudu_2": 0.04
  }
 ],
 "228": [
  "평안운Ⅱ",
  "공격력과 방어력이 각각 6% 증가합니다.",
  "icon_buff_22",
  {
   "buff_round": 5,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.06,
   "buff_type_2": "def",
   "buff_fudu_2": 0.06
  }
 ],
 "229": [
  "평안운Ⅲ",
  "공격력과 방어력이 각각 8% 증가합니다.",
  "icon_buff_22",
  {
   "buff_round": 5,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.08,
   "buff_type_2": "def",
   "buff_fudu_2": 0.08
  }
 ],
 "239": [
  "살의",
  "살의 1단계마다 공격력이 2% 증가하고 방어력이 1% 감소합니다.",
  "icon_buff_47",
  {
   "buff_round": -1,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.02,
   "buff_type_2": "def",
   "buff_fudu_2": -0.01
  }
 ],
 "252": [
  "성라밀포",
  "천라보법을 시전할수록 속도가 빨라지며, 효과 단계마다 회피가 4% 증가합니다.",
  "icon_buff_208",
  {
   "buff_round": -1,
   "buff_type_1": "dodge",
   "buff_fudu_1": 0.04
  }
 ],
 "253": [
  "기절",
  "기절 상태가 됩니다.",
  "icon_buff_06",
  {
   "buff_round": 1,
   "buff_type_1": "yun"
  }
 ],
 "271": [
  "혈독",
  "혈독에 당해 방어력이 5%, 기혈 회복 효과가 30% 감소합니다.",
  "icon_buff_09",
  {
   "buff_round": 3,
   "buff_type_1": "def",
   "buff_fudu_1": -0.05,
   "buff_type_2": "hp_back",
   "buff_fudu_2": -0.3
  }
 ],
 "272": [
  "호체강기",
  "보호막 3% 및 인내 25% 보정이 적용됩니다.",
  "icon_buff_88",
  {
   "buff_round": 5,
   "buff_type_1": "dun",
   "buff_fudu_1": 0.03,
   "buff_type_2": "renxing",
   "buff_fudu_2": 0.25
  }
 ],
 "277": [
  "극락혈해",
  "현재 기혈에 10% 증가 보정이 적용됩니다.",
  "",
  {
   "buff_round": 0,
   "buff_type_1": "hp_n",
   "buff_fudu_1": 0.1
  }
 ],
 "284": [
  "작열",
  "매 턴 기혈이 5%, 현재 진원이 15% 감소합니다.",
  "icon_buff_30",
  {
   "buff_round": 3,
   "buff_type_1": "hp",
   "buff_fudu_1": -0.05,
   "buff_type_2": "mp_n",
   "buff_fudu_2": -0.15
  }
 ],
 "287": [
  "열양강기",
  "피해 반사가 15%, 상태이상 저항이 10% 증가합니다.",
  "icon_buff_88",
  {
   "buff_round": -1,
   "buff_type_1": "dmg_ref",
   "buff_fudu_1": 0.15,
   "buff_type_2": "kang_debuff",
   "buff_fudu_2": 0.1
  }
 ],
 "290": [
  "기린 호위",
  "기린추의 자동 보호 효과로 방어력이 10% 증가하고 매 턴 기혈 500을 회복합니다.",
  "icon_buff_100",
  {
   "buff_round": 2,
   "buff_type_1": "def",
   "buff_fudu_1": 0.1,
   "buff_type_2": "hp_back",
   "buff_fudu_2": 500
  }
 ],
 "291": [
  "탄상",
  "공격력이 3%, 방어력이 5% 증가합니다.",
  "icon_buff_101",
  {
   "buff_round": -1,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.03,
   "buff_type_2": "def",
   "buff_fudu_2": 0.05
  }
 ],
 "292": [
  "광망화천룡",
  "공격력이 30%, 방어력이 50% 증가합니다.",
  "icon_buff_102",
  {
   "buff_round": 2,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.3,
   "buff_type_2": "def",
   "buff_fudu_2": 0.5
  }
 ],
 "293": [
  "붕산경",
  "방어력이 15% 감소합니다.",
  "icon_buff_103",
  {
   "buff_round": 2,
   "buff_type_1": "def",
   "buff_fudu_1": -0.15
  }
 ],
 "308": [
  "타박상Ⅰ",
  "효과 단계마다 공격력이 4%, 방어력이 5% 감소합니다.",
  "icon_buff_16",
  {
   "buff_round": 2,
   "buff_type_1": "atk",
   "buff_fudu_1": -0.04,
   "buff_type_2": "def",
   "buff_fudu_2": -0.05
  }
 ],
 "332": [
  "광명권경",
  "권경 단계마다 방어력이 3%, 명중이 5% 증가합니다.",
  "icon_buff_87",
  {
   "buff_round": -1,
   "buff_type_1": "def",
   "buff_fudu_1": 0.03,
   "buff_type_2": "hit",
   "buff_fudu_2": 0.05
  }
 ],
 "348": [
  "술과 노래",
  "공격력과 상태이상 저항이 각각 10% 증가합니다.",
  "icon_buff_206",
  {
   "buff_round": -1,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.1,
   "buff_type_2": "kang_debuff",
   "buff_fudu_2": 0.1
  }
 ],
 "349": [
  "둔화",
  "집기가 5점 감소합니다.",
  "icon_buff_83",
  {
   "buff_round": 3,
   "buff_type_1": "mp_back",
   "buff_fudu_1": -5
  }
 ],
 "350": [
  "십룡십상",
  "기혈 회복 400점, 공격력 8% 증가.",
  "icon_buff_158",
  {
   "buff_round": 3,
   "buff_type_1": "hp_back",
   "buff_fudu_1": 400,
   "buff_type_2": "atk",
   "buff_fudu_2": 0.08
  }
 ],
 "354": [
  "꿈과 환상",
  "능연의 춤으로 모든 아군의 속도가 8%, 명중이 10%, 집기가 1점 증가합니다.",
  "icon_buff_157",
  {
   "buff_round": -1,
   "buff_type_1": "speed",
   "buff_fudu_1": 0.08,
   "buff_type_2": "hit",
   "buff_fudu_2": 0.1,
   "buff_type_3": "mp_back",
   "buff_fudu_3": 1.01
  }
 ],
 "355": [
  "꿈과 환상",
  "",
  "",
  {
   "buff_round": 0
  }
 ],
 "410": [
  "삼음의 몸",
  "삼음의 몸을 달성한 상태로, 원본 설명상 독에 저항하며 피격 시 공격자가 일정 확률로 중독됩니다.",
  "icon_buff_55",
  {
   "buff_round": -1
  }
 ],
 "416": [
  "현명경",
  "단계마다 공격력이 6%, 명중이 3% 증가합니다.",
  "icon_buff_125",
  {
   "buff_round": -1,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.06,
   "buff_type_2": "hit",
   "buff_fudu_2": 0.03
  }
 ],
 "417": [
  "현명경",
  "공격력이 20%, 회피파기가 10% 증가합니다.",
  "icon_buff_136",
  {
   "buff_round": -1,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.2,
   "buff_type_2": "po_dodge",
   "buff_fudu_2": 0.1
  }
 ],
 "433": [
  "지속 유혈",
  "단계마다 매 턴 현재 기혈이 5% 감소합니다.",
  "icon_buff_19",
  {
   "buff_round": 3,
   "buff_type_1": "hp_n",
   "buff_fudu_1": -0.05
  }
 ],
 "434": [
  "잔근",
  "속도와 회피가 각각 25% 감소합니다.",
  "icon_buff_221",
  {
   "buff_round": -1,
   "buff_type_1": "speed",
   "buff_fudu_1": -0.25,
   "buff_type_2": "dodge",
   "buff_fudu_2": -0.25
  }
 ],
 "435": [
  "단골",
  "공격력이 20%, 명중이 15% 감소합니다.",
  "icon_buff_222",
  {
   "buff_round": -1,
   "buff_type_1": "atk",
   "buff_fudu_1": -0.2,
   "buff_type_2": "hit",
   "buff_fudu_2": -0.15
  }
 ],
 "436": [
  "봉맥",
  "초식을 사용할 수 없으며 집기가 99% 감소합니다.",
  "icon_buff_83",
  {
   "buff_round": -1,
   "buff_type_1": "tuojiu",
   "buff_fudu_1": 1,
   "buff_type_2": "mp_back",
   "buff_fudu_2": -0.99
  }
 ],
 "451": [
  "억제",
  "공격력이 10%, 방어력이 15%, 막기가 20% 감소합니다.",
  "icon_buff_226",
  {
   "buff_round": 2,
   "buff_type_1": "atk",
   "buff_fudu_1": -0.1,
   "buff_type_2": "def",
   "buff_fudu_2": -0.15,
   "buff_type_3": "parry",
   "buff_fudu_3": -0.2
  }
 ],
 "452": [
  "한상",
  "속도 15%, 명중 5%, 집기 1점 감소.",
  "icon_buff_223",
  {
   "buff_round": 3,
   "buff_type_1": "speed",
   "buff_fudu_1": -0.15,
   "buff_type_2": "hit",
   "buff_fudu_2": -0.05,
   "buff_type_3": "mp_back",
   "buff_fudu_3": -1.01
  }
 ],
 "453": [
  "불사",
  "치명상을 입었을 때 잠재력이 발동해 2회 동안 사망하지 않습니다.",
  "icon_buff_139",
  {
   "buff_round": 2,
   "buff_type_1": "lockhp",
   "buff_fudu_1": 1,
   "buff_type_2": "atk",
   "buff_fudu_2": 0.15
  }
 ],
 "461": [
  "침상 피해 증가",
  "침상 단계마다 공격력이 추가로 증가합니다.",
  "",
  {
   "buff_round": 0,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.1
  }
 ],
 "475": [
  "금용공 카운트",
  "죄업의 누적을 기록하는 내부 효과입니다.",
  "",
  {
   "buff_round": -1
  }
 ],
 "476": [
  "죄업",
  "효과 단계마다 방어력과 공격력이 각각 2% 감소합니다.",
  "icon_buff_476",
  {
   "buff_round": -1,
   "buff_type_1": "def",
   "buff_fudu_1": -0.02,
   "buff_type_2": "atk",
   "buff_fudu_2": -0.02
  }
 ],
 "477": [
  "금룡식법",
  "단계마다 공격력이 2.5% 증가하고 첫 턴에 집기 보너스를 제공합니다.",
  "icon_buff_212",
  {
   "buff_round": -1,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.025
  }
 ],
 "496": [
  "고영",
  "회합 종료 시 기혈과 방어력이 각각 3% 감소합니다.",
  "icon_buff_494",
  {
   "buff_round": 1,
   "buff_type_1": "hp",
   "buff_fudu_1": -0.03,
   "buff_type_2": "def",
   "buff_fudu_2": -0.03
  }
 ],
 "515": [
  "천병부Ⅱ",
  "공격력이 2% 증가합니다.",
  "icon_buff_166",
  {
   "buff_round": 1,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.02
  }
 ],
 "516": [
  "천병부Ⅲ",
  "공격력이 3% 증가합니다.",
  "icon_buff_166",
  {
   "buff_round": 1,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.03
  }
 ],
 "532": [
  "현신갑",
  "피해면역이 3% 증가합니다.",
  "",
  {
   "buff_round": 3,
   "buff_type_1": "dmg_off",
   "buff_fudu_1": 0.03
  }
 ],
 "533": [
  "도장",
  "피해면역이 10%, 공격력이 5% 증가합니다.",
  "icon_buff_198",
  {
   "buff_round": 3,
   "buff_type_1": "dmg_off",
   "buff_fudu_1": 0.1,
   "buff_type_2": "atk",
   "buff_fudu_2": 0.05
  }
 ],
 "607": [
  "오소",
  "3회 동안 매 턴 최대 기혈의 1%를 회복하고 공격력이 3% 증가합니다.",
  "icon_buff_81",
  {
   "buff_round": 3,
   "buff_type_1": "hp",
   "buff_fudu_1": 0.01,
   "buff_type_2": "atk",
   "buff_fudu_2": 0.03
  }
 ],
 "615": [
  "기혈 대성",
  "공격력이 3%, 최대 기혈이 2% 증가합니다.",
  "icon_buff_22",
  {
   "buff_round": 3,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.03,
   "buff_type_2": "hp_max",
   "buff_fudu_2": 0.02
  }
 ],
 "616": [
  "피로",
  "도를 깨우치는 과정에서 피로해져 잠시 쉬어야 다시 수련할 수 있습니다.",
  "icon_buff_367",
  {
   "buff_round": 300
  }
 ],
 "698": [
  "현명",
  "음률현명의 공명으로 무기의 기초 피해와 명중이 크게 증가합니다. 원본 설명은 100%, 데이터 보정은 99%로 표시됩니다.",
  "icon_buff_328",
  {
   "buff_round": -1,
   "buff_type_1": "weapon_add",
   "buff_fudu_1": 0.99
  }
 ],
 "699": [
  "기명",
  "동일 유형 무기의 공명으로 자신의 무기의 기초 피해와 명중이 80% 증가합니다.",
  "icon_buff_329",
  {
   "buff_round": -1,
   "buff_type_1": "weapon_add",
   "buff_fudu_1": 0.8
  }
 ],
 "711": [
  "천명부용",
  "현재 진원에 45% 감소 보정이 적용됩니다.",
  "",
  {
   "buff_round": 0,
   "buff_type_1": "mp_n",
   "buff_fudu_1": -0.45
  }
 ],
 "726": [
  "응상",
  "회피가 25%, 속도가 50% 감소합니다.",
  "icon_buff_90",
  {
   "buff_round": 10,
   "buff_type_1": "dodge",
   "buff_fudu_1": -0.25,
   "buff_type_2": "speed",
   "buff_fudu_2": -0.5
  }
 ],
 "727": [
  "한영",
  "명중과 회피가 각각 20%, 집기가 2점 감소합니다.",
  "icon_buff_18",
  {
   "buff_round": 3,
   "buff_type_1": "hit",
   "buff_fudu_1": -0.2,
   "buff_type_2": "dodge",
   "buff_fudu_2": -0.2,
   "buff_type_3": "mp_back",
   "buff_fudu_3": -2
  }
 ],
 "728": [
  "난항",
  "이동 속도가 50% 감소합니다.",
  "icon_buff_190",
  {
   "buff_round": 1800,
   "buff_type_1": "map_move",
   "buff_fudu_1": -0.5
  }
 ],
 "729": [
  "수월",
  "방어력이 6%, 막기가 8% 증가합니다.",
  "icon_buff_41",
  {
   "buff_round": -1,
   "buff_type_1": "def",
   "buff_fudu_1": 0.06,
   "buff_type_2": "parry",
   "buff_fudu_2": 0.08
  }
 ],
 "730": [
  "단월",
  "공격력이 4%, 명중이 7% 증가합니다.",
  "icon_buff_191",
  {
   "buff_round": -1,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.04,
   "buff_type_2": "hit",
   "buff_fudu_2": 0.07
  }
 ],
 "731": [
  "무상검기",
  "막기파기가 4% 증가합니다.",
  "icon_buff_192",
  {
   "buff_round": 2,
   "buff_type_1": "po_parry",
   "buff_fudu_1": 0.04
  }
 ],
 "732": [
  "구전미견",
  "적을 처치해 전의가 상승하면 효과 단계마다 공격력 5%, 명중 6%, 기혈 회복 100점이 증가합니다.",
  "icon_buff_224",
  {
   "buff_round": -1,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.05,
   "buff_type_2": "hit",
   "buff_fudu_2": 0.06,
   "buff_type_3": "hp_back",
   "buff_fudu_3": 100
  }
 ],
 "733": [
  "파방",
  "막기파기와 회피파기가 각각 1% 증가합니다.",
  "icon_buff_192",
  {
   "buff_round": 1,
   "buff_type_1": "po_parry",
   "buff_fudu_1": 0.01,
   "buff_type_2": "po_dodge",
   "buff_fudu_2": 0.01
  }
 ],
 "753": [
  "쇄골",
  "집기와 기혈에 각각 10% 감소 보정이 적용됩니다.",
  "icon_buff_02",
  {
   "buff_round": 3,
   "buff_type_1": "mp_back",
   "buff_fudu_1": -0.1,
   "buff_type_2": "hp",
   "buff_fudu_2": -0.1
  }
 ],
 "765": [
  "응축",
  "방어력 5% 증가, 막기 5% 증가.",
  "icon_buff_41",
  {
   "buff_round": -1,
   "buff_type_1": "def",
   "buff_fudu_1": 0.05,
   "buff_type_2": "parry",
   "buff_fudu_2": 0.05
  }
 ],
 "766": [
  "대기",
  "연속 공격을 막아 적의 틈을 발견한 상태로 다음 공격력이 50% 증가합니다.",
  "icon_buff_89",
  {
   "buff_round": 2,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.5
  }
 ],
 "767": [
  "냇물",
  "방어력 30%, 기혈 15% 증가 보정, 피해면역 15% 증가.",
  "icon_buff_38",
  {
   "buff_round": 2,
   "buff_type_1": "def",
   "buff_fudu_1": 0.3,
   "buff_type_2": "hp",
   "buff_fudu_2": 0.15,
   "buff_type_3": "dmg_off",
   "buff_fudu_3": 0.15
  }
 ],
 "768": [
  "진열",
  "방어력 3% 감소, 막기 3% 감소.",
  "icon_buff_02",
  {
   "buff_round": -1,
   "buff_type_1": "def",
   "buff_fudu_1": -0.03,
   "buff_type_2": "parry",
   "buff_fudu_2": -0.03
  }
 ],
 "769": [
  "청아신공",
  "기혈이 자신보다 높은 적의 공격을 받으면 받는 피해의 2%를 반사하고 적에게 최대 기혈의 6%에 해당하는 기혈 손실을 입힙니다.",
  "icon_buff_25",
  {
   "buff_round": -1
  }
 ],
 "807": [
  "시열",
  "기혈에 5% 감소 보정이 적용됩니다.",
  "icon_buff_02",
  {
   "buff_round": 3,
   "buff_type_1": "hp",
   "buff_fudu_1": -0.05
  }
 ],
 "808": [
  "광폭화",
  "공격력 25% 증가, 방어력 25% 증가.",
  "icon_buff_44",
  {
   "buff_round": -1,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.25,
   "buff_type_2": "def",
   "buff_fudu_2": 0.25
  }
 ],
 "829": [
  "현천일기",
  "단계마다 방어력이 3% 증가합니다.",
  "icon_buff_125",
  {
   "buff_round": -1,
   "buff_type_1": "def",
   "buff_fudu_1": 0.03
  }
 ],
 "830": [
  "천일둔기",
  "보호막 20% 적용, 인내 200점 증가.",
  "icon_buff_62",
  {
   "buff_round": 3,
   "buff_type_1": "dun",
   "buff_fudu_1": 0.2,
   "buff_type_2": "renxing",
   "buff_fudu_2": 200
  }
 ],
 "858": [
  "혼미",
  "피아를 구분하지 못하고 공격하며 방어력이 50%, 집기가 1점 감소합니다.",
  "icon_buff_82",
  {
   "buff_round": 3,
   "buff_type_1": "crazy",
   "buff_fudu_1": 1,
   "buff_type_2": "def",
   "buff_fudu_2": -0.5,
   "buff_type_3": "mp_back",
   "buff_fudu_3": -1
  }
 ],
 "859": [
  "평안 기원",
  "다음 두 차례 피격 시 받는 피해의 8%를 흡수합니다.",
  "icon_buff_22",
  {
   "buff_round": 2,
   "buff_type_1": "dmg_off",
   "buff_fudu_1": 0.08
  }
 ],
 "860": [
  "재물운Ⅳ",
  "야외 전투 시 은화 500푼을 추가 획득합니다.",
  "icon_buff_23",
  {
   "buff_round": 10
  }
 ],
 "870": [
  "현천일기",
  "단계마다 방어력이 6% 증가합니다.",
  "icon_buff_125",
  {
   "buff_round": -1,
   "buff_type_1": "def",
   "buff_fudu_1": 0.06
  }
 ],
 "871": [
  "천일둔기",
  "최대 기혈의 10%에 해당하는 보호막을 생성하며, 보호막 지속 중 피격 시 상대에게 진상을 부여합니다.",
  "icon_buff_62",
  {
   "buff_round": -1,
   "buff_type_1": "dun",
   "buff_fudu_1": 0.1
  }
 ],
 "872": [
  "진상",
  "기혈에 4% 감소 보정이 적용됩니다.",
  "icon_buff_409",
  {
   "buff_round": 0,
   "buff_type_1": "hp",
   "buff_fudu_1": -0.04
  }
 ],
 "927": [
  "천엽식",
  "명중률이 35%, 회피가 40% 감소합니다.",
  "",
  {
   "buff_round": 3,
   "buff_type_1": "rating",
   "buff_fudu_1": -0.35,
   "buff_type_2": "dodge",
   "buff_fudu_2": -0.4
  }
 ],
 "941": [
  "촉조구유",
  "명중이 15%, 창곤 위력이 10% 증가합니다.",
  "icon_buff_148",
  {
   "buff_round": -1,
   "buff_type_1": "hit",
   "buff_fudu_1": 0.15,
   "buff_type_2": "stick_add",
   "buff_fudu_2": 0.1
  }
 ],
 "955": [
  "화종",
  "속도 25% 감소, 방어력 25% 감소.",
  "icon_buff_46",
  {
   "buff_round": 2,
   "buff_type_1": "speed",
   "buff_fudu_1": -0.25,
   "buff_type_2": "def",
   "buff_fudu_2": -0.25
  }
 ],
 "956": [
  "산내",
  "진원 감소 및 집기 1점 감소 효과가 적용되며 초식을 사용할 수 없습니다.",
  "icon_buff_57",
  {
   "buff_round": 2,
   "buff_type_1": "mp",
   "buff_fudu_1": -1,
   "buff_type_2": "mp_back",
   "buff_fudu_2": -1,
   "buff_type_3": "tuojiu"
  }
 ],
 "957": [
  "작열",
  "매 턴 기혈이 5%, 현재 진원이 15% 감소합니다.",
  "icon_buff_30",
  {
   "buff_round": 3,
   "buff_type_1": "hp",
   "buff_fudu_1": -0.05,
   "buff_type_2": "mp_n",
   "buff_fudu_2": -0.15
  }
 ],
 "958": [
  "원양호체",
  "보호막 3% 및 인내 25% 보정이 적용됩니다.",
  "icon_buff_88",
  {
   "buff_round": 5,
   "buff_type_1": "dun",
   "buff_fudu_1": 0.03,
   "buff_type_2": "renxing",
   "buff_fudu_2": 0.25
  }
 ],
 "960": [
  "신공호체",
  "방어력 50% 증가, 피해 반사 20% 증가.",
  "icon_buff_12",
  {
   "buff_round": 5,
   "buff_type_1": "def",
   "buff_fudu_1": 0.5,
   "buff_type_2": "dmg_ref",
   "buff_fudu_2": 0.2
  }
 ],
 "1000": [
  "정군",
  "기혈 회복 50점, 방어력 2% 증가.",
  "icon_buff_143",
  {
   "buff_round": 1,
   "buff_type_1": "hp_back",
   "buff_fudu_1": 50,
   "buff_type_2": "def",
   "buff_fudu_2": 0.02
  }
 ],
 "1001": [
  "틈새 노출Ⅰ",
  "방어력 25% 감소.",
  "icon_buff_138",
  {
   "buff_round": 2,
   "buff_type_1": "def",
   "buff_fudu_1": -0.25
  }
 ],
 "1002": [
  "틈새 노출Ⅱ",
  "방어력 35% 감소.",
  "icon_buff_138",
  {
   "buff_round": 2,
   "buff_type_1": "def",
   "buff_fudu_1": -0.35
  }
 ],
 "1009": [
  "불사",
  "1회 동안 어떤 공격을 받아도 사망하지 않으며 공격력이 10% 감소합니다.",
  "icon_buff_139",
  {
   "buff_round": 1,
   "buff_type_1": "lockhp",
   "buff_type_2": "atk",
   "buff_fudu_2": -0.1
  }
 ],
 "1010": [
  "불사",
  "2회 동안 어떤 공격을 받아도 사망하지 않으며 공격력이 10% 감소합니다.",
  "icon_buff_139",
  {
   "buff_round": 2,
   "buff_type_1": "lockhp",
   "buff_type_2": "atk",
   "buff_fudu_2": -0.1
  }
 ],
 "1022": [
  "부상",
  "심음류도술의 뇌음 정진으로 도처락 명중 시 일정 확률로 추가 피해를 부여합니다. 원본 현재 기혈 감소 보정은 9%입니다.",
  "",
  {
   "buff_round": 0,
   "buff_type_1": "hp_n",
   "buff_fudu_1": -0.09
  }
 ],
 "1126": [
  "수검",
  "서문효가 적의 허점을 관찰하는 상태로 이번에는 공격에 나서지 않습니다.",
  "icon_buff_38",
  {
   "buff_round": 2,
   "buff_type_1": "wang",
   "buff_type_2": "kang_2",
   "buff_fudu_2": 1,
   "buff_type_3": "dmg_off",
   "buff_fudu_3": 0.8
  }
 ],
 "1127": [
  "출검",
  "명중 100% 증가.",
  "icon_buff_132",
  {
   "buff_round": 1,
   "buff_type_1": "hit",
   "buff_fudu_1": 1
  }
 ],
 "1128": [
  "검기",
  "서문효가 자신의 검기를 모으고 있습니다.",
  "icon_buff_35",
  {
   "buff_round": -1
  }
 ],
 "1129": [
  "검기종횡",
  "공격력 20% 증가, 속도 50% 증가.",
  "icon_buff_26",
  {
   "buff_round": -1,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.2,
   "buff_type_2": "speed",
   "buff_fudu_2": 0.5
  }
 ],
 "1130": [
  "수검",
  "서문효가 적의 허점을 관찰하는 상태입니다.",
  "icon_buff_38",
  {
   "buff_round": 1,
   "buff_type_1": "wang",
   "buff_type_2": "kang_2",
   "buff_fudu_2": 1,
   "buff_type_3": "dmg_off",
   "buff_fudu_3": 0.8
  }
 ],
 "1131": [
  "출검",
  "명중 100% 증가.",
  "icon_buff_132",
  {
   "buff_round": 1,
   "buff_type_1": "hit",
   "buff_fudu_1": 1
  }
 ],
 "1132": [
  "수검",
  "서문효가 적의 허점을 관찰하는 상태입니다.",
  "icon_buff_38",
  {
   "buff_round": 1,
   "buff_type_1": "wang",
   "buff_type_2": "kang_2",
   "buff_fudu_2": 1,
   "buff_type_3": "dmg_off",
   "buff_fudu_3": 0.8
  }
 ],
 "1310": [
  "잔상",
  "다음 공격 시 치명타 확률이 25% 증가합니다.",
  "icon_buff_1310",
  {
   "buff_round": 1,
   "buff_type_1": "xx_prob",
   "buff_fudu_1": 0.25
  }
 ],
 "1524": [
  "철당 검유",
  "회피파기 3% 증가, 막기파기 3% 증가.",
  "icon_buff_416",
  {
   "buff_round": 3,
   "buff_type_1": "po_dodge",
   "buff_fudu_1": 0.03,
   "buff_type_2": "po_parry",
   "buff_fudu_2": 0.03
  }
 ],
 "1536": [
  "승영",
  "공격력 5% 증가, 막기파기 8% 증가.",
  "icon_buff_326",
  {
   "buff_round": -1,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.05,
   "buff_type_2": "po_parry",
   "buff_fudu_2": 0.08
  }
 ],
 "1590": [
  "비갈환",
  "상태이상 저항(별도 유형) 30% 증가, 방어력 30% 감소.",
  "icon_buff_336",
  {
   "buff_round": 3,
   "buff_type_1": "kang_4",
   "buff_fudu_1": 0.3,
   "buff_type_2": "def",
   "buff_fudu_2": -0.3
  }
 ],
 "1625": [
  "경기",
  "단계마다 방어력 3%, 막기 3%, 기혈 0.5%가 증가합니다.",
  "icon_buff_433",
  {
   "buff_round": -1,
   "buff_type_1": "def",
   "buff_fudu_1": 0.03,
   "buff_type_2": "parry",
   "buff_fudu_2": 0.03,
   "buff_type_3": "hp",
   "buff_fudu_3": 0.005
  }
 ],
 "1652": [
  "의식불명",
  "기혈 회복 1000점.",
  "icon_buff_442",
  {
   "buff_round": -1,
   "buff_type_1": "hp_back",
   "buff_fudu_1": 1000
  }
 ],
 "1653": [
  "잔인",
  "수옥 비밀호위를 한 명 처치할 때마다 공격력과 흡혈이 각각 5% 증가합니다.",
  "icon_buff_446",
  {
   "buff_round": -1,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.05,
   "buff_type_2": "blood",
   "buff_fudu_2": 0.05
  }
 ],
 "1832": [
  "경구",
  "도의에 압도된 상태로, 제때 제거하지 않으면 위험해질 수 있습니다. 세부 수치는 원본 설명에 명시되어 있지 않습니다.",
  "icon_buff_412",
  {
   "buff_round": -1
  }
 ],
 "1883": [
  "서리강순",
  "설작 상태 종료 시 소모된 보호막 기운은 한기로 전환되고 남은 보호막 기운은 기혈 회복에 사용됩니다.",
  "icon_buff_3132",
  {
   "buff_round": -1,
   "buff_type_1": "dun",
   "buff_fudu_1": 0.3,
   "buff_type_2": "dodge",
   "buff_fudu_2": -0.15,
   "buff_type_3": "parry",
   "buff_fudu_3": -0.3
  }
 ],
 "1917": [
  "시독",
  "현재 기혈과 집기 9% 감소, 받는 치료 효과 30% 감소.",
  "icon_buff_09",
  {
   "buff_round": 2,
   "buff_type_1": "hp_n",
   "buff_fudu_1": -0.09,
   "buff_type_2": "mp_back",
   "buff_fudu_2": -0.09,
   "buff_type_3": "cure_sj",
   "buff_fudu_3": -0.3
  }
 ],
 "1927": [
  "빙석",
  "한기가 약인의 신체와 합쳐져 매우 견고해진 상태입니다.",
  "icon_buff_63",
  {
   "buff_round": -1,
   "buff_type_1": "ngjdmgoff",
   "buff_fudu_1": 1,
   "buff_type_2": "bossyun",
   "buff_type_3": "kang_debuff",
   "buff_fudu_3": 1
  }
 ],
 "1928": [
  "기혈 회복",
  "단계마다 최대 기혈의 0.5%를 회복합니다.",
  "icon_buff_97",
  {
   "buff_round": 3,
   "buff_type_1": "hp",
   "buff_fudu_1": 0.005
  }
 ],
 "1929": [
  "숨을 불어넣다",
  "공격력 33% 증가, 방어력 33% 증가.",
  "icon_buff_2333",
  {
   "buff_round": 3,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.33,
   "buff_type_2": "def",
   "buff_fudu_2": 0.33
  }
 ],
 "1977": [
  "문향비약",
  "방어력 20%, 내기 피해 감소 50%, 공격력 30% 증가 보정.",
  "icon_buff_3152",
  {
   "buff_round": -1,
   "buff_type_1": "def",
   "buff_fudu_1": 0.2,
   "buff_type_2": "ngjdmgoff",
   "buff_fudu_2": 0.5,
   "buff_type_3": "atk",
   "buff_fudu_3": 0.3
  }
 ],
 "2006": [
  "무상도의",
  "공격력 10% 증가, 방어력 25% 증가, 회피 25% 증가.",
  "icon_buff_04",
  {
   "buff_round": 10,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.1,
   "buff_type_2": "def",
   "buff_fudu_2": 0.25,
   "buff_type_3": "dodge",
   "buff_fudu_3": 0.25
  }
 ],
 "2011": [
  "관통",
  "방어력 15%, 현재 기혈 10% 감소.",
  "icon_buff_19",
  {
   "buff_round": 2,
   "buff_type_1": "def",
   "buff_fudu_1": -0.15,
   "buff_type_2": "hp_n",
   "buff_fudu_2": -0.1
  }
 ],
 "2012": [
  "병기탈수",
  "무기를 떨어뜨려 막기가 25%, 공격력이 15% 감소합니다.",
  "icon_buff_76",
  {
   "buff_round": 2,
   "buff_type_1": "drop",
   "buff_type_2": "parry",
   "buff_fudu_2": -0.25,
   "buff_type_3": "atk",
   "buff_fudu_3": -0.15
  }
 ],
 "2048": [
  "장봉",
  "강제 행동 제어 및 피해 반사 25% 증가.",
  "icon_buff_3172",
  {
   "buff_round": -1,
   "buff_type_1": "bossyun",
   "buff_type_2": "dmg_ref",
   "buff_fudu_2": 0.25
  }
 ],
 "2149": [
  "갈혈",
  "방어력과 공격력 10% 증가, 기혈 5% 증가 보정.",
  "icon_buff_264",
  {
   "buff_round": 5,
   "buff_type_1": "def",
   "buff_fudu_1": 0.1,
   "buff_type_2": "hp",
   "buff_fudu_2": 0.05,
   "buff_type_3": "atk",
   "buff_fudu_3": 0.1
  }
 ],
 "2156": [
  "만무장법",
  "명중 99% 감소, 공격력 50% 감소.",
  "icon_buff_269",
  {
   "buff_round": 1,
   "buff_type_1": "hit",
   "buff_fudu_1": -0.99,
   "buff_type_2": "atk",
   "buff_fudu_2": -0.5
  }
 ],
 "2183": [
  "정신병",
  "방어력 5% 감소, 공격력 6% 증가.",
  "icon_buff_340",
  {
   "buff_round": -1,
   "buff_type_1": "def",
   "buff_fudu_1": -0.05,
   "buff_type_2": "atk",
   "buff_fudu_2": 0.06
  }
 ],
 "2185": [
  "추락",
  "교건의 행동 조건에 따라 채찍질을 당할 수 있습니다.",
  "icon_buff_342",
  {
   "buff_round": 2
  }
 ],
 "2193": [
  "어린",
  "공격력 20% 증가.",
  "icon_buff_357",
  {
   "buff_round": -1,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.2
  }
 ],
 "2312": [
  "족쇄",
  "이동 속도가 6% 감소합니다.",
  "icon_buff_90",
  {
   "buff_round": -1,
   "buff_type_1": "map_move",
   "buff_fudu_1": -0.06
  }
 ],
 "2313": [
  "분심통명",
  "다음 일월경천 사용 시 추가 진원 회복 및 기혈을 얻을 수 있습니다.",
  "icon_buff_375",
  {
   "buff_round": -1
  }
 ],
 "2354": [
  "과다 출혈",
  "기절 및 기혈 10% 감소 효과가 적용됩니다.",
  "icon_buff_06",
  {
   "buff_round": 2,
   "buff_type_1": "yun",
   "buff_type_2": "hp",
   "buff_fudu_2": -0.1
  }
 ],
 "2355": [
  "높은 기세",
  "공격력 30% 증가.",
  "icon_buff_271",
  {
   "buff_round": -1,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.3
  }
 ],
 "2368": [
  "태허신오",
  "기절 상태가 됩니다.",
  "icon_buff_125",
  {
   "buff_round": 3,
   "buff_type_1": "yun"
  }
 ],
 "2510": [
  "협박",
  "공격력 5% 감소.",
  "icon_buff_172",
  {
   "buff_round": -1,
   "buff_type_1": "atk",
   "buff_fudu_1": -0.05
  }
 ],
 "2544": [
  "검기",
  "공격력 2%, 연타 확률 3%, 방어 관통 0.5% 증가.",
  "icon_buff_2477",
  {
   "buff_round": -1,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.02,
   "buff_type_2": "lj_add",
   "buff_fudu_2": 0.03,
   "buff_type_3": "def_ign",
   "buff_fudu_3": 0.005
  }
 ],
 "2545": [
  "음의 기운 반서",
  "음양전도대법의 사용이 미숙해 극음 상태에 오래 머무를 수 없습니다.",
  "icon_buff_418",
  {
   "buff_round": -1
  }
 ],
 "2592": [
  "분정결",
  "초식 피해 무시, 피해면역 별도 40% 보정, 기혈 3000점 증가 보정.",
  "icon_buff_110",
  {
   "buff_round": -1,
   "buff_type_1": "skilldmg_ign",
   "buff_type_2": "dmg_off80",
   "buff_fudu_2": 0.4,
   "buff_type_3": "hp",
   "buff_fudu_3": 3000
  }
 ],
 "2667": [
  "보갑의 균열",
  "천마갑의 과부하로 균열이 발생하며, 계속 확대되면 붕괴됩니다.",
  "icon_buff_2667",
  {
   "buff_round": -1
  }
 ],
 "2668": [
  "천마갑 초기",
  "피해 상한 3000점 보정.",
  "",
  {
   "buff_round": -1,
   "buff_type_1": "dmgcap",
   "buff_fudu_1": 3000
  }
 ],
 "2669": [
  "한독",
  "매 회 기혈 2%와 방어력 10%가 감소합니다. 행동할 때마다 한독이 증식하며 능동 공격 시 더 많은 한독이 생성됩니다.",
  "icon_buff_90",
  {
   "buff_round": -1,
   "buff_type_1": "hp",
   "buff_fudu_1": -0.02,
   "buff_type_2": "def",
   "buff_fudu_2": -0.1
  }
 ],
 "2691": [
  "천마쇄갑",
  "진기를 운용할 때 받는 직접 피해가 3,000을 넘지 않습니다.",
  "icon_buff_2657",
  {
   "buff_round": 3,
   "buff_type_1": "dmgcap",
   "buff_fudu_1": 3000
  }
 ],
 "2745": [
  "한독",
  "매 회 기혈 2%와 방어력 10%가 감소합니다. 행동할 때마다 한독이 증식하며 능동 공격 시 더 많은 한독이 생성됩니다.",
  "icon_buff_90",
  {
   "buff_round": -1,
   "buff_type_1": "hp",
   "buff_fudu_1": -0.02,
   "buff_type_2": "def",
   "buff_fudu_2": -0.1
  }
 ],
 "2754": [
  "2750 제거",
  "2750번 상태효과를 제거하는 내부 처리용 효과입니다.",
  "",
  {
   "buff_round": 0
  }
 ],
 "2804": [
  "이경역도",
  "명중 15% 증가.",
  "",
  {
   "buff_round": -1,
   "buff_type_1": "hit",
   "buff_fudu_1": 0.15
  }
 ],
 "2828": [
  "연혼",
  "집기 2점 증가, 기혈 3% 감소 보정.",
  "icon_buff_2828",
  {
   "buff_round": -1,
   "buff_type_1": "mp_back",
   "buff_fudu_1": 2.01,
   "buff_type_2": "hp",
   "buff_fudu_2": -0.03
  }
 ],
 "2830": [
  "초혼",
  "초혼단을 복용한 후 체내 진기가 솟구치는 상태입니다.",
  "icon_buff_2830",
  {
   "buff_round": 600
  }
 ],
 "2926": [
  "분할 투입",
  "효과 단계마다 아군 전체의 명중이 3% 증가합니다.",
  "icon_buff_2926",
  {
   "buff_round": 2,
   "buff_type_1": "hit",
   "buff_fudu_1": 0.03
  }
 ],
 "3081": [
  "경종을 울리다",
  "잠시 진안이 되어 피해 분담을 하지 않으며 자신의 한계를 돌파해 초식을 시전할 수 있습니다.",
  "icon_buff_3081",
  {
   "buff_round": -1,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.1
  }
 ],
 "3082": [
  "월출한산",
  "잠시 진안이 되어 피해 분담을 하지 않으며 자신의 한계를 돌파해 초식을 시전할 수 있습니다.",
  "icon_buff_3082",
  {
   "buff_round": -1,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.1
  }
 ],
 "3143": [
  "구유지저",
  "팀 전체의 방어 관통과 흡혈 효과가 절반으로 감소합니다.",
  "icon_buff_3143",
  {
   "buff_round": -1,
   "buff_type_1": "blood_per",
   "buff_fudu_1": -0.5,
   "buff_type_2": "def_ign_per",
   "buff_fudu_2": -0.5
  }
 ],
 "3187": [
  "합일진기",
  "중첩당 공격력이 0.5% 증가합니다.",
  "icon_buff_32010",
  {
   "buff_round": -1,
   "buff_type_1": "atk",
   "buff_fudu_1": 0.005
  }
 ],
 "6025": [
  "살인검",
  "방어 관통 1% 증가.",
  "icon_buff_6025",
  {
   "buff_round": -1,
   "buff_type_1": "def_ign",
   "buff_fudu_1": 0.01
  }
 ],
 "6026": [
  "검주편봉",
  "공격력에 조건별 보정이 적용됩니다.",
  "icon_buff_6026",
  {
   "buff_round": -1,
   "buff_type_1": "atk",
   "buff_fudu_1": 1.0001
  }
 ],
 "6028": [
  "태극 순환",
  "피해면역에 별도 1% 보정이 적용됩니다.",
  "icon_buff_6028",
  {
   "buff_round": -1,
   "buff_type_1": "dmg_off80",
   "buff_fudu_1": 0.01
  }
 ],
 "6057": [
  "검주편봉",
  "흡혈이 1% 증가합니다.",
  "icon_buff_6026",
  {
   "buff_round": -1,
   "buff_type_1": "blood",
   "buff_fudu_1": 0.01
  }
 ],
 "6058": [
  "화인영삭",
  "명중 100% 증가.",
  "icon_buff_6029",
  {
   "buff_round": -1,
   "buff_type_1": "hit",
   "buff_fudu_1": 1
  }
 ],
 "7407": [
  "갈독",
  "능동 초식을 사용할 때 내상을 입습니다.",
  "icon_buff_7407",
  {
   "buff_round": -1,
   "buff_type_1": "neis",
   "buff_fudu_1": -0.15
  }
 ],
 "7438": [
  "갑독",
  "공격을 시도할 때 합독이 몸을 갉아먹습니다.",
  "icon_buff_7438",
  {
   "buff_round": -1,
   "buff_type_1": "neis1",
   "buff_fudu_1": -0.2
  }
 ],
 "7439": [
  "갑련",
  "피해 반사 20% 증가, 방어력 20% 증가.",
  "icon_buff_7439",
  {
   "buff_round": -1,
   "buff_type_1": "dmg_ref",
   "buff_fudu_1": 0.2,
   "buff_type_2": "def",
   "buff_fudu_2": 0.2
  }
 ],
 "7440": [
  "갑련",
  "연결된 대상과 피해를 나누어 받으며 기절 상태가 됩니다.",
  "icon_buff_7440",
  {
   "buff_round": -1,
   "buff_type_1": "sharesubhp2",
   "buff_type_2": "yun"
  }
 ],
 "7445": [
  "도거",
  "기혈 회복과 받는 치료 효과가 각각 1% 감소합니다.",
  "icon_buff_02",
  {
   "buff_round": 3,
   "buff_type_1": "hp_back",
   "buff_fudu_1": -0.01,
   "buff_type_2": "cure_sj",
   "buff_fudu_2": -0.01
  }
 ],
 "7446": [
  "3단계 표식",
  "전투의 3단계를 표시하는 내부 표식입니다.",
  "",
  {
   "buff_round": -1
  }
 ],
 "7447": [
  "디버프 전도 표식",
  "부정적 상태효과 전도 처리에 사용되는 표식입니다.",
  "",
  {
   "buff_round": 1
  }
 ],
 "7448": [
  "명하수",
  "기혈에 15% 감소 보정이 적용됩니다.",
  "icon_buff_7403",
  {
   "buff_round": 3,
   "buff_type_1": "hp",
   "buff_fudu_1": -0.15
  }
 ],
 "7812": [
  "작열",
  "매 턴 기혈이 5%, 현재 진원이 15% 감소합니다.",
  "icon_buff_30",
  {
   "buff_round": -1,
   "buff_type_1": "hp",
   "buff_fudu_1": -0.05,
   "buff_type_2": "mp_n",
   "buff_fudu_2": -0.15
  }
 ],
 "28842": [
  "취어창만Ⅱ",
  "명중 6% 증가.",
  "icon_buff_205",
  {
   "buff_round": 3,
   "buff_type_1": "hit",
   "buff_fudu_1": 0.06
  }
 ],
 "28843": [
  "취어창만Ⅲ",
  "명중 9% 증가.",
  "icon_buff_205",
  {
   "buff_round": 3,
   "buff_type_1": "hit",
   "buff_fudu_1": 0.09
  }
 ],
 "28854": [
  "고산유수Ⅳ",
  "초기 진원이 20점 증가합니다.",
  "icon_buff_423",
  {
   "buff_round": 3,
   "buff_type_1": "mp_f",
   "buff_fudu_1": 20
  }
 ],
 "28855": [
  "고산유수Ⅴ",
  "초기 진원이 25점 증가합니다.",
  "icon_buff_423",
  {
   "buff_round": 3,
   "buff_type_1": "mp_f",
   "buff_fudu_1": 25
  }
 ],
 "28866": [
  "매화삼롱Ⅵ",
  "회피가 11% 증가합니다.",
  "icon_buff_215",
  {
   "buff_round": 3,
   "buff_type_1": "dodge",
   "buff_fudu_1": 0.11
  }
 ],
 "28868": [
  "매화삼롱Ⅶ",
  "회피가 12% 증가합니다.",
  "icon_buff_215",
  {
   "buff_round": 3,
   "buff_type_1": "dodge",
   "buff_fudu_1": 0.12
  }
 ],
 "31027": [
  "기체",
  "집기가 10% 감소합니다.",
  "icon_buff_233",
  {
   "buff_round": 2,
   "buff_type_1": "mp_back",
   "buff_fudu_1": -0.1
  }
 ],
 "31028": [
  "정신이 산만하고 마음이 어지러움",
  "집기가 100% 감소합니다.",
  "icon_buff_332",
  {
   "buff_round": 2,
   "buff_type_1": "mp_back",
   "buff_fudu_1": -1
  }
 ],
 "40016": [
  "금조한광",
  "피해 반사 무시가 5% 증가합니다.",
  "icon_buff_40016",
  {
   "buff_round": 2,
   "buff_type_1": "dmg_ref_ign",
   "buff_fudu_1": 0.05
  }
 ],
 "41009": [
  "응집",
  "보호막 30% 보정이 적용됩니다.",
  "icon_buff_41009",
  {
   "buff_round": 2,
   "buff_type_1": "dun",
   "buff_fudu_1": 0.3
  }
 ]
});
