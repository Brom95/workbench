# spec-shape Specification

## Purpose
TBD - created by archiving change a-capability-spec-states-its-purpose-and-one-behaviour. Update Purpose after archive.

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
