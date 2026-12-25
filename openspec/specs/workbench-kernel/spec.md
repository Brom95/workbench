# workbench-kernel Specification

## Purpose

The workbench kernel owns the core rules, skills and audit boundary without depending on a tool-specific planning layer. It holds the machine rules text and its home, composes the standing rules a run is greeted with, and reads the machine's own runs for repeated mistakes.

## Requirements

### Requirement: The workbench kernel is independent of tool-specific code

The workbench SHALL hold its kernel - the machine rules text and the home it lives in, the composition of a run's standing rules, and the reading of runs that turns a repeated mistake into an audit finding - in a core module with no tool-specific imports.

#### Scenario: A run changes what the kernel reads

- **WHEN** a change touches the rules text, its home, or the composition of the standing rules
- **THEN** the change lands in the kernel module and in the tests that guard it

#### Scenario: A tool reaches back into the kernel

- **WHEN** the code of a tool imports the kernel module
- **THEN** the guard names the import, because the split exists to keep tool code from merging into the core
