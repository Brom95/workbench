# openspec-workflow-access delta

## REMOVED Requirements

### Requirement: A tool description names the call it replaces

Each tool this project adds to an agent session SHALL say in its own description which call, or which shell
command, the tool stands in for. The sentence SHALL name what the agent would otherwise reach for, so that the
agent learns the door before it wastes a call on the other side of it. A tool with several actions SHALL also name
in its description what each action reads and what it answers, and SHALL say what the tool does not answer and
where that belongs instead.

#### Scenario: A wrapper over a command-line program

- **WHEN** the agent reads the description of a tool that answers what a command-line program would answer
- **THEN** the description names that program and the questions it answers, in words, before any refusal would be
  needed

#### Scenario: The reader's question tool

- **WHEN** the agent reads the description of the tool that asks the reader
- **THEN** the description names the calling form it replaces, and says in words what an answer written as text
  fails to do

#### Scenario: The pointer is read before the wasted call

- **WHEN** a session asks a question these tools answer, and its log is read afterwards
- **THEN** the log holds no shell run of the replaced command for that question

#### Scenario: An action's own argument is named with the action

- **WHEN** an agent reads the description of a tool whose actions read different names for one value
- **THEN** each action is named with the arguments it reads, and the answer the tool would refuse is not the only
  place that fact appears

#### Scenario: The wrong door is named too

- **WHEN** an agent reads the description of one of these tools
- **THEN** the description says what that tool does not answer, and which tool or which file answers it instead

Reason: its name, or the name of one of its scenarios, called a tool a door. The requirement stands under a name that says what it is about.

### Requirement: A wrong argument is answered with the arguments that action takes

When a call reaches these tools with an argument the chosen action does not use, or without one it requires, the
answer SHALL name the arguments that this action takes, in the answer the agent reads, and SHALL NOT answer by
describing the whole tool again. Where the refusal prints the corrected shape of the call, that shape SHALL be one
this tool accepts for that argument, so that a caller writing it as told is answered rather than refused again.

#### Scenario: An action asked without its change

- **WHEN** the agent asks a per-change action and gives no change name
- **THEN** the answer names that action's own arguments and runs nothing

#### Scenario: An argument meant for another action

- **WHEN** the agent passes an argument the chosen action does not read
- **THEN** the answer says which arguments this action reads, and no command runs

#### Scenario: An element of a batch named without its action

- **WHEN** an element of a batch question carries an action argument at the wrong level
- **THEN** the answer names that element's own action alongside the arguments it reads, and no command runs for it

#### Scenario: A batch call refused at the top names the actions its list carries

- **WHEN** a call carrying a list of questions puts one question's argument at the top of the call
- **THEN** the answer names the actions the list carries rather than an empty one, and 0 commands run

#### Scenario: The shape a refusal prints is a shape the door reads

- **WHEN** a refusal over an argument that names a repository prints the call it wants, with that argument moved under
  the action's own arguments
- **THEN** a call written exactly as printed is answered from the repository it names, and no further refusal is needed
  to learn the shape

Reason: its name, or the name of one of its scenarios, called a tool a door. The requirement stands under a name that says what it is about.

### Requirement: The strict check is askable of the read door

The door that answers this project's OpenSpec questions SHALL take the strict check as an argument of its
validation question, SHALL pass the CLI's own flag for it and no other flag, and SHALL name in its answer the
command the CLI actually ran. No shape of this argument writes anything to the project.

#### Scenario: Strict asked

- **WHEN** the validation question is asked with the strict argument set, for one item or for the whole tree
- **THEN** the command named in the answer carries the CLI's `--strict`, and the answer is the CLI's own verdict
  and counts

#### Scenario: Strict asked as false

- **WHEN** the validation question is asked with the strict argument set to false
- **THEN** the command named in the answer carries no `--strict`, and the CLI's default verdict is what comes back

#### Scenario: Strict not asked at all

- **WHEN** the validation question is asked with no strict argument
- **THEN** one named item is still validated strictly, as it has been since 2026-11-09, and a whole-tree validation
  keeps the CLI's default

#### Scenario: Strict asked of an action that runs no check

