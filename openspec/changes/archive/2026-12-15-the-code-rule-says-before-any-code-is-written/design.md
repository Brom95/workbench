# Design

## Context

The code rule line in `skill-and-tool-rules.md` said "Open... and follow it" but carried no timing and no prohibition, while the research rule line carried both. The wording gap let this run treat the opening as optional timing. The apparatus that guarded the wording - tests that assert the shape of a rule line - is itself the defect: testing the structure of prose is brittle and meaningless.

## Decisions

**The code rule line carries the timing and the prohibition.** The line is rephrased to carry the timing of the opening ("before any code is written") and the prohibition against reading the situation as already held, matching the shape the research rule line already carries. The old line stands in `retired-rule-lines.md`; the installer moves the live text.

**The prose-structure tests are removed.** `route-lines-name-the-duty.test.mjs` and `research-rule-fires-for-any-research-the-run-works.test.mjs` test the shape of prose - they assert the wording of a rule line. This is bred: a line that carries the timing and the prohibition is read by the run that follows it, not by a test that asserts its shape. The tests leave the tree. The structural tests that do not test prose stay - they check the installer names the list, the rules come from their home, and the composed text carries the routes.

**The spec requirement that prescribes the check is removed.** The agent-instruction-voice requirement "A line that reaches a skill names the act it reaches it for" prescribes the check over the catalogue's wording. It is removed; the catalogue requirement in the same spec already states what a rule line carries (situation, full path, act the run owes), so the duty statement survives without a test policing it.

**The retired-count guard moves.** `code-rules-stand-in-one-route.test.mjs` counts the retired lines; adding the old code line to `retired-rule-lines.md` moves the count from twenty-seven to twenty-eight. The guard is updated to match, not deleted - it checks list mechanics, not prose shape.

**place-the-instruction is a skill-body change.** The skill body drops the reference to the deleted check and states that a rule line reaching an entry skill carries the timing and the prohibition. The rules do not get a copy of the procedure.

## Trade-offs

- **No test guards the wording.** The code rule line is verified by the installer (--check) and by the agent following the rule (behavioral), not by a test. This is the reader's call: testing prose is bred.
- **The prose-structure tests are removed, not rewritten.** The reader named them as bred, so they leave the tree rather than being rewritten to a structural check.