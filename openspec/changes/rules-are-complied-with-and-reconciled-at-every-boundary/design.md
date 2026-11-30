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

10. **The match runs over a closed vocabulary of participants and measures, never over phrases** (row 1.2). The
    kernel declares three closed lists. `RUN_GROUNDS` names what a run acts on, in the machine's own doors and
    paths: the shell, a tool call, a file, a planning record, scratch ground, a reader-facing message, a research
    step. `RUN_ACTIONS` names what a run does over that ground - `shell-call`, `tool-call`, `read-file`,
    `write-file`, `edit-file`, `write-planning-record`, `write-scratch`, `send-reader-message`,
    `research-step` - and an action is named when the rule names its ground and, where one ground stands under
    several actions, the verb that tells them apart. `RUN_MEASURES` names the fact each trace actually takes of an
    action, and a shape stands only where a trace this machine produces takes one measure of some actions. A rule
    reaches a shape only when it names every action that shape governs and the measure that shape's trace takes, so
    two rules worded differently reach the same trace and a rule naming one participant reaches none. A rule naming
    no action, or an action no trace measures, is answered untraceable beside what it did name, and the answer prints
    the traces standing over that action with the statement that none of them measures the fact the rule governs -
    the honest alternative to matching it to the nearest trace. The vocabulary belongs to the machine and not to any
    rules text: a phrase of the reader's text is never an entry, and words whose place in this machine names
    something else are kept out - a script handed to a tool is not the alphabet a file was written in, a code
    pattern matched by structure is not the shape of a message, a work list is not a bullet list, and the word grep
    inside a skill name is not a shell.

11. **The reconciliation is computed from the run's own conversation, and the classifier stands where the
    vocabulary stands** (row 1.3). The settle boundary already holds the run's messages
    (`event.context.contextMessages`), so the boundary reading needs no record opened: `runTraceEventsOf` reads
    the doors the run opened out of them, including the doors a codemode script named inside itself. That is the
    same classifier the standing reading runs over a window of records, which is why the door extraction and
    `SHELL_FOR_A_TOOL` moved out of `measure/` into the kernel in this row - one classifier answering both, not
    two that happened to agree. Two facts stayed where they belong instead of following the code: the word list
    of scripts that are not Latin (a reading's judgement, carried by the kernel beside the trace it feeds) and
    the names of the doors that record a planning document, which stay with the verbs in
    `openspec-core.js` (`PLANNING_RECORD_TOOLS`) and are handed to the kernel, because
    `units/workbench/kernel-boundary.test.mjs` guards the kernel against naming a verb it watches.
    A fourth answer joined the three verdicts: a rule whose matched shape produced no event in the window is
    **unmeasured**, not kept. Over one run most of the vocabulary goes untouched, and a wall of silent kepts at
    the moment the run is told how it did would read as a pass - the boundary answer would be a check that lies.
    What the boundary hands is capped at `RECONCILIATION_ENTRY_BOUND_CHARACTERS`, a quarter of
    `RULES_LIMITS.characters`, and an entry that had to cut says how many rules it left out. The ask is spent
    once per session and only when a rule broke: a run with nothing to close is not asked to invent one,
    and the counts it was answered with still go to the journal, where a later reading can find them.

12. **The ask is handed only where the machine marks the boundary; the reading is stated everywhere it can be
    computed** (row 1.3). Measured on this machine's own 14 most recent session records (scratch reading
    `/dev/shm/boundary-per-run-probe.mjs`, 2026-11-30): 11 of the 14 runs break at least one rule of the live
    rules text - 2 to 7 rules each, and rules 1, 4, 5, 6, 10 and 16 in most of them. Handing the entry and its
    further turn at every settle boundary would therefore tax almost every run on this machine, including every
    turn the bridge answers a reader message with, and it would ask a run that worked nothing to close rules it
    never touched. The boundary `run-ending` already earned by working a planning document, and
    `change-archived`, decide whether the run is *asked*. What every settle boundary does is state the reading in
    the journal - `runTraceEventsOf` over the messages pi hands the boundary costs milliseconds over a run of a
    thousand messages, so a run nobody marked is still measured and the counts stay readable afterwards.
    A first cut of the wiring (`boundaries.length === 0 ? null : ...`) skipped the reading entirely for such runs;
    that was sighted live and is what the second test named *a run that met no marked boundary is still read, and
    is asked for nothing* was written to fix.
13. **The journal line states the hand it actually made** (row 1.3). A scratch `pi -p` run started in `/tmp` on
    2026-11-30 (session record `2026-11-30T09-53-23-289Z_01a22bdf-9758-73fd-a0f7-8f2cf3544ad2` under the `--tmp--`
    sessions home) settled twice, and both lines read `- the entry was handed (3899 characters, 0 rules left out)`
    while the once-per-session mark had withheld the second entry - the record holds exactly one
    `workbench-rules-reconciliation` message. The claim was composed in `boundaryReconciliationOf`, which cannot
    know whether the boundary carries it. The kernel now states only what it computed (`an entry of N characters
    stands ready`), and the boundary that carries the entry states the hand: `handed to the run`, `not handed:
    the run met no boundary this machine marks`, or `not handed: this session was asked once already`. Re-run of
    the same scratch shape after the fix printed both halves of that pair in one settle.

14. **The window counts a repair is meant to move travel as a dated answer, not as a second walk of the records**
    (row 1.4). `measure/rules-compliance-reading.mjs` now writes the answer it just counted - the window, the
    sessions, the trace events, and per rule its verdict with its traces and breaches - to
    `<data home>/pi-workbench/rules-compliance-reading/last-answer.json` (on this machine
    `~/.local/share/pi-workbench/rules-compliance-reading/last-answer.json`, 626 bytes), and
    `boundaryReconciliationOf` quotes that file. Recomputing the window at the settle boundary was the first shape
    and it was dropped: the standing reading over this machine walks 60 records and 29442 trace events, and paying
    that at every settle to state numbers that change once a day is the wrong direction of cost. The boundary names
    the moment the answer was taken, so a run reads a dated number rather than an undated one. The two sides had to
    agree about what the rules text *is*: the kernel strips trailing whitespace and the measure did not, so a first
    cut of this row would have declared every real answer `another rules text` - caught by the failing case
    *the entry carries the standing window counts the repair is meant to move* (11 pass, 1 fail) and paid for by
    stripping in both, which also makes the character count in the measure's own report the number the kernel names.
    Counts taken over a different text are named as that text's - the rules text of this machine moved twice on
    2026-11-30, and a boundary that blurred 17 rules with 4 would quote numbers nobody carries.