## ADDED Requirements

### Requirement: A workflow call's arguments are read from whichever level carries them

Each OpenSpec tool this repository registers SHALL read an action's own arguments from either level of the call -
beside the action or under its arguments object - and SHALL honour an argument that arrived at the top instead of
dropping it. One name standing at both levels with different values SHALL be refused, naming the field and both
shapes. A refusal that remains SHALL quote the accepted call in a form the next call copies.

#### Scenario: The same question answered from either level

- **WHEN** the reading tool is asked one question twice, once with the action's argument beside the action and once with the same argument under the arguments object
- **THEN** both calls reach the same command with the same argument and the same answer

#### Scenario: An argument dropped on the floor is not possible

- **WHEN** an action's argument arrives at the top of the call instead of under its arguments object
- **THEN** the argument reaches the command the action ran, and the answer is about the thing named rather than about everything

#### Scenario: One name at both levels saying different things is refused

- **WHEN** a call carries the same argument beside the action and under the arguments object with different values
- **THEN** nothing runs, and the refusal names the field and both shapes the caller can write instead
