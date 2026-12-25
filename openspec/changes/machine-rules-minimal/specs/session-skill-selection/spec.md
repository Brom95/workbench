# Spec Delta

## MODIFIED Requirements

### Requirement: A rule of the reader's own text names the skill that stands for a situation

The workbench SHALL read global `~/.pi/agent/AGENTS.md`, applicable local `AGENTS.md`, and `MACHINE_RULES.md` for named skills. At session start it SHALL name the skills those rules name and say their bodies are opened from files, not carried in context. It SHALL count once per session each such skill's body characters opened by the session's own tool calls and record the count outside the prompt.

#### Scenario: A rule names a skill and the run is told

- **WHEN** a rule of a global, local, or machine rules text this run works under names a skill by its own name
- **THEN** the skill list the run reads names that skill as named by a rule and says the body is not carried

#### Scenario: The opening of a named skill is counted once

- **WHEN** the session opens the file of a skill its rules text names
- **THEN** the count names the skill and the body characters once for the session, and a further opening of the same file adds nothing

#### Scenario: Rules that name no skill cost nothing beside the list

- **WHEN** the rules texts name no skill by name
- **THEN** the answer says no skill is named by a rule, and no body text reaches the run

### Requirement: No skills section and no filler line is composed

The standing text SHALL NOT compose a skills section or a heading of its own, and when no situation of the project carries a skill it SHALL compose no line about skills. Route lines stand inside their owning global or local `AGENTS.md` or machine rules text; the workbench does not add a second skills catalogue beside them.

#### Scenario: Nothing carries the work and nothing is said about skills

- **WHEN** a run begins where no situation of the project names a skill
- **THEN** the composed text holds no skills heading, no route line and no sentence saying that there is nothing to carry

#### Scenario: A route line stands inside the machine block

- **WHEN** a situation of the project names an entry skill
- **THEN** its line stands inside the global, local, or machine rules text that owns it, and the composition adds no section around it

### Requirement: A rule naming a skill the machine does not hold is named

The workbench SHALL read every watched global/local `AGENTS.md` and the machine rules text for named skills. It SHALL treat a skill under `~/.agents/skills`, a project `.agents/skills` or `.pi/skills`, or a declared package as held when the rule carries the full path a run opens. It SHALL name any other rule whose skill is not held or whose naming has no path a run opens. It SHALL write no rules text or skill file.

#### Scenario: A rule names a skill another extension ships

- **WHEN** a watched rules text holds a rule naming a skill a declared package installs, and the rule carries no path
- **THEN** the answer names the rule, the rules text holding it, and the path that package gives, and no rules text is rewritten

#### Scenario: A rule names a skill nobody holds

- **WHEN** the reading finds a rule naming a skill no held skill file, no reader-owned skill file, and no declared package carries
- **THEN** the answer names that rule as pointing at a skill the machine does not hold, and names no path it did not read

#### Scenario: A reader-owned skill is held

- **WHEN** a watched rules text names a skill by its full path under `~/.agents/skills`, project `.agents/skills`, or project `.pi/skills` and that skill file exists
- **THEN** the reading does not name the rule as dangling, and it writes nothing into any rules text

#### Scenario: Nothing dangles

- **WHEN** every rule that names a skill names a held machine skill or a held reader-owned skill with the path a run opens
- **THEN** the answer says no rule dangles and composes nothing beside that statement

## ADDED Requirements

### Requirement: Duplicate routes are checked across every watched rules text

The workbench SHALL look for a situation named by more than one route line across global `~/.pi/agent/AGENTS.md`, each applicable local `AGENTS.md`, and `MACHINE_RULES.md`. It SHALL name the duplicated situation with each line and each path that carries it, and SHALL NOT send the standing text with that situation carried twice or silently choose which copy to remove.

#### Scenario: One situation is routed once in each reader scope

- **WHEN** a situation of the run's work is named by a route line of global and local `AGENTS.md`
- **THEN** the reading names the situation and both lines and paths, and the standing text is not sent with the situation carried twice

#### Scenario: A reader route duplicates a machine route

- **WHEN** a situation is named by a route line of a reader `AGENTS.md` and by a route line of machine rules
- **THEN** the reading names the situation and both lines and proposes the owner without writing either text

#### Scenario: The catalogues name disjoint situations

- **WHEN** every situation of the run's work is named by exactly one route line across all watched texts
- **THEN** the reading answers no duplicate

### Requirement: The reader's rules carry the code-work route

The appropriate global or local reader `AGENTS.md` SHALL carry one route line for code work, naming `working-with-code` and the full path of its reader-owned file, with the exclusions for command-only reads and record measurements. A project code-work route SHALL stand in local AGENTS and SHALL NOT be copied into global AGENTS or machine rules.

#### Scenario: A code-work route opens the entry skill

- **WHEN** a run undertakes code work in a project
- **THEN** the appropriate reader AGENTS file carries the route line with `working-with-code` and its full file path, and the run opens that skill before the reading that serves the change or any code is written

#### Scenario: A question-only read does not open the code skill

- **WHEN** a step only runs an existing command, reads a file to answer a question, or measures the machine's records
- **THEN** the route line does not send the run to `working-with-code`, and the skill is not opened for that step

#### Scenario: A project code route is local

- **WHEN** a route for code work belongs to one project
- **THEN** it stands in that project's local `AGENTS.md` and no copy is written to global AGENTS or machine rules

## REMOVED Requirements

### Requirement: The reading that names a situation carried twice reads both live rules texts
**Reason**: There are now global and local reader AGENTS files as well as machine rules, so comparing only two texts misses duplicates.
**Migration**: Use the added duplicate-route requirement across every watched rules text.

### Requirement: A code-work route line names the entry skill and its exclusions
**Reason**: `working-with-code` is reader-owned and the machine rules no longer carry a code-work route.
**Migration**: Put the route in the appropriate global or local reader `AGENTS.md` with the full path of the reader-owned skill file.
