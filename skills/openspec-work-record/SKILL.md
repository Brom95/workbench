---
name: openspec-work-record
disable-model-invocation: true
description: The work record a change carries beside its checklist and what a run owes at its ending - the goal
  state, the notes and blocks attached to a row, the count read from a tool, the report that names what waits.
  Use when a row is blocked or noted, a goal state is set, or a run is about to hand back work that is open.
license: MIT
---

# The work record beside the checklist, and what a run owes at its end

## When this skill applies

A row needs something attached to it, a row is blocked, the work stands or stops, or the run is about to end
with rows still open.

## What following it consists of

A change carries two files, and they answer different questions. `tasks.md` is the checklist: rows, their
number, and the evidence line a closed row carries. `work.json` beside it is the record: what the work is
waiting on, in the shape `openspec_work` writes and reads.

- `goal`: `active`, `blocked` or `paused`, with a `reason` and the session that set it. One project holds one
  `active` goal; a second is refused, because the machine pushing at the work cannot say which change it is
  pushing on. A reason written in his voice names the hand it claims - `whose` says whether the reader or the
  agent set the state - and while another change of the project holds a rest whose reason names his word, the
  project takes no new active goal: lifting that rest is his act.
- `tasks`, keyed by row number: `files` the row touches, `notes` - what the row needs that its title does not
  say, one short sentence each - and `block` with its `reason` and `whose` hands it is in.
- `hold`: which session took the change, and when.

Only the tool writes it: `openspec_work` with action `note`, `block`, `unblock`, `goal` or `approval`. An
approval entry carries his word about a stage, with his hand named and the stage written in his own words. A
record edited by hand is a record the next reader cannot trust, and a blocker written into the checklist
instead of the record buries the fact where the status line cannot read it. A row declared `block`ed is stepped
over by the hand that offers the next task, and the reason travels with it; setting a goal to `blocked` or
`paused` is one of the ways the pushing at the settle boundary ends.

**At the settle boundary.** A run that stops short still owes an answer about the work it left open. Before the
final message, take the count of what is open from `openspec_read` action=rows for the change this run worked
in - never from memory - and do one of two things with it: close the rows with `openspec_close` and their
measured evidence, or say in the final message why they stay open and whose hands they are in. A row left open
silently is the one thing this file does not allow, whatever the reason it sounds like at the moment. Where this
run will not finish the change it worked in, the session that picks the work up is ordered with `next_session`
and the record says what it picks up - the work travels in the record, not in a session started by hand and
remembered from memory.

**The report.** Numbers and quotes come from tool answers taken in this run: the open-row count of every active
change from `openspec_read` action=changes, the evidence from what was measured. State what is done, what is
left, what is blocked and by whose hands. A row is never ticked to make a report look finished. The wording of
the message itself is the reader's own rule, in his own rules text.

## Where this skill ends

It ends when the record says where the work stands and the report names what waits on whose hand. The record is
not the checklist: the tick and its evidence stay in `tasks.md` and belong to `openspec_close`.
