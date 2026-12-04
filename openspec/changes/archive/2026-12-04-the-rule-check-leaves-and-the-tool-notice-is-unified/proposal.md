# Proposal: the rule-check line leaves the standing text and the tool notice is unified

## Why

Two carriages this repository wrote repeat a sentence at every step while carrying no decision the step makes.

The duty line is composed three times into every request a run sends: 79 characters as the closing line of each marked rules block (`units/workbench/kernel.js`:372 `RULES_REMINDER_LINE`, composed in `markedRulesBlockOf` at :1291-1294) and 153 characters again as the closing `rules_check` section of the prompt (:376 `RULES_CHECK_LINE`, composed at :1614-1620) - 311 characters in every request, in a machine that already carries a reminder inside the answer of the step a standing rule governs (:656 `stepReminderOf`, wired at `units/workbench/index.ts`:2405). Neither copy stands in a rules file: `tail -2 ~/.pi/agent/MACHINE_RULES.md` ends at the route lines, so what moves is the composition.

The sentence that names a ready-made tool beside the shell work a step did is written for one shape. `index.ts`:5685-5735 fires it for a text search over files of a source kind - `TEXT_SEARCH_VERBS` (:5650), a hand-rolled split of the command string and a token walk - and :5748 chooses the tool by hand, `symbol_search` for a name and `ast_grep_search` for a shape, while `TOOL_CATALOG` (:3908-3960) already maps that work and its neighbours onto tools this unit registers (`python`, the row at :3937 `running python the way the bash tool runs a command`) and onto tools another extension registers (`symbol_search` and `ast_grep_*` at :3947, `web_search` / `web_fetch`). A run that spends a shell step on `python3 x.py` is told nothing about the `python` tool; a run that greps a source tree is told about the lens tools.

## What Changes

- The composed duty line goes: `RULES_REMINDER_LINE`, `RULES_CHECK_SECTION` and `RULES_CHECK_LINE` leave `kernel.js`, each marked rules block closes at its own last line, and no closing section is composed. No rules text moves - the line was never stored in one, and no rules text is written by this change.
- The step-level reminder stays exactly as it stands (`stepReminderOf`, `STEP_REMINDER_MARK`, wired at `index.ts`:2405): it is the carriage that names a rule at the step whose action shape the rule governs, and it is what the removal leans on.
- The tool notice beside a shell step is composed once from `TOOL_CATALOG` and the tool surface this process reports: the step's own command is matched to the catalog row whose work it is, the row's tools are kept only when this process reports them, and the line is built with `catalogShape` from the tool's own declaration. `python3 x.py` is answered with the `python` tool named by its own shape - the reader's word of 2026-12-04: «про питон говорим, когда его вызывают из bash»; a text search over source is answered the same way. The hand-written pair of names in `pointerTool` goes, and the measured name-versus-shape choice moves into the catalog row it belongs to.
- The tool names a shell step is read from one list rather than five places (`kernel.js`:1247, :1260, `index.ts`:4668, :5685, :5778 all compare `event.toolName` with `"bash"` today), so the shell tool this repository plans next lands as one edit instead of a sweep.
- `skills/working-with-code/SKILL.md` stops naming which tool a micro-action must use: step 4 (write every code-pattern search through the pi-lens ast-grep skill) and its route row leave the body; step 3 keeps «read what is about to be changed» and the clause calling an edit «written blind» when its target was looked at through a shell command leaves it. The body's test list gains the reader's word of 2026-12-04: where a behaviour is removed, the test that held it is removed with it, and no test is written for an absence.
- Tests move with the functionality they hold: the assertions in `units/workbench/rules-stand-in-every-request.test.mjs` (:91, :134-135) that hold the duty line and the closing section are taken out, the `rules_check` part of the fixture in `rules-watch-notices-only-the-rules-texts.test.mjs`:103 follows, and no test is written saying the removed line is absent. One new test file stands for the unified notice, written red first.
- Not in this change: the `shell` tool this repository now designs (its own commands list, the project's working directory, the platform dispatch, `bash` left callable). It is opened as its own change; its explore is what the next approval arms.

## Capabilities

### New Capabilities

None. The work belongs to the capability that already governs what a shell step answers with.

### Modified Capabilities

- `machine-script-execution` - a requirement is added: the notice a shell step carries beside its own work names the tool this process reports for that work, composed from the catalog this repository already carries, for a tool of this unit and a tool of another extension alike.
- `rules-reach-a-running-session` - the requirement that carries the duty to check the step as the closing line of the composed rules area is removed. The requirement that carries the reminder at the step the rule governs is untouched.

## Impact

Files moved: `units/workbench/kernel.js`, `units/workbench/index.ts`, `skills/working-with-code/SKILL.md`, `units/workbench/rules-stand-in-every-request.test.mjs`, `units/workbench/rules-watch-notices-only-the-rules-texts.test.mjs`; new: `units/workbench/tool-notice-names-the-tool-a-step-ran-into.test.mjs`. The installed copy at `~/.pi/agent/packages/pi-workbench` is re-installed and the skill body read back. Nothing under `~/.pi/agent/` rules texts is written by this change.
