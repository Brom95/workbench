## ADDED Requirements

### Requirement: A call the tool can read is taken, and a refusal states the shape it wanted

An OpenSpec tool of this repository SHALL take a call whose meaning is unambiguous, including a store named under the name the tool itself answers with, and SHALL NOT spend a round trip refusing it. When such a tool refuses a call, the refusal SHALL name the shape that would have been accepted in the same turn.

#### Scenario: a store named by the other name is taken
- **WHEN** a call names the project under `root` and that name is one of the stores the machine registers
- **THEN** the call reads or writes that store, and the answer says which store it went to

#### Scenario: a missing action is filled when only one action fits
- **WHEN** an artifact write carries its kind and its content and names no action
- **THEN** the write is taken as an artifact write, and no call is spent re-sending the same content

#### Scenario: a refusal is a shape lesson, not a dead end
- **WHEN** a call is refused because it is ambiguous or incomplete
- **THEN** the refusal names the accepted actions, and where a capability or a row is missing it names what the store or the change actually holds

#### Scenario: an ambiguous call is still refused
- **WHEN** a call could mean two different things
- **THEN** it is refused, and the refusal says which two meanings it could have had