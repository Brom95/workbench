# Spec Delta

## ADDED Requirements

### Requirement: A POSIX background command does not share the session process group
On POSIX, a background command SHALL start in its own process group, separate from the process group of the session that started it. A terminal stop signal directed at the session's process group SHALL NOT suspend that command.

#### Scenario: A started command has a separate process group
- **WHEN** a background command starts on POSIX
- **THEN** its process group id differs from the process group id of the session that started it
- **AND** the command runs as a task owned by that session

#### Scenario: A terminal stop does not suspend the background command
- **WHEN** a terminal stop signal is directed at the session's process group while a background command is running
- **THEN** the background command is not sent that signal and continues running
- **AND** the session's own suspension behavior is not used as a reason to stop the task
