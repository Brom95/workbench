## MODIFIED Requirements



### Requirement: The wrapper answers in the CLI's own words

For every question the CLI can answer, the system SHALL run that CLI and pass its answer through, including its failure. The system SHALL NOT invent an answer a failed CLI did not give, and SHALL NOT rephrase a schema or a template it was given. Where the CLI's failure message sits inside its own JSON envelope, the system SHALL answer with the sentences that envelope carries - what is wrong and, when the CLI states one, what would fix it - within the bound the

#### Scenario: The wrapper answers in the CLI's own words - answer already keeps

- **WHEN** a run reaches the case the requirement names
- **THEN** answer already keeps; it SHALL NOT fall back to a fragment of that JSON when the envelope named something readable.

#### Scenario: The CLI answers

- **WHEN** the agent asks for a change's status, a spec, or an artifact's instructions
- **THEN** the answer is the CLI's own content, addressed by change name and the command that produced it

#### Scenario: The CLI refuses

- **WHEN** the CLI exits non-zero
- **THEN** the answer carries the exit code and the CLI's own message, and adds nothing

#### Scenario: The refusal is inside the CLI's own envelope

- **WHEN** the CLI exits non-zero with a JSON answer that names the problems it found
- **THEN** the answer the agent reads quotes those problems, with the file each one is about, and not a fragment of
  the JSON that carried them

### Requirement: One call returns what is linked to a change

The system SHALL answer, for a named change, in one call: its identity (root, schema, change name), the state of its artifacts in the CLI's own words, its open rows with the Verify lines they demand, the spec capabilities its delta touches, the result of validating the change, and its row counts. Each part SHALL name the command or the file it came from, so that a report can quote one part and say where that number stands. This requirement replaces the narrower part):

#### Scenario: One call returns what is linked to a change - promise this same file carried before (the