- **WHEN** the strict argument arrives with an action that runs no CLI check
- **THEN** the answer names the arguments that action does read, and 0 commands ran

#### Scenario: A whole-tree check that refused items names them

- **WHEN** the validation question is asked with no item named and the CLI exits non-zero having printed its
  per-item verdicts
- **THEN** the answer names the items it refused with the reason the CLI gave each, states how many items passed
  and how many were checked, and names the question that asks one item on its own

Reason: its name, or the name of one of its scenarios, called a tool a door. The requirement stands under a name that says what it is about.

### Requirement: An artifact is written whole through the door

The writing door SHALL write a change's `proposal.md`, `design.md` and `tasks.md`, and a delta under
`specs/<capability>/spec.md`, from content the call carries. It SHALL refuse a delta that claims to change a
capability the project holds no directory for, naming the capabilities that do; a delta of ADDED requirements may
open such a capability, and its answer SHALL name the capability as new and say that creating its directory under
`openspec/specs/` belongs to the archive.

#### Scenario: A named capability that does not exist is refused

- **WHEN** a call writes a delta that carries MODIFIED or REMOVED requirements under a capability directory that is not in the project's specs
- **THEN** the call is refused, no file is created, and the answer lists the capabilities the project holds

#### Scenario: The guidance of the kind reaches the caller

- **WHEN** the caller asks the project door for the instructions of an artifact kind
- **THEN** the same kind written through this door keeps the sections those instructions name

Reason: its name, or the name of one of its scenarios, called a tool a door. The requirement stands under a name that says what it is about.

### Requirement: The doors name each other's questions

The system SHALL carry in the description and the argument list of each OpenSpec door - the door that asks the
project's questions, the door that answers where the work stands, and the door that writes artifacts - the
questions that door does not answer and the door and call that do. No question is offered at a door that cannot
answer it.

#### Scenario: An agent hunting for the next row reads the project door first

- **WHEN** the questions and arguments of the project door are read by a session looking for the next row to work
- **THEN** that text names the work door and spells out the call that asks the next task there

#### Scenario: An agent hunting for validation reads the work door first

- **WHEN** the questions and arguments of the work door are read by a session looking for the change's strict
  validation
- **THEN** that text names the project door and spells out the call that asks the validation there

#### Scenario: An agent hunting for a row that is not written yet reads the writing door

- **WHEN** the questions and arguments of the writing door are read by a session that has a row to add
- **THEN** that text names the context the row must carry and the call that closes a row once it is done

#### Scenario: No question lives at two doors

- **WHEN** the argument lists of the three doors are read together
- **THEN** no question appears in two lists, and each list names the door where the missing question lives

Reason: its name, or the name of one of its scenarios, called a tool a door. The requirement stands under a name that says what it is about.

### Requirement: A change in the archive is answered by the read door

The door that answers this project's OpenSpec questions SHALL answer a named change that lives in the project's
`openspec/changes/archive/`: its row question reads the checklist standing in that archived directory, states the
closed and open counts whole with every open row's criterion, and names the file it counted. A name given without the
date the archive prefixed SHALL find the single directory that name moved into.

#### Scenario: A run asks what a finished change's checklist says

- **WHEN** the row question is asked of a change that stands only under `openspec/changes/archive/`
- **THEN** the answer carries that change's closed and open counts and every open row with its criterion, and names the
  archived file it counted

#### Scenario: The bare name reaches the dated directory

- **WHEN** the caller gives the name a change had before it was archived
- **THEN** the answer is read from the archived directory that name moved into and says which directory it read

Reason: its name, or the name of one of its scenarios, called a tool a door. The requirement stands under a name that says what it is about.

### Requirement: A per-artifact question about finished work names what the door can answer

For a change that lives only in the archive, the read door SHALL refuse the status, linked, validation and instructions
questions in words naming the archived directory and the row question it does answer there, and SHALL run no command for
the refused question.

#### Scenario: The status question is asked of an archived change

- **WHEN** the status question names a change the project has archived
- **THEN** the refusal quotes that directory and the row question the door answers there, and 0 commands run

Reason: its name, or the name of one of its scenarios, called a tool a door. The requirement stands under a name that says what it is about.

