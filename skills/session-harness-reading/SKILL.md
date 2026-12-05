---
name: session-harness-reading
disable-model-invocation: true
description: What an analysis of a finished run reads and with what - the run's own record, the one script beside
  it, and the trace each standing rule is checked against. Use when an analysis of a finished run is being read.
license: MIT
---

# What the analysis reads, and how each rule is checked against it

## When this skill applies

The reader's word has opened an analysis of a finished run and the reading is being taken.

## What following it consists of

Read the finished run's own record once with the ordinary read tools and `units/self-review/review.mjs` beside
it, trace every rule the live rules text carries against that record, and state for each rule whether its trace
held, broke, or cannot exist.

## What the instruments answer

The instrument is the record of the finished run - the JSONL pi wrote for it - read with the ordinary read tools
of the session, and one script beside it: `units/self-review/review.mjs`. Nothing reads the machine's whole
session store to answer a question about one run.

- `units/self-review/review.mjs` - the families the machine's own script failures fall into, how many each
  holds, which a finished change already covers, and which owe a proposal. Look for a family a change covers
  whose count per thousand script calls has not fallen.

## How the rules are checked

The rules the run worked under are part of the record, and they are checked. A compliance summary is not the
point - the point is whether a rule the machine pays for in every request actually holds, and a rule that never
holds is a cost with no behaviour behind it.

For each rule the live rules text carries, the analysis names the trace that would show the rule was kept, runs
that trace over the window it reports, and states for each rule whether the trace held, broke, or cannot exist.
Three traces are already produced by the machine and are unwired:

- `units/self-review/review.mjs` answers the rules about script calls - a script passed as written, an edit
  following a read - through the failure families it counts. A rule with a family counting against it in the
  window is a rule whose trace broke, and the analysis quotes one breaking answer from the record rather than
  describing the rule again.
- The draft files a run writes before an answer, in the scratch home the machine's own rule names, answer the
  rule that a message to the reader is drafted twice. Their presence or absence in the window is read over the
  same record, entry by entry.
- A search call in the record answers the rule that a research step goes beyond the checkout; its absence is
  the trace breaking, and the analysis says what the search was meant to answer.

A rule whose trace cannot exist is named as untraceable with the characters it costs, and receives one of three
outcomes: a check that a test can run, a gate at the step where the action happens, or a proposal to drop the
rule. Writing another paragraph about the rule is none of the three, and neither is writing another rule that
repeats it - the rules text is paid in every request the run sends.

## Where this skill ends

It ends when every rule the live text carries has a named trace with a stated result, and every number in the
reading names the record it came from. What an outcome is, and what a finding buys, belongs to the outcomes skill
the entry names.
