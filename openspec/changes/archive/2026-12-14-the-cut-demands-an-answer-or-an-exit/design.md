# Design

## Context

See proposal.md - Why. The guard stands in two places: the pure detection in units/workbench/thought-loop-guard.js and the wiring in units/workbench/index.ts, which owns the cut (ctx.abort), the restart words (a followUp message with triggerTurn), the per-turn budget and the reader tell. Today the restart words ask the model to carry on "in a new way", and today the budget-spent path sets loopSpent and answers nothing - the generation is neither cut nor told.

## Goals / Non-Goals

**Goals:**

- The words after a cut demand an answer to the reader or an exit from the loop, for every detection kind.
- A loop after the budget is spent is cut once and told once; the reader is told; a later loop is left to the reader.
- The detection is measured against the session records, and the scan hardens against the named miss.

**Non-Goals:**

- Tool-call repetition: the reader's scope of 2026-12-09 stands - the watch stands over generated text only.
- Guard state across sessions: the chain and the marks stay per session, as today.
- The budget value and the setting names: they stand as today.

## Decisions

1. The demand stands in the restart words, not in a second channel. The words travel as today (customType workbench-thought-loop-cut, followUp, triggerTurn); only their text changes: it demands an answer to the reader or an exit by a named act. Alternative considered: a second message demanding the exit - rejected, one message per cut keeps the transcript and the journal clean.
2. The spent-budget path cuts once under a spent-tell mark. The path gains one cut and one telling of the model, the reader tell stands, and a second mark makes a loop after the telling answer nothing. Alternative considered: cut every loop after the budget - rejected, it empties the budget and the reader watches endless cuts. Alternative considered: no cut at all (today) - rejected by the reader's word: the looped thought must be cut and the answer or the exit demanded.
3. The declaration kind keeps its honest line and gains the demand: the words name the declaration, say it is not the work, and demand the act that ends it - an answer or an exit.
4. The detection measurement pairs the session records with the journal's cut lines: a turn whose record shows the model looping with no cut line stands as a miss, and the measurement names the shape of the miss or answers that none stands. The hardening row stands on the measurement's finding. Alternative considered: hardening first by guess - rejected; the 2026-12-12 measurement is the precedent, the scan follows what the record names.

## Risks / Trade-offs

- [The demand words may still not break the loop] → the budget bounds the cuts, the reader is told, and the reader's word stands; the measurement names what remains.
- [The spent-budget cut adds one abort the reader may not expect] → the reader is told in the same turn and the journal line names the act.
- [The measurement may find no miss] → the hardening row closes with the measurement standing; no scan change is made without a named miss.