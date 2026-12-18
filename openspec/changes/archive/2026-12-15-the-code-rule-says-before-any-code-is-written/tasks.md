# Tasks

- [x] 1. Strengthen the code rule line. Rephrase the code rule line in `pi-workbench/rules/skill-and-tool-rules.md` to carry the timing of the opening ("before any code is written") and the prohibition against reading the situation as already held, matching the research rule line. The old line stands in `rules/retired-rule-lines.md`.
  Measured 2026-12-15: code line rephrased in rules/skill-and-tool-rules.md (follow it from its first step ... before any code is written; the run does not read the situation as already held to pass the opening by); old line stands in rules/retired-rule-lines.md with the > prefix
- [x] 2. Remove the prose-structure tests. Delete `units/workbench/route-lines-name-the-duty.test.mjs` and `units/workbench/research-rule-fires-for-any-research-the-run-works.test.mjs`. Both test the shape of prose, which the reader names as bred.
  Measured 2026-12-15: ls confirms both route-lines-name-the-duty.test.mjs and research-rule-fires-for-any-research-the-run-works.test.mjs gone from units/workbench/
- [x] 3. Remove the spec requirement that prescribes testing prose. The agent-instruction-voice requirement "A line that reaches a skill names the act it reaches it for" is removed; the catalogue requirement in the same spec carries the duty statement.
  Measured 2026-12-15: delta carries a REMOVED block for the requirement; the catalogue requirement 'Both live rules texts stand as a catalogue' states the line names the situation, the full path and the act the run owes
- [x] 4. Align place-the-instruction. Remove the reference to the deleted check; state that a rule line reaching an entry skill carries the timing and the prohibition.
  Measured 2026-12-15: skills/place-the-instruction/SKILL.md 'The shape a rule line takes' now says no test asserts the shape of a line's wording and a line reaching an entry skill carries the timing and the prohibition; the route-lines-name-the-duty reference is gone
- [x] 5. Update the retired-count guard. `units/workbench/code-rules-stand-in-one-route.test.mjs` counts the retired lines; the count moves from twenty-seven to twenty-eight.
  Measured 2026-12-15: units/workbench/code-rules-stand-in-one-route.test.mjs assert.equal(retired.length, 28, ...) and the message names twenty-eight
- [x] 6. Move the live machine rules text. Run `./install-extension.sh`; `--check` answers 0 missing, 0 retired standing.
  Measured 2026-12-15: install-extension.sh --force retired the old code line and added the new one; --check answers 'rules: 0 missing, 0 retired lines still standing'
- [x] 7. Verify. `openspec validate` passes; the suite runs green without the prose-structure tests.
  Measured 2026-12-15: openspec validate passes; bun test --timeout 30000 units/ = 737 pass, 0 fail across 113 files