## MODIFIED Requirements

### Requirement: A tool name the process does not report is answered with the finding result

The machine SHALL answer a script call whose answer carries a tool name the process does not report with the finding
answer's own result for the name the run wrote - up to three tools that fit it, each with its arguments and its
description, or the plain statement that no tool fits and the work goes to `bash`, naming the tools that statement
weighed the request against. The added text SHALL NOT name a tool the finding answer did not name.

#### Scenario: A script reaches for a name that is not there

- **WHEN** a script's answer carries the text of a tool name the process does not report
- **THEN** the answer carries beside it the finding result for that name, naming up to three tools with their
  arguments and their descriptions or naming `bash`

#### Scenario: Nothing fits the name the run wrote

- **WHEN** the name the run wrote matches no tool the process reports
- **THEN** the added text says no tool fits and names `bash`, names the tools its finding answer weighed the name
  against, and guesses no near name
