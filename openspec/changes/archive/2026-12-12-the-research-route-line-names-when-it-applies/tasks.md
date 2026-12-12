# Tasks

## 1. The catalog and the live text

- [x] 1.1 The research route line is reworded in the catalog - replace the abstract line in rules/skill-and-tool-rules.md with the line that names the situations it carries and states the skill opens before answering; the catalog still carries five lines.
  Verify: grep -c '^- ' rules/skill-and-tool-rules.md answers 5, and the research line opens with the imperative and names the situations.
  Measured 2026-12-12: Measured 2026-12-12: grep -c '^- ' rules/skill-and-tool-rules.md answers 5; the research line at line 39 opens with the imperative 'Open' and names the situations - a fact of the world, a comparison before a decision, a claim to check, or material to analyze - and states the skill opens before answering.

- [x] 1.2 The abstract line is named as retired and taken out of the live text - add the abstract research line to rules/retired-rule-lines.md with the `> ` prefix, and run ./install-extension.sh --force, which retires it from ~/.pi/agent/MACHINE_RULES.md and ensures the explicit line.
  Verify: ./install-extension.sh --force answers 'rules: 1 retired' and 'rules: 1 added, 4 already standing'; grep -c '^> ' rules/retired-rule-lines.md answers 24; the abstract line no longer stands in ~/.pi/agent/MACHINE_RULES.md and the explicit line stands.
  Measured 2026-12-12: Measured 2026-12-12: ./install-extension.sh --force answered 'rules: 1 retired' and 'rules: 1 added, 4 already standing'; grep -c '^> ' rules/retired-rule-lines.md answers 24; the abstract research line no longer stands in ~/.pi/agent/MACHINE_RULES.md (grep answers 0) and the explicit line stands at line 5 of that text.

## 2. The counts move with the change

- [x] 2.1 The retired count moves in the guard - units/workbench/code-rules-stand-in-one-route.test.mjs asks for twenty-four retired lines and five catalog lines.
  Verify: bun test --timeout 30000 units/workbench/code-rules-stand-in-one-route.test.mjs answers 0 fail.
  Measured 2026-12-12: Measured 2026-12-12: bun test --timeout 30000 units/workbench/code-rules-stand-in-one-route.test.mjs answers 7 pass 0 fail; the guard asks for twenty-four retired lines and five catalog lines.

## 3. The gate

- [x] 3.1 The gate answers over the whole unit - run npm test and npm run typecheck as the package.json names them, and read the answers rather than assume them.
  Verify: npm test answers 0 fail; npm run typecheck exits 0.
  Measured 2026-12-12: Measured 2026-12-12: npm test (bun test --timeout 30000) answers 744 pass 0 fail across 114 files; npm run typecheck (tsc -p tsconfig.json) exits 0 and prints nothing. The gate's first pass caught the second retired-count guard in installer.test.mjs (line 360, it asked for twenty-three); that count moved to twenty-four with the change and the re-run answers 744 pass 0 fail.

## Workflow follow-up

- Archive the change after its rows are closed. No spec delta syncs: no capability's requirements change.
- Verify the archived result: the change stands under openspec/changes/archive/.
