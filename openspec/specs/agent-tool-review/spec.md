# agent-tool-review Specification

## Purpose
Keeps the standards by which a tool the repository adds to an agent's own session is written and reviewed present in the machine rather than in one conversation, so a later review works from the earlier one's record instead of arguing it again. It covers what such a tool must state about itself, what carries a claim about it, and how the installed copy of an extension is checked against the repository that builds it.

## Requirements

### Requirement: The machine carries the checklist for its own tools

The system SHALL install, machine-wide and for every project a session runs in, the checklist a review of the tools a
repository adds to an agent's own session works through. The checklist SHALL be found by the moment it applies - a tool
added, a tool changed, a review written - and SHALL NOT be a standing rule repeated into every request. The same
review SHALL also be run standing, on this machine's own session records, without the reader asking for it.

#### Scenario: The checklist is complete enough to review against

- **WHEN** the checklist is opened to review or to write such a tool
- **THEN** it covers naming the call the tool replaces, the shape of a workflow over an API passthrough, names that
  do not clash across the machine, signal over plumbing, bounded answers with honest counts, refusals that teach,
  where the agent's authority boundary belongs, and what a description must say about its own actions

#### Scenario: A tool is added

- **WHEN** a session adds or changes a tool it intends the agent to call
- **THEN** the checklist is available to that session under the machine's own skills, with no path of this
  repository in it

#### Scenario: A review of the tool surface is written

- **WHEN** the reader asks what to improve about the agent's tools, a review of them is being written, or the standing
  reading of the machine's own records finds a mistake that repeats
- **THEN** the review works through the checklist and names the number each of its claims rests on

#### Scenario: The standing review stops at the proposal

- **WHEN** the standing reading of the machine's own session records finds a mistake that repeats and no change
  guards it
- **THEN** the change that mistake deserves is stated with its count and the reading that counted it, and no code is
  written, no rules text is edited, and no change is closed or archived

### Requirement: The checklist reaches the text of a tool as well as its shape

The checklist SHALL reach the text of a tool as well as its shape: the four parts a description owes, and the source of
any standard in it that this project did not measure itself.

#### Scenario: A description is checked as text

- **WHEN** the checklist is worked through the description of one tool
- **THEN** it asks for four things in that text: what the tool answers, the call it stands in for, which argument
  each action reads with what it answers, and what the tool does not answer and where that belongs instead

#### Scenario: A standard comes from outside this project

- **WHEN** the checklist or a review states a standard this project did not measure itself
- **THEN** it names where the standard came from and when it was read, beside the number this project measured

#### Scenario: The apparatus that used to route the agent is gone

- **WHEN** a standing routing table or measuring apparatus is withdrawn from the machine
- **THEN** what it knew moves into the descriptions of the tools it steered, and no smaller table takes its place

### Requirement: A check that answered by showing an absence is not a wasted move

A check written to show that something is absent SHALL be reported as a check that answered, when the absence is the
answer asked for, and SHALL NOT be counted among the wasted moves.

#### Scenario: An absence that is the wanted answer

- **WHEN** a command in the session exists to show that a pattern occurs zero times, and it exits nonzero for
  exactly that reason
- **THEN** the instrument reports it as a check that answered, naming the count it returned
- **AND** the wasted-move count does not grow by it

### Requirement: Text meant for another program travels as its own value

A measurement or a tool call that carries a longer text - an evidence note, a commit message, a line quoted from a log -
SHALL pass that text as a value of its own, and SHALL NOT fold it into the source of the script that carries it, where
the script's quoting can end it early.

#### Scenario: The text is longer than the script that carries it

- **WHEN** a note or a quoted line is given to a script as part of the script's own source
- **THEN** the call is refused or the text is corrupted, and this is measured rather than assumed
- **AND** the same text passed as one value of its own reaches the program unchanged

### Requirement: Text carrying an unresolved marker is refused before the file is written

Text that would reach a file still carrying an unresolved substitution marker SHALL be refused before the file is
written, and the refusal SHALL name the marker and where it stands in the text; the same text sent again, with the
marker replaced by the value it was meant to carry, runs, with one journal line for the event.

#### Scenario: A marker reaches for a file

- **WHEN** a write or an edit carries text with an unresolved substitution marker in it
- **THEN** the first attempt is refused, naming the marker and the place it stands in the text
- **AND** the file is left unwritten, and the repeated call writes it with one journal line for the event

### Requirement: The installed surface names the repository it comes from

An answer reachable from any project on the machine SHALL name the repository that is the source of the agent-side files
this repository installs machine-wide, and the map from each installed file to its source. Where that checkout is absent
from the machine, the answer SHALL say so plainly and SHALL NOT invent a path.

#### Scenario: A session in another project finds the source without a hunt

- **WHEN** a session running in a project that is not this repository asks where the tool surface it is using comes
  from
- **THEN** one answer names the source repository and the installed-file to source map, and no filesystem search
  was needed to get there

#### Scenario: Absent checkout is an honest answer

- **WHEN** the machine carries the installed files but not the repository they came from
- **THEN** the answer names the installed paths and says the source is absent from this machine

