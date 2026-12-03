# Design

## Context

`units/workbench/standing-prompt.js` composes the whole greeting: `composeStandingPrompt` (lines 31-42) puts `## Rules`, the
marked block of the reader's rules, the marked block of the machine rules, and the working-directory line, and nothing else;
`standingPromptReplacement` (lines 45-100) reads both blocks and sets `options.forceSystemPrompt`. The shape of a call from a
script stands today in the live machine rules text (`rules/skill-and-tool-rules.md:42`), and the script door's description is
filled from that same text: `units/workbench/index.ts:5205` hands `scriptDoorRulesOf` (`units/workbench/kernel.js:302-315`)
the rules text and looks for two sentences by `SCRIPT_DOOR_SENTENCE_MARKS`. The mode is read from the host
(`deps.sessionMode()`, `units/workbench/index.ts:176-181`) and turned by `modeFromHarness`
(`units/workbench/unit-support-core.js:83-85`); the session decision stands in `units/workbench/index.ts:3378`
(`if (mode !== "codemode-only") return tools;`).

## Goals / Non-Goals

**Goals:**
- The shape of a tool call written from a script stands in the standing prompt exactly where the machine measured that mode.
- The live machine rules text loses its call-shape line, and the retirement reaches the copies already installed.
- The script door's description keeps being filled from standing text rather than from the rules text.

**Non-Goals:**
- The refusal hint lines (`scriptParseAdvice`, `scriptToolRefusalAdvice`) are not rewritten here; a hint after a call refused
  for its arguments (3 lines over 59 such answers) is separate work.
- Neither the tool set nor its mode rule (`units/workbench/index.ts:3378`), nor any tool declaration, nor
  `SCRIPT_DOOR_SENTENCE_MARKS`, is changed.
- The error rate is not re-measured after implementation: the numbers 4676 / 282 / 122 belong to this change as its ground.

## Decisions

1. **The composed part of the standing prompt is the home of the call shape.** Rejected: the rules line, which stands where
   nothing reads it at the moment of failure (122 of 282 broken answers); a skill, which a run reaches only once it can
   already write the call; the tool descriptions, which in a `codemode-only` session are all registered deferred and are read
   on demand - 101 answers carried a tool name the process does not report.
2. **The gate is a decision taken in code at composition time, not a clause the model is asked to apply.** It reads the
   host's reported mode and this extension's existing decision. Rejected: inferring the mode from the visible tool list;
   probing the mode with a call; writing a conditional sentence («if the machine stands in script mode») into the text,
   which the model can apply wrongly and which the journal measures nothing about.
3. **No mode reading means no composed part**, with the log naming the empty reading it went on. Rejected: composing the part
   anyway, which would put script-shaped instructions in front of a run that calls tools directly.
4. **The part names exactly two calls** - the call that reads a file and the call that answers the finding question - and no
   other tool name, because `agent-instruction-voice` «Composed standing text names no tool hidden from the run» fails any
   other name standing in composed text.
5. **The script door's description is filled from the composed part.** `scriptDoorRulesOf` stays the only reader of the two
   sentences and the marks stay; only what is handed to it changes (`units/workbench/index.ts:5205`), otherwise the door is
   handed nothing and keeps the harness's own description.
6. **The line leaves by the existing retirement mechanism** - one `> ` line in `rules/retired-rule-lines.md` plus its removal
   from `rules/skill-and-tool-rules.md`; `retire_rule_lines` (`install-extension.sh:129-141`) touches only the installed
   machine rules text and never opens the reader's own text. Rejected: editing installed copies by hand.
7. **The part is measured as part of the composed text, not as a rules block.** `MACHINE_RULES_LIMITS` (6000 characters, 30
   lines, 14 rules - `units/workbench/kernel.js:360`) stays the bound of the rules blocks; the part is measured by the
   composition log line (`standing prompt: forced N characters`) and by a bound its own test names. Rejected: counting it as a
   rules block, which would make it pay the rules limits and stop being text the machine composes.

## Risks / Trade-offs

- The forced prompt grows by the text of the part, and every request of every project this extension is loaded in pays for
  it. The measure is the composition log line, taken before and after.
- On the way over, the shape can stand twice (rules not yet retired, part already composed) - the guard that reads both the
  rules block and the composed part names that.
- Changing the forced prompt is a provider cache miss; that is the standing text's existing mechanism, not a new one.
- A run that reads only the rules files, with no composed standing prompt, loses the shape there: what compensates is the
  script door's description and the log line naming the mode reading used.