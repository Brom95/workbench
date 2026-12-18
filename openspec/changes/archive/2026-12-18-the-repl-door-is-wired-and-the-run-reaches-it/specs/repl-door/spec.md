## ADDED Requirements

### Requirement: The workbench registers the door it hands the session

Under mode repl the workbench SHALL register one tool named codemode - the door - that runs the script in the
persistent REPL, and the session SHALL be shown that one door as its script door. Under mode on or only the
workbench SHALL register no REPL door, and pi's built-in SHALL keep the session.

#### Scenario: A repl session is shown the workbench's door

- **WHEN** the session's settings name repl and the workbench loads
- **THEN** one tool named codemode stands registered as the session's script door

#### Scenario: An on or only session keeps the built-in door

- **WHEN** the session's settings name on or only
- **THEN** the workbench registers no REPL door and pi's built-in codemode keeps the session

### Requirement: The cell's tool calls reach the host through the session's tool pipeline

A tool call a REPL cell makes SHALL run through the session's tool pipeline with the hooks the session's tools
carry, and SHALL be recorded on the call's result, so the journal and the event hooks name it as they name the
built-in door's nested calls.

#### Scenario: A cell reads a file through the host

- **WHEN** a cell calls the host's read tool
- **THEN** the call runs through the session's tool pipeline and the cell receives the file's text

#### Scenario: The cell's nested call is recorded

- **WHEN** a cell makes a tool call under the repl door
- **THEN** the call is recorded on the result and the session's event hooks name it

### Requirement: Under repl the model is shown the door alone

Under mode repl the session SHALL show the model the codemode door as its only tool declaration: the declarations of
the session's direct tools SHALL leave the model's request, and those tools SHALL stay reachable through the door's
nested calls.

#### Scenario: A repl session's request carries the door alone

- **WHEN** the session's settings name repl and the loadout is prepared
- **THEN** the codemode door's declaration stands in the request and the direct tools' declarations are hidden

#### Scenario: A hidden tool stays reachable through the door

- **WHEN** a repl cell calls a tool whose declaration the loadout hid
- **THEN** the call runs through the door and the cell receives the result