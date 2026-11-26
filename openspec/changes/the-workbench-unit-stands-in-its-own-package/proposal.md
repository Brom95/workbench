# Proposal

## Why

The unit moved out of the bridge checkout on 2026-11-26, and three of its guarantees are only answerable from this
repository: a door's description that points at a script of this repository (session-scan.test.mjs holds that rule -
a pointer whose path does not open is a reader meeting No such file or directory), the token budget of the doors
(measured for the whole machine surface at 34 600 characters of deferred text, a figure this repository now owns a
part of), and the live readings of a planning tree, which read the repository they are run in.

## What Changes

- The door text names the paths of this repository: measure/ for the standing readings, units/workbench/ for the unit.
- The surface budget is measured over this unit's own doors, and the bridge's doors are measured by the bridge's suite.
- The live readings - the checklist guard, the archive audit, the skill-shape scan - read this repository's own
  openspec tree and its own skills directory.

## Capabilities

### New Capabilities

- `planning-doors`: the doors a run uses over its own planning, and what they owe the repository they are installed in.

### Modified Capabilities

None.

## Impact

- units/workbench/index.ts (the descriptions), units/workbench/measure paths in the tests.
- measure/ (session-scan, archive-delta-audit, skill-structure-scan) now read this repository's tree.
- The bridge repository keeps its own budget test for its own doors.