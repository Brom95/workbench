## ADDED Requirements

### Requirement: An active goal carries the run to the step that clears it

While a change of a project holds an active goal, the boundary where a run would settle SHALL ask for one further turn and name the next thing that change owes. The pushing ends only on a state the record holds - a goal cleared, a rest naming the reason the work cannot go on, a run the reader stopped, or a question of his still unanswered - and every end names the reason the record carries or says that it names none.

#### Scenario: A change with every row closed still holds its goal

- **WHEN** a run settles on a change whose checklist holds no open row while its record holds an active goal
- **THEN** the boundary asks for one further turn and names the archive that clears that goal, and the pushing does not end there

#### Scenario: A change that still owes its checklist is carried on

- **WHEN** a run settles on a change whose goal is active while its checklist holds no row yet
- **THEN** the further turn names the artifact the change still lacks, and the boundary does not answer that there is nothing to hand

#### Scenario: A rest names why the work stops

- **WHEN** a run settles on a change whose goal stands at rest with a reason written beside it
- **THEN** the pushing ends, and the line it leaves quotes that reason

#### Scenario: A rest that names no reason says so

- **WHEN** a run settles on a change whose record holds a rest state with no reason beside it
- **THEN** the end says the record names no reason for that rest, instead of ending in silence

### Requirement: The machine arms the goal of the work it takes

When the workbench hands a change's next piece of work to a run and that change's record holds no goal, it SHALL write the goal active under its own hand with the moment to the second. A goal a record gains from a write that closes or unblocks a row SHALL name the hand that moved it. A rest the run left in the record is never overwritten by this arming.

#### Scenario: The row a run is handed meets a record holding no goal

- **WHEN** a run asks for the next row of a change whose work record holds no goal
- **THEN** the record holds the goal active with the machine's hand named and the moment to the second, and the answer quotes both

#### Scenario: A closing write names the hand that armed the goal

- **WHEN** a row closes on a record that held no goal until that closing
- **THEN** the goal the closing leaves names the hand that wrote it, and no answer of the work tool says a hand this record does not name

#### Scenario: The arming leaves a rest where the run left it

- **WHEN** the machine hands work for a change whose record holds a rest with its reason
- **THEN** the rest stands with its reason and the hand that set it, and the hand of work writes no goal
