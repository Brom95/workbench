# Proposal

## Why

A harness call can leave the chat as ordinary assistant text instead of becoming a tool call. The existing correction recognizes only <tool_call> markup, so a bracket-shaped call such as [TOOL_CALLS]name[ARGS]... is not corrected and the run ends without another request. This is a text-call problem, not an argumentsError response.

## What Changes

- Extend the existing written-call correction in pi-stategate to recognize bracket-shaped harness call markup as well as <tool_call> markup.
- Keep recovery inside the run with a correction message and one continuation request; do not rewrite error responses or rely on argumentsError.
- Replace the earlier targeted patch and add regression tests for bracket markup with valid and malformed arguments and for ordinary prose.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- stategate-script-door: extend coverage of calls written as text to bracket-shaped harness markup.

## Impact

- pi-stategate units/stategate/index.ts and its tests.
- OpenSpec planning in the pi-workbench store.
