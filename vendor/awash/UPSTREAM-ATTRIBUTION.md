# iOS 관성 AWASH 개선 탐색 원본 코드

- 출처: https://github.com/cunsesjh/yanyu_ios_guanxing
- 원본 커밋: `f42ab5db0ef2f109aec7ee1d50042b52f629cfee`
- 포함 경로: `vendor/awash/web/shared/`, `vendor/awash/web/role/`, `vendor/awash/web/awash/`
- 적용 범위: 원본 개선 자동세맥 AWASH 탐색 워커, 재능 데이터, 초기 경로 및 치환 탐색 실행 의존 파일 21개.
- 배포 사유: 사용자가 원본 게시자의 별도 재배포 허락을 받았다고 명시함. 해당 허락의 원문은 이 저장소에 포함되어 있지 않음.
- 기존 원본의 RNG·세수·치환 방식은 유지하되 `web/awash/wash_search_core.js`에 있던 자맥 전용 목표 등급 조건을 1~4등급으로 확장함. 이는 한국판의 녹맥·파맥 혼합 목표 지원을 위한 **원본 대비 수정**임.
- `web/shared/awash-mixed-bridge-worker.js`는 한국판에서 추가한 별도 래퍼로, 원본 자맥-only 탐색은 원본 워커로 연결하고 혼합 목표는 확장된 원본 검색 엔진으로 계산함.
- 개선 탐색은 세이브에 기록된 잠금을 해제한 채 시작하며 기존 빠른 탐색·확장탐색의 잠금 상태는 변경하지 않음.
- 경로 변환 및 한국판 WASM 재현 검증은 `engine/awash-*.js`에서 별도로 처리함.
- 사이트 사용자 세이브를 외부로 업로드하지 않으며, 브라우저 워커는 동일 출처의 복제 파일로 실행함.

외부 저작물에 대한 이 재배포 허락이 다른 제3자의 일반적 재배포 허락으로 자동 확장되는 것은 아닙니다.
