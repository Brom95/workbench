# repl-door Specification

## Purpose

The repl mode of the codemode block and the door it hands a session: one tool named `codemode` running the script
in a persistent REPL, with the state, the bounds and the guarded writes that door stands on. The requirements below
stand the mode in the settings, the isolated child the REPL keeps its state in, the guarded doors a write passes,
and the workbench readings that report the session's mode from it.

## Requirements

### Requirement: The codemode settings block names a repl mode

The settings value `codemode.mode` SHALL accept `repl` beside `on` and `only`. A session whose settings name
`repl` SHALL be handed one door named `codemode` that runs the script in a persistent REPL, and pi's built-in
codemode SHALL stand disabled for that session. A session named `on` or `only` SHALL receive the built-in door
untouched.

#### Scenario: The settings name repl

- **WHEN** settings.json holds `codemode.mode: "repl"`
- **THEN** the session is handed the persistent REPL door under the tool name `codemode`, and the built-in codemode
  stands disabled for the session

#### Scenario: The settings name on or only

- **WHEN** settings.json holds `codemode.mode: "on"` or `"only"`, or the value is absent
- **THEN** the session receives the built-in codemode door as it stands today, and no REPL process is started

#### Scenario: The installer keeps the two settings in step

- **WHEN** the installer runs while the mode is `repl`
- **THEN** the agent home's extensions carry `-builtin:codemode`, and when the mode leaves `repl` that entry is
  removed again and no other setting in the file is touched

### Requirement: The REPL keeps its state in an isolated child process

The REPL SHALL run in a child process isolated from the workbench process, with the Node.js runtime, top-level
await, and state preserved across calls of one session. The REPL SHALL be reset when the working directory changes,
when its environment configuration changes, and when its memory bound is exceeded, and a reset SHALL be answered
with a notice that names the reason. One call SHALL be bounded by a timeout the call or the settings name.

#### Scenario: State survives between turns

- **WHEN** one call defines a value and a later call in the same session reads it
- **THEN** the later call sees the value, and no re-declaration is needed

#### Scenario: The working directory changes under the session

- **WHEN** a call arrives whose working directory differs from the one the running REPL was spawned in
- **THEN** the REPL is reset, the notice names the change, and the new REPL runs in the new directory

#### Scenario: The memory bound is exceeded

- **WHEN** a call pushes the REPL over its memory bound
- **THEN** the REPL is reset, the answer carries the notice, and the next call runs in a fresh REPL

### Requirement: Writes from the REPL pass through the guarded doors

A write to the repository from inside the REPL SHALL pass through the workbench's guarded write doors; the REPL's
direct surface SHALL be limited to what the door description names. The door description SHALL say what the REPL
reaches directly and what routes through a guarded call.

#### Scenario: The script writes a file the guards watch

- **WHEN** a REPL call writes to a path under a guarded root
- **THEN** the write passes the guard like any other written call, and a refusal leaves the file unchanged

#### Scenario: The door description carries the shape

- **WHEN** the standing text is read against a repl session
- **THEN** it carries the repl door's description: the call shape, the memory bound, the timeout, and the split
  between the direct surface and the guarded doors

### Requirement: The workbench's readings recognize the repl mode

The mode detection, the init check and the mode notice SHALL read the value `repl` and report the session's mode
from it, and the codemode event hooks - the journal record, the parse-failure line, the bound notice - SHALL keep
working for calls under the new door, which answers under the tool name `codemode`.

#### Scenario: The init check reads a repl session

- **WHEN** the init check runs on a session whose settings name `repl`
- **THEN** the check reports the mode `repl` as held and does not report MISSING for the codemode block

#### Scenario: A script under the new door never parses

- **WHEN** a call under the repl door comes back carrying the failure shape and a parser's complaint
- **THEN** the answer carries the same advice line the built-in door's calls receive, and the journal names the call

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
