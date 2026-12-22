# Proposal

## Why

A background command started by the workbench currently shares the session's process group on POSIX. A terminal stop such as Ctrl+Z therefore sends SIGTSTP to the background command as well as to the session, which can suspend the session and break the TUI. The process-group isolation already landed in the command runner needs a durable specification guarantee and a regression scenario.

## What Changes

- Add a POSIX process-group isolation requirement to the existing `background-work` capability.
- Keep the existing background-task queue, delivery and bounds requirements unchanged.
- Record the regression test and the typecheck/test evidence for the isolation change.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `background-work`: add a requirement that a POSIX background command starts outside the session's process group, so a stop signal aimed at the session does not suspend that command.

## Impact

- `units/workbench/background-work.js`: POSIX command spawning uses its own detached process group.
- `units/workbench/background-work.test.mjs`: regression coverage compares the child and parent process-group ids.
- No new dependency, tool name or public API is introduced.
