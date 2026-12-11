# Proposal

## Why

The reader's word of 2026-12-11: «Открытое изменение не должно давать завершить ран, пока явно не будет выставлена причина остановки. После ответа пользователя цель снова выставляется, пока задача не будет архивирована. Сейчас каким-то образом агент может игнорировать цель и открытое изменение. Открытое изменение это цель, и она перестает пушить только после завершения и архивирования.»

Measured in this checkout, three shapes let a run finish while an open change holds an armed goal - all in `units/workbench/index.ts`:

- The archive hand is made once per session (`work.archiveOffered`): the next settling answers end with the words "the archive was handed to this session and the change still stands" - the change is open, its goal armed, and the run ends.
- The owed-artifact hand repeats that shape once per session (`work.owedOffered`): "the owed artifact was handed to this session and the change still holds no row".
- Two branches answer none in silence while a change is open: the checklist that answers no row ("no open row ... is handed: the checklist answered nothing") and a change that holds no tasks.md and no goal.

The reader's answer already lifts a rest the agent set - the clearing that runs at the start of a run (`clearAgentRest`) - but no requirement of the spec carries that clearing, and a rest the record names no hand for stands over the work even after his word.

## What Changes

- The hand of a change's owed step repeats at every settling until it lands: the archive is asked for at every settling while the change stands open, and the owed artifact likewise. The once-per-session ends come down; the journal names every hand, so the repetition is visible.
- The pushing of an open change ends only on a reason the record holds: the change archived (its goal cleared), a rest naming its reason, a run the reader stopped, a question of his still unanswered, or the missing approval of his explore stage. Every end names that reason or says the record names none.
- The two silent branches become ends that name the state they read: the checklist that answers no row, and the change that holds no tasks.md and no goal.
- The reader's answer sets the goal again: his message returns a rest on the change this session works to active - including a rest the record names no hand for - and the boundary carries the run on to the archive. A rest the record holds as set by a hand that is not the agent's stands until he lifts it himself.

## Capabilities

### Modified Capabilities

- `work-goal-lifecycle`: "An active goal carries the run to the step that clears it" changes - the hand repeats until it lands and the pushing ends only on a reason the record holds; two requirements join it: the open change holds the run until it is archived, and the reader's answer sets the goal again.

## Impact

- `units/workbench/index.ts` - `boundaryContinue` (the archive and owed-artifact branches, the two none branches) and the clearing at the start of a run (`clearAgentRest`, with `readersWordClears` in `openspec-core.js`).
- `units/workbench/workbench.wiring.test.mjs` - red-first cases for every end that moves.
- `openspec/specs/work-goal-lifecycle/spec.md` - the amended and new requirements land at sync.
