## ADDED Requirements

### Requirement: The rules a run is greeted with are read from the home the installed extension owns

The extension SHALL read the machine-wide rules text at every run start from a file under the state home the
installed extension owns, and SHALL NOT keep that text as constants in its source or cache it from one run to the
next.

#### Scenario: A rule written since the last run reaches this run

- **WHEN** a rule is written into the state rules text and a new run starts
- **THEN** the text handed to that run carries the rule, and nothing about the extension's source changed

### Requirement: The shipped default seeds the live rules text

The repository SHALL ship the default the live rules text is seeded from, and a seeding SHALL name the shipped path
and the state path it wrote.

#### Scenario: The state text does not exist yet

- **WHEN** the extension needs the rules text and the state home holds none
- **THEN** the state file is written from the default the repository ships, and the answer names both paths

### Requirement: A rule a run rewrites goes into the live rules text, not into the shipped default

A run SHALL be able to write a rule into the live rules text, and a rule write aimed at a path inside the
extension's own source tree SHALL be refused, naming the source tree and the live path the write belongs to.

#### Scenario: A write aims at the extension's own source

- **WHEN** a rule write names a path inside the repository that holds the extension's source
- **THEN** nothing is written, and the refusal names the source tree and the state path the write belongs to

### Requirement: The cost of the rules text is stated where it is paid

The answer that composes the rules SHALL name the file each rules text came from and the number of characters it
brought from it, and a bound moved SHALL name the figure it was moved for.

#### Scenario: The cost of the rules text is measured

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

### Requirement: Each extension of this machine runs from an installed package the harness declares

An extension this repository ships SHALL be installed into the agent home as its own package directory and declared
with the harness's own package command; the machine SHALL NOT keep a declaration that loads the same extension
straight from a checkout.

#### Scenario: A machine that loads the extension from its checkout

- **WHEN** the harness's package listing names a directory under this repository's own checkout
- **THEN** the installer removes that declaration, names the path it removed and the installed package it declared,
  and fails naming both when the removal did not take

### Requirement: The installer answers what it installed and what differs from its source

An installer SHALL record each file it wrote with the source it came from, and SHALL answer installed, differs and
missing against the shipped source without writing anything when it is only asked to check.

#### Scenario: An installed copy is not what the repository ships

- **WHEN** the check runs and a file in the installed package differs from the shipped source
- **THEN** the answer names the file as differing, writes nothing, and exits non-zero

#### Scenario: A file the installer no longer ships

- **WHEN** a file the installer wrote earlier stands in the installed package and this run does not ship it
- **THEN** it is retired and named, and a file the installer never wrote is kept and named as not its own

### Requirement: The surface a run is told about belongs to the extension that composes it

The reading that counts which tools are this repository's own SHALL count only the units of the extension that
composes the reading, and SHALL name the tools of every other declared package as another extension's.

#### Scenario: Another extension is installed as its own package beside this one

- **WHEN** the machine declares a second extension package with its own unit directory and its own install record
- **THEN** the counts name only this extension's unit directory, and the text a run is greeted with names no
  directory of the other package
