# Tasks

## 1. The skill and its table row

- [x] 1.1 The checkout holds the entry skill research-and-analysis - write skills/research-and-analysis/SKILL.md carrying the frontmatter the guards read (name, disable-model-invocation: true, description stating the work, license MIT, author brom) and the body in the machine's shape, under the 8000-character bound, naming the calls its procedure reaches for.
  Measured 2026-12-11: Measured 2026-12-11: skills/research-and-analysis/SKILL.md written with the frontmatter the guards read (name, disable-model-invocation: true, description, license MIT, author brom) and the body in the machine's shape. The body measures 3401 characters, under the 8000 bound. bun test --timeout 30000 over units/workbench/skill-hides-itself-from-the-models-choice.test.mjs, entry-skill-body-bound.test.mjs and publish-shape.test.mjs answers 0 fail.

- [x] 1.2 The table pairs the skill with the calls its procedure reaches for - add the row { skill: research-and-analysis, calls: web_search, web_fetch, read, grep, bash, python } to units/workbench/skill-call-pairs.js, and the body names all six.
  Measured 2026-12-11: Measured 2026-12-11: units/workbench/skill-call-pairs.js carries the row { skill: research-and-analysis, calls: [web_search, web_fetch, read, grep, bash, python] }. bun test --timeout 30000 units/workbench/skill-bodies-name-their-calls.test.mjs answers 3 pass 0 fail - the table carries a row for every skill, every paired call is writable, and the body names all six.

- [x] 1.3 The bound guards the new entry skill - add research-and-analysis to the guarded ENTRY_SKILLS list in units/workbench/entry-skill-body-bound.test.mjs.
  Measured 2026-12-11: Measured 2026-12-11: units/workbench/entry-skill-body-bound.test.mjs names research-and-analysis among the guarded ENTRY_SKILLS. bun test --timeout 30000 units/workbench/entry-skill-body-bound.test.mjs answers 2 pass 0 fail and the 3401-character body stands under the bound.

## 2. The route line

- [x] 2.1 The catalog carries the route line - add the line to rules/skill-and-tool-rules.md opening with the act: Open the entry skill research-and-analysis at the path a run opens, and follow it.
  Measured 2026-12-11: Measured 2026-12-11: rules/skill-and-tool-rules.md carries the route line opening with the act - Open the entry skill research-and-analysis at the path a run opens, and follow it. bun test --timeout 30000 over units/workbench/route-lines-name-the-duty.test.mjs and finding-answer-names-a-skill.test.mjs answers 6 pass 0 fail; the line reaches a situation and the long-steps queries still rank long-steps first.

- [x] 2.2 The line stands in the live machine rules text - run ./install-extension.sh from the checkout, which appends the missing catalog line to ~/.pi/agent/MACHINE_RULES.md and ships the skill to the installed package.
  Measured 2026-12-11: Measured 2026-12-11: ./install-extension.sh answered 'rules: 1 added, 5 already standing' and installed skills/research-and-analysis/SKILL.md to the installed package. The route line is read back from ~/.pi/agent/MACHINE_RULES.md with grep -Fx (found), and the installed skill stands at ~/.pi/agent/packages/pi-workbench/skills/research-and-analysis/SKILL.md.

- [x] 2.3 The inventory that pins the catalog's line count moves with the new line - units/workbench/code-rules-stand-in-one-route.test.mjs asks for five rule lines and the catalog now carries six; the count and its message move to six.
  Measured 2026-12-11: Measured 2026-12-11: units/workbench/code-rules-stand-in-one-route.test.mjs asks for six rule lines and its message names six; the catalog carries the six lines the machine now routes. bun test --timeout 30000 units/workbench/code-rules-stand-in-one-route.test.mjs answers 7 pass 0 fail.

## 3. The gate

- [x] 3.1 The gate answers over the whole unit - run npm test and npm run typecheck as the package.json names them, and read the answers rather than assume them.
  Measured 2026-12-11: Measured 2026-12-11: npm test (bun test --timeout 30000) answers 744 pass 0 fail across 114 files (15.69s); npm run typecheck (tsc -p tsconfig.json) exits 0 and prints nothing. Both readings taken after rows 1.1-2.3 landed.

## Workflow follow-up

- Sync the delta into openspec/specs/research-procedure/spec.md and archive the change after its rows are closed.
- Verify the archived result: the change stands under openspec/changes/archive/ and its spec carries the new requirements.
