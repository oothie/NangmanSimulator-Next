# Simulator maintenance checkpoint (2026-12-12)

This is an ordered engineering work queue, not a list of completed items. All validation uses fabricated fixtures or public source data. No personal saves or account-specific values.

- Status: VERIFIED = scoped checks passed; PENDING VALIDATION = code/tests changed, required browser or real-game verification still pending; TODO = not yet worked in this queue.
- Resume: confirm status unit/provenance integration 270646c and tests c3c48dc, then source-backed remaining descriptions and martial parent IDs, hidden pity original counters, private mixed wash benchmark, further mobile/theme and measured performance. Actual deployment revision remains unverified.
- Version: keep 1.5.1 unless requested otherwise.
- Maintenance workflow: treat continuation requests as a request to resume the checkpoint and execute consecutive implementation, regression, and fixes across multiple tasks, aiming for at least ten minutes of substantive work when runtime permits. Do not stop merely after one small change or wait artificially to fill time. Record verified results, outstanding limitations, and the next ordered queue before ending each batch. Never claim unmeasured duration or background execution.

| # | Area / task | State / evidence |
|---|---|---|
| 1 | 드랍 — 필드·관문·자색 예측 일관성 | VERIFIED (synthetic): 960 gate comparisons and 252 mixed-lane checks; 3d68a61. Live observations not yet verified. |
| 2 | 장비 — 청색·자색 품질 및 최대치 | VERIFIED (synthetic): 512 actual craft/grade denominator checks, existing 1,278 table cells; bacdb49. |
| 3 | 장비 — 지역 제작 천장·일반 이동 | VERIFIED (synthetic): six list sizes, replay invalidation and ordinals; bacdb49. Browser clicks pending. |
| 4 | 장비 — 제작·정련 최대치 표 모바일 | VERIFIED (browser): 360/390/768 both tables, search and value fit; cda67cf, bba6dcf, 83da7e8; browser workflow 48933146601 success. |
| 5 | 세수 — 녹맥·파맥 혼합 확장탐색 최적화 | VERIFIED (synthetic): 240 policy comparisons; 8,470 → 5,751 forward transitions; strict budget and cache revisions; 5e4f97a, ea973de. Real minimum-route verification pending. |
| 6 | 세수 — 빠른 탐색보다 확장탐색 결과가 나쁜 사례 | VERIFIED (synthetic): retain complete native-verified quick incumbent, including failed/empty/slower expansion; 66e1ead, 104de7f. Purple-only engine limits unchanged. |
| 7 | 세수 — 잠금·치환·슬롯 상태 정확성 | VERIFIED (synthetic): numeric/legacy ID, empty slots, lock flags and conversion; 79b37a0, 5e713e3. Native/browser regression pending at current HEAD. |
| 8 | 세수 — 수동·자동탐색 상태 연동 | VERIFIED (synthetic): shared save/role identity, stale simulation release and lock normalization; f8ecc75, cf97667. Simulated edits remain independent. |
| 9 | 암시장 — 희귀 상품 구매 한도·후보 제외 | VERIFIED (synthetic): 180 catalog cap and count-shape boundaries; 4e44029, 4235c55. |
| 10 | 암시장 — 구매 전략 탐색 속도 | VERIFIED (synthetic): 1,280 exact prepared-weight draws and stream comparisons; 42b9c26, 6f31296. Bound-cache full search integration pending. |
| 11 | 인물·계정 — 캐릭터별 미복용 단약·남은 수련 | VERIFIED (synthetic): distinguish missing/unknown vs remaining; account role counts and filter; 180fc2e, b57aee5. |
| 12 | 인물·계정 — 현재 문파별 수련 조건 | VERIFIED (existing 60014 mapping, synthetic): 16 faction/rank/unlock/level cases; b57aee5. Live-game conditions not independently verified. |
| 13 | 인물·계정 — 장착 장비·무학 표시 간결화 | VERIFIED (synthetic): compact expandable equipment cards retain data, 9 martial active flag forms; 35d974c, b57aee5. Browser visual check pending. |
| 14 | 인물·계정 — 중복 정보 제거 | VERIFIED (synthetic): remaining-first account overview, full-data filter retained, individual detail navigation; 39be6ed, b57aee5. Browser navigation pending. |
| 15 | 임무 — 완료 임무 진행 중 오판 | VERIFIED (scoped): stale reward journal suppression with explicit proof; story-complete technique exchange remains visible in original live journal; four positive/negative cases rerun; 553a1d0, 8127a64, fdeea9b, 8cb7d73. Final CI pending. |
| 16 | 임무 — 메인·차선 도감 완료 판정 | VERIFIED (synthetic): 714 catalogue predicates × 6 inputs = 4,284 independent comparisons; 2437619. Real in-game comparison pending. |
| 17 | 임무 — 시작 조건·선행 임무 | VERIFIED (synthetic): preserve source opening status, conservative prerequisite filter with separate cached key; 2de3f02, 689ac16. Actual acceptance not asserted. |
| 18 | 임무 — 미획득 특수 보상·숨겨진 천장 | PARTIAL: exact reward status, former owners, incomplete records distinguished; 1,476 row checks; 3f33b5f, 0d62b59. Hidden pity original counters and thresholds NOT verified. |
| 19 | 임무 — 미확인 명칭·설명 한국어화 | VERIFIED (scoped): 738 catalogue titles/descriptions have no Chinese ideographs; unknown event title localized without invented name; 6898cf7, 19821c6. Unknown source descriptions still require restoration. |
| 20 | 백과 — 누락 상태효과 설명 | PARTIAL: audit 2,953 Korean status records, 692 blank primary descriptions (400 effect data, 107 relations, 185 no effect/relations); source-less effects remain unknown; d6d3495. |
| 21 | 백과 — 장비·무학 상태효과 연결 | VERIFIED (scoped): equipment-to-status navigation and source-confirmed related/follow-up statuses; skill names preserved without guessing IDs; f0bf91e. Full martial reverse-link coverage/browser pending. |
| 22 | 백과 — 한국판 용어·띄어쓰기 | VERIFIED (scoped): NFC, whitespace, Korean combat terminology; f31aa6f. |
| 23 | 백과 — 누락·오연결 아이콘 | PARTIAL: remove incorrect martial→item icon fallback, exact sprite preference; 28561a1. External host restoration and full visual icon audit pending. |
| 24 | 백과 — 유사 명칭·초성 검색 | VERIFIED (synthetic): Hangul initials, compatibility jamo, NFD and spacing search; d8d0c27, 2e9bf71. |
| 25 | 공통 — 360·390·768px 전체 메뉴 | VERIFIED (browser): eight primary menus × three viewports × two themes; workflow 48935140847 passed at ed63c43 and 48935389241 passed at e91909e. Does not cover every subtab or device. |
| 26 | 공통 — 밝은·어두운 테마 대비 | VERIFIED (scoped browser): base text and secondary text against panel at WCAG 4.5:1 threshold in both themes; same browser runs as 25. Individual component contrast audit remains open. |
| 27 | 공통 — 중복 함수·구형 코드 정리 | VERIFIED (static): removed five unreferenced legacy quest render entrypoints (6,223 characters); e125df4. Full engine duplicate audit remains open. |
| 28 | 공통 — 장시간 계산 워커·중단 | VERIFIED (scoped synthetic): market worker generation guard, transport error cleanup, startup catch termination; e91909e; ghost-market browser smoke 48935389306 passed. No claim that all long-running calculations moved to workers. |
| 29 | 공통 — 메모리·화면 전환 성능 | VERIFIED (synthetic): revision-scoped WeakMap caches lazy wiki descriptions, no per-query accumulation; identical results for six queries on 100 rows, description generation 589 → 100 calls; data revision invalidation checked. e91909e. Whole-site memory and actual screen timings not measured. |

