---
name: openspec-exploration
disable-model-invocation: true
description: The exploration every implementation work opens with, and what it owes the record. Use when a change
  is being explored - before its artifacts are written and before any of its rows is worked.
license: MIT
---

# What the exploration owes

The explore step runs before any row of any change is worked, before any artifact beyond the proposal is
written - always, not when the reading looks like it might be needed. Implementation that starts without it is
not worked.

## When this skill applies

A change is being explored: the topic is the reader's named work and nothing of it has been claimed yet.

## What following it consists of

What the exploration has to cover:

- the behaviour the change wants, and what this project's specs and tests already hold for it;
- every file the work rests on, read in this run;
- every fact no local file carries - an upstream behaviour, a harness detail, a package's own API, a number
  the machine has never printed - searched on the internet in the same step, and the engine and its answer
  recorded even when it returns nothing.

An exploration pays for itself in the record, not in memory. What it read, what it measured with the exact
command and the window it measured over, and what it ruled out go into the notes of the row that did the work
(`openspec_write` action=row carrying `files` and `notes`, or `openspec_work` action=note), so the next session
starts from the findings instead of running the reading again. An exploration that changes nothing - the specs
already held the answer - says so in the proposal's Why, and the change keeps no design section it does not need.

## Where this skill ends

It ends when the findings are written down - what was read, what was measured with its numbers, which options
the reading leaves, and what the explore rules out - in `proposal.md` and `design.md`, and no code, test or fix
was written on the way. The reader's word on that reading is what opens the next stage.
