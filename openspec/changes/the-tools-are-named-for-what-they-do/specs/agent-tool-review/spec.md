# agent-tool-review delta

## REMOVED Requirements

### Requirement: The instrument counts door calls and the shell readings they replace

When the claim is about what a session spent, the note SHALL name the transcript it was read from and the window it was
read with, and the machine SHALL carry the instrument that reads a session transcript and counts the door calls and the
shell readings they were to replace as two numbers, per window and for the whole session.

#### Scenario: A cost claim is read again from a later session

- **WHEN** a later review wants to know whether the doors it added took the shell readings down
- **THEN** it runs the instrument over the newest transcript, and the answer prints the door calls and the shell
  readings of planning files as two numbers for the window asked and for the session, beside the counts the earlier
  note recorded

#### Scenario: A sighting quoted from the record it came from

- **WHEN** a report quotes the calls that surrounded one numbered call of a transcript, and a later review wants
  that quote re-taken
- **THEN** the instrument prints those calls from the same walk it already makes, given the call number, and no
  second script is needed
- **AND** the figure or quotation in the report is re-taken by that one command

Reason: its name, or the name of one of its scenarios, called a tool a door. The requirement stands under a name that says what it is about.

### Requirement: A door count names the reading that printed it

A door count quoted in a report SHALL name the reading that printed it, and the count taken from the names on the calls
SHALL NOT be merged with the count read out of the wrapper scripts: the same transcript can answer zero to one and
hundreds to the other, so a bare door count names neither reading and cannot be re-taken by the command a later review
would run.

#### Scenario: The report says which reading printed the count

- **WHEN** a report quotes how many doors a session called, or how many readings of planning files its shell still did
- **THEN** the report names the reading that printed the figure, and the count read off the names on the calls and the
  count read out of the wrapper scripts stay apart rather than becoming one number
- **AND** the named reading gives that figure back when the next review runs it, and the other reading is allowed to
  answer zero for the same transcript only if it says, beside the zero, that this mode hides the doors

Reason: its name, or the name of one of its scenarios, called a tool a door. The requirement stands under a name that says what it is about.

### Requirement: The surface door answers the installed machine in one call

The same door SHALL answer the installed machine itself in one call: what the harness lists as the packages of the
machine, what this repository's own check says about its installed files, and what a session started after that install
registers, with its counts.

#### Scenario: The installed machine is answered in one call

- **WHEN** a session asks the surface door what the installed surface of this machine is after an install
- **THEN** one answer carries the package listing, this repository's check line and the counts a session started
  after the install registers, and each line names where it was read

Reason: its name, or the name of one of its scenarios, called a tool a door. The requirement stands under a name that says what it is about.

### Requirement: The text a door costs is bounded where it is actually paid

The machine SHALL bound the text of the doors it registers on the surface a session actually pays for: a door
that is deferred and loaded on demand is measured and bounded as deferred text, and the figure before any trim
is recorded with the date it was measured and the reading that produced it, so a later run can tell a shrink from
a drift.

#### Scenario: A deferred door grows back

- **WHEN** a row adds prose to a door that pi does not declare to the model
- **THEN** the surface test fails naming the deferred total, the bound it is over, and the reading that printed
  both

#### Scenario: A trimmed door says what it cost before

- **WHEN** a change lowers the text a door carries
- **THEN** the recorded figure names the number before the trim, the number after it, the day each was read, and
  the part of the door - description, parameter descriptions, guidelines, snippet - that lost the characters

Reason: its name, or the name of one of its scenarios, called a tool a door. The requirement stands under a name that says what it is about.

### Requirement: Prose that prevents what no code can detect stays in the door's text

A rule that prevents something no code can detect SHALL stay in the door's own text, where the run reads it, rather than
become a machine-written refusal.

#### Scenario: A rule no code can see is left in prose

- **WHEN** a guideline prevents a mistake the door cannot notice
- **THEN** the sentence stays in the door's text

Reason: its name, or the name of one of its scenarios, called a tool a door. The requirement stands under a name that says what it is about.

### Requirement: The mode message names what a ready-made tool replaces in the shell

