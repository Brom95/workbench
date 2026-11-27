# spec-shape Specification

## Purpose
What a capability spec of this repository owes the reader who opens it. The spec is what survives its change, so it opens with a Purpose someone wrote, each requirement states one behaviour, and a requirement lives in the one capability it is about.

## Requirements

### Requirement: A capability spec of this repository states a Purpose someone wrote

Every capability spec under `openspec/specs/` of this repository SHALL open with a Purpose that says what the
capability is for, and a guard SHALL fail naming each spec whose Purpose is the placeholder the archive writes in
its place. A change that creates a capability writes its Purpose with the archive that creates it.

#### Scenario: An archive leaves a placeholder behind

- **WHEN** a change is archived and the capability it creates gets the sentence the CLI writes for a new one
- **THEN** the guard names that spec, and the same working session replaces the sentence with the Purpose

#### Scenario: A reader opens a capability spec

- **WHEN** a reader opens a capability spec of this repository
- **THEN** its first section says what the capability is for, in at least two sentences

### Requirement: A requirement states one behaviour

Every requirement of this repository's capability specs SHALL state one behaviour in its text, at most 500 characters
long, with its exceptions and examples carried by scenarios; a guard SHALL fail naming a requirement that passes the
bound or states nothing before its first scenario.

#### Scenario: A requirement carries its exceptions in its own text

- **WHEN** a requirement's text grows past the bound because it also states the cases that are not refusals
- **THEN** the guard names the requirement and its character count, and the cases move into scenarios of their own

### Requirement: A requirement lives in the one capability spec it is about

Each requirement title this repository's capability specs hold SHALL appear in exactly one of them, and a guard SHALL
fail naming a title that stands in two.

#### Scenario: A delta carries a requirement into the wrong capability

- **WHEN** the archive of a change applies a delta whose section belongs to another capability
- **THEN** the guard names the duplicated title and the two specs it stands in

#### Scenario: The same rule is wanted by two capabilities

- **WHEN** two capabilities each need the same behaviour stated
- **THEN** the rule is written once, in the capability that owns it, and the other capability refers to it rather
  than repeating it

### Requirement: The shape guard refuses a cut requirement and a scenario named after its requirement

The guard over the shape of what this repository writes down SHALL fail on a scenario heading that repeats the name of
its requirement, on a WHEN line that names no case, and on a requirement body that stops where another sentence begins.
Damage the guard has found may stand in a dated register, and the guard SHALL fail on any figure that register does not
name.

#### Scenario: A scenario heading is a piece of its requirement's sentence

- **WHEN** a spec or a delta carries a scenario named "the requirement's name - a fragment of it"
- **THEN** the guard fails and names that scenario together with the requirement it was cut out of

#### Scenario: A WHEN line stands in for the case

- **WHEN** a scenario's WHEN line points back at its own requirement instead of naming a case an implementation
  could get wrong
- **THEN** the guard fails naming the scenario, because no behaviour the reader can name would fail it

#### Scenario: Known damage is carried in a dated register

- **WHEN** the capability specs hold damage the register names, and a repair makes one entry's text whole
- **THEN** the suite stays green over the entries still owed and fails naming the entry whose text no longer shows the
  damage it records