Earlier CI at 3b1ca33: engine regression, privacy audits, nine workflows passed; remaining browser suite failed at obsolete maximum-sheet selector, not a confirmed wash engine failure. Retest after 83da7e8.

Browser mobile suite passed at f8ecc75; AWASH integration import query harness fixed at 0a02a57; recheck latest full CI.

At 6f31296, all four triggered workflows completed successfully: synthetic engine regression 48933531254, AWASH adapter 48933531234, deployment privacy audit 48933531246, artifact privacy guard 48933531240.

At e91909e, eight of ten workflows confirmed successful (browser layout/common save, wash visibility, AWASH production and adapter, ghost-market smoke, treasure, two privacy checks). Two quest-containing suites encountered the old step-4 live-journal conflict; fixed in 8127a64 and fdeea9b, script revision updated in 8cb7d73. Recheck final CI and deployed site; no claim of final deployment verification. No private save, account data or personal seed values added.

## 2026-12-12 role picker follow-up

- All ten push workflows for 8cb7d73 completed successfully, including both quest suites and privacy audits.
- 631902f removes nested desktop role list scroll for character and wash, including both manual and auto modes. Removes obsolete sidebar scroll restoration; wash search now filters DOM in place, supports NFC and IME composition, and matches faction/name/ID; both lists hide empty groups and show matching counts. Seven workflows already successful at first observation, three still running.
- 152b348 adds browser regression for computed overflow/max-height/scroll extent in short desktop viewport, both wash modes, search normalization and unchanged search input identity. a3806cc aligns wash layout with mobile picker breakpoint and avoids repeated character search key generation. Final CI and deployed browser verification pending at checkpoint.
- Existing mobile select behavior, shared save and calculation engines retained. No personal data or save fixtures added; version unchanged.

