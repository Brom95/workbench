# Proposal

## Why

The reader's word of 2026-12-18: the thought-loop guard is not effective and does not work. The record agrees: the guard false-fired repeatedly on legitimate thinking (29 filler-scan cuts on 2026-12-10, all false; the reader found it too aggressive over the 2026-12-15 journal cuts, and the scan was weakened twice since), while the loops it exists to catch - circling thoughts, chains of short sentences - were met by weaker measures. Meanwhile it carries real cost: a worker thread on every session, eleven environment settings, and a wiring block that aborts the generation, turns the session's thinking off and restarts the run behind the model's back. The guard is removed whole.

## What Changes

- **BREAKING** The thought-loop guard comes out whole: the tail, signature, filler/stall and chain scans, the cut and restart path, the thinking-off turn, the budget and its journal lines, the scanner worker thread, and the eleven WORKBENCH_THOUGHT_LOOP_* settings.
- The pure module (units/workbench/thought-loop-guard.js), the scanner worker (units/workbench/thought-loop-scanner.worker.js) and the three test files that hold them are deleted; the tests that held the removed behaviour go with it, and no test is written for the absence.
- activate() stops building the worker and stops returning { scanner }; the only consumers of that return were the guard's own tests.
- The capability spec openspec/specs/thought-loop-guard/spec.md is removed when this change is archived; the main specs no longer carry the capability.
- package.json and install-extension.sh stop shipping the guard's two files; the CHANGELOG gains the removal entry.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `thought-loop-guard`: every requirement is removed - the capability itself stands removed from the machine.

## Impact

- units/workbench/index.ts: the createThoughtLoopGuard import and the Worker import, the Deps interface fields (thoughtLoopMinUnitChars ... thoughtLoopSignatureMaxUniqueShare) and their env reads in defaultDeps, the scanner construction in activate(), and the guard wiring block (message_start / message_update subscriptions, detection handling, agent_settled cut/stall/restart handling, input and session_start resets).
- Deleted: units/workbench/thought-loop-guard.js, units/workbench/thought-loop-scanner.worker.js, units/workbench/thought-loop-guard.test.mjs, units/workbench/thought-loop-journal.test.mjs, units/workbench/thought-loop-wiring.test.mjs.
- package.json files list and install-extension.sh shipped-file list drop the two guard files.
- The environment stops reading WORKBENCH_THOUGHT_LOOP_MIN_UNIT, _MAX_RESTARTS, _FILLER_PHRASES, _FILLER_REPEATS, _SHORT_CHARS, _CHAIN_MIN, _CHAIN_MAX_RATIO, _SIGNATURE_WINDOW, _SIGNATURE_MIN_REPEATS, _SIGNATURE_MAX_SIMILARITY, _SIGNATURE_MAX_UNIQUE_SHARE; no other unit reads them.
- The gates: bun test answers 0 fail and tsc -p tsconfig.json answers clean after the removal.