#### Scenario: A defect found elsewhere reaches its source

- **WHEN** a session in another project finds a defect in the installed surface and records the finding in its own
  work
- **THEN** the answer it got names the source repository, so the finding can be carried there instead of dying in
  the other project's checklist

### Requirement: The surface answer names the harness installation it read

The same answer SHALL name where the harness that runs the session is installed, so that a session reading that
program's own code reaches it without writing the path from memory, and SHALL NOT name a harness path it has not read.

#### Scenario: The program running the session is named, not guessed

- **WHEN** a session asks the surface answer where the harness that runs it is installed
- **THEN** one line names that installation path as read from the machine, and the session can read code there
  without a search or a remembered path

### Requirement: A cited failure is reproducible when the row closes

Evidence written under a closed task row that cites a failing run - a test that went red, a count printed - SHALL
name the reading that reproduces that failure at the moment the row closes. Where the subject of that test is
already in the working tree, the reading SHALL be taken against the commit the change starts from, and the note
SHALL say which commit and which file were run. A failure quoted from memory is not evidence, and the row stays
open until the reading is taken.

#### Scenario: The implementation is already in the tree

- **WHEN** a row would close on the words of a red test whose subject the working tree already holds
- **THEN** the evidence names the reading that printed those words now - the previous commit, the file run - and
  the row closes only after that reading exists

#### Scenario: The red is quoted live

- **WHEN** the failing run was watched in the same working tree the change edits
- **THEN** the evidence quotes that run and names the command, with no reproduction asked for

#### Scenario: A reproduction disagrees with the remembered red

- **WHEN** the reproduction prints a different failure from the one the row remembered
- **THEN** the note quotes what was printed, says what was expected, and the row is not closed on the remembered
  words

### Requirement: A check that reads the project's own work files survives the work finishing

A check that reads the project's own work files - a task checklist, a work record - SHALL ask about the shape of those
files, not about the state of the work in them, and SHALL NOT fail because the work it reads has finished. Where nothing
is left open, the check SHALL read the finished artifact whole, or say the work is finished and pass.

#### Scenario: The last row closed today

- **WHEN** such a check runs on the day its own change reached every row closed
- **THEN** it answers from the finished checklist's rows, or states that the work is finished and passes
- **AND** no test fails for want of open work

#### Scenario: A wrong path is not mistaken for finished work

- **WHEN** the check finds no work file at all where it looks
- **THEN** it fails, naming the directory it read
- **AND** finished work and a wrong path are told apart

### Requirement: A change with a proposal and no rows is read as queued

A change that carries a written proposal and no rows at all SHALL be read as a queued item and named as such, not as a
failure, while a change that carries neither a proposal nor a checklist SHALL still fail by name.

#### Scenario: A queued item is read as queued

- **WHEN** the check meets a change directory holding a proposal and no task rows
- **THEN** the answer names that change as a backlog item and its exit does not call it a failure
- **AND** a directory holding neither a proposal nor a checklist is still named as a failure

### Requirement: A fixture for a shape of text is quoted from where it was seen

A test that pins a detector of text shapes - a prose tell, a class of calls, a pattern over documents - SHALL take
its failing fixture from the document or record where the shape was seen, so the red run can be checked against a
real sighting. A fixture invented from memory that passes against the un-fixed instrument is a vacuous fixture and
SHALL be replaced by the quoted one before the row that adds it closes.

#### Scenario: the invented fixture goes green too early

- **WHEN** a fixture written from memory passes against the instrument as it stands, before any code of the row is
  written
- **THEN** the row stays open, and the fixture copied out of the measured document - which goes red for the reason
  the row names - replaces it
- **AND** the replaced fixture and the document it came from are named in the row's evidence

#### Scenario: the red run is quoted as evidence

- **WHEN** the row's evidence quotes the failing test
- **THEN** it names the document the fixture was copied from, so a later reader can open that document and see the
  shape the test now pins

### Requirement: The standing machine rules arrive from the extension that runs the session

The system SHALL compose the standing machine rules inside the extension every pi process of the machine loads, and
SHALL deliver them to a session as a named part of the prompt the harness can diff and replace. The rules SHALL NOT
depend on a file some installer copied into the machine beforehand.

#### Scenario: A session starts with no rules file installed

- **WHEN** a pi process of this machine starts a run in a machine state where no rules file exists at the agent
  directory
- **THEN** the session is still shown the standing machine rules, as the same named prompt section the extension
  writes, and the harness reports that section among the parts of its prompt

#### Scenario: The standing text changes between two runs

- **WHEN** a session already running is handed a standing text that differs from the one it has
- **THEN** the harness patches only that part of the prompt rather than replaying the whole prompt to the model

### Requirement: The installer writes no rules file into the agent directory

The installer of this repository SHALL NOT copy or own a rules file at the agent directory, and its check SHALL NOT
report one. A file at that path belongs to whoever put it there.

#### Scenario: A reader keeps his own rules file

- **WHEN** a file named AGENTS.md sits at the agent directory and this repository's installer runs over it
- **THEN** the installer neither reads it, reports it, nor rewrites it

