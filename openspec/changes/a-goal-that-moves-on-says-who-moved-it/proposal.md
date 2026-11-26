# Proposal

## Why

Measured in the session record of 2026-11-26 (`~/.pi/agent/sessions/--<masked-session-dir>--/
2026-11-26T04-46-23-936Z_01a2162d-18bf-7026-b43a-fcf07a9c8c5b.jsonl`, four goal calls in one run): the agent put the
finished change's goal to `blocked` - reason «6 of 6 rows closed; the archive is the reader's word» - and minutes
later opened an **active** goal on a change it had itself created, reason «the reader asked on 2026-11-26 that
extensions be installed normally and stand apart from pibot», with no `whose`. The record that came out
(`openspec/changes/each-extension-stands-in-its-own-repository/work.json`) reads:

    "goal": { "state": "active", "reason": "the reader asked…", "set_at": "2026-11-26T05:23:42Z", "set_by": "agent" }

The reader's word of the same day: «how did you start working on openspec, and didn't this set a goal? Apparently
it's a bug - also add it.» Two facts the record states wrongly. The reason is written in his voice and the hand it
names is the agent's. And the machine moved onto new work while a change of the same project still held a goal only
he could lift: a change left `blocked` for his archive word is not a brake on the next change, it is a line in a file.

For the record of how it actually started: `openspec_change { action: "new" }` writes no work record and no goal -
measured 2026-11-26 opening this change, `work.json` does not exist after it. The active goal came from one explicit
`openspec_work { action: "goal", state: "active" }` call made by the agent, not from opening a row or a change.

## What Changes

- A goal reason written in the reader's voice is not recorded under a hand the record names `agent` without the door
  saying the mismatch and asking which hand it is.
- Activating a goal in a project that holds a goal only the reader can lift - a rest whose reason names his word - is
  refused, naming the change and the call that lifts it.

## Capabilities

### New Capabilities

- `work-goal-lifecycle`: what a change's goal owes the reader - who named it, and what may not start beneath it.

### Modified Capabilities

None.

## Impact

- units/workbench/index.ts (the goal branch of `openspec_work`, the rest-clearing), units/workbench/openspec-core.js
  (the goal write in `renderWork`).
- The openspec-pipeline skill's section on the goal and the archive word.
- No new file: a change's `work.json` keeps its shape, the door's answer gains the question it now asks.