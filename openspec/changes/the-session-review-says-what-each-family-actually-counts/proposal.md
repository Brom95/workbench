# The session review counts a failed measurement, not every missing path

> Opened 2026-11-28 by the analysis the reader named ('archive and analyse'), and narrowed the same day at his word
> after he asked whether it is statistics for the sake of statistics ('Делай'). What it now asks for is one family
> that says what its name claims. The rest of the original proposal is dropped, and the dropping is written below.

## Why

`bun units/self-review/review.mjs --store=pi-workbench --store=pibot` run 2026-11-28 over 110 session records and
37,190 tool answers printed six repeating families, and 'a measure that could not run' stood among them at 600 times
- the second biggest number, offered as a mistake this project owes a change for.

The class is named for a measurement that failed to run and matches any missing path. `units/self-review/review-core.js`
counts it with `Cannot find module`, `ENOENT`, `No such file or directory` on any tool answer. Read the same day over
the same records: 593 answers match, split 431 'No such file or directory', 104 'ENOENT', 58 'Cannot find module'. The
samples are ordinary readings of a path that is not there - `ls: cannot access '/media/.../pibot': No such file or
directory`, a `grep` over a file the repository does not hold - and not measurements that failed to run.

That number cannot be acted on. The standing rules require a failure sighted in a run to be chased in that run, and a
check whose verdict changes between runs is a defect in the check; the family that should point at those cases points
at 535 ordinary readings instead, and the 58 cases where an instrument could not load or a script could not start are
buried in the same count. Everything else in the original proposal only renames counts.

## What Changes

- 'a measure that could not run' matches the shape its name claims: a module the instrument could not load, a script
  the harness stopped (`Script error:`, `error: script "test" exited with code`), a test command that found nothing to
  run. An answer that only reports a path which is not there is counted apart as a plain reading of an absent path and
  is never offered as a family a proposal is owed for.
- The reading can print the tool answers a family matched, so a claim about what a family counts is checked by running
  the reading in this repository instead of by a script written outside it (the sampling behind this proposal ran in
  `/tmp/scan-measure-family.mjs` and `/tmp/pi-workbench-background/`, and is not evidence while it lives only there).

**Dropped from the original proposal.** The split of the two edit families into 'the run repaired it' and 'the tree was
left half-applied': both are refusals of the harness's own editing tool, which this repository does not own, and the
behaviour they worry about already stands in the machine's rules text. The paragraph about coverage depending on the
`--store` flag: it changes the length of a list and nothing a run acts on.

### New Capabilities

None.

### Modified Capabilities

- `self-review`: the requirement 'The machine's own repeated mistakes are read without being asked for' is copied
whole and restated so that each family is counted by patterns matching the shape its name claims, with a new scenario
for an ordinary reading of an absent path.

## Impact

`pi-workbench/units/self-review/review-core.js`, `review.mjs`, `review.test.mjs`. The reading is a script the run calls
from a script, so its text is what the tool surface already declares; no tool signature changes and no restart follows.