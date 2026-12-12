## MODIFIED Requirements

### Requirement: An answer that owes context the run does not hold is worked as an investigation

The machine SHALL carry an entry skill for research, and the route line of the machine rules text SHALL name the situation as any research the run works - a search, a read, a measurement or a run it does, for an answer it owes or for a decision it makes - and SHALL state that the opening stands before the search or reading begins. The situation is named not as what the answer carries alone.

#### Scenario: An answer rests on material the run has not read

- **WHEN** a run works a search, a read, a measurement or a run - for an answer it owes or for a decision it makes
- **THEN** the run opens the entry skill the route line names and follows its order from the first step, before the search or reading begins

#### Scenario: The run works research for its own decision

- **WHEN** the run works a search or a read to settle a decision it makes and owes no answer of its own
- **THEN** the investigation opens before the search or reading begins

#### Scenario: A step reads a file to carry out the work the reader named

- **WHEN** a step reads, measures or runs a file to carry out the work it was told to do and owes no answer of its own
- **THEN** no investigation opens and the work goes on

#### Scenario: A variant is accepted

- **WHEN** the investigation weighs alternatives before a variant is accepted
- **THEN** the alternatives were searched and read, not assumed

#### Scenario: The run reads its own material as already held

- **WHEN** the run would pass the opening by reading its own material as already held
- **THEN** the line it reads states that the research it touches stands the work, and the opening stands
