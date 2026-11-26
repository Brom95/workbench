# Proposal

## Why

The reader's list of 2026-11-23 (item F1) asked for a job a run starts and does not wait for: start it, keep working,
be told when it lands, several at once under a CPU and memory budget. Nothing in this repository keeps work alive
across a turn today - QuickJS gives Promise.allSettled and Promise.race over the tool-call promises inside one
script, which is what a run already uses, and nothing at all between scripts.
Before building anything the same item names the measurement: how much wall time a run actually spends waiting
inside tool calls. measure/session-scan.mjs counts shell work and door calls per session and counts no duration per
call, so the number did not exist. It exists now: measure/tool-wall-time.mjs, over this machine's own session store,
48 sessions since 2026-11-18, 14679 tool calls, 39.9% of their wall time spent waiting inside a call, median wait
1.14s, 95th percentile 39.58s, and a long band of 449 calls over a minute that carries 79.3% of the waited time -
448 of them codemode calls.

## What Changes

- A standing measure answers, per session over the machine's own session store: wall time spent inside a tool call,
  the longest call, the share of a run's wall time that is waiting, and the calls counted by band with the tool that
  asks the long ones.
- The measurement answered, so the item stops at the prose it named: the win it hoped for is parallelism inside one
  script, which the script form already gives - 86.9% of the calls in the window answer within ten seconds, and
  batching them into one script is what a run does today. No task door is built, because the long band is not the
  kind of work a door could have backgrounded: it is 449 spans of one tool, and the measure cannot tell a span that
  computed for hours from one whose answer landed after a restart or a wait for the reader (the one
  `ask_user_question` call in that band waited 318.27s for a person).

## Capabilities

### New Capabilities

- None. The task door this proposal opened conditionally - a job that outlives the turn that started it - was
  conditional on the measurement asking for it; the number
  (row 2.1) did not ask for one, so no capability is claimed here and no extension unit is built.

### Modified Capabilities

- `agent-tool-review`: the measure the decision rests on is a standing measurement of this repository, so its
  numbers, its window and the command that re-takes them are named where the next review can re-run them.

## Impact

- `measure/tool-wall-time.mjs` beside `measure/session-scan.mjs`, with `measure/tool-wall-time.test.mjs` beside it.
- No extension unit. The decision and the caveat about what the long band cannot distinguish are written in this
  change's design.md, where the next tool review reads them.
