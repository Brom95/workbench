# Proposal

## Why

The runtime answers a call that arrives while another cell runs with a refusal - "Another Node REPL cell is already
executing. Wait for the current cell to finish before invoking codemode again." (node-repl.ts). The serialization
itself is intrinsic - one REPL, one evaluation at a time - but the answer is not: the model that sends two codemode
calls in one message loses the second to the refusal, measured 2026-12-18 in the reader's live session, where the
run's own first pass of the day met it. The state is shared between the cells of a session; the refusal breaks that
sharing at the one moment the model naturally reaches for it - two calls of one turn. The reader's ruling of
2026-12-18 («давай очередь»): the limits stand on each call, and the shared state stands unbroken - a call that
arrives while another runs waits for it and runs in the same REPL.

## What Changes

- NodeReplRuntime.execute chains the session's cells: a call that arrives while another cell is active joins a
  FIFO queue and starts in the same REPL when the active cell settles, seeing the state that call left. The busy
  refusal leaves the runtime.
- Each call's timeout bounds its own execution and not the wait before it: the clock starts when the call starts,
  so a queued call is never cut for the wait.
- close() leaves a waiting call the closed-runtime error through the runtime's own closed reading.
- The standing text's repl variant gains one sentence: the calls of one turn run one after the other in the same
  REPL. The built-in variant stays byte-identical.

## Capabilities

- **Modified capability: `repl-door`** - the new requirement "The door answers a second call by waiting for the
  first" says the waiting, the shared state and the per-call timeout's reach.

## Impact

- units/workbench/repl/node-repl.ts (the queue and the refusal's removal), units/workbench/standing-prompt.js (the
  repl variant's one sentence), docs/tools.md (one clause).
- A new runtime-level test drives two parallel calls through the real child: the second waits, sees the first's
  state, and neither answer carries the refusal. The text test holds the sentence in the repl variant and its
  absence in the built-in one.
- openspec/specs/repl-door/spec.md. No installer change and no new setting: the queue is the runtime's own.