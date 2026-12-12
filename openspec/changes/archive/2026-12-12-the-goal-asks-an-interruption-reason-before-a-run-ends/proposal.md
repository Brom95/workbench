## Why

The reader's word of 2026-12-12: «goal должен не давать заканчивать ран, если только явно не указана причина
прерывания работы и отчёт такой причиной не является… goal должен явно писать агенту, что работа ещё не
окончена». Measured: `markUnannouncedEnd` (`units/workbench/index.ts`) marks `unfinished_at`/`unfinished_row`
when a run settles with the goal active and open rows and logs "the goal stays active" - but the run ends
anyway and the ending agent is told nothing; the mark is handed only to the next run (`spendLeftMark`). The
`interrupted` state ("the agent stopped to answer the reader", with `left_row`) lets a run end by answering the
reader with a row left open - a report is counted as an end. The `work-goal-lifecycle` spec requires no such
behaviour at all.

## What changes

A run does not settle with open rows under an active goal unless it names an interruption reason - a report or
an answer to the reader is not one - and the goal tells the ending agent plainly that the work is not finished,
naming the open row. The mark stands for the ending run, not only for the next one.

## What does not change

The reader-owned rest and the hand a goal reason names; the stage approvals; the unannounced end is still marked
- it now owes a reason beside the mark.