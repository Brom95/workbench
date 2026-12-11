# Tasks

## 1. The skills and their table rows

- [x] 1.1 The checkout holds the entry skill review-a-change - write skills/review-a-change/SKILL.md carrying the frontmatter the guards read (name, disable-model-invocation: true, description stating the work, license MIT, author brom) and the body in the machine's shape, under the 8000-character bound, naming the calls its procedure reaches for.
  Measured 2026-12-12: skills/review-a-change/SKILL.md written; the body measures 5692 characters, under the 8000 bound. bun test over entry-skill-body-bound.test.mjs and skill-hides-itself-from-the-models-choice.test.mjs answers 0 fail.

- [x] 1.2 The checkout holds the entry skill test-driven - write skills/test-driven/SKILL.md in the same shape, naming the calls its procedure reaches for.
  Measured 2026-12-12: skills/test-driven/SKILL.md written; the body measures 4916 characters, under the 8000 bound. bun test over entry-skill-body-bound.test.mjs answers 0 fail.

- [x] 1.3 The table pairs each skill with the calls its procedure reaches for - add the rows { skill: review-a-change, calls: read, grep, bash, python } and { skill: test-driven, calls: read, grep, bash, python } to units/workbench/skill-call-pairs.js, and each body names all four.
  Measured 2026-12-12: units/workbench/skill-call-pairs.js carries both rows. bun test --timeout 30000 units/workbench/skill-bodies-name-their-calls.test.mjs answers 3 pass 0 fail.

- [x] 1.4 The bound guards the two new entry skills - add review-a-change and test-driven to the guarded ENTRY_SKILLS list in units/workbench/entry-skill-body-bound.test.mjs.
  Measured 2026-12-12: units/workbench/entry-skill-body-bound.test.mjs names both among the guarded ENTRY_SKILLS. bun test answers 2 pass 0 fail and both bodies stand under the bound.

## 2. The route lines

- [x] 2.1 The catalog carries the two route lines - add the lines to rules/skill-and-tool-rules.md, each opening with the act: Open the entry skill the named skill at the path a run opens, and follow it.
  Measured 2026-12-12: rules/skill-and-tool-rules.md carries both lines opening with the act. bun test over route-lines-name-the-duty.test.mjs and finding-answer-names-a-skill.test.mjs answers 0 fail; the long-steps queries still rank long-steps first.

- [x] 2.2 The lines stand in the live machine rules text - run ./install-extension.sh from the checkout, which appends the missing catalog lines to ~/.pi/agent/MACHINE_RULES.md and ships both skills to the installed package.
  Measured 2026-12-12: ./install-extension.sh answered 'rules: 2 added, 6 already standing' and installed both skills. The route lines are read back from ~/.pi/agent/MACHINE_RULES.md with grep -F (found), and both installed skills stand under the installed package.

- [x] 2.3 The inventory that pins the catalog's line count moves with the new lines - units/workbench/code-rules-stand-in-one-route.test.mjs asks for six rule lines and the catalog now carries eight; the count and its message move to eight.
  Measured 2026-12-12: units/workbench/code-rules-stand-in-one-route.test.mjs asks for eight rule lines and its message names eight; the catalog carries the eight lines. bun test answers 7 pass 0 fail.

## 3. The gate

- [x] 3.1 The gate answers over the whole unit - run npm test and npm run typecheck as the package.json names them, and read the answers rather than assume them.
  Measured 2026-12-12: npm test (bun test --timeout 30000) answers 744 pass 0 fail across 114 files; npm run typecheck (tsc -p tsconfig.json) exits 0 and prints nothing. Both readings taken after rows 1.1-2.3 landed.

## Workflow follow-up

- Sync the deltas into openspec/specs/change-review-procedure/spec.md and openspec/specs/test-driven-procedure/spec.md and archive the change after its rows are closed.
- Verify the archived result: the change stands under openspec/changes/archive/ and its specs carry the new requirements.
