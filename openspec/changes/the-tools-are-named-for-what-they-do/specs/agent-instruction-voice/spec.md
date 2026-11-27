# agent-instruction-voice delta

## REMOVED Requirements

### Requirement: Composed standing text names no tool a run is not shown

The standing rules an extension composes SHALL NOT name a tool the session is not shown. Where a rule concerns such a
tool, the composed text SHALL name the way a run finds it, and the tool's name SHALL stay in its registration and in
the catalog line the run-start message carries.

#### Scenario: A rule concerns a tool the session is not shown

- **WHEN** a standing rule is written about a tool that is registered deferred
- **THEN** the composed text names the work that tool answers without printing its name, and the guard that reads the
  composed text names every tool name it finds standing there

#### Scenario: A door joins or leaves the deferred set

- **WHEN** a tool is added to or dropped from the deferred set
- **THEN** no standing rule has to change to keep the name true, because no standing rule carried it

#### Scenario: A name is left in the standing text

- **WHEN** a composed rule prints the name of a deferred tool
- **THEN** the guard reading the composed text fails and names that tool, because a name the session is not shown goes
  stale the day a door is added or dropped and is paid on every request of every project the extension is loaded in

Reason: its name, or the name of one of its scenarios, called a tool a door. The requirement stands under a name that says what it is about.

## ADDED Requirements

### Requirement: Composed standing text names no tool hidden from the run

The standing rules an extension composes SHALL NOT name a tool the session is not shown. Where a rule concerns such a
tool, the composed text SHALL name the way a run finds it, and the tool's name SHALL stay in its registration and in
the catalog line the run-start message carries.

#### Scenario: A rule concerns a tool the session is not shown

- **WHEN** a standing rule is written about a tool that is registered deferred
- **THEN** the composed text names the work that tool answers without printing its name, and the guard that reads the
  composed text names every tool name it finds standing there

#### Scenario: A tool joins or leaves the deferred set

- **WHEN** a tool is added to or dropped from the deferred set
- **THEN** no standing rule has to change to keep the name true, because no standing rule carried it

#### Scenario: A name is left in the standing text

- **WHEN** a composed rule prints the name of a deferred tool
- **THEN** the guard reading the composed text fails and names that tool, because a name the session is not shown goes
  stale the day a tool is added or dropped and is paid on every request of every project the extension is loaded in
