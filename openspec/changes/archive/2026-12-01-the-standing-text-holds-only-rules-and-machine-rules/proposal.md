# Proposal

## Why

The standing text a run is greeted with says the same thing twice and carries three sections no rule asked for: the machine's own text about calling a tool is written by code (standing-prompt.js) and stands beside two machine rule lines that repeat it, and the run is also handed a preamble sentence, a skills section and a project-instructions section built from the host's AGENTS.md files. The reader's words of 2026-12-01: "Системный промпт должен состоять только из rules и machine rules, всё, что сейчас описывается за их пределами, должно быть либо удалено, либо превращено в правила". The door to a tool the run was not shown is also written in a form a run cannot call: the machine rules name `await find_tool({ query })`, which in this session's script answered "find_tool is not defined", while `tools.find_tool({ query })` answered - and a request that matched no tool was answered with `python { code, timeout }` and another with `agent_files { surface, action }`, where tool-surface-discovery already requires the bash floor.

## What Changes

- **BREAKING** `composeStandingPrompt` composes the marked rules blocks - the reader's rules text and the machine rules text - and the working-directory line. The preamble sentence, the "Calling a tool" section, the "Finding a tool you were not shown" section, the "Skills: the routes the machine names" section and the "The project own instructions" section stop being composed.
- What those sections carried becomes machine rule lines: the way a script calls a tool (the script is an async function body with no file system, network, Node API or timer; the tools it calls are named, `read` with the arguments a script writes for it; a script states its own bounds on its first line); the door to a tool the run was not shown, named in the call form a script actually writes; and the route line of a skill - one situation, the entry skill that carries it, the path of the file the run opens.
- A new machine rule states where project rules live: a project's rules stand in its `AGENTS.md` files, a run reads them there before working in a root, and a project rule the reader asks for is written there. The `AGENTS.md` at the project root `<workspace>/pibot_project/AGENTS.md` is deleted; the two lines it uniquely carried move into the `AGENTS.md` files of the two units, and the line both unit files already carry is not copied again.
- The finding answer is held to the floor its spec already states: a request the machine's tools do not answer names `bash` as the way the work is done.
- The "no situation of the project carries a skill" filler line stops being composed, and the sentence in session-skill-selection that asks for it moves.

## Capabilities

### New Capabilities

None. The work belongs to capabilities this repository already holds.

### Modified Capabilities

- `rules-reach-a-running-session`: the standing text composed as the whole prompt carries the rules blocks and the working directory, and composes no section beside them.
- `agent-tool-review`: the machine-wide rules text carries once the way a script calls a tool and the door to a tool the run was not shown; the project's `AGENTS.md` is named there as where project rules live, and its text is not carried in the standing text.
- `session-skill-selection`: route lines stand in the machine rules text; no skills section is composed and no filler line stands when no situation of the project carries a skill.
- `tool-surface-discovery`: the standing rules name the finding answer in the call form a script writes.

## Impact

- Code: `units/workbench/standing-prompt.js` (`composeStandingPrompt`, `callingAToolText`, `findingAToolText`, `routesText`, `projectText`), the machine rules text the kernel holds in `units/workbench/kernel.js`, and the finding answer's chooser behind `find_tool`.
- Tests: `units/workbench/prompt-is-ours.test.mjs`, `rules-carried-in-the-prompt-section.test.mjs`, `rules-block-paid-once.test.mjs`, `finding-answer-names-one-tool.test.mjs` (the bash floor it does not cover today), and the catalog tests that read the composed sections (`catalog-names-its-tools.test.mjs`, `mode-notice-catalog.test.mjs`).
- Files: the project root's `AGENTS.md` is deleted; `pi-workbench/AGENTS.md` and `pibot/AGENTS.md` gain the two lines it uniquely carried. The live machine rules text gains lines through the kernel's own rules home, not by hand.
- Running machine: a change to `standing-prompt.js` or to the machine rules text reaches a daemon only after its process restarts (measured fact recorded in `pi-workbench/AGENTS.md`).
