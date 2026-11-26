# the-tool-specs-move-to-the-extension-that-writes-them

## Why

Two capabilities of the bridge repository describe doors that are not installed from the bridge. Read 2026-11-26 with openspec_query action=list: `openspec-workflow-access` holds 33 requirements and `agent-tool-review` holds 33, in <workspace>/pibot/openspec/specs, while the OpenSpec doors and the review skill they govern are written and installed from <workspace>/pi-workbench (the unit that stands in its own repository since each-extension-stands-in-its-own-repository, archived 2026-11-26).

The cost is visible in this change's own history: the writing door's rule about capabilities had to be mended twice on 2026-11-26 - the behaviour and its tests in pi-workbench (commit 8f35d16, rows 1.1 and 1.2 of an-extension-writes-its-own-openspec-change) and the spec text in the bridge as a second change (a-change-opens-a-capability-its-project-lacks, commit 0dec815). One behaviour, two repositories, two archives, in a fixed order.

## What Changes

- The requirements of `openspec-workflow-access` and `agent-tool-review` that state what the workbench doors do move into pi-workbench's own specs, copied whole and archived there.
- The bridge carries the matching removals in a change of its own, so its spec directory stops describing code it does not hold.
- Requirements about the bridge's own doors - the restart door, the journal door, the session handoff - stay where they are, in the bridge.
- The queued change `the-translation-service-keeps-its-own-specs`, opened in pi-translator on 2026-11-26 by the same door path, is the third unit doing the same work for its own service.

## Capabilities

### New Capabilities

- `openspec-workflow-access` and `agent-tool-review` in this repository: the same behaviour, stated where the code that answers it lives.

### Modified Capabilities

None here. The removals stand in the bridge repository as its own queued change.

## Impact

- `openspec/specs/openspec-workflow-access/` and `openspec/specs/agent-tool-review/` here, created by the archive of this change.
- The bridge repository: a queued change with REMOVED requirements for the same two capability directories, archived after this one so the text is not lost between the two.
- No code changes: the doors, their guards and their tests stay where they are.