## 2026-12-12 follow-up: render and regression

- a3806cc final runs: 9/10 passed, including browser role layout; synthetic UI navigation failed because its mock returned role buttons instead of grouped elements. cfcdfa88 updates the mock and tests hidden groups and matching counts. No change to production behavior for that correction.
- e9a7134 retains an unchanged wash picker DOM on structural redraw and manual/auto switches while preserving the manual engine node; changed selections and saves still replace picker markup. Restores character search focus/caret across async redraws and limits routine drop apply calls to the active native subview; explicit save import, clear and theme paths still update/invalidate other views.
- 106ef18 adds a browser identity assertion across both wash modes. Earlier browser suite and privacy audits at e9a7134 passed; final new test and full CI pending. No measured whole-site latency or memory claims; version 1.5.1 unchanged, no personal data added.

## 2026-12-12 follow-up: catalogue and equipment detail performance

- e9a7134 full ten-workflow integration passed; 106ef18 stable picker browser regression passed. 11d238c and e7ebd76 each passed all ten integration workflows. Wiki category/key/buff indexes now share a WeakMap per immutable catalogue revision; failed Korean reference imports can be explicitly retried without reloading successful assets, using a new module URL. e1fe351 regression checks for category isolation and partial retry all four workflows passed.
- 801bcfa reuses mangjing and strength sequences when paging the same result; changing controls recalculates. Strength grade counts use a single pass. 15bc2d2 refreshed import revision; all ten integration workflows passed. a622485 adds targeted pagination call-count/range-invalidation tests; latest synthetic suite pending at observation.
- a9b55cb memoizes perfect-strength stage costs and lower bounds within one calculation without changing the deterministic search algorithm. Independent old/new execution with fabricated costs and draws: 105/105 identical result objects; cost lookup calls 31,341 -> 651. This is a lookup count, not a wall-clock or live-game performance measure. f06af7e refreshes import revision; 6e83d3a persists the parity test. Final CI pending at checkpoint.
- v1.5.1 unchanged. No personal save or account values added. Real deployment and whole-site timing/memory still not measured.

## 2026-12-12 follow-up: tiger lifecycle and purple rendering

