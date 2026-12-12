# work-goal-lifecycle Specification

## Purpose
What a change's goal owes the reader. The record names the hand that set a goal state, and a rest whose reason names the reader's word is lifted by him rather than walked past by the machine.

## Requirements

### Requirement: A goal reason written in the reader's voice names the hand the record carries

When a change's goal is taken as active with a reason that says the reader asked, said, granted or decided it, the
work tool SHALL record the hand the reason claims - or refuse the write and name both hands with the argument that
answers it. It SHALL NOT record such a reason under the agent's hand in silence.

#### Scenario: The reason is his, the hand is left unnamed

- **WHEN** a goal write takes a goal active with a reason in the reader's voice and names no hand
- **THEN** the write is refused, the refusal quotes the reason, names the hands the record can carry, and no record
  is written

#### Scenario: His hand is named

- **WHEN** the same write names the reader as the hand that set the state
- **THEN** the record carries his hand, and the answer quotes it beside the state and the moment

#### Scenario: The reason is the agent's own

- **WHEN** an active goal is taken with a reason that claims nobody's word but the agent's
- **THEN** the write lands with the agent's hand and no question is asked

### Requirement: A rest whose reason names the reader's word is his to lift

While a change of a project holds a goal at rest with a reason that names the reader's word, the work tool SHALL
refuse to take an active goal on another change of that project for the agent's own hand, and the refusal SHALL name
the change holding the rest, the reason that makes it his, and the calls that end the rest.

#### Scenario: The machine tries to move on past a rest he owns

- **WHEN** a run takes an active goal on one change while another change of the same project holds a rest whose
  reason names the reader's word
- **THEN** the write is refused, naming that change, its state, its reason, and both calls that end the rest - the
  archive of a change his word has closed, or a goal write carrying his words under the reader's hand

#### Scenario: A refused goal write touches nothing

- **WHEN** the refusal above is answered
- **THEN** the change it refused holds no work record, and the change holding the rest is unchanged

#### Scenario: His word moves the work on

- **WHEN** the same active goal is taken with the reader named as the hand that set it
- **THEN** the goal lands, and the answer quotes the hand and the moment

#### Scenario: A rest that names no claim on his word is no brake

- **WHEN** a change holds a paused goal whose reason names nobody's word but the agent's
- **THEN** another change of the same project takes an active goal, and the paused change is left where it was

### Requirement: A stage is worked only after the stage before it carries the reader's approval

A change's work record SHALL carry the reader's approval of its explore stage, and that one approval SHALL be what lets the change be opened, its artifacts be written, its rows be offered and closed, its goal be armed, and its archive be taken. No change nor any artifact of it SHALL exist before his word. No stage after the explore SHALL ask him for a second word, and a refusal SHALL name explore as the stage whose word is missing and the call that carries his word.

#### Scenario: Artifacts asked for with no approved explore

- **WHEN** a run asks to write a change's artifacts while its explore holds no approval
- **THEN** the write is refused, nothing is written, and the refusal names explore as the stage whose word is missing

#### Scenario: A row asked for with no approved propose

- **WHEN** a run asks for the next row of a change whose explore carries his approval while its propose holds none
- **THEN** the row is offered with its files and its notes, and the answer names no approval it is waiting on

#### Scenario: His word lands and the stage moves

- **WHEN** his approval of a stage is recorded through the call that carries it
- **THEN** the record holds that approval with his hand and the moment, and the next stage becomes workable

#### Scenario: A stage his word no longer clears is refused

- **WHEN** a run records an approval naming stage "propose"
- **THEN** the write is refused, nothing is written, and the refusal names explore as the stage his word clears

#### Scenario: A change asked to open with no word on the explore

- **WHEN** a run asks to open a change while no approval of the explore findings stands
- **THEN** the tool refuses, no change directory is created, and the refusal names explore and the call that carries his word

#### Scenario: A row closed on a change whose record holds no approval

- **WHEN** a run closes a row of a change whose work record holds no approval of its explore stage
- **THEN** the close is refused, nothing is written, no goal is armed, and the refusal names explore and the call that carries his word

#### Scenario: An archive asked of a change whose record holds no approval

- **WHEN** a run asks to archive a change whose work record holds no approval of its explore stage
- **THEN** the archive is refused, nothing is moved, and the refusal names explore and the call that carries his word

### Requirement: The archive clears the goal of the change it moves

The act that archives a change SHALL clear the goal the change's work record holds: the moved record keeps no goal of its own, the state it held stands in that record's cleared trail, and the machine's log names the change whose goal the archive cleared. A change that holds no work record is moved as it stands, and no record is written for it.

