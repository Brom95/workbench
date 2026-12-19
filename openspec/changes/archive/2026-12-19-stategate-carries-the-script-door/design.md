# Design

## Context

See proposal.md - Why. The workbench today carries the door machinery inside one extension: the vendored REPL under
`units/workbench/repl/`, the door tool `replDoorTool`, the put-up path (`putUpTheDoor`, `declareReplDoor`),
the declaration carrier (`declaration-carrier.js`), the run-start mode notice (`codemodeModeNotice`), the
script-call advices and the written-call correction, all wired in `units/workbench/index.ts`. Three constraints
shape the split:

- pi reads every top-level `.ts`/`.js` in an extensions directory as an extension of its own, so no import
  crosses an extension directory; shared code stands as byte-identical copies the installer writes into each unit
  (decision 2 of bridge-tools-and-session-handoff, the `unit-support-core.js` pattern).
- The workbench forces the whole system prompt (`standing-prompt.js`, `options.forceSystemPrompt`), so a tool's
  `promptSnippet` and a `systemPromptOptions.sections` edit never reach the request of a session that runs under
  it. The one route that survives a forced prompt is the `before_provider_request` payload patch - the route the
  rules block already rides.
- The mode (`codemode.mode`) is a setting, not answerable while an extension loads; both packages must keep
  reading it where it is answered (the measured 2026-12-18 lesson the put-up path carries).

## Goals / Non-Goals

**Goals:**

- The machine behaves as today when both packages are installed: same door, same teaching, same notices and advices.
- The workbench stands alone: its rules, skills, planning pipeline, journal, background work and discovery keep
  working; it registers no door, hides no declaration and sends no mode notice.
- pi-stategate stands alone: the door, its runtime, its carrier, its mode notice, its advices and its teaching in
  the session's text work on a machine without the workbench.
- One journal keeps naming the machine's runs: stategate writes to the journal the machine already keeps.

**Non-Goals:**

- No change to what the door does: the runtime, the bounds, the marker and the runtimes' behaviour move as they
  stand.
- No change to the machine rules text: its lines are written by the workbench installer as today, and stategate
  ships no rule lines.
- No change to pi's built-in codemode: under `on`/`only` it keeps the session exactly as today.

## Decisions

### D1: Package identity

The new package is `@brom95/pi-stategate`, its checkout `pibot_project/pi-stategate` beside pi-workbench, with
its own OpenSpec root seeded from the moved requirements (the deltas of this change are its seed). The reader named
it on 2026-12-19 ("pi-stategate"). The npm name follows the workbench's `@brom95/pi-*` pattern.

### D2: What moves, by file

- `units/workbench/repl/` (the whole runtime: node-repl, its child, persistent-env, the runners, the tool bridge,
  the tools proxy, the vendored pi-codemode) and `cell-options.js` move whole.
- From `index.ts`: `replDoorTool`, `declareReplDoor`, `putUpTheDoor`, `replDoorNoticeText`,
  `codemodeModeNotice`, `modeNoticeText`, `findingCallSentence`, `withdrawModelSideFindingCall`,
  `scriptParseAdvice`, `scriptToolRefusalAdvice`, `scriptMissingToolNameAdvice`,
  `writtenCallCorrection` with its helpers (`assistantTextOf`, `stripHarnessCallBlocks`,
  `isWholeWrittenCall`, `writtenCallName`, `nestedInnerToolName`, `scriptNameLists`, `scriptFormFor`).
- `declaration-carrier.js` moves whole: the loadout decision hides every declaration but the door, so it stands
  with the door.
- The apply pins each name against the moved tests; a name whose test guards workbench-side behaviour (the journal
  hooks, the shell bound) stays.

### D3: Shared plumbing stays a copy

`unit-support-core.js` grows to carry what both packages need - `modeFromHarness`, `SCRIPT_ONLY_MODE`,
`textResult`, the process runners, `envInt` - and the workbench installer keeps writing a byte-identical copy
into each unit, as it does today. Alternative considered: a small shared npm package. Rejected: it adds a
dependency and a publish step to stand for what one copied file already carries, against the repo's
self-sufficiency principle.

