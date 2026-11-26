# an-extension-writes-its-own-openspec-change

## Why

The units of this machine stand in their own repositories since each-extension-stands-in-its-own-repository (archived 2026-11-26), and two of them are OpenSpec roots. Read 2026-11-26: pi-workbench holds 1 capability (agent-instruction-voice) and 2 active changes; pi-translator holds an openspec/ directory with no spec directory content and no change; the bridge repository holds 24 capabilities.

Three things stop a run from working that way. First, locateRoot (units/workbench/index.ts:423-432) accepts only a directory that itself holds openspec/, so a session started above the repositories - which is what the reader asked for on 2026-11-26 - is answered "no OpenSpec root here" and must carry a path in every call. Second, the store argument is not offered by the doors that write: openspec_write takes project and no store (measured 2026-11-26 - a call with store "pi-workbench" was answered from the bridge repository and refused there for want of a change directory), and inside a batch the argument is dropped outright: one openspec_query carrying a calls list whose every entry named store "pi-workbench" answered with the bridge repository's 10 active changes. Third, the behaviour these extensions own is specified where it is not written: openspec-workflow-access (33 requirements) and agent-tool-review (33) stand in the bridge's spec directory while the doors they describe are installed from pi-workbench.

## What Changes

- A door call names the OpenSpec root it reads or writes: a registered store id, or a path, or the name of a sub-project of the session's own directory. When the session's directory holds no openspec/ and its immediate children do, the answer names the roots it found, each by the directory name that holds it, and refuses until one is named - no call picks a sub-project a run did not name.
- openspec_project { action: "stores" } answers both kinds in one list, each entry marked whether it came from the registry or from the children of the session's directory.
- The store argument reaches every door that writes - openspec_write, openspec_row_close, openspec_work - and every entry of an openspec_query batch, and an unknown id is refused naming the ids the machine knows.
- The run-start briefing names the roots a session can write in, each with its open-row count, so a session standing above several repositories does not spend its first calls hunting for one.
- The relocation of the tool-behaviour specs out of the bridge repository is a separate queued change, the-tool-specs-move-to-the-extension-that-writes-them, opened with this one and holding no rows: it rewrites two capability directories across two repositories and belongs on its own schedule.

## Capabilities

### New Capabilities

- openspec-subproject-roots: a door call names the OpenSpec root it reads and writes, including a sub-project of the session's directory, and a run standing above several roots is told which ones there are.

### Modified Capabilities

None. pi-workbench holds no spec about how a root is found today.

## Impact

- units/workbench/index.ts (locateRoot, rootNamed, knownStores, the briefing and the mode notice) and units/workbench/openspec-core.js, with their tests.
- The next change of pi-workbench or pi-translator is opened and written inside that repository.
- The queued relocation change touches openspec/specs/ of the bridge repository and of pi-workbench.