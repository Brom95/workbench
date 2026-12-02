# Design

## Context

See proposal.md - Why. Two routes carry a changed rules text into a running session today, and the reader's word
keeps one of them. The reading route: `rulesReadingOf` (`units/workbench/kernel.js`) holds one reading per rules
file keyed on the file's stamp and re-reads when the stamp moves, `markedRulesBlock` and `markedMachineRulesBlock`
compose a marked block from that reading, `payloadWithRules` replaces a block that already stands in the request,
the run-start handlers rewrite the prompt sections, the compaction summary carries the block, and
`cache_warming_decision` answers so an out-of-date prompt is not kept warm. The message route: the
`agent_before_settle` handler in `units/workbench/index.ts` writes one `custom_message` of type
`workbench-rules-changed`, built by `rulesMovedNotice` in `units/workbench/kernel.js`.

Measured 2026-12-01 over 2026-11-25 00:00 - 2026-12-02 00:00 with `journalctl --user --grep`: 1 627 request-rewrite
lines, 44 settle-boundary notice lines, 21 `rules write:` marks. Beyond the checkout, `web_search` answered that a
change to any cached prefix invalidates the provider's prompt cache completely (tokonomics.ca) - the correctness
the existing requirement already chooses over a warm cache - and that Claude Code reads its `CLAUDE.md` at session
start; two further queries returned unrelated pages and one returned nothing.

## Goals / Non-Goals

- Goals: no message about a rules change reaches a running session; a changed rules text - the reader's or the
  machine's - is met by the next composition of the standing text and the system prompt; the guards that pinned
  the notice go with it.
- Non-Goals: no watch is brought back; the rules files themselves are not touched; the standing reading that
  follows a moved rule into the request a run sends is not weakened; nothing is added to the standing text.

## Decisions

1. **The rebuild is the route, not a message.** The moved text arrives as part of the standing text the run is
   met with and carried in its requests. Alternative rejected: a short notice without listing the rules - any
   message about the change is the notification he withdrew. Alternative rejected: a silent file watch that
   rebuilds without telling - the watch was cancelled on 2026-12-01 by row 2.4 of
   `change-artifacts-are-written-by-the-tools-that-own-them`, and pi forbids opening a watcher from the factory.
2. **The next composition is the moment a change is met.** `rulesReadingOf` re-reads on a stamp change, so the
   next composed prompt, the next request and the next compaction summary carry the new text. Alternative
   rejected: waiting for a notification to drop the held reading first - that is the removed route.
3. **The request-path guard stays.** It replaces a stale block rather than adding a copy. Alternative rejected:
   composing only at a run's start - the journal of 2026-12-01 quoted in
   `units/workbench/rules-block-paid-once.test.mjs` measured 102 lines in one hour of one run paying for the
   rules text twice in the same request, which is what the in-place replacement prevents.
4. **The moved-rule comparison survives, the notice does not.** `changedRuleNumbers`, `movedRulesOf` and
   `movedRuleLines` stay: the request-path journal line names what moved and whether it stands in the request.
   `rulesMovedNotice`, the settle handler and the `workbench-rules-changed` branch of
   `measure/rules-resend-payments.mjs` are removed as code that would do nothing.
5. **The spec text changes with the code.** The requirement that hands a moved rule to a session as its own
   message and the requirement about how that notice names gone and standing text are removed; a requirement
   states the rebuilt-standing-text route for both rules texts, and the named-moments requirement is restated
   without the watch.

## Risks / Trade-offs

- [A rules change made mid-run is met at the next composition, not at the moment it happens] - accepted: the
  watch that could have noticed it sooner is the oversight the reader cancelled, and the guard before every model
  call replaces a block that no longer matches the held reading.
- [A run loses its way to know that its own rule write landed] - mitigated: `openspec_write` action `rule` answers
  with what it wrote and where, and the journal keeps the `rules write:` line; the run is not told, and does not
  need to be told, because the text it sends next carries the rule.
- [The standing reading of a moved rule's path loses its trigger] - mitigated: it is driven by a planted rules
  file in a scratch agent home and by the request it follows, not by a session notice.
