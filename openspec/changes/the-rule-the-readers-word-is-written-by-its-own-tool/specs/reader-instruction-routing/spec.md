## REMOVED Requirements

### Requirement: The writing tool appends a rule to the file a run names

The OpenSpec writing tool MUST accept a rule-write action that appends one rule sentence to the rules file the call names, creating that file with a rules heading when it does not exist. It MUST refuse a call that names no file, MUST refuse a rule the file already carries, and MUST write nothing in either refusal.

Reason: the reader's word of 2026-11-30 - a rule is not written through an openspec tool; the machine gets a tool of its own for it. Measured the same day: three rules reached ~/.pi/agent/RULES.md through openspec_write in one run, and the same route is named twice in this repository (units/workbench/index.ts:2452 and the sentence in rules/skill-and-tool-rules.md that the installer writes into the machine's rules).

## ADDED Requirements

### Requirement: A standing rule is written by the rules tool and not by an openspec tool

The machine SHALL write a standing rule through a tool that answers no openspec question: the call names the rules file and carries one rule sentence, the tool creates a rules file that does not exist, refuses a rule the file already carries, refuses a call that names no file, and writes nothing in either refusal. The OpenSpec writing tool SHALL refuse a rule-write call and name the tool that answers it.

#### Scenario: A project with no rules file

- **WHEN** the rules tool is called with a rules file that does not exist
- **THEN** the file is created with the rule as its first entry
- **AND** the answer names the path and says the file was created

#### Scenario: The openspec writing tool is asked for a rule

- **WHEN** a call asks the OpenSpec writing tool to append a rule sentence
- **THEN** the call is refused, no byte is written, and the refusal names the rules tool that answers the write

#### Scenario: The same rule asked twice

- **WHEN** the rules tool is called with a sentence the file already carries, allowing for a list marker and spacing
- **THEN** the call is refused and the file holds one copy of the rule

#### Scenario: The rule the reader gave reaches the machine's one rules text

- **WHEN** a rule the reader stated is written through the rules tool into the machine's rules file
- **THEN** the answer names the file, the rule it wrote, and how many rules the file now carries
