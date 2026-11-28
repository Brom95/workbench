# The session review says what each family actually counts

> Opened 2026-11-28 by the analysis the reader named ('archive and analyse'). It is queued: no row is written, and
whether it is worked is his decision.

## Why

`bun units/self-review/review.mjs --store=pi-workbench --store=pibot` run 2026-11-28 over 110 session records and
37,144 script answers printed six repeating families:

- the script's own quoting - 927, covered by the archived change named by the review itself: 2026-11-26-a-python-door-shaped-like-bash
- a measure that could not run - 591, owed
- a name written as a tool call - 458, covered by an archived change of the bridge repository
- a refused argument - 252, owed
- a half-applied edit - 243, owed
- an edit without a read - 90, owed

Three of the four owed families cannot be acted on while the classes say less than their names claim.

The biggest owed number is the weakest class. `units/self-review/review-core.js` counts the family 'a measure that
could not run' with the patterns `Cannot find module`, `ENOENT`, `No such file or directory` on any tool answer. Read
the same day over the same records: 593 answers match, split 431 'No such file or directory', 104 'ENOENT', 58
'Cannot find module'. The samples are ordinary readings of a path that is not there - `ls: cannot access
'/media/.../pibot'`, a `grep` over a file the repository does not hold, a read of a path that moved - not measures
that failed to run. The class is named for a measurement that could not run and matches any missing path.

The two edit families count guards firing: `PARTIAL APPLY` (243 answers) and `Edit without read` (90 answers) are the
harness's own refusals. A refusal that fires and is then worked around is a different fact from a refusal that fires
and leaves the tree half-changed, and today the review cannot tell them apart - it reports one number per tool
answer and nothing about what the run did next.

Coverage depends on the call: run with no `--store`, the review prints 'no --store named: nothing is checked for
coverage, so every repeating family is offered' - 6 owed instead of 4 (measured the same day). A run that forgets the
stores is handed a longer proposal list.
## What Changes

- Every family in `units/self-review/review-core.js` carries the shape its patterns match, and the printed line
  names it: a missing path read is its own family, a module the instrument could not load is another.
- The review can say what happened after a guard refusal: the run that repaired the edit and carried on is not
  counted with the run that left the tree half-applied.
- The reading that shows why a family is counted the way it is stands in the repository: for each family the review
  can print the tool answers it matched, so a class claim is checkable without a script written outside the
  repository (the sampling done for this proposal ran in `/tmp/scan-measure-family.mjs` and is not evidence until it
  lives in the tree).
- The review says, in the same line, whether coverage was checked at all: a call with no named store offers every
  family as owed, and that is stated rather than left in a comment line.

### New Capabilities

None.

### Modified Capabilities

`agent-tool-review` - the requirements 'A class the instrument counts says what its pattern matches' and 'A review
records each measurement it rests on in a dated note' are the ones this change would restate whole in its delta, at
the step that works it.

## Impact

`pi-workbench/units/self-review/review-core.js`, `pi-workbench/units/self-review/review.mjs` and
`pi-workbench/units/self-review/review.test.mjs`. No tool of the session changes, so no restart follows from the
work itself.

## Options the analysis left, and what it ruled out

- Opening a change for the two edit families: ruled out for now. The refusal text belongs to the harness's own edit
  tool, which this repository does not own, and the machine rules already carry the behaviour the refusals enforce
  (an edit follows a read; the text meant for replacement is read from the file it will change). What is missing is
  not a rule but the ability to tell a repaired refusal from an unfinished one - that is the third item above.
- Opening a change for 'a refused argument' (252): deferred behind the class fix. The standing measure counts only
  the harness's schema refusal mark, while this project's tools refuse their own arguments in their own words
  ('arrived at the top level of the call'), so the real split of those 252 is unknown until the families say what
  they match.
- A rule about writing the review's samples into the repository: not written. Requirement 'A measurement kept
  outside the repository is not evidence' already carries it.