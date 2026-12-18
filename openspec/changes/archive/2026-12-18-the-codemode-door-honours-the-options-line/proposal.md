# Proposal

## Why

The codemode door hands the runtime no timeout: its execute passes { signal, toolBridge } and the runtime arms its
default 300 s (node-repl.ts, resolveTimeoutMs). A cell that waits for the user - a question asked through the
session's question door, where the reader is not always at the computer - is cut at 300 s and cannot save itself:
the timer lives in the parent and the child's protocol knows only output, host_call and done. The teaching for this
wait already stands - the question skill of the bridge names the wait as a first-line `// @options: {"timeout_ms":
...}` marker - but the door never reads the marker: pi's built-in codemode parses it (the pi-codemode source
format), the workbench's door does not, so the teaching is dead in the door it is needed in. The runtime already
carries the per-call timeout (options.timeoutMs, null lifting the bound); what stands missing is the door's reading
of the marker and the carry.

## What Changes

- The door reads the cell's first line: a `// @options:` marker whose JSON carries `timeout_ms` reaches the
  runtime's per-call timeout. The door carries the one field it honours and refuses the rest by name - a marker
  naming a field of another door (`max_output_tokens`), malformed JSON, or a non-positive or oversized timeout
  answers as a refusal naming the marker's shape, and no cell runs.
- The standing text's repl variant teaches the marker beside the bound it names: a cell that waits names its wait
  on its first line. The built-in variant stays byte-identical: it carries the built-in door's own marker teaching
  already.
- The repl-door spec gains the requirement that names the reading and the refusal.

## Capabilities

- **Modified capability: `repl-door`** - the new requirement "The door honours the cell's options line" says the
  first-line reading, the one field the door carries, and the refusal's shape.

## Impact

- units/workbench/index.ts (the door's reading before the runtime call), a small cell-options module beside the
  runtime, units/workbench/standing-prompt.js (the repl variant's sentence), docs/tools.md (one clause).
- A door-level test drives the marker through the injectable runtime factory: the timeout arrives at the runtime,
  and the refusal shapes never reach it. The text test holds the sentence in the repl variant.
- openspec/specs/repl-door/spec.md. No installer change and no new setting: the marker is the call's own first line.