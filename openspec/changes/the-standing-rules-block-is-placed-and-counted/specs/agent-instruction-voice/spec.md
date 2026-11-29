## ADDED Requirements

### Requirement: The standing rules block is placed where a run reads it and counted as rules

The workbench SHALL compose the standing rules section at a stated position in the run prompt rather than wherever section order leaves it, and the standing measure SHALL report the number of rules the block carries beside its characters, bounded by both.

#### Scenario: the position is a decision, not an accident
- **WHEN** a run prompt is composed
- **THEN** the standing rules section stands at the position the composition states, and a test fails when it lands elsewhere

#### Scenario: the block is counted in rules, not only in characters
- **WHEN** the rules measure runs
- **THEN** it prints the rule count beside the character count, and both bounds are named

#### Scenario: a new rule costs a removed one
- **WHEN** a write would take the rule count over its bound
- **THEN** the write is refused and names a rule that can become a mechanism or be withdrawn