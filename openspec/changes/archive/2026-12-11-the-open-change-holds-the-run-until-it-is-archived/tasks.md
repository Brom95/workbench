# Tasks

## 1. Red first: the hands that repeat

- [x] 1.1 The archive hand repeats: a run settling twice on a change whose rows are all closed asks for the archive at both settlings - today the second answers end with "the archive was handed to this session and the change still stands". The case stands red against the wiring first, then green when the once-per-session end comes down.
  Measured 2026-12-11: Measured 2026-12-11: the (2.2) case in an-active-goal-carries-the-run-to-its-archive.test.mjs and the closed-checklist portion of (4.3) in workbench.wiring.test.mjs ask for the archive at both settlings and pass; the (5.3) second-settling assertion was turned to continue; the once-per-session end in boundaryContinue came down.
- [x] 1.2 The owed-artifact hand repeats likewise: a run settling twice on a change that owes an artifact asks for it at both settlings - today the second answers end.
  Measured 2026-12-11: Measured 2026-12-11: the (2.3) case in a-change-that-owes-an-artifact-is-handed-the-one-it-owes.test.mjs asks for the owed artifact at both settlings and passes; the owedOffered end came down.

## 2. Red first: the ends that name

- [x] 2.1 The checklist that answers no row ends on a line naming that the checklist answered nothing - today the branch answers none in silence.
  Measured 2026-12-11: Measured 2026-12-11: the !n.row branch in boundaryContinue answers end naming the checklist that answered nothing instead of none. nextTask returns the first actionable row whenever open rows stand, so this branch is a guard nextTask cannot answer today; the spec delta's scenario for it was dropped as unreachable.
- [x] 2.2 A change that holds no tasks.md and no goal ends on a line naming the missing checklist - today the branch answers none in silence.
  Measured 2026-12-11: Measured 2026-12-11: the (2.2) case in a-change-that-owes-an-artifact-is-handed-the-one-it-owes.test.mjs - a change with no tasks.md and no goal - ends naming the missing checklist and passes; the tasksMissing branch answers end instead of none.

## 3. The reader's answer sets the goal again

- [x] 3.1 `readersWordClears` lifts a rest the record names no hand for under the reader's word, and the clearing at the start of a run names it in the journal; a rest set by his own hand stands. The case stands red first, then green.
  Measured 2026-12-11: Measured 2026-12-11: the (3.2) case in workbench.wiring.test.mjs - a rest the record names no hand for - returns to active under the reader's word and passes; readersWordClears lifts a handless rest, and a rest set by a hand that is not the agent's stands.

## 4. The gate

- [x] 4.1 The gate measures the tree: the workbench unit tests answer pass with the cases above green, and tsc is clean.
  Measured 2026-12-11: Measured 2026-12-11: npm test answers 744 pass 0 fail across 114 files and tsc -p tsconfig.json is clean.

## Workflow follow-up

- Sync the spec delta into `openspec/specs/work-goal-lifecycle/spec.md` and archive the change with its rows closed - the openspec-archive-change skill carries it, and the archive is the step that clears the goal of a change.
