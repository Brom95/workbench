# Design

## Context

See proposal.md - Why. Two root resolvers stand in this unit: `rootNamed`, which answers a store id, a
sub-project name or a repository path and composes the refusal of a directory above several roots; and
`locateRoot(deps, params.project)`, which knows only the path. Every door uses the first except the change door.

## Goals / Non-Goals

- Goal: one way to name a root across the doors, so a session above several repositories writes the same argument
  to each of them.
- Non-goal: no change to the CLI's store registry and to which ids it holds.
- Non-goal: no new door argument - `store` and `project` already exist on this door; one of them is ignored.

## Decisions

1. **Call `rootNamed` from the change door.** It already answers all three ways of naming a root and already says
   which root it worked in. Rejected: a second resolver inside the change door - the second resolver is what made
   the bug possible, and this repository already states one rule against it.
2. **Forward the store to the CLI as well as running in the resolved root.** `new` already forwards it; `archive`
   does not. Rejected: rewriting a store into a path before the call - the answer would then name a path the caller
   never wrote, and the CLI's own store resolution would be lost.
3. **The mend is written here because the rule is already here** (`openspec-subproject-roots`). The doors' other
   rules stand in the bridge's `openspec-workflow-access`, and the queued change
   `the-tool-specs-move-to-the-extension-that-writes-them` moves that capability here; whatever this change mends
   travels with that move.

## Risks / Trade-offs

- [A store id and a `project` path naming different roots in one call] -> `rootNamed` prefers the store and names
  the root it worked in, so a wrong pairing is visible in the answer.
- [A sub-project name resolves only when the working directory holds that child] -> the refusal names the ids and
  roots it does know instead of running in the session's own directory, which is how the other doors behave today.

## Migration Plan

No deployment step. A session that wrote `project: "<path>"` keeps working; a session may now write
`store: "<id>"` to this door too.
