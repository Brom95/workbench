# self-review Delta

## ADDED Requirements

### Requirement: Self-analysis is opened at a run boundary

The workbench SHALL carry its analysis skill into a run at each of the two boundaries the machine sees on its
own - the session's settle boundary, and a change this session moved into the archive - and SHALL name the
boundary that opened it. A boundary is met once per session: a session that has been handed the carry is not
handed it again at a later settle. Where neither boundary stands in a run, no body of the skill is carried and the
skill stands offered only.

#### Scenario: A session finishes its work

- **WHEN** a session that made tool calls reaches its settle boundary
- **THEN** the body of the analysis skill stands in the context the run is greeted with at that boundary, the
  settle boundary is named beside it, and the characters it cost that run are counted

#### Scenario: A session archived a change

- **WHEN** a session moved a change into the archive
- **THEN** the body of the analysis skill stands in that session's context, named with the archive boundary and
  the change moved

#### Scenario: Neither boundary stands, or the boundary was met already

- **WHEN** a session neither settles after work nor archives anything, or it settles again after being carried
- **THEN** no body of the skill is carried, and the standing measure counts that saving beside what the session
  still paid for the offer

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
