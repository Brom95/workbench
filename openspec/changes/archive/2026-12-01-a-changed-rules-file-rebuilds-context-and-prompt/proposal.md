# Proposal: A changed rules file rebuilds context and system prompt

## Why

The reader's word of 2026-12-01: «изменение файла правил (пользовательских или машинных) не должно уведомлять
агента, но должно пересобрать контекст и системный промпт». The machine already does the second half and pays for
it with the first. `journalctl --user` over the window 2026-11-25 00:00 - 2026-12-02 00:00 counts 1 627 lines of
`the request this run is sending was rewritten with the live rules text` - the rebuild path is live - beside 44
lines of `rules watch: the settle boundary carries N moved rule(s) as their own text`: 44 times a running session
was handed a message about its rules, from 21 `rules write:` marks. The message is the half he withdraws; the
rebuild is the half he keeps as the only route a moved rule takes.

## What Changes

- The settle-boundary notice is removed: no `custom_message` of type `workbench-rules-changed` is written into a
  running session, and no requirement asks for one. A moved rule reaches a run through the standing text alone -
  the system prompt composed at a run's start, the marked rules block carried in every request, and the summary
  that carries the block through a compaction.
- The rebuild duty is stated for both rules texts and for the moment that carries it: a rules file changed by
  other hands is met at the next composition, which is how it already works - `rulesReadingOf` re-reads when the
  file's stamp moves - since row 2.4 of `change-artifacts-are-written-by-the-tools-that-own-them` removed the
  watch that used to notice a move mid-session.
- The rule-write duty keeps its rewrite half and loses its tell: a rule written by `openspec_write` action `rule`
  stands in the rules file, is rewritten into the request about to leave, and the agent is given no message about it.
- The bookkeeping a notice needed is cut with it: `rulesMovedNotice` in `units/workbench/kernel.js`, the
  `agent_before_settle` handler that wrote the notice in `units/workbench/index.ts`, and the
  `workbench-rules-changed` branch of `measure/rules-resend-payments.mjs`. The moved-rule comparison stays: it is
  what the request-path journal names and what the standing reading of a moved rule's path reads.

## Capabilities

### Modified Capabilities

- `rules-reach-a-running-session`: `A rule that moved while a session runs is handed to that session as its own
  text` is removed and replaced by a requirement about the rebuilt standing text; `The notice for a text-level
  move names which moved text left and which stands` is removed with the notice; `The rules block is checked at
  the named moments, not only at the start` restates its moments without a file watch.
- `agent-tool-review`: `A comment about how the agent should behave reaches the one rules file in the same run` -
  its scenario stops telling the agent which rules moved.

### New Capabilities

- None. The work belongs to `rules-reach-a-running-session`, which already owns how the standing rules reach a
  session that is running.

## Impact

- `units/workbench/index.ts` (the `agent_before_settle` notice handler and the work-state fields it drained),
  `units/workbench/kernel.js` (`rulesMovedNotice`), `measure/rules-resend-payments.mjs` (one event kind), and the
  tests beside them: `units/workbench/rules-move-notice.test.mjs` and the part of
  `units/workbench/workbench.wiring.test.mjs` that counts the notice's boundary.
- The reader's rules file and the machine's rules file are not touched: only the machine's own paths change.
- Cost: one message per rules move stops being written into a session. Nothing is added to the standing text.
