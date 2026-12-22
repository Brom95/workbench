# Design

## Context

`workbench` owns OpenSpec questions, the finding answer and the session inventory handed to other extensions. `stategate` owns the codemode door and its persistent REPL. The current hot paths repeat immutable work: the REPL bridge creates a catalog identity for every cell, the runtime compares that identity with its last synchronization, inventories retain only part of a declaration, OpenSpec batch questions await one another, and small interpreter/version/payload checks repeat earlier reads. The extension boundary itself is not being changed.

## Goals / Non-Goals

**Goals:**
- Remove repeated catalog, declaration, process and payload work while preserving per-cell REPL isolation.
- Make every declaration part needed by discovery travel through the existing inventory path.
- Preserve OpenSpec batch answer order, refusal text and accurate command accounting.

**Non-Goals:**
- Moving functionality between `workbench` and `stategate`.
- Changing the codemode call syntax, adding dependencies, or broadening the existing `surface` answer format.
- Caching mutable per-cell calls, pending calls or cancellation state.

## Decisions

### 1. Catalog identity follows declarations, not cell identity

`makeReplToolBridge` will keep a small immutable catalog cache keyed by a deterministic fingerprint of the complete callable declarations. A cache entry supplies the catalog id and immutable catalog arrays; each cell still receives a fresh bridge with fresh call records and cancellation state. The existing runtime `_syncedCatalogId` check remains the decision point for sending the catalog to a child. A changed fingerprint produces a new catalog id, so the runtime sends the changed catalog before the next cell.

Reusing the whole bridge was rejected because it would share mutable call state. Giving every cell a random catalog id was rejected because it defeats the existing synchronization check.

### 2. Declarations retain their complete shape

Both session inventory implementations will retain `description`, `args`, `actionValues` and `parameters` alongside name and exposure. The workbench finding answer will include `parameters` for a foreign reported tool as well as for its own tools. The stategate REPL discovery entries will carry those same fields to `searchTools` and `api`. The existing `surface` text format is unchanged.

### 3. OpenSpec batch reads use a bounded worker pool

The read path will validate and resolve batch elements first, then run independent `answerOne` operations with a small bounded concurrency. Results will be written back by their original indexes. Exact duplicates with the same action, arguments and resolved root will share one execution and have the same answer copied to each original position; malformed elements and different roots are not merged. `questions` and `answered` continue to describe the requested batch, while `cliRuns` counts actual CLI executions.

An unbounded `Promise.all` was rejected because it can start too many OpenSpec processes. Sequential execution remains correct but does not remove the measured serialization.

### 4. Small repeated checks become cached or single reads

The Python interpreter resolution will be cached by the environment that determines it (`PATH` and platform); a changed `PATH` invalidates it, and a failed lookup is not cached. The OpenSpec install answer will call `installedVersion` once and use that value in both lines. `payloadWithTeaching` will compare the composed block with the existing text and return without assigning when they are already equal, reporting the unchanged action.

## Risks / Trade-offs

- [Risk] A catalog fingerprint omits a field that affects discovery → Mitigation: include every reported declaration field used by the bridge and test each field's invalidation.
- [Risk] Parallel OpenSpec reads contend for the same CLI or store → Mitigation: bound concurrency, preserve result order and measure the batch tests.
- [Risk] A cache survives an environment change → Mitigation: key interpreter resolution by `PATH` and platform and do not cache failed lookups.
- [Risk] Duplicate OpenSpec questions have different roots → Mitigation: include the resolved root in the duplicate key and leave different roots independent.

## Migration Plan

Apply the implementation in both repositories with focused tests first, then run each repository's full test command. On archive, synchronize the `stategate-script-door` delta into the stategate spec root as recorded in the proposal. No data migration is needed; rollback is a revert of the change commits.
