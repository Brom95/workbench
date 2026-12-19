# repl-door Specification

## Purpose

The repl mode of the codemode block and the door it hands a session: one tool named `codemode` running the script
in a persistent REPL, with the state and the bounds that door stands on. The requirements below stand the mode in
the settings, the isolated child the REPL keeps its state in, the door's description the standing text carries,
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

### Requirement: The standing text carries the repl door's description

The composed text a repl session is greeted with SHALL name the door's call shape, its memory bound and its
per-cell timeout, and SHALL name no guarded write surface: the description promises what the runtime holds. The
door's own description stands filled from the same reading, so no second copy of the shape exists.

#### Scenario: A repl session reads its door's description

- **WHEN** the standing text is composed for a repl session
- **THEN** it names the call shape, the memory bound and the per-cell timeout, and carries no sentence promising a
  guarded surface

#### Scenario: The door's description is filled from the same reading

- **WHEN** the codemode door under repl composes its own description
- **THEN** it carries the same sentences the standing text carries for the door

### Requirement: The standing text teaches the cell to hold its own processes

The composed text a repl session is greeted with SHALL teach that a process the cell spawns - a shell, an
interpreter, a worker - stands in a variable the REPL keeps between calls, SHALL say a reset clears the held
processes with its notice, and SHALL name the wiring a held process needs as one pattern. The built-in door's
variant carries no such teaching: a built-in codemode script runs stateless per call in the sandbox.

#### Scenario: A repl session reads the teaching

- **WHEN** the standing text is composed for a repl session
- **THEN** it names the held-process capacity, the reset's clearing of it, and the wiring pattern

#### Scenario: A built-in session is taught nothing of it

- **WHEN** the standing text is composed for an on or only session
- **THEN** it carries no sentence teaching the held-process capacity

### Requirement: The REPL carries a persistent package directory

A repl session's door SHALL run its REPL with one persistent env directory under the agent home, and a package
installed into that directory SHALL stand across the REPL's resets and across sessions, importing bare from the
cell. The standing text's repl variant SHALL name the directory in one sentence; the built-in door's variant
SHALL carry no such sentence.

#### Scenario: The default deps name the directory

- **WHEN** the default deps are read for a repl session
- **THEN** the env directory provider answers one directory under the agent home

#### Scenario: A package installed under the directory outlives the REPL

- **WHEN** a cell installs a package under the env directory, the REPL resets, and a fresh REPL imports the package
- **THEN** the import resolves from the env directory and the cell receives the package's own export

#### Scenario: A repl session reads the teaching

- **WHEN** the standing text is composed for a repl session
- **THEN** it names the env directory and that packages installed under it stand across resets and sessions

#### Scenario: A built-in session is taught nothing of it

- **WHEN** the standing text is composed for an on or only session
- **THEN** it carries no sentence naming the env directory

### Requirement: The door answers a second call by waiting for the first

A call that arrives at a repl session's door while the session's REPL runs another cell SHALL join the session's
queue and SHALL run in the same REPL when the active cell settles, seeing the state that cell left. The door SHALL
NOT answer a waiting call with a refusal, and each call's timeout SHALL bound its own execution and not the wait
before it. The standing text's repl variant SHALL name the queueing in one sentence; the built-in door's variant
SHALL carry no such sentence.

#### Scenario: Two calls of one turn

- **WHEN** a session sends a second codemode call while the first still runs
- **THEN** the second waits, runs in the same REPL after the first, sees the state the first left, and neither
  answer carries a busy refusal

#### Scenario: The runtime closes while a call waits

- **WHEN** the runtime is closed while a call stands queued
- **THEN** the waiting call answers the closed-runtime error

#### Scenario: A repl session reads the teaching

- **WHEN** the standing text is composed for a repl session
- **THEN** it names that the calls of one turn run one after the other in the same REPL

#### Scenario: A built-in session is taught nothing of it

- **WHEN** the standing text is composed for an on or only session
- **THEN** it carries no sentence naming the queueing

### Requirement: The door honours the cell's options line

The door reads a repl cell's first line: a `// @options:` marker's `timeout_ms` SHALL reach the runtime as that
call's timeout. The door carries the one field it honours and SHALL refuse a marker it cannot honour - naming
another door's field, carrying malformed JSON, or carrying a timeout outside a positive integer up to the runtime's
bound - with a refusal naming the marker's shape, and no cell runs.

#### Scenario: A cell names its wait

- **WHEN** a repl cell's first line carries `// @options: {"timeout_ms": 86400000}`
- **THEN** the runtime arms that call's timeout at 86400000 ms and the cell runs under it

