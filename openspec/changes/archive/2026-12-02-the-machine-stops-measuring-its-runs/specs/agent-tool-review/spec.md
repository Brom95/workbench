# agent-tool-review delta

## REMOVED Requirements

### Requirement: A review states what the tool surface costs every request

A review of the tool surface SHALL state what that surface costs every request, measured as characters and approximate
tokens of the descriptions it sends.

#### Scenario: The cost of the surface is measured, not felt

- **WHEN** a review reports that the surface's descriptions grew or were trimmed
- **THEN** it names the character and token figures, the file they were measured from, and that the figure is
  multiplied by every project the surface is installed into


### Requirement: The repository keeps a budget for what its tool surface costs

The repository SHALL keep a budget for what its tool surface costs every request, where a later run re-measures it
against the baseline a dated note records. A trim that removes a sentence carrying a measurement is a loss and not a
saving.

#### Scenario: The budget is re-measured rather than re-argued

- **WHEN** a later change adds or rewrites a description
- **THEN** a run in the repository answers the current figures against the recorded baseline, and the change is
  refused only when a bound it states is crossed

#### Scenario: A sentence carrying a measurement survives a trim

- **WHEN** a description is trimmed to bring the surface under its bound
- **THEN** a sentence naming a measured figure stays, and what is cut is prose that names no number


### Requirement: A review records each measurement it rests on in a dated note

Every claim a review rests on a measurement SHALL be recorded with its evidence in a dated research note kept with the
change that made the claim, naming what the next review is to re-measure rather than re-argue, and the review SHALL
state plainly which of its findings were measured and which were read off the shape of the code.

#### Scenario: A finding is written down

- **WHEN** a review reports a gap it measured in a tool's use
- **THEN** the note carries the source of the outside claim, the evidence quoted from the agent's own surface, and
  the number the next review re-runs

#### Scenario: A finding is inferred, not measured

- **WHEN** a finding rests on how names or text are shaped rather than on an observed call
- **THEN** the note says so, and says what sighting would confirm or close it

#### Scenario: The next review reads the note first

- **WHEN** a later review begins work on the same surface
- **THEN** it reads the newest dated note that touches tools, and disagrees with a number by re-measuring it


### Requirement: The instrument answers the reach question for every tool of the machine

The instrument SHALL answer the reach question across the sessions of a window - for each tool of the machine: was it
registered, was it declared to the model, was it called - and SHALL treat a session of the harness started from inside
another session as a session of its own, naming the call that started it, rather than as one shell call.

#### Scenario: The reach question is re-measured, not remembered

- **WHEN** a review asks whether the tools kept out of the model's sight cost a session anything
- **THEN** the instrument answers, over the sessions of the window it is given, with the three counts per tool -
  registered, declared, called - and lists the nested harness sessions separately from the shell calls that
  started them


### Requirement: A measurement kept outside the repository is not evidence

A measurement written for one run only, in a place the repository does not keep, SHALL NOT be cited as evidence a later
review can re-run.

#### Scenario: A measurement that cannot outlive its run is not evidence

- **WHEN** a review would cite a figure produced by a script kept outside the repository
- **THEN** the figure is either re-taken by the instrument the repository keeps, or the finding is written as read
  off the code and says so


### Requirement: A class the instrument counts says what its pattern matches

Every class the instrument counts SHALL be named in words that say what its pattern matches, and a class quoted in a
report SHALL NOT gather documents the machine's own tools do not answer.

#### Scenario: A class name that promises more than the pattern matches

- **WHEN** the instrument prints a count of shell readings of planning files
- **THEN** the pattern behind that count names the files the tools answer - the checklist, the proposal, the
  design, a spec delta, the work record - and not any path under the planning directory
- **AND** the printed line names the class, so that a report can quote it without widening its meaning

#### Scenario: A call the harness sent back for another attempt

- **WHEN** a call in the session was returned by the harness to be tried again - a read record that expired, an
  anchor that was not in the file, a submit that applied in part
- **THEN** the instrument reports it in a class named for what happened, with its count for the window and for the
  session
- **AND** the wasted-move count does not grow by it, because the call was retried rather than wasted


### Requirement: The instrument states the wrapper mode where its two numbers stand

