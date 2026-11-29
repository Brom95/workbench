## Why

This session's own record was read (22 MB of session history, 2637 tool calls) and counted in one pass:

- 181 of 2637 calls came back as failures - 6.9%. By class: 144 runtime faults in the script the run wrote for the tool, 34 cases where the script did not parse at all, 3 others.
- Time went mostly to shell calls made from scripts: 2019 of them carrying 10360 of the 16055 seconds the session waited inside tools. Reads were cheap (778 calls, 82 seconds).
- One foreground call that should have been bounded hung for 1771 seconds. Measured against the same day: 885 calls carrying 3685 seconds total, so that single call is 48% of a day's waiting.
- The same scan written twice: a name scan over the bridge's 543 Go files took 235 seconds written as a file-by-file search and 0.23 seconds written as one pass over the text - a thousandfold difference for the same answer.

Nothing in the machine today counts these classes. `measure/tool-wall-time.mjs` counts waiting and `measure/tool-call-friction.mjs` counts refusals and discovery calls; neither names the failure class of a call, so a run learns its own error rate only when a reader complains about it - as he did on 2026-11-29.

Re-measured the same way on 2026-11-29 over the live record of the session that wrote this proposal (`~/.pi/agent/sessions/--<masked-session-dir>--/2026-11-27T16-47-12-057Z_01a21de7-5eb9-72f1-b007-ba9d43130088.jsonl`, one pass): 218 of 2720 calls came back failing (8.0%); 10609 of the 16158 seconds waited inside calls sit in 32 calls that ran over a minute, the longest again 1771 seconds; median call 0.4 seconds, p95 9.1 seconds. The classes the measure must name are already visible in that record: edit target not found (13), edit without a read (14), partial edit apply (4), tool argument refused (17), tool name or action unknown (15), answer truncated (15), script aborted (4), script did not parse (1). The failure rate moved the wrong way between the two readings of the same session, which is the case for building the instrument before more speed work is proposed.

## What Changes

- A standing measure counts, per session and per day, the calls that came back failing and sorts them by class: the script that did not parse, the script that ran and faulted, the argument the tool refused, the call cancelled or timed out, the edit that changed nothing. It reads the session store bounded, and its answer is a number per class beside the number of calls.
- The measure prints the longest foreground call of the window beside the total waited, so a step that should have been background work is visible as one number rather than as a day lost.
- Nothing is deleted and no behaviour of a run changes here: this is the instrument the speed work is measured with. Queued work - a proposal and no rows yet.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `run-behaviour-measure` - the measure surface answers how a run's calls failed, not only how long they waited and how often an argument was refused.

## Impact

- `measure/`: one new measure with its test.
- The rules already moved on 2026-11-29 carry the rest of this: a case that takes minutes is a defect in the case, and a foreground step carries a bound to stop at.