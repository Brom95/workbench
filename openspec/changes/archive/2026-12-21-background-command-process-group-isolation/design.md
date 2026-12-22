# Design

## Context

The command runner in `units/workbench/background-work.js` spawns `sh -c` for a single-command background task. Before this change, that child inherited the session's process group on POSIX. The queue, delivery and bounds are unchanged; only process-group ownership is in scope. See `proposal.md` for motivation and `specs/background-work/spec.md` for the behaviour contract.

## Goals / Non-Goals

**Goals:**
- Give each POSIX background command its own process group.
- Keep a regression test that compares child and parent process-group ids.

**Non-Goals:**
- Do not change task states, output delivery, queue bounds or tool names.
- Do not claim process-group isolation on Windows; the added requirement is scoped to POSIX.

## Decisions

### Use a detached child on POSIX

Spawn the shell with Node's `detached: true` when `process.platform !== "win32"`. This gives the child a separate process group, so a terminal-generated stop signal sent to the session's group does not reach the background command. This matches the process-group behaviour of pi's own bash runner.

**Alternatives considered:**
- Leave the child in the session group: rejected because Ctrl+Z can suspend both the session and the command.
- Ignore SIGTSTP inside the command: rejected because it changes command semantics and does not isolate the process group.
- Change the queue or delivery mechanism: rejected because the defect is process-group ownership, not task lifecycle.

## Risks / Trade-offs

- A detached child has its own process group, so signal handling and cleanup must continue to target the child deliberately rather than assuming it shares the session group. The existing task end and timeout paths remain responsible for ending it.
- The Windows path is unchanged and is outside the new POSIX requirement; the regression test skips Windows.

## Migration Plan

The installed workbench package is refreshed with the existing installer. A running pi session needs a restart to load the updated runner; no data migration is required.
