## Why

The reader's word of 2026-11-29 is that a rule must enter the context immediately, not wait for a restart. What the machine does today is two things at once, and only one of them reads as a wait: the extension rewrites the standing-rules part of the request the running agent is about to send, and it also sends the run a message that names which rules moved and tells the run to re-read the rules file. A run that is told to go and fetch a rule behaves as if the rule had not arrived.

## What Changes

- The notice a moved rule sends carries the moved rule as it now stands - its whole entry - rather than naming it and pointing at the file.
- The rewrite of the standing-rules part of the request stays as it is; it is already what carries the new text into the running session, and this change adds no second route.
- The cost is bounded: only the entries that moved are carried, named by the same numbers the guard uses, in the order their numbers stand.

## Capabilities

### New Capabilities

- `rules-reach-a-running-session`: what a session already running is handed when the standing rules move, in what shape, and what it is never told to go and fetch.

## Impact

- `units/workbench/index.ts` - the `agent_before_settle` notice (the `workbench-rules-changed` custom message) beside the payload rewrite.
- `units/workbench/kernel.js` - the reading of the live text and the changed-entry comparison the notice is built from.
- `units/workbench/rules-watched-not-re-read.test.mjs` - the guards that name today's behaviour.