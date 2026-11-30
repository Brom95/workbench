# Proposal

## Why

Two of this machine's own numbers turn out to describe a different machine than the one that produced them, both sighted on 2026-11-30 while row 1.1 of rules-are-complied-with-and-reconciled-at-every-boundary was worked.

The mode-notice guard measures the run-prompt message against a bound it quotes as measured here. In this checkout the message composes 3807 characters and the guard fails at 3800; in a git worktree of the very same commit c57af21 it composes 3641 and the guard passes. The whole difference is the line naming the directories the surface was counted over: 3 names here (the checkout's units directory, the installed copy's units directory, the installed copy's measure directory), 1 name there. The bound was set against a composition that did not carry the installed copy's directories, and the change that installed those measures (2026-11-30-the-installed-copy-carries-the-measures-its-own-tool-runs, archived) moved the composition without moving the guard. A check whose verdict changes with the ground it is run from is a defect in the check, not weather, and a run in a checkout now pays 166 characters per codemode-only run for directories it does not load its tools from.

The recurring rules reminder (row 1.5 of that archived change) fires on every 6th tool result and the journal says so - "the line reaches the run again at tool call 6, 12, 18, 24, 30, 36, 42, 48, 54" in one session of 2026-11-30. But in a codemode-only session the events it counts include the doors a script calls inside itself, and a door's modified result is handed back into the script rather than to the model: of 17 tool results that session recorded, 1 carried the line as a block of its own; probes at the 12-call and 3-call boundaries showed bash results receiving nothing while a journal result carried the line into the script. The interval the code names is honest about the events it counts and silent about the ground it counts them on.

## What Changes

- The surface line of the run-prompt message names the directories it counted, and the bound its length is held to is measured on the ground the machine actually runs on: a checkout holding an installed copy of itself. Either the composition stops paying characters for directories it does not load its tools from, or the bound moves with the measured figure and the reason named - the guard stops being answerable from one ground only.
- The recurring reminder is expressed in the calls the run reads. A firing that lands on a door inside a script is named as such by the reading, and where the line is placed is decided by the rate at which it reaches a result the run actually reads, not by a count of events the script swallows.
- A measure reports, for a window it names, how often the reminder line reached a tool result as a block of its own and how many firings never reached one, per channel - measure/reminder-before-after.mjs already cuts the channels of carriage; the count of firings joins it.

## Capabilities

### New Capabilities

None. The work belongs to capabilities this store already keeps.

### Modified Capabilities

- `rules-reach-a-running-session` - the recurring reminder is answered for the calls a run actually reads, and the interval it names is stated together with the ground it was counted on.
- `tool-surface-discovery` - the surface line names the directories it counted over, and the bound on the message it composes is measured on a ground that holds what the machine loads.

## Impact

- units/workbench/index.ts - the surface reading and the composed mode message (surfaceReading, modeNoticeText), and the subscription carrying the recurring reminder.
- units/workbench/kernel.js - rulesStepReminder and its interval constant.
- measure/reminder-before-after.mjs and measure/rules-compliance-reading.mjs - the channel counts, and beside them where a firing landed.
- units/workbench/mode-notice-catalog.test.mjs - the bound and the ground it was measured against.
- No rules text is touched by this change, and no row of it is worked yet: it is queued work, opened from two measurements taken during another change's run.
