# 엔진 및 자산 구성 안내

**대상 프로젝트:** 낭만강호 통합 시뮬레이터 **v1.6.1**

이 문서는 현재 공개 저장소에 이미 포함된 엔진과 정적 자산의 구조를 설명합니다. 초기 설치용 ZIP을 다시 업로드하는 절차는 필요하지 않습니다.

## 주요 경로

| 경로 | 내용 |
| --- | --- |
| `index.html` | 사이트 메인 화면·탭·상태 연결 |
| `engine/` | 세수·드랍·암시장·장비 연동 로직 및 HAR 변환 엔진 |
| `engine/korean-har-browser.js` | 한국판 ProxyPin HAR를 브라우저에서 JSON으로 복호화 |
| `shared/private-save-cache.js` | 방문자별 JSON 세이브의 브라우저 IndexedDB 보관·삭제 |
| `vendor/yysim/` | yy-sim에서 가져온 엔진·데이터·웹 자산 |
| `vendor/sanbujin/` | 산부진에서 가져온 데이터·계산 코드·관련 자산 |
| `vendor/nangman-v350/` | 장비 시뮬레이터 엔진 |
| `data/`, `i18n/`, `icons/`, `assets/` | 한국판 데이터·번역·이미지 |
| `tests/` | 공개된 합성 데이터 기반 검사 |
| `scripts/` | 개인정보 휴리스틱 검사 및 공개용 정적 배포 |

## 기능별 엔진 연결 지도

아래 경로는 공개 main에 존재하는 파일 기준입니다. 실제 호출 순서와 함수 인자는 index.html 및 각 워커의 현재 구현을 확인하세요.

| 기능 | 주요 진입점 및 의존성 |
| --- | --- |
| 인물·계정 | `index.html`, `shared/sanbujin_role_status_data.js`, `shared/sanbujin_cultivation_data.js` |
| 장비 | `engine/equipment-native.js`, `engine/equipment-max-native.js`, `engine/equipment-detail-bridge.js`, `vendor/nangman-v350/` |
| 일반 세수 | `engine/manual-wash-native.js`, `engine/wash-path-model.js`, `vendor/yysim/` |
| 빠른·확장탐색 | `engine/yysim-auto-search.js`, `engine/awash-runner.js`, `engine/yysim-expanded-chain-search.js`, `engine/yysim-route-replay.js`, `vendor/awash/web/`, `vendor/yysim/` |
| 필드·관문·자색 드랍 | `engine/drop-native.js`, `engine/dungeon.js`, `engine/purple-forecast-native.js`, `vendor/sanbujin/drops/` |
| 호골·보물지도 | `engine/tiger-native.js`, `engine/tiger-native-worker.js`, `engine/treasure-native-worker.js`, `vendor/sanbujin/drops/treasure-core.js` |
| 암시장 | `engine/daily-market.js`, `engine/market-strategy-worker.js` |
| 상점 동료 원시맥 예측 (테스트) | `engine/shop-companion-predictor.js`, `engine/shop-companion-live-worker.js`, `engine/shop-companion-raw-worker.js` (별도 워커에서 원본 WASM 실행) |
| 임무·백과 | `engine/quest-branch.js`, `engine/wiki-martial.js`, `data/`, `i18n/` |
| 세이브·HAR | `engine/korean-har-browser.js`, `shared/private-save-cache.js` |

