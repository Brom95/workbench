## ADDED Requirements

### Requirement: A call refused for its argument shape is answered with the accepted shape

The machine SHALL answer a script call whose answer carries a tool call the machine refused for its arguments with
one line naming that tool's accepted argument names and its declared action words, read from the process's own
declaration. The line SHALL speak only where no tool work ran, and SHALL NOT restate what the answer already says.

#### Scenario: A call names an action the tool does not accept

- **WHEN** a script's answer carries a refusal naming the action words the tool accepts for the call the script wrote
- **THEN** the answer carries one added line naming that tool's accepted argument names and action words, and the
  run needs no second call to learn them

#### Scenario: A refusal quoted inside an answer that did work

- **WHEN** the answer belongs to a script that ran and faulted, or quotes a refusal inside a living answer
- **THEN** no line is added and the answer stands as it arrived

### Requirement: A tool name the process does not report is answered with the finding result

The machine SHALL answer a script call whose answer carries a tool name the process does not report with the finding
answer's own result for the name the run wrote - the one tool that fits, with its arguments and description, or the
plain statement that no tool fits and the work goes to `bash`. The added text SHALL NOT name a tool the finding
answer did not name.

#### Scenario: A script reaches for a name that is not there

- **WHEN** a script's answer carries the text of a tool name the process does not report
- **THEN** the answer carries beside it the finding result for that name, naming one tool with its arguments and
  description or naming `bash`

#### Scenario: Nothing fits the name the run wrote

- **WHEN** the name the run wrote matches no tool the process reports
- **THEN** the added text says no tool fits and names `bash`, and no near name is guessed
