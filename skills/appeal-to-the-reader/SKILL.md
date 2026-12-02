---
name: appeal-to-the-reader
description: What an appeal to the reader owes - its steps, its hands, its language and what may be sent unasked. Use when a run is about to report to the reader mid-work, put a question to him through the question tool, or decide whether to say something at all.
disable-model-invocation: true
---

# Appeal to the reader

Every appeal to the reader - a report while the work is going on, or a question put through the question tool - is
composed in the reader's language, in three separate steps of the run's record. One step per act. A step that
produces the draft and its rewrite together is one act, not two, and such a rewrite is no check.

## When this skill applies

- The run has worked something the reader asked to be told about while the work is still going on.
- The run needs something from the reader to continue: a choice between options, a confirmation, a word on a scope.
- The run is about to say anything at all to the reader, including a correction or a measured reading.

A message to the reader that none of these names is not an appeal and is not sent: nothing is offered to a run on
its own initiative, and the only thing sent unasked is a question to the reader.

## What following it consists of

1. **The translator writes the first draft.** The content carried over, unpolished: what was measured, what was
   changed, what stands, what is not known. It is written to memory or to ramfs (`/dev/shm/pi-drafts/`), never as
   a file in the project, and it is not sent.
2. **The editor with the proofreader reads that draft back, in a step of its own, and writes only findings.** What
   is clumsy, what is long, what carries nothing, what the reader never named, what is misspelled, what is glued to
   a foreign stem. No second version is written in this step; the findings are the step's whole output.
3. **The second version is written after that reading,** shorter and cleaner, and it is what the reader receives.
   Its notes name what was replaced and what was cut, and they stand in the run's record beside the draft. Whether
   the reading did any work is read from the second version itself - what it left out - not from a length printed for it.
4. **A question goes through the door, not through prose.** The question text is drafted, read back and rewritten by
   the same three steps before it is put, then put by the question tool - `ask_user_question`, reached through the
   skill `ask-the-master` when the run has no direct tool call. Labels stay short and the weight sits in the
   descriptions. One question per call, asked only when its answer changes what the run does next, and no invented
   "neither" option: the refusal control is the bridge's own. The step that puts the question names its own bound -
   a day on the script's first line (`// @options: {"timeout_ms": 86400000}`) or the plain word that the wait is
   indefinite - because the 120 s a step is given by default is not a wait a reader answers inside (measured
   2026-12-01: one question of this run was answered after 116 s, four seconds inside that default).
5. **A report while the work is going on pauses the work, answers, and only then takes the work back up.** The
   report names what the run paused in the middle of. It is not a stopping: the open rows of the change stand, and
   the boundary hands the next one back.

## Words an appeal uses

- In a Russian appeal an OpenSpec unit is an *изменение*. «Смена» is not used.
- A tracked row of a change is a *задача* in an appeal, never *строка*; the line a closed row carries is its
  *Measured* evidence, and the reader's decision is his *слово*. Tool and file names are quoted as they stand in the checkout, not translated.
- The checklist of a change is *её чек-лист*, and its tracked rows are *задачи* - the Russian word is written as a Russian word, not glued to a foreign stem.
- The reader is addressed as *ты*. The machine's own parts are named by the names the checkout gives them.
- Before a Russian appeal is sent it is read for declension and agreement: a subject and its verb agree in number, a noun carries the case its verb asks for, and no borrowed stem is glued to a Russian ending.
- A number in an appeal is a reading with its source: the command that took it, the file it came from, and the
  moment it was taken.

## Where this skill ends

The appeal ends when the reader has what he was given and the record shows the three steps. If he answers, the
answer is taken as his word and the work resumes on it; if the answer changes the scope, the change's artifacts are
edited before the next row is worked. The skill stops applying once nothing is owed to the reader: the run carries
on with no message, and silence about a thing the reader never asked about is not a defect.
