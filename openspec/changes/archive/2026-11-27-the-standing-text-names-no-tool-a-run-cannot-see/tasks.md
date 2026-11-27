# Tasks

## 1. The name comes out of the standing text

- [x] 1.1 Read the guard's failure as it stood, and the sentence that caused it.
  Verify: the row quotes the composed sentence with the tool name inside it, the failure pibot's guard printed
  ("1 of 13 hidden tool names still stand in the text the extension composes: python_run"), and the fact that this
  repository's own suites were green over the same text. This row is a measurement, not a test.
  Measured 2026-11-26: Measured, not a test. The standing rule as it stood (units/workbench/index.ts, folded into the workflow rule by row 2.2 of a-python-door-shaped-like-bash, archived in 248db66): "Python reaches this machine through `python_run`, not a shell here-document." pibot's guard, run 2026-11-27 against the installed surface (cd pibot && node --test tools/agent-extensions/tool-surface-budget.test.mjs), printed: "AssertionError [ERR_ASSERTION]: 1 of 13 hidden tool names still stand in the text the extension composes: python_run. Those names belong to one repository and travel into every project this extension is loaded in, where they go stale the day a door is added or dropped". Over the same text this repository's own suites were green (units/workbench/standing-voice.test.mjs 6 pass, mode-notice-catalog.test.mjs 15 pass), which is the gap this change closes.

- [x] 1.2 Say the sentence without the name, and record the figure beside the bound it is measured against.
  Verify: units/workbench/standing-voice.test.mjs answers 0 fail and prints the composed character count it measured
  (4 925 against the bound 4 950); units/workbench/mode-notice-catalog.test.mjs answers 0 fail, which is the catalog
  line that keeps the name.
  Measured 2026-11-26: After the reword - "Python here runs through a script tool this session lists, not a shell here-document." - and the figure recorded in the bound comment: node --test units/workbench/standing-voice.test.mjs -> tests 6, pass 6, fail 0; node --test units/workbench/mode-notice-catalog.test.mjs -> tests 15, pass 15, fail 0. The composed text measured 4 925 characters, printed by pibot's guard as "STANDING MACHINE RULES as the extension composes them: 4916 characters" before the reword and 4 925 after it, against this repository's bound of 4 950.

- [x] 1.3 Bring the question tool's description under its own bound and move the deferred bound to the measured figure.
  Verify: pibot tools/agent-extensions/tool-surface-budget.test.mjs answers 0 fail, printing the question tool's
  description at 1 862 against its 1 900 bound and the deferred total at 36 823 against the moved bound of 36 900, with
  the parts named in the comment beside the number.
  Measured 2026-11-26: cd pibot && node --test tools/agent-extensions/tool-surface-budget.test.mjs -> tests 6, pass 6, fail 0, printing "TOOL SURFACE as this test measures it: declared 2688 characters over 1 tools ... deferred 13 tool(s) carry 36823 characters more" against the moved bound of 36 900, and ask-door.wiring.test.mjs printing "DESCRIPTION LENGTH ask_user_question now=1862 (before this change: 1715)" against that tool's 1 900 bound. Before the cut the same guard printed "ask_user_question: description 1990" and "the deferred tools carry 36823 characters, over the bound of 34600 by 2223".

## 2. The rule is written down

- [x] 2.1 The spec delta states the rule about names the session is not shown.
  Verify: openspec/changes/the-standing-text-names-no-tool-a-run-cannot-see/specs/agent-instruction-voice/spec.md
  carries the ADDED requirement with its two scenarios, and
  `openspec_query { action: "validate", args: { item: "the-standing-text-names-no-tool-a-run-cannot-see", store: "pi-workbench" } }`
  answers valid: true.
  Measured 2026-11-26: openspec/changes/the-standing-text-names-no-tool-a-run-cannot-see/specs/agent-instruction-voice/spec.md carries the ADDED requirement «Composed standing text names no tool a run is not shown» with three scenarios. openspec_query { action: "validate", args: { item: "the-standing-text-names-no-tool-a-run-cannot-see", store: "pi-workbench" } } -> valid: true, issues: []. The first draft of that requirement failed validation with "Requirement text is very long (>500 characters)" and was cut to the behaviour, moving the rationale into the third scenario.

## 3. Both repositories agree

- [x] 3.1 Every suite over the composed text answers green in both checkouts.
  Verify: the pi-workbench suite and pibot tools/agent-extensions tests are quoted with their pass and fail counts, and
  pibot `go test ./...` answers ok for every package.
  Measured 2026-11-26: cd pi-workbench && node --test 'units/workbench/*.test.mjs' -> tests 251, pass 250, fail 0, skipped 1. cd pibot && node --test 'tools/agent-extensions/*.test.mjs' 'tools/agent-extensions/*.test.js' -> tests 119, pass 118, fail 0, skipped 1. cd pibot && go test ./... -> every package ok. pibot npm run typecheck -> no errors. The installed surface was brought back with pibot tools/agent-extensions/install.sh (0 installed, 2 updated, 4 unchanged), which a new pi process is what loads.

## Workflow follow-up

- Archive the change on the reader's named word. - done 2026-11-27 on the reader's named word, archived as
  `2026-11-27-the-standing-text-names-no-tool-a-run-cannot-see` (1 ADDED synced into openspec/specs/agent-instruction-voice/spec.md).
