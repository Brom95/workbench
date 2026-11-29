## Why

The reader's word of 2026-11-29, after two attempts at reporting an analysis: the shape that worked was a plan named by what stops happening - no shell step can hang, a call whose meaning is clear is taken, a counter names the failures - and that is how analysis results are to be presented. The earlier report described what the run had done and left him asking what would change.

The method of an analysis is held in the shipped skill and in the kernel (archived 2026-11-29 as `2026-11-29-the-analysis-rules-live-in-a-skill-the-offer-names`), so this shape belongs there and not in the machine's rules file.

## What Changes

- MODIFIED: the requirement that a skill carries how a session analysis is aimed now also states how an analysis is reported - each finding named by what stops happening in the harness, the number beside it named only where it prices a choice, and what was deliberately not proposed said as such.
- The shipped skill `session-harness-analysis` gains that shape in its closing section, in place of the current sentence list.
- Nothing is added to the tool surface and no rule is added to `~/.pi/agent/RULES.md`.

## Capabilities

### Modified Capabilities

- `agent-tool-review` - the requirement about the analysis skill states the report shape as well as the aim.

## Impact

- `skills/session-harness-analysis/SKILL.md` and the test in `units/workbench/archive-offers-analysis.test.mjs` that already reads the shipped skill.
- `measure/skill-structure-scan.mjs` re-measures the skill afterwards; its three parts must stay present.