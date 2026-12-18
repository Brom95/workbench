# Design

## Decision 1: the mechanism comes out, it is not completed

The measured reading offered three positions: complete the guard over the synchronous half, remove it whole, or hold
it as an async-only friction layer. The removal stands by the reader's ruling of 2026-12-19 («убирай guard»), taken
after the reading showed the guard is not a boundary: the host's bash and the cell's child_process reach the agent's
home without any refusal, and native code under a real Node runtime passes every JS-level wrapping. A mechanism that
covers known JS doors only promises more than it holds, and the texts of this repository - the standing prompt, the
door description, docs - were found promising the split as if it held. The machine follows pi's upstream stance:
repl-mode ships no sandbox and says so, and the workbench's repl door inherits that position.

## Decision 2: the child returns to upstream's shape

node-repl-child.mjs is carried as upstream stands; the guard was a workbench addition on top of it. Removing the
virtual fs modules, the resolve and load hook entries for them, the guard request global and the guard_call message
shape returns the child to the vendored upstream behavior, which keeps the next upstream merge a plain diff.

## Decision 3: the agent's home keeps its other protection

Nothing new protects the agent's home from a cell: the rules texts name agent_rules as the one writing path, the
journal records what ran, and the reader watches - as in every mode of this machine, where the host's bash writes
the home unrefused today. The removal changes no protection the machine holds elsewhere.

## Decision 4: the door description keeps its bounds

The description keeps naming the call shape, the memory bound and the per-cell timeout - the bounds the runtime
actually holds. It loses only the sentence promising the guarded split, so the text promises what the code holds.
