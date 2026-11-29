## Why

The workbench tells a running session what moved in the standing rules, in words, without sending it to read the
rules file. Today the notice that answers a text-level move - the shape the standing text has had since the rules
stopped being numbered - prints the moved lines with a plus or a minus and then closes with "This is what the
standing rules say from here on". For a line that left the text that sentence is false: the run is told, in the
same breath, that the line is gone and that it stands. Measured 2026-11-29 while two rules were moved out onto
skill triggers: the notice carried the removed rule about background work under a minus and the closing sentence
called it the standing text. A run that trusted the notice would put a retired rule back into its own behaviour.

## What Changes

- The notice for a text-level move says, line by line, whether the line left the standing text or stands in it
  now, and its closing sentence describes only what stands.
- A move that only removed text says so plainly and quotes nothing as standing.
- Added text is still quoted whole, as it is today, so a rewritten instruction text can be checked against it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `rules-reach-a-running-session` - a requirement is added: the notice written for a move of plain text names
  which moved lines left the standing rules and which stand in them now. The requirement that hands a running
  session the rule that moved is untouched.

## Impact

- units/workbench/kernel.js - `rulesMovedNotice`, the branch that answers a move with no numbered entry.
- A new test in units/workbench for both halves of the notice; the suite that guards the moved-rule path
  (measure/rules-in-request reading) is re-run unchanged.
- No change to the rules text itself and to no skill: this is about what the machine says when the rules move.
