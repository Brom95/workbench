# Spec Delta

## MODIFIED Requirements

### Requirement: An active goal carries the run to the step that clears it

While a change of a project holds an active goal, the settle boundary SHALL ask for one further turn and name the next thing that change owes, and that hand repeats at every settling until it lands. The pushing ends only on a state the record holds: a goal cleared, a rest naming the reason the work cannot go on, a run the reader stopped, a question of his still unanswered, or the missing approval of his explore stage. Every end names the reason the record carries or says that it names none.

#### Scenario: A change with every row closed still holds its goal

- **WHEN** a run settles on a change whose checklist holds no open row while its record holds an active goal
- **THEN** the boundary asks for one further turn and names the archive that clears that goal, and the pushing does not end there

#### Scenario: A second settling still asks for the archive

- **WHEN** a run settles again on the same change after the archive hand was already made for it in an earlier session
- **THEN** the boundary asks for one further turn naming the archive again, and the pushing does not end

#### Scenario: A change that still owes its checklist is carried on

- **WHEN** a run settles on a change whose goal is active while its checklist holds no row yet
- **THEN** the further turn names the artifact the change still lacks, and the boundary does not answer that there is nothing to hand

#### Scenario: A rest names why the work stops

- **WHEN** a run settles on a change whose goal stands at rest with a reason written beside it
- **THEN** the pushing ends, and the line it leaves quotes that reason

#### Scenario: A rest that names no reason says so

- **WHEN** a run settles on a change whose record holds a rest state with no reason beside it
- **THEN** the end says the record names no reason for that rest, instead of ending in silence

## ADDED Requirements

### Requirement: The open change holds the run until it is archived

While a change stands open in the changes of a project, no run working that change SHALL finish in silence: every settling either asks for one further turn naming what the change owes or ends on a reason the record holds. A change that holds no checklist is an end that names the state it reads, not silence.

#### Scenario: A change with no checklist and no goal

- **WHEN** a run settles on a change that holds no tasks.md and its record holds no goal
- **THEN** the pushing ends on a line naming the missing checklist, instead of asking for nothing in silence

### Requirement: The reader's answer sets the goal again

When the reader's message arrives at a change the session works and the record holds a goal at rest, the workbench SHALL return that goal to active under the reader's word and the boundary SHALL carry the run on to the archive. A rest the record names no hand for returns under his word as well; a rest the record holds as set by a hand that is not the agent's stands until he lifts it himself.

#### Scenario: His answer lifts the rest the agent set

- **WHEN** his message arrives at a change whose record holds a rest the agent set
- **THEN** the goal returns to active under his word, the journal names the rest that was lifted, and the boundary carries the run on

#### Scenario: His answer lifts a rest no hand names

- **WHEN** his message arrives at a change whose record holds a rest the record names no hand for
- **THEN** the goal returns to active under his word and the journal names it

#### Scenario: A rest he set himself stands

- **WHEN** his message arrives at a change whose record holds a rest set by his own hand
- **THEN** the rest stands and the answer says it stands
