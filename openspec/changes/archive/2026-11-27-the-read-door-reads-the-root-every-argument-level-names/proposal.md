# Proposal

## Why

The read door tells a run that a question may name the repository it is about, and then reads that name from one level only: a `store` is honoured at the top of the call or inside the action's own arguments, but a `project` is honoured only at the top, so a question that carries the repository where the door's own refusal tells it to put it is answered about some other repository. Measured 2026-11-27 in the first process that loaded the door after it accepted a store at either level: `{ action: "changes", args: { project: "<workspace>/pibot_project/pi-translator" } }` was refused with "this directory holds no openspec/ of its own, and 3 of its sub-directories are OpenSpec roots ... Name the one to work in with store" — the named repository never reached the reading, and the refusal described the session's own directory instead of the one the call named.

The same session measured the other half. Four batch elements that wrote their store beside the element's action were refused ("arrived at the top level of batch element 1 ... an action's own arguments belong under args, as { action: \"rows\", args: { store: ... } }"), and the shape those refusals printed works for `store`: the same two questions, rewritten with the store inside each element's own arguments, answered two different repositories in one call. The identical rewrite for `project` was refused with the sentence above, and the door's own account of a list still claims the batch is answered "against the one root this call resolves" (units/workbench/index.ts:839) while the batch loop resolves a root per entry and units/workbench/store-reading.test.mjs already guards it ("a batch entry keeps its own store and the call-level store fills the entries that name none (1.3)"). A run cannot learn the door's real shape from its account of itself; it pays refusals to discover it.

## What Changes

- The read door reads the repository a call names from **every level that names it**: the top of the call, the action's own arguments, and each question of a list. A question naming a repository is answered from that repository, never from the directory the session happens to work in.
- A question of a list may name its own repository the way it already may name its own store; the repository named at the top of the call fills the questions that name none.
- A refusal that prints a corrected shape prints one the door accepts: what it shows for a stray `store` or `project` is what the caller must write for the call to work.
- The door's own account of a list says what a list actually does — each question answered from the root its own arguments name — and stays inside this unit's door-text bound, with the figure before and after the trim quoted.

## Capabilities

### New Capabilities

None. This work belongs to the capability the read door is already specified under.

### Modified Capabilities

- `openspec-workflow-access` — one ADDED requirement states that the repository a call names is read from every level that names it (the top of the call, the action's own arguments, one question of a list) and that the door's own account of a list claims nothing the door does not do; one MODIFIED requirement, "A wrong argument is answered with the arguments that action takes", now requires the shape a refusal prints to be a shape the door accepts.

## Impact

- `units/workbench/index.ts`: `rootNamed` (reads the repository at either level), the batch loop (a per-entry root that may name a repository as well as a store), the `calls` parameter text, and the `store`/`project` parameter text.
- `units/workbench/store-reading.test.mjs`: the cases that hold the per-level and per-entry readings.
- `units/workbench/door-text-budget.test.mjs`: the per-door figure for `openspec_query` (5382 of the 5400 bound as measured 2026-11-27), which the new sentence has to pay for inside the same bound.
- No CLI change, no schema change, no bridge change. The behaviour is the door's own argument reading.
