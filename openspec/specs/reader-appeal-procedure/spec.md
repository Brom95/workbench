# reader-appeal-procedure Specification

## Purpose

What an appeal to the reader owes before it reaches him: the acts that draft it, the hands that read the draft back, the language it is written in, and the one thing the machine may send him unasked. The capability states the durable behaviour; the skill it routes to carries the body.

## Requirements

### Requirement: An appeal to the reader is drafted in two acts by two hands

The system SHALL draft every appeal to the reader - a report given while work is in progress and a question put through the question tool - in two separate acts of the run's record. A translator SHALL compose the first draft: the content carried into the reader's language, unpolished. An editor with a proofreader SHALL compose the second version: shorter and cleaner than the draft, and it is the version sent.

#### Scenario: A report is drafted before it is sent

- **WHEN** a run prepares a report of where its work stands
- **THEN** the record shows a translator's draft and, after it, an editor's version with its notes, and the message sent is the editor's version

#### Scenario: A question is drafted before it is put

- **WHEN** a run prepares a question for the question tool
- **THEN** the question text sent is the second version, and the notes name what was replaced and what was cut from the first draft

#### Scenario: A second version that is not shorter is not a second version

- **WHEN** the second version stands longer than or the same length as the draft it rewrites
- **THEN** the act is named unstarted rather than closed, and the run composes the version again

### Requirement: The drafts of an appeal stand outside the project's files

The drafts an appeal passes through SHALL stand in memory or in the scratch home the machine's rules name, and SHALL NOT be written as files of the project. The notes naming what was replaced and what was cut SHALL stand in the run's record beside them and SHALL NOT travel in the message.

#### Scenario: A draft is looked for in the project's own files

- **WHEN** the drafts and notes of an appeal are searched in the files of the project the run works in
- **THEN** none of them stands there, and the scratch home or the run's record names where they stand

### Requirement: One skill carries the procedure of addressing the reader

The machine SHALL hold one skill carrying the procedure of addressing the reader - the two acts and two hands, the report given mid-work, the terminology of an appeal, and what may be sent to the reader unasked - and the standing rules SHALL route that situation to that skill by name with the path of its file. Holding a second skill for part of the same situation SHALL be a defect the machine names.

#### Scenario: The rules route the situation to the one skill

- **WHEN** the standing rules are composed for a run
- **THEN** the route line for an appeal names the one skill and its file path, and no other skill of the machine states a part of the appeals procedure

#### Scenario: The skill states its three parts

- **WHEN** the appeals skill is read by the standing scan over installed skills
- **THEN** it prints the situation that calls it, what following it consists of, and where it ends

### Requirement: Nothing reaches a run on its own initiative except a question

The machine SHALL offer a run nothing it did not ask for; the only thing sent to a run unasked is a question to the reader. A finding, an analysis, or a proposal SHALL stand written where the reader can read it, and SHALL NOT be pushed into a run's context as work to do.

#### Scenario: An analysis finds something and offers nothing

- **WHEN** a reading of the machine's own records produces a finding
- **THEN** the finding stands as a proposal written in the store whose code it describes, and no run is handed it as a task

#### Scenario: A question is the one unasked thing

- **WHEN** the machine leaves something in a run's context without being asked
- **THEN** what it left is a question to the reader, and the run's own reading names no other unasked carry
