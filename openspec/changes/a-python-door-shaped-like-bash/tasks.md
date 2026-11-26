# Tasks

## 1. The door

- [x] 1.1 Measure what python costs on this machine today, and name the interpreter the door will run.
  Verify: a scan over `~/.pi/agent/sessions` for the window since 2026-11-18 prints the number of codemode
  scripts that ran python through a shell, the number of python runs, the sessions they fall in, and the bash-call
  count beside them; `python3 --version` and `which python3` name the interpreter. The counts and the script that
  produced them are quoted in the row's evidence - this row is a measurement, not a test.
  Measured 2026-11-26: Measurement, not a test. Command: bun run measure/python-through-shell-count.mjs --since 2026-11-18 (store ~/.pi/agent/sessions, window 2026-11-18 to 2026-11-26) answered «PYTHON THROUGH A SHELL - sessions 48, codemode calls 14381, bash calls 179; scripts that ran python through a shell: 542; python runs counted: 569; sessions they fall in: 13». Interpreter named by the machine itself: which python3 answers /usr/bin/python3 and python3 --version answers Python 3.12.3. The count reads parsed toolCall entries - a raw text match over the same store answers 1733, which is why the measure parses.

- [x] 1.2 Write the test that names the answer shape, and read it fail before the door exists.
  Verify: `bun test --timeout 30000 units/workbench/python-door.test.mjs` answers a failure naming the missing door -
  `buildTools hands back no python_run: ...` - with 0 pass over that file.
  Measured 2026-11-26: RED FIRST: bun test --timeout 30000 units/workbench/python-door.test.mjs answered 0 pass 8 fail, the first failure printing «AssertionError: buildTools hands back no python_run: openspec_query, openspec_row_close, openspec_write, openspec_work, openspec_change, openspec_install_state, openspec_install_update, openspec_project, agent_surface».

- [x] 1.3 Build the door.
  Verify: the same command answers 0 fail with the pass count quoted, and a live call
  `python_run { code: "print(2+2)" }` answers `4` with the interpreter it ran named.
  Measured 2026-11-26: GREEN: the same command answers 8 pass 0 fail over 60ms. A live call through the built door with the machine's own deps - bun run over buildTools(makeDeps(), makeWorkState(), "only") then execute with code «import sys; print(sys.version_info.major); print(2+2)» - answered «/usr/bin/python3 (Python 3.12.3) exit 0\n\n3\n4». A voice rule caught on the way (standing-voice.test.mjs): the description may not call the tool a door, so it says bash tool.

## 2. The surface the door arrives on

- [x] 2.1 The catalog line, the wiring list, and the door-text budget all say the door exists.
  Verify: `bun test --timeout 30000 units/workbench/mode-notice-catalog.test.mjs units/workbench/catalog-names-its-tools.test.mjs units/workbench/workbench.wiring.test.mjs units/workbench/door-text-budget.test.mjs`
  answers 0 fail, with the new composed-text total quoted against the bound it stands under.
  Measured 2026-11-26: bun test --timeout 30000 units/workbench/mode-notice-catalog.test.mjs units/workbench/catalog-names-its-tools.test.mjs units/workbench/workbench.wiring.test.mjs units/workbench/door-text-budget.test.mjs -> 0 fail. Composed door text re-measured over buildTools for a codemode-only session: 10 doors, total 22986 characters, largest openspec_work 5369, python_run 743; the total bound moved 22500 -> 24400 on that figure (6% headroom, the same shape as the earlier raises) and the wiring test now registers the ten doors by name. The mode message composes 3660 characters against a bound moved 3500 -> 3700 for the python line's 163.

- [x] 2.2 The route the tool takes over is named where a run reads it, and the standing rules pay nothing extra for it.
  Verify: `bun test --timeout 30000 units/workbench/mode-notice-catalog.test.mjs` answers 0 fail with the pass count quoted, its new case naming the catalog line and the here-document it takes over; the standing rules compose 4916 characters under their 4950 bound with one sentence folded into the workflow rule, where a ninth numbered block would have measured 5198.
  Measured 2026-11-26: RED FIRST at the commit this change starts from (ac9487c, a worktree at /tmp/base-py with the new test file copied in): «AssertionError: python_run reaches a script-only run with no catalog line of its own: ["- no tag covers: python_run { no arguments } - a check over the catalog fails for these names until a line says what they take over"]» - 12 pass 3 fail. Green in this checkout: 15 pass 0 fail in that file, the new case naming the line «running python the way the bash tool runs a command … replaces a python here-document through bash, with its quoting, its escaping and its temp file». The standing rule was folded into the workflow rule rather than added as a ninth block: standingMachineRules() composes 4916 characters under its 4950 bound, where the ninth-block version measured 5198.

## 3. The behaviour is written down, and the repository agrees

- [x] 3.1 The spec delta says what the door answers.
  Verify: `openspec/changes/a-python-door-shaped-like-bash/specs/machine-script-execution/spec.md` holds the ADDED
  requirement with two scenarios, and `openspec_query { action: "validate", args: { item: "a-python-door-shaped-like-bash", store: "pi-workbench" } }`
  answers valid: true.
  Measured 2026-11-26: openspec/changes/a-python-door-shaped-like-bash/specs/machine-script-execution/spec.md holds the ADDED requirement «A script of the machine is run by a tool shaped like the shell tool» (458-character body) with two scenarios, «A run wants python» and «The machine has no interpreter». openspec_query { action: "validate", args: { item: "a-python-door-shaped-like-bash", store: "pi-workbench" } } answered "valid": true, "issues": [].

- [x] 3.2 The whole unit agrees.
  Verify: `bun test --timeout 30000` in pi-workbench answers 0 fail with the pass count quoted, and
  `bun run typecheck` exits 0.
  Measured 2026-11-26: bun test --timeout 30000 in pi-workbench -> 411 pass 1 skip 0 fail over 37 files; bun run typecheck answered only "$ tsc -p tsconfig.json" with exit 0.

## Workflow follow-up

- Archive the change on the reader's named word.
