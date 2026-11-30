## ADDED Requirements

### Requirement: A store named as a directory is refused before anything is touched

The recording door SHALL match a store argument against the stores the machine registers. An argument naming a
directory instead SHALL be refused, and the refusal SHALL list the stores the machine knows and state that nothing
was read or written.

#### Scenario: A path where an id was expected

- **WHEN** a call names a store by a directory path
- **THEN** the call is refused, the answer lists the registered stores and says nothing was read or written, and no
  file or directory is created in any store

### Requirement: An answer names the store its files came from

An answer about a row, a note or a status SHALL name the store whose files produced it. Where the subject stands in
no store, the answer SHALL name the stores it looked into rather than count rows that do not exist.

#### Scenario: A change that stands nowhere

- **WHEN** a call asks about a change that is in none of the stores
- **THEN** the answer names the stores it looked into and carries no counts of rows

#### Scenario: A change that stands in a named store

- **WHEN** a call answers about a row or a status of a change that stands in a store
- **THEN** the answer names that store beside the counts
