# The explore approval carries the change to its archive

## Why

The reader's word of 2026-12-03: «После одобрения explore работа должна продолжаться до архивации без подтверждений и завершаться самостоятельной архивацией», and the same word tapped over the options of this explore («Одно слово на explore»). Today the pipeline stops for his word twice. Measured 2026-12-03 on the change this proposal stands in: `openspec_write` refused its own proposal.md with «the-explore-approval-carries-the-change-to-its-archive holds no approval of its explore stage, so its artifacts and its checklist are not written: approvals: none recorded for this change», and `units/workbench/index.ts:2923` refuses `openspec_work action=next` for a change whose propose holds no approval — the second question his word has just closed.

## What Changes

- The record carries his approval of **one** stage: explore. `CHANGE_STAGES` becomes `["explore"]`, and `openspec_work action=approve` takes `stage: "explore"` only — a call naming propose is refused naming the stage his word clears.
- His word on explore arms the change's goal `active`, under his hand and to the second. The arming moves off the propose approval.
- **BREAKING** A row ask no longer waits on an approval of propose: `openspec_work action=next` offers the next row of a change whose explore carries his word, and every stage after the explore — the artifacts, the rows, the archive — goes without a second confirmation.
- The sentences in the tools that call the archive "the reader's named word" are rewritten to what the live spec already holds: the run that closed every row archives it itself, with the change name repeated.
- The pipeline skill and the artifact-writing skill carry the new boundary: no reader reading of the plan stands between the plan and the rows, and the run that finished the rows archives the change.
- The tests that pin the two-stage gate, and the fixtures that carry a propose approval, move with the gate.

## Capabilities

### New Capabilities

None. The behaviour belongs to `work-goal-lifecycle`, the capability this store already holds for what a change's goal owes the reader.

### Modified Capabilities

- `work-goal-lifecycle` — "A stage is worked only after the stage before it carries the reader's approval" names one approved stage and one gate; "The reader's approval of the propose stage arms the change's goal" is removed and its duty stands under a heading naming the explore stage.

## Impact

- `units/workbench/openspec-core.js` — `CHANGE_STAGES` (line 1091 as read 2026-12-03), the `approve` branch of `renderWork` (1421-1445), `approvalDigestLine` (1796-1805), and the comments that name propose as the stage arming the goal.
- `units/workbench/index.ts` — the `stage` enum (2871), the next-row gate (2918-2927), the guard that reads `stage === "propose"` (3070), the approval answer lines (3148-3151), the two tool descriptions (2590, 2846, 2860), and the three sentences naming the archive the reader's word (2653, 2947, 3059).
- `skills/openspec-pipeline/SKILL.md` — the explore, propose, apply and archive items of "The order, and where each step stops" and the paragraph that keeps the review step his.
- `skills/openspec-artifact-writing/SKILL.md` — the closing line "Archiving is the reader's word, not a judgement call".
- Tests — `units/workbench/goal-arms-on-approved-propose.test.mjs` is re-cut for the one-stage record; the fixtures at `workbench.wiring.test.mjs:1581` and `tool-call-shape.test.mjs:21` carry a propose approval today.
- The installed copy at `~/.pi/agent/packages/pi-workbench/` moves with `./install-extension.sh --force`, which installs the units and the skills the manifest declares.
