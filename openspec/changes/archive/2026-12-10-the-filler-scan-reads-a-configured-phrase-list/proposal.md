# Proposal

## Why

The filler scan the thought-loop guard gained on 2026-12-10 (commit `c1c11c5`) false-fires on legitimate thinking: its regex counts any phrase of the "let me ..." family, and the model's ordinary narration reaches three occurrences in every long block. The workbench journal of 2026-12-10 (`~/.pi/agent/journal/workbench-2026-12-10.log`, grep `thought-loop-cut`) holds 29 cuts; every one is a filler hit on a 6-22 character phrase, and the journals of every earlier day hold none. Each false fire cuts the generation, restarts it, cuts again and spends the restart budget, so the reader receives up to three error-shaped notices for one message of his own.

## What Changes

- The filler scan stops carrying its hardcoded "let me" regex family. It reads a phrase list the reader configures: `WORKBENCH_THOUGHT_LOOP_FILLER_PHRASES`, a comma-separated list of exact phrases, counted case-insensitively per block.
- The allowed count in one block becomes a setting beside it: `WORKBENCH_THOUGHT_LOOP_FILLER_REPEATS`, defaulting to the bound the scan already carries (3).
- The default phrase list is "let me do that" - the phrase the reader's word of 2026-12-10 named. This default is an assumption recorded here for review. A configured empty list stands the scan down.
- The cut, the restart words and the per-turn budget of the guard stand untouched.

## Capabilities

### Modified Capabilities

- `thought-loop-guard`: the stall watch gains a requirement - the repeated-opener scan stands over a configured phrase list and a configured allowed count per block, not over a hardcoded regex family. The scan shipped on 2026-12-10 without a spec line; this change gives it one and states the false-positive bound with it.

## Impact

- `units/workbench/thought-loop-guard.js` (`inspectThoughtFiller` and the options `createThoughtLoopGuard` takes), `units/workbench/thought-loop-guard.test.mjs`.
- `units/workbench/index.ts` (the two settings in `defaultDeps`, the options handed to the guard at its construction).
- No transport, no bridge and no pibot-side code is touched.
