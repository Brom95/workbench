## MODIFIED Requirements

### Requirement: The workbench registers the door it hands the session

Under mode repl the workbench SHALL register one tool named codemode - the door - that runs the script in the
persistent REPL, and the session SHALL be shown that door as its script door. The mode is a setting and is not
answerable while an extension loads, so the workbench SHALL read it where it is answered and put the door up there;
a reading that answers nothing waits for the next. Under on or only the workbench SHALL register no REPL door, and
pi's built-in SHALL keep the session.

#### Scenario: A repl session is shown the workbench's door

- **WHEN** the session's settings name repl and the session's first run begins
- **THEN** one tool named codemode stands registered as the session's script door

#### Scenario: A mode that is not yet answered puts no door up

- **WHEN** the workbench loads and the harness has not answered this session's mode
- **THEN** no door is put up on that reading, and the next reading decides

#### Scenario: An on or only session keeps the built-in door

- **WHEN** the session's settings name on or only
- **THEN** the workbench registers no REPL door and pi's built-in codemode keeps the session

#### Scenario: The registration is read back from the host's registry

- **WHEN** the door is put up
- **THEN** the journal names how many names the host's registry holds and says whether it carries codemode

## ADDED Requirements

### Requirement: The door stands in the set the harness declares

Registering a tool is not declaring it. Under mode repl the workbench SHALL put its own door into the set of tools
the harness declares to the model, because the built-in that takes this step under `only` stands disabled for a repl
session. The workbench SHALL read that set back after the call and SHALL say in the journal whether the door stands
in it, for the harness reports success for a declared name it drops.

#### Scenario: A repl session's declared set carries the door

- **WHEN** a repl session begins with a declared set that names no script door
- **THEN** the workbench's door stands in that set, read back after the call

#### Scenario: A harness that cannot change the declared set is answered in the journal

- **WHEN** the harness offers no call to change the declared set
- **THEN** the journal says the workbench could not put its door in and that the session is left without a callable door

### Requirement: A run that writes its call as text is answered inside the run

A session that writes its calls from a script - under `only` and under `repl` alike - SHALL be answered inside the
run when it writes a whole tool call as text instead of making the call. The answer SHALL name the call and the form
the script reaches it in, and SHALL name no form for a name the session's script does not declare.

#### Scenario: A repl run writes a call as text

- **WHEN** a repl session's run writes a whole tool call as text and makes no call
- **THEN** the run is answered inside the run, naming the call and the form its script reaches it in

#### Scenario: The session's one standing declaration is not a hidden call

- **WHEN** a repl session writes a call of the one tool its script declares
- **THEN** no correction is made for it, the tool standing in the declared set

#### Scenario: A written name is read through either separator

- **WHEN** a written call names a tool through the dotted shape the doors teach or the underscored shape the bridge's
  protocol writes
- **THEN** both read as the same tool, and the answer names its form