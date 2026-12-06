# 혼합 녹·파맥 내부 엔진 실험 통합 보고 (2026-12-06)

## 범위 및 안전성
- 별도 브랜치 `experiment/colored-event-reservoir-20261206` 내부에서만 작업. `main`과 배포 사이트 수정 없음.
- 저장소에는 실제 세이브, 시드, 개인 정보, 상호건 원시맥 시퀀스를 포함하지 않음.
- 상호건 3421(환생·귀연·혼원·일부당관) 목표는 **실제 세이브 전체 재생 미검증**. 합성 테스트 재현과 혼동하지 말 것.

## 엔진 변경
1. 기존 12개 구간 표본이 초반 빈발 재능에 치우치지 않도록, 실제 WASM의 각 구간 말단 목표/운반재능 관측 상태를 추가 후보로 보존.
2. 비용/목표/시간 프런티어 순환 비율을 3분할하고 시간 구간 크기를 탐색 길이에 맞게 조절.
3. 신맥 보유 상태의 치환 후보를 메타데이터상의 동일 계열 충돌 유무만으로 조기 제거하지 않고 실제 native exchange로 판별.
4. 목표가 출현하면 잠금의 원본 재생 가능 후속 상태를 즉시 후보로 추가.
5. 목표 2개 이상 확보 후 불필요한 운반재능의 잠금 해제와 슬롯 개방을 별도의 0회 세수 이동으로 보존.
6. 목표 3개 잠금 상태에서 마지막 신맥 치환 및 1회 native 세수를 직접 검사하는 최종 단계 closure 추가.
7. 반드시 native replay로 전체 행동의 상태·비용·최종 재능 조합을 검사하고 원래 WASM 상태를 복구.

## 검증
- GitHub Actions https://github.com/oothie/NangmanSimulator-Next/actions/runs/47650395852 (실험 게이트 통과, 알려진 비차단 검증 실패 2건 별도 표시)
- 이벤트 저수지 합성 회귀: PASS. 뒤쪽 녹·파맥 후보, 목표 후보 유실 계수 및 예산 초과 진단 검사.
- 혼합 목표 합성 네이티브 회귀: PASS. 목표 4개 공존, 파맥 중간 보존, 실제 치환 액션, 전체 replay/native_verified, 초기 상태 복구. 실험 nodeLimit=1600 (기존 테스트 260에서는 미발견).
- 신맥 선택 가지 테스트: PASS.
- 빠른 탐색/자맥 전용 분리 회귀: PASS.
- 신맥 가상 재화/저장 상태 복원: PASS.
- 전체 색상 칸 UI 회귀: PASS.

## 기존 main과 비교해 확인된 비차단 이슈
1. `wash-expanded-color-worker-routing.test.cjs`: 테스트가 최종 8 단약을 기대하지만 현재 연결 Worker는 합성값 9를 반환. 실험 브랜치와 **변경되지 않은 main 모두** 동일 오류.
2. `test-expanded-equal-cost-shenmai.cjs`: main은 VM에 `self` 미주입으로 즉시 실패. 실험 테스트 하네스를 보정하면 동등 단약 경로를 퍼플 전용 코드에서 찾지 못하는 별도 이슈가 확인됨. 이번 혼합 엔진 개선의 통과 근거로 간주하지 않음.

## 제한 및 다음 단계
- 본 결과로 상호건의 3421단약 / 세수 854회 / 치환 2회 실경로를 검증한 것이 아니며, 더 낮은 최적해 역시 아직 입증되지 않음.
- 실제 본인 세이브를 브라우저 메모리에서만 읽고 원본 WASM으로 전체 경로를 재생한 뒤 결과 비용과 잠금/치환 횟수를 대조해야 함.
- 자맥 전용/빠른 탐색과 6049 회귀 및 전체 mixed 성능 측정 전까지 main 병합 금지.
- 탐색 1800 상태와 75초 budget(현재 Worker 호출 인자) 내에서 얼마나 개선되는지는 실측 검증 필요.

## 2026-12-06 종단 동등 비용 회귀 추가
- `experiments/test-zero-cost-terminal-closure.cjs` 추가. 목표 3개 잠금 상태에서 네 번째 파맥을 추가 단약 없이 native 치환하여 완성하고 출발 상태를 복구하는 합성 테스트.
- CI https://github.com/oothie/NangmanSimulator-Next/actions/runs/47652169631 에서 해당 회귀 PASS.
- 혼합 목표 합성 및 상태 복구 회귀도 PASS. 오래된 worker-routing mock의 단약 예상값 8 대 현재 9는 아직 비차단 이슈로 보고, 완전 통과라 표기하지 않음.
- 실제 상호건 세이브 전체 WASM 재생 및 3,421개 완성 확인은 여전히 미완료.