#### Scenario: The machine used to have the installed copy

- **WHEN** the installed copy is removed from a machine that had it
- **THEN** the installer's check answers that nothing is missing, and a pi process started afterwards still reads the
  standing rules from the extension

### Requirement: The machine rules name the way to a tool, not the tools of one repository

The system SHALL carry, in the machine-wide rules text every session of this machine reads, one named way to reach a
tool that is registered on the machine and not declared to the session, and SHALL NOT list such tools by the names
one repository gave them. The rules SHALL state that a session is to ask that way for tools before it does through
a shell work that a registered tool already answers.

#### Scenario: A registered tool is hidden from the model

- **WHEN** a tool registered on this machine is not declared to a session
- **THEN** the standing rules text names the call that finds it, and no name of that tool appears in that text

#### Scenario: A session is about to rebuild a tool in a shell

- **WHEN** the standing rules text is read by a session about to run a shell command answering something a
  registered tool answers
- **THEN** the rules tell it to ask for tools first, and name that asking as the step before the shell rather than
  an alternative to it

#### Scenario: A list of names is withdrawn from the standing text

- **WHEN** the rules stop naming the tools of one repository
- **THEN** the figures saying what each hidden tool costs or saves every request stay in the standing text or in
  the change that withdrew the list, so the withdrawal reads as a measured trim and not as a lost fact

### Requirement: A session is told which tool mode it runs in

The system SHALL tell a session whose harness runs every tool call through a script what that mode is, at the start of
a run, and SHALL name in the same message the tools the repository registers that the model is not shown, the way a
script calls them, and the counts the process reports for its own surface, and SHALL name there that the helpers that
find a tool belong to the script itself and are not reached as calls of the tools. A session in another mode SHALL NOT
be handed that message.

#### Scenario: A codemode-only run begins

- **WHEN** a session whose harness reports the script-only tool mode begins a run
- **THEN** the session is handed a message naming that mode, naming the registered tools of this repository that the
  model is not shown, and stating as three numbers how many tools that repository registers, how many are declared to
  the model and how many are hidden

#### Scenario: A run begins in another mode

- **WHEN** a session whose harness does not report the script-only tool mode begins a run
- **THEN** no mode message is handed to it, and the tools of that repository keep the reach their own definitions
  declare

#### Scenario: The message names the script's own helpers

- **WHEN** the message a script-only run is handed lists the ways a script finds a tool
- **THEN** that list says the helpers belong to the script, and names the shape a run must not write, so a call
  aimed at them as a tool is not repeated

### Requirement: A script-only session is not declared a model-side finding call

The system SHALL keep the model-side tool-finding call out of the tools declared to a session whose harness runs every
tool call through a script, and the standing rules text SHALL name the finding call that lives inside the script as
the way to a tool the session was not shown.

#### Scenario: The model-side finding call is declared to a script-only session

- **WHEN** a session in the script-only tool mode has the model-side finding call among its declared tools
- **THEN** the extension removes it from the declared set, and every tool that repository registers stays registered
  and callable from a script

#### Scenario: A session looks for the way in the standing text

- **WHEN** a session reads the machine rules for the way to a tool it was not shown
- **THEN** the rules name the finding call that answers from inside a script, and name asking it as the step before a
  shell does the same work by hand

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

### Requirement: A requirement the same call can satisfy stays a refusal

A warning that states a requirement the very same call can satisfy - the evidence a closed row carries, a text that still holds a leftover substitution marker - SHALL stay a refusal whose text names what was wrong, what was wanted, and the exact call to send instead, and it SHALL be given every time the same call is brought. Passing a refusal by repeating the call unchanged is not an answer the machine may rely on.

#### Scenario: A requirement the call can carry is refused every time it is brought

- **WHEN** a checklist row is ticked by hand with no evidence under it, and the same call is sent again unchanged
- **THEN** the second call is refused with the same text naming the row, the evidence it lacks and the closer, and no tick without evidence runs

### Requirement: An archive refuses while a named capability has no delta

The system SHALL refuse to archive a change whose proposal names a capability under New, Modified or Removed
Capabilities while that change holds no delta file for it, and the refusal SHALL name each such capability, the delta
path expected inside the change directory, and the tool action that writes it.

#### Scenario: A promised capability has no delta

- **WHEN** a change names agent-tool-review under Modified Capabilities and the change directory holds no
  specs/agent-tool-review/spec.md
- **THEN** the archive is refused before any command is built, the refusal names the capability and the path it looked
  for, and nothing is moved

#### Scenario: Promise and delta agree

- **WHEN** a change names a capability and holds a delta for it
- **THEN** the archive runs with the same arguments it ran with before the refusal existed, and the answer says the
  change moved

### Requirement: A capability the proposal never named is not checked

A capability the proposal never names SHALL NOT be checked, and a change whose deltas agree with its promises SHALL
archive exactly as before, in the same argv it used before the refusal existed. A delta that no capability line names
SHALL NOT be refused: the answer SHALL name it as a spec change the proposal did not promise.

#### Scenario: A delta arrives that the proposal never promised