확장탐색은 관성 개선 → 확장 탐색 순서이며 기존 WASM과 알고리즘을 그대로 사용합니다. 빠른 탐색은 별도 `vendor/yysim/quick-native-search-worker.js`에서 원작자의 재배포 허락을 받은 [yy-sim](https://yy-sim.pages.dev/) 최신 원본 WASM(2026-12-26)을 실행합니다. `quick-latest/`의 분할 Base64 조각은 원본 바이너리를 변경 없이 재결합합니다(SHA-256: `40218a1ef9816dec7d76060ec211334e536694d6c44fdac609ecb1cd99d9f6d2`). 기존 녹·파맥 전용 및 혼합 빠른 탐색 정책을 그대로 연결하며 확장탐색 알고리즘을 불러오지 않습니다. 원본 WASM 및 워커의 상대 경로를 보존하고 실제 엔진을 사용하세요. 위 표는 고정 API 명세가 아닙니다.

## 항산파 (한국 서버 미출시)

제자 엔진과 관련 자산은 저장소에 보존되어 있습니다.

- `vendor/sanbujin/hengshan/core.js`: 제자 세이브 파싱 및 WASM 연결
- `vendor/sanbujin/hengshan/app.js`: 제자 수동·자동 육성, 재능 탐색 및 일괄 탐색 UI 로직
- `vendor/sanbujin/hengshan/hengshan.css`: 전용 스타일
- `vendor/sanbujin/wasm/hengshan_engine.wasm`: 계산 엔진
- `vendor/sanbujin/shared/hengshan_shop_data.js`, `hengshan_talent_data.js`: 상점 및 재능 데이터 (동일 shared 디렉터리)
- `shared/sanbujin_role_status_data.js`: 직무·영구 육성 계산

현재 메인 사이트의 항산파 행상은 준비 중 표시이며 별도 행상 예측 엔진은 확인되지 않았습니다. 제자 엔진 파일의 존재는 확인했으나 한국판 실측 및 독립 실행 검증은 완료되지 않았습니다. 한국 서버 출시 전에는 활성화하지 말고 출시 후 실제 세이브 형식과 규칙을 검증한 뒤 연결하세요.

## 배포·검사

```bash
node scripts/check-public-privacy.cjs
node scripts/build-public-v114.cjs
```

생성된 `dist-public/`만 정적 호스팅에 배포합니다. `build-public-v114.cjs`는 빌드 도구의 기존 파일명이며 현재 사이트 버전은 v1.6.1입니다. 개인 HAR·세이브·실측 테스트 자료는 저장소나 배포본에 포함하지 마세요.

## 구현 주의사항

- yy-sim과 산부진의 `core_glue.js`를 같은 전역 창에 함께 로드하면 충돌할 수 있습니다. 기존 iframe/브리지 구조를 유지하세요.
- HAR 복호화는 사용자 기기 브라우저에서만 실행됩니다. 원본 HAR를 서버에 전송하거나 저장하는 기능을 새로 추가하지 마세요.
- JSON을 시뮬레이터에 불러온 후에는 브라우저 로컬 세이브 캐시가 작동합니다. HAR의 비저장 정책과 혼동하지 마세요.
- 일부 엔진은 한국판 실측 검증이 완료되지 않았을 수 있으므로 계산 결과를 보증하지 않습니다.
- 외부 아이콘 경로에 대한 의존성이 일부 남아 있을 수 있어 별도 배포 시 이미지 표시를 확인해야 합니다.

## 원본 프로젝트 및 보존 자료

- 산부진: `vendor/sanbujin/`에 추출·통합된 계산 코드, 데이터 및 항산파 WASM이 포함되어 있습니다. 원본 APK 보관 압축 파일: [sanbujin.zip](./original-apk/sanbujin.zip).
- 관성 4.2 원본 참고 압축 파일: [yanyu-guanxing-4.2.7z](./original-apk/yanyu-guanxing-4.2.7z).
- 한국판 60014 SBv3 복호화 참고 도구: [원본 ZIP](./tools/apk-recovery/kr60014-sbv3-recovery.zip), [분석 기록](./docs/apk-recovery.md).
- yy-sim: [원본 사이트](https://yy-sim.pages.dev/), 보존 자료는 `vendor/yysim/` 및 관련 `engine/yysim-*` 파일을 참고하세요.
- iOS 관성: [cunsesjh/yanyu_ios_guanxing](https://github.com/cunsesjh/yanyu_ios_guanxing). AWASH 보존 경로는 `vendor/awash/web/`입니다. 기존 README에 명시된 기준 커밋과 재배포 조건을 참고하세요.
- 관성 관련 참고 프로젝트: [yanyu-amateur/yanyu-guanxing](https://github.com/yanyu-amateur/yanyu-guanxing). 참고 링크이며 이 저장소 전체가 통합되어 있다는 의미는 아닙니다.

- 연우조수(烟雨助手, 유료): [공식 사이트·다운로드](https://download.yanyuhelper.com/), [사용 설명서](https://yygx-guide.github.io/intro.html). 참고 링크만 제공하며 엔진은 통합하지 않았습니다.

별도 사이트 개발 시 현재 저장소의 통합 엔진을 우선 사용하세요. 원본 프로젝트의 최신 버전으로 교체하기 전 호환성 및 라이선스를 검증해야 합니다.

## 라이선스 및 출처

타 프로젝트에서 제공된 자료 및 게임 자산의 권리는 해당 권리자에게 있습니다. `vendor/sanbujin/shared/licenses/`의 고지와 각 자료의 재배포 조건을 유지하고 확인하세요. 본 프로젝트는 게임 운영사의 공식 서비스가 아닙니다.
