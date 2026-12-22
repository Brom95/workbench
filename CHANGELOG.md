# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Removed

- The workbench no longer registers its own `python` tool or its python-tool tests; the `python` tool now lives in
  `@brom95/pi-stategate`. The companion changes are installed together so the machine keeps one `python` tool.
- The workbench no longer composes the generic call-shape part for any codemode mode; pi-stategate owns that text
  and the written-call correction.

### Changed

- The tool catalog, finding answer and shell-step advice name `python` only when the process reports it. A shell step
  that runs python without a reported python tool is answered with the finding answer, and its output and exit stand.
- The standing prompt keeps the rules blocks and working-directory sentence only; pi-stategate patches its teaching
  block under `only` and `repl`.
- The code rule opens `working-with-code` for reading, changing, generating or deleting code in a project, deciding whether
  work is a code change, and working an OpenSpec change before the reading that serves the change or any code is written;
  a step that only runs an existing command, reads a file to answer a question, or measures the machine's records does not
  open it.

## [0.2.1] - 2026-12-20

### Removed

- The workbench no longer registers `codemode`, its persistent REPL runtimes, its mode notice, the written-call
  correction or the finding-door advice. The script door and its runtimes now live in `@brom95/pi-stategate`; the
  workbench keeps the rules, skills, OpenSpec planning pipeline, guards, background steps and journal.

### Changed

- The generic call-shape block is composed only for the built-in `only` mode. Under `repl`, `pi-stategate`
  provides the call-shape teaching, so the session no longer carries duplicate and contradictory instructions.
- The code rule opens `working-with-code` for any code work, including reading code or deciding whether a piece of
  work is a code change.
- The OpenSpec boundary loop binds to the active open change instead of a stale archived change.

## [0.1.13] - 2026-12-19

The repl prompt teaches the containers of state: the agent chooses its container, and with it the syntax its state is read and rewritten with.

- The reader's words of 2026-12-19 stand in the standing text's repl variant: work with the door's entities is work with containers of state that change - the js REPL the session runs in and the python and bash children the cell spawns alike. What a cell leaves behind - a variable, an import, a process it holds - stands in its container across the session's calls, and a later cell reads and rewrites it as in that language's interactive interpreter. Rewriting is the runtime's own property, not the door's rule: the door adds no restriction of its own, and each container rewrites what it holds the way its runtime does. Measured in the live js child: assignment rewrites a declared name - a `const` name included - while re-declaring it stays the language's SyntaxError; python and bash rewrite natively. The built-in variant stays byte-identical, and the framing stands pinned by a test of the composed greeting.
- The suite runs 792 pass 0 fail across 133 files and tsc is clean.

## [0.1.12] - 2026-12-19

The codemode door carries a runtime: a cell speaks its own language, and python and bash stop living as strings inside JS.

- the-codemode-door-carries-a-runtime: the door spoke one language - the agent's shell and python code lived as strings inside JS cells, every nested quote layer the pain the reader named. The door now takes an optional `runtime` argument (js by default, python, bash) and dispatches the cell to a persistent child of that runtime, each runtime its own persistent child with its own state. The stateful environments are the foundation: one persistent-environment core - spawn and keep a child, a FIFO queue, the per-cell timeout, a memory watch that resets on the bound, and the output framing - built once, and each codemode runtime is initialised lazily from the same code. The python runtime carries a persistent venv under the env directory, the symmetrical stand of the node `$REPL_ENV`, so pip installs stand across sessions and import bare. Non-JS cells carry no tool bridge - the agent writes its own tools in the native language. The standing text's repl variant gains the runtime line while the built-in variant stays byte-identical, and the `// @options:` marker is stripped for python and bash, where `//` is no comment.
- The suite runs 790 pass 0 fail across 133 files and tsc is clean.

## [0.1.11] - 2026-12-18

The codemode door honours the cell's options line: a cell that waits names its wait.

- the-codemode-door-honours-the-options-line: the door handed the runtime no timeout and the cell could not save itself - a question held for the user was cut at the default 300 s, the timer living in the parent while the child's protocol knows only output, host_call and done. The door now reads the cell's first line: a `// @options:` marker's `timeout_ms` - the shape pi's codemode source format carries, narrowed to the one field this door honours - reaches the runtime's per-call timeout. A marker naming another door's field, carrying malformed JSON, or carrying a timeout outside a positive integer up to the runtime's bound answers a refusal that names the marker's shape and runs no cell. The standing text's repl variant teaches the marker beside the bound it names, the built-in variant stays byte-identical, and the "@options" mark left the built-in-envelope guard as the marker is no longer that door's alone.
- The suite runs 767 pass 0 fail across 127 files and tsc is clean.

## [0.1.10] - 2026-12-18

The repl door answers a second call of the session by waiting for the first: the calls of one turn run one after the other in the same REPL instead of the second meeting a refusal.

