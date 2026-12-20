# Tasks

## 1. Mode-gated composition

- [x] 1.1 Change `callShapeReadingOf` in `units/workbench/standing-prompt.js` so the call-shape part is composed only for the built-in script-only mode and not for raw `repl`, and verify with focused fixtures that raw `repl`, built-in script-only, and empty readings produce the specified composition and log outcomes.
  Measured 2026-12-19: Changed `callShapeReadingOf` to compose the generic part only for raw `only`; raw `repl` and an empty reading compose nothing. Red-first `bun test --timeout 30000 units/workbench/prompt-is-ours.test.mjs 2>&1` failed before the fix with `## Rules | ## Writing a call from a script`; after the fix the same command answered 6 pass, 0 fail, including raw `repl`, the existing built-in `only` fixture, and the empty-reading fixture.
- [x] 1.2 Add the `repl` fixture to `units/workbench/prompt-is-ours.test.mjs` and verify the forced text keeps the two rules blocks without the workbench call-shape part, while the existing script-only fixture still carries it.
  Measured 2026-12-19: Added the raw `repl` fixture to `units/workbench/prompt-is-ours.test.mjs`. Green check: `cd /media/brom/storage/Projects/personal/pibot_project/pi-workbench && bun test --timeout 30000 units/workbench/prompt-is-ours.test.mjs 2>&1` answered 6 pass, 0 fail; the repl forced text has only `## Rules`, logs the repl reading, and the existing script-only fixture still carries `## Writing a call from a script`.

## 2. Verification

- [x] 2.1 Run `bun test --timeout 30000 units/workbench/prompt-is-ours.test.mjs units/workbench/call-shape-stands-once.test.mjs` and verify all tests pass.
  Measured 2026-12-19: Ran `cd /media/brom/storage/Projects/personal/pibot_project/pi-workbench && bun test --timeout 30000 units/workbench/prompt-is-ours.test.mjs units/workbench/call-shape-stands-once.test.mjs 2>&1`; it answered 9 pass, 0 fail across 2 files, exit 0.