The system SHALL carry, in the message that tells a script-only session its tool mode, a catalog of the ready-made tools the process reports, with one line for each kind of work those tools answer and a tag on every line naming the shell work it replaces. The catalog SHALL cover every ready-made tool the process reports, whether or not the harness declares it to the model, and the machine SHALL refuse a ready-made tool that has no line and no tag, naming that tool.

#### Scenario: A script-only run begins where tools are reported

- **WHEN** a session in the script-only tool mode begins a run and the process reports ready-made tools,
  whether or not the harness declares them to the model
- **THEN** the message names those tools grouped by the work they answer, and each group says in its tag
  which work in the shell it takes over

#### Scenario: A declared door the script tool keeps inside its own description is named like the rest

- **WHEN** a ready-made tool of another extension is registered and active, and the script-only mode keeps
  its declaration inside the script tool's own description instead of showing it as a tool of its own
- **THEN** the catalog names that tool with the work it answers and the shell work it takes over, on the
  same footing as a tool the harness hides from the model

#### Scenario: A tool arrives with no line in the catalog

- **WHEN** a tool is registered in the machine's extension and the catalog built for a script-only session
  carries no line for it
- **THEN** the check over the message fails, naming that tool, and the tool stays out of the session until
  the line and its tag are written

#### Scenario: The run expects a tool this process does not report

- **WHEN** the message is composed for a process that reports no such tool, whatever the run has seen of
  that name elsewhere
- **THEN** the message does not name the tool, and the refusal a script gets for calling it says what the
  process does offer instead

Reason: its name, or the name of one of its scenarios, called a tool a door. The requirement stands under a name that says what it is about.

### Requirement: One extension composes the surface a run is told about

The repository SHALL carry one extension that composes what every session of the machine is told about its own tool
surface: the mode the harness runs in, the doors this repository installs that a script can reach, and the shell work
each of them takes over. That composition SHALL count the doors this repository installs wherever they are registered,
and the wording of a door's description SHALL remain this layer's to rewrite wherever that wording stands.

#### Scenario: A door registered by another extension of this repository

- **WHEN** a door this repository installs is registered by an extension other than the one that composes the message,
  and the session runs wrapper-only
- **THEN** that door is counted among the doors of this repository and carries a line naming the work it takes over

#### Scenario: The composition sees only its own directory

- **WHEN** the composed message counts only the doors of the extension that composes it, while another extension of
  this repository registers doors the session can reach
- **THEN** the check over the message fails, naming the doors of this repository it left out

Reason: its name, or the name of one of its scenarios, called a tool a door. The requirement stands under a name that says what it is about.

### Requirement: The extensions whose doors are counted come from what the installers recorded

The extensions whose doors count SHALL be the units named by the destinations recorded in the installers' own record
files - a record file is never itself a unit, and a recorded destination that is not code is never an extension unit.

#### Scenario: The standing units are read from what the installers recorded

- **WHEN** the composition needs to know which extensions of this repository stand installed on the machine
- **THEN** it reads the recorded destination paths inside the installers' record files and counts the directory of each
  code destination, and a record file or a markdown destination names no unit

#### Scenario: A record that cannot be read leaves the composing unit counted

- **WHEN** no record file is readable on a machine running this repository's extension without an install
- **THEN** the doors of the extension that composes the message are still counted, and the composition is handed to the
  run

Reason: its name, or the name of one of its scenarios, called a tool a door. The requirement stands under a name that says what it is about.

### Requirement: A pointer names only doors the session's own surface carries

Every door a machine-written pointer names to a run SHALL be a door this process reports as registered or declared in
that session, and every door the mode message's catalog names SHALL be named with the arguments a script writes for
it. A pointer that sends a run to a door shaped for a different question costs that run a call it cannot pass.

#### Scenario: A question asked by name is pointed at the door that reads names

- **WHEN** a guard answers a search whose pattern is one name
- **THEN** the statement beside the call names the door that reads names, with the arguments a script writes for it,
  and not the door shaped for a text pattern

#### Scenario: A door the process does not report is not named

- **WHEN** the process reports neither reading door and a guard answers a search over source files
- **THEN** the statement beside the call names no door and says where the run can read what this process does carry

#### Scenario: A catalog door with no shape written for it

- **WHEN** the catalog of the mode message names a tool whose arguments no line states
- **THEN** the check over the catalog fails, naming the tool and the work its line was meant to answer

