# tasks - stateful tools first, runtimes lazily on the same code

## The foundation - the shared core and the stateful tools

- [x] The persistent-environment core: spawn and keep a child between calls, a FIFO queue of cell
      starts, the per-cell timeout armed inside the call's own start, a memory watch that resets on
      the bound and preserves the directory and environment, output framing answering in the door's
      shape; `execute` / `reset` / `close`. Built once - the js, python and bash stateful tools and
      the runtimes all stand on it.
  Measured 2026-12-18: units/workbench/repl/persistent-env.ts: PersistentEnv (state store) + ChildRunner (language's face) own child lifecycle, FIFO queue, per-cell timeout with interrupt escalation, memory watch + reset, output framing. 7 core tests pass (persistent-env-core.test.mjs); suite 774 pass 0 fail; tsc clean.
- [x] The stateful tool js: a persistent JS environment keeping the bridge, the discovery globals
      and the images; configurable (cwd, params), usable across calls - «собери себе repl».
  Measured 2026-12-18: The js stateful tool is NodeReplRuntime (units/workbench/repl/node-repl.ts) - design.md names the js stateful tool and the js runtime as the same machinery, standing as the door's existing path. It is a persistent JS environment keeping the tool bridge (repl-tool-bridge.js), the discovery globals and the images (images.ts); configurable (cwd, envDir, defaultTimeout, maxMemoryMiB) and usable across calls. Measured: repl-core.test.mjs (a second call reads the value the first defined; a captured image is answered under either host) and the-repl-runtime-queues-a-second-call.test.mjs (FIFO queue sees the first call's state; close refuses a queued call) pass; suite 780 pass 0 fail, tsc clean. The shared-core refactor for js is deliberately not forced - the design keeps the js runtime as it stands.
- [x] The stateful tool python: a persistent-namespace environment under the venv; configurable,
      usable across calls; no bridge.
  Measured 2026-12-18: units/workbench/repl/python-runner.ts (PythonRunner: persistent python3 over stdio driven by the embedded harness, configurable cwd/interpreter) standing on the persistent-env core; python-stateful-tool.test.mjs 3 live tests pass (state stands across cells, multi-line cell, raising cell framed as isError); suite 780 pass 0 fail, tsc clean. Runs under the system interpreter now; the venv it will run under is the dedicated venv row.
- [x] The stateful tool bash: a persistent-shell environment; configurable, usable across calls;
      no bridge.
  Measured 2026-12-18: units/workbench/repl/bash-runner.ts (BashRunner: stdio marker-pattern transport, persistent bash between calls, configurable cwd, stderr tail framed on non-zero exit) standing on the persistent-env core; bash-stateful-tool.test.mjs 3 live tests pass (state stands across cells, cell runs in cwd, failed command frames error); suite 777 pass 0 fail, tsc clean.
- [x] The runtimes' lazy initialisation: the codemode door's `runtime` argument lazily initialises
      the matching stateful tool on the first cell and runs the cell in it - the same code, the
      same procedures.
  Measured 2026-12-18: units/workbench/index.ts replDoorTool: the runtime argument lazily initialises the matching stateful tool - js keeps the door's existing ensureRuntime/NodeReplRuntime path, python and bash stand on the shared core via ensureStatefulEnv (a PersistentEnv over PythonRunner/BashRunner, spawned on the runtime's first cell and kept across the session's calls). the-codemode-door-dispatches-a-runtime.test.mjs: js default keeps state across calls; python and bash each keep state across calls in their own persistent child. Suite 785 pass 0 fail, tsc clean.

## The runtime argument and dispatch

- [x] The door's execute reads an optional `runtime` field: `js` (default), `python`, `bash`.
  Measured 2026-12-18: units/workbench/index.ts: the door's parameters carry an optional runtime field (enum js, python, bash) and execute reads it, defaulting to js. the-codemode-door-dispatches-a-runtime.test.mjs: a cell with no runtime field runs in js. Suite 785 pass 0 fail, tsc clean.
