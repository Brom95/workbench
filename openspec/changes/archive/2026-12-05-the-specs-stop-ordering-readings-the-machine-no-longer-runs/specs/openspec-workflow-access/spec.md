# openspec-workflow-access delta

## REMOVED Requirements

### Requirement: The generated skills stay the CLI's own files

A change that answers OpenSpec questions SHALL NOT carry a local edit to a generated `openspec-*` skill, and the findings about those files - the commands they name that the installed CLI does not have, and how far behind the generator they are - SHALL be recorded in the project's dated observations together with the measured leakage that produced them.

#### Scenario: A measurement points at a generated skill

- **WHEN** the answer to a measurement looks like editing a generated skill
- **THEN** the change puts the pointer where this repository owns the file instead, and the skill keeps its generated text

#### Scenario: The number is quoted

- **WHEN** an answer claims the tools did or did not remove the shell habit
- **THEN** it names the measurement window, the count of tool calls, and the count of shell runs that stayed

## ADDED Requirements

### Requirement: The generated skills stay the CLI's own files and their findings are read from the repository

A change that answers OpenSpec questions SHALL NOT carry a local edit to a generated `openspec-*` skill, and the findings about those files - the commands they name that the installed CLI does not have, and how far behind the generator they are - SHALL be recorded in the project's dated observations from what the repository can read: the generated file itself and the CLI's own answer. No count of a measurement window is asked for beside a finding.

#### Scenario: A reading points at a generated skill

- **WHEN** the answer to a reading looks like editing a generated skill
- **THEN** the change puts the pointer where this repository owns the file instead, and the skill keeps its generated text

#### Scenario: A finding about the generated text is recorded

- **WHEN** a reading of a generated skill finds a command the installed CLI does not have
- **THEN** the finding stands in the project's dated observations, naming the file it was read from, and the requirement asks no figure beside it

Removal note: the old scenario "The number is quoted" asked an answer claiming the tools did or did not remove the shell habit to name a measurement window with two counts; no instrument of the machine takes those counts today, and the scenario is dropped with the requirement's measured-leakage tail. The requirement is re-added under a new name because a MODIFIED block must carry every scenario the live spec still has.
