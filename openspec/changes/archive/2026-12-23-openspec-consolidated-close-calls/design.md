# Design

## Context

The registered surface contains one `openspec` tool whose `close` action dispatches to the row-close role. The older `openspec_close` name remains in internal role objects, prompts, guard messages and tests, so a run can be sent to a call the session does not declare. The guard currently refuses every hand tick, while the native apply skill already instructs a manual checkbox update.

## Goals / Non-Goals

**Goals:**
- Make the consolidated close call the only documented tool route.
- Permit a manual row close only when the edit carries measured evidence under the row.
- Keep the no-evidence refusal and the existing artifact-write ownership intact.

**Non-Goals:**
- Do not register a second `openspec_close` tool.
- Do not add a duplicate global rules line for a procedure that belongs to the apply skill.
- Do not change `pi-stategate` or unrelated OpenSpec roles.

## Decisions

- **Evidence is read from the resulting text.** The hand-tick recogniser will construct the post-edit text for supported write/edit shapes and check the ticked row's `noteLines` for the existing `Measured` label. If the resulting text cannot be constructed, the guard keeps the refusal instead of guessing.
- **The fallback is checklist-scoped.** A manual close writes the checklist and its evidence; it does not claim the close tool's work-record side effect. Callers that can use the consolidated tool should prefer it.
- **One vocabulary.** Close-role refusals, prompts and guard messages will say `openspec { action: "close" }`; the native apply skill will require a `Measured` note for its manual checkbox step.
- **The focused test file is cleaned in this change.** At the reader's request, its existing Biome errors are included: automatic conversion is limited to `useTemplate`, and the one assignment inside an expression is moved into a statement. Warning-only rules stay untouched.

## Risks / Trade-offs

- A partial or ambiguous edit must not masquerade as an evidenced close → if the post-edit text is unavailable, the guard refuses.
- Manual close can leave the work record untouched → the design states that limitation and keeps the tool route preferred.
- A broad test-file rewrite can change test meaning → the automatic pass is limited to one rule, the assignment is rewritten separately, and the wiring suite is run in full.
