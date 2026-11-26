# Proposal

## Why

Python reaches this machine through bash here-documents. It is how this repository's own scans were written (item F4
of 2026-11-23 says so of the backlog's scans), and the two python files the tree still carries -
tools/agent-measure/steer-boundary-wait.py and wrapper-call-scan.py - are the residue of that route. The machine's
python otherwise belongs to a third-party extension at ~/.pi-lens/pip-tools.
A here-document through bash costs a run quoting, escaping and a temp file for what the bash door already does for
shell: command in, stdout and stderr back, an exit code, a timeout, truncation to a file.

## What Changes

- A door shaped exactly like the shell door: the script travels as its own value, the answer is stdout, stderr and an
  exit code, a timeout bounds it and an oversized answer lands in a file the answer names.
- One process per call, no kernel a session has to keep.
- The interpreter and the environment are named by the tool rather than guessed by the run.
- The habit is measured before the tool is built: 542 of 14381 codemode scripts ran python through a shell over
  2026-11-18 to 2026-11-26, 569 runs across 13 of 48 sessions.

## Capabilities

### New Capabilities

- `machine-script-execution`: running a script the way the shell door runs a command, with the same bounds and the
  same shape of answer.

### Modified Capabilities

None until the door exists.

## Impact

- `units/workbench/index.ts` - the tool stands in the workbench unit, which is where the rule that defers a
  door in a script-only session, the run-start catalog and the door-text budget already live. A unit of its own was
  the shape this proposal first named; design.md Decision 1 records why it was folded here instead - a second
  `activate()` path, a second registration surface and a second copy of `unit-support-core.js` for one tool.
- `measure/python-through-shell-count.mjs` - the measure of the habit the tool replaces, re-runnable with
  `bun run measure/python-through-shell-count.mjs --since 2026-11-18`.
- `measure/steer-boundary-wait.py` and `measure/wrapper-call-scan.py` stay where they are: measures a person runs,
  not callers the tool absorbs. The `tools/agent-measure/` this proposal named is no longer in the tree.