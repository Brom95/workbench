# Tasks

## 1. The gate on the creation call

- [x] 1.1 the test that can fail is written first: openspec_change action=new with no word of the reader is refused and creates no directory, and with his word it opens a change whose record is born holding the explore approval and the goal armed under his hand - red against the current build, then green after 1.2
  Measured 2026-12-05: Measured 2026-12-05: units/workbench/change-opens-only-with-his-word.test.mjs written red first against the 2026-12-05 tree - 2 fail, 0 pass (bun test --timeout 30000): the no-word creation is answered {"ok":true,...} instead of a refusal naming explore and whose, and the with-word creation leaves no work.json behind.
- [x] 1.2 the gate lands: the new path takes whose and reason, refuses a creation without them naming the call that carries his word, and writes the record born with the explore approval and the goal armed under his hand
  Measured 2026-12-05: Measured 2026-12-05: units/workbench/change-opens-only-with-his-word.test.mjs green after the gate landed - 2 pass, 0 fail (bun test --timeout 30000): a creation with no word of the reader is refused naming the call that carries his word ({ action: "new", change: ... } beside whose/reason) and creates nothing; a creation carrying the word opens the change with its record born holding the explore approval and the goal armed under his hand. Full suite 704 pass 0 fail, tsc clean.
- [x] 1.3 openspec_work action=approve keeps covering a change that already exists without the approval: the artifact and row gates (index.ts:2770-2776, 3153-3157) are untouched and the existing approval tests stay green
  Measured 2026-12-05: Measured 2026-12-05: the four approval test files stay green against the landed gate - explore-approval-carries-the-change, a-change-that-owes-an-artifact-is-handed-the-one-it-owes, artifact-collapse-is-caught-at-the-write, change-opens-only-with-his-word: 16 pass, 0 fail (bun test --timeout 30000). The artifact and row gates the line names (index.ts 2770-2776, 3153-3157) are untouched by the creation gate: openspec_work action=approve still carries a change that already exists without the approval.

## 2. The skills carry the new order

- [x] 2.1 openspec-pipeline is re-cut: explore opens no change and ends with the findings answered to the reader, and propose opens the change carrying his word on them
  Measured 2026-12-05: Measured 2026-12-05: skills/openspec-pipeline/SKILL.md re-cut - explore opens no change (a reading that owes no change creates nothing) and ends with the findings answered to the reader, who judges them; propose names the creation call carrying his word (openspec_change action=new with whose "the reader" and reason), and a reading owing no change opens nothing. The one-confirmation sentence stays, with both paths named: the creation call carries the word and the record is born holding it; an already-open change carries it through openspec_work approve. Body stands at 7962 characters under the 8000 bound; suite 704 pass 0 fail, tsc clean.

- [x] 2.2 openspec-exploration is re-cut: the findings reach the reader before any change exists, the artifacts carry them only after his word, and a reading that owes no change creates nothing
  Measured 2026-12-05: Measured 2026-12-05: skills/openspec-exploration/SKILL.md re-cut - the findings reach the reader before any change exists (the skill applies before any change of the work exists), the artifacts carry them only after his word (proposal.md's Why and design.md's options are written at propose, and the creation call carries his word with whose and reason), and a reading that owes no change creates nothing: no change is opened and the answer stands as the finding. Suite 704 pass 0 fail after the re-cut.

## 3. Integration

- [ ] 3.1 the gate answers for the whole machine: the suite green, tsc clean, the change validates strict, and the rule catalogue carries no new line because the procedure lives in the skill bodies