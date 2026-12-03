## MODIFIED Requirements

### Requirement: The machine rules text carries its catalogue and the call shape a run needs

The machine rules text SHALL carry its catalogue and SHALL carry no rule line about writing a tool call from a script or about finding a tool, and no line stating the steps of a procedure a skill carries; the shape such a call is written in stands in the part the standing text composes beside the rules blocks.

#### Scenario: The machine text is read at its top level

- **WHEN** a run reads the machine rules text at the start of its session
- **THEN** it finds the catalogue lines and no line stating how to write a call from a script or how to find a tool, and the shape such a call is written in stands in the standing text the run is greeted with
