# Proposal: the drafting pair is two acts, and the record shows it

## Why

The machine's rules text asked for several stages before a message to the reader leaves - a draft, a check of its adequacy, a second version, an answer built on it - and asked that the draft be kept out of the project. It did not say that the stages must be separate acts, so a run could satisfy the letter of it by writing a draft and its rewrite in one step.

What this session's own record shows (measure over its own record, through the tool that runs python, 2026-11-30): of 512 codemode calls, 17 carried a draft of a message; 12 of those 17 carried the draft and its rewrite inside the same script - the editorial pass written together with the text it was meant to correct.

What that cost in the same session: a rewrite reached the reader carrying a glued word ("иNumbers"), the kind of defect the checking stage exists to catch; it was caught only afterwards, by a later call, after the message had already been written.

The standing reading counts the same rule as broken 458 times over 2 908 traces in the window since 2026-11-18 (measure/rules-compliance-reading.mjs through run_measure, 2026-11-30), and today's boundary reading marks it untraceable in this run's window: it counts drafts written down, not whether a second act followed a read of the draft.

A reading beyond the checkout, taken 2026-11-30 through Yandex: https://arxiv.org/abs/2307.03172 (Lost in the Middle) - what a model attends to falls off for text buried in the middle of a long context; a self-review written in the same breath as the text it reviews carries no second look, and nothing in the record tells a real pass from a claimed one.

## What Changes

Already carried by the reader's word (2026-11-30, ~/.pi/agent/RULES.md): the stages are separate steps the record shows as separate - the draft is written, the draft is read back in a step of its own, the second version is written after that read; a draft and its rewrite produced by the same step are one act, not two, and such a rewrite is no check. The appeal includes the text of a question put through the question tool: a question is drafted, read back and rewritten before it is put.

What is left for this change to work:

- The standing reading answers the shape: a run that writes a draft and its rewrite in one step, and a run that writes a draft, reads it back, and writes a second version after that read. Today the reading counts drafts written down and cannot tell the two apart.
- The reminder at the step names the debt: at the step that sends a message to the reader, and at the step that puts a question through the question tool, the answer carries that the pair must be two acts. A reminder, not a refusal: no tool is blocked and no message is stopped.
- The ask-the-master skill and the question tool's own instructions carry the same line where the question is prepared, so the rule is met at the step and not only in the rules text.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `run-behaviour-measure`: the standing reading carries the drafting pair - draft written, draft read back, second version after that read - among the traces it already takes of a run.
- `agent-instruction-voice`: the drafting stage is answered as two acts the record can name, and it reaches the text of a question put to the reader.

## Impact

- `measure/session-scan.mjs`, `measure/rules-compliance-reading.mjs`: the trace of a drafting pair and how it is counted.
- `units/workbench/kernel.js`: the reminder composed at the step that sends a message or puts a question.
- `skills/ask-the-master/SKILL.md`: the drafting stage named where the question is prepared.
- Nothing an operator can do changes; no message or question is blocked by this change.

> The rules-text half of this is already the reader's word. The rows of the reading half and the reminder half are not opened: that is his named word.