- [x] The door dispatches the cell to a persistent child of that runtime; unknown runtime and
      unavailable runtime answer the named refusals.
  Measured 2026-12-18: units/workbench/index.ts: execute dispatches the cell to the runtime's persistent child; an unknown runtime answers a refusal naming it and the three runtimes, and a runtime whose interpreter/shell is off PATH (or whose runtimeAvailable seam says no) answers a refusal naming it - both run no cell. the-codemode-door-dispatches-a-runtime.test.mjs covers all four dispatches + both refusals. Suite 785 pass 0 fail, tsc clean.
- [x] A per-runtime child registry and a per-runtime FIFO queue; calls to different runtimes run
      in parallel.
  Measured 2026-12-18: units/workbench/index.ts: the door keeps a per-runtime child registry (the js NodeReplRuntime, pythonEnv, bashEnv - each its own persistent child) and each python/bash child carries the core's per-runtime FIFO queue (persistent-env-core.test.mjs: a second call chains behind the first in the same child); calls to different runtimes are distinct children with no shared lock, so they run in parallel. the-codemode-door-dispatches-a-runtime.test.mjs shows python and bash each standing in their own child. Suite 785 pass 0 fail, tsc clean.

## The python harness

- [x] The python harness script: persistent namespace, one request line per cell, stdout and
      stderr captured, the answer in the door's shape (text, isError, timedOut); a traceback is
      framed text, never a silent cut.
  Measured 2026-12-18: The harness is PY_HARNESS in python-runner.ts: one base64 request line per cell, exec in a namespace that stands between cells, cell stdout+stderr captured and re-emitted, answer marker carries status (ok/error/decode_error/exit) framed by the core into the door's shape; a raising cell frames its traceback as isError (python-stateful-tool.test.mjs). Suite 780 pass 0 fail, tsc clean.
- [x] The door spawns the harness under the venv's interpreter and keeps the child.
  Measured 2026-12-18: units/workbench/index.ts: ensureStatefulEnv("python") passes the session's env dir (deps.replEnvDir) to PythonRunner, which runs the harness under the venv interpreter at envDir/pyvenv (ensurePythonVenv) and keeps the child in pythonEnv across the session's calls. the-codemode-door-dispatches-a-runtime.test.mjs: the door spawns python under the venv at the session's env dir (sys.prefix is the venv) and keeps the child (state stands across calls). Suite 788 pass 0 fail, tsc clean.
