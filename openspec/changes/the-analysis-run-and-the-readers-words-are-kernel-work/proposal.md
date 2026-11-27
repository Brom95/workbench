# The analysis run and the reader's words are kernel work

## Why

The session analysis and the capture of the reader's own instructions were carried by standing rules: text every run is greeted with, and a run could ignore it. The reader's word on 2026-12-03 was that both are components of self-improvement and belong in the workbench core instead, with the only choice left to him being whether an analysis runs. The rules file was cut to a plain list without them, so today nothing in the kernel makes the offer at all: a change can be archived and no analysis is ever proposed, and a comment the reader makes about how the agent should behave reaches `~/.pi/agent/RULES.md` only because a run happens to remember to write it.

## What Changes

- The kernel notices a change being archived and puts the analysis offer into the session itself, naming what the analysis would read and what it may change; the analysis runs only when the reader says so.
- The kernel captures a comment the reader makes about how the agent or the machine should behave and writes it into `~/.pi/agent/RULES.md` in the same run, so the watched file carries it and the running request is rewritten with it.
- The standing rules stop carrying either obligation; they stay a plain list of behaviour rules.

## Capabilities

- `agent-tool-review`: the analysis offer becomes a kernel obligation with the reader's choice as its only gate.

## Impact

- `units/workbench/index.ts` and `units/workbench/kernel.js`: the archive event and the reader-comment capture are wired into the extension.
- New guard test `units/workbench/archive-offers-analysis.test.mjs`, and `units/workbench/reader-rule-write.test.mjs` extended to the one rules file.
- `units/workbench/standing-voice.test.mjs` keeps the policy list honest about what left the standing rules.
