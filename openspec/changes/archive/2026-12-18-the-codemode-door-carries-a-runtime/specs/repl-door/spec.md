## ADDED Requirements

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