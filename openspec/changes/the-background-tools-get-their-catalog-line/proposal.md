# The background tools are named in the catalog the run-start message carries

## Why

The requirement 'The run-start message names what a ready-made tool replaces in the shell' says the catalog covers
every ready-made tool the process reports and that the machine refuses a tool with no line and no tag. The three
background tools this unit registers - bg_start, bg_status and bg_take - were shipped without a group, so a
script-only session is met with the tail line 'no tag covers: bg_start, bg_status, bg_take - a check over the
catalog fails for these names until a line says what they take over', and no check fails: the case that guards the
rule builds its tool set from a hand-copied list that does not hold them.

## What Changes

- The catalog gains a group for the three tools, with a tag naming the shell work they take over: a job started
  with & or nohup and a poll of the file its output lands in.
- The guard over the tail line is fed the tool names this unit registers - the ones buildTools and the background
  wiring hand to the harness - rather than only a list copied by hand, so a tool added here without a line fails
  the check at the commit that added it.

### New Capabilities

None.

### Modified Capabilities

`agent-tool-review` - it gains one requirement, 'The check over the catalog reads the tools this repository
registers'. The requirement already carried ('The run-start message names what a ready-made tool replaces in the
shell') is left as it stands: its promise already covers every tool the process reports, and what was missing was a
check that reads this unit's own registrations.

## Impact

`units/workbench/index.ts` (the catalog groups), `units/workbench/mode-notice-catalog.test.mjs` (the case that names
the tools this unit registers), and the run-start text every script-only session of this machine is handed.