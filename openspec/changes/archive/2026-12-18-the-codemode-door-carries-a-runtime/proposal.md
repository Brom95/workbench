# the codemode door carries a runtime

## Why

The door speaks one language. The agent's shell code and python code live as strings inside JS
cells - every nested quote layer is the pain the reader named. A cell that is natively python or
bash removes the string layer.

The reader's ruling (2026-12-18): the stateful environments join this same change, and the
codemode runtime is assembled on their code - the persistent-environment machinery is built once,
«чтобы два раза не вставать». Non-JS cells carry no tool bridge: the irony he named - the agent
writes its own tools in the native language; for js the tools already stand.

## What changes

- A foundation: one persistent execution environment - spawn a child with cwd and parameters,
  a FIFO queue, the per-cell timeout, the memory watch with reset, the output framing. Built once.
- The codemode runtime: the optional `runtime` argument (js default, python, bash) dispatches a
  cell to a foundation instance + a language harness. Each runtime is a persistent child with its
  own state.
- The python runtime carries a persistent venv under the env directory, the symmetrical stand of
  the node `$REPL_ENV` directory.
- Non-JS cells carry no tool bridge, no discovery globals, no images - they reach the machine
  through the language's own means.
- Powershell is deferred until a named Windows pain.

## The open fork - how much of the working JS becomes the foundation

The JS runtime (`NodeReplRuntime`) already holds the general machinery - spawn, queue, timeout,
memory watch, framing - tangled with JS-only parts (the bridge, images, discovery, the bun
serialization workaround). Two readings of «не два раза»:

- **A, full unification:** extract the general machinery into the foundation; js, python, bash and
  the stateful environments all stand on it. Truly built once - but it refactors the working JS
  runtime, mitigated by the suite and tsc.
- **B, a new foundation for the new runtimes:** build the foundation fresh for python, bash and
  the stateful environments; the JS runtime stands as it stands. Lower risk - but the machinery
  then lives in two places for now.

The reader's «на базе их кода ... чтобы два раза не вставать» reads as A; the cost is the JS
refactor. His word settles it.

## Out of scope

- Cross-runtime state sharing: the runtimes are independent children; they meet at files.
- Images from non-JS cells: the language's own file is the way.
- Powershell: deferred until a named Windows pain.