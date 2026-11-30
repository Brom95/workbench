# Proposal: no analysis is offered to a run that was not asked for

## Why

The capability `agent-tool-review` states today, under the heading "The kernel offers the analysis after a change is archived" (openspec/specs/agent-tool-review/spec.md:1222): the kernel SHALL put a session analysis offer into the session that archived a change, naming the run's own tool use and rules as what the analysis reads, and SHALL NOT start the analysis without the reader's word.

The code carries it in two places (units/workbench/index.ts, read 2026-11-30): `sessionAnalysisOffer` at line 1135, called at the settle boundary at line 5076, and the answer of the call that archives a change, which appends the sentence "the analysis offer for this archive stands at the end of this run ..." at line 2732 and marks the result with `analysisOffered: true`. The offer text itself says that the reading "is open work here, not something to be asked for" - so what reaches the run is not information about a possibility but work handed to it at a boundary.

What that produced in this session, read from its own record (2026-11-30T08-56-36-305Z_01a22bab-9ad1-71f2-9658-d4a221c04a57): two archives in one run, two offers, and three change proposals written by the run that no one asked for. The reader's word of 2026-11-30 names this as what must go: the automatic offer is removed, and at a boundary the machine may send only a question to him - never an offer of analysis to the agent.

How often the offer becomes work, from the standing reading `measure/skill-offer-and-use.mjs` through run_measure (window since 2026-11-18, 61 sessions): the skill that carries how an analysis is run, session-harness-analysis, is named to 9 sessions and its file is opened in 8 of them. The offer converts into work in almost every run that carries it.

A reading beyond the checkout. The web search engine this machine drives (yandex, per `measure/web-engine-sweep.mjs` 2026-11-30 12:51 - yandex answered 5 results in 645 ms; duckduckgo and startpage returned challenges, EmptySweepError) answered two phrasings of this question with unrelated pages, so the outside reading was taken from the arXiv API instead: https://arxiv.org/abs/2405.06682, "Self-Reflection in LLM Agents: Effects on Problem-Solving Performance" (43 results for the query, read 2026-11-30) - measured effects of self-reflection differ by model and task, which is why making reflection an automatic hand-over at every archive is a design choice, not a settled gain, and why whose word starts it matters.

## What Changes

- The settle boundary hands the session no analysis entry: `sessionAnalysisOffer` and its call go away, and with them the offer's claim that the analysis skill was carried into the session and that the reading is work owed at the boundary.
- The answer of a call that archives a change names where the change moved and carries no sentence about an analysis; the `analysisOffered` mark goes with it.
- The archive boundary still writes its fact into the machine's own log, so the next reading can see that an archive happened without a run being told to do something about it.
- The capability `agent-tool-review` drops the offer requirement and gains one that a boundary hands the run no work it was not asked for, and that the kernel sends nothing to the reader on its own.
- The machine's rules text carries the reader's line: at a boundary the machine may appeal to him only as a question, and an analysis starts on his word.
- The tests that assert the offer is rewritten to assert its absence.

Not built here, and named rather than quietly dropped: the kernel asking the reader a question at each archive. His word today permits a question and removes an offer; it does not order one. The question route is not this extension's - the workbench registers 15 tools and none of them is a question tool - so a kernel-driven question is bridge work that waits for his named word.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `agent-tool-review`: the requirement about the kernel offering an analysis after an archive is removed, and a requirement stands in its place that a boundary hands the run no work it was not asked for and that the kernel sends nothing to the reader by itself.

## Impact

- `units/workbench/index.ts`: `sessionAnalysisOffer`, its call at the settle boundary, the sentence added to an archive answer and the `analysisOffered` mark.
- `units/workbench/archive-offers-analysis.test.mjs` and the tests beside it (`analysis-skill.test.mjs`, `skill-rules-not-triggers.test.mjs`): what they assert about a boundary changes from presence to absence.
- `~/.pi/agent/RULES.md`: the reader's line about what may stand automatically, and the line that an analysis goes through its skill.
- Every settling run that archived a change stops carrying the offer block - a few hundred characters of prompt per such run, and no instruction to work at the boundary.
- `measure/skill-offer-and-use.mjs` needs no change: it already counts what a session is named and what it opens, and the next reading can compare the offers.
