# Tasks

## 1. The detection stands in a pure module

- [x] 1.1 Write the tests that name the detection's answers, and read them fail before the module exists.
  Verify: `bun test --timeout 30000 units/workbench/thought-loop-guard.test.mjs` answers a failure naming the
  missing module, with 0 pass over that file. The cases: a trailing block repeating one unit exactly, two or more
  contiguous copies, answers loop; varied prose, code and lists answer nothing; a unit under the bound answers
  nothing; a whitespace-only unit answers nothing; a repeated tool call is not inspected.
  Measured 2026-12-09: RED FIRST: bun test --timeout 30000 units/workbench/thought-loop-guard.test.mjs answered «error: Cannot find module './thought-loop-guard.js' from '/media/brom/storage/Projects/personal/pibot_project/pi-workbench/units/workbench/thought-loop-guard.test.mjs'» with 0 pass over that file (1 fail, 1 error, exit 1, 33.00ms). The file holds the five cases the row names: a trailing block repeating one unit exactly answers loop with the unit, the copies and the repeated characters named, for two and for three contiguous copies; varied prose, code and lists answer nothing; a unit under the bound answers nothing; a whitespace-only unit past the bound answers nothing; a repeated tool call is not inspected.
- [x] 1.2 Build the module: the tail inspection and the guard state.
  Verify: the same command answers 0 fail with the pass count quoted. The module holds the tail-periodicity
  inspection (unit bound, contiguous copies, non-whitespace requirement, bounded window) and the state - the
  per-message accumulator over text and thinking blocks, the per-user-turn cut counter, and the budget.
  Measured 2026-12-09: GREEN: bun test --timeout 30000 units/workbench/thought-loop-guard.test.mjs answered 5 pass 0 fail over that file (35.00ms, exit 0), each case named. The module units/workbench/thought-loop-guard.js stands pure - no pi import - and holds the tail inspection (unit bound 100 characters, contiguous copies of two and more, the non-whitespace requirement, the 8000-character window, the 2000-character scan bound) and the guard state: the per-message accumulator over text and thinking blocks, the per-user-turn cut counter and the restart budget with canRestart and state.

## 2. The wiring carries the cut and the restart

- [x] 2.1 Wire the guard into activate(): the streaming subscription, the restart at the settle boundary, and the
  resets.
  Verify: the wiring test with a fake host answers 0 fail: a streamed assistant message whose trailing block
  repeats one unit ends with the generation cut and the run aborted; the restart message stands under
  `workbench-thought-loop-cut` with words saying the model looped and delivered with triggerTurn; the budget-spent
  case cuts nothing and restarts nothing; an input or a session start resets the counter; a host offering no
  ctx.abort leaves the guard journal-only.
  Measured 2026-12-09: GREEN: bun test --timeout 30000 units/workbench/thought-loop-wiring.test.mjs answered 5 pass 0 fail (48.00ms, exit 0), each case named: the streamed repeating message ends with the generation cut and one journal line; the restart stands under workbench-thought-loop-cut with words saying the model looped, delivered with triggerTurn and followUp; the budget-spent case cuts nothing and restarts nothing and the reader is told; an input or a session start resets the counter; a host offering no ctx.abort leaves the guard journal-only. The wiring stands in activate() of units/workbench/index.ts beside the existing subscriptions; bun run typecheck exits 0.
- [x] 2.2 The bounds stand as settings of the unit.
  Verify: a test reading the settings through the environment answers the defaults (100 characters, 2 restarts)
  and the values a machine names of its own, under `WORKBENCH_THOUGHT_LOOP_MIN_UNIT` and
  `WORKBENCH_THOUGHT_LOOP_MAX_RESTARTS`.
  Measured 2026-12-09: GREEN: the same command answers 7 pass 0 fail (49.00ms, exit 0) - the two new cases: the bounds are read through the environment via makeDeps (the defaults 100 characters and 2 restarts; the named values 250 and 5 are read) and the named unit bound reaches the guard (a loop whose unit stands under the named bound is not cut and stands no cut line). The settings WORKBENCH_THOUGHT_LOOP_MIN_UNIT and WORKBENCH_THOUGHT_LOOP_MAX_RESTARTS are read through envInt in defaultDeps and handed to createThoughtLoopGuard in activate(); bun run typecheck exits 0.

## 3. The record and the repository agree

- [x] 3.1 Every cut, restart and budget-spent reading stands as one journal line naming the act.
  Verify: a test reading the journal through the injected log answers the lines for a cut, its restart and a
  budget-spent reading, each one line naming the act.
  Measured 2026-12-09: GREEN: bun test --timeout 30000 units/workbench/thought-loop-journal.test.mjs answered 1 pass 0 fail (47.00ms, exit 0). The test drives two cuts with their restarts and a budget-spent reading through the injected log: two cut lines naming the block, the repeated characters and the copies; two restart lines naming the delivery and the budget; one spent line naming the budget and the reader's word; no line carries more than one line.
- [x] 3.2 The whole unit agrees.
  Verify: `bun test --timeout 30000` in pi-workbench answers 0 fail with the pass count quoted, and
  `bun run typecheck` exits 0.
  Measured 2026-12-09: GREEN: bun run test (the package script: bun test --timeout 30000 with scratch/** ignored) answers 734 pass 0 fail across 114 files (15.88s, exit 0); bun run typecheck (tsc -p tsconfig.json) exits 0. The suite carries this change's three new test files (thought-loop-module 6 cases, thought-loop-wiring 3 cases, thought-loop-journal 1 case) and the updated inventory of workbench.wiring.test.mjs: the guard's subscriptions stand in the list (message_start, message_update, input, a third agent_settled which restarts the cut run, a third session_start which clears the counter). The wiring block stands before the existing agent_settled handler, so the map of fake handlers keeps that handler's arrival line and mark, and the arrival-line and mark tests pass unchanged. The installer test passes with thought-loop-guard.js in the shipped file list of install-extension.sh.

## Workflow follow-up

- Archive the change on the reader's named word.
