# Proposal

## Why

The reader's direction of 2026-11-27: the workbench should analyse on its own, and it should be concerned with how to speed up and simplify the agent's work rather than with how many calls a session made - spotting the patterns and the errors that recur matters more than the count.

Today the instruments answer counts first. Read out of this session's own record with the existing scanner (`node measure/session-scan.mjs <session.jsonl> 120`): 242 wrapper calls, 5 wasted moves, 25 text searches of source files, 53 planning tool calls and 5 shell readings of planning files hidden inside the wrapper. What a reader can act on from those five wasted moves is the pattern, not the number: four of them are the same mistake - a script that died on its own quoting (a template literal ended by a backtick, a string that closed a JSON argument twice, an escape left in Go source) - and the fifth is a tool called by a name this project retired the same day. The scanner prints each line and leaves the grouping to whoever reads it; that is the work the reader is asking the workbench to do itself.

The method is not this repository's invention. Searched 2026-11-27 (a search engine over the open web, results read as snippets): a survey of LLM agent trajectory analysis that works from failure attribution to enhancement, a working method for detecting tool-call errors in an agentic workflow (schema checks that can be shipped today, then trace-level detection), and a taxonomy line for environment-side agent failures - Aegis. The shared shape across them: classify what went wrong, group it by cause across traces, and let the group - not a raw count - decide what to change.

## What Changes

- The analysis becomes a thing the workbench runs by itself: it reads the session records under `~/.pi/agent/sessions`, needs no running bridge, no live pi process and no hand to hold it, and it answers the same question in any project directory it is pointed at.
- The finding it prints is a **pattern**: a named kind of mistake, how many times it cost a step, which sessions it appeared in, and the change that would remove it - a tool's argument shape, a sentence in a tool's text, a guard in a suite, a line in a skill. A pattern is reported when it repeats: more than once inside one session, or in more than one session.
- The first pattern families it names, all of them already visible in the records:
  - a call refused for its arguments, grouped by the argument and the action that refused it;
  - a script that dies on its own quoting, grouped by the syntax failure rather than listed one by one;
  - a name a project has retired still being called, which is what a rename costs;
  - a file read in the shell when a ready-made tool answers that reading, and a source file searched by text when a source-search tool exists;
  - a tool looked for with the discovery calls when it had already been called in the same session;
  - a call the harness asked for again, and whether the retry succeeded.
- Counts stay as the raw material underneath, quoted beside each pattern so a claim can be re-taken. A run that reports only a count is answered with what the count means, not with the count.
- Nothing about the bridge changes: this is the workbench reading its own machine's records.

## Capabilities

### Modified Capabilities

- `agent-tool-review` - the preflight says what the archive will refuse before the archive runs; an archive names the placeholder Purpose it wrote into a capability spec; the message a script-only run is greeted with names the tool-finding helpers as the script's own.
- `openspec-workflow-access` - a checklist group may be named by its number or by the title the checklist prints, and a name that matches nothing is refused naming what the file holds.

## Impact

- `measure/session-scan.mjs` and its tests: the classifiers stay, a grouping layer is added on top of them, and the report shape changes.
- `measure/tool-call-friction.mjs`: its numbers become inputs to patterns rather than the answer a review quotes.
- `units/workbench/`: the reach question stays where it is; the analysis reads records, not a running process.
- `measure/` names one reading for this: the pattern report, runnable from any project directory.
