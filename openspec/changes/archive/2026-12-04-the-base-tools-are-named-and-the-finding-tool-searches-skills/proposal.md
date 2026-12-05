# Base calls are named where a run reads them, and the finding answer reaches the skills

## Why

A run that works on code spends most of its turns on a handful of calls: read a file, change a line, run the gate, search the source. The standing text names two of them - the script door and the finding answer - and everything else the run has to recall or hunt for. The skills carry the same gap in the other direction: the procedure that starts a long step never names the calls that read its result and take it away, the procedure that measures an installed tool never names the reading that compares the installed copy with the checkout, and the procedure that ends a change's record never names the call that orders the next session for the rows still open. A run re-derives what the machine already has, or takes the shell for work a call already does.

## What Changes

- The call-shape part of the standing text names the machine's base calls in the form a script writes them, each with the arguments its own declaration carries: `bash`, `read`, `write`, `edit`, `python`, `grep`, `find`, `ls`. The script door's description is filled from that same part, as it already is for the finding call, and the composition weighs the base calls it names against the calls the process reports, naming a mismatch in the machine's own log.
- The settings the machine's own installer writes enable the harness's three search calls beside the script door. Measured in this session's script: the calls it can write stand at 38 and `await tools.grep({ ... })`, `await tools.find({ ... })` and `await tools.ls({ ... })` each answer that the name does not exist, while `settings.json` holds `defaultTools: ["+codemode"]`. The standing text may only name a call a script of this machine can actually write.
- The catalog the finding answer ranks carries a group for each search call, with the shapes their declarations carry, so a run that asks for a text search, a file by name or a directory listing is answered with the narrow call and its arguments instead of the shell.
- The finding answer names the skills of this machine beside the tools it ranks: a query whose work a skill carries gets the skill with the path a run opens it by, after the tool lines and inside the answer's own bound.
- Each skill states the calls its procedure uses, held in a named table the machine carries and read back against the bodies by a guard. The bodies that lack a name gain it: the background procedure names the four calls it starts, weighs and takes with; the measurement procedure names the installed-copy reading and the restart of the running process; the work-record procedure names the call that orders the next session.
- A check answers every call a session can write with the place that names it - the base line, the catalog group the finding answer ranks from, the words a mechanism travels with, or a skill body - and fails naming the calls no place carries.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `agent-instruction-voice`: the call-shape part names the base calls beside the two calls it names today, and the script door's description carries the same list.
- `agent-tool-review`: the settings the installer writes name the harness's own search calls beside the script door, so the calls the standing text names are calls a script can write.
- `tool-surface-discovery`: the set the finding answer ranks holds the base calls and the harness's search calls, the answer names the skill that carries the asked work, and every call a session can write is named where its work is met.
- `session-skill-selection`: a skill body names the calls its procedure uses, read against a table the machine carries.

## Impact

- `units/workbench/standing-prompt.js`: the call-shape part gains the base calls and the composition weighs them; `units/workbench/kernel.js`: the call-shape marks, the base-call reading and the skill descriptions the finding answer ranks.
- `units/workbench/index.ts`: catalog rows and stated shapes for `grep`, `find` and `ls`; the skill lines of the finding answer; the named table pairing a skill with the calls its procedure uses.
- `install-settings.mjs` and the machine's `~/.pi/agent/settings.json`: the additions list the installer writes and checks.
- `units/workbench/declaration-carrier.js`: no change - the door is filled from the readings of the part it already reads.
- `skills/`: `long-steps-go-to-the-background`, `review-agent-tool-measurement`, `openspec-work-record`, `session-harness-reading`, and the entry skills the bound guards are re-read against the new table.
- Tests: `units/workbench/script-door-description.test.mjs`, `call-shape-stands-once.test.mjs`, `standing-prompt-carries-call-shape.test.mjs`, `catalog-names-its-tools.test.mjs`, `finding-answer-names-one-tool.test.mjs`, `installer.test.mjs`, and three new files: `finding-answer-names-a-skill.test.mjs`, `skill-bodies-name-their-calls.test.mjs`, `every-call-has-its-place.test.mjs`.
