# GPT / Codex 사용 안내

공개 저장소: https://github.com/oothie/NangmanSimulator-Next

누구나 저장소를 복제하여 AI로 분석하고 자체 사이트를 만들거나 기능을 수정·재배포할 수 있습니다. 자체 코드에는 LICENSE가 적용되며 외부 자료는 개별 권리 조건을 따릅니다.

## 시작
```sh
git clone https://github.com/oothie/NangmanSimulator-Next.git
cd NangmanSimulator-Next
node scripts/check-public-privacy.cjs
node scripts/build-public-v114.cjs
```
dist-public/을 정적 호스팅에 배포하거나 Python이 설치된 환경에서 `python -m http.server 8000 --directory dist-public` 실행 후 http://localhost:8000/ 접속. 브라우저 전용 WASM·워커·iframe 기능은 실제 브라우저 환경에서 실행하세요.

## 기능별 입력과 결과
아래는 UI 수준의 입력·출력 안내이며 고정 JSON API 스키마가 아닙니다. 자동화 시 현재 소스의 실제 함수 및 워커 메시지 형식을 확인하세요.

| 기능 | 입력 | 결과 |
|---|---|---|
| HAR 변환 | 본인의 한국판 ProxyPin HAR | 다운로드 가능한 JSON 세이브 |
| 인물·계정 | JSON 세이브, 캐릭터 | 능력치, 단약·수련 기록 |
| 장비 | 세이브, 장비·품질·예산·옵션 조건 | 제작·정련·촉련·망정 후보 |
| 세수 | 세이브, 캐릭터, 목표 재능, 슬롯·특수맥 조건 | 경로, 소모 세수단, 회차·치환 |
| 필드·관문·자색 드랍 | 세이브, 지역·관문·예측 범위 | 회차별 장비·품질 예측 |
| 암시장 | 세이브, 갱신·구매 조건 | 상품 및 갱신 후보 |
| 임무·백과 | 세이브(진행 분석), 검색 조건 | 진행 상태 및 게임 데이터 |

홈에서 JSON을 불러온 뒤 각 탭에서 실행합니다. HAR 변환 결과는 별도로 불러와야 합니다. 엔진 위치는 AGENTS.md 및 ENGINE_ASSETS_README.md 참고. 독립 CLI나 통합 JSON API가 있다고 가정하지 마세요. 브라우저 없이 실행하려면 실제 엔진 의존성을 확인하고 필요한 어댑터를 작성·검증하세요.

## AI 요청 예시
> 위 공개 저장소를 복제하고 AGENTS.md와 AI_USAGE.md를 읽어 기존 엔진으로 내 세이브를 분석해 줘. 실제 엔진을 실행하고 결과 및 검증 여부를 알려 줘. 임의 계산은 하지 말고 개인정보를 저장소에 올리지 마.

실제 세이브와 HAR는 민감할 수 있습니다. 공개 저장소에 게시하지 마세요. AI 서비스에 파일을 제공할 때도 해당 서비스의 데이터 처리 조건을 확인하세요. 계산 결과는 실제 게임 결과나 전역 최적값을 보증하지 않습니다.
