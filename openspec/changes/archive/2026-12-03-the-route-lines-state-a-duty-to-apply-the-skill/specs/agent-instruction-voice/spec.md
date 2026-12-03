## MODIFIED Requirements

### Requirement: Both live rules texts stand as a catalogue of the situations a run meets

The rules texts the machine keeps live - the reader's own text and the machine rules text - SHALL each stand as a catalogue: a line names one situation of the run's work and the one entry skill that carries it, by the full path of the file the run opens and by the act the run owes at that moment - opening that skill and following what its body states. Neither text SHALL carry a sentence stating the steps of a procedure the body of the named skill already carries.

#### Scenario: A run meets a situation the catalogue names

- **WHEN** a run stands in a situation a catalogue line names
- **THEN** it opens the skill that line names by the path the line gives and follows what its body states, and the rules text it was greeted with carried no copy of those steps

#### Scenario: A procedure stands in a rule line and in the skill that line names

- **WHEN** the workbench compares a rule line of a live rules text with the body of the skill that line names
- **THEN** it names the situation whose steps stand in both places, with the rule line and the skill file

## ADDED Requirements

### Requirement: A line that reaches a skill names the act it reaches it for

A catalogue line naming a skill file SHALL say what the run has to do, and the check that reads the list the installer writes from SHALL fail naming every such line that names the file and stops there.

#### Scenario: A rule line names a path and stops there

- **WHEN** the check reads `rules/skill-and-tool-rules.md` and finds a line reaching a `SKILL.md` path that says only where the skill stands
- **THEN** it fails naming that line and the situation it is for, and quotes the line it read
