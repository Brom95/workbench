# Design

## Context

The guard lives in five pieces: the pure scan module (units/workbench/thought-loop-guard.js), the scanner worker (units/workbench/thought-loop-scanner.worker.js), the wiring in activate() (units/workbench/index.ts), the three test files, and the capability spec. The reader's word of 2026-12-18 removes it whole; the question is what stands beside it after the cut.

## Decisions

**D1 - The removal is whole, and the tests that held it go with it.** Per the working-with-code discipline: a behaviour removed takes its test with it, and no test is written for the absence. The three guard test files (thought-loop-guard.test.mjs, thought-loop-journal.test.mjs, thought-loop-wiring.test.mjs) are deleted; the removal is closed by the shell-measured deletion, the paths read back as gone, and the full suite answering 0 fail.

**D2 - The unfinished-work tell survives the cut.** The second agent_settled handler (the openspec-settle journal line, the mark of an unannounced end and the workbench-work-not-finished telling of the-goal-asks-an-interruption-reason-before-a-run-ends) is not the guard's and stays. Its counter unfinishedTells stands in the guard block today and its per-user-turn reset stands in the guard's input and session_start handlers, so the removal keeps the declaration and replaces both handlers with minimal ones that reset unfinishedTells alone. No other guard state (loopCut, chainSuspect, runToolCalls, the thinking suspend/restore) is read outside the guard block.

**D3 - activate() stops returning { scanner }.** The only consumers of the return were the guard's own tests; every other caller of activate() drops the answer. The node:worker_threads Worker import leaves with it - the guard's worker was its only use in the unit.

**D4 - The settings leave with the code.** The eleven Deps fields, their env reads in defaultDeps and the WORKBENCH_THOUGHT_LOOP_* names are deleted together; no other unit or document reads them, so no compatibility shim stands.

**D5 - The shipped surface shrinks with the code.** package.json files and install-extension.sh drop the two guard files; the CHANGELOG gains the removal entry under the next version; the capability spec openspec/specs/thought-loop-guard/spec.md is removed by the archive sync of this change, which carries the REMOVED deltas.
