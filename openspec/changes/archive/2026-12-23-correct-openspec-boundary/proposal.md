# Proposal

## Why

A direct edit to machine-owned entry skills treated every skill as reader-owned documentation and bypassed the OpenSpec pipeline. The correction makes the ownership and effect boundary explicit so a machine behavior change cannot be made as a documentation edit.

## What Changes

- Correct the OpenSpec boundary in `working-with-code`, `openspec-entry`, and `place-the-instruction`.
- Distinguish reader-owned configuration and user skills from machine-owned skills, rules, installers, code, and behavior.
- Require the repository OpenSpec change before a machine-owned skill body is written, with installer synchronization after the change.
- Add the corresponding requirement to `reader-instruction-routing`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `reader-instruction-routing`: add routing by the owner and effect of an instruction change.

## Impact

Affected entry skill sources and their installed copies. No executable code, API, or dependency changes.
