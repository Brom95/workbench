## ADDED Requirements

### Requirement: The analysis reads what the run was given and may name a skill or an installable extension

The skill that carries how a session analysis is run SHALL name the trigger mechanism among what it reads from the
session's own record, and SHALL include a skill carried by a named trigger and an extension prepared for another
machine among the shapes an outcome takes. Costs it quotes come from the standing reading of the record, not from
memory.

#### Scenario: the run's own structure is part of what is read

- **WHEN** an analysis is run over a record of a run that worked with triggers
- **THEN** its reading names which triggers held, the character cost of the bodies carried, and what the offered skills cost when no run opened them, taken from the standing reading of that record

#### Scenario: a skill is an outcome an analysis may choose

- **WHEN** a finding is reached that a behaviour should be present only when a situation stands
- **THEN** the outcome names a skill with the trigger that carries it, the characters its body pays when the trigger holds, and the number it expects to move

#### Scenario: an extension meant for another machine is an outcome

- **WHEN** a finding is reached about what the extension would have to hold for a different user's rig to work with it
- **THEN** the outcome names the extension as installable elsewhere with the number it expects to move, rather than leaving the finding as prose
