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

### Requirement: A rule of the reader's own text names the skill that stands for a situation

The workbench SHALL read its rules text for the skills it names by name and SHALL tell a run, at its start, which of the listed skills a rule of that text names, stating that the body of such a skill stands in the file the run opens rather than in the run's context. The workbench SHALL count, once per session for each such skill, the body characters of the opening made in the session's own tool calls, and SHALL write that count where a reading can find it without adding anything to the prompt.

#### Scenario: A rule names a skill and the run is told

- **WHEN** a rule of the rules text this run works under names a skill by its own name
- **THEN** the skill list the run reads names that skill as named by a rule and says the body is not carried

#### Scenario: The opening of a named skill is counted once

- **WHEN** the session opens the file of a skill its rules text names
- **THEN** the count names the skill and the body characters once for the session, and a further opening of the same file adds nothing

#### Scenario: Rules that name no skill cost nothing beside the list

- **WHEN** the rules text names no skill by name
- **THEN** the answer says no skill is named by a rule, and no body text reaches the run
