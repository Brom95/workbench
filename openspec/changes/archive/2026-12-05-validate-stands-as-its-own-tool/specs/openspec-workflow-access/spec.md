## ADDED Requirements

### Requirement: The validation question has a tool named for it

The machine SHALL register a tool named for the project's OpenSpec validation question. It SHALL answer the
validation of one named item or of the whole tree, SHALL take the strict check and the store in the same
argument words the query tool's validation action takes, and SHALL answer with the same verdict, the same
stamp of the command that ran and the same per-item verdicts that action gives.

#### Scenario: One change named

- **WHEN** the tool is asked to validate a named change
- **THEN** the answer is the CLI's own verdict for that change and names the command that ran

#### Scenario: The whole tree asked

- **WHEN** the tool is asked with no item named
- **THEN** the whole tree is validated and the answer carries the CLI's own counts

#### Scenario: The description names the call it replaces

- **WHEN** an agent reads the tool's description before calling it
- **THEN** the description names `openspec validate` as the shell call the tool stands in for

## MODIFIED Requirements

### Requirement: A shell run of a covered question meets the tool pointer first

The system SHALL notice a shell run that puts an OpenSpec CLI verb the tools already answer at a command position, and
on its first attempt SHALL NOT let it run: the answer returned instead names the tool and the exact call that asks the
same question. A verb the tools do not answer SHALL never be blocked, and a repeated run of the same command SHALL go
through with one journal line saying the pointer was read and the run was made anyway.

#### Scenario: validate asked of the shell

- **WHEN** a shell run executes `openspec validate <change> --type change --strict`
- **THEN** nothing spawns, and the answer carries `openspec_validate` with the change name and the strict knob
  among its own arguments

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
