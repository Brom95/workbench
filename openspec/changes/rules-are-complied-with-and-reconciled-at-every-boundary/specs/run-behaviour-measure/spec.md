## ADDED Requirements

### Requirement: The rules a run worked under are answered against what the run did

A standing reading SHALL answer, for the rules the machine's rules text carries and over a window it names,
whether each rule held, broke, or has no trace that could show it, and SHALL quote the trace it ran rather than
restate the rule. A rule SHALL be matched to a trace by the shape of the action it governs from a fixed vocabulary
of what a run does, and a rule no trace can reach SHALL be named untraceable with the characters it costs.

#### Scenario: The reading states no rule of its own

- **WHEN** the reading answers the rules the machine carries
- **THEN** it quotes the reader's own rules text and names no rule the reader did not write, and no requirement of
  this capability states what a rule should say

#### Scenario: A rule whose trace shows a breach

- **WHEN** the reading covers a window in which the trace for a rule carries failures
- **THEN** the rule is answered broken, with its count, the reading that counted it and the trace named

#### Scenario: A rule no trace can reach

- **WHEN** the action shape a rule governs has no trace the machine produces
- **THEN** the rule is named untraceable beside the characters it costs, and one of three outcomes is named for it:
  a check a test can run, a gate at the step where the action happens, or a proposal to drop the rule

#### Scenario: A window that carried nothing the rule governs

- **WHEN** the trace a rule was matched to produced no event in the window the reading covered
- **THEN** the rule is named not measured, beside the shape it reached, and not as kept
### Requirement: The reconciliation meets the run at its boundaries

The answer about the rules SHALL reach the run at the boundaries the machine already fires - the end of a run and
the archive of a change - SHALL answer the trace of the run standing at that boundary rather than a window it did
not take part in, and SHALL name the outcomes a run may take for a rule that broke, without restating the rule's
own text.

#### Scenario: A run closes a broken rule

- **WHEN** the reconciliation names a rule that broke in the window
- **THEN** the run answers which outcome it took - a check, a gate at the step, or a proposal to drop the rule - and
  the answer carries the count the repair is meant to move

#### Scenario: The reading is handed at the boundary, not asked for afterwards

- **WHEN** a session settles after calling the tools of this machine, or after moving a change into the archive
- **THEN** the session is handed the reading over the trace of its own run - each rule named by number with its
  verdict and the trace quoted - beside the ask that it name the outcome it took, and one further turn is asked
  for to answer it

#### Scenario: A run that broke nothing is not asked to close anything

- **WHEN** the reading over the trace of a run names no rule that broke
- **THEN** no ask is handed at that boundary, and the counts the reading reached are written where the machine's
  own journal can be read afterwards
