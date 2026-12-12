# Proposal: The rules text stands in English and the reminder names the action

## Why

The reader's word of 2026-12-12: «все правила пусть пишутся по английски; правила к номеру привязывать это странно».

Two things stand against that word today:

- The reminder line names a rule by its position in the rules text. `rulesListedOf` numbers left-margin bullets in order of appearance, so the number is an index into a moving text: reorder, delete or add a bullet and every number after it shifts, and a reminder citing "rule 3" points at a different rule. The reminder's payload — the action and what the step owes — does not need the number; the run is told what the step owes at the step, not asked to look up the rule.
- The rules texts carry rules in any language. The reader's own text holds Russian rules today, and the vocabulary that matches a rule to a step is English words (`RUN_GROUNDS`, `RUN_ACTIONS`, `RUN_MEASURES` in `units/workbench/kernel.js`), so a Russian rule names nothing and the reminder never reaches it. The reader's word is that rules are written in English.

## What Changes

- The reminder line names the action shape, what the step owes, and the call that pays it. It names no rule number. (`stepReminderOf` in `units/workbench/kernel.js`, `stepReminderLineOf` in `units/workbench/index.ts`.)
- A rule line is written in English. The tool that writes a rule (`agent_rules`) refuses a rule line carrying non-Latin script, naming the rule and the bound. The shape a rule line takes — stated in the `place-the-instruction` skill body — names the language.
- The two live rules texts keep their catalogue shape. The English requirement is a property of a rule line, enforced at the write and stated in the spec; it adds no rule line to either text.

## Capabilities

### Modified Capabilities
- `rules-reach-a-running-session`: the reminder requirement names the action and what the step owes, not a rule number.
- `agent-instruction-voice`: a rule line is written in English; the write tool refuses a non-Latin rule line.

## Impact
- `units/workbench/kernel.js` (`stepReminderOf`; `rulesListedOf` unchanged for counting)
- `units/workbench/index.ts` (`stepReminderLineOf`, `STEP_REMINDER_RULES_NAMED` removed, the `rulesWriteAnswer` guard)
- `units/workbench/step-rule-reminder.test.mjs` (assertions name the action, not the number)
- `skills/place-the-instruction/SKILL.md` (the shape names the language)
- The reader's own rules text: his two Russian rules need English renderings — his text moves by his hand.