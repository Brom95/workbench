# research-procedure

## MODIFIED Requirements

### Requirement: Local material is read and measured, not assumed

An investigation of material the machine holds - a codebase, a log, a dataset, a document - SHALL read the material and measure it with the machine's own calls, and SHALL quote a number with the command that took it and the file it came from. A judgement of how a tool or a code path behaves SHALL rest on the tool run and not on its declaration alone; a reading that rests on the declaration alone is delivered as intent, not as behaviour.

#### Scenario: A figure enters the answer

- **WHEN** the investigation reports a measured figure
- **THEN** the figure carries the command that took it and the file it was read from

#### Scenario: A judgement says a tool works

- **WHEN** the investigation would deliver a judgement of how a tool behaves
- **THEN** the tool was run and its live answer read, in the language the reader's use stands in, before the judgement is delivered

#### Scenario: The run reads only the declaration

- **WHEN** the material of a behavioural judgement is the tool's declaration, its source or its document, and no run of the tool stands
- **THEN** the answer states intent, not behaviour, and names that the run was not taken

### Requirement: The entry skill carries the order an investigation walks

The entry skill the route line names SHALL state the order of the investigation: frame the question and its bounds, stand hypotheses and alternatives before the search, read the strongest sources whole, measure behaviour by running what the judgement is about rather than reading its declaration, triangulate with independent origins and counter-evidence, and tie confidence to evidence and coverage.

#### Scenario: The order is walked before an answer is written

- **WHEN** a run opens the entry skill for an answer that owes context
- **THEN** the order stands in the body it opens, and the rules text carries no copy of it