### Requirement: A repository a call names is read from every level that names it

The system SHALL read the repository a call names from whichever level of the call names it - the top of the call, the
action's own arguments, or one question of a list - and SHALL NOT answer a question that names a repository from the
directory the session happens to work in.

#### Scenario: A repository named inside the action's own arguments

- **WHEN** a question carries the repository it is about inside its own arguments
- **THEN** the answer is read from that repository and names the root it read, and no count or change name of the
  session's own directory appears in it

#### Scenario: A question of a list names its own repository

- **WHEN** one call carries questions that name different repositories - one by a store, one by a repository path in
  its own arguments
- **THEN** each answer is read from the repository that question names, the repository named at the top of the call
  fills the questions that name none, and each answer says which root it came from

#### Scenario: The door's own account names the levels it reads

- **WHEN** a run reads what the door says about a list of questions and about the arguments that name a repository
- **THEN** that account says a question is answered from the repository its own arguments name, and it claims nothing
  the door does not do

Reason: its name, or the name of one of its scenarios, called a tool a door. The requirement stands under a name that says what it is about.

## ADDED Requirements

### Requirement: A description names the call a tool replaces

Each tool this project adds to an agent session SHALL say in its own description which call, or which shell
command, the tool stands in for. The sentence SHALL name what the agent would otherwise reach for, so that the
agent learns the tool before it wastes a call on the other side of it. A tool with several actions SHALL also name
in its description what each action reads and what it answers, and SHALL say what the tool does not answer and
where that belongs instead.

#### Scenario: A wrapper over a command-line program

- **WHEN** the agent reads the description of a tool that answers what a command-line program would answer
- **THEN** the description names that program and the questions it answers, in words, before any refusal would be
  needed

#### Scenario: The reader's question tool

- **WHEN** the agent reads the description of the tool that asks the reader
- **THEN** the description names the calling form it replaces, and says in words what an answer written as text
  fails to do

#### Scenario: The pointer is read before the wasted call

- **WHEN** a session asks a question these tools answer, and its log is read afterwards
- **THEN** the log holds no shell run of the replaced command for that question

#### Scenario: An action's own argument is named with the action

- **WHEN** an agent reads the description of a tool whose actions read different names for one value
- **THEN** each action is named with the arguments it reads, and the answer the tool would refuse is not the only
  place that fact appears

#### Scenario: The wrong tool is named too

- **WHEN** an agent reads the description of one of these tools
- **THEN** the description says what that tool does not answer, and which tool or which file answers it instead

### Requirement: A wrong argument is answered with the arguments the action takes

When a call reaches these tools with an argument the chosen action does not use, or without one it requires, the
answer SHALL name the arguments that this action takes, in the answer the agent reads, and SHALL NOT answer by
describing the whole tool again. Where the refusal prints the corrected shape of the call, that shape SHALL be one
this tool accepts for that argument, so that a caller writing it as told is answered rather than refused again.

#### Scenario: An action asked without its change

- **WHEN** the agent asks a per-change action and gives no change name
- **THEN** the answer names that action's own arguments and runs nothing

#### Scenario: An argument meant for another action

- **WHEN** the agent passes an argument the chosen action does not read
- **THEN** the answer says which arguments this action reads, and no command runs

#### Scenario: An element of a batch named without its action

- **WHEN** an element of a batch question carries an action argument at the wrong level
- **THEN** the answer names that element's own action alongside the arguments it reads, and no command runs for it

#### Scenario: A batch call refused at the top names the actions its list carries

- **WHEN** a call carrying a list of questions puts one question's argument at the top of the call
- **THEN** the answer names the actions the list carries rather than an empty one, and 0 commands run

#### Scenario: The shape a refusal prints is a shape the tool reads

- **WHEN** a refusal over an argument that names a repository prints the call it wants, with that argument moved under
  the action's own arguments
- **THEN** a call written exactly as printed is answered from the repository it names, and no further refusal is needed
  to learn the shape

### Requirement: The strict check is askable of the read tool

The tool that answers this project's OpenSpec questions SHALL take the strict check as an argument of its
validation question, SHALL pass the CLI's own flag for it and no other flag, and SHALL name in its answer the
command the CLI actually ran. No shape of this argument writes anything to the project.

