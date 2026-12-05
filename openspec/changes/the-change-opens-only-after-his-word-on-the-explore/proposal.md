# Proposal: the change opens only after his word on the explore

## Why

Measured 2026-12-05: the pipeline opens a change at the start of explore - `openspec_change` action=new (units/workbench/index.ts:2844) creates the directory with no approval check - and only the artifact and row writes wait for the reader's word (index.ts:2770-2776, 3153-3157). A reading that concludes "no change needed" therefore still leaves a change directory on disk. The reader's word of 2026-12-05: «Изменение создается только после того, как пользователь одобрил выводы сделанные в explore шаге. Иногда рассуждение не приводит к изменениям, по этому артефакты нужно заводить после того, как выводы explore одобрены.»

## What Changes

- `openspec_change` action=new refuses a call that carries no word of the reader on the explore findings: nothing is created, and the refusal names explore and the arguments that carry his word.
- A creation call that carries his word (whose: "the reader", reason: his words) opens the change with its work record born holding the explore approval and the goal armed under his hand - the one word a change asks him for stays one word.
- `openspec_work` action=approve stays for a change that already exists without the approval: a change opened before this change, or an explore run on a change already open.
- The skills carry the new order: explore opens no change and writes no artifact; its findings reach the reader, and the change and its artifacts open only on his word.

## Capabilities

### New Capabilities

None. The work belongs to the two capabilities this machine already holds.

### Modified Capabilities

- `work-goal-lifecycle` - the approval of explore now gates the opening of the change itself: neither the change directory nor any artifact of it exists before his word.
- `openspec-workflow-access` - opening a change through the tool gains the requirement that the creation call carries the reader's word on the explore, and the record is born holding it.

## Impact

- `units/workbench/index.ts` - the `openspec_change` new path and its parameters.
- `units/workbench/openspec-core.js` - the record the creation writes: born with the explore approval and the armed goal.
- `skills/openspec-pipeline/SKILL.md` and `skills/openspec-exploration/SKILL.md` - the order of explore and propose.
- Tests under `units/workbench/`; the rule catalogue needs no new line - it carries no line on when a change opens (read 2026-12-05 over rules/skill-and-tool-rules.md).
