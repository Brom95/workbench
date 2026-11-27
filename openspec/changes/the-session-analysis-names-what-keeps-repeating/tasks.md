# Tasks

Queued work: the proposal is written. The rows below are the ones this run opened because its own reading hit them; the rest of the analysis waits on the reader's word.

## 1. The reading answers queued work

- [x] 1.1 A change that holds a proposal and no checklist is read as queued work, not as a checklist with nothing in it
  Verify: the live reading over this repository's own checklists names which open changes are queued and reads its rows from the changes that hold checklists; the suite fails when it cannot
  Measured 2026-11-27: Red first, from this run's own suite on 2026-11-27: after the change was opened with a proposal and no rows, `bun test --timeout 30000` answered 431 pass, 1 fail, printing `(fail) live: every open row of this repository's own checklist answers its criterion (2.2)` and the assertion `no row was read out of this checkout's own checklists, which looked in: <workspace>/pibot_project/pi-workbench/openspec/changes/the-session-analysis-names-what-keeps-repeating/tasks.md - a directory with no tasks.md is not finished work, so check the name and whether the directory moved`. After the guard was changed to name a proposal-only change as queued work and read its rows only from the changes that hold checklists, the same test printed `QUEUED CHANGES (a proposal, no checklist yet): scratch-queued-change` and `OPEN ROWS READ 1 across 1 open change(s), every one with a criterion` with a proposal-only change directory standing beside a real one, and `bun test --timeout 30000` answered 432 pass, 0 fail.