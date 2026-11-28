# Tasks

## 1. The picker is measured over the tasks a run meets, in a stated set of option orders


- [x] 1.1 The picker is measured over the tasks a run meets, in a stated set of option orders
  Verify: bun measure/decision-tool-choice.mjs --variant names answers a first-pick count and a top-3 count over the catalog order and four named shuffle seeds, quotes the median wall time and the input tokens per question, and prints the keyword matcher of pi's own example beside it as the baseline.
  Measured 2026-11-28: bun measure/decision-tool-choice.mjs --variant names, 20 tasks, 32 tool names as the options, five orders (catalog order plus named shuffle seeds 11, 23, 41, 57): first pick right: 15/20 in every one of the five orders. right tool inside the top 3: 19/20 in catalog order, 20/20 in the four shuffled orders. wall time median 1.29-1.31 s per question, slowest 1.58 s; input tokens 171 per question (max 175). baseline printed beside it - the keyword matcher of pi's own search-tool example, same tasks: 9/20. For contrast, the same tasks asked with each tool's one-sentence description: first pick 14/20 in catalog order and 17/20 in the shuffled order 11, median 11.95 s, 1 472 input tokens - which is why the pick is asked with names (design decision 1).
- [x] 1.2 The tools whose standing text is worth withdrawing are named, and the picker is measured on their family
  Verify: the reading prints each named tool's listed character count and the share of the standing tool text they carry, and the same measurement is re-run over the named tools' own family as the option set - the first-pick count over that family is quoted, because a pick that confuses openspec_read with openspec_work cannot justify withdrawing either of them.
  Measured 2026-11-28: bun measure/decision-tool-choice.mjs --variant names --report-text prints the standing text and its share: standing tool text this catalog carries: 31337 characters over 32 tools 1. openspec_read 4013 chars, cumulative 4013 = 13% | 2. openspec_work 2747, 6760 = 22% | 3. ask_user_question 2503, 9263 = 30% | 4. journal 2349, 11612 = 37% | 5. restart_host 2007, 13619 = 43% | 6. openspec_write 1820, 15439 = 49% | 7. agent_files 1742, 17181 = 55% | 8. openspec_change 1567, 18748 = 60% of the standing text The family measurement the row asks for - the same script over the openspec family plus agent_files (9 options, measure/tool-choice-family-openspec.json, 16143 characters of standing text), counting only the 6 tasks whose right tool is inside that option set: first pick 4/6, right tool inside the top 3 5/6, median 0.61 s, 72 input tokens; keyword baseline 2/6. the two misses name the confusion the design speaks of: openspec_read answered as openspec_change, openspec_update answered as agent_files. Four of the eight tools carrying the most standing text are openspec_*, and that is the family the pick confuses - so withdrawing their text is not decided by their length.
## 2. The pick reaches the run, and the text follows the tool it names

- [ ] 2.1 The workbench half asks the pick and answers with the top three and their probabilities
  Verify: bun test --timeout 30000 units/workbench/tool-pick.test.mjs answers 0 failures: against a fake endpoint the answer names three tools with the probabilities behind them and the model asked; the second and third names are carried even when the first is wrong; when the service is not standing the answer says so and asks nothing.
  Files: units/workbench/decision-core.js, units/workbench/tool-pick.test.mjs
- [ ] 2.2 The named tools are registered so their text is not standing, and the pick brings it when it is needed
  Verify: bun test --timeout 30000 units/workbench/deferred-surface.test.mjs answers 0 failures: the named tools are registered with an exposure that keeps their description out of what the model side is offered until they are active, activating one reports it as active, and a run can name a tool the pick did not choose in the same call that reports the pick.
  Files: units/workbench/index.ts, units/workbench/deferred-surface.test.mjs
  Notes: pi's own mechanism is used rather than a new one - exposure deferred, activation through the harness's active-tool list, the updated tool list carried on the next request.
- [ ] 2.3 The tool that asks the pick is registered in this unit and reaches the installed package
  Verify: the wiring and catalog guards name the new tool among the ones this unit registers, the tool-text budget still holds over the tools counted, and ./install-extension.sh --check answers installed for every shipped file of the installed package.
  Files: units/workbench/index.ts, units/workbench/workbench.wiring.test.mjs, units/workbench/catalog-names-its-tools.test.mjs, install-extension.sh

## 3. The live reading on this machine

- [ ] 3.1 The live reading compares the standing surface with the picked one, with the host restarted between them (the reader's word of 2026-11-28)
  Verify: the same three named tasks are run twice on this machine - once with every description standing, once with the deferrable set withdrawn and the pick naming what to load - and the row's evidence quotes for each reading the wall time of the task, whether the tool first chosen was the one the rules call right, and the characters of tool text that reading carried.
  Files: measure/decision-tool-choice.mjs, units/workbench/index.ts
  Notes: a tool-list transition can invalidate the model side's cached prefix; the reading reports what this machine's provider did.

## 4. The promise reaches the spec

- [ ] 4.1 The promise reaches the spec
  Verify: openspec validate a-picked-tool-brings-its-own-description --type change --strict answers valid with no issue, and the delta's requirements are read back from the change.
  Files: openspec/changes/a-picked-tool-brings-its-own-description/specs/tool-surface-discovery/spec.md