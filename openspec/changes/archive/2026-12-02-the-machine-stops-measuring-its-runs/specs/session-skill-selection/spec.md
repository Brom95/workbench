# session-skill-selection delta

## REMOVED Requirements

### Requirement: The offer of a skill is measured with what it costs every request

The workbench SHALL measure the standing skill offer per skill: how many sessions of the window named it, how many times a run opened its file, and how many characters of the prompt the offer costs a run. The answer SHALL name a skill that was named to every session of the window and opened in none of them.

#### Scenario: An offer that is never opened is named with its cost

- **WHEN** a skill was named to every session of the window and its file was opened in no session
- **THEN** the answer names that skill with the characters its offer adds to a request

#### Scenario: The counts and the cost stand in one answer

- **WHEN** the window is measured
- **THEN** sessions counted, offers per session, files opened and characters per request appear in the same answer, each naming the window it was read from
