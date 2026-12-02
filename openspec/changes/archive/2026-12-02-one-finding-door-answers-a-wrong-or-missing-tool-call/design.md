# Design

## Context

See proposal.md - Why. Three readings this design rests on, all taken 2026-12-02.

- This machine calls tools from inside a script. `~/.pi/agent/settings.json` carries `"defaultTools": ["+codemode"]` and `"codemode": { "mode": "only", "inlineBudget": 0 }`; the 13 session records since 2026-12-01 hold 3079 `codemode` calls and **0** session-level `find_tool`, `foreign_tools` or `tool_search` calls. So both misfires reach the run as text inside the `codemode` result, not as their own tool result.
- pi's own hooks, read in `@earendil-works/pi-coding-agent/docs/extensions.md` lines 364-369 and 1040-1046: a call that executes runs `tool_execution_start`, `tool_call`, `tool_execution_update`, `tool_result` ("Can modify result"), `tool_execution_end`; "An unknown tool or invalid arguments skip `tool_call` ... Each of these still gets `tool_execution_end` with an error result, so use `tool_execution_end` to observe every finalized call." Only `tool_result` is documented as able to modify a result.
- The standing prompt today: the request's system message is 3957 characters carrying only the marked block of `~/.pi/agent/RULES.md`, the marked block of `~/.pi/agent/MACHINE_RULES.md` and the working-directory line (measured in `2026-12-02-the-codemode-description-stands-in-the-rules-alone`). The one declaration the request carries is `codemode`; `units/workbench/declaration-carrier.js` hides the others and rewrites that description from the calls the machine rules text names (`standingCallSpansOf`, kernel.js 288-295).

## Goals / Non-Goals

**Goals:**
- One name reaches a tool the run was not shown; a misnamed or wrongly shaped call is answered with the call the run should have written.
- Every sentence about the script door is filled from the two rules texts, and from nothing else.
- The guarantee that a finding answer names exactly one tool, or names `bash`, is untouched by the merge.

**Non-Goals:**
- No edit to pi's codemode runtime, its script globals or its near-miss hint text; no change to `defaultTools` or `codemode.inlineBudget`.
- No finding answer that can return a list of tools.
- No change to `pibot` code, and no reading of the reader's rules text into a file he has not asked to change.

## Decisions

**1. The merged door keeps the name `find_tool`.** The machine rules line, the requirement "The standing text names the finding route, cheap first" in `tool-surface-discovery`, and `finding-answer-names-one-tool.test.mjs` all name it, so a new name would re-cut three standing texts to buy nothing. Rejected: keeping `foreign_tools` as an alias - two names to guess is exactly what this change removes.

**2. `find` stays the default action word.** `surface`, `offer` and `place` are reached only when the call names them, so a finding query still cannot answer with a list. Rejected: one answer shape that may return a list - it contradicts the existing requirement and its check.

**3. Both new answers ride the `tool_result` boundary of `codemode`, beside `scriptParseAdvice` (kernel.js 1121-1130).** That is where the misfire text actually arrives on this machine (see Context: 3079 script calls, 0 harness-level finding calls). Rejected: `tool_execution_end` - pi documents it for *observing* an error result, and a call refused by validation never reaches `tool_result`, where modification is documented. The cost of that rejection is named in Risks.

**4. The call structure an answer names is read from the process's own declaration** - the same source `tool-surface-discovery` compares the catalog against. Rejected: composing the shape in workbench text, which drifts from the declaration the harness validates against.

**5. The script-door rules stand in the machine rules text and are filled into the `codemode` description from there; they do not move into a skill.** His word of 2026-12-02: the machine rules text and his own rules text are the only sources of the standing prompt, and the codemode rules cannot be moved into skills "потому что без них агент не сможет прочитать навыки" - the call shape is what a run needs in order to reach a skill in the first place, so a skill is the one home that would hide it. Rejected: composing the sentence in `declaration-carrier.js`, which restores the second place that row 2.2 of `the-codemode-description-stands-in-the-rules-alone` removed. Rejected: the run-start notice - it is a message, not the standing text.

**6. The offer of a rule sentence keeps answering a candidate, not a file.** Under the merged door `offer` still writes nothing until the reader says so, and `place` still names the home it weighed without touching another package's files.

## Risks / Trade-offs

- [A refusal quoted inside a living answer could be answered a second time] -> the detectors speak only where no work ran, the way `scriptParseAdvice` gates today, and add one line per call.
- [The finding result appended to a missing-name failure could name the wrong tool] -> the whole finding answer travels, including its plain "no tool fits and the work goes to bash" form, so the run is never handed a bare name. Measured sighting for why this matters: `find_tool` asked `{ query: "open a new OpenSpec change with its description" }` answered `openspec_read`, not `openspec_change` (2026-12-02) - the ranking weighs the work words of a catalog group and not the action verb the query names.
- [Removing a registered name leaves text that names it] -> the row that removes it reads which files of this store name `foreign_tools` and closes with the removal measured, not with a claim.
- [A harness-level refusal - the model calling a declared tool wrongly - stays unanswered] -> accepted for this mode, priced by 0 such calls in 13 records; if the machine ever calls tools at that level, it is its own change.

## Migration Plan

Land in the workbench unit, run its own checks (`bun test units/workbench`), re-take `node tools/agent-measure/tool-surface.mjs` from the `pibot` checkout to see the count fall to 15, then reinstall the extension package the standing installer records. Rollback: the rules line and the registration stand in files the installer re-copies; removing the added rules line returns the description to its previous text.

## Open Questions

- Whether the ask-first sentence changes what runs actually do, measured as the ratio of finding calls to misfire calls over the next window (today 4 against 54). Answerable after the rows without changing the specs or the approach.