- f06af7e integration 10/10 passed; 6e83d3a additional workflows 4/4 passed, including persisted 105-case strength cost parity.
- ecbfd55 paginates tiger optimal route and each bait preview in 30-round pages, retaining original absolute round numbers and cumulative bone totals. Releases worker after success/failure; a new request starts a new worker. Active requests are not canceled just for leaving the tab. 1260e19 avoids redundant tiger apply calls while preserving common-save version and theme invalidation.
- 1d1383a caches purple count table per forecast, collects grade totals in one pass and limits detail navigation cache to 48 entries; 6eb93d6 updates module revision. a1b557e adds synthetic 200-round paging, worker release, count cache and theme/save invalidation checks; all three directly executed successfully. Existing field-color test needed countRenderedModel initialization in its extracted render function; 50d5b69 fixes that fixture, final CI pending.
- No RNG, drop order, search algorithm or save contents changed. v1.5.1 unchanged. Actual live deployment and browser memory/latency measurements pending.

## 2026-12-12 follow-up: equipment search isolation and responsiveness

- 50d5b69 final four workflows passed. Prior tiger and purple work retained.
- 72f8a5c makes equipment search cache keys include the entire item and requested conditions, bounds refine/mangjing caches to 48 entries and craft cache to 16, protects overlapping UI control locks, and yields after each matching automatic simulation candidate. 848e358 invalidates old auto results on changes to equipment, color, material, region, target property or budgets. 48985b6 refreshes module revision.
- bd753d3 adds and directly passes cache isolation, bounded cache, obsolete lock release, and auto-result invalidation tests. 632dcd4 supplies the new cooperative yield dependency to the existing isolated grade test, after the synthetic workflow failed in that fixture. Final integration validation pending.
- Maintenance procedure: resume from latest checkpoint, execute consecutive related tasks, verify results, then record a consolidated checkpoint rather than stopping after each isolated edit. Version 1.5.1 unchanged; no personal save data added. Live deployment and whole-site performance remain unmeasured.

## 2026-12-12 follow-up: refinement sequence and crafting catalogue

- 4bf1854 prepares the ordered refinement property/weight/slot arrays once per sequence extension and reuses a numeric accepted-slot set within the same refinement plan. Exact previous/new sequence and complete plan objects compared on 384 fabricated cases (1/2/3 slots, mixed numeric/string marks, 1–250 rolls). All identical. Five workflows passed, including the previous equipment auto-grade fixture correction and native browser integration.
- 3bd0f93 indexes equipment-to-paper selection once per catalogue reference, retaining orange-paper priority, existing excluded IDs and special Linghu restriction. Craftsman list sorting is cached by catalogue reference and callers receive a fresh array. d4aa690 adds persistent refinement parity and catalogue tests; both directly executed successfully. 16bcdd2 updates the module revision. At observation six of ten final workflows passed; remaining pending.
- Version 1.5.1 unchanged. No change to RNG draw order or search rules; no personal save data added. Whole-site timing and live deployment not verified.

## 2026-12-12 follow-up: observer and engine lifecycle, wash rendering

- 16bcdd2 final integration 10/10 passed, including previous refinement parity. 59b8522 adds responsive observer/media listener disposal on frame reload/removal, 9cdbe86 connects cleanup to common-save replacement, e23ce2a adds directly passing lifecycle regression.
- ccd2c7c invalidates queued WASM commands after initialized worker failure, 21de653 preserves one shared boot promise during retry. 3de8a97/3b7cdfc protect fallback iframe mount cancellation and clear only the owning mount promise. 38c96ea/00889c7/4092c7d add direct passing mocked worker and iframe race tests. f06b6a4 refreshes bridge revision; eight of ten workflows passed at observation.
- d2a6fa3 batches optional wash route snapshot updates at 80ms, cancels redundant pending paints when a full render already consumed snapshots, and reuses analyzed routes for export. Main quick/expanded result delivery stays immediate. 93e9abe synthetic 20-event burst, full-paint and navigation cancellation regression passed directly. Final full CI pending.
- User's standing maintenance instruction: interpret ㄱ as continue immediately from latest cache/checkpoint, do consecutive related tasks and validation (target at least ten minutes of useful work when session permits), do not stop to ask for another approval after each task, and consolidate the report. Do not claim elapsed time or unverified deployment. Keep v1.5.1 unless specifically requested and never add personal save/account/seed data.

