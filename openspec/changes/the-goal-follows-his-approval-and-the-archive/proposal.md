## Why

The work record arms nothing by itself. Measured 2026-11-30: a goal stands only where a run wrote it with `openspec_work goal`; the one automatic goal write the extension makes (`readers_word`, `units/workbench/index.ts:1349` through `units/workbench/openspec-core.js:1209`) lifts a rest an agent set for itself, and the archive moves `work.json` with the goal still held — `openspec/changes/archive/2026-11-30-no-analysis-is-offered-to-a-run-unasked/work.json` carries `goal.state "active"`, `set_by "agent"`, `set_at "2026-11-30T12:59:42Z"` after its archive. The reader's word of 2026-11-30: a goal is armed after he approves the change's propose stage, and it is cleared by the archive.

## What Changes

- A change's record carries his approval of its stages: explore approved, then propose worked, then propose approved. A stage is not worked before the stage before it carries his word.
- His approval of the propose stage arms the change's goal `active` in the same act that takes the approval, with his hand named and the moment to the second.
- The archive clears the goal it moves: the moved record holds no goal of its own, the state it held stands in the cleared trail, and the machine's log names the change whose goal the archive cleared.
- A run that asks for a stage the record has not been approved to work is refused, naming the stage whose word is missing and the call that carries his word.
- No goal state is armed by an agent's own judgement at a boundary: the `goal` write keeps its four states and the arming by approval is a separate act.

## Capabilities

### New Capabilities

None. The work belongs to a capability the project already holds.

### Modified Capabilities

- `work-goal-lifecycle`: the record gains the approval that arms a goal and the archive that clears one, beside the two requirements it already carries about whose hand a goal reason names and whose word lifts a rest.

## Impact

- `units/workbench/openspec-core.js`: the record's write kinds gain an approval entry and a clearing that the archive calls; `GOAL_STATES` keeps its four states.
- `units/workbench/index.ts`: the archive door (`openspec_change` action archive) and the door that takes his approval.
- `skills/openspec-pipeline/SKILL.md`: the stage order and what arms the goal are written where the file states the pipeline's steps today.
- Tests under `units/workbench/` and the standing measure over the machine's own runs.