## Why

The session record of 2026-11-29 (read once through `measure/wrapper-call-scan.py`: 2742 wrapper calls, 16173 seconds of wall time inside them) shows that the time of a run lives in its tail: 32 calls held 10609 of those seconds, and the longest single script ran 1771 seconds. The same reading counts 187 scripts that died (6.8%). A foreground step that names no stop time is what turns one bad command into half a day.

The harness already allows the fix: `pi.on("tool_call")` can block or mutate the input of a call (`docs/extensions.md`, the event table - `tool_call` "can block or mutate input"), and calls made from inside codemode scripts reach the extension today - it is the extension that answers a shell step over source files with the ast-grep redirect. So the bound can be applied where the call is made, not asked of the run.

## What Changes

- The workbench kernel puts a stop time into a shell call that carries none: `WORKBENCH_SHELL_BOUND_SECONDS`, default 120 seconds, and the journal names every call it bounded and the value it put in.
- A call that names its own bound is left alone, however long it is: the bound is a floor under the forgotten case, not a ceiling on a planned one.
- A call that reached the bound is said out loud - in the answer the run gets and in the journal line - so a step cut short is visible instead of looking like a slow machine.
- No new tool and no new measure: this is the behaviour `measure/wrapper-call-scan.py` already counts, made impossible to produce by forgetting.

## Capabilities

### Modified Capabilities

None.

### New Capabilities

None - the requirement joins `machine-script-execution`, which already states how a script of the machine is run.

## Impact

- `units/workbench/index.ts` (the `tool_call` handler) and `units/workbench/kernel.js` if the bound belongs to the kernel rather than the glue.
- A new setting name, `WORKBENCH_SHELL_BOUND_SECONDS`, listed with the others this unit reads.
- Tests beside the wiring in `units/workbench/`; `units/workbench/workbench.wiring.test.mjs` for the handler.
- The number this change expects to move: the seconds held by calls over one minute in a session record - 10609 of 16173 in the reading above - measured by `measure/wrapper-call-scan.py`.