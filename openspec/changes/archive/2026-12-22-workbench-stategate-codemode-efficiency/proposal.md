# Proposal

## Why

The script door and the workbench repeat work on their hot paths: the REPL rebuilds and resends an unchanged tool catalog, discovery drops parts of tool declarations, OpenSpec reads run sequentially, and small version, interpreter and teaching-payload checks repeat work they have already done. Now that the extension boundaries are settled, these repeated operations can be removed without moving responsibility between `workbench` and `stategate`.

## What Changes

- Cache the immutable REPL discovery catalog by the declarations it carries and synchronize it to a persistent child only when that catalog changes; per-cell calls and cancellation stay per-cell.
- Carry complete tool declarations - description, argument names, action words and parameter schemas - through the session inventory and the script-door discovery surface in both extensions.
- Run independent `openspec_read` batch questions with bounded parallelism, reuse an exact duplicate question once, and preserve answer order, refusals and an accurate actual `cliRuns` count.
- Resolve the Python interpreter once per `PATH`, read the installed OpenSpec version once per answer, and leave a teaching payload untouched when its text is already correct.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tool-surface-discovery`: finding answers and the inventory consumed by script-door discovery carry the complete declaration of a reported tool, including its parameter schema.
- `stategate-script-door`: REPL discovery carries complete declarations and reuses an unchanged catalog instead of treating every cell as a new registry.

## Impact

The change touches `pi-stategate` REPL bridge/runtime, discovery and Python tool code, and `pi-workbench` OpenSpec batch and status code. It adds or updates focused tests in both repositories. The workbench change is the single planning change; the `stategate-script-door` delta is mirrored to the stategate spec root when the change is archived so both repositories keep the same contract.
