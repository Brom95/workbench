# Design

## 1. Extend the analysis skill that already stands; write no second one

`skills/session-harness-analysis/SKILL.md` already carries the aim (the harness works faster and fails less),
how one pass over a record is done, and what an outcome may be. What it does not carry is the list of
instruments that answer its questions, and it currently says the rules are read "as the setting the run acted
in, never as a conduct report" - the reader's word on 2026-11-29 is that compliance has to be checked, so that
sentence is what changes. A second analysis skill beside it would put the method in two places and make the
next change choose between them. Rejected: a new `self-analysis` skill; rejected equally: a fifth analyzer
script - the exploration's own slide into ad-hoc scripts is the failure this change is meant to bound.

## 2. The start is a boundary, and the boundary is a situation the kernel computes

The reader named the boundaries: a session's settle boundary, and the archiving of a change. The archive
boundary already exists twice over - `change-archived` is a computed trigger, and the settle boundary already
hands the analysis offer for what the session archived - so the settle boundary gains one computed trigger
name, `run-ending`, taken from the same work state the offer reads (the session made tool calls and is
settling). The vocabulary in `units/workbench/kernel.js` is a closed list, so the name enters there and the
computation in `skillTriggerStateOf` grows from five names to six.

Rejected: a friction counter crossing a bound mid-run. That was the shape this exploration first proposed, and
the reader chose the boundaries instead; `2026-11-13-withdrawn-check-the-run-before-it-settles` shows what a
mid-run guard at the same boundary became - a guard that could only report afterwards. Rejected too: asking the
run at the boundary what it left open. The analysis reads the instruments and writes what they earn.

## 3. Carried body at the boundary, not a hint

The boundary moments are rare: in the window since 2026-11-01, 29 of 75 sessions archived something and 32
carried a compaction, and a session settles once. A body carried at a boundary costs a body per run, against
the measured price of a body carried while a per-step trigger holds (1 082 and 1 067 characters per request
for `reader-message` and `step-over-bound`), and against the 7 123 characters of skill list the average
session already pays. The outcome ladder has to be in front of the run before it finishes, which is what a
carried body does and a hint does not. The hint tier for frequent moments is a separate question, not this
change.

## 4. Rule compliance is answered with a trace, not with another paragraph

`measure/rules-length-budget.mjs` already triages the rules text: 16 rules today, 5 with a test naming them,
11 carrying 9 634 characters with nothing beside them. The skill requires each rule to be answered with the
observable trace that would show it was kept, and three trace kinds already exist unwired: the review's
families for the script-and-edit rules (1 012 quoting failures and 89 edits without a read in the window), the
draft files a run writes in the machine's scratch home for the draft-twice rule, and a search record for the
research-beyond-the-checkout rule. Rejected: writing checks for all 11 untraceable rules inside this change -
the ladder the skill carries forbids patching every rule at once; what is owed is naming the rule untraceable
and choosing between a check, a gate at the step, and a proposal to drop it.

## 5. Outcomes are bounded by size, and the bound is what stops the slide

One sighting: nothing written. A family repeating inside one run: one queued proposal with no task rows, in the
store whose code the mistake lives in. The same reason in three or more sessions: a change with rows in the unit
that holds the code. Covered and still firing: the fix stands where the action happens - refusal text, a gate at
the step, a catalog line. A new measuring script is authorised only by the family named for a measure that could
not run. Every closed row quotes the first failure the test printed and the two rates compared.

## 6. The skill names instruments by the store they live in

The extension is meant to install on machines that are not this one. The instrument list addresses readings as
paths under the store the skill belongs to, never this machine's absolute paths, and a test beside the skill
resolves every path the list names, so a claim about an instrument cannot go stale silently. The published
tests build their own scratch ground rather than reading this machine's records.
