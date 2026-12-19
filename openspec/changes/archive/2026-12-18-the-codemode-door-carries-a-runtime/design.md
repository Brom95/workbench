# design - stateful tools first, runtimes lazily on the same code

## The reader's ruling

«мы делаем stateful tool bash, python, js ... после этого мы используем этот же код и эти же
процедуры для инициализации runtime-ов. Лениво.» Stateful tools are the foundation; the codemode
runtimes are a thin lazy layer initialised from the same code and the same procedures.

## The foundation - the stateful tools

Three stateful tools - bash, python, js - each a persistent, configurable execution environment.
Created with configuration (cwd, env, parameters), usable across calls: «собери себе что-то вроде
repl и использовать их». They share one persistent-environment core:

- spawn a child and keep it alive between calls, with exit cleanup;
- a FIFO queue of cell starts - a second call chains behind the first, as the JS queue stands;
- the per-cell timeout, armed inside the call's own start so it is cut for execution, not the wait;
- a memory watch that resets the child on the bound and preserves the directory and environment;
- output framing: capture stdout and stderr, cut on timeout, reset on memory, answer in the door's
  shape (text, isError, timedOut, truncated).

The core carries no tool bridge, no images, no discovery - those are the js harness's concerns.

## The three harnesses

- **js:** the persistent JS environment. It keeps the tool bridge, the discovery globals and the
  images - for js the tools already stand. Its machinery is the core the other two share.
- **python:** a persistent namespace; one request per cell; stdout and stderr captured; a traceback
  framed as isError, never a silent cut. It runs under a venv the first use creates at
  `<agentHome>/repl-env/pyvenv`, the symmetrical stand of the node `$REPL_ENV` directory: pip
  installs stand across resets and sessions and import bare.
- **bash:** a persistent shell; one command per cell; the held-process marker pattern automated - a
  marker written after each command, a timeout around the wait, the buffer read back whole; a
  non-zero exit framed as text with its code named.

Non-JS harnesses carry no tool bridge and no discovery globals: a python or bash cell reaches the
machine through the language's own means, and the agent writes its own tools in the native language
- the irony the reader named. The absence is the stand; no special refusal.

## The runtimes - a thin lazy layer

The codemode door's optional `runtime` argument (js default, python, bash) does not build its own
machinery. On the first cell of a runtime it lazily initialises that runtime's stateful tool and
runs the cell in it - the same code, the same procedures. Each runtime is a persistent child with
its own state; calls to the same runtime chain FIFO; calls to different runtimes run in parallel.
An unknown runtime answers a refusal naming js, python, bash; a runtime whose interpreter or shell
is not on PATH answers a refusal naming it.

The js runtime stands as it stands today - the door's existing path - because the js stateful tool
and the js runtime are the same machinery. The refactor that makes the core shared is careful and
covered by the suite; the python and bash runtimes are new harnesses on the core.

## The limits and the marker

The memory bound, the per-cell timeout, the `@options` marker and its refusal shapes stand across
every runtime, as they stand for the js runtime today. The marker's timeout_ms reaches any
runtime's per-call timeout.

## Out of scope

- Cross-runtime state sharing: the runtimes are independent children; they meet at files.
- Images from non-JS cells: the language's own file is the way.
- Powershell: deferred until a named Windows pain.