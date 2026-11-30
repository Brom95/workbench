# Proposal

## Why

The machine can already read its own repeated mistakes and does not: `units/self-review/review.mjs` run over this machine's records on 2026-11-29 (111 session records, 39 392 script lines, window since 2026-11-01) named six failure families, said four are covered by named archived changes, and stated two are owed a proposal - a half-applied edit 245 times and an edit without a read 89 times. Nothing starts that reading: its own header says it runs "by hand or by the bridge", the installed extension carries no copy of it (`~/.pi/agent/packages/pi-workbench/units` holds `workbench` only), and no timer or cron exists. Worse, the same reading split at the date the fixes landed shows no improvement: per thousand script lines the rates moved 23 to 33 for the script's own quoting, 5.9 to 12 for a refused argument, 2 to 5 for an edit without a read, before 26 November (25 610 lines) against after it (7 366 lines). And a session that analyses without a governing text spends itself on measuring: in the exploration that wrote this proposal 11 of the 16 standing rules carried 9 634 of 11 262 characters with no check beside them, and the exploring run itself skipped internet research and edited before reading, neither noticed.

## What Changes

- The workbench's existing analysis skill `session-harness-analysis` is extended rather than a second analysis skill written beside it. It gains: the list of instruments that already answer its questions and what each answers; a section that answers whether the standing rules were kept, which replaces the present stance that the rules are read as setting and never as conduct; and the bounded ladder of what a finding may produce, including what a finding may not buy (no new measuring script unless the family named for a measure that could not run has fired).
- Self-analysis opens at two boundaries the reader named on 2026-11-29: a session's settle boundary, and the archiving of a change. The archive boundary already hands the analysis offer and already stands as a computed trigger; the settle boundary gains a computed trigger name, so the skill is carried by a situation the kernel sees rather than offered and hoped for.
- The trigger vocabulary in the workbench kernel gains that name, and the trigger state the kernel computes grows from five names to six.
- The `self-review` capability gains three requirements: the analysis is opened at a boundary; every reported number carries the window it was measured over and the window beside it; and each rule of the standing rules text is answered with the trace that would show it was kept, or named untraceable.
- No new measuring script is written by this change. Every instrument the skill names already sits in this repository.

## Capabilities

### New Capabilities

None. The work belongs to `self-review`, where the machine's own repeated failures are already specified.

### Modified Capabilities

- `self-review` - the analysis is opened at a run boundary or a change archive; a reported number names the window it was counted over and the window beside it; each standing rule is answered with a trace or named untraceable.
- `session-skill-selection` - the situations a skill may name gain the run's own boundary, so the analysis skill is carried at that moment by the machine.

## Impact

- `skills/session-harness-analysis/SKILL.md` - the instrument list, the rules-compliance section, the outcome ladder.
- `units/workbench/kernel.js` - the closed list of trigger names, gaining the run's boundary.
- `units/workbench/index.ts` - the trigger state computed per run, and the carry of the analysis skill at the settle boundary beside the offer the session already gets.
- `units/workbench/` tests beside the code the rows change; `units/self-review/` for the windows beside counts; `measure/skill-offer-and-use.mjs` prices what a carried body costs.
- Spec deltas under `specs/self-review/` and `specs/session-skill-selection/`.
