# Proposal

## Why

The writing tool refuses a row asked of a change that holds no tasks.md yet. Its answer prints the path it looked at and tells the run to write the checklist first. The run that hits it has usually just written the proposal and reaches for its first row, and the refusal costs a call to write a skeleton, a call to retry the row, and - when the rows are asked in one script - one refused call per row.

Measured 2026-11-27 in this machine's own session store, over the run that worked a-blocked-wake-up-asks-again-before-it-names-the-block: one script issued five row calls against that change and all five came back with that refusal, each printing the path it looked at; the earlier half of the same run met the same refusal twice against the-agent-home-rules-file-has-no-source-in-any-repository. The standing instrument (bun run measure/tool-call-friction.mjs --since 2026-11-27) counts 1901 script calls over 4 sessions with 12 argument refusals and 37 discovery calls; the refusals above are refusals the tools answered, not the harness.

The checklist skeleton is not judgement - it is the shape every checklist of this repository already has: a Tasks heading and numbered groups. Writing it is what the row call is already trying to do.

## What Changes

- A row asked of a change this store holds, whose checklist is missing or empty, writes the checklist and the row in the same call, and the answer says it wrote the file.
- A row asked of a name that is no change in the store stays refused, and the refusal says that the change does not exist and names the action that opens one - instead of pointing at a file nobody asked for.
- The group the row lands under comes from the call: a call naming a group gets that heading written with it, a call naming none gets the first group under the row's own title.

## Capabilities

### New Capabilities

None. The behaviour belongs to openspec-workflow-access, which already carries how a row is written.

### Modified Capabilities

- openspec-workflow-access - a new requirement states what a row asked of a change with no checklist does, and what a row asked of a name that is no change is refused for.

## Impact

- units/workbench/index.ts: the row half of the writing tool.
- units/workbench/workbench.wiring.test.mjs: the two cases, written red first.
- No change to the CLI: the tool writes the checklist itself, as it already writes the row.
