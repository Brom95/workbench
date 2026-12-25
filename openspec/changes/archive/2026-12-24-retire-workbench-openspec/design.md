# Design

## Context

The workbench extension currently registers its OpenSpec tool family in `units/workbench/index.ts`, keeps planning and artifact code in `units/workbench/openspec-core.js`, and ships `skills/openspec-entry` plus tracked `.agents/skills/openspec*` copies. The package manifest also declares `@fission-ai/openspec`. The OpenSpec CLI and its global skills under `~/.agents/skills` already provide the procedure independently of the workbench.

`openspec update --dry-run --json` reports pending refreshes of the global skills; it did not write them. The reader-owned route will name `~/.agents/skills/openspec/SKILL.md`, not the workbench entry skill. There are pre-existing uncommitted edits in this checkout and in pi-stategate; this design does not reset or mix them.

## Goals / Non-Goals

**Goals:**

- Leave one OpenSpec route: the reader's rule and the native CLI skills.
- Keep the workbench's non-OpenSpec tools, standing rules, skills and audit behavior intact.
- Preserve generic helpers that the remaining tools still use.

**Non-Goals:**

- Removing `find_tool` or migrating all machine rules into user rules.
- Rewriting archived changes or performing a global `openspec update` without a separate approval.
- Replacing the whole extension with a new planning framework.

## Decisions

### Use the native CLI as the only procedure owner

The reader rule will say: “When a change alters behavior or a product, use OpenSpec: open `~/.agents/skills/openspec/SKILL.md` and follow the native stage skill it names.” This is preferred to retaining a wrapper because the wrapper duplicates CLI behavior and its generated skill copies. The alternative of keeping the wrapper was rejected; simply deleting the entry skill without adding the reader rule was also rejected because it would leave OpenSpec work without a route.

### Trim the extension registration, not the whole extension

Remove the OpenSpec imports, environment/state handling, tool namespaces, root/store discovery, work-loop and archive hooks from `index.ts`, while retaining the remaining tool registrations and kernel composition. Removing all of `index.ts` would also remove unrelated rules, background and journal tools; keeping the OpenSpec namespaces would preserve the duplication this change removes.

### Split generic helpers from OpenSpec planning code

`openspec-core.js` contains both OpenSpec artifact/planning helpers and generic rule, research and placement helpers used by the remaining extension. Move the generic helpers into a neutral core/helper module and update their imports and tests. Remove only the OpenSpec-specific planning, artifact, capability and goal code. Deleting the whole file would break the rules tool and placement behavior; leaving the file unchanged would keep the old boundary and duplicated procedure.

### Remove generated copies and package wiring together

Remove `skills/openspec-entry`, the tracked `.agents/skills/openspec*` skill copies, the `openspec-entry` row in `skill-call-pairs.js`, the OpenSpec dependency and its installer entries, and update `package.json`, `bun.lock`, installer tests and documentation together. The tracked `.agents/skills/.openspec-target` contains `openclaw own-files`, a marker for another tool's own files; it is not an OpenSpec skill copy and stays unchanged.

## Risks / Trade-offs

- [Risk] Generic helpers are lost with the OpenSpec-named module → Mitigation: move them with their existing tests and run the rules, placement and research checks before removing the old module.
- [Risk] Removing registrations breaks callers or leaves stale skill routes → Mitigation: update the route specs, skill-call table, installer and documentation in the same change, then run the full test and typecheck suites.
- [Risk] Native global skills are stale after the wrapper is removed → Mitigation: use the native skill path in the reader rule and handle `openspec update` as a separate approved write; the dry run is not an implementation step.
- [Risk] Pre-existing uncommitted work is overwritten → Mitigation: make targeted edits only and preserve the other checkout changes.

## Migration Plan

1. Implement the approved change without touching unrelated uncommitted edits.
2. Extract the generic helpers and remove the OpenSpec-specific registration and planning code.
3. Remove the entry skill, generated copies, dependency and installer wiring; add the reader-owned OpenSpec route only through its approved write.
4. Run the workbench tests, typecheck, installer checks and strict OpenSpec validation. Roll back by restoring the affected files from git history; the native CLI remains available independently.
