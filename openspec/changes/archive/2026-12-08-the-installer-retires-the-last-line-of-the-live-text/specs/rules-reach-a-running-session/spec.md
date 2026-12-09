## MODIFIED Requirements

### Requirement: The installer of the workbench writes the rules that bind its own skills and tools

The installer that places the workbench extension in an agent home SHALL ensure that the rule lines the checkout
names stand in that home's machine rules text, reading them from a file the checkout names, and SHALL retire by name
the lines that checkout names as retired. It SHALL add only lines that do not already stand, leave every other line
of either rules text as it is, say its counts for both halves, and refuse a named line that sends a run to a skill
without naming its file.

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

#### Scenario: A line the checkout retires leaves the live text

- **WHEN** the live machine rules text holds a line the checkout names as retired
- **THEN** the install takes that line out, says how many lines it retired, and leaves every other line of the text
  standing with the bytes it had

#### Scenario: A retired line standing last leaves the live text

- **WHEN** the live machine rules text holds, as its last line, a line the checkout names as retired
- **THEN** the install takes that line out, says how many lines it retired, and the text stands without that line while every other line keeps the bytes it had
