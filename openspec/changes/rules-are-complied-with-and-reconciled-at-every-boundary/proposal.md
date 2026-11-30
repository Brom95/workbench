# Proposal The rules themselves are individual to the reader (his word of 2026-11-30: "Правила, это то, что индивидуально для пользователя, это не часть поведения расширения"): no row of this change states a rule and no test asserts the content of his file.

## Why

The reader's word of 2026-11-30: «Ты пытаешься сделать это свойством расширения, я же просто хочу получить соблюдение правил независимо от их формулировки. Многое станет проще если мы просто добьёмся постоянного соблюдения правил и сверки с ней».

That names the shape this repository has been getting wrong. Each sighting of a broken rule has produced its own mechanism beside the door that failed - a guard here, a refusal there, a catalog line there - while the rules text itself is paid in every request and nobody answers whether it held. The standing self-review already counts families (a half-applied edit 26 times, a measure that could not run 23 times, an edit without a read 18 times in the window of 2026-11-30), and the session-harness-analysis skill already describes how the rules are checked, including three traces the machine produces and never wires: the failure families over script calls, the draft files a run writes before an answer, and the search calls in the record. None of that reaches the run as an answer about the rules it worked under.

What the reader wants is not another property of the extension. It is compliance: the rules as they stand, checked every run against what the run actually did, with the reconciliation named at the boundaries the run already has.

## What Changes

- A standing reading answers, for the rules the live rules text carries and over a window it names, whether each rule held, broke, or has no trace that could show it - quoting the trace it ran rather than restating the rule.
- The traces are a fixed vocabulary of what a run does - a script handed to a tool, a file written or edited, a message sent to the reader, a search made, a wait inside a call, a scratch ground used, a record written - and a rule is matched to a trace by the shape of the action it governs, not by its wording. A rule that no trace can reach is named with the characters it costs, and receives one of three outcomes: a check a test can run, a gate at the step where the action happens, or a proposal to drop the rule.
- The reconciliation meets the run at the boundaries it already has - the end of a run and the archive of a change - and the run answers it before it closes: for each broken rule it names which of those three outcomes it took.
- The measurement is quoted rather than recounted: the standing self-review families and the existing session readings are read as they are, and each rule carries its count before and after a repair.

## Capabilities

### New Capabilities

No new capability: the change lands in a capability the store already carries.

### Modified Capabilities

- `run-behaviour-measure`: the standing readings answer rule compliance over a named window, and the answer reaches the run at its boundaries.
- `session-skill-selection`: the machine stops computing situations for a skill and carries no body for one (the reader's word of 2026-11-30); what stands in its place is a rule of the reader's own text naming a skill, with the opening of that skill counted once per session.

## Impact

- `units/workbench/kernel.js` and `units/workbench/index.ts`: the trigger vocabulary, the trigger-state computation and the two carry points (run start and the session's own boundary) are taken out; the skills that declared a `triggers:` line no longer carry one. The carriage measured 11,599 characters for one skill at a session's boundary, and that cost is what goes.

- The readings under `measure/` and the self-review reading under `units/self-review/` in the workbench store, and the boundary the workbench kernel already fires at a run's end and at an archive.
- Supersedes the queued finding `a-run-is-told-when-its-own-drafting-stopped` (its drafting count is one entry of the general reconciliation); its directory was removed and its content is carried here.
- The rules text in `~/.pi/agent/RULES.md` is not edited by this change: what changes is that it is answered against the run.
- Numbers this change is meant to move: the family counts above (26, 23, 18), the drafting pairs missing from the scratch draft home (at least one today), and the count of rules with no trace beside them.
