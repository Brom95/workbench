# Proposal

## Why

Archiving `a-capability-spec-states-its-purpose-and-one-behaviour` tonight applied 4 ADDED requirements and 0
MODIFIED. Two of them - "A capability spec of this repository states a Purpose someone wrote" and "A requirement
states one behaviour" - belong to the new `spec-shape` capability, and they landed in
`openspec/specs/work-goal-lifecycle/spec.md` as well as in `spec-shape`, because the delta file written for
work-goal-lifecycle carried an `## ADDED Requirements` section that was meant for the other capability. The spec of
a goal's lifecycle now holds four requirements, two of which are about the shape of a spec, and the same two titles
stand in two capability specs.

Nothing in the tree said so until the guard was written: strict validation passed the change, the archive reported
success, and the mistake was visible only by reading the spec.

## What Changes

- The guard over this repository's capability specs also refuses a requirement title that stands in two of them.
- The two requirements about the shape of a spec come out of `work-goal-lifecycle`, which keeps the two that are
  about a change's goal.
- `spec-shape`, the capability the last archive created, gets the Purpose it was left without.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `spec-shape`: the guard's rule about one capability per requirement is the third rule of the same file, and the
  capability's own Purpose is written.
- `work-goal-lifecycle`: two requirements about the shape of a spec are removed from it.

## Impact

- openspec/specs/work-goal-lifecycle/spec.md - two requirements removed.
- openspec/specs/spec-shape/spec.md - its Purpose written.
- units/workbench/spec-shape.test.mjs - the duplication case.
- No door changes: the mistake was in an artifact this session wrote, not in what the doors answer.
