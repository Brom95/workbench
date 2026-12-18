# Design

## The reading

The door's execute reads the cell's first line before the runtime call: a line matching pi's options-line shape
(`// @options:` followed by JSON - the same prefix pi's codemode source format carries) is parsed, and the one
field the door honours - `timeout_ms`, a positive integer up to the runtime's own MAX_TIMER_MS - is carried to
`runtime.execute` as `timeoutMs`. The parsing stands in a small module beside the runtime (cell-options.js):
the door stays one reading and one carry, and the module's refusal shapes are testable whole.

## The refusals

pi's parser refuses an unknown field by name (`@options only supports ...; got `key``) and a malformed line with
the field bound it carries; the door follows the shape and carries only what it honours: a marker naming
`max_output_tokens` - the built-in door's output field - is refused naming the one field this door carries, so a
script written for the built-in door never runs half-honoured under this one. Malformed JSON, a non-object, a
non-positive or oversized `timeout_ms` answer the same way: a refusal that names the marker's shape, and no cell
runs - a bound the call cannot read is worse than no bound, because the cell would run believing it carried one.

## What the marker does not touch

- The code itself reaches the child whole, the marker line and all: a JS comment runs nothing, and the cell the
  child executes is the cell the model wrote.
- The output bound stays the door's own (maxViewChars and the spill file): `max_output_tokens` belongs to the
  built-in door's answer shape and the door carries no field of it.
- The memory bound and the reset paths stand as they stand: the marker names the cell's clock and nothing else.

## The one sentence

The repl variant's bound paragraph already says "One call is bounded by its own timeout or 300 s by default" - the
sentence becomes reachable with this change, so the paragraph gains the way to name that timeout: a cell that waits
names its wait on its first line, the marker written as the text already writes it. One sentence, no second copy of
the shape: the built-in variant carries its own marker teaching and stays byte-identical.

## The measurement

The door-level test drives the marker through the injectable runtime factory - the shape the env-directory test
carries: a cell carrying `// @options: {"timeout_ms": 5000}` reaches the runtime with timeoutMs 5000, and each
refusal shape answers without the factory ever spawning. The live probe after the install runs a cell with a tiny
timeout and a long sleep and reads the cut's answer: the bound the call named stops the call and names itself.