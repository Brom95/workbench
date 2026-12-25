# Spec Delta

## REMOVED Requirements

### Requirement: Telling which skills carry the work removes no skill and leans on no list the harness composes
**Reason**: Workbench skill selection and catalogue composition are retired with the extension.
**Migration**: Use Pi skill discovery and full skill paths named in AGENTS.md.

### Requirement: A rule of the reader's own text names the skill that stands for a situation
**Reason**: Workbench skill selection and catalogue composition are retired with the extension.
**Migration**: Use Pi skill discovery and full skill paths named in AGENTS.md.

### Requirement: An entry skill names the skills beneath it
**Reason**: Workbench skill selection and catalogue composition are retired with the extension.
**Migration**: Use Pi skill discovery and full skill paths named in AGENTS.md.

### Requirement: No skills section and no filler line is composed
**Reason**: Workbench skill selection and catalogue composition are retired with the extension.
**Migration**: Use Pi skill discovery and full skill paths named in AGENTS.md.

### Requirement: An entry skill over its bound splits into skills its own text names
**Reason**: Workbench skill selection and catalogue composition are retired with the extension.
**Migration**: Use Pi skill discovery and full skill paths named in AGENTS.md.

### Requirement: A rule naming a skill the machine does not hold is named
**Reason**: Workbench skill selection and catalogue composition are retired with the extension.
**Migration**: Use Pi skill discovery and full skill paths named in AGENTS.md.

### Requirement: The reading that names a situation carried twice reads both live rules texts
**Reason**: Workbench skill selection and catalogue composition are retired with the extension.
**Migration**: Use Pi skill discovery and full skill paths named in AGENTS.md.

### Requirement: A skill body names the calls its procedure uses
**Reason**: Workbench skill selection and catalogue composition are retired with the extension.
**Migration**: Use Pi skill discovery and full skill paths named in AGENTS.md.

### Requirement: A code-work route line names the entry skill and its exclusions
**Reason**: Workbench skill selection and catalogue composition are retired with the extension.
**Migration**: Use Pi skill discovery and full skill paths named in AGENTS.md.

### Requirement: The session states routes only for work the machine owns
**Reason**: Workbench skill selection and catalogue composition are retired with the extension.
**Migration**: Use Pi skill discovery and full skill paths named in AGENTS.md.

## ADDED Requirements

### Requirement: Global skills are discovered without a workbench catalogue
The agent SHALL discover globally installed skills through Pi and keep every discovered skill openable. AGENTS.md SHALL name the full path of an entry skill for a routed situation and SHALL NOT compose a workbench skills section or remove a skill from the session.

#### Scenario: A global agent_rules skill is installed
- **WHEN** agent_rules is installed under the global skills directory
- **THEN** Pi discovers the entry skill and its named child skills
- **AND** the run can open each skill by its full path without workbench

#### Scenario: A route names an entry skill
- **WHEN** AGENTS.md routes a situation to an entry skill
- **THEN** the route carries the full SKILL.md path and no second workbench route
- **AND** all other installed skills remain available
