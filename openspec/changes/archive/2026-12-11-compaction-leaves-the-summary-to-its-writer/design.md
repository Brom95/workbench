# Design

## What stands today, measured

- pi's runner emits `session_before_compact` to every handler and keeps the LAST non-null result
  (dist/core/extensions/runner.js, emit); pi-vcc's own code says the same and stamps `details.compactor` on its own
  compactions (src/hooks/before-compact.ts).
- On this machine the workbench's result won every compaction scanned: 69 compaction entries over
  ~/.pi/agent/sessions on 2026-12-11, 68 carrying the workbench stub (one old entry from 2026-12-02 predates it).
  pi-vcc's structured summary - files, commits, tracked commands, user messages - is compiled by its handler and then
  thrown away, because the runner takes one result and the workbench's comes last.
- The stub accumulates: rulesCompactionSummary prepends the marked block and the previous summary to itself on every
  compaction. Session 2026-12-11T04-13-45-057Z ended its day at a 12449-character summary holding 8 copies of the
  block and no memory of the folded discussion; the journal of 2026-12-09 shows the chain grown to 14008 characters
  over 14 compactions.
- The rules themselves never leave the context: every run composes the standing prompt with the marked blocks
  (journal lines machine-rules-section and standing prompt on every run of 2026-12-11), and the
  before_provider_request guard re-adds them where a request carries none. The journal of December holds no failure
  of this chain - no "could not", no "failed", no injection refusal.

## The shape this change takes

1. The `session_before_compact` subscription leaves index.ts, and `rulesCompactionSummary` leaves kernel.js with
   its export. The workbench answers the hook with nothing, so the summary stands as its writer wrote it: pi-vcc's
   structured summary when pi-vcc compacts, pi's own summariser when no extension does.
2. The `session_compact` handler drops its `fromExtension` early return. It answers from the saved summary alone:
   the summary carries the mark - nothing is done; it carries no mark - the block is injected as its own entry
   through ctx.pi.sendMessage with triggerTurn false, as today. The journal line names that a summary left no block
   behind, whoever wrote the summary.
3. The wiring inventory names one `session_before_compact` subscription fewer, and its description paragraph names
   the carry as riding after the summary instead of writing the summary.

## Why the entry still rides, and not only the prompt

The system prompt carries the rules on every request - that carrier stands unchanged. The injected entry is the
second carrier the design history keeps: conversation text is what the run reads nearest, and the design of
2026-11-29 (row 1.4 of the-rules-are-carried-by-the-prompt-mechanisms-pi-gives) put the block into the conversation
on purpose. The entry self-heals across compactions: at the next compaction the entry may be folded into the
writer's summary; if the writer's summary carries the block's text with its mark, nothing is injected; if it does
not, the check injects again. The guarantee does not rest on how a writer renders the entry - pi-vcc caps and
filters its sections, and its rendering may change between versions.

## Alternatives weighed

- Keep the stub and merge it with the writer's summary: impossible - the handler cannot see the winner's summary,
  and the runner takes one result.
- Drop the conversation carrier entirely and rest on the system prompt alone: rejected - it drops the carrier the
  design of 2026-11-29 placed, and the prompt section is rebuilt per run while the entry stands until it is folded.
- Let pi-vcc win by registration order: rejected - the order belongs to the machine's package list, not to the
  extension, and a second compaction extension would collide the same way.

## Risks

- The injected entry becomes conversation text, and pi-vcc renders custom messages as user content: the block's
  text may appear in the writer's summary sections. Accepted - the mark check keeps the guarantee either way, and
  the block's lines are rule lines a later reader may well want to see.
- A compaction an extension wrote with its own block inside (an older workbench stub still standing in a session)
  is met with nothing: the mark is carried, and the rules stand in the summary as they stand today.
