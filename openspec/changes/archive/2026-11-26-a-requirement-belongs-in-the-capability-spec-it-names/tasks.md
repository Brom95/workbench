# Tasks

## 1. One capability per requirement


- [x] 1.1 The spec-shape guard names a requirement title that stands in two capability specs
  Verify: bun test --timeout 30000 units/workbench/spec-shape.test.mjs fails first with both duplicated titles named; the failure is quoted from the run against the tree as the archive left it.
  Measured 2026-11-26: Red first (bun test --timeout 30000 units/workbench/spec-shape.test.mjs against the tree the archive left): «(fail) no requirement title stands in two capability specs of this repository (1.1)» printing «"A capability spec of this repository states a Purpose someone wrote" stands in spec-shape and work-goal-lifecycle» and «"A requirement states one behaviour" stands in spec-shape and work-goal-lifecycle» - 2 pass 1 fail before the removal, 3 pass 0 fail after, whole repository 370 pass 1 skip 0 fail over 30 files.
- [x] 1.2 work-goal-lifecycle keeps only the requirements about a change's goal
  Verify: openspec/specs/work-goal-lifecycle/spec.md answers 2 requirement titles, both about a goal; the guard's duplication case answers 0 fail; the change's own strict validation names the two removals.
  Measured 2026-11-26: openspec/specs/work-goal-lifecycle/spec.md now answers 2 requirement titles - "A goal reason written in the reader's voice names the hand the record carries" and "A rest whose reason names the reader's word is his to lift" - both about a change's goal; the guard's duplication case answers 0 fail; openspec validate a-requirement-belongs-in-the-capability-spec-it-names --type change --strict --json --store pi-workbench answers valid true with the REMOVED delta naming both titles and their reason.
- [x] 1.3 The capability the last archive created gets the Purpose it was left without
  Verify: the guard's Purpose case answers 0 fail naming no spec, and openspec validate --all --strict --store pi-workbench reports no placeholder-Purpose warning.
  Measured 2026-11-26: openspec/specs/spec-shape/spec.md opens with a two-sentence Purpose naming what the capability is for; the guard's Purpose case answers 3 pass 0 fail naming no spec (it failed minutes earlier with «spec-shape: its Purpose is the sentence the archive wrote in its place - "TBD - created by archiving change a-capability-spec-states-its-purpose-and-one-behaviour."»).