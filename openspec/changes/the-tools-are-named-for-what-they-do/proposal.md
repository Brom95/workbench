# Proposal

## Why

The project calls the tools it registers "doors", and the names carry that metaphor and redundant suffixes. The reader said on 2026-11-27 that he does not know what a "door" is and asked for the tools to be renamed, starting with `python_run` becoming `python`. Measured the same day over the live files of the three stores (archives, dated measurement fixtures and analyses excluded): **2174 mentions of the word "door"** - 1037 in pi-workbench (its unit 713, its capability specs 151, its measure scripts 173), 969 in the pibot bridge, 35 in pi-translator - and **14 tool names** registered across the units, six of them in this unit. Four of those six name the job with a metaphor or a filler verb: `python_run`, `agent_surface`, `openspec_install_state`, `openspec_row_close`.

## What Changes

- This unit registers its tools under plain names. **BREAKING** for anything still calling the old name:
  - `python_run` → `python`
  - `openspec_query` → `openspec_read`
  - `openspec_row_close` → `openspec_close`
  - `openspec_install_state` → `openspec_installed`
  - `openspec_install_update` → `openspec_update`
  - `agent_surface` → `agent_files`
  - unchanged, because the name already says the job plainly: `openspec_write`, `openspec_work`, `openspec_change`, `openspec_project`
- The names this unit's own text points at for the other units change too, in step with the changes that rename them: `service_journal` → `journal`, `restart_own_host` → `restart_host`, `start_next_session` → `next_session` (the bridge store carries that code change), and the translator's tool keeps its name, `translation`.
- The word "door" is gone from this store's own text: the unit's descriptions and comments, its capability specs (including requirement titles), its skills, its measure scripts - `measure/openspec-door-call.mjs` becomes `measure/openspec-tool-call.mjs` - and its `AGENTS.md`. A tool is called a tool.
- The capability `planning-doors` is renamed to `planning-tools`: its four requirements are removed and re-added under the new directory, so the archive applies the rename visibly instead of editing history.
- No old name stays as an alias. A running pi process keeps the tools it loaded when it started, so the new names reach the next process.

## Capabilities

### New Capabilities

- `planning-tools`: the four requirements the `planning-doors` capability holds, carried over under a name that says what they are about.

### Modified Capabilities

- `planning-doors` - removed: its four requirements move to `planning-tools`.
- `agent-tool-review` - the standards for a tool the repository adds to an agent's own session stop calling it a door: the counted calls, the bound on a tool's text, the prose that stays in that text, the reach question, the installed-machine question.
- `openspec-workflow-access` - the OpenSpec questions and the calls they name by name.
- `openspec-subproject-roots` - the store argument and the calls that take it.
- `agent-instruction-voice` - the composed standing text names tools, not doors.
- `work-goal-lifecycle` - the record and the calls that write it.

## Impact

- `units/workbench/index.ts` and `units/workbench/openspec-core.js`: the registered names, the shared cross-reference table (`THREE_DOORS`, `DOOR_QUESTIONS`, `DOOR_CALLS`, `doorNote`, `doorCall`, `doorCrossProblems`), the composed standing text and every refusal that names a call.
- The unit's own tests (431 cases today) name the tools in their assertions and their titles.
- `skills/openspec-pipeline`, `skills/openspec-artifact-writing`, `skills/review-agent-tools`, `measure/*`, `AGENTS.md`, and the capability specs listed above.
- Two sibling changes carry the same name table for their own code: `the-bridge-tools-carry-plain-names` (pibot) and `the-translation-tool-is-called-a-tool` (pi-translator).
