# Spec Delta

## REMOVED Requirements

### Requirement: The workbench kernel is the part that watches this machine's runs
**Reason**: The requirement requires the kernel to name and isolate OpenSpec verbs, which belong to the removed planning layer.
**Migration**: Use the added core-kernel requirement; OpenSpec procedure belongs to the native CLI and skills.

### Requirement: What the workbench produced keeps its own home
**Reason**: The OpenSpec by-product ownership requirement describes the removed planning layer.
**Migration**: Keep OpenSpec procedure in the native CLI and native skills; the kernel retains only the core rules, skills and audit boundary.

## ADDED Requirements

### Requirement: The workbench kernel is independent of tool-specific code

The workbench SHALL hold its kernel - the machine rules text and the home it lives in, the composition of a run's standing rules, and the reading of runs that turns a repeated mistake into an audit finding - in a core module with no tool-specific imports.

#### Scenario: A run changes what the kernel reads

- **WHEN** a change touches the rules text, its home, or the composition of the standing rules
- **THEN** the change lands in the kernel module and in the tests that guard it

#### Scenario: A tool reaches back into the kernel

- **WHEN** the code of a tool imports the kernel module
- **THEN** the guard names the import, because the split exists to keep tool code from merging into the core
