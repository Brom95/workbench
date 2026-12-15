# Tasks

## The thinking-off push to the answer

- [x] 1.1 The cut turns the session's thinking off and the restart words demand the answer - handleDetection saves the thinking level and turns the thinking off at the cut, and the agent_settled restart words demand the answer to the reader instead of naming a row of work. Measured: `suspendThinking()` stands in the cut path of `handleDetection` and `restoreThinking()` in the settle; `tsc --noEmit` exits 0; the wiring test "a cut turns the thinking off and the restart demands the answer" passes.
- [x] 1.2 The thinking level is turned back on at the answer run's settle - the wiring restores the saved level at the settle following the restart, so the session returns to its own thinking. Measured: `restoreThinking()` runs at the settle that follows the restart, and the wiring test "the thinking level is turned back on at the answer run's settle" passes with `["off", "medium"]` in order.
- [x] 1.3 Tests show the cut turns the thinking off, the restart demands the answer, and the thinking level is restored. Measured: `bun test units/workbench/thought-loop-wiring.test.mjs` runs 13 tests, 13 pass 0 fail.

## The gate

- [x] 2.1 The gate answers over the whole unit - npm test (bun test --timeout 30000) and npm run typecheck (tsc -p tsconfig.json), and the readings are read rather than assumed. Measured: `bun test --timeout 30000 --path-ignore-patterns 'scratch/**'` runs 753 tests, 753 pass 0 fail across 116 files; `tsc --noEmit` exits 0.

## Workflow follow-up

- Sync the delta into openspec/specs/thought-loop-guard/spec.md and archive the change after its rows are closed.
- Verify the archived result: the change stands under openspec/changes/archive/ and its spec carries the modified requirement.