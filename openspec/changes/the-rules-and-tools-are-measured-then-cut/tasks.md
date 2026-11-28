# Tasks

## 1. The research is written down where a later run can read it

- [ ] 1.1 The inventory of our standing rules and what they cost is written down: the character count of the one rules text, the number of model responses it rides on across the machine's records, and the rules that answer the same question twice.
  Verify: Research row. Evidence: the printed measurement, quoted. What fails if it is wrong: the measure built in group 2 re-prints the same figures from inside the repository, and a difference between the design's numbers and the measure's answer is a defect this change must fix.

- [x] 1.2 Ponytail's ruleset and its measurement machinery are written down as read: the ladder, the never-cut list, the review and audit that read the code the change touches, the behaviour gates with a control arm, and the agentic benchmark with its limits.
  Verify: Research row. Evidence: the files read, named by path, and what each carries. What fails if it is wrong: a rule imported from this reading does something the source text does not say, and the gate in group 3 shows it as no gain.
  Measured 2026-11-28: Read 2026-11-28, in full or in the parts that carry the rules and the measurement: - skills/ponytail/SKILL.md - the ruleset: read the code the change touches first, then the six-rung ladder (needed at all, already in this codebase, standard library or platform, installed dependency, one line, the minimum that works), the never-cut list (trust-boundary validation, error handling that prevents data loss, security, accessibility, what the user asked for), the small test left behind for logic, the `shortcut: <limit>, <when to upgrade>` marker, and the requirement to end the reply with what was skipped or not checked. The levels table lite/full/ultra. - AGENTS.md - the same ruleset as a plain rules file for hosts that read one. - skills/ponytail-review/SKILL.md - review of a change by order of importance (correct, safe, holds under load, tested, fast, lean), reading callers, the functions it calls and the tests, naming the expected load, six finding classes with the lean class broken into delete / reuse / stdlib / yagni / merge / split. - skills/ponytail-audit/SKILL.md - the same reading over a whole repo: map entry points and flows first, rank findings, say which parts were not read. - pi-extension/index.js - the pi adapter: a /ponytail command with mode parsing, a status indicator, and skill aliases sent as user messages. - benchmarks/behavior.yaml - behaviour gates: two arms (no ruleset as the control, and the ruleset), three probes, ten repeats, graded by behavior.js, with the comment 'does the ruleset actually produce its refined behaviors (not just carry the text)'. - benchmarks/README.md and benchmarks/results/ - the agentic benchmark: headless agent per task, 39 tasks, five runs each, arms with and without the ruleset, scored on lines of code, output tokens, cost, time and hidden checks; the single-shot table kept with an explicit honesty note about what its gap does and does not show.

- [ ] 1.3 How our tools are used and how well they answer is written down: calls and errors per tool per month, the share of bash, repeated identical calls, not-ok nested calls, script-failure share, and the wall time questions cost.
  Verify: Research row. Evidence: the measurement quoted as printed. What fails if it is wrong: the measure of group 2 answers with different figures for the same records, and the difference is chased in this change.

## 2. The run measure stands in the repository

- [ ] 2.1 units/self-review gains the run measure: over the machine's own session records it prints, per month, the fields decision 3 names - tools with calls, error answers and durations, bash direct against bash inside a script and its share, script failures, identical repeated calls, not-ok nested calls per tool, question wall time, and the standing rules' characters against the number of model responses.
  Verify: Red first: a case calls the measure over a fixture of records and asserts each named field with its figure - it fails with no such module today. Green: the case passes, and the measure run over the machine's own records answers with the same figures row 1.3 quotes.

- [ ] 2.2 The measure is a ready-made tool of the workbench named run_measure, with the actions all, tools, repeat and cost, declared in the catalog with a line naming the question it answers and the ad-hoc measurement script it replaces.
  Verify: Red first: a case builds the tool surface of this unit and asserts run_measure is registered, declared to the model, and answers its four actions - it fails today because the tool does not exist. Green: the case passes and the catalog line for it names the script reading it replaces.

## 3. Gates: one task under two rules texts

- [ ] 3.1 The arms harness stands in the repository: a scratch git repository, a fixed list of tasks, and headless runs of the same agent under three rules texts - the current one, a candidate one, and an empty one as the control - three runs per arm, graded by the measure and by the repository diff: lines added, lines removed, tests left and passing, tool calls, repeated calls, wall time.
  Verify: Red first: the harness entry point is run and fails with no such file. Green: one task runs in all three arms and the harness prints the graded fields per arm, naming the empty-rules arm as the control.

- [ ] 3.2 The first gate compares the current rules text with a candidate one carrying the imported ladder, the never-cut list and the requirement to name what was skipped, and its numbers are recorded in this change.
  Verify: Run of the harness over the fixed tasks, three runs per arm, with the graded figures quoted per arm. What fails if the candidate is worse: its arm loses on the graded fields and the candidate rules are not adopted; the refusal is written in the row's evidence.

## 4. The rules are cut with the gate's numbers in hand

- [ ] 4.1 The standing rules carry the ladder a run walks before writing code - does it need to exist, already in this code, standard library or platform feature, installed dependency, one line, then the minimum that works - and the list of what is never cut: validation at a trust boundary, error handling that prevents data loss, security, accessibility, and what the reader asked for.
  Verify: Red first: the guard case over the standing text asserts a numbered rule carries the ladder order and the never-cut list - it fails today. Green: the case passes, and the rule says what a run does when it takes a lower rung than the first that holds.

- [ ] 4.2 Every report to the reader names what was skipped or not checked, in the same sentences that name what is unfinished and whose decision it is.
  Verify: Red first: the guard case that reads the report rule asserts the skipped-and-not-checked sentence stands in it - it fails today. Green: the case passes, and a report written under the rule carries one such line.

- [ ] 4.3 Rules that answer the same question are merged: the two about a check that lies and a test a constant breaks, and the two about writing rules. The guard that reads the standing text is edited in the same row and still names every policy it named before.
  Verify: Red first: the guard case asserting the merged text still names each policy the machine acted on - it fails while the pairs stand apart. Green: the case passes, the merged text is read back into the run that merged it, and the character count before and after is quoted in the evidence.

- [ ] 4.4 The standing text carries a character budget the measure prints, and a text over it is refused until a quoted measurement moves the bound.
  Verify: The guard already refuses a standing text over its bound and names the measured figure; the row closes when the bound is the figure the measure prints and the guard names where the figure came from. What fails: a rule written without a measurement, or a bound moved without one.

## 5. Defects the measure sighted in our own tools

- [ ] 5.1 read_symbol answered not-ok in 88 of 502 nested calls. The cause is found and fixed, or the reading that produced the count is shown to be wrong and the count is corrected.
  Verify: Red first: a case reproduces the failing call shape against the tool and fails. Green: the case passes, and the measure's next answer shows the tool's not-ok count gone, or the row's evidence shows the count was miscounted.
- [ ] 5.2 bg_kill answered an error in 7 of 9 calls. The tool is fixed, or the action is refused with a named reason and what to call instead.
  Verify: Red first: a case calls the tool the way the records called it and fails today. Green: the case passes and the answer is a result or a refusal naming the reason and the call to make instead.