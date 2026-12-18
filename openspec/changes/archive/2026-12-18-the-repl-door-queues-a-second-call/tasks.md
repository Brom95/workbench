# Tasks

## 1. The queue

- [x] 1.1 The runtime chains the session's cells: a second call waits and runs in the same REPL, the refusal leaves, and a runtime-level test drives two parallel calls through the real child
  Measured 2026-12-18: node-repl.ts: the session's FIFO queue chains the cell starts, the busy refusal left; the-repl-runtime-queues-a-second-call.test.mjs passes 2 pass 0 fail (bun test, 2026-12-18) - the second of two parallel calls waits, runs in the same REPL and reads the first's variable.
- [x] 1.2 A call queued when the runtime closes answers the closed-runtime error, held by the same test or a reading of it
  Measured 2026-12-18: the same test's second case: a call queued when the runtime closes answers the closed-runtime error (bun test, 2026-12-18).

## 2. The standing text

- [x] 2.1 The repl variant names the queueing in one sentence; the built-in variant stays byte-identical, and the text test holds both
  Measured 2026-12-18: standing-prompt.js REPL_DOOR_LINES gained the queueing sentence beside the shared-state paragraph; the-repl-door-description-names-the-bounds.test.mjs passes 2 pass 0 fail (bun test, 2026-12-18) - the repl variant names it, the built-in variant carries none.

## 3. The gate

- [x] 3.1 The suite and tsc answer clean with the change in
  Measured 2026-12-18: bun test full suite: 762 pass 0 fail across 125 files; tsc -p tsconfig.json clean (both 2026-12-18).