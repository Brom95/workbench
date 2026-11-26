# Proposal

## Why

The queue of 2026-11-23 asked for a selection rule to be added to the machine-skill requirements of the tool-review
spec. The attempt failed on the text itself. Measured 2026-11-26 in openspec/specs/agent-tool-review/spec.md: the
requirement «The machine carries the checklist for its own tools» ends «the four parts a description owes, A review of
the surface SHALL state» - a sentence that stops where another sentence begins - and five of its scenarios carry
headings that are fragments of that one sentence («- and the source of any standard in», «- what that surface costs
every request», «- and must keep a budget for that», «- dated note records», «- A trim that removes a sentence
carrying»), each with a WHEN line repeated verbatim and a THEN line that is the fragment again. Copying this whole
into a MODIFIED delta - which is what this repository's archive rules require of a modified requirement - would carry
the damage forward and issue it as a new requirement. Three changes have already worked around it; the skills-selection
change dropped its planned modification for this reason.

## What Changes

- The damaged requirement is restated whole from the change that introduced it, its scenarios rewritten as the
  sentences they were cut out of, each scenario's WHEN carrying the case it actually tests.
- The spec-shape guard gains the check that would have caught it: a requirement whose text ends where another sentence
  begins, and a scenario heading that repeats the requirement's own name.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- The tool-review capability of this repository, whose checklist requirement is the damaged text.
- The spec-shape capability, whose guard is where the check belongs.

## Impact

- openspec/specs/agent-tool-review/spec.md - the text being repaired.
- units/workbench/spec-shape.test.mjs and the artifact-writing skill - the guard that refuses a cut sentence, so the
  next archive cannot write one.