- **WHEN** a change holds a spec delta for a capability no capability line in its proposal names
- **THEN** the archive still runs, and the answer names that capability as a spec change the proposal did not promise

#### Scenario: A capability line promises nothing at all

- **WHEN** a proposal carries a bullet under those headings that names no kebab-case capability, saying for instance
  that behaviour is unchanged
- **THEN** the reading treats it as no promise, the archive runs, and the audit of archived changes does not report
  that change

### Requirement: Every agent extension this repository ships is installed as its own unit

The installer of this repository SHALL treat each extension it ships as its own unit: its own directory inside the
package it installs, its own entry point, its own module files, and its own lines in the record it leaves beside what it
wrote. Its check SHALL answer per that unit.

#### Scenario: Two extensions installed by one run

- **WHEN** the installer installs the extension of the run's own work and the extension of the bridge in one run
- **THEN** each lands in its own directory with its own entry point inside the package the installer writes, and the
  check answers a line for each file of each of them

### Requirement: An extension directory the installer wrote and no longer declares is retired

An extension directory this repository installed and no longer declares SHALL be removed by that installer; a directory
it did not install SHALL be left where it stands and named.

#### Scenario: An extension the repository stopped shipping

- **WHEN** the installer runs over a machine that carries an extension directory this repository installed in an
  earlier run and no longer declares
- **THEN** that directory is removed, the record loses its lines, and the check of a later run answers that nothing is
  missing

#### Scenario: A directory the installer did not write

- **WHEN** the same installer meets an extension directory at the same place whose bytes are not the ones it wrote
- **THEN** nothing is removed, and the answer names the directory and says it is not this installer's

### Requirement: An extension that answers without the bridge ships from its own repository

An extension whose tools answer without the bridge SHALL reach the machine from a repository of its own through the
harness's own package command, and this installer SHALL NOT write it.

#### Scenario: A unit that answers without the bridge

- **WHEN** an extension this repository no longer needs for the bridge answers its tools from a repository of its own
- **THEN** it is installed by the harness's own package command, and this installer writes no copy of it

### Requirement: The installer declares the package it writes by asking the harness

The installer SHALL declare the package it writes in the machine's own package settings, by asking the harness that runs
sessions to install it, and a later run over the same machine SHALL NOT add a second declaration of the same package.

#### Scenario: A second install run declares it once

- **WHEN** the installer runs twice over the same machine without the package being removed between the runs
- **THEN** the machine's package settings hold one entry for that package

### Requirement: No unit the installer wrote is left where the harness discovers extensions

The harness's own package listing SHALL name that package, and no unit this installer wrote SHALL remain installed where
the harness discovers extensions by directory, so no unit loads twice.

#### Scenario: The machine's package listing names the surface

- **WHEN** the harness is asked which packages the machine declares after this installer has run
- **THEN** the answer names the package directory that holds both extension units, with the path it is declared at

#### Scenario: Nothing is installed in both places

- **WHEN** the installer finishes over a machine that carried the units in the harness's extension directory in an
  earlier install
- **THEN** that directory holds no unit this installer wrote, and each unit stands once inside the declared package

### Requirement: Every extension unit the machine runs under is named by that listing

Every extension unit a session of this machine runs under SHALL be named by the harness's package listing, whatever
repository it came from.

#### Scenario: A unit from another repository is named too

- **WHEN** a session of this machine runs under extension units installed by more than one repository
- **THEN** the harness's own listing names each unit the session stands under

### Requirement: The installer's check answers the declaration beside the files
The check this repository runs over its own installed surface SHALL answer, in its own line, whether the
package it writes is declared in the machine's package settings, beside the per-file lines it already
answers for each unit. A package the machine does not declare SHALL be reported as missing rather than
counted as installed.

#### Scenario: An undeclared package is a failure the check names
- **WHEN** the package directory stands on the machine but the machine's package settings do not declare it
- **THEN** the check answers a line naming that package as not declared, and its exit says the surface is not in place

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

### Requirement: A machine skill states its three parts

Every skill the repository installs for the machine MUST state three parts in natural language: when the skill applies, what following it consists of, and where it ends - the fact that makes the session stop following the skill and return to plain work. The repository checks this with its own test suite, and a skill missing one of the parts is a failed check, not a style note. No standing measure prints the parts: the machine runs no measure, and the test is the check.

#### Scenario: A skill with no end fails the standing check

- **WHEN** the repository's test suite runs over a skill whose front matter says when to load it and whose body never says where following it stops
- **THEN** the suite answers one fail naming the skill and the missing part, and the test exits non-zero

#### Scenario: Every shipped skill states its three parts

- **WHEN** the repository's test suite runs over the skills it ships and each states all three parts
- **THEN** the suite answers 0 fail and names no skill

### Requirement: The installed skill copy is the repository's copy

The standing surface check MUST report, for each machine skill, whether the installed copy equals the repository
source: same, differs, or not installed, naming both paths. Closing a difference means installing from the repository,
not editing the installed file. A copy the checkout no longer builds at all MUST be counted apart from one the machine
merely lacks, so the number a run could install from is not inflated by record lines no installer can satisfy.

#### Scenario: An installed skill edited in place

