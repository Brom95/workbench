# Tasks

## 1. The record carries his approval, and the goal follows it

- [ ] 1.1 The record carries his approvals, and a stage the approval has not reached is refused
  Verify: bun test --timeout 30000 units/workbench/goal-arms-on-approved-propose.test.mjs answers 0 fail, carrying an artifact write refused while explore holds no approval and a next-row ask refused while propose holds no approval, each naming the approval it waits on and writing nothing; the evidence quotes both first failures against today's code, which refuses neither.

- [ ] 1.2 His approval of the propose stage arms the change's goal active, with his hand named and the moment to the second
  Verify: the same file answers 0 fail carrying a case that records his approval and reads back goal active with set_by the reader and a set_at stamp to the second, plus a case that refuses to arm a second goal in a project already holding one and names both changes; the evidence quotes the two counts the cases print.

## 2. The archive clears the goal of the change it moves

- [ ] 2.1 The archive clears the goal of the change it moves and records the clearing in the machine's log
  Verify: bun test --timeout 30000 units/workbench/archive-clears-the-goal.test.mjs answers 0 fail carrying three cases - an active goal, a rest set at the reader's hand, and a change with no work record - and the note quotes the planted log line naming the cleared goal; red-first names what the code does today, moving the record with the goal held active (openspec/changes/archive/2026-11-30-no-analysis-is-offered-to-a-run-unasked/work.json).

## 3. The pipeline skill names the order that arms and clears

- [ ] 3.1 The pipeline skill names what arms a goal and what clears it
  Verify: skills/openspec-pipeline/SKILL.md read back names his approval arming the goal and the archive clearing it, and bun run measure/skill-structure-scan.mjs prints that file's row before the edit and after it - characters and parts missing - both quoted in the note.