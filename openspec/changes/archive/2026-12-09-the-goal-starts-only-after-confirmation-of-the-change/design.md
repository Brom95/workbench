# Design

## Context

See proposal.md - Why. The gate behind the reader's word stands at the artifact and row writes and at the row offer (units/workbench/index.ts). The goal is armed in three places: the approval that records his word (under his hand), a closing or unblocking row write (openspec-core.js, reached through the row-close tool with the agent's hand), and the settle boundary handing a row (index.ts, the agent's hand). The close, the archive and the boundary's push do not read the record's approval.

## Goals / Non-Goals

**Goals:**

- The goal starts only after the reader's confirmation: no arm without the record's approval of explore.
- The close, the archive and the boundary's push are held until the confirmation lands.
- The boundary names the missing confirmation at the step where a run meets the change.

**Non-Goals:**

- The shell CLI is not blocked: the machine sets rules, it does not restrict tools. A change opened outside the tool carries no approval, and the gates hold it.
- The approval that records his word keeps arming the goal under his hand.

## Decisions

- The gate reads the record's approval (stages.explore) at the three places the reader's plan names - the row-close tool, the archive action, and the settle boundary - using the same core.stageApproved check the artifact and row gates already use. One check, the record's own word.
- No separate check inside openspec-core.js: the goal arming on a closing or unblocking write is reached through the row-close tool, which the close gate holds, and the boundary arms through its own hand, which the boundary stop holds. A check in the core would guard a caller that does not exist.
- The boundary ends the pushing (kind "end") at an unconfirmed change rather than handing a turn: the reader's word is that the boundary stops and names the moment; the end line names the change and the missing confirmation, and the run owes the moment through the pipeline. Alternative considered: a handed turn naming the moment - rejected as a push past the confirmation.
- The naming lives in the boundary's end line and in the refusals: a line in the step's own answer keeps the rule present where the action happens. No rules-catalog line is written, because the situation "the order of an OpenSpec change's steps" is already named in the catalogue and the procedure lives in the tool bodies and the spec.

## Risks / Trade-offs

- A change opened through the shell before this gate keeps no approval and cannot work until his word lands through approve: the gates refuse it. Mitigation: the refusal names the call that carries his word, so the run records it and the work proceeds.
- The approval is carried by the call's whose and reason; a run that fabricates the word is not detected by the tool. Mitigation: the record names his hand and his words, and the reader sees the chain; the boundary's stop keeps the push off until the word stands.