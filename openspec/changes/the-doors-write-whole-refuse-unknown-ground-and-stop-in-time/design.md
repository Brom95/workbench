# Design

## What the explore step read

- `openspec/specs/openspec-workflow-access/spec.md`, requirement "The wrapper works wherever OpenSpec lives": the door already has a repository argument that is deliberately not called `path`, and a scenario for a directory with no OpenSpec root. It says nothing about a store argument that names a path instead of a registered store id - which is exactly the shape that produced the phantom answers.
- `units/workbench/openspec-core.js`: every action whose CLI verb takes `--store` declares it as a value, measured 2026-11-09 against the CLI. The store argument is an id; a path passes through and the CLI answers about a different root or about nothing.
- Installed packages: the messages "Edit without read" and "PARTIAL APPLY" come from `pi-lens` (`~/.pi/agent/npm/node_modules/pi-lens/dist/`), not from this repository. The gate this change installs sits in front of that tool and refuses the whole call before any of it is applied.
- `units/workbench/shell-call-bound.test.mjs` and the requirement "A shell step that names no stop time is given the machine's bound": a bound already exists for a shell step, is read from one named setting, and a cut step already says it was cut. What is missing is that the run is told the bound exists and what a cut answer looks like, at the step where it plans the work.
- Internet search (2026-11-30, `web_search`): the first query - atomic multi-edit application in agent tool surfaces - returned unrelated results (a Swagger editor repository, an online PDF editor, Unity downloads): the engine answered nothing on the subject. The second query - all-or-nothing atomicity - returned general computing references (MIT OpenCourseWare "Principles of Computer System Design", Engineering LibreTexts) and nothing about agent tool surfaces. The design therefore does not cite outside practice; it cites what this machine's own readings measured.

## Decisions

1. **Resolve before touching.** The store argument is matched against the registered store ids first. No match means a refusal that lists the ids and states that nothing was read or written. A path is not coerced into a store, because a path is how the phantom was produced.
2. **An answer carries its ground.** A row, note or status answer names the store it read. An answer about a change that is not in that store names the stores looked at rather than counting rows that do not exist.
3. **Whole or nothing at the gate, not at the tool.** The edit call's anchors are checked against the target file before the call is passed on: each anchor present, unique, and not overlapping another edit in the same call. A failing anchor refuses the whole call, names the anchor, and names the read to make. `pi-lens` keeps its own partial-apply behaviour; the gate keeps it from being reached.
4. **Name the bound where the step is planned.** The run-start message and the catalog line name the machine's bound for a step and what a cut step answers as, pointing at the existing background-run shape for a step known to be long. No new bound is invented and no threshold is invented: the bound already in the settings is the one named.