When the calls of a session are carried inside one wrapper tool - the model is shown a script tool and the calls it
really makes sit in that script's text - the instrument SHALL state that mode where the two numbers stand, SHALL answer
the tool calls read out of the scripts as counts of their own beside them, and SHALL keep apart the tools whose script
came back an error.

#### Scenario: A session whose calls sit inside one script

- **WHEN** the model is shown one script tool and every call it really makes sits in that script's text
- **THEN** the answer states that mode beside the two numbers, prints the tool calls read out of the scripts as
  counts of their own, and keeps the tools whose script returned an error apart


### Requirement: A script call that died is named by the reading that lists its error

The instrument SHALL name the deeper reading that goes through the same transcript and lists every script call that
died with the error it died on.

#### Scenario: The wrapper script that came back an error

- **WHEN** a script call of the session returned an error rather than an answer
- **THEN** the deeper reading lists that script with the error it died on, and that list stays a count of its own
  beside the two numbers the instrument prints for the window


### Requirement: A measurement that changes code names the text it changes

A measurement that changes a file in order to show what a test would catch - a mutation, a probe, a temporary
break - SHALL take the text it means to replace from the file it is about to change, SHALL refuse when that text
is not in the file, and SHALL name the file and the text it looked for in the refusal. Such a measurement SHALL
NOT report the absence of an effect as a result.

#### Scenario: The anchor moved

- **WHEN** the text the measurement means to replace is not in the file, because an earlier edit or an automated
  rewrite changed it
- **THEN** the measurement refuses, names the file and the text it looked for
- **AND** no byte of the file is written

#### Scenario: The anchor is there

- **WHEN** the anchor is found in the file
- **THEN** the measurement applies the change, runs the named test, and prints the anchor it used with the result
- **AND** the file is left as it was found


### Requirement: A reach claim is settled by a live probe

A review that claims a session can reach a tool the model is not shown SHALL settle it by starting one session of
the harness with the tools that read the filesystem withheld, asking that tool by its exact call, and quoting what
the probe cost: the project it ran in, the tools withheld, and the number of calls it took. A claim of reachability
read from a harness's documentation alone SHALL say that it is a reading of documentation.

#### Scenario: The probe runs

- **WHEN** a review reports that a tool hidden from the model is still reachable
- **THEN** it names the probe: the other project the session ran in, the tools it was denied, the exact call made,
  and the calls it cost

#### Scenario: The price of a search is shown, not assumed

- **WHEN** the probe asks the surface's own counts twice, once before a tool search and once after it
- **THEN** both count-pairs are quoted apart, so that what the search added is visible as a number

#### Scenario: No probe was run

- **WHEN** a reachability claim arrives with no probe behind it
- **THEN** the claim is labelled as a reading of documentation, and the note says what probe would confirm it


### Requirement: The standing rules are measured as they are composed

The system SHALL state the standing rules as one text the tests measure as they ship: a bound on its size, a bound on
the share of its sentences that run long, and an assertion that it names the way to a tool the session was not shown
beside the shell that way comes before. Neither number SHALL be read out of a file the installer owns.

#### Scenario: The standing text grows past its bound

- **WHEN** the composed standing text exceeds the bound the surface check states
- **THEN** the check fails naming the measured character count and the bound, and the text does not ship

#### Scenario: The standing text goes stale against the live surface

- **WHEN** the standing text describes tools or counts of the machine surface that the run-start message also reports
- **THEN** the standing text carries no such copy: the mode, the tool names and the counts come from the message the
  process writes about itself


### Requirement: A reading counts the shell work a tagged tool would have answered

The system SHALL offer a reading, over the session files the machine already writes, that counts the runs reaching for the shell for work the catalog tags to a ready-made tool, and that reading SHALL print its own baseline so the next reading compares against a number and not against memory.

#### Scenario: The reading is taken after the catalog arrives

- **WHEN** the reading runs over session files written after the catalog reached the mode message
- **THEN** it prints the runs carrying a shell call for tagged work and the calls made to those tools, next to the baseline figures the reading itself names


### Requirement: The way a run is pointed at ready tools is chosen by a reading