- the-repl-door-queues-a-second-call: the runtime answered a call that arrived while another cell ran with the refusal "Another Node REPL cell is already executing..." - measured 2026-12-18 in the reader's live session, where the run's own first pass met it. The session's cells now chain in a FIFO queue: a queued call starts in the same REPL when the active cell settles, seeing the state that call left, and its timeout is armed inside its own start, so it is cut for its execution and never for the wait. The busy refusal left with the queue, close() leaves a waiting call the closed-runtime error, and the standing text's repl variant names the queueing in one sentence while the built-in variant stays byte-identical.
- The suite runs 762 pass 0 fail across 125 files and tsc is clean.

## [0.1.9] - 2026-12-18

The repl door carries a persistent package directory, and the two changes that followed the door's wiring land with it: the guarded write mechanism comes out at the reader's ruling, and the standing text teaches the cell the processes it holds.

- the-repl-door-carries-a-persistent-env-directory: the runtime carried $REPL_ENV - the vendored core resolves bare specifiers against the directory's node_modules ahead of the project's - but defaultDeps() named no provider and the live door ran with the mechanism disabled. The provider now stands: one directory under the agent home, `<agentHome>/repl-env`, shared by every repl session; a package installed there outlives the REPL's resets and imports bare from any cell. The standing text's repl variant names it in one sentence, the built-in variant stays byte-identical, and the live probe (scratch/repl-env-live-probe.mjs) imports a package through two runtime instances.
- the-repl-guard-comes-out: the guarded write mechanism leaves the child whole - the virtual fs modules, the guard_call protocol and the guarded roots go, and a cell's fs imports answer with node's own modules as upstream's child does. The measurement of 2026-12-19 (scratch/repl-guard-probe.mjs) showed the mechanism covered only the async half; the reader's ruling - take the guard out - follows pi's upstream stance, which ships no sandbox.
- the-cell-holds-its-own-processes: the standing text's repl variant gains the held-process paragraph - a process the cell spawns stands in a variable the REPL keeps between calls, a reset clears the held processes with its notice, and the wiring a held process needs is named as one pattern. Measured in the live session (scratch/repl-held-process-pattern.mjs) before the text stood.
- The suite runs 760 pass 0 fail across 124 files and tsc is clean.

## [0.1.8] - 2026-12-18

The repl door reaches a session that actually runs: the workbench's own codemode tool is put up where the mode is answerable, stands in the set the harness declares, and a repl run that writes its call as text is answered inside the run.

- The door stood behind `if (deps.sessionMode() === "repl")` inside `activate()`, and `sessionMode()` reads `pi.getSettings()` - a setting, which pi does not answer while an extension is still loading. The reading came back empty on every live session, the gate stood closed for the whole session, and no repl session was ever handed a script door: five fresh runs answered in prose, carried no `toolCall` in their transcript and started no REPL child. The mode is now read where it is answered - the session's first run - and a reading that answers nothing waits for the next one, the shape pi's own codemode extension carries (it registers unconditionally and reads the mode lazily inside a handler).
- `declareReplDoor` puts the workbench's door into the set the harness declares - the step pi's built-in takes under `only`, which the installer disables for a repl session - and reads that set back after the call, because the harness reports success for a declared name it drops.
- The written-call correction reaches repl: the four gates that stood behind `mode !== "only"` answer for a session that writes its calls from a script, and a written name reads through both separators - the dotted shape both doors teach and the underscored shape the bridge's protocol writes.
- The door's description is composed from the standing text's repl variant and names the tool and the parameter its source arrives in; the mode notice carries the call shape under repl.
- The vendored REPL runtime, its guards and the tool bridge ship, and the capability spec `openspec/specs/repl-door/spec.md` stands.
- The suite runs 757 pass 0 fail across 124 files and tsc is clean; measured on the reader's machine after the change, two fresh repl sessions each made one `toolCall` to codemode and received the shell's own answer.

## [0.1.7] - 2026-12-18

The thought-loop guard comes out whole under the reader's word «remove the loop guard from pi-workbench - it is not effective and does not work»: the watch over the model's own generation stood removed, scans, cut, restart and all.

- The tail, signature, filler/stall and chain scans, the cut and restart path, the thinking-off turn, the per-turn budget and the guard's journal lines leave with the pure module (units/workbench/thought-loop-guard.js) and the scanner worker (units/workbench/thought-loop-scanner.worker.js), the five files that carried them and the wiring that drove them in activate().
- The eleven WORKBENCH_THOUGHT_LOOP_* settings leave; no other unit or document read them.
- activate() builds no worker and returns no { scanner }; the unfinished-work tell of the-goal-asks-an-interruption-reason-before-a-run-ends keeps its counter and its per-user-turn reset.
- The manifest and the installer ship two files fewer; the capability spec openspec/specs/thought-loop-guard/spec.md stands removed with the change's archive.
- The suite runs 712 pass 0 fail across 111 files and tsc is clean; the retired-count guard of installer.test.mjs moves to twenty-eight with the code rule line the-code-rule-says-before-any-code-is-written retired.

## [0.1.6] - 2026-12-15

The thought-loop guard gains the signature scan over circling thoughts, the declaration scan comes out, and the scan's signal stands on the degeneration literature.

