## ADDED Requirements

### Requirement: A skill body names the calls its procedure uses

The machine SHALL carry one named table pairing each of its skills with the calls that skill's procedure reaches for, and a check SHALL read every paired skill body against its row of that table. A body that does not name a call the table pairs with it fails the check and is named with the call it left out. A call the table pairs with a skill SHALL be a call a session of this machine can write, and the table names no call a procedure does not use.

#### Scenario: A body leaves out a call its procedure uses

- **WHEN** the check reads a skill whose procedure starts a step in the background and takes its result later, and the body names none of the calls that start, weigh and take that step
- **THEN** the check fails naming the skill and each call the body left out

#### Scenario: A table names a call no session can write

- **WHEN** the table pairs a skill with a call the session's own tool surface does not carry
- **THEN** the check fails naming the pair, because the procedure would reach for a call its run cannot write

#### Scenario: A skill whose procedure uses no named call

- **WHEN** a skill carries a procedure that asks no call of this machine - a reading of a file, a weighing written in prose
- **THEN** the table names no call for it and the check answers that skill as paired with nothing
