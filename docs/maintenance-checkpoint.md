# Simulator maintenance checkpoint (2026-12-12)

This is an ordered engineering work queue, not a list of completed items. All validation uses fabricated fixtures or public source data. No personal saves or account-specific values.

- Status: VERIFIED = scoped checks passed; PENDING VALIDATION = code/tests changed, required browser or real-game verification still pending; TODO = not yet worked in this queue.
- Resume: item 5 after the scoped checks for items 1–3 and implementation of item 4. Recheck browser CI for item 4 and the current HEAD before marking it verified.
- Version: keep 1.5.1 unless requested otherwise.

| # | Area / task | State / evidence |
|---|---|---|
| 1 | 드랍 — 필드·관문·자색 예측 일관성 | VERIFIED (synthetic): 960 gate comparisons and 252 mixed-lane checks; 3d68a61. Live observations not yet verified. |
| 2 | 장비 — 청색·자색 품질 및 최대치 | VERIFIED (synthetic): 512 actual craft/grade denominator checks, existing 1,278 table cells; bacdb49. |
| 3 | 장비 — 지역 제작 천장·일반 이동 | VERIFIED (synthetic): six list sizes, replay invalidation and ordinals; bacdb49. Browser clicks pending. |
| 4 | 장비 — 제작·정련 최대치 표 모바일 | PENDING VALIDATION: cda67cf, bba6dcf, 83da7e8; browser 360/390/768 checks for both tables. |
| 5 | 세수 — 녹맥·파맥 혼합 확장탐색 최적화 | TODO |
| 6 | 세수 — 빠른 탐색보다 확장탐색 결과가 나쁜 사례 | TODO |
| 7 | 세수 — 잠금·치환·슬롯 상태 정확성 | TODO |
| 8 | 세수 — 수동·자동탐색 상태 연동 | TODO |
| 9 | 암시장 — 희귀 상품 구매 한도·후보 제외 | TODO |
| 10 | 암시장 — 구매 전략 탐색 속도 | TODO |
| 11 | 인물·계정 — 캐릭터별 미복용 단약·남은 수련 | TODO |
| 12 | 인물·계정 — 현재 문파별 수련 조건 | TODO |
| 13 | 인물·계정 — 장착 장비·무학 표시 간결화 | TODO |
| 14 | 인물·계정 — 중복 정보 제거 | TODO |
| 15 | 임무 — 완료 임무 진행 중 오판 | TODO |
| 16 | 임무 — 메인·차선 도감 완료 판정 | TODO |
| 17 | 임무 — 시작 조건·선행 임무 | TODO |
| 18 | 임무 — 미획득 특수 보상·숨겨진 천장 | TODO |
| 19 | 임무 — 미확인 명칭·설명 한국어화 | TODO |
| 20 | 백과 — 누락 상태효과 설명 | TODO |
| 21 | 백과 — 장비·무학 상태효과 연결 | TODO |
| 22 | 백과 — 한국판 용어·띄어쓰기 | TODO |
| 23 | 백과 — 누락·오연결 아이콘 | TODO |
| 24 | 백과 — 유사 명칭·초성 검색 | TODO |
| 25 | 공통 — 360·390·768px 전체 메뉴 | TODO |
| 26 | 공통 — 밝은·어두운 테마 대비 | TODO |
| 27 | 공통 — 중복 함수·구형 코드 정리 | TODO |
| 28 | 공통 — 장시간 계산 워커·중단 | TODO |
| 29 | 공통 — 메모리·화면 전환 성능 | TODO |

Earlier CI at 3b1ca33: engine regression, privacy audits, nine workflows passed; remaining browser suite failed at obsolete maximum-sheet selector, not a confirmed wash engine failure. Retest after 83da7e8.
