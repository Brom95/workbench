# Design

## What the explore step read

- `skills/session-harness-analysis/SKILL.md`, section "How the rules are checked": for each rule the live text
  carries, the analysis names the trace that would show the rule was kept, runs it over the window, and states
  kept, broke, or cannot exist; three traces are named as produced and unwired - the failure families from
  `units/self-review/review.mjs`, the draft files in the machine's scratch draft home, and the search calls in the
  record. `measure/rules-length-budget.mjs` prints which rules a check in this repository answers; it never reads
  the draft home or the record.
- `measure/live-rig-check.mjs` and its tests: a standing reading that already answers, item by item, whether the
  machine matches what the extension promises, and names the path it looked at. Compliance with the rules is the
  same shape over a window of behaviour rather than over a rig.
- `units/self-review/review-core.js`: families are already keyed by what a script did, not by which rule it broke -
  the vocabulary the reader asks for is half-built.
- Today's measurements, quoted from the readings rather than remembered: 26 half-applied edits, 23 measures that
  could not run, 18 edits without a read, 125 quoting sightings over 3842 script calls in the window 2026-11-30;
  the scratch draft home holds nine draft blocks and the run's later answer was sent with none.
- The reminder as it stands today: `units/workbench/kernel.js` carries the line "Check this rulebook against the
  step you are about to take, before you take it." and `rulesUserMessageReminder` appends it to a reader's message
  that lacks it. `measure/reminder-before-after.mjs` over the window since 2026-11-18: present in 1 run of 3872
  tool calls at 1.29 refused-and-omitted calls per hundred, absent in 52 runs of 16773 calls at 1.26 per hundred -
  the line as it stands moved nothing.
- What a trigger buys today: `measure/skill-offer-and-use.mjs` shows runs handed nine offered skill names that were
  opened by none, and the kernel computes its own trigger vocabulary (change-open, change-archived,
  rules-file-moved, session-compacted, test-run-red, edit-targeted, run-ending).

## Decisions

1. **One reading, not one mechanism per rule.** The reconciliation is a standing reading over a window. A rule is
   not given its own guard unless the reconciliation names a gate at the step as the outcome it needs.
2. **A fixed trace vocabulary.** Each rule is matched by the shape of the action it governs - script, write or edit,
   message to the reader, search, wait, scratch ground, record written - against traces the machine already
   produces. The wording of a rule never selects a trace; a rule whose action shape has no trace is reported as
   untraceable with its character cost.
3. **The run answers the reconciliation.** At the boundaries the kernel already fires - end of run, archive of a
   change - the reconciliation is handed to the run, and the run closes it by naming the outcome it took for every
   broken rule: a check, a gate at the step, or a proposal to drop the rule. Writing another paragraph about the
   rule is none of the three.
4. **Numbers come from the readings.** The reconciliation quotes the existing readings and their counts rather than
   measuring afresh, and carries before-and-after counts beside each repair.
5. **The reminder is the mechanism, not an injected rule list** (the reader's words of 2026-11-30: «Если бы агент
   сверял каждый свой шаг с правилами, то мы бы смогли отказаться от тригеров и просто вводить правила», then «Это
   вызовет разбухание контекста. Нам необходимо регулярно напоминать агенту сверять свои действия с правилами, а
   правила у него всегда в контексте»). A per-step answer naming the matching rules would be paid in characters at
   every step and is dropped. The rules already stand in the prompt of every request; what is missing is that the
   run is met with the instruction to consult them during the work, at an interval.
6. **The reminder today is measured and it moved nothing** - the figures quoted above. What the change has to prove
   is that a recurring reminder moves the count, and the same reading proves it.
7. **A rule can name the skill a situation opens** (the reader's word of 2026-11-30: «Тогда мы можем указывать в
   правилах навыки, которые следует применять для различных ситуаций, например, \"работа над изменением всегда
   стартует с применения навыка openspec explore\»). The rule carries the pointer and the reminder at the step is
   what makes the run follow it; the skill body is paid when it is opened rather than carried in every request a
   trigger holds.
8. **Triggers are dropped** (the reader's word of 2026-11-30: «От тригеров отказываемся»). The computed trigger
   vocabulary stops carrying skill bodies; each situation it covered stands as a rule naming the skill to open.
9. **The rules text is the reader's own, and the extension does not own it** (the reader's word of 2026-11-30: «Оно
   не должно попадать в изменение. Правила, это то, что индивидуально для пользователя, это не часть поведения
   расширения»). What the extension does is read whatever rules the machine carries and answer them against the
   run; which rules exist, and what they say, is the reader's text and is not a requirement of this capability.
   No row of this change states a rule, and no test asserts the content of the rules file.
