## ADDED Requirements

### Requirement: The notice for a text-level move names which moved text left and which stands

When the notice a running session is given names moved lines rather than a numbered entry, it SHALL say for each
quoted line whether the line left the standing text or stands in it now, and its closing sentence SHALL describe
only what stands. Text named as gone SHALL NOT be presented as part of the standing rules, whatever it is quoted
beside. Text that arrived SHALL still be quoted whole, so a rewritten instruction text can be checked against it.

#### Scenario: A run is told what left and told nothing stands of it

- **WHEN** the standing rules lost text during the run and the notice is written for that move
- **THEN** the notice names the lines that left as gone
- **AND** no sentence of the notice asserts that the standing rules say what those lines said

#### Scenario: Added text is quoted whole and named as standing

- **WHEN** the standing rules gained text during the run
- **THEN** the notice quotes each added line whole and names it as standing now
