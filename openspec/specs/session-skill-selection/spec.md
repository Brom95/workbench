# session-skill-selection Specification

## Purpose
States, at the start of every run, which of the machine's skills carry the work the session is standing in, so a run spends its attention on the skills that apply instead of rediscovering which ones do. It covers what the statement owes - the names, the project fact behind them, and the rest of the list named as standing for the moment they apply - and the rule that no skill is taken away from a session, because the skill a run has not needed yet is the one it may need next.

## Requirements

### Requirement: The session is told which of the machine's skills carry its work

The extension MUST state, in the skill list a run is handed at its start, which of the listed skills carry the work the session is standing in - named by name, with the project fact that makes them carry it - and that the rest of the list stands for the moment their own descriptions name. The statement MUST NOT remove a skill from what the session can reach, and when nothing of the project carries a skill the answer says so plainly.

#### Scenario: A session starts on a change

- **WHEN** a run begins in a project holding an active change
- **THEN** the skill list it reads names the skills that carry change work together with the change that makes them
  carry it, and names the remaining skills as standing for the moment they apply, with every skill still listed

#### Scenario: A session starts where the machine's skills carry nothing

- **WHEN** a run begins in a directory that holds no OpenSpec root, or in a root with no active change
- **THEN** the answer says no listed skill carries this session's work, and the list it was handed is still there in
  full

#### Scenario: A run is handed no skill list at all

- **WHEN** the run's prompt offers this extension no skills section to restate
- **THEN** the machine's own log names that the choice could not be made for this run, and the run goes on with the
  list it was given
