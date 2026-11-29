## ADDED Requirements

### Requirement: A standing reading finds the agent home the machine reports

A standing reading of a run's records SHALL take the agent home from the machine it runs on - a name the operator
can set, otherwise the agent home under the current user's home directory - and SHALL NOT carry a particular
person's home directory in its source. Where that home holds no records, the reading SHALL refuse and name the
path it looked for and what it found there.

#### Scenario: A reading answers another machine's records

- **WHEN** a session reading is run with the agent home set to a directory holding a record
- **THEN** it answers about that record, and names the path it read

#### Scenario: An empty home is named, not invented

- **WHEN** the agent home the reading resolves holds no session records
- **THEN** the reading refuses, naming the path it looked for and what stood there, and no default path belonging to someone else is tried