### D4: The door's teaching rides a marked block stategate patches into the payload

The workbench forces the whole prompt, so stategate cannot reach the request through sections or snippets. Instead
stategate composes its teaching text (the door's call shape, the memory bound, the per-cell timeout, the held
processes, the env directory, the queueing, the options marker - the repl variant's content, moved as it stands) and
patches it into the request at `before_provider_request` as one marked block, added where none stands and replaced
where a moved reading stands - the rules-block pattern, minus the watch and the compaction carry: the block lives in
the system payload every request is built from, so nothing needs carrying after a summary. The workbench drops its
repl variant (`standingCallShapeTextOf`'s repl branch, the repl-only sentences) and keeps composing the generic
call-shape part on the measured script-call mode, as the machine-script-execution spec holds. Alternative
considered: the workbench keeps composing the repl variant and describes stategate's door from its own text.
Rejected: it leaves codemode functionality in the workbench - the thing this change exists to move - and makes the
workbench's text describe a door it does not carry.

### D5: The door's own description is composed by stategate

The carrier (`declaration-carrier.js`) moves with the door. Under repl its `descriptions` entry for `codemode`
is filled from stategate's own composed teaching text - the same reading the block carries, so no second copy of
the shape exists (the repl-door requirement the delta moves holds this). Where no standing rules text stands, the
carrier falls back to its `scriptDoorDescription` summary, which is what a stategate-alone machine gets.

### D6: Installers split by ownership

The workbench installer stops shipping `repl/`, `cell-options.js` and `declaration-carrier.js`, and stops
touching the codemode settings. The stategate installer ships its own files, keeps the two settings in step
(`-builtin:codemode` while the mode is repl, removed when it leaves), and writes no rule lines. The machine rules
text keeps its generic script-call lines under the workbench, as today.

### D7: Independence is a reading, not a handshake

Neither package reads the other's state. The workbench keeps its mode reading (`modeFromHarness`) for the
exposure of its deferred tools and the call-shape part; stategate reads the same setting for its door, notice and
teaching. Under repl with stategate absent the machine is misconfigured - the setting is stategate's to keep in
step - and the workbench neither compensates for it nor breaks over it: it registers no door and hides nothing.
Alternative considered: the workbench detects stategate's install and adapts. Rejected: a detection is a coupling
the split exists to remove, and every behaviour it would gate is already gated by the mode reading.

### D8: The finding-dependent advice degrades by reading the surface

`scriptMissingToolNameAdvice` composes the finding result from the process's reported tools. On a stategate-alone
machine the finding tool may not stand: the advice reads the reported surface, and where no finding tool is
reported it composes nothing and leaves the answer as it arrived - the scenario the moved requirement carries.

### D9: Tests move with the behaviour

The door's tests (`the-repl-door-*`, `the-codemode-door-*`, `repl-core`, `repl/`, `cell-options`,
`script-door-*`, `codemode-mode-notice`, `mode-notice-catalog`, `written-call-*`, `standing-prompt-carries-
call-shape` where it guards the repl variant) move to stategate. The workbench removes the tests whose behaviour
left with them, per the repo's test policy - a removed behaviour loses its test, and the deletion is closed by the
suite answering 0 fail. New tests guard the two independence readings: the workbench alone registers no door, and
stategate alone puts its block in the payload.

### D10: The door's teaching routes stateful work to its runtime

The reader asked on 2026-12-19 why a run keeps prefixing `cd` on every shell call instead of speaking to the bash
runtime. The measure: the bash runtime holds one shell across cells - `bash-stateful-tool.test.mjs` answers 3 pass
0 fail, a variable declared in one cell reads in the next - while the host's bash tool carries the bound, the
journal record and the advices that a runtime cell does not, and the standing text routes every shell step to the
tool (`standing-prompt.js`, the catalog's bash line) while its runtime paragraph teaches state semantics and no
routing. The fix stands where the door's description and teaching block stand - in stategate (D4, D5): the block
names the tool as the route for a one-off bounded step and the runtime cell for work that keeps its working
directory, its environment or its state between calls. The workbench's catalog line for the shell tool stays as it
stands: it routes shell work, and the sentence resolves the stateful case beside it, not against it. Alternative
considered: leaving the routing to the model's judgement. Rejected: the reader's own question is the evidence that
the judgement defaults to the tool every time.

## Measured before the move (2026-12-19)

The reader asked the run to use the runtimes - from code and through the door's `runtime` parameter - to learn what
the routing text should say and to catch bugs before the move. Measured on the machine, through the real door with
a fake host (`bun`, `makeDeps`, mode repl):

- **State stands across cells in every runtime.** Bash: a `cd` in one cell is the working directory of the next
  (`pwd` answered the moved directory). Python: a variable set in one cell reads in the next. The venv stands under
  `~/.pi/agent/repl-env/pyvenv` and the first python cell ran in 13 ms with it present.
- **The `@options` marker is honoured by every runtime**, and the runtimes answer a timeout differently: the js cell
  times out at the named bound and keeps its state; the bash cell overshoots the named bound by the interrupt grace
  (2156 ms against a 1000 ms marker) and RESETS its state - the shell is gone, not paused. The routing sentence
  says so: a bash cell that overruns its wait costs the shell's state, a js cell's does not.
- **The bash runtime's default cell bound is the core's 300 s**, not the machine's 120 s shell setting, and the
  runtime carries none of the host tool's bound notice, journal record or advices. The one-off guarded step keeps
  going to the tool for exactly these.
- **Bug found - the graceful kill leaks the bash child.** A non-TTY `bash -i` ignores SIGTERM and SIGINT (measured:
  the child survives both; only SIGKILL ends it), so `PersistentEnv.close()` - which kills gracefully - leaves the
  child alive with its pipes open, and a script over the core does not exit: 3 of 3 runs hung until their bound.
  In production the door's session shutdown takes this path, so every closed bash runtime leaks a shell. Fixed with
  the move (tasks row 1.2): the moved kill ends the child with SIGKILL, with a test that closes an environment and
  asserts the process exits.

## Risks / Trade-offs

- [Two payload patches meet] The workbench's rules patch and stategate's teaching block both ride
  `before_provider_request`; pi runs the handlers in order and each answers with the payload it was handed, so the
  second sees the first's result. → Mitigation: each patch is mark-based and touches only its own block; a live
  measurement of a repl session with both installed (tasks row 8) reads the sent payload and quotes both blocks.
- [The forced prompt hides a mistake] If stategate's block never lands - a handler order that replaces the payload
  afterwards - the session runs with no teaching and no journal line says so. → Mitigation: the block's landing is
  logged at the first run, as the rules carrier logs its rewrite, and the measurement reads the log.
- [A stale repl setting without stategate] A machine left at `codemode.mode: "repl"` with stategate uninstalled
  has no door and no built-in. → Mitigation: named in the workbench's docs as the misconfiguration the stategate
  installer prevents; the workbench neither compensates nor breaks (D7).
- [Moved tests lose their home] A test that guarded workbench-side behaviour through the door's code could be moved
  by mistake and guard nothing. → Mitigation: each moved test names the package whose behaviour it guards, and the
  apply runs both suites, reading the counts.
- [The journal file is shared] Two packages writing one journal can interleave lines. → Mitigation: the journal
  module appends whole lines; stategate keeps the workbench's journal module as a copy (D-list in tasks), so the
  shape of a line does not change.

## Migration Plan

1. Build stategate first, from the moved code, with its tests green - the workbench is untouched at this step.
2. Cut the workbench's door paths in a second step, with its suite and `tsc` green after.
3. Install both and measure the three configurations (together, workbench alone, stategate alone) before the
   change is closed; the readings are quoted in the change's notes.
4. Rollback is a checkout revert of the workbench commit plus removal of the stategate install: the settings the
   stategate installer wrote are removed by its own uninstall reading, and the workbench's files return whole.

## Open Questions

- The exact set of `standing-prompt.js` sentences that leave with the repl variant is pinned by the moved tests at
  apply time; the specs do not turn on any single sentence.

