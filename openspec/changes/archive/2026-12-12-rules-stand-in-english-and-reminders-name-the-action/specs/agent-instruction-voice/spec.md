## ADDED Requirements

### Requirement: A rule line is written in English

Every rule line of either live rules text - the reader's own text and the machine rules text - SHALL be written in
English. The tool that writes a rule SHALL refuse a rule line carrying non-Latin script, naming the rule and the
bound, and SHALL write nothing from it. The shape a rule line takes, stated in the skill body that weighs where an
instruction lives, SHALL name the language.

#### Scenario: A run writes a rule in a non-Latin script

- **WHEN** a run writes a rule line carrying Cyrillic, CJK or another non-Latin script through the write tool
- **THEN** the write is refused, naming the rule and the bound, and no byte is written to the rules text

#### Scenario: A rule line is written in English

- **WHEN** a run writes a rule line in English through the write tool
- **THEN** the rule is written and the answer names the file, the rule, and the count of rules the file now holds