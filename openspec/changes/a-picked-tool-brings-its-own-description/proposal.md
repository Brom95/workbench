# Proposal

## Why

The tool text a session carries is the largest single piece of instruction the model side pays for. Measured on this machine 2026-11-28: the 32 tools one session of this project is offered carry 31 337 characters of listed description (about 7 800 estimated tokens), and 63 918 characters counting the declarations the codemode listing writes out. The standing spec already holds that the model-side finding call stays withdrawn until a measurement prices the alternative (tool-surface-discovery). That measurement now exists, and it prices two things at once.

Measured with `bun measure/decision-tool-choice.mjs` against the decision service this repository stands (Kev-4B on the cores), over 20 tasks a run of this project actually meets, each with the tool this project's rules name as the right one, and the whole 32-tool catalog as the options:

- names only: right first pick 15/20, right tool inside the top 3 in 20/20, median 1.29 s per question, 171 input tokens.
- names plus each tool's one-sentence description: right first pick 14/20 in catalog order and 17/20 in one shuffled order, right tool inside the top 3 in 20/20, median 11.95 s, 1 472 input tokens.
- the keyword matcher from pi's own search-tool example, same tasks: 9/20 in catalog order, 7/20 shuffled.

So the small model is better than the keyword matcher and worse than certainty: it picks right about three times in four, and the right tool is always among its first three. The descriptions bought nothing measurable for the pick and cost nine times the wall time and nine times the tokens - because the decision endpoint answers in one forward pass over the whole option set, and 1 472 tokens of options means about 12 seconds on eight cores.

What the descriptions are actually for is the other half: they tell the model how to *use* a tool, which is what the naming change (the-tools-are-named-for-what-they-do) and the per-unit text bound protect. pi carries the mechanism that separates the two: a tool registered with `exposure: "deferred"` is not declared to the model, a loader activates it with `pi.setActiveTools()`, and the docs state that the model receives the complete updated tool list on the immediately following request. The pick can come from the small model at 171 tokens and 1.3 s; the contract arrives when the tool is actually needed.

## What Changes

- The workbench half asks the decision service the whole tool list and the task, names only, and reports the pick with its probability and the runners-up - a proposal, never a gate.
- The tools that are picked-and-activated carry their descriptions on demand instead of in every request; the ones a run cannot do without stay standing.
- The pick is a top-3 report, not a single word, because the same task measured 14/20 in one option order and 17/20 in another: the order the options arrive in is part of what is measured, not weather.
- Which tools may be deferred, and what a run pays when the pick is wrong, are decided in the design and named here.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tool-surface-discovery`: the finding route is priced by a measurement over real tasks, and the pick is made by the decision model this machine stands rather than by a keyword matcher.
- `agent-tool-review`: the review checklist carries the figure for what a pick costs and how often it is right, so the next reading can re-run it.

## Impact

- `measure/decision-tool-choice.mjs` and `measure/tool-choice-catalog.json` - the measurement and the catalog snapshot it reads.
- `units/workbench` - the half that asks the pick and reports it, and the registration of the tools it may defer.
- `decision.service`: `--ubatch-size 2048` was needed for a question whose options carry descriptions (at the default 512 the endpoint refused 1 386 tokens of question and options).
- Nothing changes for the bridge, the translator, or the dialog the reader sees.