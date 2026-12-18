## ADDED Requirements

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