# the-change-door-takes-the-root-the-other-doors-take

## Why

The door that opens and archives a change is the one door of this extension that does not read the root its call
names. Read in the code on 2026-11-26 (`units/workbench/index.ts`, the `openspecChange` door): it resolves the
root with `locateRoot(deps, params.project)` and never looks at `params.store`, while every other door resolves
it with `rootNamed`, which reads `args.store` or a top-level `store` - a registered store id or the name of a
sub-project holding an `openspec/`.

Measured twice on 2026-11-26 in the sessions that opened and worked this change:

- `openspec_change { action: "archive", change: "the-translation-service-keeps-its-own-specs", store: "pi-translator" }`
  answered «No OpenSpec root here: this directory has no openspec directory and no store is configured. Nothing was
  created.» - the call ran against this session's own directory, which holds no `openspec/`. The same call with
  `project: ".../pibot_project/pi-translator"` moved the change and synced 10 requirements.
- `openspec_change { action: "new", change: "the-change-door-takes-the-root-the-other-doors-take", store: "pi-workbench" }`
  answered the same refusal, while `openspec_write` with `store: "pi-workbench"` reached the same root without
  difficulty. Opening this change needed the full path.

A store the reading doors answer from and the writing doors answer from, this door drops. The rule is already
written in this repository's own capability; the door is out of compliance with it.

## What Changes

- `openspec_change` resolves its root the way the other doors do - a registered store id, the name of a sub-project
  holding an `openspec/`, or a repository path - and runs its command there.
- `archive` forwards the store to the CLI as `new` already does, so the archive stays the CLI's own answer about
  what it moved and synced.
- A store the door cannot resolve is refused naming that store and the ids the machine registers, and no command
  runs in a directory the call did not name.
- The requirement that states the root argument names the change door among the doors and carries the two cases as
  scenarios.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `openspec-subproject-roots`: `The doors that write take the root argument the doors that read take` names
  `openspec_change` among the doors and gains the archive-through-a-store case and the unresolvable-store refusal.

## Impact

- `units/workbench/index.ts` (the `openspecChange` door) and a test file beside the door's other guards.
- `openspec/specs/openspec-subproject-roots/spec.md` after the archive of this change.
- Every session standing above several OpenSpec roots: an open or an archive asked through a store name stops
  needing the full path.
