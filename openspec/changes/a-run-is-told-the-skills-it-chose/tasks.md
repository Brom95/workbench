# Tasks

## 1. The number, then the selection

- [x] 1.1 Measure what a session is told about and what it opens, before designing the choice.
  Verify: `bun run measure/skill-offer-and-use.mjs --since 2026-11-18` answers the sessions read, the average skills
  offered per session with the characters that list costs each run, the skill files opened with the count per skill,
  and the names offered and never opened - all quoted in the row's evidence with the window named. This row is a
  measurement, not a test.
  Measured 2026-11-26: Measurement, not a test. Command: bun run measure/skill-offer-and-use.mjs --since 2026-11-18 (store ~/.pi/agent/sessions, window 2026-11-18 to 2026-11-26): «sessions 48 (48 carrying a skill list), average offered 8.65 skills costing 4594 characters of prompt per run, skill files opened 62»; opened: «openspec-pipeline 20, openspec-artifact-writing 18, ask-the-master 17, review-agent-tools 4, writing-for-the-reader 3»; «named to a session and never opened: pi-lens-ast-grep, pi-lens-lsp-navigation, pi-lens-write-ast-grep-rule, pi-lens-write-tree-sitter-rule». The measure is guarded by measure/skill-offer-and-use.test.mjs (1 pass 0 fail), which pins that a path named in prose is not a load - the first version counted 222 of those.

- [x] 1.2 Write the test that names the selection, and read it fail against the commit this change starts from.
  Verify: `bun test --timeout 30000 units/workbench/skill-selection.test.mjs` answers 0 pass over that file before the
  selection exists - the run prints what it looked for, quoted - and the same command over a worktree of the base
  commit answers the failure naming the missing export.
  Measured 2026-11-26: RED FIRST, read twice. In this checkout before the selection existed: «SyntaxError: Export named 'skillSelectionSection' not found in module '.../units/workbench/index.ts'» with 0 pass 1 fail 1 error. Against the commit this change starts from (d87c06a, a worktree at /tmp/base-sk with only the new test file copied in): «SyntaxError: Export named 'skillSelectionSection' not found in module '/tmp/base-sk/units/workbench/index.ts'», 1 fail, Ran 1 test across 1 file.

- [x] 1.3 State the selection in the section the run already reads.
  Verify: the same test answers 0 fail with the pass count quoted, and its fixture of a project holding an active
  change sees the pipeline skills named by name while the skills that carry nothing of that project are named as
  standing for the moment they apply.
  Measured 2026-11-26: GREEN: bun test --timeout 30000 units/workbench/skill-selection.test.mjs -> 4 pass 0 fail (26ms). On this machine the selection answers, for the workbench root which holds an active change, «Skills in play for this session: openspec-pipeline and openspec-artifact-writing - an active change stands in <workspace>/pibot_project/pi-workbench: a-run-is-told-the-skills-it-chose. The rest of the list stands for the moment its own description names.», and for a directory holding no root «Skills in play for this session: none - this session stands where it holds no OpenSpec root of its own.» with the journal line «skill-selection: none - ...». The wiring test's run-start handler count moved from four to five for the new subscription, with the reason written into its own explanation.

## 2. What a change needs exploration for, and what it owes

- [x] 2.1 The rule is written where the run that opens a change reads it.
  Verify: `skills/openspec-pipeline/SKILL.md` carries the three tests of whether a change needs exploration and what
  the exploration owes the change, quoted in the row's evidence with the section heading it sits under.
  Measured 2026-11-26: skills/openspec-pipeline/SKILL.md, new section «When a change needs exploration, and what the exploration owes», standing between the order of steps and the Verify-line section: «Three tests, and any one of them sends the run to the explore step before a row is worked: - the change wants behaviour the specs of this project do not hold; - it rests on a file the session has not read in this run; - it rests on a fact no local file carries - an upstream behaviour, a harness detail, or a number the machine has never printed.» and «An exploration pays for itself in the record, not in memory. What it read, what it measured with the exact command and the window it measured over, and what it ruled out go into the notes of the row that did the work … so the next session starts from the findings instead of running the reading again.»

## 3. The behaviour is written down, and the repository agrees

- [x] 3.1 The spec delta says what the session is told.
  Verify: `openspec/changes/a-run-is-told-the-skills-it-chose/specs/session-skill-selection/spec.md` holds the ADDED
  requirement with two scenarios, and `openspec_query { action: "validate", args: { item: "a-run-is-told-the-skills-it-chose", store: "pi-workbench" } }`
  answers valid: true.
  Measured 2026-11-26: openspec/changes/a-run-is-told-the-skills-it-chose/specs/session-skill-selection/spec.md holds the ADDED requirement «The session is told which of the machine's skills carry its work» (436-character body) with three scenarios. openspec_query { action: "validate", args: { item: "a-run-is-told-the-skills-it-chose", store: "pi-workbench" } } answered "valid": true, "issues": [] after an earlier run warned «Requirement text is very long (>500 characters)» at 520 characters - the edge cases moved into the scenarios.

- [x] 3.2 The whole unit agrees.
  Verify: `bun test --timeout 30000` in pi-workbench answers 0 fail with the pass count quoted, and
  `bun run typecheck` exits 0.
  Measured 2026-11-26: bun test --timeout 30000 in pi-workbench -> 416 pass 1 skip 0 fail over 39 files; bun run typecheck answered only "$ tsc -p tsconfig.json" with exit 0.

## Workflow follow-up

- Archive the change on the reader's named word.