- **WHEN** a session writes to the machine's installed skill file without changing the repository's source of
  the same skill
- **THEN** the surface answer names that skill as differing from its source, with the two paths

#### Scenario: A skill the repository stopped building is not a skill the machine lacks

- **WHEN** an install record names a skill whose source this checkout no longer holds and whose installed copy is
  gone as well
- **THEN** the answer counts it apart from the skills whose source the checkout still holds, names it with the paths
  its record line carries, and says the count a run can install from excludes it

### Requirement: A file the installer generates is named as generated

The map from installed agent-side files to their sources SHALL name a destination the installer writes itself as
generated, and SHALL check such a line against the digest the installer recorded for those bytes instead of
against a file in the checkout. A generated line whose bytes still match that digest SHALL NOT be counted as a
difference, and one whose bytes no longer match SHALL be named as edited after install.

#### Scenario: The generated manifest is not a standing difference

- **WHEN** the map is asked on a machine whose install record carries a line marked generated for a file the
  installer wrote
- **THEN** the answer counts that line as generated and the difference count says nothing about it

#### Scenario: A generated file touched after install is named

- **WHEN** the bytes of a generated destination no longer match the digest its own record line carries
- **THEN** the answer names that line as edited after install and carries it in the counts under that name

#### Scenario: A record written before the marker exists says so

- **WHEN** a record line names no generated marker, whatever the installer that wrote it knew
- **THEN** the map compares that line as it has always compared one, and says the record carries no marker, so
  the installer's next run is what makes the line honest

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

### Requirement: Archived work that stopped on purpose is told from unfinished work

The check over a project's own work files SHALL tell archived work that the project stopped on purpose apart from
unfinished work: for an archived change whose rows are not all closed it SHALL read what that change says about its
own open rows and answer with the state, the statement it read and the hand that stopped the work. An archived change
that leaves rows open and says nothing SHALL still be named as a failure.

#### Scenario: a cancelled direction is history, not damage

- **WHEN** an archived change leaves rows open and carries a statement naming what stopped them, whose hand stopped them and the commit that records it
- **THEN** the answer names that change as work stopped on purpose, quotes the statement it read, and its exit does not count it as a failure

#### Scenario: a withdrawn name is read as the name it is

- **WHEN** an archived change's directory name carries the withdrawal the machine marks, without a statement file
- **THEN** the answer names it as withdrawn and says it read the name

#### Scenario: silence about an open row is still damage

- **WHEN** an archived change leaves rows open, holds no statement and carries no withdrawal in its name
- **THEN** the answer names it as a failure and says what it looked for before it gave that verdict

### Requirement: The surface tool answers the installed machine in one call

The same tool SHALL answer the installed machine itself in one call: what the harness lists as the packages of the
machine, what this repository's own check says about its installed files, and what a session started after that install
registers, with its counts.

#### Scenario: The installed machine is answered in one call

- **WHEN** a session asks the surface tool what the installed surface of this machine is after an install
- **THEN** one answer carries the package listing, this repository's check line and the counts a session started
  after the install registers, and each line names where it was read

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

### Requirement: A pointer names only tools the session's own surface carries

Every tool a machine-written pointer names SHALL be a tool this process reports as registered or declared in that
session, named with the arguments a script writes for it. A tool a script the machine hands the run can reach counts
as carried by that surface. When the process reports no tool for the work, the pointer names the finding answer
instead of a list the session is not given. A pointer that sends a run to a tool shaped for a different question
costs that run a call it cannot pass.

#### Scenario: A question asked by name is pointed at the tool that reads names

- **WHEN** a guard answers a search whose pattern is one name
- **THEN** the statement beside the call names the tool that reads names, with the arguments a script writes for it,
  and not the tool shaped for a text pattern

#### Scenario: A tool the process does not report is not named

- **WHEN** the process reports neither reading tool and a guard answers a search over source files
- **THEN** the statement beside the call names no tool for that search and names the finding answer as the call that
  reads what this process does carry

#### Scenario: A catalog tool with no shape written for it

- **WHEN** a list of tools the machine composes names a tool whose arguments no line states
- **THEN** the check over that list fails, naming the tool and the work its line was meant to answer

#### Scenario: A rule names a tool the script reaches

- **WHEN** a standing rule names `read` as a tool a run calls from its script
- **THEN** the surface reading reports it as reachable from that script, and the rule names it with the arguments a
  script writes

### Requirement: The preflight names what an archive will refuse

The preflight of a change SHALL say what the archive of that same change would refuse, before any archive is
attempted: a capability the proposal names whose delta the change does not hold, and a capability whose delta removes
every requirement the live spec holds while the change declares no retirement. A change that owes the archive nothing
SHALL be told so in the same answer.

#### Scenario: A promised capability holds no delta

- **WHEN** the preflight is asked of a change whose proposal names a capability and whose specs directory holds no
  delta for it
- **THEN** the answer names the capability, names the delta file it looked for, and says the archive would refuse

#### Scenario: A delta empties a capability with no retirement declared

- **WHEN** the preflight is asked of a change whose delta removes every requirement a live capability spec holds, and
  that change declares no retirement in its own settings file
