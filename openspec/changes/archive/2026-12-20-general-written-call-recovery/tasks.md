# Tasks

## 1. Regression coverage

- [x] 1.1 Add failing focused tests for written calls to declared `codemode` and `container`, covering valid and malformed bracket markup and a non-`completed` outcome; run the focused test and record the current failures.
  Measured 2026-12-20: Ran bun test /media/brom/storage/Projects/personal/pibot_project/pi-stategate/units/stategate/the-written-call-is-corrected-in-the-run.test.mjs against the unmodified implementation: 14 pass, 3 fail. The new declared-codemode valid-arguments, declared-container malformed-arguments, and non-completed-outcome tests each failed with actual undefined because no written-call correction was returned.
- [x] 1.2 Preserve existing cases for unknown names, ordinary prose, successful actual calls, separator shapes, the per-run bound and reset; verify the focused test file contains those cases after the new tests are added.
  Measured 2026-12-20: Searched /media/brom/storage/Projects/personal/pibot_project/pi-stategate/units/stategate/the-written-call-is-corrected-in-the-run.test.mjs after adding the regression tests. The existing unknown-name, ordinary-prose, successful-actual-call, separator-shape, per-run-bound, and reset tests are all still present at lines 40, 51, 73, 152, 178, and 190.

## 2. Recovery implementation

- [x] 2.1 Remove the non-`completed` outcome and active standing-declaration early exits from written-call recovery while preserving the successful-call guard; verify the new regression tests pass.
  Measured 2026-12-20: After removing the non-completed-outcome and active-standing-declaration early exits, ran bun test units/stategate/the-written-call-is-corrected-in-the-run.test.mjs 2>&1 from pi-stategate: 17 pass, 0 fail. All three new regression tests pass, and the successful-actual-call guard test still passes.
- [x] 2.2 Verify registered `codemode` and `container` names resolve to script forms and unknown names receive no invented form; verify the focused assertions pass.
  Measured 2026-12-20: Ran bun test units/stategate/the-written-call-is-corrected-in-the-run.test.mjs 2>&1 from pi-stategate: 17 pass, 0 fail. Assertions verify tools.codemode({ ... }) and tools.container({ ... }) for the declared names, and the unreachable-name test verifies no tools.nonexistent_tool form is invented and find_tool guidance is present.

## 3. Integration verification

- [x] 3.1 Run the full pi-stategate test suite and verify zero failures.
  Measured 2026-12-20: Ran the full pi-stategate suite with bun test --timeout 30000 --path-ignore-patterns scratch/** 2>&1: 122 pass, 0 fail across 34 files, exit 0. Also ran bun run typecheck 2>&1: tsc -p tsconfig.json exited 0.
- [x] 3.2 Verify a harness-level run that writes a `codemode` call as text receives an in-run correction with `continue: true` and no reader-visible call markup.
  Measured 2026-12-20: Drove the handlers registered by activate through a harness-level message_end then agent_before_settle sequence with [TOOL_CALLS]codemode[ARGS]{}[/TOOL_CALLS]. Ran bun /tmp/stategate-harness-verify-3-2.mjs 2>&1: continue true, written-call-correction display false with tools.codemode({ ... }) form, visibleMarkup empty, exit 0. Removed the temporary script afterward.

## Workflow follow-up

- Reinstall the fresh local pi-stategate package after an explicit apply/install request and repeat live verification.
- Archive the change after review.
