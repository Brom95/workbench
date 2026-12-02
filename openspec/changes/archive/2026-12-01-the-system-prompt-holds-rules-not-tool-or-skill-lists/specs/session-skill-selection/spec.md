## MODIFIED Requirements

### Requirement: The session is told which of the machine's skills carry its work

The extension MUST state, in the standing rules text a run is greeted with, which of the machine's skills carry the work the session is standing in - named by name, with the path of the file the run opens and the project fact that makes them carry it - and that the rest of the machine's skills stand for the moment their own route line names. The statement MUST NOT remove a skill from what the session can reach, MUST NOT depend on a skill list the harness composes, and when nothing of the project carries a skill the answer says so plainly.

#### Scenario: A session starts on a change

- **WHEN** a run begins in a project holding an active change
- **THEN** the standing rules name the skills that carry change work with the file paths a run opens and the change that makes them carry it, name the remaining skills as standing for the moment their route line applies, and no skill is absent from what the run can open

#### Scenario: A session starts where the machine's skills carry nothing

- **WHEN** a run begins in a directory that holds no OpenSpec root, or in a root with no active change
- **THEN** the standing rules say no skill of the machine carries this session's work, and every skill the machine holds remains openable by its named path

#### Scenario: A run is handed no skill list at all

- **WHEN** the run's prompt offers this extension no skills section to restate
- **THEN** the machine's own log names that the choice could not be made for this run, and the run goes on with the rules text it was given