#### Scenario: Strict asked

- **WHEN** the validation question is asked with the strict argument set, for one item or for the whole tree
- **THEN** the command named in the answer carries the CLI's `--strict`, and the answer is the CLI's own verdict
  and counts

#### Scenario: Strict asked as false

- **WHEN** the validation question is asked with the strict argument set to false
- **THEN** the command named in the answer carries no `--strict`, and the CLI's default verdict is what comes back

#### Scenario: Strict not asked at all

- **WHEN** the validation question is asked with no strict argument
- **THEN** one named item is still validated strictly, as it has been since 2026-11-09, and a whole-tree validation
  keeps the CLI's default

#### Scenario: Strict asked of an action that runs no check

- **WHEN** the strict argument arrives with an action that runs no CLI check
- **THEN** the answer names the arguments that action does read, and 0 commands ran

#### Scenario: A whole-tree check that refused items names them

- **WHEN** the validation question is asked with no item named and the CLI exits non-zero having printed its
  per-item verdicts
- **THEN** the answer names the items it refused with the reason the CLI gave each, states how many items passed
  and how many were checked, and names the question that asks one item on its own

### Requirement: An artifact is written whole through the tool

The writing tool SHALL write a change's `proposal.md`, `design.md` and `tasks.md`, and a delta under
`specs/<capability>/spec.md`, from content the call carries. It SHALL refuse a delta that claims to change a
capability the project holds no directory for, naming the capabilities that do; a delta of ADDED requirements may
open such a capability, and its answer SHALL name the capability as new and say that creating its directory under
`openspec/specs/` belongs to the archive.

#### Scenario: A named capability that does not exist is refused

- **WHEN** a call writes a delta that carries MODIFIED or REMOVED requirements under a capability directory that is not in the project's specs
- **THEN** the call is refused, no file is created, and the answer lists the capabilities the project holds

#### Scenario: The guidance of the kind reaches the caller

- **WHEN** the caller asks the project tool for the instructions of an artifact kind
- **THEN** the same kind written through this tool keeps the sections those instructions name

### Requirement: The tools name each other's questions

The system SHALL carry in the description and the argument list of each OpenSpec tool - the tool that asks the
project's questions, the tool that answers where the work stands, and the tool that writes artifacts - the
questions that tool does not answer and the tool and call that do. No question is offered at a tool that cannot
answer it.

#### Scenario: An agent hunting for the next row reads the project tool first

- **WHEN** the questions and arguments of the project tool are read by a session looking for the next row to work
- **THEN** that text names the work tool and spells out the call that asks the next task there

#### Scenario: An agent hunting for validation reads the work tool first

- **WHEN** the questions and arguments of the work tool are read by a session looking for the change's strict
  validation
- **THEN** that text names the project tool and spells out the call that asks the validation there

#### Scenario: An agent hunting for a row that is not written yet reads the writing tool

- **WHEN** the questions and arguments of the writing tool are read by a session that has a row to add
- **THEN** that text names the context the row must carry and the call that closes a row once it is done

#### Scenario: No question lives at two tools

- **WHEN** the argument lists of the three tools are read together
- **THEN** no question appears in two lists, and each list names the tool where the missing question lives

### Requirement: A change in the archive is answered by the read tool

The tool that answers this project's OpenSpec questions SHALL answer a named change that lives in the project's
`openspec/changes/archive/`: its row question reads the checklist standing in that archived directory, states the
closed and open counts whole with every open row's criterion, and names the file it counted. A name given without the
date the archive prefixed SHALL find the single directory that name moved into.

#### Scenario: A run asks what a finished change's checklist says

- **WHEN** the row question is asked of a change that stands only under `openspec/changes/archive/`
- **THEN** the answer carries that change's closed and open counts and every open row with its criterion, and names the
  archived file it counted

#### Scenario: The bare name reaches the dated directory

- **WHEN** the caller gives the name a change had before it was archived
- **THEN** the answer is read from the archived directory that name moved into and says which directory it read

### Requirement: A per-artifact question about finished work names what the tool can answer

