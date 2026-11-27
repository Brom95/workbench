# Proposal

## Why

The machine measures the text of the tools a session pays for, and the measurement is over its own bound. Measured 2026-11-27 with the surface as it now registers: the deferred tools carry **37497 characters against a bound of 36900** (over by 597), and one description - `openspec_read`, **2466 against the 2400 bound** for a tool that also carries the generated naming note - is over the bound written for its kind. The same guard answered 37554 and 2470 at the starting commit of the rename, so this is not a new wound; the rename measured it. The suite that guards it (`pibot/tools/agent-extensions/tool-surface-budget.test.mjs`) answers 147 pass, 1 skip, 2 fail today and failed at that commit too.

## What Changes

- The text is cut where it repeats what the schema or a refusal already says: the long parameter descriptions of `openspec_read` (`args` 1159 characters, `calls` 643) and `openspec_work` (`action` 1279), and the part of `openspec_read`'s description that restates its own action list.
- What is not cut: the sentences that name a measured refusal, the sentence naming the shell reading each tool stands in for, the redirect text that sends a caller to the right tool, and any guideline that prevents something no code can detect.
- No tool is renamed, no action is removed, no argument changes. What a run can ask is unchanged; what it pays to learn is smaller.

## Capabilities

### Modified Capabilities

None. The bound and the rule about what a tool's text owes the reader already stand in `agent-tool-review` ("The text a tool costs is bounded where it is actually paid"); this change brings the text back under the figure that requirement already states.

## Impact

- `units/workbench/index.ts` and `units/workbench/openspec-core.js`: the descriptions and parameter descriptions of `openspec_read` and `openspec_work`.
- The guards that measure it: `pi-workbench/units/workbench/tool-text-budget.test.mjs` and `pibot/tools/agent-extensions/tool-surface-budget.test.mjs` (the machine-wide figure).
- Tests that quote phrases out of these descriptions are the check that the meaning survived.
