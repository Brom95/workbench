# Tasks

## 1. The refusal that protects rows the checklist already holds

- [x] 1.1 Write the guard test that names a losing checklist rewrite and read it fail before any guard exists.
  Verify: `bun test --timeout 30000 units/workbench/tasks-rewrite-keeps-rows.test.mjs` answers 2 pass 3 fail against
  the tree at commit e5199a3 (re-taken in a worktree at that commit), each of the two drop failures naming a rewrite
  that was written where a refusal was asked for.
  Measured 2026-11-26: RED FIRST, re-taken at the commit this change starts from: `git worktree add /tmp/wb-base e5199a3`, only units/workbench/tasks-rewrite-keeps-rows.test.mjs copied into it, run there - `bun test --timeout 30000 units/workbench/tasks-rewrite-keeps-rows.test.mjs` -> 2 pass 3 fail. The two drop failures printed, in the words they printed: "the losing rewrite must be refused, got: {... "created":true,"refused":false}" and "an open row is protected too, got: openspec_write: wrote changes/rewrite-guard-change/tasks.md (191 characters), kind tasks." - the door wrote a checklist that had lost row 1.1 and row 1.2. The third failure is row 2.1's record case.

- [x] 1.2 Refuse a checklist rewrite that loses a row - closed or open - in the pure writer and in the door, writing no
  byte.
  Verify: the same file answers 4 pass 1 fail with the guard in, the one remaining failure the record case of row 2.1,
  and both drop cases asserting tasks.md byte-identical after the refusal; the refusal names the lost row's number, its
  closed state, its Verify line and its Measured evidence.
  Measured 2026-11-26: units/workbench/openspec-core.js gains checklistRowLoss and rowLossRefusal, aimed at kind "tasks" in renderArtifactWrite before any file is named, so a refusal reaches no writeFile in index.ts. Measured in a worktree at e5199a3 carrying only the new core and the new test file: 4 pass 1 fail - the one failure "the answer says the record beside the checklist was checked", which is row 2.2's half. The two drop cases pass and assert tasks.md byte-identical after each refusal; the closed-row refusal quotes "- 1.1 (closed): The door answers what it writes.", its Verify line and its "Measured 2026-11-25: 3 pass 0 fail" evidence, and names openspec_write action row as the alternative. One existing case needed the new rule: units/workbench/openspec-core.test.js "the four artifacts each land at the path the project's layout names" wrote "# tasks\n\ncontent\n" over a checklist holding 1.1 and 1.2 - it now carries both row numbers and closes 1.2, which is the rewrite the door accepts.

- [x] 1.3 State the requirement in the change's own delta.
  Verify: `openspec/changes/a-checklist-rewrite-refuses-to-drop-rows/specs/openspec-workflow-access/spec.md` carries
  `### Requirement: A checklist rewrite keeps the rows it already holds` with three `#### Scenario:` headings, and
  `openspec_query { action: "validate", args: { item: "a-checklist-rewrite-refuses-to-drop-rows", store: "pi-workbench" } }`
  answers valid: true.
  Measured 2026-11-26: openspec/changes/a-checklist-rewrite-refuses-to-drop-rows/specs/openspec-workflow-access/spec.md holds 1 "### Requirement:" line - A checklist rewrite keeps the rows it already holds (389 characters, inside the 500 the spec-shape guard bounds) - over 3 "#### Scenario:" headings. openspec validate a-checklist-rewrite-refuses-to-drop-rows --type change --strict --json --store pi-workbench answers "valid": true, "issues": [], summary 1 passed 0 failed. Kept a separate ADDED requirement because the requirement it sits beside, "An artifact is written whole through the door", already measures 479 characters and spec-shape fails a requirement over 500.

## 2. An accepted rewrite names the record it checked

- [x] 2.1 Write the test for the record check beside the checklist and read it fail.
  Verify: the same test file answers 1 fail on a rewrite that was accepted and said nothing about the record beside the
  checklist, whose entry for row 2.9 names no row of the new file.
  Measured 2026-11-26: RED FIRST for this row's own half, re-taken in a worktree at e5199a3 with the guard of row 1.2 applied and no record line in index.ts: 4 pass 1 fail, the failure printed as "the answer says the record beside the checklist was checked: openspec_write: wrote changes/rewrite-guard-change/tasks.md (412 characters), kind tasks.\nthe checklist of rewrite-guard-change after this write: 1/3 closed, 2 open of 3" - an accepted rewrite that said nothing about the record entry for row 2.9.

- [x] 2.2 Write the check into the door's answer: the entries that match a row, and any entry whose row the new
  checklist does not hold.
  Verify: the same test file answers 5 pass 0 fail, and the accepted rewrite's answer names both the matching-entry
  count and the stale number 2.9.
  Measured 2026-11-26: units/workbench/index.ts writeArtifactAnswer reads the record beside the checklist (core.parseWork + core.staleWorkEntries, both already the work door's own reading) after a kind "tasks" write and appends the check to the answer, with recordStale in the details. Measured: bun test --timeout 30000 units/workbench/tasks-rewrite-keeps-rows.test.mjs -> 5 pass 0 fail, the accepted rewrite's answer reading "the record beside the checklist was checked against it: 2 record entries over 3 rows, 1 naming a row of the checklist just written; 1 name no row of it: 2.9 (re-attach one with openspec_work { action: \"note\", change, row }, or remove it by hand beside a row you mean to retire)." Entries are named, never pruned.

## 3. The unit and the project agree

- [x] 3.1 The whole unit, the type check and the project's own strict check agree with the requirement.
  Verify: `bun test --timeout 30000` in pi-workbench answers 0 fail with the pass count quoted, `bun run typecheck`
  answers nothing, and `openspec_query { action: "validate", args: { item: "a-checklist-rewrite-refuses-to-drop-rows", store: "pi-workbench" } }`
  answers valid: true.
  Measured 2026-11-26: bun test --timeout 30000 in pi-workbench -> 397 pass 1 skip 0 fail over 35 files (the skip is the live spec-size case, live: the biggest spec of this repository answers with its requirements, numbered); bun run typecheck answered only "$ tsc -p tsconfig.json" and exit 0; openspec validate a-checklist-rewrite-refuses-to-drop-rows --type change --strict --json --store pi-workbench answers "valid": true, 0 issues. The door-text budget (units/workbench/door-text-budget.test.mjs) did not move: the refusal is written per call, not into a door description.

## Workflow follow-up

- Archive the change on the reader's named word, then re-read the archived requirement in the main spec.
