## MODIFIED Requirements

### Requirement: The doors that write take the root argument the doors that read take

openspec_write, openspec_row_close, openspec_work and openspec_change SHALL take the same root argument
openspec_query takes - a registered store id, the name of a sub-project that holds an `openspec/`, or a repository
path - and SHALL run their command in that root rather than in the session's own directory. Every entry of a batch
question SHALL carry its own.

#### Scenario: A batch entry carries its own store

- **WHEN** one call asks several questions and each entry names a store
- **THEN** every answer comes from the root that entry named, and each answer names the root it came from

#### Scenario: A change opened or archived through a store name lands in that store's repository

- **WHEN** a call opens or archives a change and names a registered store instead of a directory
- **THEN** the change is created or moved under that store's `openspec/changes/`, the CLI command named in the
  answer carries the store, and the answer names the root it worked in

#### Scenario: A store one door cannot resolve is named, not guessed around

- **WHEN** a door is given a store id it cannot resolve
- **THEN** the refusal names that store and the ids the machine registers, and no command runs in a directory the
  call did not name
