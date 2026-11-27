## ADDED Requirements

### Requirement: The shape guard refuses a cut requirement and a scenario named after its requirement

The guard over the shape of what this repository writes down SHALL fail on a scenario heading that repeats the name of
its requirement, on a WHEN line that names no case, and on a requirement body that stops where another sentence begins.
Damage the guard has found may stand in a dated register, and the guard SHALL fail on any figure that register does not
name.

#### Scenario: A scenario heading is a piece of its requirement's sentence

- **WHEN** a spec or a delta carries a scenario named "the requirement's name - a fragment of it"
- **THEN** the guard fails and names that scenario together with the requirement it was cut out of

#### Scenario: A WHEN line stands in for the case

- **WHEN** a scenario's WHEN line points back at its own requirement instead of naming a case an implementation
  could get wrong
- **THEN** the guard fails naming the scenario, because no behaviour the reader can name would fail it

#### Scenario: Known damage is carried in a dated register

- **WHEN** the capability specs hold damage the register names, and a repair makes one entry's text whole
- **THEN** the suite stays green over the entries still owed and fails naming the entry whose text no longer shows the
  damage it records
