## ADDED Requirements

### Requirement: The agent home holds one rules text and a second one is named

The workbench SHALL read the machine's rules from the one live rules text it greets a session with, and SHALL fail its suite while another file at the top level of the agent home presents itself as a rules text, naming that file and the live path. Retiring such a file into a subdirectory of the agent home clears the guard.

#### Scenario: A second rules text is sighted
- **WHEN** the agent home holds the live rules text and another file named as a rules text beside it
- **THEN** the suite is red, naming the second file and the live path it was written instead of

#### Scenario: A retired copy stops counting
- **WHEN** that file stands under a subdirectory of the agent home
- **THEN** the guard is green and names the live text as the only rules text

#### Scenario: Ordinary files are not rules texts
- **WHEN** the agent home holds markdown files that are not named as rules texts
- **THEN** the guard says nothing about them

### Requirement: The language of a message the reader was sent is measured

The workbench SHALL keep a reading over this machine's own sessions that takes the final messages a run sent the reader and names each message carrying a word written in another language's script than the sentence it stands in, message by message, with the word quoted.

#### Scenario: A stray word in another script is named
- **WHEN** a sent message carries a Han word inside a Cyrillic sentence, or a Latin stem carrying Cyrillic endings
- **THEN** the reading names the message and the word it carried

#### Scenario: The reading counts what it read
- **WHEN** the reading runs over this machine's sessions
- **THEN** it prints how many sent messages it read and how many carried such a word
