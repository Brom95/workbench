# Spec Delta

## MODIFIED Requirements

### Requirement: Composed standing text names no tool hidden from the run

The standing rules an extension composes SHALL NOT name script-door calls or a tool hidden from the run. Any tool-finding or call-shape guidance SHALL stand in pi-stategate; a rule about a deferred tool SHALL name the work it answers through that guidance instead of carrying a second call catalogue.

#### Scenario: A rule concerns a tool the session is not shown

- **WHEN** a standing rule is written about a tool that is registered deferred
- **THEN** the workbench composed text names no hidden tool and adds no second finding-call catalogue, and pi-stategate carries the finding guidance

#### Scenario: A tool joins or leaves the deferred set

- **WHEN** a tool is added to or dropped from the deferred set
- **THEN** no workbench standing rule has to change to keep the name true, because no standing rule carried it

#### Scenario: A name is left in the standing text

- **WHEN** a composed workbench rule prints a tool name that pi-stategate does not declare for the session
- **THEN** the guard reading the composed text fails and names that tool

#### Scenario: The base calls stand in the part a run is greeted with

- **WHEN** the machine composes the standing text for a session that writes its calls from a script
- **THEN** the workbench part names no base call and no script-door description, and pi-stategate owns that part

#### Scenario: A base call the process does not report

- **WHEN** pi-stategate's call-shape part names a call that the process does not report
- **THEN** pi-stategate's own log names that call, and the workbench composition is unchanged

### Requirement: The standing rules carry the order a run walks before writing code

The appropriate global or local reader `AGENTS.md` SHALL carry one route line for code work, naming the entry skill `working-with-code` and the full path of its reader-owned file. That skill SHALL carry the order a run walks before writing code, the list of what is never cut for brevity, and the routes to the skills under it. The machine rules text SHALL NOT carry a code-work route or a second copy of that procedure, and a project code route SHALL NOT be duplicated in global AGENTS.

#### Scenario: A run writes what the codebase already has

- **WHEN** a run is about to add a thing this repository or the platform already provides
- **THEN** it uses what exists and says in one line what it did not build

#### Scenario: The order the skill states walks from need to minimum

- **WHEN** a run reaches the code entry skill with a thing to build
- **THEN** the order named there is walked in its sequence - whether the thing is needed at all, whether this code already holds it, whether the standard library or the platform does it, whether an installed dependency does it, whether one readable line does it, and only then the minimum that works

#### Scenario: A run cuts something it must not cut

- **WHEN** the smallest change would remove validation at a trust boundary, error handling that prevents data loss, security, accessibility, or something the reader asked for
- **THEN** that part stays, and the rule's own list is what says so

#### Scenario: A report says what was not checked

- **WHEN** a run reports work to the reader
- **THEN** the report names what was skipped or not checked, beside what is unfinished and whose decision it is

#### Scenario: The machine rules text is read for what it says about code

- **WHEN** the reader's global or local AGENTS files and the machine rules text are read
- **THEN** the appropriate reader AGENTS file carries one code-work route with the full path of the entry skill's user-owned file, and the machine text carries no code-work route and no second statement of how code is written

### Requirement: A rule line is written in English

Every rule line of global `~/.pi/agent/AGENTS.md`, each applicable local `AGENTS.md`, and `MACHINE_RULES.md` SHALL be written in English. The tool that writes a rule SHALL refuse a rule line carrying non-Latin script, naming the rule and the bound, and SHALL write nothing from it. The shape a rule line takes, stated in the skill body that weighs where an instruction lives, SHALL name the language.

#### Scenario: A run writes a rule in a non-Latin script

- **WHEN** a run writes a rule line carrying Cyrillic, CJK or another non-Latin script through the write tool
- **THEN** the write is refused, naming the rule and the bound, and no byte is written to the selected rules text

#### Scenario: A rule line written in English lands in the file

- **WHEN** a run writes a rule line in English through the write tool
- **THEN** the rule is written in the selected global, local, or machine rules file and the answer names the file, the rule, and the count of rules that file now holds

## ADDED Requirements

### Requirement: Reader AGENTS texts and machine rules form a deduplicated catalogue

Global `~/.pi/agent/AGENTS.md`, each applicable local `AGENTS.md`, and `MACHINE_RULES.md` SHALL each stand as a catalogue: a line names one situation and the one entry skill that carries it, by the full path of the file the run opens and the act the run owes. Neither reader AGENTS files nor machine rules SHALL carry a copy of the procedure steps already in that skill. A situation named by more than one reader route SHALL be named as a duplicate rather than composed twice.

#### Scenario: A run meets a situation the catalogue names

- **WHEN** a run stands in a situation a catalogue line names
- **THEN** it opens the skill that line names by the path the line gives and follows what its body states, and the rules text it was greeted with carried no copy of those steps

#### Scenario: A situation is routed in global and local AGENTS

- **WHEN** the same situation has a route in global and local `AGENTS.md`
- **THEN** the reading names the duplicate with both paths and the standing text does not carry the situation twice

#### Scenario: A procedure stands in a rule line and in the skill that line names

- **WHEN** the workbench compares a rule line of a reader or machine rules text with the body of the skill that line names
- **THEN** it names the situation whose steps stand in both places, with the rule line and the skill file

## REMOVED Requirements

### Requirement: Both live rules texts stand as a catalogue of the situations a run meets
**Reason**: Reader rules now have global and local AGENTS homes in addition to machine rules, and duplicates must be detected across all of them.
**Migration**: Use the added deduplicated AGENTS-and-machine catalogue requirement.

### Requirement: The machine rules text carries its catalogue and the call shape a run needs
**Reason**: Script-door call shape and finding guidance are owned by pi-stategate, not by the workbench machine rules.
**Migration**: Keep the machine rules catalogue limited to rule-maintenance routes and read script-door teaching from pi-stategate.

### Requirement: The call-shape part states how a result is printed and how a text search is written
**Reason**: The workbench no longer composes a script-door call-shape part.
**Migration**: Use the call-shape and search guidance carried by pi-stategate.
