# Proposal

## Why

The reader cancelled the translator on 2026-11-28 and it left the codebase: no service, no installed package, no checkout under the project root. The workbench specification still describes it as one of the things the workbench produced - the Purpose line and the requirement `What the workbench produced keeps its own home` both say the kernel reaches the translator through what it answers. A specification that names a thing the machine no longer has is a defect the next run inherits, and the workbench's own comments in kernel.js and index.ts repeat the same claim.

## What Changes

- The workbench kernel specification stops naming the translator: the requirement that gives each by-product its own tests, specification and installed package speaks of the OpenSpec verbs only, and the Purpose line loses the sentence about the translator.
- The comments in the workbench unit that describe the split of the workbench from the translator are reworded to what is actually in the tree, and the reading that measured a translator store name in an archive call keeps its test as a guard against store confusion rather than as a claim about a translator.
- No behaviour of the workbench tools changes: the OpenSpec verbs keep their own tests, specifications and installed package exactly as the requirement says.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `workbench-kernel`: the requirement `What the workbench produced keeps its own home` is modified to name the OpenSpec verbs alone, and the Purpose text no longer lists the translator among what the workbench built.

## Impact

- `openspec/specs/workbench-kernel/spec.md` in this repository - the Purpose paragraph and one requirement.
- `units/workbench/kernel.js` and two comments in `units/workbench/index.ts`; no tool behaviour, no installed package change, no test outcome changes.
- Nothing else in the project: the bridge half of the cancellation is its own change, `the-bridge-stops-translating-in-both-directions`, in the pibot store.