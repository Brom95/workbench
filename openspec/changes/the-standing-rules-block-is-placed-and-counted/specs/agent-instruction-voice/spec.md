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

### Requirement: A reminder line can be measured against the standing block

The workbench SHALL be able to add a short reminder that the standing rules apply to what the run is doing, at a stated place in the request, and the standing measure SHALL answer whether runs carrying it came back with fewer refused or omitted steps than runs that did not. A reminder added without a reading that compares the two SHALL NOT be kept.

#### Scenario: a cheap line is priced before it is kept
- **WHEN** a reminder line is introduced
- **THEN** the measure names the refused-and-omitted call count before and after over named windows, and the line's own character cost beside them

#### Scenario: a reminder that changes nothing is withdrawn
- **WHEN** the two readings show the same count
- **THEN** the line is taken back out, and the reading that showed it saying nothing stands in the record

#### Scenario: full repetition is not the default
- **WHEN** the rules text is re-sent in full
- **THEN** it happens because the text moved or the run's history was compacted, and the measure names that event - not because every request pays the whole block again