# Delta - rules-reach-a-running-session

## MODIFIED Requirements

### Requirement: The installer of the workbench writes the rules that bind its own skills and tools

The installer that places the workbench extension in an agent home SHALL ensure that the rule lines naming the
workbench's own skills and tools stand in that home's machine rules text, reading them from a file the checkout
names. It SHALL add only the lines that do not already stand, SHALL leave every other line of that text and every
line of the reader's own text as they are, and SHALL say how many lines it added and how many already stood. A named
line that sends a run to a skill SHALL name the path of that skill's file, and the install SHALL refuse a line that
names a skill without it.

#### Scenario: A machine installed from the checkout is greeted with the rules

- **WHEN** the installer runs against an agent home whose machine rules text holds none of the named lines
- **THEN** the machine rules text holds every named line and the answer says how many were added

#### Scenario: A second install adds nothing

- **WHEN** the installer runs again over an agent home where the named lines already stand
- **THEN** the machine rules text is byte-identical and the answer says every line already stood

#### Scenario: What the reader wrote is not the installer's to touch

- **WHEN** the reader's own text holds lines the installer does not name
- **THEN** those lines stand in the same order and with the same bytes, in a file the installer never opens

#### Scenario: A named line names a skill without the path a run opens

- **WHEN** the installer reads a named line that sends a run to a skill and carries no path to that skill's file
- **THEN** the install refuses the line, naming it, and writes nothing from it
