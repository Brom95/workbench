# Tasks

## 1. The catalog and the live text

- [x] 1.1 The two code sub-situation route lines leave the catalog - remove the review-a-change and test-driven lines from rules/skill-and-tool-rules.md, which carries six lines once they leave.
  Measured 2026-12-12: rules/skill-and-tool-rules.md carries six route lines; grep -c '^- ' answers 6.

- [x] 1.2 The two lines are named as retired and taken out of the live text - add the two lines to rules/retired-rule-lines.md with the \`> \` prefix, and run ./install-extension.sh --force, which retires them from ~/.pi/agent/MACHINE_RULES.md and ships the updated working-with-code.
  Measured 2026-12-12: ./install-extension.sh --force answered 'rules: 2 retired' and 'rules: 0 added, 6 already standing'; grep -c for each line in ~/.pi/agent/MACHINE_RULES.md answers 0.

## 2. The code meta-skill routes beneath

- [x] 2.1 working-with-code names the two code disciplines beneath it - add the routing rows for review-a-change and test-driven to the routing table in skills/working-with-code/SKILL.md, by the path a run opens.
  Measured 2026-12-12: skills/working-with-code/SKILL.md names review-a-change and test-driven in its routing table; the guard code-rules-stand-in-one-route.test.mjs 'the code route names an entry skill that names the skills under it' answers green.

- [x] 2.2 The two skills leave the guarded entry list - remove review-a-change and test-driven from the ENTRY_SKILLS list in units/workbench/entry-skill-body-bound.test.mjs, since they are no longer named by a route line.
  Measured 2026-12-12: units/workbench/entry-skill-body-bound.test.mjs names six entry skills; bun test answers 2 pass 0 fail.

## 3. The counts move with the change

- [x] 3.1 The catalog and retired line counts move - units/workbench/code-rules-stand-in-one-route.test.mjs asks for six catalog lines and twenty-two retired lines, and installer.test.mjs asks for twenty-two retired lines.
  Measured 2026-12-12: code-rules-stand-in-one-route.test.mjs asks for six and twenty-two; installer.test.mjs asks for twenty-two. bun test over both answers 0 fail.

## 4. The gate

- [x] 4.1 The gate answers over the whole unit - run npm test and npm run typecheck as the package.json names them, and read the answers rather than assume them.
  Measured 2026-12-12: npm test (bun test --timeout 30000) answers 744 pass 0 fail across 114 files; npm run typecheck (tsc -p tsconfig.json) exits 0 and prints nothing.

## Workflow follow-up

- Archive the change after its rows are closed. No spec delta syncs: no capability's requirements change.
- Verify the archived result: the change stands under openspec/changes/archive/.
