## MODIFIED Requirements

### Requirement: A rule that moved while a session runs is handed to that session as its own text

The workbench SHALL hand a session already running the rule that moved in the words the rule now stands in, and
SHALL NOT tell that session to read the rules file to find out what changed. The standing-rules part of the
request the session is about to send keeps carrying the whole live text, as it does today. When the notice names
moved text rather than a numbered entry, it SHALL say for each quoted line whether the line left the standing
text or stands in it now, and its closing sentence SHALL describe only what stands: text named as gone is not
part of the standing rules, whatever the notice quotes it beside.

#### Scenario: A run is told what left and told nothing stands of it

- **WHEN** the standing rules lost text during the run and the notice is written for that move
- **THEN** the notice names the lines that left as gone
- **AND** no sentence of the notice asserts that the standing rules say what those lines said

#### Scenario: Added text is quoted whole and named as standing

- **WHEN** the standing rules gained text during the run
- **THEN** the notice quotes each added line whole and names it as standing now