## 2026-12-12 follow-up: wash rendering and mixed search retention

- 14f7ab6, 1701f3e, 4988c09 correct stale test extraction, snapshot wait and legacy detach fixture. Both targeted workflows passed; 42c6447 preserves alternative route expansion only for identical reports and passed all ten integration workflows. 89cf302 direct report identity test passed.
- ed29f51 keeps source-replayed forward candidates if mixed beam execution throws/returns no object, makes cost bound inclusive for fewer-wash ties, keeps purple-only upstream dispatch unchanged. 6bb14c8 adds eight direct passing mock cases. 6c575ca module revision integration passed 10/10.
- d9623c6 ranks equal-pill native mixed results by actual wash count before top-N truncation; retained signature set bounded by top-N. 4da6fca refreshes native imports, 21fcfbe direct passing 100-tie candidate test. 9f1f8ef rejects missing/non-integer costs in verified route merge, 0f3da59 activates revision, ca1e7ba direct passing invalid cost checks. Latest full CI pending. No proof of improved real-game minimum or global optimality; no personal saves added.
- Next ordered queue: final CI; mixed real-state benchmark and quick/expanded parity; field/gate/purple consistency; large drop memory; market search; hidden pity; status descriptions; cross references; quest states; shared-save isolation; initial lazy loading; duplicate events/code; mobile; themes; icons; performance measurements; privacy; final deployment. Include refreshed next-task list in every consolidated report. v1.5.1 unchanged.

## 2026-12-12 follow-up: common drop engines and market weights

- Prior 4da6fca and 0f3da59 integration both 10/10 passed; ca1e7ba targeted 4/4 passed. ef938c3 uses the strict verified-route guard for the quick incumbent cost bound. No real-save mixed wash benchmark performed.
- e78659b/9965f70 add prepared field/tomb inputs and optional affix omission while still advancing all Eds/encounter/reward streams. 6d33382 normalizes once per field save version, retains only round/ID/grade display rows. a9df09b integration 10/10 passed, c407603 persists 216 synthetic plans across three encodings (54,000 hunts, 5,967 gear drops); all four workflows passed. Exact row/state/independent purple parity and no source save mutation.
- f2489a5/007e769/ec2d569 connect production purple view to the existing daily gate producer and interleaved special consumers, rather than separate gate calculation. 8462968/5d78513 reduce UI replay state to relevant collections (Rnds.Sds, globals, Items, Branch), preserving missing inventory semantics. 03f3a2e direct full regression passed (960 previous single-gate plans, 252 previous mixed lane checks, 72 new multi-gate/day plans with 2,513 equipment drops and 96 reduced/full state comparisons). 541c4af integration 10/10 passed. Independent purple model remains for offline parity tests only, not production fallback.
- ea26baa/a4c079f compact route page output omits unused prior-item arrays, retains full diagnostic path API and caches bounds per target. f3286c7 direct 360 compact/full ordinal comparisons passed. 6151570 final integration 10/10 passed.
- 367e4b5 uses cumulative weights and binary lookup for prepared nonnegative market draw weights; nonmonotonic/invalid cases retain original linear behavior. e90ec22 adds 2,400 directly passing draw and final RNG parity tests across 3/6/27/101-item pools and zero/negative cases. d7a9971 activates main/worker revisions; final integration pending. No real elapsed-time/heap benchmark yet.
- Next queue: final CI; real-state mixed search benchmark; further market strategy and purchase cap validation; hidden pity; missing status descriptions; martial/equipment/status links; quest states; common save isolation; initial lazy loading; duplicate code/events; mobile; themes; icons; timing/memory; privacy; actual deployment. Report next queue with each consolidated result. Version 1.5.1 unchanged. No personal save data added.

## 2026-12-12 follow-up: market policy and stock preflight

