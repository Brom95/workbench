## REMOVED Requirements

### Requirement: A question that needs evidence the run does not hold is worked as an investigation

**Reason**: The name states kinds of evidence a run may decide it does not need - a run reading a comparison out of a checkout takes itself to hold its material, and the investigation does not open. The situation the requirement carries is the context an answer owes, not the kind of evidence behind it.

**Migration**: The requirement is replaced by the two below; the other requirements of the capability stand unchanged.

## ADDED Requirements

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