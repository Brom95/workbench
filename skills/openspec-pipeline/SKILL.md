---
name: openspec-pipeline
disable-model-invocation: true
description: The order of the OpenSpec stages and the boundaries between them - what each stage stops at, whose word
  opens the next, and which skill carries the exploration, the evidence that closes a row, and the work record.
  Use when a change of this project is being explored, proposed, worked or archived. Every question itself is
  answered by a tool (openspec_read, openspec_validate, openspec_close, openspec_change, openspec_project); nothing
  here is a command to run.
license: MIT
---

# The pipeline

Every question here is answered by a tool. This file carries what a tool cannot enforce: the order, the boundaries
between the steps, and what belongs to the reader; the procedures of each situation stand in the skills named at
the end.

- `openspec_read` - what is open (`changes`), a change's open rows as the file holds them (`rows`), its status
  and links (`status`, `linked`), a spec or an item (`spec`, `show`), an artifact's guidance (`instructions`),
  plus `validate`, `list`, `context`, `schemas`, `doctor`. It never writes.
- `openspec_validate` - the CLI's own verdict for one change or the whole tree; a validate question goes through it,
  never through `openspec validate` in a shell. It never writes.
- `openspec_close` - tick one row with its evidence; an empty evidence is refused.
- `openspec_change` - open (`new`) or archive (`archive`, behind the change name repeated) a change.
- `openspec_project` - the stores (`stores`), a schema's templates (`templates`), a project root (`init`, behind
  the absolute path repeated).
- `openspec_installed` / `openspec_update` - the install: read it, then plan an update in words; applying the plan
  stays the reader's step.

## When this skill applies

A change of this project is being explored, proposed, worked or archived, and the order of the stages, the boundary
between them, and whose word opens the next step is being asked.

## What following it consists of

The order, and where each step stops:

1. **explore** - read the territory before anything is claimed. This step opens no change: a reading that owes no
   change creates nothing, and the findings reach the reader before any change exists - what the reading covers and
   what it owes the record is the exploration skill named below - always. The stage ends with the findings answered
   to the reader, who judges them; the artifacts that carry them are written only after his word, at propose below.
   A proposal claiming a fact the explore did not read is not explored.
   **His word on the explore is the one confirmation a change asks him for.** The creation call carries it -
   `openspec_change` action=new with `whose: "the reader"` and `reason` with his words - and the record the opening
   writes is born holding the approval, the goal armed under his hand; a change already open carries the word through
   `openspec_work` action=approve with `stage: "explore"`, which records it, arms the goal `active` under his hand
   with the moment to the second, and clears every rest the record held. Until the record carries it, artifact writes,
   the checklist write and the row ask are refused; after it they go without a second word - the reader's word of
   2026-12-03, in the shape the `work-goal-lifecycle` spec holds.
2. **propose** - `openspec_change` action=new carrying his word on the explore findings (`whose: "the reader"`,
   `reason` with his words) opens the change, then write proposal, spec delta, design, tasks. A reading the explore
   left owing no change opens nothing. This step writes artifacts and nothing else: no code, no test, no fix. Before
   writing, ask the artifact's own guidance of the CLI: `openspec_read` action=instructions with kind proposal
   | specs | design | tasks and the change name. The CLI wrote that text; it is the standard, not this file.
   The shape *inside* that standard - what a section carries, how a requirement and a row are named, how a test is
   written so it can fail - is `openspec-artifact-writing`'s; read it rather than re-derive it from the last change
   you happened to see. Nothing here waits for a second
   word: the artifacts and the checklist arrive on the strength of the explore approval, the goal his word armed is
   already active, and a second armed goal in one project is refused. A call
   naming `stage: "propose"` is refused naming the stage his word clears.
3. **apply** - work the rows of one change in order, writing the code the rows ask for. The step opens at the
   work tool, not at the checklist: `openspec_work` action=next names the row to work with its files and notes,
   action=ready asks the preflight before the first edit; neither reads `tasks.md` through the shell. A row closes
   with `openspec_close` and its measured evidence; the count of open rows is the completion criterion - take it
   from `openspec_work` action=next or `openspec_read` action=rows, never from memory. Write every `##` group before
   the first row: `kind: "tasks"` writes the whole file, and a rewrite after rows exist replaces them - measured
   2026-11-25, when adding a group dropped three closed rows. Upstream's quickstart (read 2026-12-03 at
   openspec.dev/docs/quickstart) draws five steps - explore, propose, **review**, apply, archive - and puts his
   correction of the plan at the third. This project drops that step by the reader's own word of 2026-12-03: the
   reading he judges is the explore, and no reading of the plan by him stands between the plan and the rows. What he
   keeps is the run's report, the evidence every row closes with, and the guard that a change with a row open is
   never archived.
4. **archive** - `openspec_change` action=archive with confirm equal to the change name, taken by the run
   itself once every row of the change is closed with its evidence: no word of his is asked for at this step, and the
   name repeated is the whole of what the call needs. It moves the directory and syncs the specs; a refusal listing
   open rows is the criterion speaking, not an obstacle to pass. The archive clears the
   goal of the change it moves. The moved record holds no goal of its own, the state it held closing its
   cleared trail. The journal names the change whose goal went with the move.

## Which skill to open for which situation

This file routes and opens nothing itself; each line names the file the run opens.

| The situation the run is in | Open |
| --- | --- |
| The change is being explored, and the reading has to say what it covered | `~/.pi/agent/packages/pi-workbench/skills/openspec-exploration/SKILL.md` |
| The shape a proposal, a spec delta, a design or a checklist row takes | `~/.pi/agent/packages/pi-workbench/skills/openspec-artifact-writing/SKILL.md` |
| A row is written, worked, or closed with its evidence | `~/.pi/agent/packages/pi-workbench/skills/openspec-row-evidence/SKILL.md` |
| A row is noted or blocked, a goal state is set, or the run ends with rows open | `~/.pi/agent/packages/pi-workbench/skills/openspec-work-record/SKILL.md` |
| The boundary settles after his word and the hand the run makes next has to be named | `~/.pi/agent/packages/pi-workbench/skills/openspec-boundary-hand/SKILL.md` |

## What stays the reader's word

- A secret he holds; a tap in his Telegram; an update of the installed CLI. None of these is a source of
  measurements for a row. The archive of a change whose rows are all closed is not on this list - the run that
  closed them takes it.
- A root for a project he did not name: `init` runs only with the absolute path repeated in `confirm`, and
  never as a side effect of another question that failed.
- When two active changes touch one capability, the archive order decides whose text survives - say so and ask
  which goes first.

## The store

A store is an argument of the call (`args.store` on the query, `store` on the writes), never a flag carried
through prose. Which stores exist is `openspec_project` action=stores - an empty answer means the project's own root
is the one.

## Where this skill ends

It ends at the archive: once `openspec_change` (action archive) has moved the change and rewritten the specs, the
change is finished work and the session goes back to plain reading, measuring and reporting. A run that hands back
an open change is mid-pipeline - the checklist and the work record carry it. After the archive, the only thing this
file still asks for is the session analysis it offers.