- Confirmed prior d7a9971 integration 10/10 and e90ec22 targeted 4/4 all successful, including privacy workflows.
- 27e2aef reuses prepared cumulative weights and immutable target-excluded pool across all 96 feasible-candidate policies; caches positive-weight presence; rejects goals exceeding saved remaining stock before candidate enumeration. No change to RNG draw ordering or native independent replay. 4b644bc adds three synthetic saved-count boundary checks (0/1/2); existing 1/2/3-copy native replay and 2,400 draw parity checks remain. 426d91a and 2b8bbc7 refresh worker/main cache revisions. New CI pending at time of writing; privacy guard and treasure regression already successful at final revision. No elapsed-time or live-game proof.
- Next: final market CI and deployment confirmation; real-state mixed wash benchmark (3421 and cost parity); source-supported hidden pity counters, missing status descriptions, martial/equipment reverse links, icon audit; common save isolation, lazy loading, remaining duplicate code, mobile/theme component checks, measured memory/time, privacy and deployment. v1.5.1 unchanged; no personal save data added.

## 2026-12-12 follow-up: market activation windows and wiki reverse links

- Confirmed 2b8bbc7 integration 10/10 successful. eefc66f calculates forecast and strategy RNG candidate pools at each saved server activation interval, including inclusive end boundaries; caches prepared weights and includes the interval in next-shelf memo keys. No new server configurations assumed. 444b272 adds 450 synthetic scheduled draw/free-strategy comparisons with independent event replay; all four targeted workflows passed. c072d94/e2eb2b7 activate cache revisions; final integration 10/10 passed. Inactive targets still not offered by the current purchase-strategy UI; live server behavior and actual production assets not independently verified.
- c0132dc shares 94 original equipment mappings (77 distinct status IDs) and adds a revision-scoped reverse index, status-to-equipment navigation, and source-relation fallback when direct metadata is absent. No name-based inferred links. 1405b73 adds regression cases for exact equipment connections, multi-link rows, rejected unverified mappings, navigation and cache revision isolation. Latest CI pending at time of checkpoint.
- Private real-state mixed wash benchmark remains unperformed in this session: no executable local current checkout, and direct repository network access unavailable. Historical reports are not evidence of current optimality. No private file, save, seed, or account value uploaded.
- Next: final wiki CI and production asset confirmation; hidden pity original counters; remaining status descriptions; martial/status link provenance; private mixed wash performance/replay; common save isolation; lazy loading; duplicate code; mobile/theme checks; icon audit; measured memory/time; privacy and deployment. v1.5.1 unchanged.

## 2026-12-12 follow-up: exact quest rewards, status text, indexed quest lookups

- Confirmed prior wiki reverse-link integration c0132dc 10/10 and targeted 1405b73 4/4 all successful.
- ec9496e preserves each original quest ID's reward evidence before variant presentation grouping, indexes item locations, computes collection coverage once, and distinguishes unknown inventory from known missing rewards. Live journal rows inherit exact parent reward annotations when a unique parent exists. cbb3d65 tests every registered reward on full/incomplete synthetic save collections: 282 direct passing comparisons. 96ff9c1 initial integration 8/10; two older test fixtures expected missing rewards despite missing collections. aaf2910/1b92464 explicitly test both complete and incomplete inventory, including partial quantities; final targeted 5/5 passed. No claim of hidden pity counter restoration or historical reward acquisition based solely on possession.
- 55c1059 shares 76 existing equipment-trigger descriptions with the status fallback; 18 raw V620 blank-description records match those exact effect IDs. Korean primary description remains authoritative, and the existing special 738 explanation remains authoritative. 3e373ba adds four direct passing description priority/fallback cases. Unknown effect values remain unasserted.
- 7f286fd caches bag queries per model, indexes branch-to-catalogue and quest-to-source-grant lookups. Direct previous/current comparison across 8 fabricated complete save shapes and 6,074 rendered rows matched exactly, including counts and points. bb3fe12 activates r93 cache revision, final integration pending. No timed benchmark or actual user-save validation.
- Public site responds with v1.5.1; exact JS asset deployment revision not verified. No personal save, private seed or account data added. Next: final CI; hidden pity source counters; status and martial original links; real-state mixed wash; common save isolation; lazy loading; duplicate code; mobile and theme; icons; measured heap/time; final privacy and deploy verification.

