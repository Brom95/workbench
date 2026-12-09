# Proposal

## Why

The model sometimes falls into a loop inside one generation: it keeps re-emitting the same thought - the same sentence or the same block of characters - instead of converging on an answer, and the run pays tokens, time and the reader's attention for a wall of repeated text. Nothing in the workbench watches the model's own generation for this failure today. The reader asked for a mechanism that detects the looping of the model's thought, cuts the generation and restarts it with words saying the model looped (his word of 2026-12-09). The scope he named: repetition of the thought inside the generated text; repeated identical tool calls stay unguarded.

## What Changes

- A guard in the workbench extension watches the assistant message while it streams (pi's `message_update`) and detects the same text re-emitted contiguously - a trailing exact repetition of one unit.
- On detection the guard cuts the generation (`ctx.abort()`), journals the act, and restarts generation with a message that says the model looped and names what to do instead.
- A retry budget bounds the guard itself: once the restarts of one user turn are spent, the guard stops restarting, tells the reader, and leaves the run to the reader's word.
- The detection stands in a pure module with its own tests, wired in the extension entry beside the existing guards; its bounds stand as settings of the unit.

## Capabilities

### New Capabilities
- `thought-loop-guard`: the workbench's watch over the model's own generation for repeated thought - what counts as a loop, what the cut and the restart do, and the budget that bounds the guard itself.

### Modified Capabilities
None. The journal already requires each act to stand as one line naming it, and the guard adds lines to that record without changing the requirement.

## Impact

- `units/workbench/index.ts`: one new subscription on `message_update` beside the existing guards, and the wiring of the restart at the run boundary.
- New pure module `units/workbench/thought-loop-guard.js` with its tests `units/workbench/thought-loop-guard.test.mjs`.
- The journal gains a line for every cut and restart; no existing requirement changes.
- No new dependency: the guard reads events and calls pi's extension API the extension already loads - `message_update`, the run-end events, `ctx.abort()`, `pi.sendMessage`.
- Prior art checked before adopting: `@capdiem/pi-repetition-guard` and `pi-loop-breaker` (npm) carry the same idea as external packages. This change carries it in the workbench itself, in this repository's own shape, and narrower: text repetition only, per the reader's answer.
