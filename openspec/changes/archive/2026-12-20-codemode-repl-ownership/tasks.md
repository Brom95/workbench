# Tasks

## 1. Stategate owns the built-in call shape

- [x] 1.1 Add the built-in `only` call-shape variant to `pi-stategate/units/stategate/teaching.js` with the workbench's text moved whole; verify a stategate test reads the script body, globals, bounds and no third tool.
  Measured 2026-12-20: pi-stategate bun run test answered 128 pass, 0 fail, including the-built-in-only-call-shape-is-taught.test.mjs: the built-in only variant carries the script body, globals, bounds and no third tool
- [x] 1.2 Route `payloadWithTeaching` and `teachingBlockHandler` by `sessionMode()`; verify tests show `only` and `repl` patch, while `on` and an empty mode do not.
  Measured 2026-12-20: the same stategate suite answered 128 pass, 0 fail; payloadWithTeaching and teachingBlockHandler patch only and repl and leave on and an empty mode untouched
- [x] 1.3 Remove the call-shape exports, composition and affected guards from `pi-workbench/units/workbench/standing-prompt.js` and its tests; verify `bun test --timeout 30000 units/workbench/` passes and grep finds no `callShapePartOf` in the workbench.
  Measured 2026-12-20: pi-workbench bun run test answered 658 pass, 0 fail; grep over units and installer.test.mjs finds no callShapePartOf, standingCallShapeTextOf, callShapeReadingOf, CALL_SHAPE_LINES or CALL_SHAPE_HEADING

## 2. Correct written calls under `only`

- [x] 2.1 Extend `writesCallsFromScript` in `pi-stategate/units/stategate/index.ts` to `only` beside `repl`; verify bracket-shaped and whole-call markup tests answer `continue: true` under `only`.
  Measured 2026-12-20: pi-stategate bun run test answered 128 pass, 0 fail; the-written-call-is-corrected-in-the-run.test.mjs answers continue: true under only for whole-call and bracket markup
- [x] 2.2 Update `the-written-call-is-corrected-in-the-run.test.mjs` for the mode matrix; verify `on` and an empty mode return no correction and the stategate suite passes.
  Measured 2026-12-20: the same stategate suite answered 128 pass, 0 fail; on and an empty mode return no correction and the mode matrix passes

## 3. Ownership docs and specs

- [x] 3.1 Update the ownership paragraphs in both packages' docs; verify grep names pi-stategate as the owner of codemode/repl and pi-workbench as rules/skills/workflow only.
  Measured 2026-12-20: docs grep names pi-stategate as owner of codemode/repl teaching and the workbench composed text as rules only; stategate README names the call-shape teaching and written-call correction under only and repl
- [x] 3.2 Keep the delta specs in sync with the implementation; verify strict openspec validation for `codemode-repl-ownership` passes before archive.
  Measured 2026-12-20: bunx openspec validate codemode-repl-ownership --strict --store pi-workbench answered Change codemode-repl-ownership is valid, exit 0

## 4. Integration and install

- [x] 4.1 Run both checkout suites and typecheck; verify zero failures.
  Measured 2026-12-20: pi-workbench bun run test answered 658 pass, 0 fail and bun run typecheck exit 0; pi-stategate bun run test answered 128 pass, 0 fail and bun run typecheck exit 0
- [x] 4.2 Refresh installed copies where bytes differ and verify the installed written-call handler answers `continue: true` under `only`; verify the installer check passes.
  Measured 2026-12-20: pi-workbench and pi-stategate install-extension.sh --force answered exit 0 and --check then answered exit 0; the installed pi-stategate writtenCallCorrection under only answered continue: true with a written-call-correction entry for bash

## Workflow follow-up

- Run strict validation and the reader's review before archive.
- Archive the change and sync the spec deltas to the owning roots.
