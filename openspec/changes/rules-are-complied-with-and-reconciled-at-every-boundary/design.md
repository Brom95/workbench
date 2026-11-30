# Design

## What the explore step read

- `skills/session-harness-analysis/SKILL.md`, section "How the rules are checked": for each rule the live text carries, the analysis names the trace that would show the rule was kept, runs it over the window, and states kept, broke, or cannot exist; three traces are named as produced and unwired - the failure families from `units/self-review/review.mjs`, the draft files in the machine's scratch draft home, and the search calls in the record. `measure/rules-length-budget.mjs` prints which rules a check in this repository answers; it never reads the draft home or the record.
- `measure/live-rig-check.mjs` and its tests: a standing reading that already answers, item by item, whether the machine matches what the extension promises, and names the path it looked at. Compliance with the rules is the same shape over a window of behaviour rather than over a rig.
- `units/self-review/review-core.js`: families are already keyed by what a script did, not by which rule it broke - the vocabulary the reader asks for is half-built.
- Today's measurements, quoted from the readings rather than remembered: 26 half-applied edits, 23 measures that could not run, 18 edits without a read, 125 quoting sightings over 3842 script calls in the window 2026-11-30; the scratch draft home holds nine draft blocks and the run's later answer sent with none.

## Decisions

1. **One reading, not one mechanism per rule.** The reconciliation is a standing reading over a window. A rule is not given its own guard unless the reconciliation names a gate at the step as the outcome it needs.
2. **A fixed trace vocabulary.** Each rule is matched by the shape of the action it governs - script, write or edit, message to the reader, search, wait, scratch ground, record written - against traces the machine already produces. The wording of a rule never selects a trace; a rule whose action shape has no trace is reported as untraceable with its character cost.
3. **The run answers the reconciliation.** At the boundaries the kernel already fires - end of run, archive of a change - the reconciliation is handed to the run, and the run closes it by naming the outcome it took for every broken rule: a check, a gate, or a proposal to drop the rule. Writing another paragraph about the rule is none of the three.
4. **Numbers come from the readings.** The reconciliation quotes the existing readings and their counts rather than measuring afresh, and carries before-and-after counts beside each repair.
