## ADDED Requirements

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