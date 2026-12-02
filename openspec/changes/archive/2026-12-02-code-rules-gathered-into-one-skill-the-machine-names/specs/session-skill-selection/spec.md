# Delta - session-skill-selection

## MODIFIED Requirements

### Requirement: An entry skill names the skills beneath it

The machine SHALL hold entry skills whose own text names the skills that carry the parts of the situation, with the
file path of each, so a standing rule names one entry skill and never a chain. A skill named only inside an entry
skill SHALL stay openable by the path that entry skill gives. A skill a declared package installs is a skill the
machine holds, and an entry skill may name it by that path; the parts a foreign skill's own body states are not
measured here.

#### Scenario: A run follows a route to the work beneath it

- **WHEN** a run opens the file of an entry skill its standing rules named for the situation it is in
- **THEN** that file names the skills under it with their paths, and the standing text named only the entry skill

#### Scenario: One situation, one entry skill

- **WHEN** the standing rules are composed for a situation the machine covers
- **THEN** one route line names one entry skill for it, and a second route line for the same situation is a defect the composition names

#### Scenario: An entry skill points at a skill the machine does not hold

- **WHEN** the standing scan reads an entry skill that names a skill file the machine does not have
- **THEN** the scan fails, naming the entry skill and the name it pointed at

#### Scenario: The route reaches a skill a package the machine declares installs

- **WHEN** an entry skill names a skill file under a package the machine's settings declare
- **THEN** the scan counts it as held, and the skill is measured for its parts by the repository that ships it
