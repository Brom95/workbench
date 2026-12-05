---
name: session-harness-analysis
disable-model-invocation: true
description: Analyse a finished run of the agent's own harness for what made it slow or defective, aimed at one
  thing - that the harness works faster and fail less. Run it only on the reader's word: the workbench kernel
  hands no analysis to a run it was not asked to analyse, and no boundary offers one. Use whenever the reader
  asks what would make the agent's harness faster or less defect-prone.
license: MIT
compatibility: Any project whose agent works through tools of its own. The reading needs a record of the run.
metadata:
  author: brom
  version: "1.0.0"
---

# Session harness analysis

Everything an analysis finds is aimed at one thing: the harness the agent runs in works faster and fails less.
A finding that does not serve that aim is not a result, and an analysis that finds nothing worth changing says
so and opens nothing. The aim is not a quota.

## When this skill applies

The reader asks what a finished run of this machine cost, or what would make the harness faster and less
defect-prone, and his word has opened the analysis - no boundary of the machine offers one.

## What following it consists of

Take his word as the one permission, read the finished run's own record in one bounded pass with the reading
skill the route table below names, turn every finding into an outcome through the outcomes skill the same table
names, and shape the answer for the reader by what the record supports.

## Whose word opens the analysis

An analysis of a finished run begins with the reader's word. No boundary of the machine opens one: a settling
session is handed no analysis and no offer of one, and the name of this skill reaches the run through the
machine rules text. What the analysis reads is the finished run's own record, and it reads it inside the
permission that word gives - one permission per analysis the reader opened - and where his word is absent,
nothing is read and nothing is written.

## What is read

The session's own record, read once: which tools the run called, how each call ended, what each cost in wall
time, and how many calls failed.

What the machine gave the run is part of the record, and is read beside the calls: which skill triggers held,
which skill bodies were carried into the run with them, what those bodies cost in characters, and what the
offered skills cost when no run opened them. The record itself carries these, and the analysis reads them from
that record rather than remembering numbers from an earlier run.

The rules the run worked under are part of the record, and are checked against it; how, and what a rule with no
trace to run receives, is held in the reading skill named below.

What is not the subject: an archived change's checklist or its work record. That change is finished work,
already written.

## How the reading is done

- One pass over the record, with the ground it reads bounded to that record. A reading that walks a whole
  directory or re-runs a command to look at its output twice is a defect in the reading, not caution.
- Every number names the file or record it came from and the time it measured.
- A step that could outlive one turn is started in the background and its result read when it lands; a bounded
  foreground step names the bound it stops at.
- Cost is compared against what the same work cost when it was written the other way, so the finding is about
  the form of the step and not about the machine it ran on.

## Which skill to open for which situation

This file routes and opens nothing itself. Each line names the file the run opens.

| The situation the run is in | Open |
| --- | --- |
| What the analysis reads, with what instrument, and how each standing rule is traced | `~/.pi/agent/packages/pi-workbench/skills/session-harness-reading/SKILL.md` |
| A finding is turned into what the machine writes next, and the answer is shaped for the reader | `~/.pi/agent/packages/pi-workbench/skills/session-harness-outcomes/SKILL.md` |

## Where this skill ends

It ends when every finding has an outcome named for it and each outcome carries the number it is meant to move.
It ends early when the record holds nothing worth changing: saying so is a complete result, and opening a
change to have one is the failure this skill guards against.
