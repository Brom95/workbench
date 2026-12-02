# agent-tool-review delta

## MODIFIED Requirements

### Requirement: A requirement the same call can satisfy stays a refusal

A warning that states a requirement the very same call can satisfy - the evidence a closed row carries, a text that still holds a leftover substitution marker - SHALL stay a refusal whose text names what was wrong, what was wanted, and the exact call to send instead, and it SHALL be given every time the same call is brought. Passing a refusal by repeating the call unchanged is not an answer the machine may rely on.

#### Scenario: A requirement the call can carry is refused every time it is brought

- **WHEN** a checklist row is ticked by hand with no evidence under it, and the same call is sent again unchanged
- **THEN** the second call is refused with the same text naming the row, the evidence it lacks and the closer, and no tick without evidence runs
