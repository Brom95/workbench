# Proposal

## Why

The journal of 2026-12-14 shows the guard's cycle repeating: cut, restart, the model loops again within seconds, cut, budget spent, the reader's word asked. Measured 2026-12-14 over ~/.pi/agent/journal/workbench-2026-12-14.log: eight cycles between 12:01 and 12:47, each ending with "the reader's word is asked". Two failures stand in that record: the words after a cut ask the model to "carry on in a new way", and the model does not leave the loop; and after the budget is spent the wiring cuts nothing - the looped generation runs on while the reader is asked for his word (units/workbench/index.ts: the message_update handler answers nothing once loopSpent stands). The reader's word of 2026-12-14: the guard must find the looped thoughts, cut them, and demand an answer or an exit from the loop; asked which part to strengthen, he answered «Сразу два» - the demand and the detection both.

## What Changes

- The words after a cut demand an answer or an exit: every kind's restart words (tail, filler, declaration) demand that the model give an answer to the reader or leave the loop by a named act - a different approach, a named blocker, or a finished answer - instead of carrying on in a new way alone.
- The spent-budget loop is cut and told once: when the budget is spent and the model loops again, the generation is cut once, the model is told once to answer the reader or leave the loop, and the reader is told; a loop after that telling cuts nothing and leaves the run to the reader's word. This changes today's "stop cutting" reading of the budget-spent path.
- The detection is measured for what it leaves alone: recent session records are scanned for turns where the model looped and no cut line stands, the shape of the miss is named, and the scan hardens against what the measurement names.

## Capabilities

### Modified Capabilities

- thought-loop-guard: the words after a cut demand an answer or an exit; the budget-spent loop is cut and told once; the detection is measured for its miss.

## Impact

- units/workbench/index.ts: the restart words for every kind; the budget-spent path cuts once, tells the model once and notifies the reader; the journal lines name the acts.
- units/workbench/thought-loop-guard.js: the scan hardening follows the measurement; the rows name it after the measurement lands.
- Tests: units/workbench/thought-loop-wiring.test.mjs, thought-loop-journal.test.mjs and thought-loop-guard.test.mjs carry the new cases.
- The measurement reads the session records under the agent home; no transport, no bridge and no pibot-side code is touched.