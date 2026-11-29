## Why

Two readings of the same session record, one pass each, 2026-11-29:

- The first: 181 of 2637 calls came back failing (6.9%). Time went to shell calls made from scripts: 2019 of them carrying 10360 of the 16055 seconds the session waited inside tools. One unbounded foreground call hung for 1771 seconds.
- The second, taken over the same file after more work: 218 of 2720 calls failed (8.0%), and 10609 of the 16158 waited seconds sat in 32 calls over a minute. The failure rate moved the wrong way while nothing in the machine was counting it.

Exploring before writing rows found that the counting is already partly built, which this proposal said wrongly when it was opened. `measure/wrapper-call-scan.py` reads a session record and prints the calls the model made, the calls read out of the scripts it handed the code tool, the scripts that died and the error each died on (187 of 2742, 6.8%, on the record above), total wrapper wall time, and the ten scripts that held the run longest. `measure/session-scan.mjs` counts wasted moves and calls sent back for another attempt. What is missing is not the count but three things beside it: the deaths sorted into fixed class names instead of a list of individual messages, the seconds held by calls over a bound named beside the total, and a window of days rather than one file.

## What Changes

- `measure/wrapper-call-scan.py` sorts the scripts that died into a fixed set of classes - the script that did not parse, the script that ran and faulted, the argument a tool refused, the call cancelled or cut by its bound, the edit that changed nothing - and prints one number per class beside the count of calls.
- The same reading prints the seconds held by calls over one minute, the longest single call, and the share they take of the total waited, so a step that should have been bounded is one number rather than a day lost.
- The measure answers over a window of days as well as over one session file, so the same figures can be compared before and after a change.
- No new tool is added to the session: the run reaches the measure through the code tool, and the same command is re-runnable from this repository. Queued work - rows below are the whole of it.

## Capabilities

### Modified Capabilities

- `run-behaviour-measure` - the measure surface answers how a run's calls failed, in named classes, and names the share of waiting held by the longest calls.

## Impact

- `measure/wrapper-call-scan.py` and a test beside it; `measure/session-scan.mjs` is left as it stands.
- No change to the tool surface, so no per-request cost.
- The figures this change is meant to move are the ones it prints: the failure share (6.9% then 8.0% on one record) and the tail share of waited time (10609 of 16158 seconds).