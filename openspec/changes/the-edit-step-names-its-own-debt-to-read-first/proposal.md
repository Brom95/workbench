# Proposal: the edit step names its own debt to read first

## Why

The machine's rules text says a file the run is about to edit is read first, and the reading over the records answers that rule: `measure/rules-compliance-reading.mjs` through run_measure, 2026-11-30, window since 2026-11-18 (61 sessions, 29 727 trace events) counts the trace `edit-follows-read` broken 733 times over 4 011 traces - the rule with the most breaches this machine measures.

The reading written today over the same window (`measure/skill-offer-and-use.mjs`, row 1.9 of rules-are-complied-with-and-reconciled-at-every-boundary) names the same shape as a situation with no skill standing behind it: `edit-without-a-read-before-it` stands in 23 runs across 1 581 calls, and the only skill body named to those runs that speaks about it is the one about analysing a finished run - no skill of this machine is aimed at the act itself.

This session carries its own instance, quoted from its record: a test file was created and then edited without being read back, and two edit calls failed on text written from memory.

The debt already exists in the machine's own vocabulary - the edit step carries "a read of the file taken before the edit" among what it owes - but nothing composes it at the edit step: today a run hears the reminder it owes when it closes a row of a plan, not when it edits a file.

A reading beyond the checkout, taken 2026-11-30 through Yandex: https://arxiv.org/abs/2307.03172 (Lost in the Middle) - what a model attends to falls off for text buried in the middle of a long context; the standing rules text is paid in every request and sits far from the call it governs, while a line written in the answer of the call itself is at the place the run is working in.

## What Changes

- The answer of a call that edits or writes a file carries the line the machine already holds for that step: which rule the step owes, and that the debt is a read of that file. It is a reminder in the answer, not a refusal - the call goes on doing what it was asked to do, and nothing is blocked.
- The same line is named for the step that puts a question to the reader and for the step that sends a message, where the drafting pair stands today with no reminder at the step.
- `measure/skill-offer-and-use.mjs` and `measure/rules-compliance-reading.mjs` keep counting the situation and the trace, so the next analysis compares 733 breaches over 4 011 traces with what the reminders leave behind.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `rules-reach-a-running-session`: the reminder written at a step reaches the edit step and the drafting steps, not only the step that closes a row of a plan.
- `run-behaviour-measure`: the situation reading answers the runs that carry the blind edit and the single-act draft, beside the trace count it already gives.

## Impact

- `units/workbench/index.ts`, `units/workbench/kernel.js`: the debt composed at the edit and drafting steps.
- `skills/ask-the-master/SKILL.md`: the drafting stage named where the question is prepared.
- `measure/`: nothing new is measured that the standing readings do not already count.
- Nothing an operator can do changes; no call is refused, no message is stopped.

> Proposal only, no task rows: opening the rows and writing anything into the rules text stay the reader's named word.
