# Proposal

## Why

The session-harness analysis of 2026-11-30 read this session's own record (`~/.pi/agent/sessions/--<masked-session-dir>--/2026-11-27T16-47-12-057Z_01a21de7-5eb9-72f1-b007-ba9d43130088.jsonl`) with the standing readings, and three shapes of failure came out of the same place - the doors a run calls and the way they answer:

- **A door answered for ground it never opened.** The recording door took a store named as a directory path, reported rows closed, notes recorded and statuses counted, and wrote nothing: the change it named exists in no store, and the store's own CLI answers `not found`. A run that believes that answer keeps building on a record that is not there, and the loss surfaces only when something else reads the disk.
- **A door committed part of a call and refused the rest.** `units/self-review/review.mjs` over the window 2026-11-30 counted 26 half-applied edits and 18 edits without a read against 3778 script calls; `measure/wrapper-call-scan.py` over the record counts 723 calls to the edit door with 131 inside scripts that died and 20 deaths classified "edit changed nothing". Each sighting costs a re-read of a file just half changed plus another call.
- **The waiting sits in a tail nobody bounded.** `measure/tool-wall-time.mjs`: 19310s waited inside 3779 calls, 33 calls over 60s carrying 10723s of it, the longest call 1771s, two calls never answered. `measure/wrapper-call-scan.py`: "the tail holds 59% of what the run waited inside tools", "longest call: 1771.2s (10% of the wrapper wall time)". The machine already bounds a shell step that names no stop time; the run is never told that bound or what a stopped call answers as, so it plans no step around it.

This change merges three proposals the analysis wrote on 2026-11-30 - the recording door, the edit door, and the unbounded wait - into one change and works them together; the three separate change directories were removed.

## What Changes

- The recording door resolves the store it is given before it reads or writes anything. An argument that names a path rather than a registered store is refused, naming the stores it knows, and nothing is created. An answer about a row, a note or a status is taken from the files of the named store and names the store it read.
- An edit call is checked whole before any of its edits is committed: a missing, ambiguous or overlapping anchor changes nothing and the refusal names the anchor and the read that would have prevented it.
- The bound the machine gives a step, and the answer a step that reached it receives, are named to the run in the catalog line and the run-start message it is handed.

## Capabilities

### New Capabilities

No new capability: everything this change holds lands in two capabilities the store already carries.

### Modified Capabilities

- `openspec-workflow-access`: the repository argument of the recording door is resolved against the stores the machine registers before any read or write, and an answer quotes the store it read.
- `machine-script-execution`: a writing call is applied completely or not at all, and the bound a step carries is named where the step is planned.

## Impact

- `units/workbench/openspec-core.js` and the tool surface that calls it; the writing-door guard beside the existing shell-call and source-search guards; the codemode-mode notice and the catalog line the run is handed.
- Numbers to re-measure after this change: the family counts "a half-applied edit" and "an edit without a read" from `units/self-review/review.mjs` (26 and 18 today), and the over-60s band and its share of waited time from `measure/tool-wall-time.mjs` (33 calls, 10723s of 19310s today).
- Not in this change: the whole-or-nothing behaviour of the edit tool itself belongs to `pi-lens`, an installed package this repository does not own; what this change installs is the guard that refuses the call before it reaches that tool. The 35163 scratch roots left under /tmp by this repository's own tests and tools are a separate finding and stay named, not worked.
