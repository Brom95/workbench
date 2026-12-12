# research-procedure Specification

## Purpose

States what an investigation carries when a run owes an answer that rests on context the run does not hold - material it has to read, measure, run or search for, in a checkout, in a document or in the world. It names the order the investigation walks, the evidence invariants it keeps, the local material it reads and measures, and the stops that end it without invention, so that an answer is delivered with its bounded conclusion, its evidence, its confidence and its gaps.

## Requirements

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

### Requirement: An answer that owes context the run does not hold is worked as an investigation

The machine SHALL carry an entry skill for an investigation, and the route line of the machine rules text SHALL name its situation as the context an answer owes - material the run has not read, measured, run or searched for, in a checkout, in a document or in the world - and not as kinds of evidence.

#### Scenario: An answer rests on material the run has not read

- **WHEN** a run owes an answer that rests on a comparison read from a checkout, a claim to check, or a fact of the world
- **THEN** the run opens the entry skill the route line names and walks its order before it answers

#### Scenario: A step reads a file to carry out the work the reader named

- **WHEN** a step reads, measures or runs a file to carry out the work it was told to do and owes no answer of its own
- **THEN** no investigation opens and the work goes on

#### Scenario: A variant is accepted

- **WHEN** the investigation weighs alternatives before a variant is accepted
- **THEN** the alternatives were searched and read, not assumed

### Requirement: The entry skill carries the order an investigation walks

The entry skill the route line names SHALL state the order of the investigation: frame the question and its bounds, stand hypotheses and alternatives before the search, read the strongest sources whole, triangulate with independent origins and counter-evidence, and tie confidence to evidence and coverage.

#### Scenario: The order is walked before an answer is written

- **WHEN** a run opens the entry skill for an answer that owes context
- **THEN** the order stands in the body it opens, and the rules text carries no copy of it
