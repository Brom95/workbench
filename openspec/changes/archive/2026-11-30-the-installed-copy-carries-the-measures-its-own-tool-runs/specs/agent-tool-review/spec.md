# Spec Delta

## ADDED Requirements

### Requirement: The installed package carries the measures its measure tool runs

The installer of this repository SHALL ship into the package it writes every measure script its measure tool can run, together with every file under the measure directory those scripts start, so that a process loading the installed package answers the same readings as a run standing in the checkout. A test file beside a measure script SHALL NOT be shipped.

#### Scenario: A measure is asked for on a machine that holds no checkout

- **WHEN** a pi process that loaded the installed package asks the measure tool for a measure this repository keeps
- **THEN** the tool runs the copy installed in that package and answers with the reading that copy printed, and the installed package is the only ground it read from

#### Scenario: The install record names each measure file it shipped

- **WHEN** the installer finishes over a scratch agent directory
- **THEN** every measure script and every file those scripts start is named in the install record with the source path it came from, and the installer's own check answers installed for each of them

#### Scenario: A test standing beside a measure is not shipped

- **WHEN** the measure directory holds a file named as one of this repository's measure tests
- **THEN** the installer ships no copy of it and the install record names no such file

### Requirement: The measure tool names the measure directory it read

The measure tool SHALL name, in every answer it gives, the measure directory it ran from, and when the measure it was asked for does not stand in that directory it SHALL answer with its own refusal naming that directory rather than reporting another program's failure in place of its own answer.

#### Scenario: No measure directory stands where the tool looked

- **WHEN** the tool is asked for a measure and the measure directory it was built with does not exist
- **THEN** the answer is a refusal naming that directory and saying it holds no measures, and no program was started

#### Scenario: The measure is not among the ones the directory holds

- **WHEN** the measure directory holds measures and the name asked for is not among them
- **THEN** the refusal names the directory it looked in and lists the measures that directory holds

#### Scenario: A reading from an installed copy is not mistaken for one from the checkout

- **WHEN** a measure answers through the tool
- **THEN** the answer carries the directory the measure script ran from beside the reading it printed
