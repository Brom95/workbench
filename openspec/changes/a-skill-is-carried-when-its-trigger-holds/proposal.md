## Why

The reader's word of 2026-11-29: a check is a deterministic mechanism and it takes universality away from the rules - a check answers one behaviour in one repository. What can stay dynamic and extensible, he says, is a deterministic mechanism for putting skills into context: the machine decides when a skill applies and carries it, instead of handing a list and hoping the run opens it.

That is where this machine already stands, one step short. The kernel composes a skills section and chooses which skills carry the work (`skillSelectionOf` in `units/workbench/index.ts`), but the choice is a hardcoded pair of names tied to an active change, and what it carries is the name and description - the body is still read by the run's own decision. `openspec/specs/session-skill-selection/spec.md` already measures the cost of an offer that is never opened, which is the friction being paid: skills offered every request and opened by nobody.

Searched the same step (pi's search tool, two further queries): one query returned irrelevant pages and is reported as such - a login page and unrelated notes, no answer; the second returned *ScaleMCP* (arXiv 2505.06416), which equips an agent with retrieval over its tools rather than a fixed list, the same move in the tool surface rather than the instruction surface.

## What Changes

- A skill declares the trigger that puts it into a run: the situation in the project the run stands in (an active change, an archived change and an analysis offer, a red suite, a repository whose tools are being reviewed), held in the kernel's table beside the skill name.
- When a trigger holds, the kernel carries the skill's body into the run's context, not only its description: the run is not asked to choose. When no trigger holds, nothing is carried, and the standing measure names the characters that were not paid.
- The always-standing core stays small: what every run must obey regardless of situation. Everything situational moves to a triggered body.
- Checks keep their place where they guard a behaviour a repository can test; the reader's point is recorded here - a check is not a substitute for a general rule, it is a different carrier, and the general part stays text where no mechanism can hold it.

## Capabilities

### Modified Capabilities

None.

### New Capabilities

None - `session-skill-selection` already states how the machine tells a session which of its skills carry the work, and what an unopened offer costs.

## Impact

- `units/workbench/index.ts` (the skills section and its selection), `units/workbench/kernel.js` if the trigger table belongs there.
- The skills measure that prices an offer (`measure/skill-offer-and-use.mjs`) gains the pair: carried by trigger, and offered with no trigger.
- Cost model: a triggered body is characters paid while its trigger holds; the number this change moves is the standing skills-section cost today plus the bodies carried per run, both printed by that measure.
- No change to the machine's rules text in this change; the rules it would retire are retired by the rows that carry them into a mechanism or a triggered body.