- **WHEN** a run reaches the case the requirement names
- **THEN** promise this same file carried before (the linked set without identity, without counts, and without the source of each

#### Scenario: One call returns what is linked to a change - one text

- **WHEN** a run reaches the case the requirement names
- **THEN** one text, not two that say different amounts.

#### Scenario: Picking up a change after a restart

- **WHEN** the agent resumes work on a change it has not read in this process
- **THEN** one call gives the open rows, the Verify lines they demand, the artifact states and the delta's capabilities

#### Scenario: A part has no answer

- **WHEN** the change has no delta directory, or the CLI refuses to validate it
- **THEN** that part says what it is (no delta, or the CLI's own refusal), and the other parts are answered anyway

#### Scenario: The counts ride with the parts

- **WHEN** an agent reads a linked answer in order to write its report
- **THEN** the row counts come with it, stamped with the file they were counted from, and no second question is needed

### Requirement: A shell run of a covered question meets the tool pointer first

The system SHALL notice a shell run that puts an OpenSpec CLI verb the tools already answer at a command position, and on its first attempt SHALL NOT let it run: the answer returned instead names the tool and the exact call that asks the same question. A verb the tools do not answer SHALL never be blocked, and a repeated run of the same command SHALL go through with one journal line saying the pointer was read and the run was made anyway. The answer SHALL also say that

#### Scenario: A shell run of a covered question meets the tool pointer first - the whole command line was refused

- **WHEN** a run reaches the case the requirement names
- **THEN** the whole command line was refused, and SHALL name what did not run after the guarded verb in that line, so that a

#### Scenario: A shell run of a covered question meets the tool pointer first - state change chained after a guarded verb

- **WHEN** a run reaches the case the requirement names
- **THEN** state change chained after a guarded verb is not lost in silence.

#### Scenario: validate asked of the shell

- **WHEN** a shell run executes `openspec validate <change> --type change --strict`
- **THEN** nothing spawns, and the answer carries `openspec_query` with `action: "validate"` and the change
  name inside its own `args`

#### Scenario: the same run is repeated

- **WHEN** the identical command is attempted again in the same process
- **THEN** it runs, and the journal carries one line naming the command and the action that was offered first

#### Scenario: a verb that is not the tool's

- **WHEN** a shell run executes `openspec init`, `openspec update`, or `openspec store list`
- **THEN** nothing is blocked and no pointer is written

#### Scenario: a grep over the skills text

- **WHEN** a shell command mentions `openspec validate` inside a quoted search pattern rather than at a command
  position
- **THEN** the run is not blocked

#### Scenario: a state change chained after the guarded verb

- **WHEN** one shell line carries a guarded OpenSpec verb and, chained to it, a command that would change state
- **THEN** the refusal names the tool and the exact call to use instead
- **AND** it says that the whole line was refused, so the chained command did not run either

### Requirement: The generated skills stay the CLI's own files

A change that answers OpenSpec questions SHALL NOT carry a local edit to a generated `openspec-*` skill, and the findings about those files - the commands they name that the installed CLI does not have, and how far behind the generator they are - SHALL be recorded in the project's dated observations together with the measured leakage that produced them. Where the project retires the generated surface, it SHALL remove it entire rather than keep some of it, skill in its place.

#### Scenario: The generated skills stay the CLI's own files - must quote the generator's own answer that

- **WHEN** a run reaches the case the requirement names
- **THEN** SHALL quote the generator's own answer that nothing of the project is configured any more, and SHALL keep one hand-owned

#### Scenario: a measurement points at a generated skill

- **WHEN** the answer to a measurement looks like editing a generated skill
- **THEN** the change puts the pointer where this repository owns the file instead, and the skill keeps its generated text

#### Scenario: the number is quoted

- **WHEN** an answer claims the tools did or did not remove the shell habit
- **THEN** it names the measurement window, the count of tool calls, and the count of shell runs that stayed

#### Scenario: the surface is retired

- **WHEN** the project decides the generated instruction files are not its surface
- **THEN** the change removes them whole, quotes the generator's own answer about the unconfigured tool, and leaves one
  hand-written skill whose every step is a tool call

### Requirement: A list of OpenSpec questions answers in one call

The system SHALL answer a list of questions about one OpenSpec project in a single call, each answer under the question that produced it, in the order the caller gave. A call that carries the list and no question of its own SHALL be answered from the list alone. A call that carries both answers the question of its own first, and a question the list also asks is answered once. A call that carries neither SHALL be refused in words that name both arguments and run nothing.

#### Scenario: A list of OpenSpec questions answers in one call - The call is not write anything

- **WHEN** a run reaches the case the requirement names
- **THEN** The call SHALL NOT write anything, whatever the list holds.

#### Scenario: A list of OpenSpec questions answers in one call - A list the answer would not

- **WHEN** a run reaches the case the requirement names
- **THEN** A list the answer would not

#### Scenario: A list of OpenSpec questions answers in one call - fit must be refused whole

- **WHEN** a run reaches the case the requirement names
- **THEN** fit SHALL be refused whole, naming its length, and nothing runs for it.

#### Scenario: A change is picked up after a restart

- **WHEN** one call asks for the open rows, the artifact states, the validation and the counts of one change
- **THEN** four answers come back under four headings from one call, and no shell command ran between them

#### Scenario: The list is the whole call

- **WHEN** a call carries the list of questions and names no question of its own
- **THEN** every element of the list is answered under its own heading, in the order given, and no element of the
  list is refused for want of a question outside it

#### Scenario: Neither a question nor a list

- **WHEN** a call carries neither a question of its own nor a list
- **THEN** the call is refused in words that name the two arguments it could have carried, and 0 commands ran

#### Scenario: The list is too long for one answer

- **WHEN** a list arrives whose answers would not fit the cap the answer is allowed
- **THEN** the call is refused, the refusal names how many questions were asked, and 0 commands ran

#### Scenario: One question of the list is malformed

- **WHEN** one element names an action that does not exist or is missing the argument it needs
- **THEN** that element answers with the refusal the same question would get alone, and the other elements are
  answered

### Requirement: A written row joins the shape of its checklist

The writing door SHALL take the group, the row number, the checkbox and the indent of the Verify continuation from the checklist file it writes into, and it SHALL place the row in the group the call names or, when the call names none, in the last group the file holds. When several rows are written into one checklist, each SHALL sit under the heading of the group its call named, in the order that file's groups are written in, and the strict check of the

#### Scenario: A written row joins the shape of its checklist - checklist must find nothing to say about

- **WHEN** a run reaches the case the requirement names
- **THEN** checklist SHALL find nothing to say about a row number and a group that disagree.

#### Scenario: A file that indents its Verify line keeps that indent

- **WHEN** a row is written into a checklist whose Verify lines are indented by two spaces
- **THEN** the new row's Verify line carries the same two spaces, and the file parses as it did before

#### Scenario: The number follows the group

- **WHEN** a row is added to a group that already holds three rows
- **THEN** the new row carries the group's next number, and no existing row is renumbered

#### Scenario: rows written across two groups in one checklist

- **WHEN** one run writes a row into the second group of a checklist and a row into its third group, in either
  order
- **THEN** each row appears under the heading of the group its call named, and the file's own order of groups is
  not disturbed

#### Scenario: the strict check agrees with the file

- **WHEN** the checklist is checked strictly after rows were written through the door
- **THEN** the check reports no mismatch between a row's leading number and the group heading over it

## REMOVED Requirements



### Requirement: A change may open a capability its project does not hold

A delta whose requirements are all ADDED SHALL be written for a capability the project holds no directory for, and
the answer SHALL name the capability as new and name the archive as what creates its directory under
`openspec/specs/`.

#### Scenario: A delta of added requirements opens a capability

- **WHEN** a call writes a delta whose requirements are all ADDED under a capability name the project holds no directory for
- **THEN** the delta is written inside the change and the answer names the capability as new
