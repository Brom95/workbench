# Proposal

## Why

The standing rule says every message to the reader is drafted twice and both texts are written down in the machine's scratch draft home. In the run of 2026-11-30 the reader had to point out that the drafting had stopped: "Ты перестал писать черновики и не заметил это!"

The scratch file `/dev/shm/pi-drafts/2026-11-30.md` holds the record: nine draft, rewrite and final blocks covering the run's earlier answers, and nothing at all after the block named "SECOND ANALYSIS FINAL SENT". The next answer sent to the reader - the explanation of how the extension is reinstalled - left no draft and no rewrite there. The run did not notice, and nothing in the harness tells it: the session-harness-analysis skill names the draft files as the trace that answers this rule and says the trace is produced and unwired, and `measure/rules-length-budget.mjs` reports which rules a check in the repository answers without ever looking at the draft home.

A rule paid in every request whose observance nobody reports is a rule a run can break silently for hours.

## What Changes

- The standing reading the operator runs answers, for the window it reports, how many answers the run sent the reader and how many draft-and-rewrite pairs the scratch draft home holds for them, and names the rule when the pairs fall short of the answers.
- The reading that carries it is the one the analysis already names as unwired: draft files read beside the session record. The finding does not invent a new measure; it wires the trace the skill already points at.
- The number this change is meant to move is a count of answers sent without a pair standing in the draft home - today it is at least one, and it was found by the reader rather than by the machine.

## Capabilities

### New Capabilities

No new capability: the change lands in a capability the store already carries.

### Modified Capabilities

- `run-behaviour-measure`: the standing reading reports the drafting trace beside the record it reads, so a run that stopped drafting is told.

## Impact

- The standing readings under `measure/` in the workbench store and the analysis reading that already names this trace; the rule itself stands in `~/.pi/agent/RULES.md` and is not changed here.
- No task rows are written: this stands as queued work, and the row it would deserve is a recommendation the reader names.