#### Scenario: An active goal meets the archive

- **WHEN** a change whose record holds an active goal is archived
- **THEN** the moved record holds no goal of its own, its cleared trail ends with the active entry it held, and the machine's log names the change whose goal was cleared

#### Scenario: A rest meets the archive

- **WHEN** a change whose record holds a rest is archived
- **THEN** the moved record holds no goal of its own, and the cleared trail carries that rest with the hand that set it

#### Scenario: No record, nothing invented

- **WHEN** a change that holds no work record is archived
- **THEN** no work record is written for it, and the answer says the change held no goal to clear

### Requirement: The reader's approval of the explore stage arms the change's goal

When his approval of a change's explore stage is recorded, the work tool SHALL arm that change's goal as active, SHALL name his hand as the hand that armed it and the moment to the second, and SHALL NOT arm a goal on another change of the project in the same act.

#### Scenario: Approval recorded, goal armed

- **WHEN** his approval of the explore stage is recorded for a change
- **THEN** the record holds the goal active with his hand named and the stamp to the second, and the answer quotes both

#### Scenario: No approval, no armed goal

- **WHEN** a change's artifacts are written while no approval of its explore stands
- **THEN** no goal is armed, and the answer names the approval it waits on

#### Scenario: One project, one armed goal

- **WHEN** an approval would arm a goal while another change of the same project holds an armed goal
- **THEN** the write is refused, naming both changes and the state each holds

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

### Requirement: The machine arms the goal of the work it takes

When the workbench hands a change's next piece of work to a run and that change's record holds no goal, it SHALL write the goal active under its own hand with the moment to the second, and only where the record carries the reader's approval of its explore stage. A goal a record gains from a write that closes or unblocks a row SHALL name the hand that moved it; no such write arms a goal on a change without that approval. A rest the run left in the record is never overwritten by this arming.

#### Scenario: The row a run is handed meets a record holding no goal

- **WHEN** a run asks for the next row of a change whose work record holds no goal
- **THEN** the record holds the goal active with the machine's hand named and the moment to the second, and the answer quotes both

#### Scenario: A closing write names the hand that armed the goal

- **WHEN** a row closes on a record that held no goal until that closing
- **THEN** the goal the closing leaves names the hand that wrote it, and no answer of the work tool says a hand this record does not name

#### Scenario: The arming leaves a rest where the run left it

- **WHEN** the machine hands work for a change whose record holds a rest with its reason
- **THEN** the rest stands with its reason and the hand that set it, and the hand of work writes no goal

#### Scenario: A closing write meets a record holding no approval

- **WHEN** a row closes on a change whose work record holds no approval of its explore stage
- **THEN** no goal is armed, and the close is refused naming the stage whose word is missing

### Requirement: The boundary stops at a change whose confirmation has not landed

When the settle boundary meets a change whose work record holds no approval of its explore stage, it SHALL end the pushing: no row of that change is handed, no goal is armed on it, and the end names the change and the stage whose word is missing.

#### Scenario: A run settles on a change whose confirmation has not landed

- **WHEN** a run settles on a change whose work record holds no approval of its explore stage
- **THEN** the pushing ends, the line names the change and the missing confirmation, and no goal is armed and no row is handed

#### Scenario: The same change after his confirmation lands

- **WHEN** the boundary meets the same change after his approval of its explore stage is recorded
- **THEN** the pushing carries the run on and names the next thing the change owes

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

### Requirement: A run does not settle with open rows unless it names an interruption reason, and the goal tells the agent the work is not finished

While a change's goal stands active and its checklist holds open rows, a run that settles SHALL NOT end clean
unless it names an interruption reason: the goal SHALL tell the ending agent that the work is not finished and
name the open row it was left on. A report to the reader, or an answer that stops to reply to him, is not an
interruption reason. The reason stands on the goal with the hand that recorded it and the moment, and the mark of
the unannounced end owes the reason beside it.

#### Scenario: A run settles with open rows and names no reason

- **WHEN** a run under an active goal with open rows settles without naming an interruption reason
- **THEN** the goal tells the ending agent the work is not finished and names the open row, and the end does not
  pass as a clean stop

#### Scenario: A report is offered as the reason

- **WHEN** a report or an answer to the reader is offered as the reason to end
- **THEN** it is not an interruption reason, and the goal still tells the agent the work is not finished

#### Scenario: An interruption reason is named before the end

- **WHEN** a run names an interruption reason before it settles
- **THEN** the goal holds the reason with its hand and moment, and the run ends having named a stop
