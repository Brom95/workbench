# rules-reach-a-running-session delta

## REMOVED Requirements

### Requirement: The path a moved rule travels is measured in the request the run actually sends

The workbench SHALL keep a standing reading that answers whether a rule moved while a run is in flight reaches the instructions the provider is sent, and that reading SHALL separate the instruction part of a request from the conversation body rather than searching the whole request.

#### Scenario: A moved rule is followed through a live run

- **WHEN** the reading runs one live session whose rules file moves at a turn boundary
- **THEN** the reading says, for each request the session sends, whether the moved text stands in the instruction part, and what the session named as its standing rules

#### Scenario: The reading touches no live rules text

- **WHEN** the reading runs
- **THEN** the rules file it moves stands in a scratch agent home, and the machine's own rules file is left byte for byte as it was

Removal note: the requirement orders a standing reading that runs one live session and moves a rules file, and the machine runs no standing readings since the-machine-stops-measuring-its-runs (2026-12-02). It also contradicts the reader's standing word that the agent never drives a live run to prove anything; the requirement beneath it - the standing rules stand in every request the run sends - is what answers the question today, and it stays.
