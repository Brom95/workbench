## ADDED Requirements

### Requirement: Both live rules texts stand as a catalogue of the situations a run meets

The rules texts the machine keeps live - the reader's own text and the machine rules text - SHALL each stand as a catalogue: a line names one situation of the run's work and the one entry skill that carries it, by the full path of the file the run opens. Neither text SHALL carry a sentence stating the steps of a procedure the body of the named skill already carries.

#### Scenario: A run meets a situation the catalogue names

- **WHEN** a run stands in a situation a catalogue line names
- **THEN** it opens the skill that line names by the path the line gives and follows what its body states, and the rules text it was greeted with carried no copy of those steps

#### Scenario: A procedure stands in a rule line and in the skill that line names

- **WHEN** the workbench compares a rule line of a live rules text with the body of the skill that line names
- **THEN** it names the situation whose steps stand in both places, with the rule line and the skill file

### Requirement: The machine rules text carries its catalogue and the call shape a run needs

The machine rules text SHALL carry beside its catalogue the line bounding the script a run calls its tools from and the line naming the call a run uses to read a file outside the directory it works in, and SHALL carry no other rule line.

#### Scenario: The machine text is read at its top level

- **WHEN** a run reads the machine rules text at the start of its session
- **THEN** it finds the catalogue lines, the bounds of the script it calls tools from, and the call that reads a file of another directory, and no line stating the steps of a procedure a skill carries
