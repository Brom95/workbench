# Tasks

## 1. The catalog and the live text

- [x] 1.1 The research route line is reworded in the catalog - the situation names the context an answer owes (material the run has not read, measured, run or searched for, in a checkout, in a document or in the world) and the act states the entry skill is opened by its full path and followed before answering. The catalog still carries five lines.
  Verify: grep -n 'research-and-analysis' rules/skill-and-tool-rules.md answers the reworded line, and grep -c '^- ' rules/skill-and-tool-rules.md answers 5.
  Measured 2026-12-12: grep -n 'research-and-analysis' rules/skill-and-tool-rules.md answers line 39 - '**An answer that rests on context the run does not hold - material it has to read, measure, run or search for, in a checkout, in a document or in the world.** Open the entry skill research-and-analysis at ... and follow it before answering.'; grep -c '^- ' rules/skill-and-tool-rules.md answers 5.
- [x] 1.2 The enumeration line is named as retired and taken out of the live text - added to rules/retired-rule-lines.md with the `> ` prefix, and ./install-extension.sh --force runs, which retires it from ~/.pi/agent/MACHINE_RULES.md and ensures the reworded line.
  Verify: ./install-extension.sh --force answers 'rules: 1 retired' and 'rules: 1 added, 4 already standing'; grep -c '^> ' rules/retired-rule-lines.md answers 25; the enumeration line no longer stands in ~/.pi/agent/MACHINE_RULES.md and the reworded line stands.
  Measured 2026-12-12: ./install-extension.sh --force answered 'rules: 1 retired' and 'rules: 1 added, 4 already standing'; grep -c '^> ' rules/retired-rule-lines.md answers 25; the enumeration line stands in the live text 0 times (grep -c 'a fact of the world, a comparison before a decision' ~/.pi/agent/MACHINE_RULES.md answers 0) and the reworded line stands at line 5 of that text.
- [x] 1.3 The body of research-and-analysis names named work, not the size of the question - what stands the procedure out is a step that reads or measures to carry out the work the reader named, and not the count of reads or searches, so the strict rule and the body do not contradict each other.
  Verify: the body is read back and carries that sentence in place of the count-of-reads exclusion; bun test --timeout 30000 units/workbench/entry-skill-body-bound.test.mjs answers 0 fail.
  Measured 2026-12-12: the body read back carries 'The size of a question does not stand this work out: a comparison read from several files is this work as much as a fact of the world' in place of the count-of-reads exclusion, and its description names the context an answer owes; bun test --timeout 30000 units/workbench/entry-skill-body-bound.test.mjs answered 0 fail.

- [x] 1.4 The routing row of working-with-code that sends a code question to research-and-analysis carries the same trigger as the rule line - the answer owes context the run does not hold - and no longer scopes the situation to kinds of evidence.
  Verify: grep -n 'research-and-analysis' skills/working-with-code/SKILL.md answers the reworded row, and rg -c 'needs evidence the run does not hold' skills/ answers 0 outside the retired record.
  Measured 2026-12-12: Measured 2026-12-12: grep -n 'research-and-analysis' skills/working-with-code/SKILL.md answers line 74 - 'A question whose answer owes context the run does not hold - a library, a pattern, a prior decision, or a comparison read out of a checkout'; rg -c 'needs evidence the run does not hold' skills/ answers 0; the gate re-ran over the edited tree and answered 746 pass 0 fail with tsc exit 0, and ./install-extension.sh --force shipped the edited bytes (rules: 0 retired, 5 already standing).

## 2. The counts move with the change

- [x] 2.1 The guards that hold the counts ask for twenty-five retired lines and five catalog lines.
  Verify: bun test --timeout 30000 units/workbench/code-rules-stand-in-one-route.test.mjs installer.test.mjs answers 0 fail.
  Measured 2026-12-12: bun test --timeout 30000 units/workbench/code-rules-stand-in-one-route.test.mjs installer.test.mjs answered 23 pass 0 fail with both guards asking twenty-five retired lines and five catalog lines.

## 3. The gate

- [x] 3.1 The gate answers over the whole unit - the suite and the type check the package.json names - and the answers are read, not assumed.
  Verify: npm test answers 0 fail and npm run typecheck exits 0.
  Measured 2026-12-12: npm test answered 746 pass 0 fail across 115 files and npm run typecheck exited 0 printing nothing.

## Workflow follow-up

- Sync the delta of research-procedure at archive and verify the change stands under openspec/changes/archive/.
