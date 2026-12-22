# stategate-script-door Specification Delta

## ADDED Requirements

### Requirement: The built-in script-only session's text carries the generic call shape

Under mode `only`, pi-stategate SHALL patch the session's text with the generic call-shape part: the script body, the call form, failure and bound behavior, the globals a script holds, what a failed script leaves behind, and the memory bound. It SHALL name no tool besides the file-reading call, the finding answer and the base calls. The workbench SHALL compose no call-shape part.

#### Scenario: A built-in only session reads the generic call shape

- **WHEN** the session's settings name `only` and the request text is composed
- **THEN** pi-stategate's teaching block carries the script body, call form, globals, failure behavior and memory bound, and names no third tool

#### Scenario: An on session gets no stategate call-shape patch

- **WHEN** the session's settings name `on`
- **THEN** pi-stategate adds no generic call-shape block and leaves the built-in session text untouched

#### Scenario: A repl session keeps its own description

- **WHEN** the session's settings name `repl`
- **THEN** the teaching block carries the repl door's description and no second generic built-in-only copy

#### Scenario: The workbench composes no call-shape part

- **WHEN** the workbench standing prompt is composed for any measured mode
- **THEN** it carries its rules blocks and no codemode/repl call-shape part, and pi-stategate owns the part
