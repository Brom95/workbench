# Spec Delta

## ADDED Requirements

### Requirement: REPL discovery carries complete tool declarations

The script door SHALL expose the tools it reports to `searchTools` and `api` with each tool's description, argument names, declared action words and parameter schema. A declaration the process did not report SHALL not be invented.

#### Scenario: A script asks discovery for a reported tool
- **WHEN** a REPL script calls `searchTools` or `api` for a tool whose declaration the process reports
- **THEN** the answer carries the reported description, arguments, action words and parameter schema

#### Scenario: A reported tool has no parameter schema
- **WHEN** the process reports a tool without a parameter schema
- **THEN** discovery names the tool without claiming a schema it does not carry

### Requirement: An unchanged REPL catalog is synchronized once

A persistent REPL SHALL reuse the catalog it already synchronized while the reported tool declarations are unchanged, and SHALL synchronize a changed declaration before the next cell runs. Call records, pending calls and cancellation SHALL remain isolated to their own cell.

#### Scenario: The next cell has the same declarations
- **WHEN** a persistent REPL receives another cell and the reported declarations are unchanged
- **THEN** the child is not sent the catalog again, and the earlier cell's call records are not carried into it

#### Scenario: A declaration changes between cells
- **WHEN** a reported tool's description, arguments, action words or parameter schema changes between cells
- **THEN** the next cell receives the changed catalog and discovery answers with it
