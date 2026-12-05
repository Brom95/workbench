---
name: openspec-exploration
disable-model-invocation: true
description: The exploration every implementation work opens with, and what it owes the reader. Use when the
  reader's named work is being explored - before any change of it exists and before any of its rows is worked.
license: MIT
---

# What the exploration owes

The explore step runs before any row of any change is worked and before any artifact of it is written -
always, not when the reading looks like it might be needed. Implementation that starts without it is not
worked.

## When this skill applies

The topic is the reader's named work and nothing of it has been claimed yet - no change exists to be explored,
and the reading may end owing no change at all.

## What following it consists of

What the exploration has to cover:

- the behaviour the change wants, and what this project's specs and tests already hold for it;
- every file the work rests on, read in this run;
- every fact no local file carries - an upstream behaviour, a harness detail, a package's own API, a number
  the machine has never printed - searched on the internet in the same step, and the engine and its answer
  recorded even when it returns nothing.

An exploration pays for itself in the reader's hands, not in memory. What it read, what it measured with the
exact command and the window it measured over, and what it ruled out is answered to the reader as the findings
of the step, who judges them. The artifacts that carry them - proposal.md's Why naming the measured fact,
design.md's options with what was rejected - are written only after his word. The notes of the row that does the
work (`openspec_write` action=row carrying `files` and `notes`, or `openspec_work` action=note) then start from
the findings instead of running the reading again. A reading that owes no change - the specs already held the
answer, or the reasoning leads to no work - creates nothing: no change is opened, and the answer stands as the
finding.

## Where this skill ends

It ends when the findings reach the reader - what was read, what was measured with its numbers, which options
the reading leaves, and what the explore rules out - answered to him for his judgment, and no change, code, test
or fix was written on the way. His word on that reading is what opens the next stage: the creation call carries
it (`openspec_change` action=new with `whose` and `reason`), and the artifacts carry the findings only after it.
