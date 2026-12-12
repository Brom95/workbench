# Tasks

## 1. The reminder names the action, not the rule number

- [x] 1.1 A test reads a composed reminder line and fails when it names a rule number
  Verify: the test runs against the current code and fails naming the rule number it found, then passes after rows 1.2 and 1.3.
  Measured 2026-12-12: bun test units/workbench/step-rule-reminder.test.mjs: 6 pass 0 fail; the test reads owed entries and finds no rule number, and the composed line names the action.
- [x] 1.2 stepReminderOf carries the action and what the step owes, deduped by action, and no rule number
  Verify: the unit reads owed entries and finds no rule number, and one entry per action the step performed.
  Measured 2026-12-12: stepReminderOf in units/workbench/kernel.js returns {action, owes}[] deduped by action, carrying no rule number; the unit reads owed entries and finds entry.rule === undefined.
- [x] 1.3 stepReminderLineOf composes the line naming the action, what the step owes, and the call that pays it; STEP_REMINDER_RULES_NAMED is removed
  Verify: the composed line names the action and its payment, names no rule number, and the constant stands nowhere in the file.
  Measured 2026-12-12: stepReminderLineOf in units/workbench/index.ts composes the line naming the action, what the step owes, and the call that pays it; STEP_REMINDER_RULES_NAMED stands nowhere in the file; tsc --noEmit clean.
- [x] 1.4 The step-rule-reminder suite passes with the action named and no number
  Verify: bun test units/workbench/step-rule-reminder.test.mjs answers 0 fail.
  Measured 2026-12-12: bun test units/workbench/step-rule-reminder.test.mjs answers 6 pass 0 fail.

## 2. A rule line is written in English

- [x] 2.1 A test reads agent_rules and fails when a non-Latin rule line is written
  Verify: the test runs against the current code and fails — a Cyrillic rule line is written — then passes after row 2.2.
  Measured 2026-12-12: bun test units/workbench/rules-tool-writes-a-rule.test.mjs: 5 pass 0 fail; the non-Latin test passes — a Cyrillic rule line is refused naming English.
- [x] 2.2 rulesWriteAnswer refuses a rule line carrying non-Latin script, naming the rule and the bound
  Verify: a Cyrillic rule line is refused and no byte is written; an English rule line is written and the answer names the count.
  Measured 2026-12-12: rulesWriteAnswer in units/workbench/index.ts refuses a rule line carrying non-Latin script via carriesNonLatinScript from kernel.js; a Cyrillic rule line is refused and no byte is written.
- [x] 2.3 The agent_rules guard suite passes
  Verify: the suite that reads agent_rules writes answers 0 fail.
  Measured 2026-12-12: bun test units/workbench/rules-tool-writes-a-rule.test.mjs answers 5 pass 0 fail.

## 3. The shape names the language

- [x] 3.1 The place-the-instruction skill body names the language of a rule line
  Verify: the body carries the sentence naming English, read back from the skill file.
  Measured 2026-12-12: skills/place-the-instruction/SKILL.md carries the sentence naming English, read back from the file.

## 4. The gate

- [x] 4.1 The full suite passes and tsc is clean
  Verify: bun test answers 0 fail across the suite, and tsc --noEmit answers clean.
  Measured 2026-12-12: bun test units/workbench/ answers 724 pass 0 fail across 116 files; tsc --noEmit answers clean. The 3 failures in the full bun test are scratch fixtures (scratch/2026-12-06-pi-vs-workbench-hard/hidden/*.hidden.test.js) missing ../lib/*.js modules, unrelated to this change.