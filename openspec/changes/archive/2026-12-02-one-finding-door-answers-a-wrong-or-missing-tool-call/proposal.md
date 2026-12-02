# Proposal

## Why

A run of this machine misnames a tool far more often than it looks for one, and the misfire is answered with nothing that says what to write instead. Measured over 13 session records since 2026-12-01 (a python3 pass over `~/.pi/agent/sessions`, taken 2026-12-02): 3321 tool results, of which **28** carry a tool name the process does not report and **26** carry a call the machine refused for its arguments, while the finding door was reached **4** times. `units/self-review/review.mjs` (2026-12-02, window 2026-12-01 to 2026-12-02, 14 records, 4151 script calls) counts the same two shapes as families - "a name written as a tool call" 82, "a refused argument" 37 - both already covered by finished changes (`2026-11-19-a-written-call-to-a-hidden-tool-name-is-corrected-in-the-run`, `2026-11-29-the-tool-surface-answers-its-own-failures`) and neither count has fallen. Three names stand today for finding a tool - `find_tool`, `foreign_tools`, and pi's own script globals `searchTools`, `ALL_TOOLS`, `describeTool` - and in the session that opened this change 6 script turns and 33 s of wall (1.0 s of it tool time) went to guessing the action words of `foreign_tools` after a near-miss hint named it.

His words of 2026-12-02: «нужно слить все инструменты поиска инструментов в один», «для неправильных вызовов инструментов дополнительно возвращать правильную структуру вызова», «при вызове несуществующих инструментов дополнительно возвращать результат инструмента поиска инструментов», «в описании codemode пишем о read и инструменте поиска инструментов и что для любого дела сначала нужно проверить поиск инструментов на наличие нужного инструмента», and on this explore reading: «давай вынесем правила codemode в машинные правила, чтобы машинные и пользовательские правила были единственным источником заполнения системного промпта ... правила codemode нельзя убирать в навыки, потому что без них агент не сможет прочитать навыки».

## What Changes

- **BREAKING** `foreign_tools` stops being registered. Its three readings become action words of the one finding door `find_tool`: `find` (the default, whose guarantee does not change), `surface`, `offer`, `place`. The tools this extension registers go from 16 names to 15, and 1840 characters of deferred declaration text (697 + 1143, from `node tools/agent-measure/tool-surface.mjs`, 2026-12-02) leave the surface.
- A script answer that carries a call the machine refused for its arguments gains one line naming that tool's accepted argument names and declared action words, read from the process's own declaration.
- A script answer that carries a tool name the process does not report gains the finding door's own result for the name the run wrote.
- The standing rules about the script door - the call form, what the script answers with, its bounds line, `read` as the call that reads a file, the finding call, and the ask-first step (any piece of work asks the finding door before the run writes it another way) - stand in the **machine rules text**, and the description of `codemode` is filled from that text. The reader's rules text and the machine rules text are the only sources that fill the standing prompt. These rules do not move into a skill.
- Unchanged: pi's script globals `searchTools`, `ALL_TOOLS` and `describeTool` stay callable from a script and stay unnamed in the standing text; the model-side `tool_search` stays withdrawn in the script-only mode; `bash` stays the fallback named by the finding answer's own text.

## Capabilities

### New Capabilities

None. The work belongs to capabilities this store already holds.

### Modified Capabilities

- `tool-surface-discovery` - one door instead of two: the finding answer keeps naming exactly one tool or `bash`, the surface reading and the reader's-rule offer arrive under the door's action words, and the script door's description carries `read`, the finding call and the ask-first step.
- `foreign-tool-rules` - the reading of tools other extensions register, the offer of one rule sentence for the reader's own text, and the home a placement weighed stay as behaviour, reached through the one door.
- `machine-script-execution` - two answered misfires beside the two this capability already answers (a script call that never parsed, a shell step that found nothing): a call refused for its argument shape, and a tool name the process does not report.
- `rules-reach-a-running-session` - the standing prompt is filled only by the reader's rules text and the machine rules text, and the text the script door carries is filled from the machine rules text rather than composed beside it.

## Impact

- `units/workbench/index.ts` - the two tool declarations, `TOOL_CATALOG`, `findingAnswerOf` (4042-4085), `foreignOfferOf` (4005-4040), the result-boundary advice around 5609.
- `units/workbench/kernel.js` - `scriptParseAdvice` (1121-1130) and the detectors standing beside it, `standingCallSpansOf` (288-295).
- `units/workbench/declaration-carrier.js` - `scriptDoorDescription`, which is what puts the standing text into the `codemode` declaration.
- `rules/skill-and-tool-rules.md` - the script-door rules and the ask-first sentence.
- Checks extended or rewritten: `finding-answer-names-one-tool.test.mjs`, `foreign-tool-rules-offer.test.mjs`, `catalog-names-its-tools.test.mjs`, `script-door-description.test.mjs`, `script-failure-answers.test.mjs`.
- `pibot`: no production code, no bridge behaviour, no settings. Its measure `tools/agent-measure/tool-surface.mjs` reports 16 tools from 2 extension units today and will report 15.
- Named as out of reach: pi's own near-miss hint inside its codemode runtime ("Did you mean ...") is not edited by this change; the change answers the misfire instead.
