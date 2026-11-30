# Proposal

## Why

`units/self-review/review-core.js` counts a family it calls "a name written as a tool call": a script carrying `tools.searchTools`, `tools.describeTool` or `tools.ALL_TOOLS` - the three discovery helpers of the script wrapper written as members of the `tools` object, which is how every other door is reached inside a script. `units/self-review/review.mjs` over the window 2026-11-30 of this session's record counts that family **27 times** over 3842 script calls, and names it as one of the three families still owing a proposal.

The text a codemode-only run is handed already prices the three helpers: index.ts composes "From inside a codemode script, searchTools('what you need the machine to do'), describeTool('<name>') and ALL_TOOLS answer what a script can call" and the character prices of each. What it never says is the contrast the run is guessing at: those three stand bare in the script's own scope, while a named door is reached as `tools.<name>(...)`. Twenty-seven guesses in a day is the run paying to find out which side a name sits on.

## What Changes

- The catalog line a script-only run is handed states the shape in one sentence: a named door is called through `tools.`; `searchTools`, `describeTool` and `ALL_TOOLS` are reached bare, and no `tools.` form of them exists.
- The composition test beside it asserts that sentence stands in the text actually handed to the run, inside the character cap that same test guards.
- The family is re-counted by `units/self-review/review.mjs` over the next window; the number this line is meant to move is the 27.

## Capabilities

### New Capabilities

No new capability: the change lands in a capability the store already carries.

### Modified Capabilities

- `tool-surface-discovery`: the text handed to a script-only run says which helpers are bare and which doors are reached through `tools.`.

## Impact

- The composed catalog line and run-start text in `units/workbench/index.ts`, with the composition test that already guards its character cap.
- No task rows are written here: this stands as queued work, and the row it would deserve is a recommendation the reader names.