For a change that lives only in the archive, the read tool SHALL refuse the status, linked, validation and instructions
questions in words naming the archived directory and the row question it does answer there, and SHALL run no command for
the refused question.

#### Scenario: The status question is asked of an archived change

- **WHEN** the status question names a change the project has archived
- **THEN** the refusal quotes that directory and the row question the tool answers there, and 0 commands run

### Requirement: A named repository is read from every level that names it

The system SHALL read the repository a call names from whichever level of the call names it - the top of the call, the
action's own arguments, or one question of a list - and SHALL NOT answer a question that names a repository from the
directory the session happens to work in.

#### Scenario: A repository named inside the action's own arguments

- **WHEN** a question carries the repository it is about inside its own arguments
- **THEN** the answer is read from that repository and names the root it read, and no count or change name of the
  session's own directory appears in it

#### Scenario: A question of a list names its own repository

- **WHEN** one call carries questions that name different repositories - one by a store, one by a repository path in
  its own arguments
- **THEN** each answer is read from the repository that question names, the repository named at the top of the call
  fills the questions that name none, and each answer says which root it came from

#### Scenario: The tool's own account names the levels it reads

- **WHEN** a run reads what the tool says about a list of questions and about the arguments that name a repository
- **THEN** that account says a question is answered from the repository its own arguments name, and it claims nothing
  the tool does not do

## MODIFIED Requirements

### Requirement: A shell run of a covered question meets the tool pointer first

The system SHALL notice a shell run that puts an OpenSpec CLI verb the tools already answer at a command position, and
on its first attempt SHALL NOT let it run: the answer returned instead names the tool and the exact call that asks the
same question. A verb the tools do not answer SHALL never be blocked, and a repeated run of the same command SHALL go
through with one journal line saying the pointer was read and the run was made anyway.

#### Scenario: validate asked of the shell

- **WHEN** a shell run executes `openspec validate <change> --type change --strict`
- **THEN** nothing spawns, and the answer carries `openspec_read` with `action: "validate"` and the change
  name inside its own `args`

#### Scenario: The same run is repeated

- **WHEN** the identical command is attempted again in the same process
- **THEN** it runs, and the journal carries one line naming the command and the action that was offered first

#### Scenario: A verb that is not the tool's

- **WHEN** a shell run executes `openspec init`, `openspec update`, or `openspec store list`
- **THEN** nothing is blocked and no pointer is written

#### Scenario: A grep over the skills text

- **WHEN** a shell command mentions `openspec validate` inside a quoted search pattern rather than at a command
  position
- **THEN** the run is not blocked

### Requirement: A checklist row is created with its context

The writing tool SHALL refuse a call that adds a row to a change's checklist when that call carries neither the
files the row touches nor a note about it, and the refusal SHALL name the row's Verify line and the argument that
was not given. A refused call writes nothing: neither the checklist nor the record beside it changes.

#### Scenario: A row with no context is refused

- **WHEN** a call adds a row carrying only its text and its Verify line
- **THEN** the call is refused, the checklist keeps its rows untouched, and the refusal quotes the Verify line of
  the row that was asked for

#### Scenario: A note alone is context enough

- **WHEN** a call adds a row with one sentence of note and no files
- **THEN** the row is written, because the note is context the next session can read

#### Scenario: The refusal says which argument was missing

- **WHEN** the row is refused for having no context
- **THEN** the answer names the arguments that carry files and notes, so the caller can make the call again with
  them

### Requirement: One call writes a row and its record entry

The writing tool SHALL write a new checklist row and the context attached to it as one act: the row enters the
checklist and the files and notes enter the record beside it under the row's number, or neither is written. The
answer SHALL carry the counts of the checklist after the write and the number of the row it wrote.

#### Scenario: Both halves appear together

- **WHEN** a row is written with its files and its notes
- **THEN** the checklist holds the row and the record holds that row's number with the same files and notes

#### Scenario: A record that cannot be written leaves no row

- **WHEN** the record beside the checklist cannot be written
- **THEN** the checklist keeps its previous rows, and the answer says the write did not happen

#### Scenario: The row just written is the row offered next

- **WHEN** the work tool is asked for the next task after the write, and that row is the first open row of the
  checklist
