# Proposal

## Why

The archived change 2026-12-18-the-repl-door-is-wired-and-the-run-reaches-it wired the door and its rows measured green,
and no live repl session ever reached it. Measured 2026-12-18 across five fresh `pi -p` runs under mode repl: the
journal carried `repl-door-register: mode=` with an empty mode and a registry holding 0 names, every session answered
in prose with no `toolCall` block in its transcript, and no REPL child started. The reason is one line. The workbench
put the door up behind `if (deps.sessionMode() === "repl")` inside `activate()`, and `sessionMode()` reads
`pi.getSettings()` - a setting, which pi does not answer while an extension is still loading: it refuses action
methods of the session in that window with "Extension runtime not initialized". The reading came back empty on every
live session, the gate stood closed for the whole session, and the session was handed no script door at all. pi's own
codemode extension does not have this shape: it registers its tool unconditionally and reads the mode lazily inside a
handler (`getMode = () => options.mode ?? readMode(pi)`, its index.js line 25).

Two further holes stood behind the first and were measured on the way to closing it. The harness reports success for a
declared name it drops - `setActiveToolsByName` documents "Only tools in the registry can be enabled" and ignores the
rest - so a session with no callable door looked, from inside, like a model that answers in prose, and the journal
carried the success line while the session's own record of its tools named 23 tools and no door. And the machine that
carries a tool call written as text back into the run stood behind `mode !== "only"` at four sites, so a repl run that
wrote `tools.bash` or a cell as text was answered by nothing.

## What Changes

- The door is put up where the mode is answerable: the mode is read at the session's first run and the door registered
  there, not at load. A reading that answers nothing is read as a mode not yet answered, and the decision waits for
  the next reading rather than standing no door up.
- The workbench puts its own door into the set the harness declares - the step pi's built-in takes for itself under
  `only`, and the installer disables it for a repl session - and reads that set back after the call, so a name the
  harness dropped is a fact in the journal instead of a guess.
- The written-call correction reaches repl: the four gates that stood behind `only` answer for a session that writes
  its calls from a script, and the reading of a written name takes both separators the two doors teach.

## Capabilities

- **Modified capability: repl-door** - the door a repl session is handed becomes one a repl session actually gets: it
  is put up when the mode is answerable, it stands in the set the harness declares, and a run that writes its call as
  text is answered inside the run.

## Impact

- `units/workbench/index.ts` - the registration moves to the first run, `declareReplDoor` joins the set the harness
  declares, and the four `only` gates answer for a session that writes from a script.
- `units/workbench/codemode-mode-notice.test.mjs`, `units/workbench/written-call-boundary.test.mjs`,
  `units/workbench/workbench.wiring.test.mjs` - the new rows and the subscription list that gains the door's own.
- The reader's machine gains what it was configured for: a repl session calls one tool named codemode and the cell
  runs. Measured 2026-12-18 after the change: the journal names the door put up under mode repl with the registry
  carrying codemode, and the transcript carries a real `toolCall` to codemode whose result comes back to the session.