# Design

## 1. Read `project` at the level the door already reads `store`, rather than refusing it

`store` and `project` name the same decision - which OpenSpec root this call reads - and the door already accepts
`store` at either level (rows 1.2-1.3 of 2026-11-27-the-read-door-answers-finished-work-and-takes-store-either-way).
Reading `project` from the action's own arguments as well as the top of the call is the same fold in the same place
(`rootNamed` in units/workbench/index.ts), and it keeps the argument-level refusal where it belongs: an argument of
one action (`item`, `change`, `kind`) stays refused at the top of the call, which is the measured 2026-11-09 harm
(a top-level `item` on validate ran `validate --all`). Rejected: keep the drop and repair only the refusal text -
that leaves the shape the door itself prints unanswered, and the caller is refused twice for following instructions.

## 2. A batch entry keeps its own root, named by store or by path

A list already answers each entry from the root that entry names, and the call's own root fills the entries that name
none (units/workbench/store-reading.test.mjs, "a batch entry keeps its own store and the call-level store fills the
entries that name none (1.3)"; the batch loop in units/workbench/index.ts:1846-1858). That entry path reads
`args.store` only, so a path named in an entry's own arguments is dropped and the entry is answered - or refused -
about the session's directory. The change extends the entry's own root to the path, and keeps the existing rule that a
stray key at the top of an element is refused naming that element's action. Rejected: restrict a batch to one root -
that contradicts the rule that a batch is answerable from a directory standing above several roots (row 3.2 of
an-extension-writes-its-own-openspec-change).

## 3. Pay for the new sentence inside the existing door-text bound

`openspec_query` carries 5382 characters of composed door text against this unit's per-door bound of 5400 (measured
2026-11-27, units/workbench/door-text-budget.test.mjs). The account of a list has to say what a list actually does, so
the sentence is bought by trimming the door's own history out of its text, the way row 3.1 of the archived change paid
for the archived reading. Rejected: raise the bound - agent-tool-review keeps the bound where a session actually pays
it, and a bound raised to fit one sentence is a tax every session then carries.

## 4. No new door and no new argument

`store`, `project` and the list entry already exist; what changes is that they are read at the levels the door
promises. A new argument naming the same decision would be a third name a run has to guess between.