The way a run is pointed at the ready-made tools of a script-only session - the wording the session is handed, or
declaring the tools to the model - SHALL be chosen by a reading that states what each candidate costs every request and
what each changed in the runs, and the installed form SHALL be the one that reading shows effective at the lower cost.

#### Scenario: Both candidates are priced on the machine

- **WHEN** the machine weighs adding wording to an always-delivered message against declaring tools to the model
- **THEN** each candidate is quoted with what it costs per request and with what it changed in the runs, and the
  cheaper effective one is installed

#### Scenario: A candidate is left out

- **WHEN** the machine installs one candidate and leaves the other
- **THEN** the change records the number of the candidate not taken, so the next reading compares against a figure
  rather than against a memory


### Requirement: A standing measure does not read the harness's private files

The system SHALL NOT hold a standing measure of this repository that reads the harness's private source files to
answer a question about this repository's behaviour. A question about the harness's own machinery is answered
through what the harness documents; where it cannot be, it is recorded as a question this repository does not
answer.

#### Scenario: The behaviour has a guard that does not import the harness

- **WHEN** a measure asks whether a written tool call is answered inside the run
- **THEN** the guard standing for it asks the boundary through the protocol and the message shape the harness
  documents, and no standing test imports the harness's internal modules to prove the same thing

#### Scenario: A machine where the harness cannot be reached

- **WHEN** a check needs the harness's own code and this machine does not expose it where the check expected
- **THEN** the answer names what was looked for and says the question is not answered here, rather than failing a
  suite or composing a path the machine never gave


### Requirement: A skill edit is measured on both sides

A change that edits a machine skill MUST record the same measurement taken with the old text and with the new:
the skill's row from the standing measure. An edit whose record names only the after side is an unguarded edit.

#### Scenario: An edit recorded with one side

- **WHEN** a closed row about a skill edit names the shape after the edit and no number measured before it
- **THEN** the standing check over the change's rows reports the row as missing its before side


### Requirement: The instrument counts tool calls and the shell readings they replace

When the claim is about what a session spent, the note SHALL name the transcript it was read from and the window it was
read with, and the machine SHALL carry the instrument that reads a session transcript and counts the tool calls and the
shell readings they were to replace as two numbers, per window and for the whole session.

#### Scenario: A cost claim is read again from a later session

- **WHEN** a later review wants to know whether the tools it added took the shell readings down
- **THEN** it runs the instrument over the newest transcript, and the answer prints the tool calls and the shell
  readings of planning files as two numbers for the window asked and for the session, beside the counts the earlier
  note recorded

#### Scenario: A sighting quoted from the record it came from

- **WHEN** a report quotes the calls that surrounded one numbered call of a transcript, and a later review wants
  that quote re-taken
- **THEN** the instrument prints those calls from the same walk it already makes, given the call number, and no
  second script is needed
- **AND** the figure or quotation in the report is re-taken by that one command


### Requirement: A tool count names the reading that printed it

A tool count quoted in a report SHALL name the reading that printed it, and the count taken from the names on the calls
SHALL NOT be merged with the count read out of the wrapper scripts: the same transcript can answer zero to one and
hundreds to the other, so a bare tool count names neither reading and cannot be re-taken by the command a later review
would run.

#### Scenario: The report says which reading printed the count

- **WHEN** a report quotes how many tools a session called, or how many readings of planning files its shell still did
- **THEN** the report names the reading that printed the figure, and the count read off the names on the calls and the
  count read out of the wrapper scripts stay apart rather than becoming one number
- **AND** the named reading gives that figure back when the next review runs it, and the other reading is allowed to
  answer zero for the same transcript only if it says, beside the zero, that this mode hides the tools


### Requirement: The text a tool costs is bounded where it is actually paid

The machine SHALL bound the text of the tools it registers on the surface a session actually pays for: a tool
that is deferred and loaded on demand is measured and bounded as deferred text, and the figure before any trim
is recorded with the date it was measured and the reading that produced it, so a later run can tell a shrink from
a drift.

#### Scenario: A deferred tool grows back

- **WHEN** a row adds prose to a tool that pi does not declare to the model
- **THEN** the surface test fails naming the deferred total, the bound it is over, and the reading that printed
  both

#### Scenario: A trimmed tool says what it cost before