Reason: its name, or the name of one of its scenarios, called a tool a door. The requirement stands under a name that says what it is about.

## ADDED Requirements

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

### Requirement: The surface tool answers the installed machine in one call

The same tool SHALL answer the installed machine itself in one call: what the harness lists as the packages of the
machine, what this repository's own check says about its installed files, and what a session started after that install
registers, with its counts.

#### Scenario: The installed machine is answered in one call

- **WHEN** a session asks the surface tool what the installed surface of this machine is after an install
- **THEN** one answer carries the package listing, this repository's check line and the counts a session started
  after the install registers, and each line names where it was read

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

### Requirement: Prose that prevents what no code can detect stays in the tool's text

A rule that prevents something no code can detect SHALL stay in the tool's own text, where the run reads it, rather than
become a machine-written refusal.

#### Scenario: A rule no code can see is left in prose

- **WHEN** a guideline prevents a mistake the tool cannot notice
- **THEN** the sentence stays in the tool's text

### Requirement: The run-start message names what a ready-made tool replaces in the shell

The system SHALL carry, in the message that tells a script-only session its tool mode, a catalog of the ready-made tools the process reports, with one line for each kind of work those tools answer and a tag on every line naming the shell work it replaces. The catalog SHALL cover every ready-made tool the process reports, whether or not the harness declares it to the model, and the machine SHALL refuse a ready-made tool that has no line and no tag, naming that tool.

#### Scenario: A script-only run begins where tools are reported

- **WHEN** a session in the script-only tool mode begins a run and the process reports ready-made tools,
  whether or not the harness declares them to the model
- **THEN** the message names those tools grouped by the work they answer, and each group says in its tag
  which work in the shell it takes over

#### Scenario: A declared tool the script tool keeps inside its own description is named like the rest

- **WHEN** a ready-made tool of another extension is registered and active, and the script-only mode keeps
  its declaration inside the script tool's own description instead of showing it as a tool of its own
- **THEN** the catalog names that tool with the work it answers and the shell work it takes over, on the
  same footing as a tool the harness hides from the model

#### Scenario: A tool arrives with no line in the catalog

- **WHEN** a tool is registered in the machine's extension and the catalog built for a script-only session
  carries no line for it
- **THEN** the check over the message fails, naming that tool, and the tool stays out of the session until
  the line and its tag are written

#### Scenario: The run expects a tool this process does not report

- **WHEN** the message is composed for a process that reports no such tool, whatever the run has seen of
  that name elsewhere
- **THEN** the message does not name the tool, and the refusal a script gets for calling it says what the
  process does offer instead

### Requirement: One extension composes the tool text a run is told about

The repository SHALL carry one extension that composes what every session of the machine is told about its own tool
surface: the mode the harness runs in, the tools this repository installs that a script can reach, and the shell work
each of them takes over. That composition SHALL count the tools this repository installs wherever they are registered,
and the wording of a tool's description SHALL remain this layer's to rewrite wherever that wording stands.

#### Scenario: A tool registered by another extension of this repository

- **WHEN** a tool this repository installs is registered by an extension other than the one that composes the message,
  and the session runs wrapper-only
- **THEN** that tool is counted among the tools of this repository and carries a line naming the work it takes over

#### Scenario: The composition sees only its own directory

- **WHEN** the composed message counts only the tools of the extension that composes it, while another extension of
  this repository registers tools the session can reach
- **THEN** the check over the message fails, naming the tools of this repository it left out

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

### Requirement: A pointer names only tools the session's own surface carries

Every tool a machine-written pointer names to a run SHALL be a tool this process reports as registered or declared in
that session, and every tool the mode message's catalog names SHALL be named with the arguments a script writes for
it. A pointer that sends a run to a tool shaped for a different question costs that run a call it cannot pass.

#### Scenario: A question asked by name is pointed at the tool that reads names

- **WHEN** a guard answers a search whose pattern is one name
- **THEN** the statement beside the call names the tool that reads names, with the arguments a script writes for it,
  and not the tool shaped for a text pattern

#### Scenario: A tool the process does not report is not named

- **WHEN** the process reports neither reading tool and a guard answers a search over source files
- **THEN** the statement beside the call names no tool and says where the run can read what this process does carry

