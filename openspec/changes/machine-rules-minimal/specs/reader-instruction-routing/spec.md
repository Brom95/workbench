# Spec Delta

## MODIFIED Requirements

### Requirement: The rules tool names which rules text a rule belongs to

The rules tool SHALL choose global `~/.pi/agent/AGENTS.md` for global reader behavior, the applicable local `AGENTS.md` for project rules and project skill/extension routes, and `MACHINE_RULES.md` for workbench-owned tools, skills, and mechanisms. If more than one home fits, it SHALL write nothing and name the candidates and facts read.

#### Scenario: A rule names a thing the workbench owns

- **WHEN** the rules tool is handed a rule about a tool, skill, or mechanism the workbench registers or ships
- **THEN** the rule stands in the machine rules text, and the answer names that text and the name the choice was read from

#### Scenario: A rule names the reader's own way of working

- **WHEN** the rules tool is handed a rule about how the reader wants every project's report, draft, or decision handled
- **THEN** the rule stands in global `~/.pi/agent/AGENTS.md` and no local or machine rules text is opened for writing


#### Scenario: A rule could belong to either text

- **WHEN** a rule could belong to global, local, or machine rules
- **THEN** the tool writes nothing and names each candidate home


### Requirement: The rules tool names the home the instruction belongs to

Before writing, the rules tool SHALL weigh the homes the instruction can live in: global `~/.pi/agent/AGENTS.md`, the project's local `AGENTS.md`, the machine rules text, and the skill of the machine that carries the situation. It SHALL name the home it chose with the fact the choice was read from. A project skill or extension route SHALL be placed in the local AGENTS file rather than duplicated in the global file or machine rules.

#### Scenario: The instruction belongs to one repository

- **WHEN** the call hands a rule about how one repository is worked and targets the project's place, naming the project by the optional path when the working root holds several
- **THEN** the rule stands in that project's local `AGENTS.md`, and the answer names the file and the fact the choice was read from


#### Scenario: A skill of the machine already carries the situation

- **WHEN** the call hands a rule for a situation an entry skill of the machine carries
- **THEN** no rules sentence is written, and the answer names that skill file by the path a run opens and the sentence the skill body would carry

#### Scenario: The answer names what it weighed

- **WHEN** the tool chooses a rules text over a skill
- **THEN** the answer names the skill it passed over, or states that no skill of the machine carries the situation

### Requirement: A written rule keeps the form the machine uses for it

A rule the rules tool writes for a situation one of the machine's skills carries SHALL stand in the appropriate global or local reader `AGENTS.md` in the form `rule: skill`, naming that skill and its full path when the skill is reader-owned. A rule for a situation no skill carries is written as a plain sentence in that same reader file, and the answer says no skill was named. A project skill route SHALL NOT be copied into global AGENTS or machine rules.

#### Scenario: The situation already has a skill

- **WHEN** the rules tool writes a rule for a situation an entry skill of the machine carries
- **THEN** the written sentence names that skill in the `rule: skill` form, and a reader follows it to the skill file with no body of the situation standing in the rules text


#### Scenario: Nothing carries the situation yet

- **WHEN** the rules tool writes a rule for a situation no skill of the machine carries
- **THEN** the sentence is written plain in the selected global or local AGENTS file and the answer states that no skill was named

### Requirement: The local place is named by an optional project path

The rules tool SHALL take an optional path that works only for the project's local `AGENTS.md`, naming which project under the working root the rule belongs to when that root holds several. The path SHALL name a directory that already exists; the local `AGENTS.md` inside it is created when the directory does not yet hold one. A path handed to the machine's place or the global reader's place is refused.

#### Scenario: One root holds several projects

- **WHEN** the working root holds more than one project and the call targets the local place with a path naming one of them
- **THEN** the rule stands in that project's local `AGENTS.md`, and the answer names the file it wrote

#### Scenario: The path is handed to a place that is not the local one

- **WHEN** a call targets the machine's or the global reader's place and carries a path
- **THEN** the call is refused, no byte is written, and the refusal names that the path works for the local place alone

#### Scenario: The path names no existing directory

- **WHEN** the path a call hands names a directory that does not exist
- **THEN** the call is refused, and no directory or rules text is created for it

### Requirement: An instruction change is routed by its owner and effect

When an instruction changes a file, the run SHALL edit reader-owned global or local `AGENTS.md` configuration and documentation directly, and SHALL open the repository's OpenSpec change before writing machine-owned skills, rules, installers, code, or behavior. A change to a project skill or extension route SHALL be made in the local `AGENTS.md`; a change to a global reader rule SHALL be made in global `AGENTS.md`.

#### Scenario: Reader-owned documentation is edited

- **WHEN** a run changes global or local `AGENTS.md`, or a user skill
- **THEN** the run edits it directly without OpenSpec or tests

#### Scenario: A machine-owned skill is edited

- **WHEN** a run changes a skill shipped by the workbench
- **THEN** the run opens the repository's OpenSpec change before writing the skill body
- **AND** the run synchronizes the installed copy through the installer after the change

#### Scenario: Ownership or effect is ambiguous

- **WHEN** a run cannot tell whether the file is reader-owned or machine-owned
- **THEN** the run writes nothing and names both readings
