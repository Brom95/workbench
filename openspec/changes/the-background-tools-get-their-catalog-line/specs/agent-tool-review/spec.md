## ADDED Requirements

### Requirement: The check over the catalog reads the tools this repository registers

The check that guards the run-start catalog SHALL read its set of names from what this repository's extension
registers - the names the registration hands to the harness - beside the tools the process reports, so a ready-made
tool added here without a line and a tag fails that check at the commit that added it.

#### Scenario: A tool added here is in the guarded set without a list being updated

- **WHEN** this repository's extension registers a ready-made tool and the check runs over the names the
  registration hands to the harness
- **THEN** the check names that tool and the tail line carrying it, and no list written by hand had to be changed
  first

#### Scenario: The group and the tag are written and the check goes quiet

- **WHEN** the catalog carries a line for that tool and its tag names the shell work it takes over
- **THEN** the check answers no tail line for the names this repository registers