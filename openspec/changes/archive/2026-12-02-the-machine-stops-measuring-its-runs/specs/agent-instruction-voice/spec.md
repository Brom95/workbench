# agent-instruction-voice delta

## REMOVED Requirements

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

## MODIFIED Requirements
### Requirement: Instruction text a run is given uses the names the harness uses

The standing rules an extension composes, the description of every tool it registers, and the message written at a run's start SHALL state their requirements in ordinary words: a tool is a tool, an action is an action, and a decision belongs to the person who made it. The text SHALL NOT tell the story of an earlier defect inside a rule, and SHALL NOT rest a rule on a figure a standing reading printed.

#### Scenario: The standing rules are read

- **WHEN** the standing rules are composed for a run on this machine
- **THEN** no sentence names a tool or an action by an invented name, and no rule carries a dated account of an earlier defect
- **AND** every policy the text named before the wording changed is still named

#### Scenario: A tool description and the run-start message are read

- **WHEN** a session is given the description of a tool this extension registers and the message written at its start
- **THEN** both name the work the tool answers and the shell work it replaces in ordinary words

### Requirement: The standing rules block is placed where a run reads it and counted as rules

The workbench SHALL compose the standing rules section at a stated position in the run prompt rather than wherever section order leaves it, and the tool that writes a rule SHALL refuse a write that takes the rule count over the bound the kernel names. No standing reading reports this block.

#### Scenario: the position is a decision, not an accident

- **WHEN** a run prompt is composed
- **THEN** the standing rules section stands at the position the composition states, and a test fails when it lands elsewhere

#### Scenario: the block is counted in rules, not only in characters

- **WHEN** a rule write reaches the bound the kernel names
- **THEN** the write is refused naming the rule count and its bound, and no character figure is printed

#### Scenario: a new rule costs a removed one

- **WHEN** a write would take the rule count over its bound
- **THEN** the write is refused and names a rule that can become a mechanism or be withdrawn
