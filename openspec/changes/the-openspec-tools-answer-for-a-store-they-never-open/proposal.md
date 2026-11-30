# Proposal

## Why

On 2026-11-30 a run worked in `<workspace>/pibot_project`, a directory that holds no `openspec/` of its own and contains two OpenSpec roots, `pibot` and `pi-workbench`. The calls it made to the change-recording tool named the store by its **path** (`store: "/media/.../pi-workbench"`). Each answered as though it had worked: a change reported created, rows reported updated, notes reported recorded, a status line reported task counts. None of it reached the repository. The change those calls named, `published-extensions-and-portable-tests`, does not exist under either root, git records no such change, and the store's own CLI answers `Change 'published-extensions-and-portable-tests' not found` while listing the three changes that really stand there. The run's evidence for those rows lived only in its own session record, and it went on building against that phantom record for hours.

The same tool called with the store named by its **registered name** (`store: "pi-workbench"`) behaves correctly: it created this change on disk. Called with no store at all in that same directory it refuses and names what it sees - "this directory holds no openspec/ of its own, and 2 of its sub-directories are OpenSpec roots ... Name the one to work in with store; nothing was read or written." The refusal is a shape the tool already produces. The defect is that a store argument it cannot resolve was accepted by an answer path that then produced plausible content instead of that refusal.

## What Changes

- A change-recording call whose `store` argument names something the tool does not resolve refuses and names the stores it knows before reading or writing anything; it never answers with content it has not written.
- An answer about a row, a note or a status is taken from the files of the named store and reports the store path it read, so the answer can be checked against the checkout.
- Tests stand beside that tool: one over a directory holding no `openspec/` but containing OpenSpec roots, one over a `store` value that is a path rather than a registered name. Each asserts the answer names what it looked at and that no file was written.

## Capabilities

### New Capabilities

- `openspec-record-honesty`: recording a change either writes to a named store or refuses, and an answer about a row, a note or a status traces to a file the tool read.

### Modified Capabilities

- none

## Impact

- The workbench extension's OpenSpec tool surface where the store is resolved, with its tests beside it.
- No change to the OpenSpec stores. The change named in the Why section was never written; the work it described is carried by `the-workbench-extension-installs-on-any-machine`, whose last row closed on disk 2026-11-30.
- No row of this change is written yet: it stands as queued work.
