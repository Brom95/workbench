# change-review-procedure Specification

## Purpose

States what a review of a change carries when a change is judged before it merges - a diff, a pull request, or code an agent or a human wrote. It names the order the review walks, the axes it judges across, the weight each finding carries, the tests it checks by experiment rather than by reading, and the verification it reads, so that a review ends at a categorised set of findings or a clean answer rather than at adjectives.

## Requirements

### Requirement: A change is reviewed before it merges across named axes

The machine SHALL carry an entry skill stating the order of a review of a change before it merges: understand the intent, review the tests first and check them by experiment, walk the implementation across correctness, readability, architecture, security and performance, categorize every finding by what it requires, and verify the verification. The order SHALL stand in the body of the skill the machine rules text routes to by the path a run opens.

#### Scenario: A change is reviewed before it merges

- **WHEN** a diff, a pull request, or code an agent or a human wrote is reviewed before it enters the main branch
- **THEN** the run opens the entry skill the route line names and walks its order

#### Scenario: A finding is reported

- **WHEN** a finding is reported
- **THEN** it names the change it requires and its weight, and was checked against the callers, guards and tests that reach the change

### Requirement: The tests of a change are checked by experiment, not by reading

A review SHALL check the tests of a change by experiment rather than by reading: invert a condition the change adds, run the suite, and restore the file. A mutation that stays green SHALL be named as a finding with the test case that is missing.

#### Scenario: A mutation stays green

- **WHEN** inverting a condition the change adds leaves the suite green
- **THEN** the review names the missing test case as a finding

### Requirement: The review ends at a categorised set of findings or a clean answer

The review SHALL categorize every finding by what it requires, lead with correctness and security, and SHALL NOT invent a finding where the change carries none. It SHALL read the verification story rather than assume it, and SHALL confirm the checkout is clean and on the reviewed ref before reading evidence from it.

#### Scenario: The change carries no finding

- **WHEN** the review reaches the change and finds nothing it must require
- **THEN** the review answers with zero findings and names that it found none

#### Scenario: Evidence is read from the checkout

- **WHEN** the review reads evidence from a working copy
- **THEN** the checkout is confirmed clean and on the reviewed ref first
