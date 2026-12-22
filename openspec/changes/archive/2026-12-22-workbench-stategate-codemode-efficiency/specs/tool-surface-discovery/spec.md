# Spec Delta

## ADDED Requirements

### Requirement: The finding answer carries the whole reported declaration

When a reported tool reaches the finding answer, the answer SHALL carry the declaration the process reported for that tool: its description, argument names, declared action words and parameter schema. A tool whose declaration the process does not report SHALL still be named as the existing reading names it, without inventing a schema.

#### Scenario: A foreign tool has a parameter schema
- **WHEN** the process reports a tool outside the workbench unit with a description, arguments, action words and a parameter schema, and the finding answer reaches that tool
- **THEN** the answer carries all of those declaration parts and the run need not make a second call to learn the schema

#### Scenario: A reported declaration has no schema
- **WHEN** the process reports a tool without arguments or a parameter schema
- **THEN** the answer names the tool without claiming arguments it did not report
