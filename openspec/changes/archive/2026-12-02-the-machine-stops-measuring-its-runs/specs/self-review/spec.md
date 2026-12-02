# self-review delta

## REMOVED Requirements

### Requirement: The reading states behaviour as well as failures

The reading of the machine's own runs SHALL state what the runs did with their tools - the share of shell work, the
calls repeated with the same arguments, the answers that came back not ok, and the wall time a question to the reader
cost - beside the failure families it already groups, and SHALL name the source it read.

#### Scenario: A family and a behaviour figure come from one reading

- **WHEN** the reading is run over the machine's records
- **THEN** the answer carries the failure families with their counts and the behaviour figures, both naming the
  records they were measured over

#### Scenario: A claim about tool use is checked by re-running the reading

- **WHEN** a change cites a figure about how a tool is used
- **THEN** the figure is re-printed by the reading from this repository, and a difference between the cited figure and
  the printed one is treated as a defect of the measure or of the claim


### Requirement: A reported number names the window it was measured over and the window beside it

Every count the machine reports about its own runs SHALL carry the window it was counted over, and SHALL either
carry a second window to compare against or state that no window beside it exists. A fix with no window measured
after it landed has no evidence, and the reading says so rather than leaving the claim standing on the count
alone.

#### Scenario: A fix has a window after it

- **WHEN** the reading is given a date to split its records at
- **THEN** it prints each family counted over both sides with the script-call totals each side was measured over,
  and states which side is higher per thousand script calls

#### Scenario: A fix has no window after it

- **WHEN** the reading has only the window in which the fix was written
- **THEN** it says the comparison does not exist yet and names the boundary at which it will


### Requirement: Each standing rule is answered with a trace or named untraceable

For each rule in the machine's live rules text, the analysis SHALL name the observable trace that would show the
rule was kept, run that trace over the window it reports, and state for each rule whether the trace held, broke,
or cannot exist. A rule whose trace cannot exist is named with the characters it costs the machine and with what
follows from it: a check, a gate at the step, or a proposal to drop the rule. Restating the rule in another
paragraph is none of the three.

#### Scenario: A rule's trace broke in the window

- **WHEN** the trace for a rule fires inside the window the analysis reports
- **THEN** the analysis names the rule, how many times its trace broke, and quotes the shape of one breaking
  answer from the records

#### Scenario: A rule has no trace to run

- **WHEN** no observable trace exists for a rule
- **THEN** the analysis names the rule with its character cost, states that it is untraceable, and chooses between
  a check, a gate at the step, and a proposal to drop it

#### Scenario: A trace exists and is unwired

- **WHEN** a trace the machine already produces - a failure family, a draft file the run wrote before an answer, a
  search record - answers for a rule no test names
- **THEN** the analysis reports the rule kept or broken by that trace and names where the trace comes from


### Requirement: The failure families are counted from tool answers alone

The reading SHALL count an answer in the first family whose pattern shape it carries, SHALL NOT count a message that only quotes a failure, and SHALL treat a tool answer reporting an absent path as a plain reading rather than a family a proposal is owed for.

#### Scenario: A run talks about a mistake instead of making one

- **WHEN** a session record carries an assistant message quoting a failure the reading groups
- **THEN** that message is not counted as a failure, and the family's count comes from tool answers alone

#### Scenario: A tool answer reports a path that is not there

- **WHEN** a tool answer says only that a path could not be found - `No such file or directory`, `ENOENT`, `cannot access` - and carries no shape of a measurement that did not execute
- **THEN** the answer is counted as a plain reading of an absent path, no family is counted for it, and no proposal is offered for it

#### Scenario: An answer carries the shape of two families

- **WHEN** a tool answer matches the quoting family and the family named for a measure that could not run
- **THEN** it is counted once, in the first of the two, and the second family's count does not carry it

#### Scenario: A family's claim is checked where it was counted

- **WHEN** the reading is asked for one family by name
- **THEN** it prints the tool answers that family matched, up to three of them, so the claim about what the family counts is read from the reading itself
