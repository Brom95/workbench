# Proposal

## Why

Finished work is unreadable through the doors a run uses over its own planning. The row question asked of a change
that lives in `openspec/changes/archive/` answers `change_error (error): Change '2026-11-27-the-architecture-document-folds-into-the-specs' not found` (measured 2026-11-27, in the run that archived it in the pibot root), so the
reading of that finished work had to be done with `ls` and `grep` over the archive directory — the shell work these
doors exist to replace. The second tax is the level an argument sits at: a batch of three questions (status, validate,
rows) carrying `store` at the top of the call was refused three times, and the identical questions answered once the
same value moved inside `args` (measured 2026-11-27, same run). The store is a call-level fact, like `project`, which
the same door already accepts at the top.

## What Changes

- The read door answers a change that lives in the archive. Its row question reads the checklist in the archived
  directory — counts whole, every open row with its criterion — and names the file it read; the bare pre-archive name
  finds the dated directory it moved to.
- The active-change question, asked with `args.archived: true`, lists the archive: each change with its row counts and
  a word saying whether its rows are all closed. This is the reading `measure/openspec-work-check.mjs` does today for
  the repository's work files, asked at the door instead of in a script.
- A per-artifact question — status, linked, validate, instructions — about a change that lives only in the archive is
  refused in words naming that directory and the row question the door can answer there, with no command run.
- `store` becomes a call-level argument of the read door: written beside `action` or inside `args`, it names the root
  the answer is read from, and a batch entry that names its own store keeps it. An argument that belongs to an action
  (`item`, `change`, `kind`) still meets the refusal that names that action's own arguments — the measured harm
  (a top-level `item` on validate answered `validate --all`) is not reopened.
- The door's description and its guidelines say both, so the next run does not pay the refusal to learn them.
- Nothing writes, and the installed command-line program is untouched: where the CLI answers active changes only and
  the door answers from files, the answer says so.

## Capabilities

### New Capabilities

None. The behaviour belongs to the capability this repository already holds for these doors.

### Modified Capabilities

- `openspec-workflow-access` — the store requirement gains the level a caller may write the store at; one ADDED
  requirement makes an archived change answerable by the row question, one makes the archive listable in one call, and
  one states what a per-artifact question says when its change is finished work.

## Impact

- units/workbench/index.ts — the argument check of `openspec_query`, the row and changes readings, the refusal text,
  and the door's own description and guidelines.
- units/workbench/openspec-core.js — its row parsing and its bound helpers are reused as they stand; a pure helper for
  the archived-state wording is added there only if the door needs it.
- units/workbench/store-reading.test.mjs, units/workbench/finished-work-reading.test.mjs — the unit tests, over fixture
  trees the test builds.
- The machine: the workbench package is reinstalled and the next pi process loads it; a session started after that is
  where the archived reading is re-asked live. No change directory, spec file or archived work is rewritten by a read.
