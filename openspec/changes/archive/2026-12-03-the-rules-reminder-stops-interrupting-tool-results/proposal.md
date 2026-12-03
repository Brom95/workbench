# Proposal

## Why

The duty to check the step against the rulebook already reaches the run where its rules reach it. In this session's own standing text the line «Check this rulebook against the step you are about to take, before you take it.» stands as the closing line of the rules area, after the machine rules bullets and before the closing mark; `tail -3 ~/.pi/agent/MACHINE_RULES.md` answers that the file itself ends at the last skill-route line, so that line is composed by the workbench (`units/workbench/kernel.js`:375 `RULES_CHECK_SECTION = "rules_check"`, :1647-1654 `sections[RULES_CHECK_SECTION] = RULES_CHECK_LINE`) and travels with every request the run sends (`rules-reach-a-running-session`, requirement «The standing rules stand in every request the run sends»).

Beside that carriage the workbench injects the same sentence twice more. Every sixth tool result gets it as a new last block (`RULES_REMINDER_INTERVAL_CALLS = 6`, kernel.js:1281-1299, wired as its own `tool_result` handler at index.ts:5318-5319). Every reader message gets it as its own last line (kernel.js:1301-1315, wired at index.ts:5363-5367). Over the busiest session this machine measured — 591 tool results (openspec/notes/sessions.md) — that is 98 injected blocks, 7 742 characters landing inside the answer of the step the run has just taken, where the run is reading what the step did. The reader's word of 2026-12-03: a reminder must not interrupt a tool result.

## What Changes

- The `tool_result` reminder goes: `rulesStepReminder` and `RULES_REMINDER_INTERVAL_CALLS` leave `kernel.js`, and the registration of that handler leaves `index.ts`.
- The reader-message reminder goes: `rulesUserMessageReminder` leaves `kernel.js`, and the `message_end` handler keeps only the reader-message counting it shares with skill selection (index.ts:5366-5369).
- The duty stands in the standing text alone, as it already does today. No new carriage is written.
- `units/workbench/rules-reminder-recurs.test.mjs` (50 lines, 2 tests, both holding the injected carriage) is deleted with the machinery it held. No test is written for an absence.
- `RULES_REMINDER_LINE` (kernel.js:372) stays: `RULES_CHECK_LINE` (kernel.js:376) is built from it, and that is what the standing text carries.

## Capabilities

### New Capabilities

None. The carriage this change leans on is already specified; nothing here asks for a capability that does not exist.

### Modified Capabilities

- `rules-reach-a-running-session` — the requirement that carries the rules in the standing text states that the duty to check the step against them stands there too, and that no copy of it rides a tool's own answer or the reader's message.

## Impact

Files moved: `units/workbench/kernel.js`, `units/workbench/index.ts`; deleted: `units/workbench/rules-reminder-recurs.test.mjs`. The installed copy at `~/.pi/agent/packages/pi-workbench` is re-installed and checked. No rules text moves and no skill body moves.
