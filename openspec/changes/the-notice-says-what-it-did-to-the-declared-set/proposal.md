# the-notice-says-what-it-did-to-the-declared-set

## Why

The mode notice states what it did to the session's declared tools. Measured 2026-11-26 over every mode notice this machine's session transcripts carry (`measure/mode-notice-sentences.mjs`, 94 notices): 46 say the finding call `was withdrawn from this session's declared tools` and 46 say it `is still declared: this harness answers no call to change the declared set`. The two shapes carry the *same* surface counts - the last six notices read `registered 14, declared to the model 2, hidden 12` whether the withdrawal reported success or not - so the message asserts an outcome its own numbers cannot distinguish, and a reader cannot tell a refused call from a call that had nothing to withdraw.

Two of the machine's own code paths end in the second sentence without meaning the same thing: the harness answering no call to change the declared set, and the declared set already lacking the tool so the withdrawal never ran. The second case is described as the first.

## What Changes

- The finding-call sentence names the state it measured, in one of three shapes: the call was declared and taken out; it was declared and the harness refused the change; it was not declared at all.
- The surface counts the same message prints are read after any change to the declared set, so the numbers in the message can show the outcome the sentence claims.
- A guard refuses a message whose sentence and counts disagree - a claim of withdrawal alongside a declared set that still carries the call, and a claim that the call is still declared alongside a set that never held it.
- Whether the withdrawal takes effect at all in the mode the bridge starts pi with (`--mode rpc`, `pibot/internal/agent/pi/client.go`) is settled by a probe run in that mode, not by the sentence the notice happens to print.

## Capabilities

### Modified Capabilities

- `tool-surface-discovery`: the requirement about the withdrawn finding call states the outcome the message can show, and the message's counts are read after the change to the declared set.

### New Capabilities

None.

## Impact

- `units/workbench/index.ts`: `withdrawModelSideFindingCall`, `modeNoticeText`, the order of the surface reading against the withdrawal.
- `units/workbench/codemode-mode-notice.test.mjs` and `units/workbench/mode-notice-catalog.test.mjs`: the guard that ties the sentence to the counts.
- `measure/`: a reading over the machine's own notices, so the claim about 46 and 46 is re-takeable.
- No tool's arguments or behaviour change; the text a run is told about its own tools becomes checkable.