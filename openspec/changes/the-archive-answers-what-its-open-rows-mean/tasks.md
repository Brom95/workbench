# Tasks

## 1. What the four archives with open rows say, and the test that names the missing state

- [x] 1.1 Read each archived change that leaves rows open and write down what stopped its rows, with the commit that
  says so.
  Verify: the reading names four directories and quotes for each the commit that records the stop - e82aac8
  (blackhole-config-tuner-measured-on-the-model), b2470a0 (user-ask-asks-the-reader), 1e9965b
  (layered-module-architecture) and b26018a (a-readers-message-becomes-work-or-a-rule) - each taken from
  `git log --all --format='%h %s%n%b' -- <archive directory>` in the root that holds it.
  Measured 2026-11-26: Four archives leave rows open and each one's stop is recorded in a commit body, read with git log --all --format='%h %s%n%b' -- <archive dir>. pibot/…/2026-11-05-blackhole-config-tuner-measured-on-the-model - e82aac8 «openspec: archive the cancelled tuner change and record the cancelled carrier», 6 open rows, each carrying «-- CANCELLED by the Master at 18:44 UTC 2026-11-05, see the record at the end of this file», deletion commit 344a2c1 «tune: remove the config tuner the Master cancelled». pibot/…/2026-11-09-user-ask-asks-the-reader - b2470a0 «openspec: withdraw user-ask-asks-the-reader; the third-party question tool leaves settings.json», body: «The Master named both: the withdrawn change is superseded by ask-user-question-comes-from-our-own-extension (the own extension, built today) and carry-agent-questions-to-the-interface»; 0 of 10 closed. pibot/…/2026-11-15-layered-module-architecture - 1e9965b «openspec: the change is archived, and the layer-boundaries spec becomes a live spec», body: «The archive row itself stays unticked in the archived tasks.md. openspec_row_close answers for active changes and refuses to write into an archive ... so the box stays open on purpose: the work it names was measured as done»; 109 of 110 closed. pi-workbench/…/2026-11-26-a-readers-message-becomes-work-or-a-rule - b26018a «archived as 2026-11-26-... reader-instruction-routing states both halves»; row 1.3 open, the same untickable-archive shape.

- [x] 1.2 Write the test that calls archived work carrying a statement stopped-on-purpose, and read it fail.
  Verify: `bun test --timeout 30000 measure/openspec-work-check.test.mjs` answers 1 fail naming that directory as
  `FAIL - archived work carries open rows`; the fixture's open row is copied line-for-line from
  `pibot/openspec/changes/archive/2026-11-05-blackhole-config-tuner-measured-on-the-model/tasks.md` row 9.1.
  Measured 2026-11-26: RED FIRST: bun test --timeout 30000 measure/openspec-work-check.test.mjs before the check could read a statement - 2 pass 1 fail, the failure printed as «archived work that carries a statement about its open rows was read as FAIL: {"change":"2026-11-05-blackhole-config-tuner-measured-on-the-model","state":"FAIL",...,"text":"archived FAIL: ... - 1 of 2 rows closed, 1 open - archived work carries open rows"}». The fixture's open row is copied line-for-line from that archive's tasks.md line 308 (row 9.1, the row the Master cancelled), taken with sed -n '308,312p' rather than from memory.

- [x] 1.3 Give each of the four the state its own record names: rename the direction the Master withdrew, and write the
  statement into the three that stopped on purpose.
  Verify: `ls pibot/openspec/changes/archive` answers `2026-11-09-withdrawn-user-ask-asks-the-reader`; the three
  statements stand at `withdrawal.md` beside the checklist in the blackhole, layered-module-architecture and
  a-readers-message-becomes-work-or-a-rule archives, each naming the hand and the commit; no checklist line, tick or
  row text is changed in any of the four.
  Measured 2026-11-26: git mv pibot/openspec/changes/archive/2026-11-09-user-ask-asks-the-reader 2026-11-09-withdrawn-user-ask-asks-the-reader (git status answers 5 R lines, tasks.md among them moved with no content change). Statements written at withdrawal.md in the blackhole archive, the layered-module-architecture archive and 2026-11-26-a-readers-message-becomes-work-or-a-rule, each carrying Stopped on purpose:, Whose hand:, Recorded in: and Read by:. git diff --stat -- '*tasks.md' answers nothing in pibot and nothing in pi-workbench: no checklist line, tick or Verify line was changed in any of the four.

