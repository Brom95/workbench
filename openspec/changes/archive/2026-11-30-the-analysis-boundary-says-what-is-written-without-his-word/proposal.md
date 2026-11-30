# Proposal

## Why

The boundary that carries the analysis and the offer handed at the same boundary now say opposite things. `units/workbench/index.ts` hands a session the body of `session-harness-analysis` at its settle boundary (row 1.2 of 2026-11-30-self-analysis-starts-at-a-boundary-and-ends-in-a-named-outcome) and, in the same set of entries, an offer whose text still reads "Starting it is the reader's word alone... take no further step on it". The skill's own ladder goes the other way as well: it states that the same reason in three or more sessions is "a change with rows, opened in the unit that holds the code", while the `self-review` capability says of this reading that "the reading opens nothing and edits nothing" and that a repeated mistake "SHALL put no task rows in the proposal it states". A run standing at that boundary is given two instructions and cannot tell which one the machine means.

## What Changes

- The analysis skill's ladder says what an analysis writes on its own authority and what waits: it writes a proposal carrying the mistake, the reading that counted it and its count, with no task rows, in the store whose code the mistake lives in; it names the shape it recommends (a rule, a change to a rule, a skill carried by a trigger, a change to an extension, a gate at the step); opening a change with rows, working it, writing rules text and archiving stay the reader's named word.
- The offer the settle boundary hands states what already happened at that boundary - the skill was carried, the reading ran - and what the session wrote (a proposal, or nothing) and what it did not write.
- No new mechanism, no new measure, no new trigger.

## Capabilities

### New Capabilities

None. The work belongs to `self-review`.

### Modified Capabilities

- `self-review` - a requirement is added for what an analysis opened at a boundary may write on its own and what it must leave to the reader's named word.

## Impact

- `skills/session-harness-analysis/SKILL.md` - the ladder in "What an outcome is".
- `units/workbench/index.ts` - the text of `sessionAnalysisOffer`.
- `units/workbench/analysis-skill.test.mjs` and `units/workbench/archive-offers-analysis.test.mjs` - the two cases that hold the texts to each other.
