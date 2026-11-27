## ADDED Requirements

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

## MODIFIED Requirements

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
