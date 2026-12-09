# Proposal

## Why

The reader's word of 2026-12-09: «После завершения этапа explore нужно предоставлять план работы и требовать его подтверждение у пользователя. После получения подтверждения работа продолжается. Сейчас задача сразу превращается в изменение и продолжается до архивации» - and his correction «Цель стартует только после подтверждения изменения», confirmed by his tap on the plan. Measured the same day in this machine's records: two changes of the pibot project (the-start-menu-points-at-the-project-and-hides-management, the-update-button-installs-the-latest-release-from-github) went from the reader's task to the archive inside one run - opened through the shell, no approval of his explore in their work records, the goal armed by the agent's hand at the closing of a row, and the settle boundary carrying each to the archive. His confirmation of the work plan was never in the chain: the gate that holds artifacts and rows behind his word does not reach the close, the archive, or the boundary's push.

## What Changes

- The goal starts only after the reader's confirmation: no goal is armed on a change whose record holds no approval of its explore stage, under any hand. The approval that records his word arms the goal under his hand, as today.
- Closing a row is held until his confirmation: the close refuses a change whose record holds no approval, naming explore and the call that carries his word; nothing is written.
- The archive is held until his confirmation: a change whose record holds no approval is not moved.
- The settle boundary stops at a change whose confirmation has not landed: the pushing ends, no row is handed and no goal is armed, and the line names the change and the missing confirmation.
- After confirmation the work continues to the archive without new interruptions, as the reader's word of 2026-12-03 already states: the same run takes the archive.

## Capabilities

### New Capabilities

None. The change holds no new capability; it modifies `work-goal-lifecycle`, which the section below lists.

### Modified Capabilities

- `work-goal-lifecycle`: the goal starts only after the reader's confirmation; the close, the archive and the boundary's push are held until his confirmation lands, and the boundary names the missing confirmation.

## Impact

- units/workbench/index.ts - the row-close tool's gate, the archive action's gate, and the settle boundary's stop at a change without confirmation. The goal arming inside openspec-core.js is reached through these gated paths, so it needs no check of its own.
- units/workbench tests - the new red-first check; the existing approval tests stay green.
- openspec/specs/work-goal-lifecycle/spec.md - the delta syncs at the archive.