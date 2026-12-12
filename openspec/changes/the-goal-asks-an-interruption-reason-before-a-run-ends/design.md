# Design

## The measured hole

- `markUnannouncedEnd` (`units/workbench/index.ts`): marks `unfinished_at`/`unfinished_row` when a run settles
  with the goal active and open rows and logs "the goal stays active" - but the run ends and the ending agent is
  told nothing; the mark is spent by the next run (`spendLeftMark`), not by the ending one.
- The `interrupted` goal state ("the agent stopped to answer the reader", with `left_row`) lets a run end by
  answering the reader with a row left open - a report is counted as an end.
- The `work-goal-lifecycle` spec requires no such behaviour at all.

## The fix direction

- When a run settles with open rows under an active goal, the goal tells the ending agent the work is not
  finished and names the open row - the mark stands for the ending run, not only for the next one.
- Ending owes an explicit interruption reason; a report or an answer to the reader is not one. The reason stands
  on the goal with its hand and moment.
- The machine works through rules, not by bounding the model (the reader's word of 2026-12-12: «мы не ограничиваем
  работу модели, работаем только правилами»): the goal tells the agent and the agent acts on the rule; there is no
  hard block on the harness.

## Where it lands

`units/workbench/index.ts` (`markUnannouncedEnd` and the work record), `units/workbench/openspec-core.js` (the
goal entry), and the red test in `units/workbench/`. The exact shape of the message to the ending agent is pinned
by the red test in apply.