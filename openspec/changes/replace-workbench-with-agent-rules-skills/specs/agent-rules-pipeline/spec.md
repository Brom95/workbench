# Spec Delta

## Purpose

Defines how the agent_rules skill pipeline turns applicable instructions into a coherent AGENTS.md rule set while preserving reader ownership and making ambiguous placements visible.

## ADDED Requirements

### Requirement: The pipeline reads the applicable rule set without writing
The pipeline SHALL read global AGENTS.md, each applicable local or ancestor AGENTS.md, and any legacy RULES.md it is explicitly asked to consider. A read-only invocation SHALL name every file read and SHALL write no file.

#### Scenario: A read-only formation request
- **WHEN** the pipeline is asked to form a rule set without approval to write
- **THEN** it names the global and applicable local files it read
- **AND** it leaves every file byte-identical

### Requirement: Each instruction has one evidenced home
The pipeline SHALL choose global AGENTS.md for reader-wide behavior, local AGENTS.md for one project's behavior, and a skill body for a procedure that skill already carries. It SHALL name the chosen home and the fact read from the instruction.

#### Scenario: A project rule has one owner
- **WHEN** an instruction states how one repository is worked
- **THEN** the pipeline chooses that repository's local AGENTS.md
- **AND** the answer names the file and the project fact behind the choice

#### Scenario: A procedure already has a skill
- **WHEN** an instruction repeats steps carried by an installed skill
- **THEN** the pipeline names that skill file instead of writing a duplicate rule
- **AND** it writes no rules sentence

### Requirement: Ambiguous placements write nothing
When more than one home fits, the pipeline SHALL write nothing and name every candidate home with the fact that supports it. It SHALL NOT silently select or merge the candidates.

#### Scenario: Global and project readings both fit
- **WHEN** one instruction concerns both reader-wide behavior and one project
- **THEN** the pipeline writes no file
- **AND** the answer names global AGENTS.md and the applicable local AGENTS.md

### Requirement: Duplicate routes are reported across the rule set
The pipeline SHALL compare route lines across global and applicable local AGENTS.md files. It SHALL name the duplicated situation, every line, and every path carrying it, and SHALL NOT send a composed rule set with that situation carried twice.

#### Scenario: The same skill route occurs in two scopes
- **WHEN** global and local AGENTS.md name the same situation and skill route
- **THEN** the pipeline reports both lines and both paths
- **AND** it does not compose a second copy or choose one copy silently

### Requirement: Writing requires approval and preserves reader text
The pipeline SHALL write a proposed rule set only after the reader explicitly approves it. It SHALL preserve reader-owned rules and unrelated lines, create a missing AGENTS.md with a Rules heading, and read the file back before answering.

#### Scenario: An approved addition to an existing file
- **WHEN** the reader approves a proposed rule for an existing AGENTS.md
- **THEN** the pipeline appends the rule without rewriting unrelated bytes
- **AND** the answer names the path, the rule, and the resulting rule count

#### Scenario: A missing local file
- **WHEN** the reader approves a project rule and the local AGENTS.md does not exist
- **THEN** the pipeline creates that file with a Rules heading and the approved rule
- **AND** the answer says the file was created

### Requirement: Legacy rules need an explicit migration
The pipeline SHALL NOT silently merge, move, or delete legacy RULES.md. It SHALL name that file and present the proposed global or local destination for reader selection.

#### Scenario: Legacy rules coexist with AGENTS.md
- **WHEN** legacy RULES.md contains instructions not present in AGENTS.md
- **THEN** the pipeline reports the difference and writes nothing
- **AND** it asks the reader to choose the migration destination
