# Tasks

The change door reaches the root its call names, and the rule says so.

## 1. The door resolves the root it is given

- [x] 1.1 A change opened or archived through a store name lands in that store's repository
  Verify: red first - bun test units/workbench/change-door-root.test.mjs refuses openspec_change { action: "archive", change, confirm, store: "pi-workbench" } with the door's own «No OpenSpec root here» words and 0 CLI runs, and refuses action "new" the same way; green after the mend, with the recorded CLI command carrying the store flag and the answer naming the store's root.
  Measured 2026-11-26: Measured 2026-11-26. Red first, against the door as it stood (bun test units/workbench/change-door-root.test.mjs, 0 pass 3 fail): «AssertionError: the store names the root the open works in: openspec_change: No OpenSpec root here: this directory has no openspec directory and no store is configured. Nothing was created.» Green after the mend - the door resolves its root through rootNamed and forwards a registered store to the CLI - 3 pass, 0 fail in that file, with the recorded archive command carrying «--store pi-workbench» and running with the store's repository as its cwd.
- [x] 1.2 A store the machine does not register is refused with the ids it does know
  Verify: the same file answers 0 fail after a red run in which an unknown store id was answered by a command run against the session's own directory; the refusal names the store asked for, lists the registered ids, and records 0 archive commands.
  Measured 2026-11-26: Measured 2026-11-26. Red first, and worse than the proposal claimed: an unregistered store id did not refuse, it archived in the session's own directory - «AssertionError: the refusal names the store it could not resolve: {"ok":true,"change":{"id":"the-sessions-own-change"}}». Green: the same file answers 3 pass, 0 fail, the refusal now reads «no store named "no-such-store" is registered on this machine; the stores it knows: pi-workbench; the OpenSpec sub-projects of this directory: ...» and 0 archive commands ran.

## 2. The rule names the door

- [x] 2.1 The requirement that states the root argument names openspec_change and the store case
  Verify: red first - openspec validate the-change-door-takes-the-root-the-other-doors-take --type change --strict answers «Change must have at least one delta. No deltas found.»; green after the delta lands, and the copy under specs/openspec-subproject-roots/spec.md holds the heading and the existing scenario exactly as openspec/specs/openspec-subproject-roots/spec.md carries them (quoted counts), with the two new scenarios added.
  Measured 2026-11-26: Measured 2026-11-26 (a measurement, not a test). Red first: straight after opening, openspec validate --type change --strict answered «Change must have at least one delta. No deltas found.» Green: strict validation answers "valid": true, 0 issues. The copy under specs/openspec-subproject-roots/spec.md holds the same heading (heading_same true), keeps the live requirement's 1 scenario in order inside its own 3, and the live block is 502 characters against the delta's 1327 - the difference is the two new scenarios and the sentence naming openspec_change.

## Workflow follow-up

- Archive this change in the pi-workbench root on the reader's named word.
- Re-take openspec_query action=changes with args.store pi-workbench after the archive.
