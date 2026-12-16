# AI agent instructions / AI 개발 안내

Anyone may use, modify, fork and redistribute project-owned code, including with AI, under LICENSE. Preserve third-party notices.

## Repository map
- index.html: main UI, tabs and shared state.
- engine/: wash, drops, market, equipment integration and HAR conversion.
- shared/private-save-cache.js: local IndexedDB save cache.
- vendor/yysim/, vendor/sanbujin/, vendor/nangman-v350/: bundled engines and assets.
- vendor/awash/web/: AWASH search.
- data/, i18n/, icons/, assets/: game data, translations and assets.
- tests/, scripts/: synthetic tests and public build.

Read AI_USAGE.md, README.md and ENGINE_ASSETS_README.md before changing code. Inspect actual entry points, worker messages and function signatures at the checked-out commit; do not invent APIs. Preserve iframe/bridge isolation between incompatible core_glue.js runtimes. Use actual engines, not guessed formulas. Preserve RNG order, save-specific state and Korean server conditions. Replay candidate wash routes with Korean WASM before claiming validity; distinguish best found from proven minimum.

## Build and verification
Run from repository root:
```sh
node scripts/check-public-privacy.cjs
node scripts/build-public-v114.cjs
```
Deploy dist-public/ to static hosting. Inspect tests/ and run relevant synthetic tests. Report commit, commands, failures and unverified features. Never commit real saves, HAR, seeds, credentials or account identifiers. Keep HAR conversion local and preserve user-controlled save deletion.