- **THEN** the answer names the capability, the requirements it removes, and the declaration the archive needs

#### Scenario: The change owes the archive nothing

- **WHEN** the preflight is asked of a change whose named capabilities all hold their deltas and whose requirement
  removals are declared
- **THEN** the answer says the archive has nothing to refuse

### Requirement: An archive names the placeholder Purpose it wrote

When an archive writes a capability spec whose Purpose is the placeholder it puts in place of one, the answer of that
archive SHALL name each such spec and state the shape this repository's own guard asks for. The archive SHALL still
complete.

#### Scenario: A new capability arrives with a placeholder Purpose

- **WHEN** an archive syncs a delta that creates a capability spec and the Purpose of that spec is the placeholder
  the archive writes
- **THEN** the answer names the spec by path, quotes the placeholder, and says a Purpose of at least two
  sentences is owed there

#### Scenario: A spec that states its Purpose is left alone

- **WHEN** an archive syncs a delta whose capabilities state a Purpose someone wrote
- **THEN** the answer says nothing about a Purpose

### Requirement: What every project's runs must do arrives in the rules the extension composes

A habit or behaviour that every project's runs must follow SHALL arrive in the text the extension composes for them -
the standing rules and the tool text it writes - and SHALL NOT be carried by one repository's own rules file. A
repository's rules file SHALL carry what belongs to that repository, and SHALL hold no second copy of a habit the
composed rules already carry.

#### Scenario: A habit measured in the records of one project reaches every project

- **WHEN** a repeated mistake is measured in session records and its fix is a habit a run has to follow
- **THEN** the composed standing rules carry the habit, every project's run is handed it, and no repository's rules
  file repeats it

#### Scenario: The composed text is bounded by a figure its own guard quotes

- **WHEN** text added to the composed rules moves the figure the guard over that guard measures
- **THEN** the guard states the figure it measured and the measurement the addition rests on, instead of letting
  the composed text grow past a bound nobody moved

### Requirement: The rules a run is greeted with are read from the home the installed extension owns

The extension SHALL read the machine-wide rules text from one file in the agent home the machine already keeps its settings, packages and skills in, SHALL re-read that file whenever it has changed since the text was last read, and SHALL NOT keep the rules as constants in its source or carry into a run a rule older than the last change to that text.

#### Scenario: A rule written since the last run reaches this run

- **WHEN** a rule is written into the rules text at the agent home and a new run starts
- **THEN** the text handed to that run carries the rule, and nothing about the extension's source changed

#### Scenario: Nothing was written between two compositions

- **WHEN** the rules text is composed twice and that file was not written between them
- **THEN** the file is read once, the second composition carries the same text, and the answer still names the file it came from

### Requirement: A machine-wide rule is handed to a run once

A rule the machine hands every run SHALL stand in one rules text, and SHALL NOT be paid for twice because it stands
in two of them. Retiring a rules text SHALL move what it uniquely carried into text the extension reads from its
own home.

#### Scenario: Two texts carry the same rule

- **WHEN** two rules texts the same run is handed state the same rule
- **THEN** one of them is told to stand without it, and the character figure of the composed text falls by the
  weight of the duplicate

### Requirement: What the extension creates for itself stands outside its source

The extension SHALL keep the text, records and readings it produces for itself under its own state home, and SHALL
write none of them inside the repository that holds its source. A guard over this repository SHALL fail when a path
the extension writes resolves inside the source tree.

#### Scenario: A self-produced artifact appears in the source tree

- **WHEN** a file the extension writes for itself stands under the repository that holds its source
- **THEN** the guard names the path, the state home it belongs to, and the write that put it there

### Requirement: Each extension of this machine runs from an installed package the harness declares

An extension this repository ships SHALL be installed into the agent home as its own package directory and declared
with the harness's own package command; the machine SHALL NOT keep a declaration that loads the same extension
straight from a checkout.

#### Scenario: A machine that loads the extension from its checkout

- **WHEN** the harness's package listing names a directory under this repository's own checkout
- **THEN** the installer removes that declaration, names the path it removed and the installed package it declared,
  and fails naming both when the removal did not take

### Requirement: The installer answers what it installed and what differs from its source

An installer SHALL record each file it wrote with the source it came from, and SHALL answer installed, differs and
missing against the shipped source without writing anything when it is only asked to check.

#### Scenario: An installed copy is not what the repository ships

- **WHEN** the check runs and a file in the installed package differs from the shipped source
- **THEN** the answer names the file as differing, writes nothing, and exits non-zero

#### Scenario: A file the installer no longer ships

- **WHEN** a file the installer wrote earlier stands in the installed package and this run does not ship it
- **THEN** it is retired and named, and a file the installer never wrote is kept and named as not its own

### Requirement: The surface a run is told about belongs to the extension that composes it

The reading that counts which tools are this repository's own SHALL count only the units of the extension that
composes the reading, and SHALL name the tools of every other declared package as another extension's.

#### Scenario: Another extension is installed as its own package beside this one

- **WHEN** the machine declares a second extension package with its own unit directory and its own install record
- **THEN** the counts name only this extension's unit directory, and the text a run is greeted with names no
  directory of the other package

