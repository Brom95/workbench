# Proposal

## Why

The reader's word of 2026-12-01, quoted twice in one session and recorded in `openspec/changes/archive/2026-12-01-measures-of-a-run-wait-for-the-readers-word/proposal.md`: «Мы отказываемся от подсчётов», «Мы перестаём всё измерять». His own rule `Measures` was removed from the live rules text (`~/.pi/agent/RULES.md`) directly, with no change opened. What the same word still reaches is the machine's own side, which lives in the extension, in the skills and in the main specs and cannot move by a text edit.

This explore read that side and found the counting still standing in three places. (1) A run is greeted with counts it did not ask for: `units/workbench/index.ts:4101` composes "registered N, declared to the model N, hidden N" in the mode notice, and the figures come from a fresh pi process started for the reading (`startSurfaceReadingOf`, units/workbench/index.ts:514-527, `DEFAULT_SURFACE_READING_TIMEOUT_MS = 30000` at line 454). (2) The rules text is still measured as a length: `units/workbench/kernel.js:310` `RULES_LIMITS` (20000 characters, 60 lines, 24 rules) and `MACHINE_RULES_LIMITS` at line 317 are named in three files only - `grep -rl RULES_LIMITS units measure` answers `units/workbench/rules-text-is-bounded.test.mjs`, `units/workbench/index.ts`, `units/workbench/kernel.js` - and the composing answer still names the characters each rules text brought. (3) The main specs ask for figures the scripts no longer produce: `measure/rules-length-budget.mjs` and its guard are already gone (`git status --porcelain measure/rules-length-budget.mjs` answers ` D`, removed on 2026-12-01 by `change-artifacts-are-written-by-the-tools-that-own-them` row 2.3), while `openspec/specs/agent-instruction-voice/spec.md:87`, `openspec/specs/agent-tool-review/spec.md:1092` and `:828` and `openspec/specs/run-behaviour-measure/spec.md:9` still require them.

## What Changes

- **BREAKING** The mode notice stops carrying the tool-surface counts of the running process. The reading that starts a fresh pi process stays where it answers a question a run asked - `agent_files` with `action: installed` - and the in-process reading stays behind `agent_files` with `action: counts`. The sentence about the withdrawn finding call keeps the state it measured and drops the priced counts from the text; the price stays in the probe and in `AGENTS.md`.
- The rules text a run is told about is named, not measured: the moved-rules notice names the rules that moved, and the composing answer names the file each rules text came from without the characters it brought. `RULES_LIMITS` and `MACHINE_RULES_LIMITS` stay where they guard - the refusal that reaches a rule bound keeps naming the bound it reached.
- The appeal procedure keeps its three acts and its notes on what was replaced and what was cut, and states no byte counts of the draft or of the second version.
- The standing measures over a run's lengths, contexts and durations are removed with their guards: `measure/session-scan.mjs`, `measure/rules-resend-payments.mjs`, `measure/tool-wall-time.mjs` and their test files. The reading over a run's rules and the reading over failing calls stay, taken where a row's Verify line or the reader's word names them.
- A step that names no stop time keeps the bound it is given, and the text that names the bound keeps naming it: a bound the machine enforces is not a measurement of a run.

## Capabilities

### New Capabilities

None. Every behaviour here belongs to a capability the project already keeps.

### Modified Capabilities

- `agent-instruction-voice`: the standing rules block keeps its place and its rule count and stops being reported as a character length bounded by a figure.
- `agent-tool-review`: "The cost of the rules text is stated where it is paid" and "The wall time a run waits inside a tool call is a standing measurement" are removed.
- `run-behaviour-measure`: "The machine measures what its runs do with tools" is removed; the readings over failing calls and over the rules a run worked under stay askable.
- `tool-surface-discovery`: the withdrawn-call requirement keeps the withdrawal and states the choice without the counts; "The withdrawn-call sentence names the state it measured" is removed.

## Impact

- Code: `units/workbench/index.ts` (mode notice, `findingCallSentence`, the surface reading and its timeout setting), `units/workbench/kernel.js` (the limits stay as guards; the composed notices stop naming figures), `units/workbench/measure-tools.js`.
- Measures: `measure/session-scan.mjs`, `measure/session-scan.test.mjs`, `measure/rules-resend-payments.mjs` and its test, `measure/tool-wall-time.mjs` and its test. `measure/rules-compliance-reading.mjs`, `measure/tool-call-friction.mjs` and `measure/tool-discovery-probe.mjs` stay.
- Skills: `skills/appeal-to-the-reader/SKILL.md` (step 3). The capability it routes to, `reader-appeal-procedure`, keeps every requirement it holds today - it asks for a shorter second version, not for a printed figure - so this change carries no delta for it and the archive is not asked to write one, `skills/session-harness-analysis/SKILL.md` (the instruments it lists).
- Tests: `units/workbench/codemode-mode-notice.test.mjs`, `units/workbench/surface-machine-reading.test.mjs`, `units/workbench/surface-declared-units.test.mjs`, `units/workbench/rules-text-is-bounded.test.mjs` - each moves with the figure it pinned, and none is replaced by a guard that demands the figure's absence.
- Text: `AGENTS.md` ("The run-start message has two figures, and only one is bounded"), `rules/skill-and-tool-rules.md` if a line names a cut measure. The live rules text already moved.
- Machine: the installed copy and a restarted pi process are what make the new notice reach a running session.
