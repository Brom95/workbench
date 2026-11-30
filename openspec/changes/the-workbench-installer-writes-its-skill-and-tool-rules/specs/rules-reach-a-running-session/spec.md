## ADDED Requirements

### Requirement: The installer of the workbench writes the rules that bind its own skills and tools

The installer that places the workbench extension in an agent home SHALL ensure that the rule lines naming the workbench's own skills and tools stand in that home's single rules file, reading them from a file the checkout names. It SHALL add only the lines that do not already stand, SHALL leave every other line of that file as it is, and SHALL say how many lines it added and how many already stood.

#### Scenario: A machine installed from the checkout is greeted with the rules

- **WHEN** the installer runs against an agent home whose rules file holds none of the named lines
- **THEN** the rules file holds every named line and the answer says how many were added

#### Scenario: A second install adds nothing

- **WHEN** the installer runs again over an agent home where the named lines already stand
- **THEN** the rules file is byte-identical and the answer says every line already stood

#### Scenario: What the reader wrote is not the installer's to touch

- **WHEN** the rules file holds lines the installer does not name
- **THEN** those lines stand in the same order and with the same bytes, and no line is removed