## 2026-12-12 follow-up: retry-safe wiki loading and shared save envelopes

- Confirmed prior quest r93 integration bb3fe12 10/10 successful.
- 0e57753/395e756 track 19 buff and 6 shared craft/arts icon shards per group. Explicit retry requests only failed shards, not successful shards or concurrent duplicates; direct test and targeted 4/4 CI passed. No claim that the external icon host was restored.
- be3fe5d/7a10a34 validate actual classic source globals on load, deduplicate in-flight requests and wait for both source loads to settle before offering retry. Direct invalid-source, concurrency, retry and ready-cache checks passed. Latest integration pending.
- 75df45b/7b2cb40 normalize nested data/save/array envelopes for common save import and restore, preserving existing shallow precedence and ignoring unrelated account metadata. 16 direct synthetic checks passed, including a circular object. Current full CI pending. No save contents uploaded.
- Public home page v1.5.1 accessible; exact deployed quest JS asset could not be retrieved independently. Hidden pity source counters and real-state wash benchmark remain unverified. Korean status catalogue raw audit found 95 IDs absent from newer source, none with a valid Korean name in that raw table; no speculative rows added. Next: final CI, common save isolation, initial lazy loading, UI mobile/theme, source-backed status/martial links, hidden pity, private mixed wash, measured heap/time, privacy and deployment. v1.5.1 unchanged.

## 2026-12-12 follow-up: shared save isolation, deferred references, cache connections

- Confirmed 75df45b integration 10/10 and 7b2cb40/7a10a34 targeted 4/4 each.
- cb581d4 unifies upload/restore/clear through replaceCommonSave: reset save-derived quest/account filters and pages, wash and manual state, equipment detail, market jobs and drop/purple/tiger contexts. Preserve user settings and prevent old detail hash. 7e40b44 adds direct isolation checks; full 10/10 and targeted 4/4 passed.
- e0f4c44/cf177f2 defer two pure JSON classic source tables instead of eager script execution: 389,220 raw UTF-8 bytes (not measured network transfer). Direct parsed objects exactly match classic data for both files; 540 taolu and 395 equipment rows. No replacement of sanbujin globals. 46d6060 targeted 4/4 passed. bf1f4e3/1bf3f1a parallelize six independent Korean name tables and three independent combat dependencies; keep dependent engines ordered and retry failed references only; targeted 4/4 passed.
- Initial browser regression found two native equipment bootstrap timeouts because the deferred equipment alias was not ready. 7482ac1 waits for shared reference data before native equipment creation; corrected integration 10/10 passed. 8a1797b adds actual browser checks that home has no full reference tables, character loads them without overwriting globals, and direct/reload equipment still works; targeted 4/4 passed. No elapsed-time or memory benchmark claim.
- 45d983f closes late IndexedDB success after blocked open and on version changes. 92ce7f9 adds synthetic connection cleanup test; direct checks passed. a654b71 activates cache revision; latest CI pending at checkpoint. No personal save values or private data added.
- Next: confirm latest CI and actual production deployment; remaining mobile/theme and duplicate-event work; source-supported status and martial links; hidden pity counters (not restored); mixed wash real-state performance/replay (not completed); measured heap/time; final privacy check. v1.5.1 unchanged.

## 2026-12-12 follow-up: responsive table metadata, theme deduplication, quest pages and status reverse links