### Requirement: The machine's global rules text is one file, and nothing stands beside it

The machine SHALL carry its global rules text in one file the reader can open and edit at the agent home, SHALL keep
no copy of that text in a source file or in what the extension ships, and a compile into that file SHALL fold a line
that a numbered rule already carries rather than pay for it twice. A machine with no rules file yet SHALL be told
which file is missing rather than be handed rules the extension composed.

#### Scenario: A second global rules text is left standing

- **WHEN** a run is greeted by the compiled rules file and another global rules text the harness appends
- **THEN** the guard names both paths and the compile that was to remove one of them

#### Scenario: A line duplicated by a numbered rule is compiled

- **WHEN** text being compiled into the rules file repeats what a numbered rule already says
- **THEN** the compile names the line, the rule that carries it, and leaves the line out of the compiled text

#### Scenario: A rules text stands in a source file

- **WHEN** the extension's checkout or its installed package holds a rules text of its own
- **THEN** the guard names the path and the one file the machine's rules stand in, and the suite is red until the
  copy is removed

### Requirement: A comment about how the agent should behave reaches the one rules file in the same run

The workbench kernel SHALL write a comment the reader makes about how the agent or the machine should behave into
`~/.pi/agent/RULES.md` during the run it is made in, and the rules a running session is greeted with SHALL carry it
before that run's next request leaves.

#### Scenario: the comment becomes a rule while the run works

- **WHEN** the reader says how the agent should behave
- **THEN** `~/.pi/agent/RULES.md` carries it, the request about to leave is rewritten with it, and the run is
  written nothing about the move: no message naming moved rules is put into the session

#### Scenario: a rule that states no behaviour is not added

- **WHEN** the comment states no behaviour a run can act on and a check can see
- **THEN** it is folded into the list item that already carries it, or it is not written

### Requirement: The check over the catalog reads the tools this repository registers

The check that guards the run-start catalog SHALL read its set of names from what this repository's extension
registers - the names the registration hands to the harness - beside the tools the process reports, so a ready-made
tool added here without a line and a tag fails that check at the commit that added it.

#### Scenario: A tool added here is in the guarded set without a list being updated

- **WHEN** this repository's extension registers a ready-made tool and the check runs over the names the
  registration hands to the harness
- **THEN** the check names that tool and the tail line carrying it, and no list written by hand had to be changed
  first

#### Scenario: The group and the tag are written and the check goes quiet

- **WHEN** the catalog carries a line for that tool and its tag names the shell work it takes over
- **THEN** the check answers no tail line for the names this repository registers

### Requirement: An analysis offer names its aim and the skill it points at

The session analysis offer the workbench kernel composes SHALL state what an analysis is for - that the harness it stands in works faster and fails less - and SHALL name the skill that carries how an analysis is run, so that a run reads the method instead of recalling it during the analysis.

#### Scenario: the aim travels with the offer
- **WHEN** the offer is composed for an archive
- **THEN** it states that the analysis is aimed at a harness that works faster and fails less

#### Scenario: the method is named, not assumed
- **WHEN** the offer is composed for an archive
- **THEN** it names the skill the run reads before analysing

### Requirement: A skill carries how a session analysis is aimed

The workbench SHALL ship a skill stating how a session analysis is run and what it is aimed at. The skill SHALL state its aim in its first lines - that what an analysis finds makes the harness work faster and fail less - SHALL name what the analysis reads from the session's own record, SHALL name the shapes an outcome takes, and SHALL state how a finding is reported: by what stops happening in the harness once it is worked.

#### Scenario: the aim is the first thing the skill states
- **WHEN** a run reads the skill before an analysis
- **THEN** its first lines name the aim of a harness that works faster and fails less, and what to read in the session's own record to measure it

#### Scenario: a finding is reported by what it changes
- **WHEN** the analysis reports a finding to the reader
- **THEN** the finding is named by what stops happening in the harness once it is worked, and the reading it came from is named beside it

#### Scenario: what was not proposed is said
- **WHEN** the analysis looks at a mechanism and decides against changing it
- **THEN** the report says that mechanism was considered and left alone, and why

#### Scenario: a finding that is not worth a change ends in nothing
- **WHEN** the analysis finds no friction it could remove
- **THEN** it says so, and no rule, extension or measurement is opened for the sake of the analysis itself

#### Scenario: the skill is not a conduct report
- **WHEN** the skill describes the rules a run worked under
- **THEN** it reads them as the setting the run acted in, not as a summary of whether it obeyed

#### Scenario: the method stays out of the standing prompt
- **WHEN** this change is archived
- **THEN** the machine's rules file holds no analysis rule, and the rules-length guard stands where it stood before

### Requirement: A call the tool can read is taken, and a refusal states the shape it wanted

An OpenSpec tool of this repository SHALL take a call whose meaning is unambiguous, including a store named under the name the tool itself answers with, and SHALL NOT spend a round trip refusing it. When such a tool refuses a call, the refusal SHALL name the shape that would have been accepted in the same turn.

