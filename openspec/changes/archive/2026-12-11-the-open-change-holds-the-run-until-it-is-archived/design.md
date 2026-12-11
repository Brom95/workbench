# Design

## Context

See proposal.md - Why. The boundary that decides where a run settles is `boundaryContinue` in `units/workbench/index.ts`: it answers continue, end or none, and every decision is journaled. Two hands carry a once-per-session guard - `work.archiveOffered` for the archive hand and `work.owedOffered` for the owed-artifact hand - added against pi's warning that an unconditional continue "can create an endless loop". The clearing at the start of a run is `clearAgentRest` with `readersWordClears` in `openspec-core.js`: the reader's word returns a rest set by an agent's hand to active, keeps a rest the record names no hand for, and keeps a rest set by a hand that is not the agent's.

## Goals / Non-Goals

**Goals:**

- The hand of a change's owed step repeats at every settling until it lands - the archive and the owed artifact alike.
- Every end of the pushing of an open change names a reason the record holds; no end answers in silence while a change is open.
- The reader's answer returns a rest on the change this session works to active, and the run carries on to the archive.

**Non-Goals:**

- The explore-approval gate, the run the reader stopped, and the question still unanswered stand as they are - they are reasons the record holds, and the spec carries them.
- pi's own canContinue-false answer stays pi's: the journal names it and the workbench does not override it.
- The choose-change hand (two changes open, neither taken) stands as it stands - it already repeats and ends on the reader's choice.
- No escalation of a repeated hand into a louder shape; the journal names every hand and that is the record the reader reads.

## Decisions

- **D1: the archive hand repeats at every settling while the change stands open.** The `archiveOffered` guard stays as a fact the session holds - the hand is made, and the journal can say it was made before - but it no longer answers end. The alternative, keeping the end after the first hand, is the shape the reader named: the agent takes the hand once, the run ends, and the change stands open.
- **D2: the owed-artifact hand repeats likewise.** The `owedOffered` guard keeps its fact, loses its end.
- **D3: the two silent branches become ends that name the state.** "The checklist answered nothing" and "the change holds no tasks.md and no goal" are states the record can read; an end naming them is an explicit stop, and silence is not. The alternative - asking for a further turn over a checklist that answers nothing - would hand a run nothing to work and loop.
- **D4: `readersWordClears` lifts a rest the record names no hand for under the reader's word.** The assumption recorded here: the reader's word «После ответа пользователя цель снова выставляется» covers a rest no hand names - a rest the record cannot attribute cannot stand over the work when he has spoken. A rest the record holds as set by a hand that is not the agent's stands, because the record carries it as that hand's own act.
- **D5: the journal names every hand, repeated included.** The line each decision already writes stands; a repeated hand is visible in the journal, so the reader sees the loop asking and can stop it.

## Risks / Trade-offs

- [An agent that keeps settling without archiving asks for turns forever] -> the reader stops the run (his abort ends the loop) or sets a rest with a reason; every hand is journaled, so the loop is visible and answerable; pi's canContinue-false answers end it at pi's own answer.
- [The hand repeating hides real progress] -> the journal names what each hand owes, so a change that moved shows the movement; the counts in the hand carry the progress.

## Migration Plan

No data moves and no setting changes: the behavior of the boundary and the clearing changes with the code, and the work records keep their shape. Rollback is the revert of the commit that carries the change.

## Open Questions

None that change what is built: the escalation of a repeated hand is a non-goal, and the reader's stop is the answer to a loop he does not want.
