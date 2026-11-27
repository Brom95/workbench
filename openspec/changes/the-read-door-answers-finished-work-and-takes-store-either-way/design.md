# Design

## 1. The archive is read from files, not through the CLI

The command-line program answers active changes only: `openspec show 2026-11-27-the-architecture-document-folds-into-the-specs --type change` answers `change_error … not found` (measured 2026-11-27 in the pibot root). The door therefore reads the archived `tasks.md` with the row parsing it already uses for the counts it adds to its own answers, and says in the answer that the part came from that file. Rejected: passing the CLI's failure through (the status quo, which sent the run to `ls` and `grep`), and asking the CLI with the date-prefixed directory name (the CLI has no archive address for a change, so the failure would only be later).

## 2. Name resolution is exact, with one prefix rule

An archived change is found by its directory name, and by that name with a leading `YYYY-MM-DD-` stripped when the caller gives the bare pre-archive name; a bare name matching more than one archived directory is answered with the list of them, never with a guess. Rejected: substring or full-text archive search — the door's own description already says a full-text search of the archive is not asked here, and a fuzzy match answers the wrong finished change with confidence.

## 3. Which questions the archive answers, and which refuse

`rows` and the active-change question with `args.archived: true` are answered from the files. `status`, `linked`, `validate` and `instructions` are refused naming the directory and the row question that does answer: their content is the CLI's own artifact state, and re-deriving it from a file listing would invent an answer the CLI never gave (the requirement that says the wrapper answers in the CLI's own words forbids exactly that). The refusal is the honest shape: it names the part the door cannot take from a command it cannot run.

## 4. The store joins `project` as a call-level argument

`store` decides which root a call works in — the same decision `project` makes, and the door already accepts `project` at the top of the call. So a top-level `store` is folded into the call's root resolution, and a batch entry that names its own store keeps it (the batch scenario the subproject-roots capability already states). The argument check still refuses a top-level `item`, `change` or `kind`, because those belong to one action and a dropped one changes the answer rather than refusing it — measured 2026-11-09, when a top-level `item` on `validate` ran `validate --all` and returned the whole tree as the answer about one change.

## 5. No new action name

The archive reading rides the questions a run already asks — `rows` on a name, and `changes` with a flag — rather than adding a `finished` or `archive` action. Two ways to ask "what changes does this project have" is how one of them goes stale.

## 6. Proof is unit, and the machine-level step is a reading

Each behaviour is proven by a unit test over a fixture tree the test builds, with the fixture's checklist copied from a real archived file rather than invented. The reader's word of 2026-11-27: an end-to-end test needs scenarios, so it is either a unit test or it is not written. What the installed machine does after the package is reinstalled and the next process starts is a reading of what the machine already prints (`pi list`, the surface map), recorded as measurement — not a live run driven to make a row close.
