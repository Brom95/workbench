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

### Requirement: The offer of a skill is measured with what it costs every request

The workbench SHALL measure the standing skill offer per skill: how many sessions of the window named it, how many times a run opened its file, and how many characters of the prompt the offer costs a run. The answer SHALL name a skill that was named to every session of the window and opened in none of them.

#### Scenario: An offer that is never opened is named with its cost

- **WHEN** a skill was named to every session of the window and its file was opened in no session
- **THEN** the answer names that skill with the characters its offer adds to a request

#### Scenario: The counts and the cost stand in one answer

- **WHEN** the window is measured
- **THEN** sessions counted, offers per session, files opened and characters per request appear in the same answer, each naming the window it was read from

### Requirement: A skill whose trigger holds is carried into the run

The workbench SHALL hold, beside each of its skills, the situation that puts that skill into a run, and when the situation holds it SHALL carry the body of the skill into the run's context rather than only its name and description. The situations the workbench computes include the run's own boundaries - a session settling after work, and a change the session moved into the archive. When no situation holds, no body is carried, and the standing measure names both.

#### Scenario: the machine decides, not the run

- **WHEN** a run stands in a situation a skill names as its own
- **THEN** the skill's body stands in the context the run is greeted with, and the run is not asked to go and read it

#### Scenario: no trigger, no cost

- **WHEN** a run stands in no situation any skill names
- **THEN** no body is carried, and the measure says how many characters that saved beside what the run still paid

#### Scenario: a carried body is named with its trigger

- **WHEN** a skill is carried into a run
- **THEN** the measure names the skill, the trigger that carried it, and the characters it cost that run

#### Scenario: the run's own boundary names itself beside the skill it carried

- **WHEN** a session settles after making tool calls, or moves a change into the archive
- **THEN** the skill whose work belongs at that boundary is carried by it, the answer names which boundary carried the skill, and the characters carried are counted
