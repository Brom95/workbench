# Design

## Context

The machine's rules stand in one text file, 18 numbered rules, 12,170 characters paid in every request of every project. The reader's word of 2026-11-29: a check is a deterministic mechanism and takes universality away from a rule, so what can keep dynamism is a deterministic way to bring a skill into a run. This design names the trigger vocabulary the kernel could compute and lays the 18 rules onto it.

## Decision 1 — a trigger is a fact the kernel already holds, not a phrase a model judges

Every trigger below is computed from state the extension already sees: an OpenSpec root and its active changes (`locateRoot`, `activeChanges`), the archive list it keeps (`work.archives`), the rules-file watch, `session_compact`, `tool_call` with the input the call carries, `tool_result` with the error a call came back with, `message_end`, the installer's own verdict on installed versus tree, and the shell patterns `sourceSearchGuard` already recognises. A trigger a model would have to infer is not in the list.

## Decision 2 — the vocabulary

1. `change-open` — an active change stands in the store the session stands in.
2. `change-archived` — this session archived a change and has not analysed it.
3. `rules-file-moved` — the watch found the live rules text changed.
4. `session-compacted` — a compaction replaced the run's history.
5. `test-run-red` — a test command this session ran came back with failures.
6. `edit-targeted` — a call is about to write a file, with the file's kind: source, test, spec, rules, planning file.
7. `shell-over-source` — a shell step searches tracked source text (the pattern the guard names today).
8. `argument-refused` — a call came back refused on its arguments.
9. `workbench-tool-fault` — a tool this repository registers came back with an error.
10. `reader-message` — the reader sent a message during work.
11. `reader-rule-proposed` — a reader message was written into the rules file by the rule-write path.
12. `artifact-stale` — the artifact on disk is newer than the process answering from it (the verdict `journal { action: "state" }` already computes).
13. `step-over-bound` — a call ran past the machine's shell bound, or a step declared itself long.
14. `draft-due` — the run is composing a message to the reader (the boundary `message_end` sees).

A skill declares which of these carry it. A name outside the list is refused at load, so the vocabulary stays closed and the composition is deterministic: same state, same carried bodies.

## Decision 3 — the 18 rules laid onto the vocabulary

Carrier is one of: `core` (stays short text in the standing block), `trigger` (leaves the block for a body carried when the situation holds), `mechanism` (a guard, a tool behaviour or a test answers it and it costs no characters).

| rule | carrier | where it goes |
| --- | --- | --- |
| OpenSpec workflow gate | core + trigger | one sentence stays; the pipeline bodies ride `change-open` |
| English for docs and code | mechanism | `standing-voice.test.mjs` already fails the vocabulary; the sentence can go |
| Research beyond the checkout | trigger + mechanism | carried by `change-open`; a check can require an explore record to name an outside reading |
| Red-first test and the row naming its case | trigger + mechanism | `edit-targeted` and `test-run-red`; `openspec_close` already refuses a tick without evidence |
| A lying check is a defect | trigger | carried by `test-run-red` |
| Script, edit-after-read, quoting | mechanism | the edit guard and the writing tools refuse both shapes today |
| Knowledge homes, test beside code, queued work | mechanism | the planning tools and the validator already shape them |
| Be recklessly ambitious | core | stays text; nothing computes it |
| Context is not a reason to stop | core + trigger | one line stays; the continue-from-written-state body rides `session-compacted` |
| A report carries no fixed structure | trigger | carried by `reader-message` and `draft-due` |
| A question is answered first | trigger | carried by `reader-message` |
| Simpler shape, the agent owns design | core | it is a design posture, no situation marks it |
| A rule only when checkable | trigger + mechanism | carried by `reader-rule-proposed`; the rules-write path can refuse an unchecked rule |
| Fix a broken workbench tool at once | trigger | carried by `workbench-tool-fault` |
| A reader rule goes into the one file | mechanism | the rule-write path and the one-file guard already hold it |
| Restart the answering process | trigger + mechanism | carried by `artifact-stale`, which the journal already computes |
| A long task goes to the background | trigger + mechanism | carried by `step-over-bound`; the queued shell bound makes the situation computable |
| Drafted twice, both drafts written | mechanism candidate | the drafting scratch is a file; a check can ask that it was written before a long message |

Counted on the mapping: 4 rules stay as core text, 8 move to carried bodies, 6 are answered by mechanisms already standing, and 1 needs a check that does not exist yet.

## Risks

- Carried bodies cost characters while a trigger holds, and a coarse trigger (any `edit-targeted`) could pay more than the standing sentence it replaced; the row that prices carried bodies against unopened offers is what decides each mapping, not the table above.
- A closed vocabulary means a skill that needs a situation the list does not name waits for the list to grow; growth is a change, not an edit in a frontmatter.
- `test-run-red` and `draft-due` are the two triggers whose facts the kernel does not cleanly see today; they are the ones whose rows must be worked first.