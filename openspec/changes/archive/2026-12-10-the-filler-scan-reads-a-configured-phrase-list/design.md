# Design

## Context

See proposal.md - Why. The stall scan stands in `units/workbench/thought-loop-guard.js`: `inspectThoughtFiller` matches `FILLER_RE` (a "let me" regex family) over a whole block and answers a loop when one phrase reaches `FILLER_MIN_REPEATS` (3). The guard wiring in `units/workbench/index.ts` constructs `createThoughtLoopGuard` with `deps.thoughtLoopMinUnitChars` and `deps.thoughtLoopMaxRestarts`, both read from the environment through `envInt` in `defaultDeps` beside the other workbench settings. The cut, the restart words and the per-turn budget are separate rows of the guard and stand untouched.

## Goals / Non-Goals

**Goals:**
- The stall scan reads its phrase list and its allowed per-block count from settings, with defaults that do not reproduce the false positive.
- The module stays pure: no environment reading, no journal, no pi import.

**Non-Goals:**
- The tail scan (`inspectThoughtTail`) keeps its exact contiguous repeat detection unchanged.
- The cut, restart and budget behaviour, and their journal lines, are unchanged.

## Decisions

**D1: Exact phrase counting replaces the regex family.** `inspectThoughtFiller` takes `phrases` (a list) and `minRepeats`, counts case-insensitive whole-phrase occurrences over the block, and answers a loop when one phrase reaches the count. `FILLER_RE` and its word-suffix grammar are removed. Why: the regex family was the false positive - it counted every "let me ..." shape; the reader's word names a list of phrases. Rejected: a density window over the tail (the scan would keep guessing what counts as a stall); rejected: counting "let me" with a higher bound (still a family, still guessing).

**D2: The settings follow the guard's existing precedent.** `WORKBENCH_THOUGHT_LOOP_FILLER_PHRASES` - a comma-separated list, entries trimmed, empty entries dropped; `WORKBENCH_THOUGHT_LOOP_FILLER_REPEATS` - read through `envInt` beside the two settings the guard already carries. Both are read in `defaultDeps` and handed to the guard at its construction. Why: the reader's word asks for a list the user configures; the environment is where this unit already takes its bounds, and the installer and the service carry settings the same way.

**D3: The defaults name the phrase the reader's word of 2026-12-10 named.** `DEFAULT_FILLER_PHRASES = ["let me do that"]` and `DEFAULT_FILLER_REPEATS = FILLER_MIN_REPEATS` (3), exported from the module beside the guard's other bounds. An empty configured list stands the scan down: the module answers nothing, and the wiring keeps the tail scan alone. Why: the default keeps the stall the reader asked to be tracked, while a narration block carrying varied "let me" shapes answers nothing - the false positive dies at the default, not only at a configured value. This default is an assumption the proposal records for review.

**D4: The detection answer keeps its shape.** The loop answer carries the matched phrase, its count and its characters exactly as today, so the journal lines and the cut wiring read the same; only the source of the phrase changes.

## Risks / Trade-offs

- [A reader who configures a common phrase still false-fires] -> the journal line names the phrase and the count, so the firing is diagnosable from the record, and the bound is his own configured one.
- [An empty list stands stall detection down] -> stated in the spec delta as behaviour, not an accident; the default list stands, so the down case is only a configured choice.
- [Phrase matching is whole-phrase and case-insensitive, so a phrase with varied inflections counts separately] -> the list is the reader's to keep; the journal names what counted.
