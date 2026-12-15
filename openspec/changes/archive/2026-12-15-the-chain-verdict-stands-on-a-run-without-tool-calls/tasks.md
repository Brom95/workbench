# Tasks

## The chain verdict stands at the settle

- [x] 1.1 The chain detection arms a suspect and cuts nothing mid-generation - the wiring answers the chain kind with the armed suspect and a journal line, and aborts nothing. Red first: the wiring test stands the suspect armed with 0 aborts, red against the mid-generation cut.
  Measured 2026-12-15: The wiring answers the chain kind with the armed suspect and cuts nothing: units/workbench/index.ts arms chainSuspect on kind "chain" and logs the arming line. Red first: the wiring test "a chain of short low-entropy sentences arms the suspect and cuts nothing" was red against the mid-generation cut (aborts 1 !== 0), and is green after: bun test units/workbench/thought-loop-wiring.test.mjs runs 16 tests, 16 pass 0 fail.
- [x] 1.2 A run carrying a tool call clears the suspect - the wiring tracks the run's tool calls and clears the suspect at the settle, naming the clearing in the journal. Red first: the new wiring test feeds the chain and a tool call and stands no restart.
  Measured 2026-12-15: The wiring tracks the run's tool calls in the message_update handler and clears the suspect at the settle with the journal line "the run's tool call cleared the chain suspect". Red first: the test "a run carrying a tool call clears the chain suspect" was red (the old wiring cut the chain and delivered a restart), and is green after: bun test over the wiring file runs 16 pass 0 fail.
- [x] 1.3 The settle without a tool call stands the stall verdict - the restart path travels it: budget, words demanding an answer or an exit, the thinking off and its restore at the answer run's settle; the spent budget tells once and cuts nothing. Red first: the wiring test stands the stall's restart and the spent telling.
  Measured 2026-12-15: The settle without a tool call stands the stall verdict: the restart path travels it with the stall words naming the chain and the missing tool call, the thinking off at the verdict and its restore at the answer run's settle; the spent budget tells once and cuts nothing. Red first: "a settle without a tool call stands the stall verdict" and "the stall verdicts count against the restart budget" - the first was red on the old words, both green after: 16 pass 0 fail in the wiring file.
- [x] 1.4 The gate answers over the whole unit - the suite and the type check, and the readings are read rather than assumed.
  Measured 2026-12-15: The gate over the whole unit: bun test --timeout 30000 --path-ignore-patterns 'scratch/**' runs 756 tests, 756 pass 0 fail across 116 files; tsc --noEmit exits 0.

## The measurement

- [x] 2.1 The scratch script runs the scan and the verdict over the red sample and the control transcripts, and its numbers stand in this row.
  Measured 2026-12-15: bun scratch/chain-verdict-measure.mjs over the red sample and three control transcripts: the red sample (scratch/missed-loop.txt) answers loop=true, 254 sentences, uniqueShare 0.62, and over one run with no tool call the verdict stands STALL; control session 2026-12-15T02-30-23 (84 runs): chainFired 15, cleared 8, stall 7 - the 8 tool-carrying runs are the measured false cuts of 12:03-12:25 UTC, and the 7 stalls are the runs the reader named as stalled; the current session and the 2026-12-14T18-54 session fire nothing.

## Workflow follow-up

- Sync the delta into openspec/specs/thought-loop-guard/spec.md and archive the change after its rows are closed.
- Verify the archived result: the change stands under openspec/changes/archive/ and its spec carries the modified requirements.
