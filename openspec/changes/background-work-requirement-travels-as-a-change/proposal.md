# The background-work promise is corrected by a change, not by editing the record

## Why

`2026-11-28-the-workbench-runs-background-work-and-reports-its-ends` wrote a promise into its delta - a background
script reaches the same tools the run itself reaches, with the same guards - and shipped a narrower thing: the
queued script is handed the shell command, the file read and the file write the queue owns. The mismatch was then
repaired by editing the live capability text and the archived proposal directly. That is not the route this project
has for changing what a capability says: a capability text changes through a change, whose delta is read whole,
whose rows carry evidence, and whose archive syncs the live text. The record under archive was also edited, which
is what this change exists to stop.

## What Changes

- MODIFIED requirement of `background-work`: the whole requirement as it stands live, with the reach of a queued
  script stated as what the queue hands it, and a new scenario for a script that asks for a tool the queue does not
  hand it - the refusal names the tool it was asked for.
- The queue answers a name it does not own instead of handing the script an undefined value and letting it die on a
  type error. Guarded by a test written first, against the commit this change starts from.
- The machine's rules text gains the rule that a record under archive is not edited afterwards and that a live
  capability text is corrected by a change. The character bound the standing-voice case measures moves to the
  figure measured with the rule in the text, naming the number as the rows before it did.

## Capabilities

- **Modified Capabilities**: `background-work` - the requirement quoted above is copied whole and modified.
- **New Capabilities**: none.

## Impact

`units/workbench/background-work.js` (the tool map a queued script is handed), `units/workbench/background-work.test.mjs`,
`units/workbench/standing-voice.test.mjs` (the bound and the figures it names), the machine's rules text at the agent
home, and `openspec/specs/background-work/spec.md` through this change's own archive. Nothing this change commits
writes under `openspec/changes/archive/`.