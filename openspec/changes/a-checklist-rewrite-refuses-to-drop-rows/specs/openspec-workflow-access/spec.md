# openspec-workflow-access delta

## ADDED Requirements

### Requirement: A checklist rewrite keeps the rows it already holds

The writing door SHALL refuse a `tasks.md` rewrite that would drop a row the checklist already holds, closed or open,
naming each row it would lose with its number, its state, its criterion and its evidence, and it SHALL write no byte.
A rewrite that carries those rows whole is written, and its answer SHALL say the record beside the checklist was
checked against the checklist.

#### Scenario: A rewrite that would drop a closed row is refused

- **WHEN** a call writes a checklist whole and its content omits the number of a row the file already holds
- **THEN** the call is refused, tasks.md keeps every byte it had, and the answer names that row's number, whether it was closed, its Verify line and its evidence

#### Scenario: A rewrite that carries the rows whole is accepted, and says the record was checked

- **WHEN** the content holds every row number the file holds and adds a heading of its own
- **THEN** the file is written, and the answer names how many record entries match a row of the new checklist and any entry whose row the new checklist does not hold

#### Scenario: A checklist the change does not hold yet is written whole

- **WHEN** the change has no tasks.md and a call writes one
- **THEN** the checklist is written as it was before this requirement, with no row guard to pass