- **WHEN** a change lowers the text a tool carries
- **THEN** the recorded figure names the number before the trim, the number after it, the day each was read, and
  the part of the tool - description, parameter descriptions, guidelines, snippet - that lost the characters


### Requirement: The extensions whose tools are counted come from what the installers recorded

The extensions whose tools count SHALL be the units named by the destinations recorded in the installers' own record
files - a record file is never itself a unit, and a recorded destination that is not code is never an extension unit.

#### Scenario: The standing units are read from what the installers recorded

- **WHEN** the composition needs to know which extensions of this repository stand installed on the machine
- **THEN** it reads the recorded destination paths inside the installers' record files and counts the directory of each
  code destination, and a record file or a markdown destination names no unit

#### Scenario: A record that cannot be read leaves the composing unit counted

- **WHEN** no record file is readable on a machine running this repository's extension without an install
- **THEN** the tools of the extension that composes the message are still counted, and the composition is handed to the
  run


### Requirement: A standing reading finds the agent home the machine reports

A standing reading of a run's records SHALL take the agent home from the machine it runs on - a name the operator
can set, otherwise the agent home under the current user's home directory - and SHALL NOT carry a particular
person's home directory in its source. Where that home holds no records, the reading SHALL refuse and name the
path it looked for and what it found there.

#### Scenario: A reading answers another machine's records

- **WHEN** a session reading is run with the agent home set to a directory holding a record
- **THEN** it answers about that record, and names the path it read

#### Scenario: An empty home is named, not invented

- **WHEN** the agent home the reading resolves holds no session records
- **THEN** the reading refuses, naming the path it looked for and what stood there, and no default path belonging to someone else is tried


### Requirement: The installed package carries the measures its measure tool runs

The installer of this repository SHALL ship into the package it writes every measure script its measure tool can run, together with every file under the measure directory those scripts start, so that a process loading the installed package answers the same readings as a run standing in the checkout. A test file beside a measure script SHALL NOT be shipped.

#### Scenario: A measure is asked for on a machine that holds no checkout

- **WHEN** a pi process that loaded the installed package asks the measure tool for a measure this repository keeps
- **THEN** the tool runs the copy installed in that package and answers with the reading that copy printed, and the installed package is the only ground it read from

#### Scenario: The install record names each measure file it shipped

- **WHEN** the installer finishes over a scratch agent directory
- **THEN** every measure script and every file those scripts start is named in the install record with the source path it came from, and the installer's own check answers installed for each of them

#### Scenario: A test standing beside a measure is not shipped

- **WHEN** the measure directory holds a file named as one of this repository's measure tests
- **THEN** the installer ships no copy of it and the install record names no such file


### Requirement: The measure tool names the measure directory it read

The measure tool SHALL name, in every answer it gives, the measure directory it ran from, and when the measure it was asked for does not stand in that directory it SHALL answer with its own refusal naming that directory rather than reporting another program's failure in place of its own answer.

#### Scenario: No measure directory stands where the tool looked

- **WHEN** the tool is asked for a measure and the measure directory it was built with does not exist
- **THEN** the answer is a refusal naming that directory and saying it holds no measures, and no program was started

#### Scenario: The measure is not among the ones the directory holds

- **WHEN** the measure directory holds measures and the name asked for is not among them
- **THEN** the refusal names the directory it looked in and lists the measures that directory holds

#### Scenario: A reading from an installed copy is not mistaken for one from the checkout

- **WHEN** a measure answers through the tool
- **THEN** the answer carries the directory the measure script ran from beside the reading it printed

## ADDED Requirements
### Requirement: A claim about the machine is carried by a test result or a read-back

Every finding a review or a report states about this machine SHALL be carried by something the repository can re-run: a named test with its result, a file read back after the write, or a document with its address. A finding nothing can re-run is stated as a reading of the shape of the code and named as such.

#### Scenario: A finding with nothing behind it is named as inferred

- **WHEN** a report states that a tool behaves one way and names no test, no read-back and no document
- **THEN** the report marks the finding as read off the code rather than carried by a re-runnable check

#### Scenario: A carried finding names what re-runs it

- **WHEN** a report states a finding it can back
- **THEN** the finding names the test with its result, or the file read back, or the document with its address
