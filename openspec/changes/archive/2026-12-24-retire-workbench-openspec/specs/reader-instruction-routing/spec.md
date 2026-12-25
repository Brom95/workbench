# Spec Delta

## REMOVED Requirements

### Requirement: A standing rule is written by the rules tool and not by an openspec tool
**Reason**: The requirement includes a refusal scenario for the removed OpenSpec writing tool.
**Migration**: Use the added rules-tool requirement; OpenSpec procedure belongs to the native CLI and skills.

## ADDED Requirements

### Requirement: A standing rule is written by the rules tool

The machine SHALL write a standing rule through the rules tool: the call names one of the machine's rules places by its target and carries one rule sentence; the tool creates a rules file that does not exist, refuses a rule the file already carries, refuses a call that names no target or names a file by path, and writes nothing in either refusal.

#### Scenario: A project with no rules file

- **WHEN** the rules tool is called with a rules file that does not exist
- **THEN** the file is created with the rule as its first entry
- **AND** the answer names the path and says the file was created

#### Scenario: The same rule asked twice

- **WHEN** the rules tool is called with a sentence the file already carries, allowing for a list marker and spacing
- **THEN** the call is refused and the file holds one copy of the rule

#### Scenario: The rule the reader gave reaches the rules text it belongs to

- **WHEN** a rule the reader stated is written through the rules tool
- **THEN** the answer names the rules text it wrote into, the rule it wrote, and how many rules that text now carries

#### Scenario: The place is named by its target, not by a path

- **WHEN** a call hands a target and a rule sentence and no path
- **THEN** the rule stands in the file that target names, and the answer names that file without asking for a scope

#### Scenario: A call hands a file path

- **WHEN** a call names a rules file by a file argument instead of a target
- **THEN** the call is refused, no byte is written, and the refusal names the target shape the call answers
