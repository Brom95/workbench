# Tasks

## 1. The goal says who moved it, and what it moved off

- [ ] 1.1 A goal reason in the reader's voice names the hand it claims, or the door asks
  Verify: a case in units/workbench/openspec-core.test.js calls the goal write with reason "the reader asked for X" and no whose, and reads back either a refusal naming the two hands or a record whose set_by matches the reason it carries; red first the write lands as set_by agent and the answer says nothing about the mismatch.
- [ ] 1.2 A new active goal is refused while a change of the project holds one only the reader can lift
  Verify: a case activates a goal on change B while change A of the same project holds state blocked with a reason naming the reader's word, and reads a refusal naming A and the call that lifts it; red first the write lands and the row the machine pushes next belongs to B (measured 2026-11-26: blocked for the finished change, active at 05:23:42Z on a change the same run had created).