# Proposal

## Why

The standing text carries one rule line about writing a tool call from a script, and that line is nowhere to be found at the
moment the call has already broken. Measured 2026-12-03 with `python` over `~/.pi/agent/sessions/*/*.jsonl` (18 files with a
working directory under `pibot_project`, mtime >= 2026-12-01): 4676 `codemode` script answers, 282 of them (6,1%) ending in
`Script error:`, and 122 of those 282 broken in the shape of the script or of the call - 53 scripts that never parsed, 21
written as Node modules (`require(`, `process`, `import` / `export`), 33 calls refused for their arguments, 15 answers of a
call read as a value of the wrong kind. The machine's own hint lines cover part of that area: 55 lines for a script that
never parsed against 73 such answers, 3 lines after a call refused for its arguments against 59 such answers, 7 lines for a
tool name the process does not report against 101 such answers.

## What Changes

- The live machine rules text loses its call-shape line (`rules/skill-and-tool-rules.md:42` - 1236 characters of the 5689
  this text holds over 42 lines). Its text is recorded in `rules/retired-rule-lines.md` as one `> ` line, and the installer's
  existing `retire_rule_lines` step (`install-extension.sh:129-141`) takes it out of the machine rules text already installed
  in the agent home. **BREAKING**: no rule line states the shape of a call any more.
- `units/workbench/standing-prompt.js` composes a part of the standing prompt beside the two marked rules blocks: the script
  body is raw JavaScript, the body of one async call - not JSON and not a fence; the script holds no file system, no network,
  no timer and no Node API; a call is written `await tools.<name>({ ...args })` with the name and the arguments taken from
  that tool's own declaration; a call that is malformed, refused, or read as the wrong kind raises its error and the script
  continues from the text of that error; a call the script never awaited is lost, and one still running at the end of the
  script is aborted; a long text goes to a file and the call carries the path; the script's first line states its own bounds.
- That part is composed only where the machine measured the mode a run writes its calls from: `deps.sessionMode()` (pi's
  `codemode.mode`, `units/workbench/index.ts:176-181`) through `modeFromHarness` (`units/workbench/unit-support-core.js:83-85`)
  and this extension's own decision `mode !== "codemode-only"` (`units/workbench/index.ts:3378`). When the host answers
  nothing about its mode, the part is not composed and the machine log names the reading it went on.
- The script door's own description is filled from the composed part instead of the rules text: `scriptDoorRulesOf`
  (`units/workbench/kernel.js:302-315`) is handed the machine rules text today (`units/workbench/index.ts:5205`);
  `SCRIPT_DOOR_SENTENCE_MARKS` is not changed.

## Capabilities

### New Capabilities

None. The work belongs to three capabilities this repository already has: `agent-instruction-voice`,
`rules-reach-a-running-session` and `machine-script-execution`.

### Modified Capabilities

- `agent-instruction-voice` - «The machine rules text carries its catalogue and the call shape a run needs»: the live machine
  rules text carries no line about writing a call from a script or finding a tool, and the shape stands in the composed part.
- `rules-reach-a-running-session` - «The standing text composes no section beside the rules blocks»: the standing text
  composes the call-shape part where the machine measured a script-call mode, and the scenarios «The way to call a tool is
  carried by the rules text» and «The script-door rules are weighed for a home» name the new home.
- `machine-script-execution` - two requirements added: the part is composed on a measured mode and not composed without one,
  and the part names the shape while naming no tool besides the file-reading call and the finding answer.

## Impact

Code: `units/workbench/standing-prompt.js` (the composed part), `units/workbench/kernel.js` (`scriptDoorRulesOf`),
`units/workbench/index.ts:5205` (what fills the script door's description), the mode reading (`units/workbench/index.ts:176-181`,
`units/workbench/unit-support-core.js:83-85`).
Rules: `rules/skill-and-tool-rules.md`, `rules/retired-rule-lines.md`; `install-extension.sh` changes only in the lines it retires.
Tests: `units/workbench/prompt-is-ours.test.mjs`, `units/workbench/script-door-description.test.mjs`,
`units/workbench/rules-carried-in-the-prompt-section.test.mjs`, `units/workbench/standing-routes-composed.test.mjs`,
`units/workbench/spec-shape.test.mjs`.
Journal: the composition line `standing prompt: forced N characters` answers the length of the composed text before and after;