#### Scenario: a store named by the other name is taken
- **WHEN** a call names the project under `root` and that name is one of the stores the machine registers
- **THEN** the call reads or writes that store, and the answer says which store it went to

#### Scenario: a missing action is filled when only one action fits
- **WHEN** an artifact write carries its kind and its content and names no action
- **THEN** the write is taken as an artifact write, and no call is spent re-sending the same content

#### Scenario: a refusal is a shape lesson, not a dead end
- **WHEN** a call is refused because it is ambiguous or incomplete
- **THEN** the refusal names the accepted actions, and where a capability or a row is missing it names what the store or the change actually holds

#### Scenario: an ambiguous call is still refused
- **WHEN** a call could mean two different things
- **THEN** it is refused, and the refusal says which two meanings it could have had

### Requirement: The analysis reads what the run was given and may name a skill or an installable extension

The skill that carries how a session analysis is run SHALL name the trigger mechanism among what it reads from the
session's own record, and SHALL include a skill carried by a named trigger and an extension prepared for another
machine among the shapes an outcome takes. Costs it quotes come from the standing reading of the record, not from
memory.

#### Scenario: the run's own structure is part of what is read

- **WHEN** an analysis is run over a record of a run that worked with triggers
- **THEN** its reading names which triggers held, the character cost of the bodies carried, and what the offered skills cost when no run opened them, taken from the standing reading of that record

#### Scenario: a skill is an outcome an analysis may choose

- **WHEN** a finding is reached that a behaviour should be present only when a situation stands
- **THEN** the outcome names a skill with the trigger that carries it, the characters its body pays when the trigger holds, and the number it expects to move

#### Scenario: an extension meant for another machine is an outcome

- **WHEN** a finding is reached about what the extension would have to hold for a different user's rig to work with it
- **THEN** the outcome names the extension as installable elsewhere with the number it expects to move, rather than leaving the finding as prose

### Requirement: A boundary hands the run no work it was not asked for

The workbench kernel SHALL NOT hand a settling session an entry that offers an analysis or names reading and proposing as work owed at a boundary, and SHALL send nothing to the reader on its own. The answer of a call that archives a change names where that change moved and carries no sentence about an analysis, and the archive stands recorded in the machine's own log.

#### Scenario: an archive leaves no offer

- **WHEN** a change is archived during a run and the run reaches its settle boundary
- **THEN** the session is handed no entry of the analysis-offer kind, and no text at that boundary names reading the run's own tool use or writing proposals as work it owes

#### Scenario: the archive answer says where the change moved and nothing else

- **WHEN** a call archives a change whose rows are all closed
- **THEN** its answer names the change and the archive directory it moved into, and carries no sentence about an analysis and no mark that an analysis was offered

#### Scenario: the fact of the archive stays readable

- **WHEN** an archive happened in a run that was handed no offer
- **THEN** the machine's own log names the archived change and that the analysis starts on the reader's word

#### Scenario: nothing leaves to the reader by itself

- **WHEN** any boundary the kernel marks stands in a run
- **THEN** no message reaches the reader from the kernel, and the only route a message to him takes is a call the run makes itself

### Requirement: The installer leaves the harness's own tools callable from a script

The installer of this repository SHALL write and check the harness's tool-selection setting as a list whose entries only add or remove tools from the selection the harness carries by default, naming the script door it adds and the harness's own search calls the standing text names as additions, and SHALL NOT write a plain tool list that replaces that default selection. A tool the harness enables but does not declare to the model SHALL stay callable from a script.

#### Scenario: The install writes the tool selection over a home that names none

- **WHEN** the installer runs against an agent home whose settings carry no tool-selection setting
- **THEN** the settings hold a list whose every entry names the script door or one of the harness's own search calls as an addition, and the tool set the harness enables by default stays enabled

#### Scenario: A plain name that switched the harness's own tools off is named as wrong

- **WHEN** the installer's check runs over an agent home whose settings name the script door as a plain tool name
- **THEN** the check names that setting as standing wrong, and the install that follows replaces it with the list of additions

#### Scenario: A run calls a tool the model was not shown

- **WHEN** a script of a session in the script-only tool mode calls one of the tools the harness enables by default
- **THEN** that call is made and answered, and the request the run sends carries no declaration for that tool

#### Scenario: The standing text names a search call the settings left out

- **WHEN** the standing text names one of the harness's search calls and the settings the installer writes do not enable it
- **THEN** the installer's check names that setting as standing wrong, and the install that follows writes the additions list that carries it

### Requirement: A claim about the machine is carried by a test result or a read-back

Every finding a review or a report states about this machine SHALL be carried by something the repository can re-run: a named test with its result, a file read back after the write, or a document with its address. A finding nothing can re-run is stated as a reading of the shape of the code and named as such.

#### Scenario: A finding with nothing behind it is named as inferred

- **WHEN** a report states that a tool behaves one way and names no test, no read-back and no document
- **THEN** the report marks the finding as read off the code rather than carried by a re-runnable check

#### Scenario: A carried finding names what re-runs it

- **WHEN** a report states a finding it can back
- **THEN** the finding names the test with its result, or the file read back, or the document with its address
