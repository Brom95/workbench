# Tasks

## 1. The code rules are gathered into one route

- [x] 1.1 The machine's own rule list carries one line for code work, naming one skill file
  Verify: `bun test --timeout 30000 units/workbench/code-rules-stand-in-one-route.test.mjs` answers 6 pass 0 fail,
  its first case counting the lines of `rules/skill-and-tool-rules.md` that send a run to a skill for code work and
  requiring exactly one, at a path under `~/.pi/agent/packages/pi-workbench/skills/`.
  Measured 2026-12-02: the file answers 6 pass 0 fail. awk over the named list counts 11 rule lines; exactly one
  carries the situation "Writing code." and names `~/.pi/agent/packages/pi-workbench/skills/working-with-code/SKILL.md`,
  and no other line of the list states a rule for how code is written. The live `~/.pi/agent/MACHINE_RULES.md` holds
  the same 11 lines: 3330 characters, 11 lines, inside the machine bound (6000 characters, 30 lines, 14 rules) with
  `rulesLimitsViolation` answering null.

- [x] 1.2 The line names an entry skill that carries the order, the list of what is not cut, and the routes under it
  Verify: the same test file's case for the skill text requires at least four full skill paths under the machine's
  skills directory, the OpenSpec entry skill among them, the three parts of a skill, the order to walk and a
  never-cut list; `node measure/skill-structure-scan.mjs` answers `entry names the machine does not hold: 0`.
  Measured 2026-12-02: `skills/working-with-code/SKILL.md` (6305 characters installed) carries `## When this skill
  applies`, `## What following it consists of` with the walk (needed or wanted, already present, standard library,
  installed dependency, one readable line, minimum), the never-cut list (validation at a trust boundary, error
  handling that prevents data loss, security, accessibility, what the reader asked for, the test a changed verdict
  belongs to), the English rule, the structural-search route, the gate before a step is called done, and a routing
  table naming six skills by full path. The standing scan prints
  `working-with-code chars=6305 longSentences=12 activation=yes procedure=yes end=yes modelInvocation=hidden
  namesSkills=6` and `skills measured: 9, parts missing: 0, entry names the machine does not hold: 0`.

- [x] 1.3 What belongs to the script a run writes stays in the machine rules text
  Verify: the same test file requires one line of the list to carry `codemode script`, `await tools.<name>({
  ...args })`, `await tools.read({ path: "src/app.ts" })` and the `// @options:` bound, another to carry the tool
  door, and asserts none of those strings appears in the new skill; `bun test --timeout 30000 installer.test.mjs`
  answers 0 fail with its existing codemode case.
  Measured 2026-12-02: the codemode line and the door line stand as separate lines of the live machine text, the
  read call named with its argument shape. `codeSkill.indexOf("await tools.read(")`, `indexOf("@options")` and
  `indexOf("find_tool")` all answer -1 in `skills/working-with-code/SKILL.md`, which says so in its own section
  "What stays out of this file". installer.test.mjs answers 14 pass 0 fail.

## 2. Every route names the file a run opens

- [x] 2.1 A named line that sends a run to a skill names the path, and a list that does not is refused
  Verify: `bun test --timeout 30000 installer.test.mjs` answers 14 pass 0 fail, its new case running the installer
  against a scratch checkout whose list names a skill by a bare name and asserting a non-zero exit, the naming of
  the refused line, no `MACHINE_RULES.md` written, and the same refusal under `--check`.
  Measured 2026-12-02: the new case answers 14 pass 0 fail in the file. Run by hand against `/tmp/wl/checkout`, the
  install prints `ERROR: a named rule sends a run to a skill without naming the file a run opens
  (/tmp/wl/checkout/rules/skill-and-tool-rules.md)` with the line beneath it and exits 1 writing nothing; `--check`
  prints `no path a named rule sends a run to a skill without naming the file a run opens` and exits 1. Against this
  checkout the install answers `rules: 0 added, 11 already standing` and `--check` answers `rules: 0 missing` at exit 0.

- [x] 2.2 A route may reach a skill a declared package installs, and the scan knows it is held
  Verify: `bun test --timeout 30000 measure/skill-structure.test.mjs` answers 8 pass 0 fail with the new case whose
  entry skill points at `~/.pi/agent/npm/node_modules/foreign_pkg/skills/foreign-skill/SKILL.md`; the case for the
  repository skills still answers 0 fail.
  Measured 2026-12-02: the file answers 8 pass 0 fail. The standing scan over the live machine measures 9 skills and
  reports `entry names the machine does not hold: 0` while `working-with-code` names `pi-lens-ast-grep`, a skill the
  declared `npm:pi-lens` installs and the measure does not measure for its parts.

## 3. The live texts are rewritten from the list, and the specs hold the shape

- [x] 3.1 The live machine text holds exactly the named lines, and the reader's text loses the lines that spoke of code
  Verify: `diff <(awk '/^- /' rules/skill-and-tool-rules.md) ~/.pi/agent/MACHINE_RULES.md` answers empty; the reader's
  text keeps every line the installer does not name; `bash install-extension.sh --check` exits 0.
  Measured 2026-12-02: the diff answers empty. Two lines left `~/.pi/agent/RULES.md` (backup `/tmp/RULES.md.bak`): the
  pi-lens-ast-grep half of "Skills carry the standing procedures." and the whole "Language. Documentation and code
  are written in English only."; the file stands at 3387 characters over 15 lines with `rulesLimitsViolation`
  answering null, and the pipeline, kinds-of-rules, closing-a-row and analysis lines are untouched.

- [x] 3.2 The specs state the gathered route and the installed list keeps its paths
  Verify: `openspec validate 2026-12-02-code-rules-gathered-into-one-skill-the-machine-names --strict
  --no-interactive` answers valid; `openspec validate --specs --report findings --no-interactive` answers 0 failed;
  `bun test --timeout 30000` answers 0 fail beyond the two failures this checkout already carried.
  Measured 2026-12-02: the change validates strict before the archive; `openspec validate --specs --report findings`
  answers 19 passed, 0 failed. `bun test --timeout 30000` answers 678 pass 2 fail, both from measures this checkout
  has already removed (`the skill names the instruments that answer for it, and every one of them is in the store`
  and `TestRunMeasureHandsTheReadingTheMeasurePrinted`, which ask for `measure/session-scan`). `bun run typecheck`
  answers clean. The installed copy matches this checkout: `bash install-extension.sh --check` exits 0 with
  `rules: 0 missing`.
