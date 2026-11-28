## ADDED Requirements

### Requirement: The standing rules carry the order a run walks before writing code

The standing rules SHALL state the order a run walks before writing code - whether it is needed at all, whether this
code already holds it, whether the standard library or the platform does it, whether an installed dependency does it,
whether one readable line does it, and only then the minimum that works - and SHALL name what is never cut.

#### Scenario: A run writes what the codebase already has

- **WHEN** a run is about to add a thing this repository or the platform already provides
- **THEN** it uses what exists and says in one line what it did not build

#### Scenario: A run cuts something it must not cut

- **WHEN** the smallest change would remove validation at a trust boundary, error handling that prevents data loss,
  security, accessibility, or something the reader asked for
- **THEN** that part stays, and the rule's own list is what says so

#### Scenario: A report says what was not checked

- **WHEN** a run reports work to the reader
- **THEN** the report names what was skipped or not checked, beside what is unfinished and whose decision it is