# agent-tool-review delta

## ADDED Requirements

### Requirement: The wall time a run waits inside a tool call is a standing measurement

The repository MUST hold a measure that answers, for a window the run names over the machine's own session store: the wall time spent inside a tool call, the longest call with its tool and session, the share of the wall time that is waiting, and the answered calls counted by band, naming the tool that asks the band above a minute. The answer names its window and the sessions it read, and names calls asked and never answered instead of counting them as waits.

#### Scenario: A review asks what a run spends its time waiting for

- **WHEN** a tool review asks how much of a run's wall time is spent inside tool calls
- **THEN** the measure answers with the wall time waited, the longest call named by tool and session, the share of the
  wall time that is waiting, and the bands of calls with the tool that asks the longest band, beside the window and
  the session count it read

#### Scenario: A wait this measure cannot attribute is named rather than guessed

- **WHEN** a session holds a call that was asked and never answered
- **THEN** the answer counts it as unanswered and leaves it out of the waited wall time, rather than assigning it a
  duration the transcript never recorded
