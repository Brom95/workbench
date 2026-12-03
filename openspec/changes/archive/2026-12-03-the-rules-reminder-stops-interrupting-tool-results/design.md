# Design

## 1. The duty is carried once, in the standing text it already stands in

The composition already writes it: `kernel.js`:1654 sets `sections[RULES_CHECK_SECTION] = RULES_CHECK_LINE` and :1647 reads that same section back as the closing line, answering «already right» when the composed rules area ends with it. This session's own standing text shows the result — the line after the machine rules bullets, before the closing mark — while the rules file it was read from ends two lines earlier (`tail -3 ~/.pi/agent/MACHINE_RULES.md`). The standing text is composed into every request the run sends, so the carriage renews itself at every request without a counter. Rejected: keeping the sixth-call injection — it pays 7 742 characters per measured session inside the tool's own answer for a line the request already carries.

## 2. Removal is closed by measured deletion, not by an absence test

The reader's word of 2026-12-03 («мы не тестируем отсутствие чего-то, удаление функционала удаляет тесты, а не добавляет») and the standing body at `~/.pi/agent/packages/pi-workbench/skills/working-with-code/SKILL.md` («A test states a presence … removal is closed by the shell-measured deletion, the path read back as gone, the suite answering 0 fail») ask the same thing. The two tests in `rules-reminder-recurs.test.mjs` state the injected carriage, so they leave with it. Rejected: a test driving a dozen fake tool results and asserting the patch list is empty — it would guard the absence of a removed mechanism.

## 3. The sentence stays because the standing line is built from it

`kernel.js`:372 names the sentence and :376 composes `RULES_CHECK_LINE = RULES_REMINDER_LINE + « The standing rulebook stands in the machine_rules section of this prompt.»`, which is what the standing text carries. The names that leave are `RULES_REMINDER_INTERVAL_CALLS`, `rulesStepReminder` and `rulesUserMessageReminder`. Rejected: inlining the sentence at :376 and removing :372 — the change was not asked to rename the sentence, and the split is what lets the composed line speak about the rules texts it points at.

## 4. The `message_end` handler survives its own removal

index.ts:5363-5369 registers one handler that both stamps the reminder onto the reader's message and counts reader messages for skill selection («a-skill-is-carried-when-its-trigger-holds», rows 1.1-1.3). The handler keeps its counting and loses only the reminder call, and the row that removes the reminder reads the counting back in the same pass — a removal that quietly dropped the count would move a behaviour this change was not asked to move.

## 5. The duty was not moved into a rules text

Placing the sentence as a line of `~/.pi/agent/RULES.md` or of the machine rules text was weighed and refused: a rule line names one situation and the entry skill a run opens (`skills/place-the-instruction/SKILL.md`, «The shape a rule line takes»), and `units/workbench/code-rules-stand-in-one-route.test.mjs` holds that shape for the lines the installer writes. The duty is not a route to a skill; it is the closing line of the composed rules area, which is what the composition already writes.
