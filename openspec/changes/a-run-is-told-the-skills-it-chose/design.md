# Design

## Decision 1. The cost is measured before the selection is designed

measure/skill-offer-and-use.mjs reads the offered list out of the system entry the harness writes and counts a skill as
opened only when a call opens its file - the harness's own read call, or the nested `tools.read` call a script-only
session uses. Measured 2026-11-26 over `~/.pi/agent/sessions`, window 2026-11-18 to 2026-11-26, 48 sessions:
8.65 skills offered per session costing 4594 characters of prompt per run, 62 skill files opened between them
(openspec-pipeline 20, openspec-artifact-writing 18, ask-the-master 17, review-agent-tools 4, writing-for-the-reader 3),
and four names - the pi-lens four - offered in all 48 sessions and never opened. The first version of the reading
counted 222 "loads" by matching skill paths anywhere in a transcript, which is how a comment became a skill being used.

## Decision 2. The choice is stated in the session; nothing is hidden from it

The skills are what a run can reach when the moment arrives, and no run-start reading knows what that moment will be -
the four names never opened in the window are the ones a source-search run would open. So the selection does not remove
skills from the list: it names, in the same section the run already reads, which skills carry the work in front of the
session, computed from the project the session stands in (an OpenSpec root with an active change brings the pipeline
skills; no root and no active change brings none of them) and says the rest stand for the moment they apply. Rejected:
filtering the section - it would spend the 4594 characters on the same list and take away the skill a run did not know
it needed yet.

## Decision 3. It rides the section mechanism the standing rules already use

`machineRulesSection` already rewrites `event.systemPromptOptions.sections` at every run start, and pi patches only the
section that changed. The selection is one more section rewrite in the same shape, with the same rule for a host that
hands no mutable sections: name in the journal that it could not speak, and run on. No new handler kind, no new injected
message, nothing in the mode notice, whose bound the last change already spent.

## Decision 4. What makes a change need exploration is written into the skill that carries the pipeline

The item's second half - what the first rows of a change owe - is not a tool question, it is a rule a run follows while
it works. It goes into `skills/openspec-pipeline/SKILL.md`, where the run that opens a change already reads it, and it
is stated as three tests of whether a change needs exploration at all, plus what the exploration owes the change: the
notes attached to the row that did it, not a memory the next run has to rebuild.

## Decision 5. The modified capability the proposal named is not touched

The proposal expected the machine-skill requirements of `agent-tool-review` to carry the selection rule. Those
requirements are damaged in the current spec - one requirement text stops mid-sentence and one carries scenario
headings cut out of a single sentence - and copying that whole into a delta would launder the damage into a new
requirement. The selection lives in its own capability here; the damage is opened as separate queued work.
