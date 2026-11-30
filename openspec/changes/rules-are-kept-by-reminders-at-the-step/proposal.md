# Proposal: rules are kept by reminders at the step, not by refusals

## Why

The reader's word of 2026-11-30, written into the machine's rules text: «Мы устанавливаем правила. Не ограничиваем инструменты или еще что-то. Если правила не выполняются, то мы ищем способ сделать так, чтобы агент НЕ ЗАБЫВАЛ о правилах».

The measured fact this change stands on, from measure/rules-compliance-reading.mjs run through run_measure on 2026-11-30 (ground ~/.pi/agent/sessions, rules text ~/.pi/agent/RULES.md - 14 rules, 1976 characters, window since 2026-11-18, 61 sessions, 29727 trace events): rule 2 (a research step reads beyond the checkout) is answered broken - 297 breaches over 483 traces; rule 3 (a draft is written down in scratch, a script is not a document) is answered broken - 458 breaches over 2908 traces. The run that added a refusal inside openspec_close broke two rules itself, read at its own settle boundary: 1 kept, 2 broken, 10 untraceable - one breach being the refusal's own test file edited without being read back.

What the refusal bought: nothing a reminder could not have bought. It stopped no breach - the breaches it was meant to stop had already happened in the same change (rows 1.1-1.7 were closed before the gate existed, and the standing reading still counts 297 of them). What it did was add a fourth refusal path to a tool the agent uses on its own records, which is the shape the reader has now named as not ours.

Readings beyond the checkout, taken 2026-11-30 through Yandex and the engines its answers name:
- Lost in the Middle: How Language Models Use Long Contexts (https://arxiv.org/abs/2307.03172) - a model uses what sits at the ends of its context far better than what is buried in the middle; measured on multi-document question answering and key-value retrieval.
- Your AI Agent Forgets Its Rules Every 45 Minutes. Here is the fix (https://dev.to/douglasrw/your-ai-agent-forgets-its-rules-every-45-minutes-heres-the-fix-151e) - rule decay over a long working session, treated by reminders that fire at the step rather than by re-reading the whole rule file.
- oh-my-openagent features reference (https://github.com/code-yeongyu/oh-my-openagent/blob/dev/docs/reference/features.md) - rules injected when a condition matches, and a reminder attached to the tool result rather than to the run start.

## What Changes

- The refusal added to openspec_close on 2026-11-30 (rules-are-complied-with-and-reconciled-at-every-boundary, row 1.8) is taken out: a row closes when its evidence satisfies the Verify line, and the tool refuses nothing for a missing reading.
- The same fact reaches the run as a line in that tool's own answer: closing a row of a change that names no reading beyond its checkout says so, names the calls that would pay the reading, and closes the row anyway.
- The step reminder names the rule the step is about to make break: when a run writes a planning record or closes a row, the line it receives carries the rule number and what that step owes, instead of a rule list the run must already know.
- A standing reading answers whether a reminder at the step moves the breach counts it measures today.

## Capabilities

### New Capabilities

None. This work belongs to capabilities the repository already holds.

### Modified Capabilities

- rules-reach-a-running-session: a reminder reaches the run at the step where the gated action happens and names the rule it governs; refusing the action is not the mechanism.
- openspec-workflow-access: the close of a row carries in its own answer the sentence naming a reading the change does not hold, and still closes the row.

## Impact

- units/workbench/index.ts and units/workbench/kernel.js: the refusal and its shape in openspec_close, the text of the step reminder.
- units/workbench/openspec-close-research-gate.test.mjs: replaced by a guard that the row still closes and the answer still says what is missing.
- measure/rules-compliance-reading.mjs and its window: the numbers a reminder is meant to move (297 and 458 breaches today).
- No tool stops working that worked before this change; nothing an operator can do is narrower after it.
