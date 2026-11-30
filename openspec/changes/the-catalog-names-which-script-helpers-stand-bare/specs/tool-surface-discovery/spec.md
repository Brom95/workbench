## ADDED Requirements

### Requirement: The catalog says which helpers a script reaches bare and which doors through the tool object

The text handed to a script-only run SHALL state, in the same place it prices the ways a script finds a tool,
that a named door is reached through the tool object of the script while the discovery helpers stand bare in the
script's own scope and have no member form. The statement SHALL stand in the text the run is actually handed,
inside the character bound the composition is measured against.

#### Scenario: A run guesses the member form

- **WHEN** a script-only run reaches for a discovery helper as a member of the tool object
- **THEN** the text it was handed at its start already named that helper as bare, and the guess is not a question
  the run had to ask by trying

#### Scenario: The sentence stands in the composed text

- **WHEN** the composed run-start text is read
- **THEN** it carries that statement about the bare helpers and the tool object, and the whole text stays inside
  its measured character bound
