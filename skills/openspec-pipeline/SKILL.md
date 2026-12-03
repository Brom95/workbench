---
name: openspec-pipeline
disable-model-invocation: true
description: The order of the OpenSpec stages and the boundaries between them - what each stage stops at, whose word
  opens the next, and which skill carries the exploration, the evidence that closes a row, and the work record.
  Use when a change of this project is being explored, proposed, worked or archived. Every question itself is
  answered by a tool (openspec_read, openspec_close, openspec_change, openspec_project); nothing here is a command
  to run.
license: MIT
---

# The pipeline

Six questions, all answered by tools. This file carries only what a tool cannot enforce: the order, the
boundaries between the steps, and what belongs to the reader. The procedures of each situation stand in the
skills named at the end of this file, by the full path of their files.

- `openspec_read` - what is active and open (`changes`), one change's open rows as the file holds them
  (`rows`), one change's status and what is linked to it (`status`, `linked`), a spec or an item (`spec`,
  `show`), an artifact's own guidance (`instructions`), plus `validate`, `list`, `context`, `schemas`,
  `doctor`. It never writes.
- `openspec_close` - tick one row and write the evidence under it; it refuses an empty evidence.
- `openspec_change` - open a change (`new`) or archive one (`archive`, behind the change name repeated).
- `openspec_project` - which stores exist (`stores`), what a schema's templates are (`templates`), and a
  project root (`init`, behind the absolute path repeated).
- `openspec_installed` / `openspec_update` - the OpenSpec install itself: read it, then plan an update in
  words. Applying that plan stays the reader's step.

## The order, and where each step stops

1. **explore** - read the territory before anything is claimed. The step opens a change (`openspec_change`
   action=new) when the topic is the reader's named work, and what the reading has to cover and what it owes
   the record is the exploration skill named below - always, not when the reading looks like it might be
   needed. The stage ends with the findings written down in the change's `proposal.md` (its Why names the
   measured fact) and in `design.md` (each option the explore left, with what was rejected). No code, no test,
   no fix is written here, and a change whose proposal claims a fact the explore did not read is not explored.
   **His word on the explore is the one confirmation a change asks him for.** `openspec_work` action=approve with
   `stage: "explore"` records it, arms the change's goal `active` under his hand with the moment to the second, and
   clears every rest the record held. Until the record carries it, artifact writes, the checklist write and the row ask
   are refused; after it the artifacts, the rows and the archive go without a second word - the reader's word of
   2026-12-03, in the shape the `work-goal-lifecycle` spec holds.
2. **propose** - `openspec_change` action=new when no change was opened at the explore, then write proposal,
   spec delta, design, tasks. This step writes artifacts and nothing else: no code, no test, no fix. Before
   writing, ask the artifact's own guidance of the CLI: `openspec_read` action=instructions with kind proposal
   | specs | design | tasks and the change name. The CLI wrote that text; it is the standard, not this file.
   The shape *inside* that standard - what a section has to carry, how a requirement and a row are named, how a
   test is written so that it can fail, what a MODIFIED requirement repeats - is `openspec-artifact-writing`'s;
   read it, and do not re-derive the shape from the last change you happened to see. Nothing here waits for a second
   word: the artifacts and the checklist arrive on the strength of the explore approval, and the goal his word armed is
   already active - no separate goal write starts a change, and a second armed goal in one project is refused. A call
   naming `stage: "propose"` is refused naming the stage his word clears.
3. **apply** - work the rows of one change in order, writing the code the rows ask for. The step opens at the
   work tool, not at the checklist: `openspec_work` action=next asks which row is next with its files and the
   notes attached to it, and action=ready asks the preflight before the first edit; neither reads `tasks.md`
   through the shell. A row closes with `openspec_close` and its measured evidence; the count of open rows is
   the change's completion criterion, so take it from `openspec_work` action=next or from `openspec_read`
   action=rows and quote it, never from memory. Write every `##` group of the checklist before the first row:
   `kind: "tasks"` writes the whole file, and a rewrite after rows exist replaces them - measured 2026-11-25,
   when adding a group dropped three closed rows and their entries in `work.json` went stale. Upstream's quickstart
   (read 2026-12-03 at openspec.dev/docs/quickstart) draws five steps - explore, propose, **review**, apply, archive -
   and puts the reader's correction of the plan at the third. This project drops that step by the reader's own word of
   2026-12-03, not by upstream's shape: the reading he judges is the explore, and no reading of the plan by him stands
   between the plan and the rows. What he keeps is the run's report and the measured evidence every row closes with,
   and the guard that a change with a row still open is never archived.
4. **archive** - `openspec_change` action=archive with confirm equal to the change name, taken by the run
   itself once every row of the change is closed with its evidence: no word of his is asked for at this step, and the
   name repeated is the whole of what the call needs. It moves the directory and syncs the specs;
   a refusal that lists open rows is the criterion speaking, not an obstacle to pass. The archive clears the
   goal of the change it moves. The moved record holds no goal of its own, the state it held closing its
   cleared trail. The journal names the change whose goal went with the move.

Pipeline discussion is a chain of questions in both directions. When the reader raises an idea, the answer is a
proposal, a number, or a question - never an implementation done in advance.

## Which skill to open for which situation

This file routes and opens nothing itself. Each line names the file the run opens.

| The situation the run is in | Open |
| --- | --- |
| The change is being explored, and the reading has to say what it covered | `~/.pi/agent/packages/pi-workbench/skills/openspec-exploration/SKILL.md` |
| The shape a proposal, a spec delta, a design or a checklist row takes | `~/.pi/agent/packages/pi-workbench/skills/openspec-artifact-writing/SKILL.md` |
| A row is written, worked, or closed with its evidence | `~/.pi/agent/packages/pi-workbench/skills/openspec-row-evidence/SKILL.md` |
| A row is noted or blocked, a goal state is set, or the run ends with rows open | `~/.pi/agent/packages/pi-workbench/skills/openspec-work-record/SKILL.md` |

## What stays the reader's word

- A secret he holds; a tap in his Telegram; an update of the installed CLI. None of these is a source of
  measurements for a row: his taps are his choices, not the test surface. The archive of a change whose rows
  are all closed is not on this list - the run that closed them takes it.
- A root for a project he did not name: `init` runs only with the absolute path repeated in `confirm`, and
  never as a side effect of another question that failed.
- When two active changes touch one capability, the archive order decides whose text survives - say so and ask
  which goes first, rather than letting the second archive overwrite the first.

## The store

A store is an argument of the call (`args.store` on the query, `store` on the two writes), never a flag
carried through prose. Which stores exist is `openspec_project` action=stores - an empty answer is a real
answer and means the project's own root is the one. Ask once per session, then stop asking.

## Where this skill ends

It ends at the archive: once `openspec_change` (action archive) has moved the change and rewritten the specs,
the change is finished work and the session goes back to plain reading, measuring and reporting. A run that
hands back an open change is mid-pipeline, not at its end - the checklist and the work record carry it, and the
report says what waits on whose hand. After the archive, the only thing this file still asks for is the session
analysis it offers.