- **THEN** it offers that row with the criterion the writing call carried and the files and notes it attached

### Requirement: A written row joins the shape of its checklist

The writing tool SHALL take the group, the row number, the checkbox and the indent of the Verify continuation from the
checklist file it writes into, and it SHALL place the row in the group the call names or, when the call names none, in
the last group the file holds.

#### Scenario: A file that indents its Verify line keeps that indent

- **WHEN** a row is written into a checklist whose Verify lines are indented by two spaces
- **THEN** the new row's Verify line carries the same two spaces, and the file parses as it did before

#### Scenario: The number follows the group

- **WHEN** a row is added to a group that already holds three rows
- **THEN** the new row carries the group's next number, and no existing row is renumbered

### Requirement: Rows written into one checklist sit under the group each call named

When several rows are written into one checklist, each SHALL sit under the heading of the group its call named, in the
order that file's groups are written in, and the strict check of the checklist SHALL find nothing to say about a row
number and a group that disagree.

#### Scenario: Rows written across two groups in one checklist

- **WHEN** one run writes a row into the second group of a checklist and a row into its third group, in either
  order
- **THEN** each row appears under the heading of the group its call named, and the file's own order of groups is
  not disturbed

#### Scenario: The strict check agrees with the file

- **WHEN** the checklist is checked strictly after rows were written through the tool
- **THEN** the check reports no mismatch between a row's leading number and the group heading over it

### Requirement: A backlog item is opened as a change

An item of work the project has accepted but does not intend to work today SHALL enter the project as an active
change whose proposal names the problem and the capability it will touch, and SHALL carry no task rows until it is
picked up. The project SHALL NOT keep a list of such items in a file its tools do not read.

#### Scenario: An idea is queued rather than written into a file

- **WHEN** a run is asked to record work the project wants but will not start now
- **THEN** it opens a change carrying a proposal, and the project's change list names that change
- **AND** no checklist row is written for work nobody has taken

#### Scenario: The change answer tells a queued item from worked business

- **WHEN** the active-change answer is taken over a project holding one change with rows and one change with a proposal and no rows
- **THEN** each line says which of the two it is, and the counts of open rows are not mixed between them

#### Scenario: A queued item is picked up

- **WHEN** a run takes a queued change and writes its first row
- **THEN** the row arrives through the row tool with the files it touches and the notes it needs, and the change reads as work in progress from that write

### Requirement: A checklist rewrite keeps the rows it already holds

The writing tool SHALL refuse a `tasks.md` rewrite that would drop a row the checklist already holds, closed or open,
naming each row it would lose with its number, its state, its criterion and its evidence, and it SHALL write no byte.
A rewrite that carries those rows whole is written, and its answer SHALL say the record beside the checklist was
checked against the checklist.

#### Scenario: A rewrite that would drop a closed row is refused

- **WHEN** a call writes a checklist whole and its content omits the number of a row the file already holds
- **THEN** the call is refused, tasks.md keeps every byte it had, and the answer names that row's number, whether it was closed, its Verify line and its evidence

#### Scenario: A rewrite that carries the rows whole is accepted, and says the record was checked

- **WHEN** the content holds every row number the file holds and adds a heading of its own
- **THEN** the file is written, and the answer names how many record entries match a row of the new checklist and any entry whose row the new checklist does not hold

#### Scenario: A checklist the change does not hold yet is written whole

- **WHEN** the change has no tasks.md and a call writes one
- **THEN** the checklist is written as it was before this requirement, with no row guard to pass

### Requirement: The archive's changes are listable in one call

Asked the active-change question with the archived flag, the read tool SHALL list each archived change with its row
counts and say for each whether every row is closed. A change moved without a checklist SHALL be named as such rather
than counted as finished work.

#### Scenario: Finished work is told from an archive that left rows open

- **WHEN** the archived list covers one change whose rows are all closed and one that leaves a row open
- **THEN** the answer marks the first as finished work and names the open count of the second, with no archived change
  omitted

#### Scenario: A moved directory holds no checklist

- **WHEN** an archived directory carries a proposal and no `tasks.md`
- **THEN** the answer names it as an archive holding no checklist and counts no rows for it