#### Scenario: A catalog tool with no shape written for it

- **WHEN** the catalog of the mode message names a tool whose arguments no line states
- **THEN** the check over the catalog fails, naming the tool and the work its line was meant to answer

## MODIFIED Requirements

### Requirement: The instrument answers the reach question for every tool of the machine

The instrument SHALL answer the reach question across the sessions of a window - for each tool of the machine: was it
registered, was it declared to the model, was it called - and SHALL treat a session of the harness started from inside
another session as a session of its own, naming the call that started it, rather than as one shell call.

#### Scenario: The reach question is re-measured, not remembered

- **WHEN** a review asks whether the tools kept out of the model's sight cost a session anything
- **THEN** the instrument answers, over the sessions of the window it is given, with the three counts per tool -
  registered, declared, called - and lists the nested harness sessions separately from the shell calls that
  started them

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

### Requirement: A warning the code can detect is moved into a statement beside the call

When a tool's text warns the model away from a call the code can detect, the machine SHALL move that warning into a
machine-written statement the run is given beside the call.

#### Scenario: A moved warning is still teachable

- **WHEN** a guideline sentence is removed from a tool
- **THEN** a test makes the call that sentence warned against and quotes the statement the call now receives

### Requirement: A redirect travels with the result and holds no call back

A warning that redirects the run to another tool - a question a ready-made tool answers more directly - SHALL NOT hold
the call back: the call runs, and the statement carrying the exact call to make instead travels with its result.

#### Scenario: A redirect does not hold the call back

- **WHEN** a run asks in the shell a question a registered tool answers, or searches source text by a name a reading
  tool answers
- **THEN** the call runs, its result carries the exact call to make instead, and the shell stays available without a
  repeat of the command

#### Scenario: A chained shell line is not stopped by a pointer

- **WHEN** a covered question stands chained to other commands in one shell line
- **THEN** the line runs whole and the pointer travels with the result, so no command is lost with the question

### Requirement: An extension that answers without the bridge ships from its own repository

An extension whose tools answer without the bridge SHALL reach the machine from a repository of its own through the
harness's own package command, and this installer SHALL NOT write it.

#### Scenario: A unit that answers without the bridge

- **WHEN** an extension this repository no longer needs for the bridge answers its tools from a repository of its own
- **THEN** it is installed by the harness's own package command, and this installer writes no copy of it

### Requirement: The machine reading of the agent surface is asked away from any project

The reading that asks a harness what a fresh session registers SHALL be started by the tool in a scratch
directory, never in a project directory, under a timeout the tool owns, and the caller SHALL NOT be able to
choose either. The answer SHALL name the directory it was started in. A reading the tool could not take SHALL
be named with the command it asked and what came back, and SHALL NOT arrive as an empty answer.

#### Scenario: A measurement does not become work on the project

- **WHEN** a session in this repository asks for the machine reading of its own surface
- **THEN** the fresh harness it asked for was started in a scratch directory, the answer names that directory,
  and no turn of that fresh session ran against this repository's checklist

#### Scenario: A reading that failed is a named failure

- **WHEN** the harness the tool asked for is not on the machine, or answers nothing inside the timeout
- **THEN** the answer names the command it asked, what it got back, and says nothing was read, and it prints no
  number it did not read

### Requirement: A unit that answers without the bridge lives in a repository of its own

An extension that answers questions no part of the bridge owns SHALL live in a repository of its own, carrying its
own installer, its own tests, its own OpenSpec root and its own package manifest, and SHALL be installed by the
harness's own package command. The bridge's repository SHALL ship only the extension whose tools are the bridge's.

#### Scenario: A session in a project that holds no bridge

- **WHEN** a session runs in a project that carries none of the bridge's code
- **THEN** the tools of the unit installed apart answer there, and its code and tests name nothing of the bridge

#### Scenario: The bridge repository stops shipping the unit

- **WHEN** the bridge's checkout no longer declares the unit and its installer runs over that machine
- **THEN** the unit is left standing where its own install put it, named as not this installer's, and the bridge's checkout holds no copy of it

#### Scenario: The listing names every unit a session reaches

- **WHEN** the harness is asked which packages the machine declares
- **THEN** each extension unit whose tools a session of this machine can reach is named there, with the source it was installed from
