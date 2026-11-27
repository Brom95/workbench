## ADDED Requirements

### Requirement: A repository a call names is read from every level that names it

The system SHALL read the repository a call names from whichever level of the call names it - the top of the call, the
action's own arguments, or one question of a list - and SHALL NOT answer a question that names a repository from the
directory the session happens to work in.

#### Scenario: A repository named inside the action's own arguments

- **WHEN** a question carries the repository it is about inside its own arguments
- **THEN** the answer is read from that repository and names the root it read, and no count or change name of the
  session's own directory appears in it

#### Scenario: A question of a list names its own repository

- **WHEN** one call carries questions that name different repositories - one by a store, one by a repository path in
  its own arguments
- **THEN** each answer is read from the repository that question names, the repository named at the top of the call
  fills the questions that name none, and each answer says which root it came from

#### Scenario: The door's own account names the levels it reads

- **WHEN** a run reads what the door says about a list of questions and about the arguments that name a repository
- **THEN** that account says a question is answered from the repository its own arguments name, and it claims nothing
  the door does not do

## MODIFIED Requirements

### Requirement: A wrong argument is answered with the arguments that action takes

When a call reaches these tools with an argument the chosen action does not use, or without one it requires, the
answer SHALL name the arguments that this action takes, in the answer the agent reads, and SHALL NOT answer by
describing the whole tool again. Where the refusal prints the corrected shape of the call, that shape SHALL be one
this tool accepts for that argument, so that a caller writing it as told is answered rather than refused again.

#### Scenario: An action asked without its change

- **WHEN** the agent asks a per-change action and gives no change name
- **THEN** the answer names that action's own arguments and runs nothing

#### Scenario: An argument meant for another action

- **WHEN** the agent passes an argument the chosen action does not read
- **THEN** the answer says which arguments this action reads, and no command runs

#### Scenario: An element of a batch named without its action

- **WHEN** an element of a batch question carries an action argument at the wrong level
- **THEN** the answer names that element's own action alongside the arguments it reads, and no command runs for it

#### Scenario: A batch call refused at the top names the actions its list carries

- **WHEN** a call carrying a list of questions puts one question's argument at the top of the call
- **THEN** the answer names the actions the list carries rather than an empty one, and 0 commands run

#### Scenario: The shape a refusal prints is a shape the door reads

- **WHEN** a refusal over an argument that names a repository prints the call it wants, with that argument moved under
  the action's own arguments
- **THEN** a call written exactly as printed is answered from the repository it names, and no further refusal is needed
  to learn the shape
