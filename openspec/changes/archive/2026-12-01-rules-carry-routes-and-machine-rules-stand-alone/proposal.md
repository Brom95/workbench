# Proposal

## Why

The standing text a run is greeted with carries the workbench's own rules beside the reader's, in one file and twice per request: 9658 characters composed, 5019 of them the rules block (`journalctl --user -u pibot.service`, 2026-12-01 06:38:40), and every request of this run added the same block again - 9658 to 14712 characters (`rules watch` line, 06:42:35). Eight of the 19 rule lines in `~/.pi/agent/RULES.md` were written there by the installer from `rules/skill-and-tool-rules.md`, and the tool surface reaches a run as a 3807-character catalog in the run-start message against a bound of 3800 (`units/workbench/mode-notice-catalog.test.mjs`). His words of 2026-12-01: rules are the only source of information an agent reads, the workbench's own rules stand in their own watched text, everything else arrives as a route - situation A, read skill A_s - with no tool catalog and one finding step in its place, and the tools other extensions register are read and offered back to him as rules.

## What Changes

- **BREAKING** The agent home holds two watched rules texts: `~/.pi/agent/RULES.md` keeps only the reader's own skills and rules, in his own form; `~/.pi/agent/MACHINE_RULES.md` holds the minimum rules for working plus the base names a run needs to read a skill, and it is what fills `<machine_rules>`. Both are re-read on change and re-injected into every request the way the one text is today.
- **BREAKING** The installer writes the workbench's own rule lines into `MACHINE_RULES.md` instead of into `RULES.md`, and the guard over the agent home names the two texts and refuses a third.
- The standing rules become routes: a line names one situation and the entry skill that carries it. Entry skills cascade - a new entry skill `openspec` names the pipeline skill, the artifact-writing skill and the work verbs - so a rule never carries a body.
- **BREAKING** The run-start message carries no catalog of tools. What stands is one finding step: it answers exactly one tool for a query, with that tool's declaration, and names `bash` when nothing fits.
- New: a reading of the tools registered by extensions other than the workbench, and one rule sentence offered for the reader's own text when a foreign tool answers work a run of this machine does in the shell or through the finding answer. Nothing is written to a rules text until he says so.
- The character bounds over standing text are stated per text rather than over one file.
- The tool that writes a standing rule, its refusal of an openspec rule-write route, and the form a written rule keeps are owned by the open change `the-rule-the-readers-word-is-written-by-its-own-tool` (`agent_rules`, 3 open rows). This change gives that tool the two texts to choose between; the choice - the reader's rule or the workbench's - is written there, not here.

## Capabilities

### New Capabilities

- `foreign-tool-rules`: reading the tools other extensions declare, and offering one rule sentence for the reader's own text when one of them answers work this machine does another way.

### Modified Capabilities

- `rules-reach-a-running-session`: the machine's rules are read from their own watched text and fill `<machine_rules>`; the reader's own text stays in `RULES.md`; the guard names the two texts and refuses a third; the installer writes its own lines into the machine text.
- `session-skill-selection`: the standing text names skills by route - situation to entry skill, entry skill to the skills under it - with the file path a run opens, and carries no skill list of its own.
- `tool-surface-discovery`: the run-start text carries no tool list; the finding step answers one tool with its declaration, or names `bash`.
- `agent-instruction-voice`: the standing text is two blocks with a stated bound each, and the bound figures are named for each block.

## Impact

- `units/workbench/kernel.js`: `rulesReading`, `liveRulesPathOf`, `markedRulesBlock` and the request guard work over two watched texts; `RULES_LIMITS` becomes a bound per text.
- `units/workbench/standing-prompt.js`: the composed prompt carries the machine block, the reader's text and the routes; the plain skill list stops being composed.
- `units/workbench/index.ts`: `modeNoticeText` loses the catalog lines and the price paragraphs; the skill-selection section becomes the route lines; a single finding answer and a foreign-tool reading are registered for the session. The foreign reading reads the same process inventory `modeNoticeText` reads today (`reading.foreign`, `deps.sessionToolInventory()`): a run of this machine was told "20 registered by other extensions, 12 of them declared" on 2026-12-01.
- `install-extension.sh` and `rules/skill-and-tool-rules.md`: the lines go to `~/.pi/agent/MACHINE_RULES.md`; the check for standing lines reads that file.
- Guards moved, not loosened: `units/workbench/one-live-rules-text.test.mjs`, `units/workbench/mode-notice-catalog.test.mjs` (its bound is met by cutting the catalog - this settles the open row 1.1 of `the-rules-reminder-and-the-mode-notice-name-their-ground`), `units/workbench/standing-voice.test.mjs`, `measure/rules-length-budget.mjs`, `measure/skill-offer-and-use.mjs`.
- Skills: a new entry skill carrying OpenSpec work and naming the skills beneath it; the machine text names entry skills only.
- Live texts on this machine: `~/.pi/agent/RULES.md` (19 lines, 4844 bytes today) is split; the installer's 8 lines move to the new file.
- Standing beside this change: `the-rule-the-readers-word-is-written-by-its-own-tool` (3 open rows) builds `agent_rules`; its new row states the choice between the two texts and the `rule: skill` form, and stands on this change.
- Upstream fact read in the explore: `searchTools`, `describeTool` and `ALL_TOOLS` are globals pi's codemode hands a script (pi-coding-agent `docs/codemode.md` lines 31-33), so the single-tool answer is built by the workbench, not by re-cutting those globals.
