## ADDED Requirements

### Requirement: The machine counts the ways its calls come back failing

The workbench SHALL hold a measure that counts, per session and per window, the tool calls that returned
as failures and sorts them by class - the script that did not parse, the script that ran and faulted, the
argument the tool refused, the call cancelled or timed out, the edit that changed nothing - and SHALL name
the longest foreground call beside the total time waited.

#### Scenario: A failure class is a number, not a complaint

- **WHEN** calls in the window returned as failures
- **THEN** the answer names each class with how many calls it holds and how many calls were made at all

#### Scenario: A foreground step that outlived its bound is visible

- **WHEN** the window holds a call longer than the rest of the window's calls
- **THEN** the answer names that call with its time beside the total time the window waited