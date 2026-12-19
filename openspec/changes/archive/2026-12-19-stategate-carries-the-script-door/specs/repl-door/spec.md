# repl-door Specification

## MODIFIED Requirements

### Requirement: The workbench's readings recognize the repl mode

The mode detection and the journal hooks SHALL read `repl` and report the session's mode from it, and the journal
record and the bound notice SHALL keep working for calls under the door, which answers under the tool name
`codemode`. The mode notice, the parse-failure advice and the init check's verdict on the codemode block stand in
pi-stategate.

#### Scenario: The init check reads a repl session

- **WHEN** the init check runs on a session whose settings name `repl`
- **THEN** the check reports the workbench's own stand-up and names no verdict on the codemode settings block

#### Scenario: A script under the new door never parses

- **WHEN** a call under the repl door comes back carrying the failure shape and a parser's complaint
- **THEN** the journal names the call it records, and the advice line the answer carries stands in pi-stategate

#### Scenario: A call under the door is recorded by the journal

- **WHEN** a cell makes a tool call under the door and the step runs into the machine's bound
- **THEN** the journal names the call and the answer the run reads says the step was stopped by the bound

## REMOVED Requirements

### Requirement: The codemode settings block names a repl mode

**Reason**: the settings block and the built-in-door coordination belong to the door, which now stands in its own package.
**Migration**: stands under pi-stategate-script-door as "The codemode settings block names a repl mode".

### Requirement: The REPL keeps its state in an isolated child process

**Reason**: the REPL runtime moves to pi-stategate with the door that spawns it.
**Migration**: stands under pi-stategate-script-door as "The REPL keeps its state in an isolated child process".

### Requirement: The workbench registers the door it hands the session

**Reason**: the door registers from pi-stategate now; the workbench registers no door.
**Migration**: stands under pi-stategate-script-door as "pi-stategate registers the door it hands the session".

### Requirement: The cell's tool calls reach the host through the session's tool pipeline

**Reason**: the cell-to-host routing is the runtime's own behaviour and moves with it.
**Migration**: stands under pi-stategate-script-door under the same name.

### Requirement: Under repl the model is shown the door alone

**Reason**: the loadout decision is the carrier's, and the carrier stands with the door in pi-stategate.
**Migration**: stands under pi-stategate-script-door under the same name.

### Requirement: The door stands in the set the harness declares

**Reason**: putting the door into the declared set is the door extension's step now.
**Migration**: stands under pi-stategate-script-door under the same name.

### Requirement: A run that writes its call as text is answered inside the run

**Reason**: the correction answers a script-door session's misfire and travels with the door's advices.
**Migration**: stands under pi-stategate-script-door under the same name.

### Requirement: The standing text carries the repl door's description

**Reason**: the door's teaching now rides a block pi-stategate patches into the session's text, so the workbench composes no repl variant of it.
**Migration**: stands under pi-stategate-script-door as "The session's text carries the repl door's description".

### Requirement: The standing text teaches the cell to hold its own processes

**Reason**: the teaching describes the runtime pi-stategate carries.
**Migration**: stands under pi-stategate-script-door as "The session's text teaches the cell to hold its own processes".

### Requirement: The REPL carries a persistent package directory

**Reason**: the env directory belongs to the runtime that moves to pi-stategate.
**Migration**: stands under pi-stategate-script-door as "The REPL carries a persistent package directory"; its standing-text sentence stands as "The session's text names the persistent package directory".

### Requirement: The door answers a second call by waiting for the first

**Reason**: the queue is the runtime's own behaviour.
**Migration**: stands under pi-stategate-script-door under the same name; its standing-text sentence stands as "The session's text names the queueing of calls".

### Requirement: The door honours the cell's options line

**Reason**: the marker is read by the door that runs the cell.
**Migration**: stands under pi-stategate-script-door under the same name; its standing-text sentence stands as "The session's text teaches the cell's options line".

### Requirement: The stateful tools are the foundation the runtimes stand on

**Reason**: the stateful tools and the persistent-environment core move with the runtimes.
**Migration**: stands under pi-stategate-script-door under the same name.

### Requirement: The door carries an optional runtime argument

**Reason**: the runtime dispatch is the door's own behaviour.
**Migration**: stands under pi-stategate-script-door under the same name.

### Requirement: Each runtime is a persistent child with its own state

**Reason**: the runtime children move with the door.
**Migration**: stands under pi-stategate-script-door under the same name.

### Requirement: Non-JS runtimes carry no tool bridge

**Reason**: the bridge belongs to the runtime that moves.
**Migration**: stands under pi-stategate-script-door under the same name.

### Requirement: The python runtime carries a persistent venv

**Reason**: the venv stands under the env directory the runtime carries.
**Migration**: stands under pi-stategate-script-door under the same name.

### Requirement: The limits and the marker are shared

**Reason**: the bounds and the marker belong to the runtimes that move.
**Migration**: stands under pi-stategate-script-door under the same name.

