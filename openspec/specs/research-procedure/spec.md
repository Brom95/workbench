# research-procedure Specification

## Purpose

States what an investigation carries when a run owes an answer that rests on evidence it does not hold - a fact of the world, a comparison before a decision, a claim to check, or material to analyze. It names the order the investigation walks, the evidence invariants it keeps, the local material it reads and measures, and the stops that end it without invention, so that an answer is delivered with its bounded conclusion, its evidence, its confidence and its gaps.

## Requirements

### Requirement: A question that needs evidence the run does not hold is worked as an investigation

The machine SHALL carry an entry skill stating the order of an investigation: frame the question and its bounds, stand hypotheses and alternatives before the search, read the strongest sources whole, triangulate with independent origins and counter-evidence, and tie confidence to evidence and coverage. The order SHALL stand in the body of the skill the machine rules text routes to by the path a run opens.

#### Scenario: A run is asked a question its memory cannot settle

- **WHEN** a run owes an answer that rests on a fact of the world, a comparison before a decision, or a claim to check
- **THEN** the run opens the entry skill the route line names and walks its order

#### Scenario: A variant is accepted

- **WHEN** the investigation weighs alternatives before a variant is accepted
- **THEN** the alternatives were searched and read, not assumed

### Requirement: Evidence is read whole and counted once

The investigation SHALL treat a search snippet as a lead and not as evidence, SHALL follow a derivative claim to its original source, SHALL count one origin repeated across sites as one evidence origin, and SHALL consider disconfirming evidence before confidence. Conflicts and missing evidence SHALL change the wording, the confidence or the recommendation.

#### Scenario: A claim rests on one origin

- **WHEN** several sites carry the same original report
- **THEN** the investigation counts it once and seeks an independent origin

#### Scenario: A snippet stands alone

- **WHEN** the only support for a claim is a search snippet of a page not read
- **THEN** the claim is not delivered until the page is read whole or the claim is named as unverified

### Requirement: Local material is read and measured, not assumed

An investigation of material the machine holds - a codebase, a log, a dataset, a document - SHALL read the material and measure it with the machine's own calls, and SHALL quote a number with the command that took it and the file it came from.

#### Scenario: A figure enters the answer

- **WHEN** the investigation reports a measured figure
- **THEN** the figure carries the command that took it and the file it was read from

### Requirement: The investigation ends at a named stop or a delivered answer

The investigation SHALL stop, narrow its conclusion, or name what is missing when no retrieval path is available for a current fact, when a decision-critical claim rests only on a weak source after reasonable alternatives, when credible sources conflict on a fact that controls the decision, or when required data is blocked and no authorized fallback works. It SHALL NOT invent facts, quotations, numbers or sources, and SHALL assign confidence from evidence and coverage.

#### Scenario: A hard stop is reached

- **WHEN** the investigation cannot support a decision-critical claim after reasonable alternatives
- **THEN** the run names the stop and what is missing rather than answering past it

#### Scenario: The answer is delivered

- **WHEN** the investigation delivers
- **THEN** the answer carries the bounded conclusion, the evidence, the confidence and the gaps
