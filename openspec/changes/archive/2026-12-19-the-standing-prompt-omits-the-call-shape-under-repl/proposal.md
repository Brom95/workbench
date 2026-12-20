# Proposal

## Why

Under `repl` the workbench composes its generic stateless call-shape block and `pi-stategate` injects its own persistent REPL teaching. The two blocks overlap and disagree about `return` and the output globals, so the session pays for duplicated instructions and the run can choose a wrong call form.

## What Changes

- Distinguish the measured `repl` mode from the built-in script-only mode when deciding whether to compose the workbench call-shape part.
- Compose that part for the built-in script-only mode as today, but omit it under `repl` so `pi-stategate`'s teaching is the only call-shape source.
- Keep the no-reading behavior and its journal unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `machine-script-execution`: the call-shape part composition requirement distinguishes `repl` from the built-in script-only mode and omits the workbench part under `repl`.

## Impact

- `units/workbench/standing-prompt.js`
- mode-reading and prompt-composition tests
- no changes to the `pi-stategate` runtime; its companion change corrects the `codemode` prompt guidelines
