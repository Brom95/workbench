## MODIFIED Requirements

### Requirement: A store is a named argument, not a copied flag

For every OpenSpec question whose CLI accepts a store, the system SHALL take the store as an argument of the call,
written inside the action's own arguments or at the top of the call, and put it where the CLI expects it. Where the CLI
has no store flag, the system SHALL refuse the argument and say so, and nothing runs. The system SHALL answer which
stores are registered on the machine, in the CLI's own words, as one read question.

#### Scenario: One question, one store, no prose

- **WHEN** a call asks about a change that lives in a registered store
- **THEN** the call carries the store as its own argument, and the answer names the store it answered from

#### Scenario: A store given to a command that has none

- **WHEN** a call passes a store to `store list`, to `templates`, or to `init`
- **THEN** the call is refused naming the action, and 0 commands run

#### Scenario: The machine has no stores

- **WHEN** the agent asks which stores are registered
- **THEN** one call returns the CLI's own empty answer, and no second question is needed to be sure

#### Scenario: A store written beside the action is used, not refused

- **WHEN** a call names a registered store next to `action` instead of inside `args`
- **THEN** the answer is read from that store's repository and names the root it came from, and no refusal is returned

## ADDED Requirements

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

### Requirement: The archive's changes are listable in one call

Asked the active-change question with the archived flag, the read door SHALL list each archived change with its row
counts and say for each whether every row is closed. A change moved without a checklist SHALL be named as such rather
than counted as finished work.

#### Scenario: Finished work is told from an archive that left rows open

- **WHEN** the archived list covers one change whose rows are all closed and one that leaves a row open
- **THEN** the answer marks the first as finished work and names the open count of the second, with no archived change
  omitted

#### Scenario: A moved directory holds no checklist

- **WHEN** an archived directory carries a proposal and no `tasks.md`
- **THEN** the answer names it as an archive holding no checklist and counts no rows for it

### Requirement: A per-artifact question about finished work names what the door can answer

For a change that lives only in the archive, the read door SHALL refuse the status, linked, validation and instructions
questions in words naming the archived directory and the row question it does answer there, and SHALL run no command for
the refused question.

#### Scenario: The status question is asked of an archived change

- **WHEN** the status question names a change the project has archived
- **THEN** the refusal quotes that directory and the row question the door answers there, and 0 commands run
