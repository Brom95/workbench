# reader-appeal-procedure Specification

## Purpose

What an appeal to the reader owes before it reaches him: the acts that draft it, the hands that read the draft back, the language it is written in, and the one thing the machine may send him unasked. The capability states the durable behaviour; the skill it routes to carries the body.

## Requirements

### Requirement: Nothing reaches a run on its own initiative except a question

The machine SHALL offer a run nothing it did not ask for; the only thing sent to a run unasked is a question to the reader. A finding, an analysis, or a proposal SHALL stand written where the reader can read it, and SHALL NOT be pushed into a run's context as work to do.

#### Scenario: An analysis finds something and offers nothing

- **WHEN** a reading of the machine's own records produces a finding
- **THEN** the finding stands as a proposal written in the store whose code it describes, and no run is handed it as a task

#### Scenario: A question is the one unasked thing

- **WHEN** the machine leaves something in a run's context without being asked
- **THEN** what it left is a question to the reader, and the run's own reading names no other unasked carry