- The signature scan: a sliding window of sentence signatures over the tail, each sentence measured against the union of the window before it; a run of repeats reaching the last sentence, with the tail's unique share at or under its bound, cuts the generation. Measured over the session corpus: 50 hits of 13004 blocks, every example a true loop; fixed-vocabulary technical prose answers nothing.
- The declaration scan comes out under the reader's word: a literal-phrase trigger fires on the explanation of the guard itself - the elephant trap.
- The bounds stand in the environment (WORKBENCH_THOUGHT_LOOP_SIGNATURE_WINDOW, _MIN_REPEATS, _MAX_SIMILARITY, _MAX_UNIQUE_SHARE); a window of zero stands the scan down.
- The signal cites arXiv:1904.09751 (Holtzman et al., "The Curious Case of Neural Text Degeneration") in the code, the spec and the README.
- The suite runs 751 pass 0 fail across 116 files and tsc is clean.

## [0.1.5] - 2026-12-15

The README leads with the problem and marks the core: the standing context the machine manages - rules watched on disk and the skill tree the catalogue routes - with the working layers named as sitting on it.

- The opening names the pain first: a long session forgets, rules drift mid-run, and the standing context is left to the model's attention.
- The core is marked in two pieces: the rules lifecycle, watched on disk - hot reload: an edit reaches the running session through the payload patch without a restart - and the skill graph the catalogue routes with its bodies opened on demand.
- The OpenSpec pipeline, guards, background steps, the thought watch and the journal are named as working layers on the core, not the core.
- The manifest description carries the same words.

## [0.1.4] - 2026-12-14

The thought-loop guard cuts the chain of short low-entropy sentences, the scans run off the generation path in their own thread, and a cut demands an answer or an exit.

- The chain scan: the guard cuts the generation when a chain of short natural-language sentences (eight or more by
  default, unique share at or under 0.7) forms in the recent tail of a block - before the model declares the stall.
  The bounds (short-sentence length, chain length, repetition ratio) read from the environment; a chain length of
  zero stands the scan down.
- The scans run in their own worker thread, off the generation path: the wiring posts each block, the worker answers
  the first detection, and the cut lands on that answer.
- The words after a cut demand an answer to the reader or an exit from the loop by a named act; a loop after the
  restart budget is spent is cut once and told once.
- The installer ships the scanner worker beside the guard.

## [0.1.3] - 2026-12-13

The README stands as the competitive pitch, the manifest description carries the same words, and the tool review
stands as one skill.

- The README carries the badges, the one-line pitch and the positioning ("an overlay, not a replacement"), a
  session example with the openspec calls, the comparison table beside superpowers, gentle-pi, pi-setup, Spec Kit
  and OpenSpec, the settings table and the development gates. The package description carries the same pitch and
  drops the retired "post-run analysis" wording.
- The tool review stands as one skill: review-agent-tool-description and review-agent-tool-measurement are
  retired, the standard that a claim stands on something re-runnable moves into review-agent-tools, and the
  routing table to the removed branches is gone.
- The development-only measurement harnesses are retired: the A/B arms over rule texts (units/gates/) and the
  mutation measurement (mutate.mjs). Neither was named in the package manifest.

## [0.1.2] - 2026-12-12

The machine's skill graph and the entry skills it routes to, and the standing shapes of a run.

- The machine rules catalog stands at five lines, each routing the run to an entry skill that carries the
  procedure: working-with-code, long-steps-go-to-the-background, review-agent-tools, place-the-instruction,
  research-and-analysis.
- The machine gains the entry skills research-and-analysis (the investigation order - hypotheses before the
  search, sources read whole, triangulation, confidence from evidence, named stops), review-a-change (a
  five-axis review across correctness, readability, architecture, security and performance, tests checked by
  experiment not reading), and test-driven (test-first with the lean tests - behavior through the public
  interface, one behavior per test, real code not mocks, no coverage for coverage's sake). The code review and
  test-first disciplines stand under working-with-code.
- The skill graph is built and reviewed through build-the-skill-graph: placements are weighed against the
  situation each route line carries, openspec-entry moves under working-with-code, and paired skills lean into
  meta-skills as the catalog grows.
- The open change holds the run until its archive clears it; the compaction summary is left to its writer and
  the workbench offers no summary of its own; the filler scan reads a configured phrase list.

## [0.1.1] - 2026-12-10

- The /workbench_init command stands the machine up in one run.
- Scoped-name installer handling; the install methods are documented.
- Re-published to npm.

## [0.1.0] - 2026-12-06

First public shape of the package.

- The rules stand as a catalogue of situations routing the run to the entry skill that carries the procedure;
  the installer ensures the catalogue lines in the machine's rules text and retires the lines an older shape wrote.
- The OpenSpec pipeline tools, the guards over a run's written work, the background step, and the post-run
  analysis ship with the package; the manifest declares the extension and the skills directory.
- The installer stands the machine up in one run: package bytes into the agent home, the declaration, the rules
  catalogue, and the three settings the script door stands on; --check answers installed / differs / missing.

[0.2.1]: https://www.npmjs.com/package/@brom95/pi-workbench/v/0.2.1
[unreleased]: https://github.com/Brom95/workbench/compare/v0.2.1...HEAD
