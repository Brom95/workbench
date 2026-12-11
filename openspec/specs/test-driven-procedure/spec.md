# test-driven-procedure Specification

## Purpose

States what test-driven work carries when a feature is built or a defect is fixed where the test-first discipline governs the work. It names the order the work walks - the failing test watched to fail, the minimal code watched to pass, the whole suite run, and the refactor after green - and the invariants that keep the tests lean by testing behavior through the public interface rather than the implementation's shape.

## Requirements

### Requirement: A feature or a defect is worked test-first

The machine SHALL carry an entry skill stating the order of test-driven work: write one minimal test that states the behavior through the public interface, watch it fail for the expected reason, write the minimal code that passes, watch it pass, run the whole suite, and refactor only after green. The order SHALL stand in the body of the skill the machine rules text routes to by the path a run opens.

#### Scenario: A feature is built or a defect is fixed

- **WHEN** a feature is built or a defect is fixed where the test-first discipline governs the work
- **THEN** the run opens the entry skill the route line names and walks its order

#### Scenario: A test is written

- **WHEN** a test is written for a behavior the machine must keep
- **THEN** it was watched to fail first, for the expected reason, before the code that passes it

### Requirement: The tests stay lean by testing behavior, not the implementation

The test-first discipline SHALL keep the tests lean: behavior is tested through the public interface, not private methods or inner workings; one behavior is guarded by one test; mocks are used only where a dependency is genuinely unavoidable; and no coverage is written for coverage's sake. Where a behavior is removed, the test that held it is removed with it.

#### Scenario: A test couples to the implementation

- **WHEN** a test asserts on a mock's behavior or on private inner workings
- **THEN** the discipline names it as testing the wrong thing and the test is reworked to the public interface

### Requirement: The discipline is held to the work that earns it

The test-first discipline SHALL be held to a feature or a defect where a behavior is added or changed, and SHALL NOT be asked for at every trivial step of a change that only moves data, renames, or runs an existing command.

#### Scenario: A row only moves data or runs an existing command

- **WHEN** a step of a change runs an existing command, reads a file to answer a question, or measures a record
- **THEN** no test-first test is written for it
