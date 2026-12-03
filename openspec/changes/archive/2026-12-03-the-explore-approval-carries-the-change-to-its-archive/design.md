# Design

## Context

See proposal.md - Why. The shape the machine holds today: `CHANGE_STAGES = ["explore", "propose"]` (units/workbench/openspec-core.js:1091), an artifact or a row write refused while the record holds no approval of explore (units/workbench/index.ts:2541-2546), a next-row ask refused while it holds no approval of propose (2918-2927), and the goal armed by the approve call only when `stage === "propose"` (openspec-core.js:1439-1445). The archive already needs nothing but the repeated change name, and `openspec-workflow-access` already states that a run which closed every row may ask for it; three sentences in `index.ts` (2653, 2947, 3059) still say the archive is his word.

## Goals / Non-Goals

**Goals:**
- One word from the reader opens the whole run: the artifacts, the rows and the archive follow it without a further confirmation.
- His hand stays the hand that arms the goal, and the moment it was armed is his moment.
- The refusal and answer sentences say what the code actually does.

**Non-Goals:**
- No new stage gate, no new record field, no second approval file.
- No change to what the explore stage owes the record (openspec-exploration) or to the evidence a row closes with.
- The guard that a change with an open row is never archived, and the guard that one project carries one active goal, stand unchanged.

## Decisions

1. **His word on explore arms the goal.** The approve call arms the goal in the same act that records the approval, under his hand, with the moment to the second; only the stage name moves. He chose this shape by tapping «Одно слово на explore» on 2026-12-03. Rejected: the checklist write arms the goal with the agent's hand - that is a goal armed by the machine's own judgement at a boundary, which is the hole the archived change `2026-11-30-the-goal-follows-his-approval-and-the-archive` closed. Rejected: recording a propose approval the reader never gave - `openspec-core.js:1431` refuses an approval whose hand is not his with the sentence "An approval the machine takes for itself is how a run starts work he never started", and the record would date an act he did not do.
2. **`stage` takes "explore" only.** A call naming propose is refused naming the stages his word clears. Rejected: accepting "propose" and ignoring it - `approvalDigestLine` (openspec-core.js:1796-1805) reports every stage of `CHANGE_STAGES` the record lacks, so a stage nobody can approve would nag every run that reads the record.
3. **The row ask waits on the explore approval, not on nothing.** `openspec_work action=next` keeps one gate and moves it to the approved stage. Rejected: no gate at all - a change whose explore was never read would hand out rows, and the record would hold no fact about who opened the work.
4. **The run that closed every row archives, and the sentences say so.** The repeated-name guard and the open-row refusal stay; only the wording that hands the archive to the reader changes. The upstream quickstart read 2026-12-03 at openspec.dev/docs/quickstart draws five steps - explore, propose, review, apply, archive - with the reader correcting the plan at step 3; this project drops that step by the reader's own word, and the pipeline skill says plainly that it is the reader's word and not upstream's shape.
5. **The explore stage still writes no artifact before his word.** Measured 2026-12-03: `openspec new change` writes `.openspec.yaml`, so the directory is already a held change and the first artifact write is refused - this change's own proposal.md was refused that way before his word arrived. The pipeline text will say what the code does (the reading is put to him, the artifacts arrive after his word) rather than keep a line the gate refuses. Rejected: an approval-free window for proposal.md - a gate with a hole in it is the gate this change is about.

## Risks / Trade-offs

- [A run works a plan nobody checked] → The reader's word is spent on the explore reading, which the exploration skill already owes him in full, and every row still closes with measured evidence the archive can be read against; he keeps the run's report.
- [A wrong checklist is carried to a close and archived] → The preflight (`openspec_work action=ready`) names the rows with nothing attached, the rows waiting on an open row and what strict validation refuses, before the first edit; the archive refuses on an open row or an unkept capability promise.
- [Existing records carry a propose approval that no stage answers to] → `parseWork` reads only the stages `CHANGE_STAGES` names, so an older record's propose entry is left in the file unread rather than deleted; no live change of either store holds one today.
- [The tests that pinned the two-stage gate keep passing against old wording] → Group 1 re-cuts them red first, against today's code, and names both first failures in the evidence.

## Migration Plan

1. Re-cut the approval test for the one-stage record and run it red against today's code.
2. Move the stage list and the arming in `openspec-core.js`, then the gate, the enum and the answer sentences in `index.ts`, until that test is green.
3. Re-cut the sentences naming the archive the reader's word, with the scan test that fails while they stand.
4. Move the two skill bodies, re-install with `./install-extension.sh --force`, and answer `--check` with no differs.
5. Validate strict, then archive this change with its name repeated - the first run of the rule it writes.