## 2. The check reads the statement it is held to

- [x] 2.1 Read the statement in the check and print the state with what it read; keep a silent archive a failure.
  Verify: `bun test --timeout 30000 measure/openspec-work-check.test.mjs` answers 0 fail with the pass count quoted,
  and its new case prints `STOPPED ON PURPOSE` with the statement's own sentence, while a statement-less archive is
  still named FAIL with the two things the check looked for named in its line.
  Measured 2026-11-26: bun test --timeout 30000 measure/openspec-work-check.test.mjs -> 3 pass 0 fail. The new case reads the fixture as «archived STOPPED ON PURPOSE: ... - stopped on purpose - the Master cancelled the config tuner at 18:44 UTC 2026-11-05; ... (the hand that stopped it: the reader - the Master named the cancellation and the choice "one commit deletes it".) - read from withdrawal.md», and a statement-less archive keeps its failure with what the check looked for in its line: «archived work carries open rows, and nothing says why: no withdrawal.md beside its checklist and no withdrawal in its name». The fourteen name-marked archives keep the state they had, now saying it came from the name.

- [x] 2.2 State the requirement in the change's own delta.
  Verify: `openspec/changes/the-archive-answers-what-its-open-rows-mean/specs/agent-tool-review/spec.md` holds the
  MODIFIED requirement whole (469-character body, all four of its scenarios) and the ADDED requirement "Archived work
  that stopped on purpose is told from unfinished work" (421 characters, 3 scenarios), and
  `openspec_query { action: "validate", args: { item: "the-archive-answers-what-its-open-rows-mean", store: "pi-workbench" } }`
  answers valid: true.
  Measured 2026-11-26: openspec/changes/the-archive-answers-what-its-open-rows-mean/specs/agent-tool-review/spec.md answers 2 ### Requirement: lines and 6 #### Scenario: lines under ## MODIFIED Requirements and ## ADDED Requirements: the MODIFIED copy of «A check that reads the project's own work files survives the work finishing» with its truncated sentence restored («...named as such, not as a failure.» - the main spec's copy stops at 455 characters) and all four scenarios, and the ADDED «Archived work that stopped on purpose is told from unfinished work» (421 characters, 3 scenarios). openspec validate the-archive-answers-what-its-open-rows-mean --type change --strict --json --store pi-workbench answers "valid": true, "issues": []. The first draft was refused before this: «MODIFIED ... omits scenario(s) the current spec still has: "A check ... - as a failure". The modified block has 3 scenarios; the current spec has 4 scenarios. It adds none.» - so that leftover heading keeps its title and got a body stating the failure case it belongs to.

## 3. Both roots read clean

- [x] 3.1 The check over each root and the whole unit agree.
  Verify: `bun run measure/openspec-work-check.mjs` in pi-workbench answers `FAILURES: 0`, the same run with
  `--root .` from pibot answers `FAILURES: 0` with its `STATE:` line quoted, and `bun test --timeout 30000` in
  pi-workbench answers 0 fail with the pass count quoted.
  Measured 2026-11-26: bun run measure/openspec-work-check.mjs (pi-workbench) -> «STATE: finished 13, work in progress 1, backlog 4, stopped on purpose 1, withdrawn 0, failures 0 - open rows 7» and «FAILURES: 0». bun run ../pi-workbench/measure/openspec-work-check.mjs --root . (pibot) -> «CHANGES READ: 205 (4 active, 201 archived)», «STATE: finished 184, work in progress 0, backlog 4, stopped on purpose 2, withdrawn 15, failures 0 - open rows 212», «FAILURES: 0» - was «failures 3» before this change (the three archives row 1.1 names). bun test --timeout 30000 in pi-workbench -> 398 pass 1 skip 0 fail over 35 files; bun run typecheck answered only "$ tsc -p tsconfig.json".

## Workflow follow-up

- Archive the change on the reader's named word, then re-run the check over both roots.
