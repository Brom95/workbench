## ADDED Requirements

### Requirement: The boundaries that carry a run read the roots under the directory it works in

The boundary that decides whether a run goes on, the clearing of a rest at the start of a run, the notice that a rest stands, and the mark of a run that settled without naming a stop SHALL read the OpenSpec roots standing under the directory the session works in - that directory's own root, else its child roots - rather than answering that no root is here, and each SHALL name the root its decision read.

#### Scenario: A session above two child roots is carried on by the change it works

- **WHEN** a run settles in a directory holding no `openspec/` of its own while two of its children hold one, and one of those roots holds an open change with an open row
- **THEN** the boundary hands that row and names the root its decision read, in words that are not "no OpenSpec root to ask about"

#### Scenario: A directory holding no root under it still says so

- **WHEN** the directory a run works in holds no `openspec/` and none of its children holds one
- **THEN** the boundary asks for nothing and names the directory it looked in
