# The rules and the tools are measured before they are cut

## Why

The reader's word of 2026-11-28: study our rules and ponytail's at scale, judge how the tools are used and how well
they work, and let the result be a large optimisation of the workbench and its rules; and use the study to improve the
machine's own self-improvement mechanisms, which may be too weak as they stand.

What the machine actually pays, measured 2026-11-28 over its own 110 session records:

- The standing rules text is 10,714 characters, sent as the `machine_rules` section of the system prompt on every
  model request. Across the records there are 38,571 assistant model responses: about 413 million characters, roughly
  115 million input tokens, spent on the rules text alone.
- Tool answers: 37,225. `codemode` answers 20,071 of them; the scripts inside it failed 1,554 times ('Script failed'),
  19.3% of codemode answers in October and 6.9% in November.
- bash runs 27,423 times (10,114 direct, 17,309 inside codemode) - about half of every tool call this machine makes,
  in both months, while the standing text and the tool catalog both tell the run to prefer a ready-made tool. The
  advice is not visible in the behaviour.
- The same tool with the same arguments is called again in the same session 1,301 times for bash, 493 for write, 370
  for openspec_query, 343 for read, 156 for openspec_write and find_symbol, 107 for openspec_work.
- Nested calls that answered not-ok: `read_symbol` 88 of 502 (17.5%), `edit` 293 of 3,330 (8.8%), `ast_grep_search` 29
  of 333, `openspec_query` 29 of 1,038, `openspec_work` 25 of 1,073.
- Asking the reader costs wall time: 189 question calls in November, 27.81 hours of waiting.
- The workbench adds code and almost never removes it: since 2026-10-01 the repository gained 46,139 lines and lost
  5,048 (9.1 added per deleted). The extension alone is 4,777 lines; the store holds 44 archived changes, 14
  capabilities, 157 requirements and 359 scenarios.

What ponytail carries, read the same day from the repository (`skills/ponytail/SKILL.md`, `AGENTS.md`,
`skills/ponytail-review/SKILL.md`, `skills/ponytail-audit/SKILL.md`, `benchmarks/`): a ruleset of about 2,700
characters - roughly a quarter of ours - with an ordered ladder before writing code, an explicit never-cut list, a
requirement to end every reply with what was skipped, review and audit skills that read the code the change touches
rather than the diff, and measurement: `benchmarks/behavior.yaml` runs the arms with and without the ruleset ten
times against a JavaScript grader, with the no-ruleset arm as the control, and `benchmarks/agentic/` runs a headless
agent per task and scores lines of code, output tokens, cost, time and hidden checks.

The difference that matters is not the wording of the rules. It is that their rules are measured as behaviour and ours
are not. Our self-review counts failure families in tool answers; it cannot say whether any of the 18 standing rules
changed what a run did, what a run cost, how much existing code it reused, or how much code it left behind.

## What Changes

- The research is written into this change: our rules with their measured cost, ponytail's ruleset and its measurement
  machinery, and the measurement of how our tools are used and how well they answer.
- A run measure stands in this repository (`units/self-review/`): the same records the self-review already reads are
  read again for behaviour - tool calls and errors per tool per month, bash share, script-failure share, identical
  repeated calls, not-ok nested calls per tool, question wall time, and the characters the standing rules cost.
- The measure is a ready-made tool of the workbench, so a run calls it instead of writing a measurement script outside
  the repository - every number in this proposal came from a script in `/tmp`.
- Behaviour gates: one fixed task list, a scratch git repository, the same agent with the current standing text and
  with a candidate one (`--agent-dir` swap, `pi --print`), several runs each, graded by the measure: lines added and
  removed, tests written and passing, tool calls, repeated calls, wall time.
- The rules are then cut with the gate's numbers in hand: the ladder and the never-cut list are imported, rules that
  answer the same question are merged, and the standing text carries a character budget that the measure prints and
  the guard enforces.
- Defects the measure sighted in our own tools are chased: `read_symbol` answering not-ok in 88 of 502 nested calls,
  `bg_kill` in 7 of 9.

## Capabilities

### New Capabilities

- `run-behaviour-measure`: the machine measures what its runs do with tools, what they cost, and how their rules
  perform, as a standing instrument rather than a script written per question.

### Modified Capabilities

- `self-review`: the requirement about reading the machine's own repeated mistakes is copied whole and restated so
  the reading also states behaviour, not only failure families.
- `agent-instruction-voice`: the standing rules text carries the ladder the run walks before writing code, the list of
  what is never cut, and the requirement to name what was skipped or not checked.

## Impact

`pi-workbench/units/self-review/` (new measure and its tests), `units/workbench/index.ts` (the measure as a tool and
its catalog line), the tests that guard the standing rules text, `~/.pi/agent/RULES.md`, and
`pi-workbench/units/gates/` (the arms harness). A tool is added and the rules text changes, so the session's process
is restarted once the rows that add them are closed.