# Design: the change opens only after his word on the explore

## Decisions

1. **The gate sits on the creation call, not on a pending approval.** `openspec_change` action=new takes the reader's word - whose: "the reader" and reason: his words - and the record it writes is born holding the explore approval with the goal armed under his hand. Rejected: a pending-approval store outside the tree (a journal or scratch entry the creation checks) - a second entity where one word in the call that creates suffices. Rejected: keeping creation free and gating only the artifacts - the reader's word of 2026-12-05 names the change itself («Изменение создается только после того, как пользователь одобрил выводы»), and a reading that owes no change would still leave its directory behind («иногда рассуждение не приводит к изменениям»).

2. **`openspec_work` action=approve stays for a change that already exists.** A change opened before this change, or an explore run on a change already open, still carries its word through approve; the artifact and row gates (index.ts:2770-2776, 3153-3157) are untouched and keep covering a change whose record holds no approval.

3. **Explore's findings reach the reader before the change.** The reading is reported in the run's answer; the proposal and the design written after his word carry them. The exploration skill's end moves from "findings written in proposal.md and design.md" to "findings answered to the reader; the artifacts carry them once his word opens the change". A reading that concludes no change is owed makes no call and leaves nothing on disk.

4. **One word, as now.** The approval and the arming arrive in the same call, so the standing requirement "the reader's approval of the explore stage arms the change's goal" holds unchanged in effect; the arming simply rides the creation call that carries the word instead of `openspec_work` action=approve. The requirement text is not modified: it names the recording of his approval, and the creation call records it.

5. **The skills move through this change, the rule catalogue does not.** The order of explore and propose is procedure the skill bodies carry, so `openspec-pipeline` and `openspec-exploration` are re-cut here; no line enters the machine rules text, whose catalogue routes to the entry skill and names no procedure (place-the-instruction, read 2026-12-05).