#### Scenario: A marker names a field of another door

- **WHEN** a cell's marker carries `max_output_tokens`
- **THEN** the call answers the refusal naming the one field the door carries, and no cell runs

#### Scenario: A malformed marker

- **WHEN** a cell's first line carries a `// @options:` line whose JSON is malformed
- **THEN** the call answers the refusal naming the marker's shape, and no cell runs

#### Scenario: The standing text teaches the marker

- **WHEN** the standing text is composed for a repl session
- **THEN** it teaches the marker beside the bound it names, and the built-in variant stays as it stands

### Requirement: The stateful tools are the foundation the runtimes stand on
The workbench SHALL carry stateful tools - bash, python, js - each a persistent, configurable
execution environment created with configuration (cwd, parameters) and usable across calls. They
SHALL share one persistent-environment core: spawn and keep a child, a FIFO queue, the per-cell
timeout, a memory watch that resets on the bound, and output framing. The codemode runtimes SHALL
be initialised lazily from the same code and the same procedures.

#### Scenario: A stateful tool stands across calls
- **WHEN** a stateful tool is configured with a cwd and used across calls
- **THEN** each call runs in the same persistent environment and sees the state the previous call
  left.

#### Scenario: A runtime is initialised lazily from the stateful tool's code
- **WHEN** the first cell of a runtime arrives
- **THEN** the door lazily initialises that runtime's stateful tool and runs the cell in it, using
  the same code and procedures.

### Requirement: The door carries an optional runtime argument
The codemode door's execute takes an optional `runtime` field naming the language the cell speaks:
`js` by default, `python`, `bash`. The door SHALL dispatch the cell to a persistent child of that
runtime. An unknown runtime SHALL answer a refusal naming the allowed values.

#### Scenario: A python cell runs in a python child
- **WHEN** a cell is sent with `runtime: "python"`
- **THEN** the door lazily initialises the python stateful environment and the cell's source is
  execed in its persistent namespace, and the answer comes back in the door's shape.

#### Scenario: A bash cell runs in a bash child
- **WHEN** a cell is sent with `runtime: "bash"`
- **THEN** the door lazily initialises the bash stateful environment and the cell's source runs as
  a command in the persistent shell, and the answer comes back in the door's shape.

#### Scenario: An unknown runtime is refused
- **WHEN** a cell is sent with a runtime the door does not carry
- **THEN** the door answers a refusal naming `js`, `python`, `bash` and runs no cell.

#### Scenario: An unavailable runtime is refused by name
- **WHEN** a cell names a runtime whose interpreter or shell is not on the machine's PATH
- **THEN** the door answers a refusal naming the missing runtime and runs no cell.

### Requirement: Each runtime is a persistent child with its own state
The door SHALL hold at most one persistent child per runtime per session. A cell's state SHALL
stand in that runtime's child across calls. Calls to the same runtime SHALL chain FIFO; calls to
different runtimes SHALL run in parallel.

#### Scenario: A python variable stands across cells
- **WHEN** a python cell declares a variable and a later python cell reads it
- **THEN** the later cell reads the variable the earlier cell left.

### Requirement: Non-JS runtimes carry no tool bridge
A python or bash cell SHALL NOT carry the tool bridge, the discovery globals, or the images. The
js runtime SHALL stand as it stands: bridge, discovery, images, the `@options` marker.

#### Scenario: A python cell reaching for tools finds nothing
- **WHEN** a python cell references the tool bridge
- **THEN** the cell errors naturally - the global is not there.

#### Scenario: The js runtime keeps its bridge
- **WHEN** a JS cell calls a host tool through the bridge
- **THEN** the call answers as it answers today.

### Requirement: The python runtime carries a persistent venv
The python environment SHALL run under a virtual environment created on first use, under the env
directory, the symmetrical stand of the node `$REPL_ENV` directory. A package installed with pip
under it SHALL stand across resets and sessions and import bare.

#### Scenario: A python package stands across sessions
- **WHEN** a python cell installs a package with pip and a later session's python cell imports it
- **THEN** the import answers bare, from the persistent venv.

### Requirement: The limits and the marker are shared
The memory bound, the per-cell timeout, the `@options` marker and its refusal shapes SHALL stand
across every runtime.

#### Scenario: The marker's timeout cuts a python cell
- **WHEN** a python cell carries a `@options` marker with a `timeout_ms` and the cell overruns it
- **THEN** the cell is cut at the named bound and the cut names the bound and the preserved state.
