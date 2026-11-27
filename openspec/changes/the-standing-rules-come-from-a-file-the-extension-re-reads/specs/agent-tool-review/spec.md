## ADDED Requirements

### Requirement: The rules a run is greeted with are read from the home the installed extension owns

The extension SHALL read the machine-wide rules text, at every run start, from a file under the state home the
installed extension owns, and SHALL NOT keep that text as constants in its source or cache what it read from one
run to the next. The repository SHALL ship the default the state file is seeded from, naming the shipped path and
the state path when it seeds. A run SHALL be able to write a rule into the state text, and the write SHALL refuse a
path inside the extension's own source tree. The answer that composes the rules SHALL name the file it read and the
number of characters it brought from it.

#### Scenario: A rule written since the last run reaches this run

- **WHEN** a rule is written into the state rules text and a new run starts
- **THEN** the text handed to that run carries the rule, and nothing about the extension's source changed

#### Scenario: The state text does not exist yet

- **WHEN** the extension needs the rules text and the state home holds none
- **THEN** the state file is written from the default the repository ships, and the answer names both paths

#### Scenario: A write aims at the extension's own source

- **WHEN** a rule write names a path inside the repository that holds the extension's source
- **THEN** nothing is written, and the refusal names the source tree and the state path the write belongs to

#### Scenario: The cost of the rules text is stated where it is paid

- **WHEN** the composed rules are measured
- **THEN** the answer gives the figure per rules file with the path it came from, and a bound is moved by naming
  the figure it was moved for

### Requirement: A machine-wide rule is handed to a run once

A rule the machine hands every run SHALL stand in one rules text, and SHALL NOT be paid for twice because it stands
in two of them. Retiring a rules text SHALL move what it uniquely carried into text the extension reads from its
own home.

#### Scenario: Two texts carry the same rule

- **WHEN** two rules texts the same run is handed state the same rule
- **THEN** one of them is told to stand without it, and the character figure of the composed text falls by the
  weight of the duplicate

### Requirement: What the extension creates for itself stands outside its source

The extension SHALL keep the text, records and readings it produces for itself under its own state home, and SHALL
write none of them inside the repository that holds its source. A guard over this repository SHALL fail when a path
the extension writes resolves inside the source tree.

#### Scenario: A self-produced artifact appears in the source tree

- **WHEN** a file the extension writes for itself stands under the repository that holds its source
- **THEN** the guard names the path, the state home it belongs to, and the write that put it there