# Proposal

## Why

Archiving the two door changes tonight left this repository holding four capability specs, and every one of them
opens with the sentence the archive writes in a Purpose's place: "TBD - created by archiving change ... Update
Purpose after archive." The strict check says so for each - agent-instruction-voice, openspec-subproject-roots,
planning-doors, work-goal-lifecycle - and 8 of 8 items in the tree fail strict validation, three of them for this.
A reader who asks what a capability is for meets a note addressed to whoever archived it.

The same check refused one requirement tonight before the archive ran: "A rest whose reason names the reader's word
is his to lift" carries 560 characters and states three things - the refusal, what the refusal must name, and the
two cases that are not refusals. The archive ran with the warning standing, so the words are now in the main spec.

## What Changes

- A guard in this repository reads every capability spec it holds and refuses a Purpose the archive wrote in a
  placeholder's place, and a requirement whose text carries more than one behaviour.
- Each of the four capability specs states the Purpose its requirements serve.
- The requirement about a rest that awaits the reader's word states the refusal; the cases that are not refusals
  become scenarios of their own.

## Capabilities

### New Capabilities

- `spec-shape`: what a capability spec of this repository owes the reader who opens it - a Purpose someone wrote,
  and one behaviour per requirement.

### Modified Capabilities

- `work-goal-lifecycle`: the requirement about a rest whose reason names the reader's word states one behaviour,
  and the two cases that are not refusals stand as scenarios.

## Impact

- openspec/specs/agent-instruction-voice/spec.md, openspec/specs/openspec-subproject-roots/spec.md,
  openspec/specs/planning-doors/spec.md, openspec/specs/work-goal-lifecycle/spec.md.
- units/workbench/spec-shape.test.mjs (new): the guard over this repository's own specs.
- No change to the doors: this is the shape of what they write down, not what they answer.
