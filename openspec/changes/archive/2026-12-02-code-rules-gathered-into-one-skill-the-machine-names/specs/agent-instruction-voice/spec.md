# Delta - agent-instruction-voice

## MODIFIED Requirements

### Requirement: The standing rules carry the order a run walks before writing code

The rules that govern code a run reads or writes SHALL stand in the machine rules text as one line naming the file of
one entry skill, and that skill SHALL state the order a run walks before writing code - whether it is needed at all,
whether this code already holds it, whether the standard library or the platform does it, whether an installed
dependency does it, whether one readable line does it, and only then the minimum that works - and SHALL name what is
never cut. Those rules SHALL NOT be held a second time as separate lines of the standing text.

#### Scenario: A run writes what the codebase already has

- **WHEN** a run is about to add a thing this repository or the platform already provides
- **THEN** it uses what exists and says in one line what it did not build

#### Scenario: A run cuts something it must not cut

- **WHEN** the smallest change would remove validation at a trust boundary, error handling that prevents data loss,
  security, accessibility, or something the reader asked for
- **THEN** that part stays, and the rule's own list is what says so

#### Scenario: A report says what was not checked

- **WHEN** a run reports work to the reader
- **THEN** the report names what was skipped or not checked, beside what is unfinished and whose decision it is

#### Scenario: The machine rules text is read for what it says about code

- **WHEN** the machine rules text is read
- **THEN** one line names the code work with the full path of the entry skill's file, and no other line of that text
  states how code is written
