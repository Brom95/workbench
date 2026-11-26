## ADDED Requirements

### Requirement: A change name is claimed by the act that opens it

The door over a new change MUST claim the name in the same act that fills it: it asks the OpenSpec command to create the named change and reads that command's own refusal of a name already held. It MUST NOT look for the name and then create it, and it MUST NOT create the change directory itself. The answer for a taken name names the change, names the path where the name is held, and says nothing was created.

#### Scenario: A name already held

- **WHEN** the door is asked to open a change whose change directory already stands
- **THEN** the door attempted exactly one claim, through the OpenSpec command
- **AND** the answer says the name already exists and names the path it is held at
- **AND** the answer reports that nothing was created
- **AND** the directory that stood keeps what it held

#### Scenario: A name nobody holds

- **WHEN** the door is asked to open a clean kebab-case name
- **THEN** the OpenSpec command is what creates it, in one call
- **AND** the answer reports the change created
