# Tasks

## 1. The graph skill reviews placements

- [x] 1.1 build-the-skill-graph gains the review moment and the criterion - add the review moment to the growth moments, the criterion to the graph's shape, the membership clarification, and the description line naming the review.
  Measured 2026-12-12: skills/build-the-skill-graph/SKILL.md carries "The graph is reviewed" and "The criterion for a top-level line"; the body stands under the 8000-character bound.

## 2. The catalog and the live text

- [x] 2.1 The openspec-entry route line leaves the catalog - remove the line from rules/skill-and-tool-rules.md, which carries five lines once it leaves.
  Measured 2026-12-12: rules/skill-and-tool-rules.md carries five route lines; grep -c '^- ' answers 5.

- [x] 2.2 The line is named as retired and taken out of the live text - add the line to rules/retired-rule-lines.md with the `> ` prefix, and run ./install-extension.sh --force, which retires it from ~/.pi/agent/MACHINE_RULES.md and ships the updated build-the-skill-graph.
  Measured 2026-12-12: ./install-extension.sh --force answered 'rules: 1 retired' and 'rules: 0 added, 5 already standing'; the openspec-entry line no longer stands in ~/.pi/agent/MACHINE_RULES.md.

## 3. The code meta-skill carries it beneath

- [x] 3.1 working-with-code already routes to openspec-entry - its routing table names openspec-entry by the path a run opens; no row is added.
  Measured 2026-12-12: skills/working-with-code/SKILL.md names openspec-entry in its routing table; the guard code-rules-stand-in-one-route.test.mjs 'the code route names an entry skill that names the skills under it' answers green.

## 4. The counts move with the change

- [x] 4.1 The catalog and retired line counts move - units/workbench/code-rules-stand-in-one-route.test.mjs asks for five catalog lines and twenty-three retired lines, and installer.test.mjs asks for twenty-three retired lines. openspec-entry stays in the guarded entry list (it routes to the native stage skills).
  Measured 2026-12-12: code-rules-stand-in-one-route.test.mjs asks for five and twenty-three; installer.test.mjs asks for twenty-three; entry-skill-body-bound.test.mjs names six entry skills. bun test answers 0 fail.

## 5. The gate

- [x] 5.1 The gate answers over the whole unit - run npm test and npm run typecheck as the package.json names them, and read the answers rather than assume them.
  Measured 2026-12-12: npm test (bun test --timeout 30000) answers 744 pass 0 fail across 114 files; npm run typecheck (tsc -p tsconfig.json) exits 0 and prints nothing.

## Workflow follow-up

- Archive the change after its rows are closed. No spec delta syncs: no capability's requirements change.
- Verify the archived result: the change stands under openspec/changes/archive/.
