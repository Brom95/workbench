## MODIFIED Requirements

### Requirement: A workflow call's arguments are read from whichever level carries them

Each OpenSpec tool this repository registers SHALL read an action's own arguments from either level of the call -
beside the action or under its arguments object - and SHALL honour an argument that arrived at the top instead of
dropping it. One name standing at both levels with different values SHALL be refused, naming the field and both
shapes.

#### Scenario: The same question answered from either level

- **WHEN** the reading tool is asked one question twice, once with the action's argument beside the action and once with the same argument under the arguments object
- **THEN** both calls reach the same command with the same argument and the same answer

#### Scenario: An argument dropped on the floor is not possible

- **WHEN** an action's argument arrives at the top of the call instead of under its arguments object
- **THEN** the argument reaches the command the action ran, and the answer is about the thing named rather than about everything

#### Scenario: One name at both levels saying different things is refused

- **WHEN** a call carries the same argument beside the action and under the arguments object with different values
- **THEN** nothing runs, and the refusal names the field and both shapes the caller can write instead

## ADDED Requirements

### Requirement: A refusal of an OpenSpec tool names what went wrong and stops there

A refusal of a tool this repository registers for change work - `openspec_write`, `openspec_read`, `openspec_close`
or `openspec_change` - SHALL name what was refused and what the call left out, and SHALL stop there. The reader's
word of 2026-12-01 - «Мы отменяем надзор и измерения и советы» - withdraws the advice half: a refusal SHALL NOT
carry a sentence about what the caller should do next, and SHALL NOT quote an accepted call for a later call to
copy.

#### Scenario: A refusal that lost rows stops at the rows it names

- **WHEN** a checklist rewrite would drop rows the checklist already holds
- **THEN** the refusal names each row it would drop and says a whole-file write loses rows and their evidence, and no line of it tells the caller which call to make

#### Scenario: A refused store name lists the names and adds no instruction

- **WHEN** a call names a store by a directory path
- **THEN** the refusal lists the stores the machine knows, says a store is named by one of those names, and states that nothing was read or written
