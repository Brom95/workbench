## ADDED Requirements

### Requirement: A store whose root the checkout no longer holds is named where stores are read

The reading that lists the OpenSpec stores this machine registers SHALL name every registered store whose root is
not a directory on this machine, say what a call naming that store cannot answer, and name the command-line verbs
that check the registration and that forget it without deleting files.

#### Scenario: A registration outlives the directory it points at

- **WHEN** the registry holds a store whose root is not a directory on this machine and a run asks which stores
  exist
- **THEN** the answer names that store and its root, says that a call naming it reads nothing, and names
  `openspec store doctor <id>` and `openspec store unregister <id>`
- **AND** the stores whose roots stand are listed unchanged

#### Scenario: Every registered root stands

- **WHEN** every registered store's root is a directory on this machine
- **THEN** the answer lists the stores and adds no word about a missing root