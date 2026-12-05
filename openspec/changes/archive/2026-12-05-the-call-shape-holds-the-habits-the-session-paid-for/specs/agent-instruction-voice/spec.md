## ADDED Requirements

### Requirement: The call-shape part states how a result is printed and how a text search is written

The call-shape part a script-writing run is greeted with SHALL state that a call's answer is a value the script prints, read with serialization rather than a plain string conversion, and that a search for text a script carries is written with the literal flag of the search call rather than as a pattern. The two sentences SHALL name no tool the session is not shown and SHALL be read by the guard over the composed text like every other word of the part.

#### Scenario: A script prints a call's answer

- **WHEN** a session that writes its calls from a script is greeted with the call-shape part
- **THEN** the part states that the answer is a value to be printed with serialization, because a plain string conversion of an object answer prints [object Object] and the session reads nothing of the answer it paid for

#### Scenario: A script searches for text it carries

- **WHEN** the part states how a text search is written
- **THEN** it states the search is written with the literal flag of the search call when the text carries quotes, braces or a shape the pattern reading would refuse, and the sentence names no tool beyond the calls the part already names
