# Proposal

## Why

The session-harness analysis over this session's own record (`~/.pi/agent/sessions/--<masked-session-dir>--/2026-11-27T16-47-12-057Z_01a21de7-5eb9-72f1-b007-ba9d43130088.jsonl`, read 2026-11-30) counted the writing door's failures with `units/self-review/review.mjs` over the window 2026-11-30, 3778 script calls: **a half-applied edit - 26 times** and **an edit without a read - 18 times**. `measure/wrapper-call-scan.py` over the whole record gives the same shape from the other side: 723 calls to the edit door, 131 of them inside a script that died, and 20 deaths classified as "edit changed nothing". 241 of 3788 wrapper scripts died (6.4%).

The half-applied case is what makes the run expensive rather than merely untidy. When one anchor in a multi-edit call is ambiguous or has drifted, the door commits the edits it liked and refuses the rest, and the run has to re-read the file it just half-changed before it can try again. Every sighting of the family paid that extra read and an extra call; 26 of them in one day.

## What Changes

- An edit call is checked whole before any of its edits are committed: if one anchor is not unique, is missing, or overlaps another edit in the same call, nothing in the file changes and the answer names the anchor that failed and the file it must be read from first.
- A call whose target file the run has not read is refused in the same shape, naming the read to make rather than describing the rule.
- Tests stand beside the gate: a planted file with one good anchor and one ambiguous anchor shows the file unchanged and an answer naming the bad anchor; a planted file with all anchors good shows the whole call applied.

## Capabilities

### New Capabilities

- `writing-door-atomicity`: a multi-edit call changes the file completely or not at all, and a refusal names the anchor and the read that would have prevented it.

### Modified Capabilities

- none

## Impact

- The gate belongs where the writing call is answered - the workbench extension's writing-door guard, beside its existing read-before-write and source-search guards, with its tests in the same unit.
- The number this change is meant to move: the two family counts above, re-measured by `units/self-review/review.mjs` over the next window over the machine's session records. Today they read 26 and 18 against 723 edit calls in the record.
- No task rows are written here: the row this finding would deserve is a recommendation the reader names.
