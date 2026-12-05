---
name: session-harness-outcomes
disable-model-invocation: true
description: What an analysis may write on its own and what waits for the reader's word - a rule, a changed rule,
  an extension, a changed extension, a skill carried by a named trigger, or nothing - and the shape the answer
  takes. Use when a finding of an analysis is being turned into a result.
license: MIT
---

# What an outcome is, and how the answer is shaped

## When this skill applies

A finding of an analysis has been read and has to be turned into what the machine writes next.

## What following it consists of

Size the finding against the record it came from, name one outcome for it - a rule, a change to a rule, an
extension, a changed extension, a skill carried by a named trigger, an extension prepared for another machine,
or an explicit nothing - and shape the answer for the reader by what stops happening in the harness once the
finding is worked.

## What an outcome is

An outcome is one of: a rule, a change to a rule, an extension, a change to an extension, a skill carried by a
named trigger, an extension prepared so another machine can install it, or nothing. Each carries the number it
expects to move and how the next analysis re-measures it. Where a rule and an extension both reach the same
friction, the extension is chosen when the behaviour can be enforced by code and checked by a test; the rules
file is paid in every request, so it gains a sentence only when no mechanism can hold the behaviour.

A behaviour that belongs to a run only while a situation stands is offered as a skill with the trigger that
carries it. The choice is priced, not felt: the characters the body pays while the trigger holds are set beside
the characters the rule it replaces paid in every request, the cheaper side is taken, and the reading that
decided it is named. Where the trigger the finding needs is not computed by the machine, that is said, and the
rule stays until the vocabulary grows.

How big a finding is decides what it buys, and the bound is what keeps an analysis from spending itself on
measuring. What an analysis writes on its own is one thing: a proposal per finding - the mistake, the reading
that counted it, its count - carrying no task rows, opened in the store whose code the mistake lives in.
Everything bigger is named and recommended, not worked: opening a change with task rows, working those rows and
writing rules text wait for the reader's named word - and once he has given that word to a change's explore, its rows
and its archive are the change's own work, said in `skills/openspec-pipeline/SKILL.md`.

- A single sighting: nothing is written, and that is a complete result.
- A shape that repeats inside one run, or the same reason in three or more sessions: the proposal, with the
  shape it recommends named in it - a rule, a change to a rule, a skill carried by a named trigger, a change to
  an extension, a gate at the step where the action happens - and the row it would deserve, written as a
  recommendation the reader names.
- A family a finished change already covers and still counts: the recommendation is a fix where the action
  happens - the refusal a tool answers, a gate at the step, a line in the catalog the run is handed - rather
  than another reading of the same record.
- No new measuring script: the machine reads its runs with the record and `units/self-review/review.mjs`.
- A rule or a change to a rule that the reader's named word has cleared is written with `agent_rules`, which
  answers the home the sentence was placed in and the fact that choice was read from; a rules text is never
  edited by hand.

An extension is prepared for another machine when the finding is about what the extension assumes about the rig
it runs on - the paths it names, the agent home it expects, the build of pi it is loaded into. The outcome then
says what a stranger's install has to be able to do, and what it currently cannot.

## Shape of the answer

A finding is reported by what stops happening in the harness once it is worked - that a step can no longer hang,
that a call whose meaning is clear is no longer refused, that a class of failure now has a number beside it -
rather than by the reading that produced it. Name the record each finding came from in the same breath, and carry
a figure only where it prices a choice. Where a mechanism was looked at and left alone, say that it was
considered and why it stands. Continuous prose in the reader's language; no counts of steps for their own sake,
and no list of which rules the run obeyed.

## Where this skill ends

It ends when every finding has an outcome named for it - a rule, a change to a rule, an extension, a changed
extension, a skill carried by a named trigger, an extension prepared for another machine, or an explicit nothing
- and each outcome carries the number it is meant to move. It ends early when the record holds nothing worth
changing: saying so is a complete result, and opening a change to have one is the failure this skill guards
against.
