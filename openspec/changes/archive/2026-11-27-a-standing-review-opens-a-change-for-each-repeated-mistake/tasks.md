# Tasks

- [x] 1.1 The review groups the failures of this machine's session records by family, counting only what a tool answered.
  - Verify: a fixture of two session records carrying a known failure per family, plus an assistant message quoting two failures; the run must group each family across the records and count 7 calls, so a review that counts a run's prose about a failure as a failure, or groups nothing, fails.
  - Evidence: to be attached by the tool that closes the row.
  - Measured 2026-11-27: Red first, in the words the run printed: bun test units/self-review/review.test.mjs answered "0 pass 1 fail 1 error" with Cannot find module './review-core.js' before any of the reading existed. Then the count was wrong in a way that mattered: with the scan reading every record line, the fixture's assistant prose quoting PARTIAL APPLY and a SyntaxError was counted, and the machine reading counted 77 598 script lines over 109 records including every line of a transcript; after limiting the scan to what a tool answered, the fixture counts 7 calls and the machine reading counts 35 037, with 3 pass 0 fail in units/self-review/review.test.mjs.
- [x] 1.2 A family a change already covers is told as covered, naming the change and the file that says it; a proposal that only names the mistake is not coverage.
  - Verify: a fixture store holding an archived change whose text carries the family's guard phrase and a queued proposal that only names another family; the run must name the archived change and its file, and keep the second family owed, so a review that treats a proposal as a guard, or names a change it cannot point at, fails.
  - Evidence: to be attached by the tool that closes the row.
  - Measured 2026-11-27: Red first on the live machine, in the words the reading printed: "covered by [object Object]" and, before that, "covered by proposal.md" - a coverage claim naming no change a person could open - and "an edit without a read ... covered by 2026-11-04-stale-question-controls-and-late-callback-answers", which was a loose word match against a change about something else. The rule now reads only a change that wrote its spec delta or was archived, and the fixture asserts both halves: the archived change is named with the file carrying the phrase, and a family named only by a queued proposal stays owed. bun test units/self-review/ answers 3 pass 0 fail.
- [x] 1.3 A family seen more than once and covered by nothing becomes one proposal; a family seen once does not, and the proposal carries no task rows.
  - Verify: a fixture with one family twice and another once; the run must offer the twice-seen family with its count, the reading that counted it and a suggested change name, and write no `## Tasks` section, so a review that opens a once-seen family or writes a checklist fails.
  - Evidence: to be attached by the tool that closes the row.
  - Measured 2026-11-27: Red first, in the words the run printed: bun test units/self-review/review.test.mjs answered "0 pass 1 fail 1 error" with Cannot find module './review-core.js' before any of the reading existed. The check that a family seen once is not offered, and that the proposal the review states carries no "## Tasks" section, is one of the three that failed against a missing reading and passes now: 3 pass 0 fail.
- [x] 1.4 The reading runs on this machine over its own session records, with no project directory, no running bridge and no live session, and writes nothing.
  - Verify: `bun units/self-review/review.mjs` run with the three store roots named over `~/.pi/agent/sessions` must print the records read, each family with its count, every covered family with the change and file that covers it, and the owed families; a run that needs a project, or names coverage without naming the change and the file, fails.
  - Evidence: to be attached by the tool that closes the row.
  - Measured 2026-11-27: Run on this machine with no project argument and no bridge: bun units/self-review/review.mjs --store=<pi-workbench> --store=<pibot> --store=<pi-translator> printed "session records read: 109, script lines read: 35037", six families with counts (873 quoting, 555 a measure that could not run, 427 a name written as a tool call, 226 a half-applied edit, 224 a refused argument, 77 an edit without a read), three of them named as covered with the covering change and the file it read, and "proposals owed: 3" naming the half-applied edit, the refused argument and the edit without a read. It wrote nothing: git status over the three store roots shows no change from that run.

## Correction after the archive, 2026-11-27

Row 1.2 was closed against a coverage rule that read a change's proposal prose and counted any change holding a spec
delta as coverage. Run against this machine's three store roots that named a family as guarded by a change which only
described it, and named the covering change as "proposal.md" - a claim no one could open. The rule now reads only the
requirement text a finished change wrote (archived, or with every task row closed), and names the change directory and
the file it read. The capability spec at openspec/specs/self-review/spec.md was corrected to say the same, and
units/self-review/review.test.mjs carries a change with a delta and an open row to keep the looser rule from coming
back. Run: bun test units/self-review/ - 3 pass, 0 fail.
