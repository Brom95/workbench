## ADDED Requirements

### Requirement: The standing text says the session does not see all the tools

The standing text a run is greeted with SHALL state that the tools the session was shown are not all the tools the
machine carries, and that a tool missing from the session's declared list is not a tool the machine does not carry:
the finding answer is asked for it before any refusal or substituted call stands. It SHALL NOT carry counts of
tools, and it SHALL name no tool the session is not shown.

#### Scenario: The sentence stands in the composed greeting

- **WHEN** the standing text is composed for a session of the script-only mode
- **THEN** it carries the sentence beside the finding route, saying the session's list is not the whole surface of
  the machine and that a tool missing from it is searched for before any refusal

#### Scenario: No count travels with the sentence

- **WHEN** the standing text carries the sentence
- **THEN** no measured figure of the machine's tool surface travels in that text, and no tool the session is not
  shown is named by it