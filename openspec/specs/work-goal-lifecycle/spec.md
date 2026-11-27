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
