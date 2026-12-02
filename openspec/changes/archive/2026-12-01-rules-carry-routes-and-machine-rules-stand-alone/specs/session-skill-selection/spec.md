## MODIFIED Requirements

### Requirement: The session is told which of the machine's skills carry its work

The extension MUST state the machine's skills in the standing rules text as routes: a line names one situation and the entry skill that carries it, with the path of the file the run opens. The standing text MUST NOT compose a list of every skill the machine holds, MUST NOT name a second skill for the same situation, and MUST NOT remove a skill from what the session can reach; when no situation of the project carries a skill, the route line for it says so plainly.

#### Scenario: A session starts on a change

- **WHEN** a run begins in a project holding an active change
- **THEN** the standing text carries the route line for that work with the entry skill and its file path, and every skill of the machine remains openable by a name a route or that entry skill gives

#### Scenario: A session starts where the machine's skills carry nothing

- **WHEN** a run begins in a directory that holds no OpenSpec root, or in a root with no active change
- **THEN** the standing text carries no route claiming the work, and every skill the machine holds remains openable by its named path

## ADDED Requirements

### Requirement: An entry skill names the skills beneath it

The machine SHALL hold entry skills whose own text names the skills that carry the parts of the situation, with the file path of each, so a standing rule names one entry skill and never a chain. A skill named only inside an entry skill SHALL stay openable by the path that entry skill gives.

#### Scenario: A run follows a route to the work beneath it

- **WHEN** a run opens the file of an entry skill its standing rules named for the situation it is in
- **THEN** that file names the skills under it with their paths, and the standing text named only the entry skill

#### Scenario: One situation, one entry skill

- **WHEN** the standing rules are composed for a situation the machine covers
- **THEN** one route line names one entry skill for it, and a second route line for the same situation is a defect the composition names

#### Scenario: An entry skill points at a skill the machine does not hold

- **WHEN** the standing scan reads an entry skill that names a skill file the machine does not have
- **THEN** the scan fails, naming the entry skill and the name it pointed at
