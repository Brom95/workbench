---
name: session-harness-analysis
description: Analyse a finished run of the agent's own harness for what made it slow or defective, aimed at one
  thing - that the harness works faster and fail less - and turn what is found into a rule, a changed rule, an
  extension, a changed extension, or nothing. Use when the workbench kernel hands a session analysis offer, or
  whenever the reader asks what would make the agent's harness faster or less defect-prone.
license: MIT
compatibility: Any project whose agent works through tools of its own. The reading needs a record of the run.
metadata:
  author: brom
  version: "1.0.0"
---

# Session harness analysis

Everything an analysis finds is aimed at one thing: the harness the agent runs in
works faster and fails less. A finding that does not serve that aim is not a result,
and an analysis that finds nothing worth changing says so and opens nothing. The aim
is not a quota.

## What is read

The session's own record, read once: which tools the run called, how each call ended,
what each cost in wall time, and how many calls failed. The rules the run worked under
are read as the setting the run acted in, never as a conduct report - the reader's word
is that a compliance summary is not what an analysis is for.

What is not the subject: an archived change's checklist or its work record. That change
is finished work, already written.

## How the reading is done

- One pass over the record, with the ground it reads bounded to that record. A reading
  that walks a whole directory or re-runs a command to look at its output twice is a
  defect in the reading, not caution.
- Every number names the file or record it came from and the time it measured.
- A step that could outlive one turn is started in the background and its result read
  when it lands; a bounded foreground step names the bound it stops at.
- Cost is compared against what the same work cost when it was written the other way,
  so the finding is about the form of the step and not about the machine it ran on.

## What an outcome is

An outcome is one of: a rule, a change to a rule, an extension, a change to an
extension, or nothing. Each carries the number it expects to move and how the next
analysis re-measures it. Where a rule and an extension both reach the same friction,
the extension is chosen when the behaviour can be enforced by code and checked by a
test; the rules file is paid in every request, so it gains a sentence only when no
mechanism can hold the behaviour.

## Where this skill ends

It ends when every finding has an outcome named for it - a rule, a change to a rule, an
extension, a change to an extension, or an explicit nothing - and each outcome carries the
number it is meant to move. It ends early when the record holds nothing worth changing:
saying so is a complete result, and opening a change to have one is the failure this skill
guards against.

## Shape of the answer

A finding is reported by what stops happening in the harness once it is worked - that a
step can no longer hang, that a call whose meaning is clear is no longer refused, that a
class of failure now has a number beside it - rather than by the reading that produced
it. Name the record each finding came from in the same breath, and carry a figure only
where it prices a choice. Where a mechanism was looked at and left alone, say that it was
considered and why it stands. Continuous prose in the reader's language; no counts of
steps for their own sake, and no list of which rules the run obeyed.