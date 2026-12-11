# Design

## Context

See proposal.md - Why. The machine's skills stand under `skills/` and ship through the installer: `collect_shipped` ships every file under `skills/`, and `named_rule_lines` ensures the catalog lines of `rules/skill-and-tool-rules.md` in the live `~/.pi/agent/MACHINE_RULES.md`. The guards read the checkout: `skill-bodies-name-their-calls.test.mjs` pairs every skill with a row of `units/workbench/skill-call-pairs.js` and reads each paired body against its row; `entry-skill-body-bound.test.mjs` guards the entry bodies under `ENTRY_SKILL_BODY_BOUND` (8000); `skill-hides-itself-from-the-models-choice.test.mjs` requires `disable-model-invocation: true`; `route-lines-name-the-duty.test.mjs` requires every catalog route line naming a skill file to open with the act; `code-rules-stand-in-one-route.test.mjs` pins the catalog line count and requires the one line about writing code to name working-with-code alone. `read`, `grep`, `bash` and `python` are the machine's own calls and a session of this machine writes them.

## Goals / Non-Goals

**Goals:**
- The review and the test-first discipline each carry a fixed order the machine holds: one entry skill, one route line, one table row, one capability spec.
- Both skills pass the guards as shipped: under the body bound, hiding from the model's choice, naming the calls their procedure reaches for, with route lines that open with the act.
- The routes reach the skills from the machine rules text, and the installer ships them to the installed package.

**Non-Goals:**
- No tool is registered: `read`, `grep`, `bash` and `python` are the machine's own calls.
- The reader's own rules text is not written by this change.
- No change to the openspec machinery, the background machinery, or the pibot-side code.

## Decisions

**D1: The skills are this machine's own MIT writing carrying the methodology found, not foreign skills copied.** Why: obra/superpowers and addyosmani/agent-skills are MIT, but their bodies are written for other hosts (naming `npm test`, `jest`, foreign frontmatter) and fail this machine's guards as trees; the disciplines they carry are procedures, not copyrightable expression, so they are carried as this machine's own MIT writing, author brom. Rejected: copying the foreign trees (foreign calls, over the bound, other hosts' vocabulary).

**D2: The test-first discipline carries the anti-inflation guard as a core, not the Iron Law for every step.** Why: the reader's concern of 2026-12-12 was that test-driven work would inflate the tests to unbelievable volumes. The evidence (Wikipedia on testing private methods versus public interfaces, freeCodeCamp on behavior not implementation, the superpowers skill's own minimality) shows the suite inflates from testing implementation details, over-mocking and coverage-chasing, not from test-first itself. So the skill carries the anti-inflation invariants (behavior through the public interface, one behavior per test, real code, no coverage for coverage's sake) and holds red-first to the work that earns it - a feature or a defect - not to every trivial row, which is the lean stance working-with-code already holds. Rejected: the Iron Law for every step (inflates the suite, contradicts working-with-code's "red-first is not asked for at every row").

**D3: The review skill is named `review-a-change`, not `code-review`.** Why: `code-rules-stand-in-one-route.test.mjs` requires the one rule line about writing code to name working-with-code alone, and a route line naming a skill whose path carries the word "code" would read as a second code route. `review-a-change` names the act (reviewing a change) and its path carries no "code". Rejected: `code-review` (the word "code" in the path reads as a second code route).

**D4: The two capabilities are distinct from `session-skill-selection` and from `agent-tool-review`.** Why: `session-skill-selection` carries how skills are routed and guarded generally; `change-review-procedure` and `test-driven-procedure` state what each discipline itself carries - the order, the invariants, the stops. `agent-tool-review` carries the review of a tool the agent's own session uses; `change-review-procedure` carries the review of the change itself, and the two route lines stay disjoint. Rejected: amending existing capabilities (their requirements hold for every skill and state no review or test-first behavior).

**D5: Attribution stands in this design, not in the skill bodies.** Why: the bodies are this machine's own writing under MIT; the methodology they carries is a procedure, and the sources studied are named here as the finding record. The skills carry `license: MIT` and `author: brom` like the other shipped skills.

## Risks / Trade-offs

- [The test-driven route could overlap working-with-code's code route] -> the two lines name different situations (writing code versus working a feature or defect test-first); the duplicate-situation reading compares route lines and the gate answers it green.
- [A description could steal a finding-answer query meant for another skill] -> the descriptions carry review and test vocabulary and none of the time or background vocabulary; the `finding-answer-names-a-skill` test's long-steps queries are checked green by the gate.
- [The review skill could be opened for work review-agent-tools already carries] -> the review skill names the change itself and routes to review-agent-tools when the change adds a tool the agent uses; the two situations stay disjoint.
