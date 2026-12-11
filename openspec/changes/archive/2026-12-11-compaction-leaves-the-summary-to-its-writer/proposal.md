# Proposal

## Why

Measured on this machine on 2026-12-11: in a long pi-vcc discussion the agent loses the memory of the discussion,
and the reader reports it as forgetting the rules. Pi's runner keeps the LAST non-null `session_before_compact`
result (dist/core/extensions/runner.js), and on this machine that result was the workbench's in every compaction
scanned - 69 compaction entries read over ~/.pi/agent/sessions on 2026-12-11. The workbench's result is a stub that
replaces the whole summary: one sentence, the marked rules block, and the chain of earlier stubs. The structured
summary pi-vcc compiles - files, commits, tracked commands, user messages - is computed and then thrown away at
every compaction, and each compaction prepends yet another copy of the rules block: the final summary of session
2026-12-11T04-13-45-057Z stood at 12449 characters carrying 8 copies of the block and no memory of the folded
discussion. The rules themselves never leave the context - they ride the system prompt of every request - so what
the agent forgets is the discussion, and the rules sit under their own stale copies.

## What Changes

- The workbench stops answering `session_before_compact` with a compaction result: the summary stands as its
  writer wrote it, whether pi's summariser or a compaction extension such as pi-vcc, and nothing of the workbench's
  replaces it.
- The rules carry at `session_compact` no longer skips a compaction an extension wrote: when the saved summary
  holds no marked rules block, the block is put back as its own entry, whether the summary came from pi or from an
  extension. A summary that already carries the block is met with nothing.
- `rulesCompactionSummary` leaves the kernel together with its call site; the wiring inventory names one
  `session_before_compact` subscription fewer.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `rules-reach-a-running-session`: the compaction-carry requirement changes - the workbench writes no summary of
  its own and leaves the summary to its writer, and it puts the marked block back as its own entry after every
  compaction whose summary holds no block.

## Impact

- `units/workbench/index.ts` - the `session_before_compact` handler leaves; the `fromExtension` skip of the
  `session_compact` handler is replaced by the mark check over the saved summary.
- `units/workbench/kernel.js` - `rulesCompactionSummary` leaves with its export.
- Tests: `units/workbench/rules-carried-through-compaction-and-cache.test.mjs`,
  `units/workbench/workbench.wiring.test.mjs`.
