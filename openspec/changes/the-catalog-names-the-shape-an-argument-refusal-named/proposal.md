# Proposal: the catalog names the shape of each argument a run has been refused on

## Why

A run is handed a catalog of the machine's tools that names each tool and its arguments. Shapes are named for some arguments and not for others, and where they are not named the first call is often the wrong shape and is refused.

This session's own record (2026-11-30T08-56-36-305Z_01a22bab-9ad1-71f2-9658-d4a221c04a57, read once with the tool that runs python) holds 545 script calls and 4 calls refused on an argument's shape, each naming itself in the answer it returned:

- `ast_grep_outline` - "items: expected one of [auto, structure, exports, imports, all]", "view: expected one of [auto, names, signatures, digest, expanded]",
- `python` - "code: expected string, got array",
- `openspec_read` - "action: expected one of [changes, rows, status, validate, show, spec, list, context, instructions, schemas, doctor, linked, stores, templates]",
- `run_measure` - "flags.0: expected string, got object".

The same reading over the window since 2026-11-30 counts 5 refusals over 771 script calls in 8 sessions (0.6 per session); the standing number quoted when the reading was written was 113 refusals over 32 sessions since 2026-11-18, 3.5 per session. The rate has fallen, and what remains is not spread across tools - in this record all four refusals name one argument each, and every one of them is an enumerated value or a container shape.

A reading beyond the checkout, taken 2026-11-30 through Yandex: https://json-schema.org/understanding-json-schema/reference/type - a schema states the shape a value must take rather than only its name; a description that names the name and leaves the shape out leaves the first call to guess.

## What Changes

- Each argument a refusal has named carries its shape in the line the run is handed: the values it takes for `action`, `view`, `items`, and the container it takes for `flags` and `code`. No new argument checks are added and no call is refused differently - the check already exists and already answers in words; what moves is where the shape is written down, so the guess is not paid as a refused call.
- `measure/tool-call-friction.mjs` keeps counting refusals per session and names the arguments they fall on, so the next analysis can compare the same counts after the change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `agent-tool-surface`: the line a run is handed about a tool names the shape of the arguments whose shape has caused refusals.
- `run-behaviour-measure`: the friction reading names the arguments a refusal fell on, not only their count.

## Impact

- `units/workbench/` (the tool descriptions the extension writes into the session): argument lines for `openspec_read`, `run_measure`, `python`, `ast_grep_outline`.
- `measure/tool-call-friction.mjs`: the argument named beside each refusal.
- Nothing an operator can do changes; no tool is taken away or restricted.

> Proposal only, no task rows: the count is small today (0.6 refusals per session), and whether it is worth working now is the reader's word.
