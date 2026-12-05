# Tasks

## 1. The part carries the two habits

- [x] 1.1 The red-first test states the two habits against the part as it stands: a script print of an answer and a literal text search, both failing while CALL_SHAPE_LINES carries neither
  Measured 2026-12-05: Measured 2026-12-05, red first against the part as it stands: two cases appended to units/workbench/standing-prompt-carries-call-shape.test.mjs - bun test --timeout 30000 -> 7 pass, 2 fail; both new cases fail on the part carrying no printing habit («the part does not state that a call's answer is printed with serialization») and no literal-search habit («the part does not state the literal search»). The seven older cases stay green, so the fixture and the composition stand as they were.

- [x] 1.2 CALL_SHAPE_LINES carries the two sentences and the part test answers green with the voice guard over the composed text
  Measured 2026-12-05: Measured 2026-12-05, after the two sentences stood in CALL_SHAPE_LINES - the literal-search habit beside the finding answer it guards, the printing habit beside the error paragraph: bun test --timeout 30000 over standing-prompt-carries-call-shape.test.mjs, standing-voice.test.mjs and prompt-is-ours.test.mjs -> 16 pass, 0 fail. The two red cases of row 1.1 turned green and the voice guard reads the composed text clean: no invented word, no guillemet, no tool named beyond the base calls the part already carries.

## 2. The gate and the install

- [x] 2.1 The whole suite and the typecheck answer over the final code
  Measured 2026-12-05: Measured 2026-12-05 over the final code: bunx tsc -p tsconfig.json -> no error; bun test --timeout 30000 -> 699 pass, 0 fail, 699 tests across 108 files [16.10s]. The two guards that broke on the first wording are named in the row's evidence of the sentence rewrite: the literal habit first wrote the search call a second time in a backtick span, and call-shape-stands-once and script-door-description each hold one shape per call and one span list - the sentence now names the literal flag among the search call's own arguments and no second span.
- [x] 2.2 The installed copy is re-installed and its record read back, so the live machine greets its runs with the two habits
  Measured 2026-12-05: Measured 2026-12-05: ./install-extension.sh --force -> package rewritten, declaration standing, rules 0 added and 6 already standing, settings 0 written and 3 already standing; ./install-extension.sh --check -> no differs line. Record read back: .installed-record holds 8be8258a... for units/workbench/standing-prompt.js and sha256sum of the installed file matches, and the installed copy carries the literal-flag sentence once.