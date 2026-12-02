## MODIFIED Requirements

### Requirement: The session is told which of the machine's skills carry its work

The extension MUST state the machine's skills in the standing rules text as routes: a line names one situation and the entry skill that carries it, with the path of the file the run opens. The standing text MUST NOT compose a list of every skill, MUST NOT name a second skill for the same situation, and MUST NOT remove a skill from what the session can reach.

#### Scenario: A session starts on a change

- **WHEN** a run begins in a project holding an active change
- **THEN** the standing text carries the route line for that work with the entry skill and its file path, and every skill of the machine remains openable by a name a route or that entry skill gives

#### Scenario: A session starts where the machine's skills carry nothing

- **WHEN** a run begins in a directory that holds no OpenSpec root, or in a root with no active change
- **THEN** the standing text carries no route line, and every skill the machine holds remains openable by its named path

## ADDED Requirements

### Requirement: No skills section and no filler line is composed

The standing text SHALL NOT compose a skills section or a heading of its own, and when no situation of the project carries a skill it SHALL compose no line about skills. The route lines stand inside the machine rules text.

#### Scenario: Nothing carries the work and nothing is said about skills

- **WHEN** a run begins where no situation of the project names a skill
- **THEN** the composed text holds no skills heading, no route line and no sentence saying that there is nothing to carry

#### Scenario: A route line stands inside the machine block

- **WHEN** a situation of the project names an entry skill
- **THEN** its line stands inside the marked machine rules block, and the composition adds no section around it