- Confirmed IndexedDB integration a654b71 10/10 and targeted 92ce7f9 4/4 successful.
- 4725044/efc8d24 fix mobile table metadata when a decorated table moves into another table or switches to desktop; re-decorate on mobile return. Real browser regression covers header text, spans, opt-out, nested reparenting and viewport transitions. e743d30 activates responsive revision and skips duplicate theme propagation to drop/tiger/equipment/manual engines and localStorage, sets aria-pressed. Full integration 10/10 and cf34251 targeted 4/4 passed.
- 50a15a5/0756558 use 24 rows per page at <=760px and 60 on desktop, keeping the previous first row within the resized page. Remove two unreachable old quest branch handlers and unused variables (no matching markup). 7ce75f0 adds page-size/resize test. Latest full and targeted CI pending at checkpoint.
- 5b2dafd/435e79c index reverse exact source status links: 109 source entries, 83 reverse target IDs, 84 related and 11 previous edges. Display only links resolvable in current catalogue; avoid duplicate related links; no new mechanics inferred. Direct synthetic navigation/deduplication/cache test passed; newest full and targeted CI pending. Martial parent links not yet restored.
- No user saves or private values added. v1.5.1 unchanged. Next: final CI, deployment verification, source-supported missing status descriptions, martial parent IDs, hidden pity original counters, mixed wash real-state benchmark, remaining mobile/theme/performance and privacy. No measured production load-time or heap claim.

## 2026-12-12 follow-up: continuous workflow, status catalogue validity and exact placeholder formatting

- Confirmed quest pagination 0756558 10/10 and 7ce75f0 4/4. Status reverse links 5b2dafd initial 9/10; synthetic test extracted function without new reverse helper. Corrected test extraction 435e79c passed 4/4, including synthetic regression. No evidence of a runtime reverse-link failure.
- 9c2c32f records the continuous multi-task workflow and ten-minute substantive work target when runtime permits; record actual results and resume position, do not artificially wait or claim elapsed time without measurement.
- 38bb9b8/40c3dac reject numeric/non-Korean names as Korean status names, retain earlier exact Korean names if the newer record is malformed, use verified icon filenames in priority order, and build fallback status rows from the current loaded records rather than an early frozen snapshot. Original raw merged Korean table 2,953 IDs; 95 IDs absent from the upstream status list are numeric-name records, not confirmed named status effects. No speculative named rows added. Direct fallback regression passed.
- 23f1b87/d973f45 preserve exact numbered effect slots rather than borrowing compressed neighboring entries, avoid unrecognized effect value units, and preserve conditional-duration handling. 616e44a activates revised asset and allows verified same-name fallback without overwriting valid Korean names; normalize decomposed Hangul. Direct audit of all 2,953 merged rows: zero processing exceptions or unresolved raw buff placeholders; 28 descriptions contain conditional values, not confirmed numeric effects. Do not claim these descriptions fully restored.
- Martial parent mapping not inferred from numeric ID prefixes: public source zhao records have no explicit parent IDs. Hidden pity and mixed wash real-state verification remain open. No personal save, private values, or account data added; v1.5.1 unchanged. Final CI and production deployment pending. Next ordered work: verify CI, remaining source-backed status descriptions, exact martial parent IDs, hidden pity counters, mixed wash real-state benchmark, icon/mobile/theme and measured performance, privacy/deployment.

## 2026-12-12 follow-up: Korean unit suffix and status provenance

- Confirmed 616e44a final integration 10/10, 40c3dac and d973f45 targeted 4/4 each, and checkpoint 29da2285 3/3.
- 4a43362 fixes full Korean point suffix replacement. Direct previous/current comparison of all 2,953 merged status records: exactly three corrected display strings (783, 1854, 6060), other 2,950 unchanged.
- 270646c labels unverified other-version placeholder values, fallback effect descriptions and duration-only displays; avoids repeating the same fallback effect text. Four direct source-extraction cases passed; c3c48dc adds persisted suffix and provenance regression checks. At observation privacy workflows passed, full integration and latest synthetic workflow still pending. No RNG or calculation engine changes.
- Audited 949 upstream martial catalogue rows and their actual fields: no explicit child/parent move mapping in this source. Do not infer parents from ID prefixes. Hidden pity source counters and private mixed wash replay remain incomplete. No private save, seed or account data added; v1.5.1 unchanged. No measured ten-minute run, production asset verification, or actual site latency claim.
- Next ordered queue: final CI; remaining original status descriptions and exact martial links; hidden pity counters; private mixed wash benchmark; mobile/theme and performance checks; icons; privacy and production deployment confirmation. Continue consecutive tasks when runtime permits; consolidate results and keep this resume position current.