## 수정: 세이브의 잠금 전부 해제한 상태에서 출발
- 사용자가 확인한 3421 기존 경로의 출발 정책에 맞춰 실험용 WASM 체인의 초기 상태를 **모든 저장 잠금 해제**로 변경. 목표 재능에 걸린 잠금도 예외 없이 해제.
- 기존 잠금 유지 상태는 별도 최초 후보로 넣지 않으며, 필요한 재능은 탐색 중 다시 잠금.
- 시작 0회차에 각 `unlock` 액션을 기록해 원본 WASM 상태에서 독립 경로 재생으로 검증.
- 합성 테스트 `experiments/test-initial-all-locks-released.cjs`: 잠긴 목표 2개를 모두 해제한 뒤 목표 파맥을 얻고, 처음 잠금 상태로 완전 복구하는 검증 통과.
- CI https://github.com/oothie/NangmanSimulator-Next/actions/runs/47653954249 성공.
- 로컬 독립 AWASH JS 엔진 또한 최초 잠금 유지/해제 병렬 시작을 제거하고 전체 해제만 사용. 내부 HTML과 테스트 파일은 로컬 ZIP에 포함.
- 이전 분석의 '시작 잠금 2개 유지가 필수'라는 표현은 기존 경로 조건에 대해 잘못된 해석이므로 정정함. 실제 상호건 3421 완주/최소값 검증은 여전히 미완료.

## Internal algorithm follow-up (synthetic-only)
- Explicit **non-goal purple carrier locks** are necessary after a lower-grade conflict carrier is locked. The private JS branch previously omitted this lock-mask shape; it now includes it.
- An exchange destination can change on a wash with **no newly sampled talent**; the private JS engine now tests source-valid exchanges on each nearby wash instead of only at first/last time-band observations.
- A rare white precursor must remain an admissible candidate when its talent family has an ordinary purple successor.
- The independent native WASM experimental chain now evaluates bounded lower-grade carrier → purple carrier lock → delayed native exchange transitions. A synthetic, unrelated milestone sequence validates action-by-action replay and full state restoration.
- Same-grade late reservoir keys include talent ID and a frequency-aware, per-band cap; early common carriers cannot consume all later microchain opportunities.
- GitHub Actions https://github.com/oothie/NangmanSimulator-Next/actions/runs/47655242609: experimental gate passed. The known main-branch worker-routing fixture mismatch remains nonblocking and unresolved.
- **No genuine user save, seeds, accounts, or inferred private source path is included in this experiment.** The actual full target-cost route remains unverified.

## Further internal comparison: consistent unlocked start, late carrier, fourth-goal continuation
- Worker root cause: the native expanded chain released *all* saved locks, but the mixed color prepass, color cost search and purple anchor still used locked source states. Thus independent algorithms searched different native RNG streams, and results were not directly comparable. This is now corrected **only for expanded mixed/colored mode** in `vendor/yysim/native-auto-search-worker.js`. All these calls use the same validated unlocked state. User-visible route actions include zero-cost saved `unlock` actions from the original state. The original state is restored after either success or error. Quick and pure-purple branches retain their original starting behavior.
- Color cost-search root cause: a white conflict enabling a later ordinary purple exchange was excluded from native event lookahead (only grades 2/3/4 were sampled). In addition, a lifetime quota of four unrelated carriers could exhaust the lookahead before a rare later precursor. The expanded-only cost search now selects ordinary-purple-family white precursors and retains candidates per talent ID and wash-time band.
- An observed enabling carrier/goal could also starve on the queued frontier. Expanded-only bounded native continuation now verifies: lock white conflict → observe purple → native exchange; and lock observed goal → optional fourth-slot opening → next target observation, with full independent replay before acceptance. These are algorithms operating on actual adapter transitions, **not** hard-coded character IDs or actual user schedules.
- Synthetic regression `experiments/test-worker-all-methods-unlock-start.cjs`: all expanded search providers start unlocked, external route unlock-prefix present once, user source restored, quick untouched.
- Synthetic regression `experiments/test-color-cost-white-precursor.cjs`: 483 pills/139 washes and verified white → purple exchange → blue completion. This is **synthetic**, not an actual game result.
- Synthetic regression `experiments/test-color-cost-four-goal-milestones.cjs`: 3 purple + 1 blue, 4 goals, fourth-slot upgrade and 3 goal locks; independent replay passed at 1060 pills/180 washes in its synthetic schedule. The separate chain fixture passed at 962 pills/180 washes in its own synthetic schedule. These **are not comparable game save costs**.
- The worker routing fixture was updated to assert its real current 12s/30s/45s stage budgets instead of obsolete 20s/65s/85s mock values. Its regression and all experimental tests are mandatory CI gates; only unchanged `main` baseline regressions remain nonblocking.
- Passing regression run: https://github.com/oothie/NangmanSimulator-Next/actions/runs/47657788471
- **Real Shanghogeon 3,421-pill / 854-wash / 2-exchange complete route remains UNVERIFIED.** No genuine save, RNG seed, ID or personal user data was committed. The production site, main branch, pure-purple and quick modes were not modified.
