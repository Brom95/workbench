# Proposal

## Why

The rules tool takes an arbitrary file path with a scope ritual although the machine holds exactly three rules
places whose paths it already knows - the machine's own text, the reader's global text and the project's local
text. Measured 2026-12-05 in the session that stated this work: three refusals - no file named, then
scope "machine" where the words "every project" stood, then the write - to append one rule to a path the caller
never had to discover.

## What Changes

- agent_rules takes a target - the machine's place, the reader's place, or the project's place - and derives the
  file from it; the scope argument and the file argument leave the contract.
- An optional path argument works only for the project's place and names which project under the working root
  the rule belongs to, when that root holds several (the reader's word of 2026-12-05: the root of this machine
  holds AGENTS.md, pibot and pi-workbench side by side).
- A call that hands a file path is refused and names the target shape; the guards that existed for the shapes a
  fixed target cannot make - the unexpanded ~ path, the relative resolution, the skill file, the source tree -
  leave with them.
- The guards that read the sentence stay: the duplicate refusal, the per-file bound, and the weighing that
  answers a situation a machine skill carries instead of writing it.
- **BREAKING** for a caller that passes file: the refusal names the new shape, and no mapping keeps the old
  acrobatics alive.

## Capabilities

### Modified Capabilities

- `reader-instruction-routing`: the rules tool's call names its place by target instead of an arbitrary file
  with a scope ritual, the local place is named by an optional project path that works for it alone, and the
  skill-file refusal leaves with the shape it could no longer meet.

## Impact

- units/workbench/index.ts - the agent_rules declaration and rulesWriteAnswer carry the target contract.
- units/workbench tests - reader-rule-write.test.mjs and the guards over the refusals migrate to the new shape;
  the removed shapes take their cases with them.
- The openspec_write rule refusal, the tool description and the catalog line name the new shape.
- The installed copy is re-installed and read back after the gate answers over the suite.
