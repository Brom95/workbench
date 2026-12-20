# Design

## Context

See proposal.md - Why. The workbench currently registers its own one-shot python tool, and its inventory, catalog and notice tests treat that tool as a workbench registration. The companion pi-stategate change registers the python tool there and adds the repl reminders. The workbench must not advertise a tool it no longer registers, and its catalog and notices must continue to read only the tool surface the process actually reports.

## Goals / Non-Goals

**Goals:**

- Remove the workbench pythonTool registration and its python-tool tests.
- Keep the catalog row and shell-step notice for python only when the process reports a python tool, now supplied by pi-stategate.
- Update inventory, finding-answer and notice fixtures, and mirror the companion stategate-script-door delta.

**Non-Goals:**

- No second python implementation in the workbench.
- No change to the other registered tools or to the rules texts.
- No blocking shell guard and no new routing mechanism; the existing reported-surface reading already provides it.

## Decisions

### D1: Remove the workbench pythonTool and its tests

Delete `pythonTool` from the registered tool set and remove `python-tool.test.mjs` with the behavior that left. Update the inventory and wiring expectations so `python` is no longer claimed as a workbench tool. Alternative considered: keep the workbench tool as a wrapper over pi-stategate; rejected because it would register a second python tool and couple the packages.

### D2: Keep the reported-surface catalog and notice reading

The catalog row for python stays because it describes the work and `toolCatalog` prints it only for a reported tool. `catalogToolOf` and the shell-step notice already name a tool only when `reportedCatalogTools` carries it, so no new routing code is needed. Update the fixtures and comments to treat python as a pi-stategate-registered tool when it is reported, and add the negative case where no python tool is reported: the notice names the finding answer instead. Alternative considered: remove the python catalog row; rejected because a stategate-reported python tool would then arrive as an untagged name and the finding answer would lose the catalog route.

### D3: Keep the specs and docs truthful

Mirror the companion stategate-script-door delta as ADDED requirements in this root's copy of that capability. In `machine-script-execution` and `tool-surface-discovery`, copy the existing requirement blocks and scenarios whole and add the new ownership and reported-python scenarios; revise README.md and CHANGELOG.md so they name pi-stategate as the python tool's home.

## Risks / Trade-offs

- [Fixtures still claim a workbench python tool] → update every inventory, catalog, finding-answer and notice fixture that names python and rerun the whole suite rather than only the edited files.
- [Both packages register python during a partial install] → apply and install the two changes together; the combined test asserts one python registration.
- [A shell step runs python with no python tool reported] → keep the existing finding-answer fallback and pin it with a negative test; the step still runs and its output and exit stand.

## Migration Plan

1. Remove the workbench pythonTool registration and its tests, then update the inventory, catalog, finding-answer and notice fixtures.
2. Run the full workbench suite and typecheck, and validate the change's spec delta.
3. Apply and install the companion pi-stategate change, then measure a python shell step with the stategate tool reported and with no python tool reported.
4. Roll back both changes together if the python tool has to return to the workbench.
