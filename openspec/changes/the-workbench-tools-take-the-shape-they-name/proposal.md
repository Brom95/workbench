## Why

Read from this session's own record in one pass (`~/.pi/agent/sessions/--<masked-session-dir>--/2026-11-27T16-47-12-057Z_01a21de7-5eb9-72f1-b007-ba9d43130088.jsonl`, 2720 calls): 32 calls ended in a call-shape refusal - 17 with `Validation failed for tool` and 15 with an unknown tool name or action. That is 15% of the 218 failures this session produced, and every one of them bought a whole round trip for a shape the same tool could have accepted or stated once.

The shapes seen in this session, each costing a call:

- `openspec_change` and `openspec_write` take `store`; a call that said `root` was refused and repeated. `root` is the name the same tool uses in its own answer (`root: /media/... - named by store "pi-workbench"`).
- `openspec_write` needs `action`; a call carrying `kind` and `content` - which can only mean an artifact write - was refused for the missing action.
- A specs delta needs `capability`; the refusal arrived after the whole delta text had been carried in the call, and the answer did not list the capability names the store holds.
- `openspec_read` rejected a `change` at the top level and named the nesting it wanted; the nesting was obvious from its own sentence.
- `openspec_work { action: "note" }` needs a row, and the answer that refused it did not say that the change has no rows at all.

Refusing an ambiguous call is right and stays. What is proposed is only this: where the call is unambiguous, the tool takes it, and where it refuses, the refusal carries the shape that would have worked.

## What Changes

- Accept the unambiguous shapes the tools refuse today: `root` as an alias of `store` when it names a store the machine registers; `action: "artifact"` inferred when `kind` and `content` are both present; a `change` given at the top level nested into `args` when the action reads it from there.
- A refusal names the accepted shape in one line: the action list for the tool, the capability names the store holds when a delta lacks one, and - for a note that needs a row - whether the change has rows at all.
- Each of these tools states its actions and the companion arguments an action needs in its own description, so the shape is known before the call rather than discovered by failing.
- Queued work: a proposal and no rows. Nothing is decided about tools outside this repository's own.

## Capabilities

### Modified Capabilities

- `agent-tool-review` - a tool the repository adds to the agent's session accepts an unambiguous call shape and, when it refuses, states the shape it wanted.

## Impact

- `units/workbench/index.ts` (argument handling of the OpenSpec tools) and `units/workbench/openspec-core.js` where the argument checks live.
- Their descriptions, which are paid in every request: the added words are measured with `measure/tool-surface-budget.mjs` before they are kept.
- Tests beside the tools; `units/workbench/workbench.wiring.test.mjs` for the wiring.
- The number this change expects to move: the call-shape refusal family in a session record - 32 in the reading above - measured by the measure that `the-machine-counts-how-its-runs-fail` proposes.