- [x] The venv: created on first use at `<agentHome>/repl-env/pyvenv`, reused after; pip installs
      stand across resets and sessions and import bare.
  Measured 2026-12-18: units/workbench/repl/python-runner.ts ensurePythonVenv(envDir): the venv is created on first use at envDir/pyvenv (python3 -m venv) and reused after (the interpreter's existence is the check); the door names envDir = deps.replEnvDir() = <agentHome>/repl-env. venv-persistence.test.mjs: the venv is created on first use and reused across sessions (sys.prefix identical), and a pip install stands and imports bare in a later session. Suite 788 pass 0 fail, tsc clean.

## The bash harness

- [x] The bash harness script: persistent shell, one command per cell, stdout and stderr
      captured, the answer in the door's shape; the held-process marker pattern automated; a
      non-zero exit is text with the exit code named.
  Measured 2026-12-18: units/workbench/repl/bash-runner.ts automates the held-process marker pattern: each cell's source is followed by an echo of a unique marker carrying the exit code, the buffer is read until the marker, stdout before it is the cell's text, stderr tail captured; a non-zero exit is framed as text naming its exit code (and the stderr tail). bash-stateful-tool.test.mjs 3 live tests pass; suite green, tsc clean.
- [x] The door spawns bash and keeps the child.
  Measured 2026-12-18: units/workbench/index.ts: the door's ensureStatefulEnv("bash") spawns a BashRunner-backed PersistentEnv on the first bash cell and keeps it in bashEnv across the session's calls; close ends it. the-codemode-door-dispatches-a-runtime.test.mjs: a bash cell's state stands across calls in its own persistent child. Suite 785 pass 0 fail, tsc clean.

## The text

- [x] The door's description names the runtime argument and, per runtime, one sentence: js keeps
      the bridge; python and bash carry no bridge - the agent writes its own tools in the native
      language.
  Measured 2026-12-18: The door's description is the standing text's repl variant (standingCallShapeTextOf), and the repl variant now carries the runtime sentence: the cell's runtime argument chooses its language - js (the default) keeps the tool bridge and the discovery globals, python and bash carry no bridge and the agent writes its own tools in that language. Measured: the repl call-shape names the runtime argument, the js bridge and python/bash, and the schema runtime parameter names them too. the-repl-door-description-names-the-bounds.test.mjs passes.
- [x] The standing text's repl variant gains the runtime line; the built-in variant stays
      byte-identical.
  Measured 2026-12-18: standing-prompt.js: the runtime sentence stands in REPL_DOOR_LINES, the repl variant's own lines, so the repl call-shape gains it while CALL_SHAPE_LINES (the built-in variant) is untouched. Measured: the repl call-shape includes the runtime line while the built-in call-shape does not, and the built-in variant stays byte-identical (the-repl-door-description-names-the-bounds and standing-prompt-carries-call-shape tests pass, 17 total).

## The tests

- [x] Door-level dispatch tests: js default, python, bash, unknown runtime refusal, unavailable
      runtime refusal.
  Measured 2026-12-18: units/workbench/the-codemode-door-dispatches-a-runtime.test.mjs: js default keeps state; python and bash each keep state in their persistent child; an unknown runtime and an unavailable runtime (runtimeAvailable seam) each answer a named refusal and run no cell. 5 tests pass. Suite 785 pass 0 fail, tsc clean.
- [x] Python state test: a variable stands across cells; a traceback frames as isError.
  Measured 2026-12-18: units/workbench/repl/python-stateful-tool.test.mjs: a python variable stands across cells; a raising cell frames its error with the traceback as isError. 3 tests pass. Suite 785 pass 0 fail.
- [x] Bash state test: a variable stands across commands; a non-zero exit names its code.
  Measured 2026-12-18: units/workbench/repl/bash-stateful-tool.test.mjs: a bash variable stands across commands; a failed command frames its error naming the exit code (and the stderr tail). 3 tests pass. Suite 785 pass 0 fail.
- [x] Venv persistence test: a pip install stands and imports bare in a later session.
  Measured 2026-12-18: units/workbench/repl/venv-persistence.test.mjs: a pip install stands and imports bare in a later session - the first session stands the venv, builds a minimal wheel and pip installs it (--no-index); a later session over the same env dir (a fresh child) imports the package bare. Suite 788 pass 0 fail.
- [x] Shared-limits tests: the `@options` marker cuts a python cell; the memory bound resets one
      child and leaves the others.
  Measured 2026-12-18: The @options marker cuts a python cell: the door strips the first-line `// @options:` marker for python and bash (cell-options.js stripOptionsMarker - `//` is no comment in those languages) and the marker's timeout_ms reaches the python runtime; the-codemode-door-dispatches-a-runtime.test.mjs cuts a 30 s python sleep at its named 1200 ms. The memory bound resets one child and leaves the others: repl/memory-bound-isolation.test.mjs - a python child on a 1 MiB bound is reset while a bash child under the default bound keeps its state. Suite 790 pass 0 fail, tsc clean.
- [x] The suite runs green and tsc is clean.
  Measured 2026-12-18: bun run test: 790 pass 0 fail across 133 files (the suite gained this change's runtime, venv, shared-limits and door-dispatch tests). npx tsc -p tsconfig.json: clean (exit 0).